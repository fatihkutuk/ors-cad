<?php

namespace App\Http\Controllers;

use App\Models\Paylasim;
use App\Models\Tasarim;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Kim ne kadar kullanıyor. Tasarımların adı ve içeriği burada bilerek yoktur: gizlilik metni "yalnız sana görünür" der.
 * Son kullanım ayrıca izlenmez; son giriş ile son kayıttan hangisi yeniyse odur.
 */
class YonetimController
{
    private const SIRA = ['son' => 'Son kullanım', 'kayit' => 'Kayıt', 'adet' => 'Tasarım', 'boyut' => 'Yer', 'ad' => 'Ad'];

    private const SAYFA = 50;

    public function __invoke(Request $istek)
    {
        $v = $istek->validate(['sira' => 'nullable|in:'.implode(',', array_keys(self::SIRA)), 'sayfa' => 'nullable|integer|min:1|max:100000', 'ara' => 'nullable|string|max:190']);
        $sira = $v['sira'] ?? 'son';
        $ara = $istek->isMethod('post') ? trim($v['ara'] ?? '') : ''; // aranan ad ya da e-posta adres satırına ve kayıtlara düşmesin

        $alt = User::query()->select(['id', 'ad', 'eposta', 'google_id', 'dogrulandi', 'son_giris', 'created_at'])
            ->selectRaw('CASE WHEN sifre IS NULL THEN 0 ELSE 1 END AS sifreli')
            ->withCount('tasarimlar as adet')->withSum('tasarimlar as boyut', 'boyut')->withMax('tasarimlar as son_kayit', 'updated_at');
        $son = 'CASE WHEN son_giris IS NULL OR son_kayit > son_giris THEN COALESCE(son_kayit, son_giris) ELSE son_giris END';
        $hepsi = fn () => DB::query()->fromSub($alt, 'k');

        $liste = $hepsi()->select('*')->selectRaw("$son AS son");
        if ($ara !== '') {
            $kalip = '%'.strtr(mb_strtolower($ara, 'UTF-8'), ['|' => '||', '%' => '|%', '_' => '|_']).'%';
            $liste->where(fn ($q) => $q->whereRaw("LOWER(ad) LIKE ? ESCAPE '|'", [$kalip])->orWhereRaw("LOWER(eposta) LIKE ? ESCAPE '|'", [$kalip]));
        }
        match ($sira) {
            'son' => $liste->orderByRaw("$son DESC"),
            'kayit' => $liste->orderByDesc('created_at'),
            'ad' => $liste->orderBy('ad'),
            default => $liste->orderByRaw("COALESCE($sira, 0) DESC"),
        };
        $bulunan = (clone $liste)->count();
        $sayfa = min((int) ($v['sayfa'] ?? 1), max(1, (int) ceil($bulunan / self::SAYFA)));

        return response()->view('yonetim', [
            'kisiler' => $liste->orderBy('id')->offset(($sayfa - 1) * self::SAYFA)->limit(self::SAYFA)->get(),
            'bekleyen' => Paylasim::where('durum', 'incelemede')->count(),
            'bulunan' => $bulunan, 'sayfa' => $sayfa, 'sayfalar' => (int) ceil($bulunan / self::SAYFA), 'sira' => $sira, 'siralar' => self::SIRA, 'ara' => $ara,
            'ozet' => [
                'Üye' => User::whereNotNull('dogrulandi')->count(),
                'Son 7 günde yeni' => User::whereNotNull('dogrulandi')->where('created_at', '>=', now()->subDays(7))->count(),
                'Son 7 günde kullanan' => $hepsi()->whereRaw("$son >= ?", [now()->subDays(7)->toDateTimeString()])->count(),
                'Son 30 günde kullanan' => $hepsi()->whereRaw("$son >= ?", [now()->subDays(30)->toDateTimeString()])->count(),
                'Tasarım' => Tasarim::count(),
                'Toplam yer' => self::yer((int) Tasarim::sum('boyut')),
            ],
        ]);
    }

    public static function yer(int $bayt): string
    {
        return match (true) {
            $bayt >= 1 << 20 => number_format($bayt / (1 << 20), 1, ',', '.').' MB',
            $bayt > 0 => number_format(max(1, $bayt / 1024), 0, ',', '.').' KB',
            default => '0',
        };
    }

    public static function tarih(?string $t): string
    {
        return $t ? Carbon::parse($t, 'UTC')->timezone('Europe/Istanbul')->format('d.m.Y H:i') : 'yok';
    }
}
