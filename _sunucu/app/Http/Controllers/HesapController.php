<?php

namespace App\Http\Controllers;

use App\Models\Paylasim;
use App\Models\User;
use App\Servis\Baglanti;
use App\Servis\GoogleKimlik;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;

class HesapController
{
    /** Hesap yokken de aynı süre harcansın diye: hiçbir şifreye ait olmayan özet */
    private const BOS = '$2y$12$zpmO4rp6wdS6ycZWavxLruQQcOWtd7nvFURw5E3rcSR.IA.Vtueri';

    private const AD = 'required|string|max:80|not_regex:#[/:<>\r\n]#';

    public function __construct(private Baglanti $baglanti) {}

    public function oturum(Request $istek): JsonResponse
    {
        $acik = (bool) config('ors.giris_acik');
        if ($acik && Cache::add('temizlik', 1, 86400)) { // günde bir
            User::whereNull('dogrulandi')->where('updated_at', '<', now()->subDays(7))->delete();
            DB::table('baglantilar')->where('son', '<', now())->delete();
        }
        $k = $acik ? $istek->user() : null;
        $google = $acik && ! $k && config('ors.google_istemci');
        $nonce = null;
        if ($google) {
            $nonce = $istek->session()->get('nonce') ?? Str::random(40);
            $istek->session()->put('nonce', $nonce);
        }

        return response()->json([
            'acik' => $acik,
            'istemci' => $google ? config('ors.google_istemci') : null,
            'nonce' => $nonce,
            'eposta' => $acik && (bool) config('mail.mailers.smtp.password'), // posta gidemiyorsa e-postayla üyelik sunulmaz
            'kullanici' => $k ? $this->ozet($k) : null,
        ]);
    }

    public function google(Request $istek, GoogleKimlik $google): JsonResponse
    {
        $v = $istek->validate(['belge' => 'required|string|max:8192']);
        $kimlik = $google->dogrula($v['belge'], (string) $istek->session()->pull('nonce', ''));
        abort_unless($kimlik !== null, 422, 'Google girişi doğrulanamadı, yeniden dene');

        $eposta = $this->sade((string) $kimlik->email);
        $k = User::where('google_id', $kimlik->sub)->first();
        if (! $k && $k = User::where('eposta', $eposta)->first()) {
            abort_if($k->google_id !== null, 409, 'Bu e-posta başka bir Google hesabına bağlı');
            // Google yalnız kendi verdiği adresler için kesin söz verir (gmail ve kurumsal alan adları).
            abort_unless(str_ends_with($eposta, '@gmail.com') || ! empty($kimlik->hd), 409, 'Bu e-postayla bir hesabın var. Şifrenle gir ya da "Şifremi unuttum"u kullan');
            // Adresi doğrulanmamış hesabı başkası açmış olabilir: şifresi ve içindekiler gerçek sahibine geçmez.
            if (! $k->dogrulandi) {
                $k->tasarimlar()->delete();
                $k->sifre = null;
            }
            $k->fill(['google_id' => $kimlik->sub, 'dogrulandi' => $k->dogrulandi ?? now()])->save();
        }
        if (! $k) {
            $ad = trim((string) ($kimlik->name ?? '')) ?: Str::before($eposta, '@');
            $k = User::create(['google_id' => $kimlik->sub, 'ad' => Str::limit($ad, 80, ''), 'eposta' => $eposta, 'dogrulandi' => now()]);
            $this->baglanti->posta($k->eposta, 'hosgeldin', ['ad' => $k->ad]);
        }

        return $this->iceri($istek, $k);
    }

    /** Yanıt her durumda aynıdır: adresin kayıtlı olup olmadığını söylemez. */
    public function kayit(Request $istek): JsonResponse
    {
        abort_unless(config('mail.mailers.smtp.password'), 403, 'E-postayla üyelik şu an kapalı');
        $v = $istek->validate(['ad' => self::AD, 'eposta' => 'required|email:rfc|max:190', 'sifre' => $this->kural()]);
        $eposta = $this->sade($v['eposta']);
        $ozet = Hash::make($v['sifre']); // her durumda hesaplanır: yanıt süresi adresin kayıtlı olduğunu ele vermesin
        $k = User::where('eposta', $eposta)->first();
        if ($this->postaHakki($eposta)) {
            if ($k?->dogrulandi) {
                $this->baglanti->posta($eposta, 'var', ['ad' => $k->ad]);
            } else {
                $k ??= new User(['eposta' => $eposta]);
                $k->fill(['ad' => $v['ad'], 'sifre' => $ozet])->save();
                $this->baglanti->gonder($k, 'dogrula');
            }
        }

        return response()->json(['tamam' => true]);
    }

    /**
     * Bağlantının yanında şifre de istenir. Yoksa başkasının adresiyle kayıt başlatan biri, adresin sahibi
     * bağlantıya basınca kendi belirlediği şifreyle hesaba girebilirdi.
     */
    public function dogrula(Request $istek): JsonResponse
    {
        $v = $istek->validate(['gizli' => 'required|string|size:64', 'sifre' => 'required|string|max:200']);
        $k = $this->baglanti->bak($v['gizli'], 'dogrula');
        abort_unless($k !== null, 422, 'Bağlantının süresi dolmuş ya da daha önce kullanılmış');
        abort_unless($k->sifre && Hash::check($v['sifre'], $k->sifre), 422, 'Şifre, kayıt olurken yazdığın şifre değil');
        abort_unless($this->baglanti->kullan($v['gizli'], 'dogrula') !== null, 422, 'Bağlantı daha önce kullanılmış');
        $k->update(['dogrulandi' => now()]);
        $this->baglanti->posta($k->eposta, 'hosgeldin', ['ad' => $k->ad]);

        return $this->iceri($istek, $k);
    }

    public function giris(Request $istek): JsonResponse
    {
        $v = $istek->validate(['eposta' => 'required|string|max:190', 'sifre' => 'required|string|max:200']);
        $eposta = $this->sade($v['eposta']);
        $kilit = 'giris:'.hash('sha256', $eposta);
        abort_if(RateLimiter::tooManyAttempts($kilit, 10), 429, 'Çok fazla deneme yapıldı. 15 dakika sonra yeniden dene');
        $k = User::where('eposta', $eposta)->first();
        $dogru = Hash::check($v['sifre'], $k?->sifre ?? self::BOS) && $k?->sifre;
        if (! $dogru) {
            RateLimiter::hit($kilit, 900);
            abort(422, 'E-posta ya da şifre yanlış');
        }
        abort_unless($k->dogrulandi !== null, 403, 'Önce e-postana gelen bağlantıyla adresini doğrula');
        RateLimiter::clear($kilit);

        return $this->iceri($istek, $k);
    }

    public function unuttum(Request $istek): JsonResponse
    {
        $v = $istek->validate(['eposta' => 'required|email:rfc|max:190']);
        $eposta = $this->sade($v['eposta']);
        $k = User::where('eposta', $eposta)->first();
        if ($k && $this->postaHakki($eposta)) {
            $this->baglanti->gonder($k, 'sifre');
        }

        return response()->json(['tamam' => true]);
    }

    public function sifre(Request $istek): JsonResponse
    {
        $v = $istek->validate(['gizli' => 'required|string|size:64', 'sifre' => $this->kural()]);
        $k = $this->baglanti->kullan($v['gizli'], 'sifre');
        abort_unless($k !== null, 422, 'Bağlantının süresi dolmuş ya da daha önce kullanılmış');
        // Bağlantı kişinin kutusuna gitti, adres de doğrulanmış olur. Öteki cihazlardaki oturumlar kapanır.
        $k->update(['sifre' => $v['sifre'], 'dogrulandi' => $k->dogrulandi ?? now()]);
        $this->baglanti->posta($k->eposta, 'degisti', ['ad' => $k->ad]);

        return $this->iceri($istek, $k);
    }

    public function cikis(Request $istek): JsonResponse
    {
        Auth::guard('web')->logout();
        $this->temizle($istek);

        return response()->json(['tamam' => true]);
    }

    public function profil(Request $istek): JsonResponse
    {
        $k = $istek->user();

        return response()->json($this->ozet($k) + [
            'google' => $k->google_id !== null, 'sifre' => $k->sifre !== null, 'kayit' => $k->created_at->getTimestampMs(),
            'adet' => $k->tasarimlar()->count(), 'boyut' => (int) $k->tasarimlar()->sum('boyut'), 'sinir' => (int) config('ors.hesap_boyu'),
        ]);
    }

    public function guncelle(Request $istek): JsonResponse
    {
        $v = $istek->validate(['ad' => self::AD]);
        $istek->user()->update(['ad' => trim($v['ad'])]);

        return response()->json(['kullanici' => $this->ozet($istek->user())]);
    }

    /** Şifresi olan eskisini yazar. Yalnız Google ile giren şifreyi e-postasına gelen bağlantıyla belirler. */
    public function sifreDegistir(Request $istek): JsonResponse
    {
        $v = $istek->validate(['eski' => 'required|string|max:200', 'sifre' => $this->kural()]);
        $k = $istek->user();
        $kilit = 'giris:'.hash('sha256', $k->eposta);
        abort_if(RateLimiter::tooManyAttempts($kilit, 10), 429, 'Çok fazla deneme yapıldı. 15 dakika sonra yeniden dene');
        if (! $k->sifre || ! Hash::check($v['eski'], $k->sifre)) {
            RateLimiter::hit($kilit, 900);
            abort(422, 'Şu anki şifren yanlış');
        }
        $k->update(['sifre' => $v['sifre']]);
        $this->baglanti->posta($k->eposta, 'degisti', ['ad' => $k->ad]);

        return $this->iceri($istek, $k); // öteki cihazlardaki oturumlar düşer, buradaki sürer
    }

    /** KVKK md. 11: kişinin kendisiyle ilgili tutulan her şey, tek dosyada. */
    public function verilerim(Request $istek)
    {
        $k = $istek->user();

        return response()->streamDownload(function () use ($k) {
            echo '{"hesap":', json_encode(['ad' => $k->ad, 'eposta' => $k->eposta, 'google_kimligi' => $k->google_id, 'sifre_var' => $k->sifre !== null, 'kayit' => $k->created_at, 'son_giris' => $k->son_giris], JSON_UNESCAPED_UNICODE), ',"tasarimlar":[';
            $ilk = true;
            foreach ($k->tasarimlar()->lazyById(20) as $t) {
                echo $ilk ? '' : ',', '{"kimlik":', json_encode($t->kimlik), ',"ad":', json_encode($t->ad, JSON_UNESCAPED_UNICODE), ',"zaman":', $t->zaman, ',"icerik":', $t->icerik, '}';
                $ilk = false;
            }
            echo '],"paylasimlar":[';
            $ilk = true;
            foreach (Paylasim::query()->where('user_id', $k->id)->lazyById(20) as $p) {
                echo $ilk ? '' : ',', json_encode($p->only(['baslik', 'aciklama', 'grup', 'lisans', 'takma', 'kaynak', 'durum', 'gerekce', 'created_at']) + ['icerik' => json_decode($p->icerik)], JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION);
                $ilk = false;
            }
            echo '],"bildirimler":', json_encode(DB::table('bildirimler')->where('user_id', $k->id)->get(['neden', 'aciklama', 'created_at']), JSON_UNESCAPED_UNICODE), '}';
        }, 'ors-cad-verilerim.json', ['Content-Type' => 'application/json']);
    }

    public function sil(Request $istek): JsonResponse
    {
        $istek->validate(['onay' => 'required|in:hesabımı sil']);
        $k = $istek->user();
        Auth::guard('web')->logout();
        $k->tasarimlar()->delete();
        DB::table('bildirimler')->where('user_id', $k->id)->delete();
        Paylasim::query()->where('user_id', $k->id)->delete();
        $k->delete();
        $this->temizle($istek);

        return response()->json(['tamam' => true]);
    }

    private function iceri(Request $istek, User $k): JsonResponse
    {
        $k->update(['son_giris' => now()]);
        Auth::login($k);
        $istek->session()->regenerate();

        return response()->json(['kullanici' => $this->ozet($k)]);
    }

    private function temizle(Request $istek): void
    {
        $istek->session()->invalidate();
        $istek->session()->regenerateToken();
    }

    /** Bir adrese saatte en çok 3 posta: kimsenin kutusu başkası eliyle doldurulamasın. */
    private function postaHakki(string $eposta): bool
    {
        return RateLimiter::attempt('posta:'.hash('sha256', $eposta), 3, fn () => true, 3600) === true;
    }

    private function kural(): array
    {
        return ['required', 'string', 'max:72', Password::min(10)]; // bcrypt 72 bayttan sonrasını saymaz
    }

    private function sade(string $e): string
    {
        return mb_strtolower(trim($e), 'UTF-8');
    }

    private function ozet(User $k): array
    {
        return ['id' => $k->id, 'ad' => $k->ad, 'eposta' => $k->eposta] + ($k->yonetici() ? ['yonetici' => true] : []) + (config('ors.yonetici') !== [] ? ['topluluk' => true] : []);
    }
}
