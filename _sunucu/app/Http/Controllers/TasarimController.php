<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TasarimController
{
    private const KIMLIK = '/^[a-z0-9]{6,40}$/';

    public function liste(Request $istek): JsonResponse
    {
        return response()->json(['tasarimlar' => $istek->user()->tasarimlar()->orderByDesc('zaman')
            ->get(['kimlik', 'ad', 'zaman', 'surum', 'resim'])]);
    }

    public function oku(Request $istek, string $kimlik): JsonResponse
    {
        $t = $istek->user()->tasarimlar()->where('kimlik', $kimlik)->firstOrFail();

        return response()->json(['kimlik' => $t->kimlik, 'ad' => $t->ad, 'zaman' => $t->zaman, 'surum' => $t->surum, 'resim' => $t->resim, 'icerik' => json_decode($t->icerik)]);
    }

    /**
     * `surum`: cihazın bildiği son sürüm, yeni tasarımda 0. Sunucudaki farklıysa 409 döner ve hiçbir şey yazılmaz;
     * böylece başka cihazda yapılan değişiklik sessizce ezilmez.
     */
    public function yaz(Request $istek, string $kimlik): JsonResponse
    {
        abort_unless(preg_match(self::KIMLIK, $kimlik) === 1, 422, 'Geçersiz kimlik');
        $v = $istek->validate([
            'ad' => 'required|string|max:120',
            'zaman' => 'required|integer|min:0|max:9999999999999',
            'surum' => 'required|integer|min:0',
            'resim' => ['nullable', 'string', 'max:200000', 'regex:#^data:image/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$#'],
        ]);
        // İçerik ham haliyle saklanır: PHP dizisine çevirmek boş nesneyi ({}) boş diziye ([]) dönüştürürdü.
        $icerik = json_decode($istek->getContent())->icerik ?? null;
        abort_unless(is_object($icerik) && is_object($icerik->belge ?? null) && is_array($icerik->belge->dugum ?? null), 422, 'Tasarım okunamadı');
        $metin = json_encode($icerik, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PRESERVE_ZERO_FRACTION | JSON_THROW_ON_ERROR);
        $boyut = strlen($metin) + strlen($v['resim'] ?? '');
        abort_if($boyut > config('ors.tasarim_boyu'), 413, 'Tasarım bulut için çok büyük');

        $k = $istek->user();

        return DB::transaction(function () use ($k, $kimlik, $v, $metin, $boyut) {
            $k->newQuery()->whereKey($k->id)->lockForUpdate()->first(); // aynı hesabın kayıtları sıraya girer
            $t = $k->tasarimlar()->where('kimlik', $kimlik)->first(['id', 'surum', 'boyut']);
            if (($t->surum ?? 0) !== (int) $v['surum']) {
                return response()->json(['message' => 'Tasarım başka bir cihazda değişmiş', 'surum' => $t->surum ?? 0], 409);
            }
            abort_if(! $t && $k->tasarimlar()->count() >= config('ors.hesap_adedi'), 413, 'Hesabında yer kalmadı');
            abort_if($k->tasarimlar()->sum('boyut') - ($t->boyut ?? 0) + $boyut > config('ors.hesap_boyu'), 413, 'Hesabında yer kalmadı');

            $veri = ['ad' => $v['ad'], 'zaman' => $v['zaman'], 'surum' => $v['surum'] + 1, 'boyut' => $boyut, 'resim' => $v['resim'] ?? null, 'icerik' => $metin];
            $t ? $t->update($veri) : $k->tasarimlar()->create($veri + ['kimlik' => $kimlik]);

            return response()->json(['surum' => $veri['surum']]);
        });
    }

    public function sil(Request $istek, string $kimlik): JsonResponse
    {
        $v = $istek->validate(['surum' => 'required|integer|min:0']);
        $k = $istek->user();

        return DB::transaction(function () use ($k, $kimlik, $v) {
            $t = $k->tasarimlar()->where('kimlik', $kimlik)->lockForUpdate()->first(['id', 'surum']);
            if ($t && $t->surum !== (int) $v['surum']) {
                return response()->json(['message' => 'Tasarım başka bir cihazda değişmiş', 'surum' => $t->surum], 409);
            }
            $t?->delete();

            return response()->json(['tamam' => true]);
        });
    }
}
