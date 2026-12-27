<?php

namespace App\Http\Controllers;

use App\Models\Paylasim;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Topluluk: kullanıcının isteyerek paylaştığı tasarımlar. Yönetici onaylamadan kimseye görünmez. */
class PaylasimController
{
    private const SAYFA = 24;

    private const EN_COK = 30;           // bir hesabın paylaşım sayısı

    private const BOY = 2 * 1024 * 1024; // tek paylaşımın içeriği, bayt

    private const PARCA = 300;

    private const GIZLE = 3;             // bu kadar ayrı kişi bildirince yeniden incelemeye düşer

    public function liste(Request $istek): JsonResponse
    {
        $v = $istek->validate(['ara' => 'nullable|string|max:80', 'grup' => 'nullable|in:'.implode(',', array_keys(Paylasim::GRUP)), 'sayfa' => 'nullable|integer|min:1|max:10000']);
        $s = Paylasim::query()->where('durum', 'yayinda');
        if ($v['grup'] ?? null) {
            $s->where('grup', $v['grup']);
        }
        if (trim($v['ara'] ?? '') !== '') {
            $s->whereRaw("arama LIKE ? ESCAPE '|'", ['%'.strtr(self::sade($v['ara']), ['|' => '||', '%' => '|%', '_' => '|_']).'%']);
        }
        $l = $s->orderByDesc('yayin')->orderByDesc('id')->offset((($v['sayfa'] ?? 1) - 1) * self::SAYFA)->limit(self::SAYFA + 1)
            ->get(['kod', 'user_id', 'baslik', 'aciklama', 'grup', 'lisans', 'takma', 'kaynak', 'acilma', 'resim', 'yayin']);

        return response()->json([
            'devam' => $l->count() > self::SAYFA,
            'gruplar' => Paylasim::GRUP,
            'liste' => $l->take(self::SAYFA)->map(fn ($p) => ['benim' => $p->user_id === $istek->user()->id, 'yayin' => $p->yayin?->getTimestampMs()] + $p->only(['kod', 'baslik', 'aciklama', 'grup', 'lisans', 'takma', 'kaynak', 'acilma', 'resim']))->values(),
        ]);
    }

    public function benim(Request $istek): JsonResponse
    {
        return response()->json(['gruplar' => Paylasim::GRUP, 'liste' => Paylasim::query()->where('user_id', $istek->user()->id)->orderByDesc('id')
            ->get(['kod', 'kimlik', 'baslik', 'aciklama', 'grup', 'lisans', 'takma', 'durum', 'gerekce', 'acilma'])]);
    }

    public function oku(Request $istek, string $kod): JsonResponse
    {
        $k = $istek->user()->id;
        $p = Paylasim::query()->where('kod', $kod)->where(fn ($q) => $q->where('durum', 'yayinda')->orWhere('user_id', $k))->firstOrFail();
        if ($p->user_id !== $k) {
            Paylasim::query()->whereKey($p->id)->toBase()->increment('acilma');
        }

        // Kaynak kopyayla birlikte gider: asıl paylaşım silinse ya da lisansı değişse de yapanların adı ve alındığı lisans kalır.
        $zincir = array_filter([$p->kaynak, $p->user_id === $k ? null : "{$p->baslik}, {$p->takma}, ".Paylasim::LISANS[$p->lisans]]);

        return response()->json(['icerik' => json_decode($p->icerik), 'kaynak' => $zincir ? ['metin' => implode('; ', $zincir), 'lisans' => $p->lisans] : null] + $p->only(['kod', 'baslik']));
    }

    public function gonder(Request $istek): JsonResponse
    {
        $v = $istek->validate([
            'kimlik' => ['required', 'string', 'regex:/^[a-z0-9]{6,40}$/'],
            'baslik' => 'required|string|min:3|max:80',
            'aciklama' => 'required|string|min:10|max:600',
            'grup' => 'required|in:'.implode(',', array_keys(Paylasim::GRUP)),
            'lisans' => 'required|in:'.implode(',', array_keys(Paylasim::LISANS)),
            'takma' => 'required|string|min:2|max:40',
            'hak' => 'accepted',
            'kaynak' => 'nullable|array:metin,lisans',
            'kaynak.metin' => 'required_with:kaynak|string|max:2000',
            'kaynak.lisans' => 'required_with:kaynak|in:'.implode(',', array_keys(Paylasim::LISANS)),
            'resim' => ['required', 'string', 'max:200000', 'regex:#^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$#'],
        ], ['aciklama.min' => 'Açıklama en az 10 harf olmalı', 'hak.accepted' => 'Paylaşma hakkın olduğunu işaretle', 'baslik.min' => 'Ad en az 3 harf olmalı', 'takma.min' => 'Görünecek ad en az 2 harf olmalı']);
        abort_if(str_contains($v['takma'], '@') || str_contains($v['baslik'], '@'), 422, 'Ada e-posta adresi yazma, herkes görür');
        $icerik = json_decode($istek->getContent())->icerik ?? null;
        abort_unless(is_object($icerik) && is_object($icerik->belge ?? null) && is_array($icerik->belge->dugum ?? null) && $icerik->belge->dugum !== [], 422, 'Tasarım okunamadı');
        abort_if(self::say($icerik->belge->dugum) > self::PARCA, 413, 'Paylaşılacak tasarımda en çok '.self::PARCA.' parça olabilir');
        $metin = json_encode(['belge' => $icerik->belge, 'ag' => $icerik->ag ?? (object) []], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION | JSON_THROW_ON_ERROR);
        abort_if(strlen($metin) > self::BOY, 413, 'Tasarım paylaşmak için çok büyük, en çok 2 MB olabilir');

        $kaynak = $v['kaynak']['metin'] ?? null;
        abort_if(($v['kaynak']['lisans'] ?? null) === 'CC-BY-SA' && $v['lisans'] !== 'CC-BY-SA', 422, 'Bu tasarım CC BY-SA lisanslı bir paylaşımdan geliyor, aynı lisansla paylaşılmalı');
        $k = $istek->user();

        return DB::transaction(function () use ($k, $v, $metin, $kaynak) {
            $k->newQuery()->whereKey($k->id)->lockForUpdate()->first();
            $eski = Paylasim::query()->where('user_id', $k->id)->where('kimlik', $v['kimlik'])->where('durum', '!=', 'yayinda')->first();
            abort_if(! $eski && Paylasim::query()->where('user_id', $k->id)->where('kimlik', '!=', $v['kimlik'])->distinct()->count('kimlik') >= self::EN_COK, 413, 'En çok '.self::EN_COK.' tasarım paylaşabilirsin');
            $veri = array_intersect_key($v, array_flip(['baslik', 'aciklama', 'grup', 'lisans', 'takma', 'resim'])) + ['arama' => self::sade("{$v['baslik']} {$v['aciklama']} {$v['takma']}"), 'kaynak' => $kaynak, 'durum' => 'incelemede', 'gerekce' => null, 'boyut' => strlen($metin) + strlen($v['resim']), 'icerik' => $metin];
            $eski ? $eski->update($veri) : Paylasim::create($veri + ['user_id' => $k->id, 'kimlik' => $v['kimlik'], 'kod' => Str::lower(Str::random(12))]);

            return response()->json(['durum' => 'incelemede']);
        });
    }

    public function sil(Request $istek, string $kod): JsonResponse
    {
        Paylasim::query()->where('kod', $kod)->where('user_id', $istek->user()->id)->firstOrFail()->delete();

        return response()->json(['tamam' => true]);
    }

    public function bildir(Request $istek, string $kod): JsonResponse
    {
        $v = $istek->validate(['neden' => 'required|in:'.implode(',', array_keys(Paylasim::NEDEN)), 'aciklama' => 'nullable|string|max:400']);
        $p = Paylasim::query()->where('kod', $kod)->where('durum', 'yayinda')->where('user_id', '!=', $istek->user()->id)->firstOrFail(['id']);
        DB::table('bildirimler')->updateOrInsert(['paylasim_id' => $p->id, 'user_id' => $istek->user()->id], ['neden' => $v['neden'], 'aciklama' => $v['aciklama'] ?? null, 'created_at' => now(), 'updated_at' => now()]);
        if (DB::table('bildirimler')->where('paylasim_id', $p->id)->count() >= self::GIZLE) {
            Paylasim::query()->whereKey($p->id)->update(['durum' => 'incelemede']);
        }

        return response()->json(['tamam' => true]);
    }

    /** Aramada büyük küçük harf fark etmesin; Türkçe I ve İ doğru küçülsün */
    private static function sade(string $m): string
    {
        return mb_strtolower(strtr(trim($m), ['İ' => 'i', 'I' => 'ı']), 'UTF-8');
    }

    private static function say(array $l, int $derin = 0): int
    {
        abort_if($derin > 40, 422, 'Tasarım okunamadı');
        $n = 0;
        foreach ($l as $d) {
            abort_unless(is_object($d), 422, 'Tasarım okunamadı');
            $n += 1 + (is_array($d->cocuk ?? null) ? self::say($d->cocuk, $derin + 1) : 0);
        }

        return $n;
    }

    // --- yönetim

    public function yonet(Request $istek)
    {
        $sayfa = (int) ($istek->validate(['sayfa' => 'nullable|integer|min:1|max:10000'])['sayfa'] ?? 1);
        $alan = ['id', 'user_id', 'kod', 'kimlik', 'baslik', 'aciklama', 'grup', 'lisans', 'takma', 'kaynak', 'durum', 'boyut', 'created_at', 'updated_at'];
        $bildirim = DB::table('bildirimler')->orderBy('id')->get()->groupBy('paylasim_id');

        return response()->view('yonetim-paylasim', [
            'bekleyen' => Paylasim::query()->where('durum', 'incelemede')->orderBy('updated_at')->limit(100)->get($alan),
            'bildirilen' => Paylasim::query()->where('durum', 'yayinda')->whereIn('id', $bildirim->keys())->limit(100)->get($alan),
            'yayinda' => Paylasim::query()->where('durum', 'yayinda')->whereNotIn('id', $bildirim->keys())->orderByDesc('yayin')->orderByDesc('id')->offset(($sayfa - 1) * 50)->limit(50)->get($alan),
            'toplam' => Paylasim::query()->where('durum', 'yayinda')->whereNotIn('id', $bildirim->keys())->count(),
            'sayfa' => $sayfa,
            'bildirim' => $bildirim,
        ]);
    }

    public function resim(string $kod)
    {
        $r = Paylasim::query()->where('kod', $kod)->firstOrFail(['resim'])->resim;
        preg_match('#^data:(image/(?:webp|png|jpeg));base64,(.+)$#', $r, $m);

        return response(base64_decode($m[2] ?? ''), 200, ['Content-Type' => $m[1] ?? 'image/webp', 'X-Content-Type-Options' => 'nosniff']);
    }

    /** İncelemek için: indirip programda "İçe al" ile açılır */
    public function dosya(string $kod)
    {
        $p = Paylasim::query()->where('kod', $kod)->firstOrFail(['icerik']);
        $c = json_decode($p->icerik);

        return response()->json(['surum' => 2] + (array) $c->belge + ['ag' => $c->ag], 200, ['Content-Disposition' => "attachment; filename=\"$kod.ors\"", 'Content-Type' => 'application/octet-stream', 'X-Content-Type-Options' => 'nosniff'], JSON_UNESCAPED_UNICODE | JSON_PRESERVE_ZERO_FRACTION);
    }

    public function karar(Request $istek, string $kod)
    {
        $v = $istek->validate(['karar' => 'required|in:onay,geri,kapat', 'surum' => 'required|integer', 'gerekce' => 'nullable|string|max:300']);
        DB::transaction(function () use ($v, $kod) {
            $p = Paylasim::query()->where('kod', $kod)->lockForUpdate()->firstOrFail();
            abort_if($p->updated_at->getTimestamp() !== (int) $v['surum'], 409, 'Bu paylaşım sen bakarken değişti. Sayfayı yenile, yeniden bak.');
            abort_if($v['karar'] !== 'onay' && trim($v['gerekce'] ?? '') === '', 422, 'Sahibine gösterilecek nedeni yaz');
            DB::table('bildirimler')->where('paylasim_id', $p->id)->delete(); // karar verildi, bildirim saklanmaz
            if ($v['karar'] !== 'onay') {
                $p->update(['durum' => $v['karar'] === 'geri' ? 'geri' : 'kapali', 'gerekce' => trim($v['gerekce'])]);

                return;
            }
            // Yayındaki eski hal varsa yenisi onun yerine geçer; bağlantısı ve sayısı değişmez
            $eski = Paylasim::query()->where('user_id', $p->user_id)->where('kimlik', $p->kimlik)->where('durum', 'yayinda')->whereKeyNot($p->id)->first();
            if ($eski) {
                $eski->update($p->only(['baslik', 'aciklama', 'arama', 'grup', 'lisans', 'takma', 'kaynak', 'boyut', 'resim', 'icerik']) + ['yayin' => now()]);
                $p->delete();
            } else {
                $p->update(['durum' => 'yayinda', 'gerekce' => null, 'yayin' => $p->yayin ?? now()]);
            }
        });

        return redirect('/admin/paylasim');
    }
}
