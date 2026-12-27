<?php

namespace Tests\Feature;

use App\Mail\Posta;
use App\Models\Paylasim;
use App\Models\User;
use App\Servis\GoogleKimlik;
use Firebase\JWT\JWT;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Tests\TestCase;

class SunucuTest extends TestCase
{
    use RefreshDatabase;

    private $ozel;

    protected function setUp(): void
    {
        parent::setUp();
        config(['ors.giris_acik' => true, 'ors.google_istemci' => 'istemci-1', 'mail.mailers.smtp.password' => null]);
        $this->ozel = openssl_pkey_new(['private_key_bits' => 2048, 'private_key_type' => OPENSSL_KEYTYPE_RSA, 'config' => __DIR__.'/../openssl.cnf']);
        $rsa = openssl_pkey_get_details($this->ozel)['rsa'];
        $b = fn ($s) => rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
        Http::fake(['www.googleapis.com/*' => Http::response(['keys' => [['kty' => 'RSA', 'alg' => 'RS256', 'use' => 'sig', 'kid' => 'k1', 'n' => $b($rsa['n']), 'e' => $b($rsa['e'])]]])]);
    }

    private function belge(array $fark = []): string
    {
        return JWT::encode($fark + ['iss' => 'https://accounts.google.com', 'aud' => 'istemci-1', 'sub' => 'g-1', 'email' => 'a@ornek.test', 'email_verified' => true, 'name' => 'Ayşe', 'nonce' => 'n1', 'iat' => time(), 'exp' => time() + 600], $this->ozel, 'RS256', 'k1');
    }

    private function kisi(string $g = 'g-1'): User
    {
        return User::create(['google_id' => $g, 'ad' => 'Ayşe', 'eposta' => "$g@ornek.test", 'dogrulandi' => now()]);
    }

    private function govde(array $fark = []): array
    {
        return $fark + ['ad' => 'Kutu', 'zaman' => 1000, 'surum' => 0, 'resim' => null, 'icerik' => ['belge' => ['dugum' => [['tip' => 'kutu', 'p' => (object) []]]], 'ag' => (object) []]];
    }

    public function test_giris_kapaliyken_hicbir_sey_acilmaz(): void
    {
        config(['ors.giris_acik' => false]);
        $this->getJson('/api/oturum')->assertOk()->assertExactJson(['acik' => false, 'istemci' => null, 'nonce' => null, 'eposta' => false, 'kullanici' => null]);
        $this->withSession(['nonce' => 'n1'])->postJson('/api/google', ['belge' => $this->belge()])->assertForbidden();
        $this->get('/gizlilik')->assertOk()->assertSee('şu an kapalı');
        $this->get('/kvkk')->assertRedirect('/gizlilik');
    }

    public function test_google_ile_giris_ve_cikis(): void
    {
        $n = $this->getJson('/api/oturum')->assertJsonPath('kullanici', null)->json('nonce');
        $this->assertSame(40, strlen($n));
        $this->postJson('/api/google', ['belge' => $this->belge(['nonce' => $n])])->assertOk()->assertJsonPath('kullanici.ad', 'Ayşe');
        $this->getJson('/api/oturum')->assertJsonPath('kullanici.eposta', 'a@ornek.test');
        $this->postJson('/api/cikis')->assertOk();
        $this->app['auth']->forgetGuards();
        $this->getJson('/api/oturum')->assertJsonPath('kullanici', null);
        $this->assertSame(1, User::count());
    }

    public function test_sahte_ya_da_yanlis_belge_reddedilir(): void
    {
        foreach ([['aud' => 'baska'], ['iss' => 'https://kotu.test'], ['email_verified' => false], ['nonce' => 'eski'], ['exp' => time() - 100]] as $f) {
            $this->withSession(['nonce' => 'n1'])->postJson('/api/google', ['belge' => $this->belge($f)])->assertStatus(422);
        }
        $b = $this->belge();
        $this->assertNull(app(GoogleKimlik::class)->dogrula(substr($b, 0, -6).'AAAAAA', 'n1'));
        $this->assertNull(app(GoogleKimlik::class)->dogrula($b, ''));
        $this->assertSame(0, User::count());
    }

    public function test_belge_ikinci_kez_kullanilamaz(): void
    {
        $b = $this->belge();
        $this->withSession(['nonce' => 'n1'])->postJson('/api/google', ['belge' => $b])->assertOk();
        $this->postJson('/api/google', ['belge' => $b])->assertStatus(422);
    }

    public function test_girissiz_tasarima_ulasilamaz(): void
    {
        $this->getJson('/api/tasarimlar')->assertUnauthorized();
        $this->get('/api/verilerim')->assertUnauthorized();
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertUnauthorized();
    }

    public function test_kaydet_oku_ve_bos_nesne_bozulmaz(): void
    {
        $this->actingAs($this->kisi());
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertOk()->assertJson(['surum' => 1]);
        $r = $this->getJson('/api/tasarimlar/tabc1234')->assertOk();
        $this->assertStringContainsString('"p":{}', $r->getContent());
        $this->assertStringContainsString('"ag":{}', $r->getContent());
        $this->getJson('/api/tasarimlar')->assertJsonCount(1, 'tasarimlar')->assertJsonMissingPath('tasarimlar.0.icerik');
    }

    public function test_baska_cihazin_degisikligi_ezilmez(): void
    {
        $this->actingAs($this->kisi());
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertOk();
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde(['surum' => 1, 'ad' => 'Yeni']))->assertJson(['surum' => 2]);
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde(['surum' => 1, 'ad' => 'Eski']))->assertStatus(409)->assertJson(['surum' => 2]);
        $this->getJson('/api/tasarimlar/tabc1234')->assertJsonPath('ad', 'Yeni');
    }

    public function test_baskasinin_tasarimi_gorunmez_silinmez(): void
    {
        $a = $this->kisi('g-1');
        $b = $this->kisi('g-2');
        $this->actingAs($a)->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertOk();
        $this->actingAs($b)->getJson('/api/tasarimlar/tabc1234')->assertNotFound();
        $this->deleteJson('/api/tasarimlar/tabc1234', ['surum' => 1])->assertOk();
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde(['ad' => 'B']))->assertOk();
        $this->assertSame('Kutu', $a->tasarimlar()->first()->ad);
    }

    public function test_sinirlar(): void
    {
        $this->actingAs($this->kisi());
        $this->putJson('/api/tasarimlar/../x', $this->govde())->assertStatus(404);
        $this->putJson('/api/tasarimlar/BUYUK', $this->govde())->assertStatus(422);
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde(['icerik' => ['x' => 1]]))->assertStatus(422);
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde(['resim' => 'javascript:alert(1)']))->assertStatus(422);
        config(['ors.tasarim_boyu' => 10]);
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertStatus(413);
        config(['ors.tasarim_boyu' => 1000, 'ors.hesap_adedi' => 1]);
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertOk();
        $this->putJson('/api/tasarimlar/tabc1235', $this->govde())->assertStatus(413);
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde(['surum' => 1]))->assertOk();
    }

    public function test_verilerimi_indir_ve_hesabi_sil(): void
    {
        $k = $this->kisi();
        $b = $this->kisi('g-2');
        $this->actingAs($b)->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertOk();
        $this->actingAs($k)->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertOk();
        $v = json_decode($this->get('/api/verilerim')->assertOk()->streamedContent());
        $this->assertSame('Ayşe', $v->hesap->ad);
        $this->assertCount(1, $v->tasarimlar);
        $this->deleteJson('/api/hesap')->assertStatus(422);
        $this->deleteJson('/api/hesap', ['onay' => 'hesabımı sil'])->assertOk();
        $this->assertDatabaseMissing('users', ['id' => $k->id]);
        $this->assertDatabaseMissing('tasarimlar', ['user_id' => $k->id]);
        $this->assertDatabaseHas('tasarimlar', ['user_id' => $b->id]);
    }

    public function test_acikken_sayfalar(): void
    {
        $this->get('/kvkk')->assertOk()->assertSee('Fatih Kütük')->assertSee('destek@orscad.com');
        $this->get('/gizlilik')->assertOk()->assertSee('Google ile giriş yaparsan');
    }

    /** Son gönderilen postadaki bağlantının gizli kısmı */
    private function gizli(string $tur): string
    {
        $p = Mail::sent(Posta::class, fn ($m) => $m->tur === $tur)->last();

        return substr($p->veri['adres'], strpos($p->veri['adres'], '=') + 1);
    }

    private function postaAc(): void
    {
        Mail::fake();
        config(['mail.mailers.smtp.password' => 'x']);
    }

    public function test_posta_kapaliyken_epostayla_uyelik_yok(): void
    {
        $this->getJson('/api/oturum')->assertJsonPath('eposta', false);
        $this->postJson('/api/kayit', ['ad' => 'Can', 'eposta' => 'can@ornek.test', 'sifre' => 'uzun-bir-sifre'])->assertForbidden();
    }

    public function test_epostayla_uyelik_dogrulama_giris(): void
    {
        $this->postaAc();
        $b = ['eposta' => 'Can@Ornek.test', 'sifre' => 'uzun-bir-sifre'];
        $this->postJson('/api/kayit', ['ad' => 'Can', 'sifre' => 'kisa'] + $b)->assertStatus(422);
        $this->postJson('/api/kayit', ['ad' => 'http://kotu', ] + $b)->assertStatus(422);
        $this->postJson('/api/kayit', ['ad' => 'Can'] + $b)->assertOk();
        $this->postJson('/api/giris', $b)->assertForbidden();
        $g = $this->gizli('dogrula');
        $this->assertDatabaseMissing('baglantilar', ['ozet' => $g]);
        $this->postJson('/api/sifre', ['gizli' => $g, 'sifre' => 'baska-bir-sifre'])->assertStatus(422);
        $this->postJson('/api/dogrula', ['gizli' => $g, 'sifre' => 'yanlis-bir-sifre'])->assertStatus(422);
        $this->assertGuest();
        $this->postJson('/api/dogrula', ['gizli' => $g, 'sifre' => $b['sifre']])->assertOk()->assertJsonPath('kullanici.eposta', 'can@ornek.test');
        $this->postJson('/api/dogrula', ['gizli' => $g, 'sifre' => $b['sifre']])->assertStatus(422);
        $this->postJson('/api/cikis')->assertOk();
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/giris', ['sifre' => 'yanlis-bir-sifre'] + $b)->assertStatus(422);
        $this->postJson('/api/giris', $b)->assertOk()->assertJsonPath('kullanici.ad', 'Can');
        $this->assertTrue(Hash::check('uzun-bir-sifre', User::first()->sifre));
    }

    public function test_kayitli_adres_belli_edilmez_ve_sifresi_degismez(): void
    {
        $this->postaAc();
        $k = $this->kisi();
        $y = $this->postJson('/api/kayit', ['ad' => 'Kötü', 'eposta' => $k->eposta, 'sifre' => 'saldirgan-sifre'])->assertOk()->getContent();
        $this->assertSame($y, $this->postJson('/api/kayit', ['ad' => 'Yeni', 'eposta' => 'yeni@ornek.test', 'sifre' => 'saldirgan-sifre'])->getContent());
        $this->assertNull($k->fresh()->sifre);
        Mail::assertSent(Posta::class, fn ($m) => $m->tur === 'var');
        $this->assertSame($this->postJson('/api/unuttum', ['eposta' => 'hic@ornek.test'])->getContent(), $this->postJson('/api/unuttum', ['eposta' => $k->eposta])->getContent());
    }

    public function test_sifre_yenile_ve_sure(): void
    {
        $this->postaAc();
        $k = $this->kisi();
        $this->postJson('/api/unuttum', ['eposta' => $k->eposta])->assertOk();
        $g = $this->gizli('sifre');
        $this->travel(61)->minutes();
        $this->postJson('/api/sifre', ['gizli' => $g, 'sifre' => 'yepyeni-bir-sifre'])->assertStatus(422);
        $this->postJson('/api/unuttum', ['eposta' => $k->eposta])->assertOk();
        $this->postJson('/api/sifre', ['gizli' => $this->gizli('sifre'), 'sifre' => 'yepyeni-bir-sifre'])->assertOk()->assertJsonPath('kullanici.id', $k->id);
        Mail::assertSent(Posta::class, fn ($m) => $m->tur === 'degisti');
    }

    public function test_bir_adrese_saatte_uc_posta(): void
    {
        $this->postaAc();
        $k = $this->kisi();
        foreach (range(1, 6) as $_) {
            $this->postJson('/api/unuttum', ['eposta' => $k->eposta])->assertOk();
        }
        // Test aynı uygulamayı yeniden kullandığı için gönderimler tekrarlanır; ayrı bağlantı sayısına bakılır.
        $this->assertCount(3, Mail::sent(Posta::class)->map(fn ($m) => $m->veri['adres'])->unique());
    }

    public function test_sifre_denemesi_sinirli(): void
    {
        $k = $this->kisi();
        foreach (range(1, 10) as $_) {
            $this->postJson('/api/giris', ['eposta' => $k->eposta, 'sifre' => 'x'])->assertStatus(422);
        }
        $this->postJson('/api/giris', ['eposta' => $k->eposta, 'sifre' => 'x'])->assertStatus(429);
    }

    public function test_dogrulanmamis_hesap_google_sahibine_sifresiz_gecer(): void
    {
        $k = User::create(['ad' => 'Kötü', 'eposta' => 'a@ornek.test', 'sifre' => 'saldirgan-sifre']);
        $this->withSession(['nonce' => 'n1'])->postJson('/api/google', ['belge' => $this->belge(['hd' => 'ornek.test'])])->assertOk()->assertJsonPath('kullanici.id', $k->id);
        $this->assertNull($k->fresh()->sifre);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/giris', ['eposta' => 'a@ornek.test', 'sifre' => 'saldirgan-sifre'])->assertStatus(422);
    }

    public function test_postalar_yazilir(): void
    {
        foreach (['hosgeldin', 'dogrula', 'sifre', 'var', 'degisti'] as $t) {
            $m = new Posta($t, ['ad' => 'Ayşe', 'adres' => 'https://orscad.com/#sifre=a']);
            $this->assertStringContainsString('Merhaba Ayşe', $m->render());
        }
    }

    public function test_baskasinin_verdigi_adres_eski_hesaba_kendiliginden_baglanmaz(): void
    {
        $k = User::create(['ad' => 'Can', 'eposta' => 'a@ornek.test', 'dogrulandi' => now(), 'sifre' => 'uzun-bir-sifre']);
        $this->withSession(['nonce' => 'n1'])->postJson('/api/google', ['belge' => $this->belge()])->assertStatus(409);
        $this->assertNull($k->fresh()->google_id);
        $this->assertGuest();
    }

    public function test_eski_surumu_bilen_cihaz_silemez(): void
    {
        $k = $this->kisi();
        $this->actingAs($k)->putJson('/api/tasarimlar/tabc1234', $this->govde())->assertOk();
        $this->putJson('/api/tasarimlar/tabc1234', $this->govde(['surum' => 1]))->assertOk();
        $this->deleteJson('/api/tasarimlar/tabc1234', ['surum' => 1])->assertStatus(409)->assertJson(['surum' => 2]);
        $this->assertSame(1, $k->tasarimlar()->count());
        $this->deleteJson('/api/tasarimlar/tabc1234', ['surum' => 2])->assertOk();
        $this->deleteJson('/api/tasarimlar/tabc1234', ['surum' => 2])->assertOk();
        $this->assertSame(0, $k->tasarimlar()->count());
    }

    public function test_dogrulanmayan_uyelik_yedi_gun_sonra_silinir(): void
    {
        $this->kisi();
        User::create(['ad' => 'Eski', 'eposta' => 'eski@ornek.test', 'sifre' => 'uzun-bir-sifre']);
        $this->travel(8)->days();
        User::create(['ad' => 'Yeni', 'eposta' => 'yeni@ornek.test', 'sifre' => 'uzun-bir-sifre']);
        $this->getJson('/api/oturum')->assertOk();
        $this->assertSame(['g-1@ornek.test', 'yeni@ornek.test'], User::orderBy('id')->pluck('eposta')->all());
    }

    public function test_durum_yalniz_evet_hayir_der(): void
    {
        config(['ors.giris_acik' => false, 'mail.mailers.smtp.password' => 'gizli-deger', 'mail.mailers.smtp.host' => '127.0.0.1', 'mail.mailers.smtp.port' => 1]);
        $this->getJson('/api/durum')->assertOk()->assertExactJson(['veritabani' => true, 'posta' => false]);
    }

    public function test_profil_ad_ve_sifre(): void
    {
        config(['mail.mailers.smtp.password' => 'x']);
        Mail::fake();
        $this->getJson('/api/profil')->assertUnauthorized();
        $k = User::create(['ad' => 'Ayşe', 'eposta' => 'a@ornek.test', 'dogrulandi' => now(), 'sifre' => 'eski-sifre-1']);
        $this->postJson('/api/giris', ['eposta' => 'a@ornek.test', 'sifre' => 'eski-sifre-1'])->assertOk();
        $this->putJson('/api/tasarimlar/abc123', $this->govde())->assertOk();
        $v = $this->getJson('/api/profil')->assertOk()->assertJson(['ad' => 'Ayşe', 'google' => false, 'sifre' => true, 'adet' => 1])->json();
        $this->assertGreaterThan(10, $v['boyut']);
        $this->patchJson('/api/hesap', ['ad' => ' Ayşe K '])->assertOk()->assertJsonPath('kullanici.ad', 'Ayşe K');
        $this->patchJson('/api/hesap', ['ad' => 'x <b>'])->assertUnprocessable();
        $this->patchJson('/api/hesap', ['ad' => 'Ayşe', 'eposta' => 'baska@ornek.test'])->assertOk();
        $this->assertSame('a@ornek.test', $k->fresh()->eposta);

        $this->postJson('/api/sifre-degistir', ['eski' => 'yanlis', 'sifre' => 'yepyeni-sifre-2'])->assertUnprocessable();
        $this->postJson('/api/sifre-degistir', ['eski' => 'eski-sifre-1', 'sifre' => 'kisa'])->assertUnprocessable();
        $this->assertTrue(Hash::check('eski-sifre-1', $k->fresh()->sifre));
        $this->postJson('/api/sifre-degistir', ['eski' => 'eski-sifre-1', 'sifre' => 'yepyeni-sifre-2'])->assertOk();
        $this->assertTrue(Hash::check('yepyeni-sifre-2', $k->fresh()->sifre));
        Mail::assertSent(Posta::class, 1); // sonraki istek, sınamada yanıt sonrası işleri yeniden çalıştırır
        $this->getJson('/api/profil')->assertOk(); // bu cihazdaki oturum sürer
    }

    public function test_sifresiz_google_hesabi_oturumdan_sifre_belirleyemez(): void
    {
        $k = $this->kisi();
        $this->actingAs($k)->postJson('/api/sifre-degistir', ['eski' => 'x', 'sifre' => 'yepyeni-sifre-2'])->assertUnprocessable();
        $this->assertNull($k->fresh()->sifre);
    }

    public function test_yonetim_yalniz_yoneticiye_acilir_ve_tasarimi_gostermez(): void
    {
        $y = $this->kisi('g-yon');
        $b = $this->kisi('g-baska');
        $b->tasarimlar()->create(['kimlik' => 'abcdef1', 'ad' => 'Gizli tasarım adı', 'zaman' => 1, 'surum' => 1, 'boyut' => 3 * 1048576, 'icerik' => '{}']);
        $this->get('/admin')->assertNotFound(); // ayar yokken sayfa yok
        config(['ors.yonetici' => ['g-yon@ornek.test']]);
        $this->get('/admin')->assertUnauthorized()->assertDontSee('g-baska');
        $this->actingAs($b)->get('/admin')->assertNotFound();
        $this->actingAs($b)->getJson('/api/oturum')->assertJsonMissingPath('kullanici.yonetici');
        $this->actingAs($y)->getJson('/api/oturum')->assertJsonPath('kullanici.yonetici', true);
        $c = $this->actingAs($y)->get('/admin')->assertOk()->assertSee('g-baska@ornek.test')->assertSee('3,0 MB')->assertDontSee('Gizli tasarım');
        $this->assertStringContainsString("default-src 'none'", $c->headers->get('Content-Security-Policy'));
        foreach (['son', 'kayit', 'adet', 'boyut', 'ad'] as $s) {
            $this->actingAs($y)->get("/admin?sira=$s")->assertOk();
        }
        $this->actingAs($y)->get('/admin?sira=boyut')->assertSeeInOrder(['g-baska@ornek.test', 'g-yon@ornek.test']);
        $this->actingAs($y)->post('/admin', ['ara' => 'G-BASKA'])->assertOk()->assertSee('1 sonuç')->assertDontSee('g-yon@ornek.test');
        $this->actingAs($y)->post('/admin', ['ara' => '%'])->assertOk()->assertSee('0 sonuç');
        $y->update(['dogrulandi' => null]);
        $this->actingAs($y->fresh())->get('/admin')->assertNotFound();
    }

    private function paylasim(array $fark = []): array
    {
        return $fark + ['kimlik' => 'abcdef1', 'baslik' => 'Hortum tutucu', 'aciklama' => 'Bahçe hortumunu duvara tutar.', 'grup' => 'su', 'lisans' => 'CC-BY', 'takma' => 'usta42', 'hak' => true, 'resim' => 'data:image/webp;base64,AAAA', 'icerik' => ['belge' => ['dugum' => [['tur' => 'kutu', 'p' => (object) []]]], 'ag' => (object) []]];
    }

    public function test_paylasim_onaylanmadan_kimseye_gorunmez(): void
    {
        [$y, $a, $b] = [$this->kisi('g-yon'), $this->kisi('g-a'), $this->kisi('g-b')];
        $this->actingAs($a)->getJson('/api/topluluk')->assertNotFound(); // yönetici yokken kapalı
        $this->actingAs($a)->getJson('/api/oturum')->assertJsonMissingPath('kullanici.topluluk');
        config(['ors.yonetici' => ['g-yon@ornek.test']]);
        $this->actingAs($a)->getJson('/api/oturum')->assertJsonPath('kullanici.topluluk', true);

        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['hak' => false]))->assertUnprocessable();
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['lisans' => 'MIT']))->assertUnprocessable();
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['takma' => 'a@b.c']))->assertUnprocessable();
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['icerik' => ['belge' => ['dugum' => []]]]))->assertUnprocessable();
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['icerik' => ['belge' => ['dugum' => array_fill(0, 301, ['tur' => 'kutu'])]]]))->assertStatus(413);
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim())->assertOk();
        $p = Paylasim::sole();

        $this->actingAs($b)->getJson('/api/topluluk')->assertJsonCount(0, 'liste');
        $this->actingAs($b)->getJson("/api/topluluk/{$p->kod}")->assertNotFound();
        foreach (['', "/{$p->kod}/resim", "/{$p->kod}/dosya"] as $yol) {
            $this->actingAs($b)->get('/admin/paylasim'.$yol)->assertNotFound();
        }
        $this->actingAs($b)->post("/admin/paylasim/{$p->kod}", ['karar' => 'onay', 'surum' => $p->updated_at->getTimestamp()])->assertNotFound();
        $this->actingAs($y)->get('/admin')->assertSee('1 onay bekliyor');
        $this->actingAs($y)->get('/admin/paylasim')->assertOk()->assertSee('Hortum tutucu')->assertSee('usta42');
        $this->actingAs($y)->get("/admin/paylasim/{$p->kod}/resim")->assertOk()->assertHeader('Content-Type', 'image/webp');
        $this->assertStringContainsString('"p":{}', $this->actingAs($y)->get("/admin/paylasim/{$p->kod}/dosya")->assertOk()->getContent());
        $this->actingAs($y)->post("/admin/paylasim/{$p->kod}", ['karar' => 'onay', 'surum' => 1])->assertStatus(409);
        $this->actingAs($y)->post("/admin/paylasim/{$p->kod}", ['karar' => 'onay', 'surum' => $p->updated_at->getTimestamp()])->assertRedirect('/admin/paylasim');

        $l = $this->actingAs($b)->getJson('/api/topluluk?grup=su&ara=HORTUM')->assertJsonCount(1, 'liste')->assertJsonPath('liste.0.takma', 'usta42');
        foreach (['g-a', 'Ayşe', 'user_id', 'abcdef1'] as $gizli) {
            $this->assertStringNotContainsString($gizli, $l->getContent());
        }
        $this->actingAs($b)->getJson('/api/topluluk?ara=%25')->assertJsonCount(0, 'liste');
        $this->assertStringContainsString('"p":{}', $this->actingAs($b)->getJson("/api/topluluk/{$p->kod}")->assertOk()->getContent());
        $this->assertSame(1, $p->fresh()->acilma);
        $this->actingAs($b)->deleteJson("/api/topluluk/{$p->kod}")->assertNotFound();
        $this->actingAs($a)->deleteJson("/api/topluluk/{$p->kod}")->assertOk();
        $this->assertSame(0, Paylasim::count());
    }

    public function test_paylasimin_yeni_hali_onaylanana_dek_eskisi_kalir(): void
    {
        config(['ors.yonetici' => ['g-yon@ornek.test']]);
        [$y, $a] = [$this->kisi('g-yon'), $this->kisi('g-a')];
        $onayla = fn ($p) => $this->actingAs($y)->post("/admin/paylasim/{$p->kod}", ['karar' => 'onay', 'surum' => $p->updated_at->getTimestamp()])->assertRedirect();
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim())->assertOk();
        $onayla($ilk = Paylasim::sole());
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['baslik' => 'Yeni tutucu']))->assertOk();
        $this->actingAs($y)->getJson('/api/topluluk')->assertJsonCount(1, 'liste')->assertJsonPath('liste.0.baslik', 'Hortum tutucu');
        $onayla(Paylasim::where('durum', 'incelemede')->sole());
        $this->assertSame([$ilk->kod, 'Yeni tutucu'], [Paylasim::sole()->kod, Paylasim::sole()->baslik]);
        $this->assertSame('usta42', $this->actingAs($a)->get('/api/verilerim')->assertOk()->streamedContent() ? json_decode($this->actingAs($a)->get('/api/verilerim')->streamedContent())->paylasimlar[0]->takma : null);
        $this->actingAs($a)->deleteJson('/api/hesap', ['onay' => 'hesabımı sil'])->assertOk();
        $this->assertSame(0, Paylasim::count());
    }

    public function test_paylasim_bildirimi_geri_cevirme_ve_turetme(): void
    {
        config(['ors.yonetici' => ['g-yon@ornek.test']]);
        [$y, $a] = [$this->kisi('g-yon'), $this->kisi('g-a')];
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['lisans' => 'CC-BY-SA']))->assertOk();
        $p = Paylasim::sole();
        $karar = fn ($k, $g = '') => $this->actingAs($y)->post("/admin/paylasim/{$p->kod}", ['karar' => $k, 'gerekce' => $g, 'surum' => $p->fresh()->updated_at->getTimestamp()]);
        $karar('geri')->assertUnprocessable();
        $karar('geri', 'Açıklama eksik')->assertRedirect();
        $this->actingAs($a)->getJson('/api/paylasimlarim')->assertJsonPath('liste.0.durum', 'geri')->assertJsonPath('liste.0.gerekce', 'Açıklama eksik');
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['lisans' => 'CC-BY-SA']))->assertOk();
        $karar('onay')->assertRedirect();
        $this->actingAs($a)->postJson("/api/topluluk/{$p->kod}/bildir", ['neden' => 'telif'])->assertNotFound(); // kendisininki
        foreach (['g-1x', 'g-2x', 'g-3x'] as $i => $g) {
            $k = $this->kisi($g);
            if ($i === 0) {
                $this->actingAs($k)->postJson('/api/topluluk', $this->paylasim(['kaynak' => $kay = $this->actingAs($k)->getJson("/api/topluluk/{$p->kod}")->json('kaynak')]))->assertUnprocessable(); // CC BY-SA aynı lisansı ister
                $this->actingAs($k)->postJson('/api/topluluk', $this->paylasim(['kaynak' => $kay, 'lisans' => 'CC-BY-SA', 'takma' => 'ikinci']))->assertOk();
                $tur = Paylasim::where('user_id', $k->id)->sole();
                $this->assertSame('Hortum tutucu, usta42, CC BY-SA 4.0', $tur->kaynak);
                $tur->update(['durum' => 'yayinda']);
                $this->actingAs($a)->getJson("/api/topluluk/{$tur->kod}")->assertJsonPath('kaynak.metin', 'Hortum tutucu, usta42, CC BY-SA 4.0; Hortum tutucu, ikinci, CC BY-SA 4.0'); // zincir kopmaz
                $this->actingAs($k)->getJson("/api/topluluk/{$tur->kod}")->assertJsonPath('kaynak.metin', 'Hortum tutucu, usta42, CC BY-SA 4.0');
            }
            $this->assertSame('yayinda', $p->fresh()->durum);
            $this->actingAs($k)->postJson("/api/topluluk/{$p->kod}/bildir", ['neden' => 'telif'])->assertOk();
        }
        $this->assertSame('incelemede', $p->fresh()->durum);
        $karar('kapat', 'Başkasının tasarımı')->assertRedirect();
        $this->actingAs($y)->getJson("/api/topluluk/{$p->kod}")->assertNotFound();
        $this->assertSame(0, DB::table('bildirimler')->count());
    }

    public function test_paylasim_sayisi_ve_turkce_arama(): void
    {
        config(['ors.yonetici' => ['g-yon@ornek.test']]);
        [$y, $a] = [$this->kisi('g-yon'), $this->kisi('g-a')];
        foreach (range(1, 30) as $i) {
            Paylasim::create(['kimlik' => "tasarim$i", 'icerik' => '{}', 'user_id' => $a->id, 'kod' => "kod$i", 'arama' => 'x', 'durum' => 'yayinda', 'boyut' => 1] + array_diff_key($this->paylasim(), ['hak' => 1]));
        }
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['kimlik' => 'tasarim31']))->assertStatus(413);
        $this->actingAs($a)->postJson('/api/topluluk', $this->paylasim(['kimlik' => 'tasarim7', 'baslik' => 'ISLAK ÖLÇÜ İĞNESİ']))->assertOk(); // yayındakini yenilemek yer tutmaz
        Paylasim::where('durum', 'incelemede')->sole()->update(['durum' => 'yayinda']);
        foreach (['ıslak', 'Ölçü', 'iğnesi', 'İĞNE'] as $ara) {
            $this->actingAs($y)->getJson('/api/topluluk?ara='.urlencode($ara))->assertJsonCount(1, 'liste');
        }
        $this->actingAs($y)->getJson('/api/topluluk')->assertJsonCount(24, 'liste')->assertJsonPath('devam', true);
        $this->actingAs($y)->getJson('/api/topluluk?sayfa=2')->assertJsonCount(7, 'liste')->assertJsonPath('devam', false);
    }
}
