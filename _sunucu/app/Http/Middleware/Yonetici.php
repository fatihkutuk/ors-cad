<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/** Yönetim sayfası yalnız .env içindeki YONETICI_EPOSTA adreslerine açılır. Ötekiler sayfanın varlığını görmez. */
class Yonetici
{
    public function handle(Request $istek, Closure $devam)
    {
        abort_unless(config('ors.giris_acik') && config('ors.yonetici') !== [], 404);
        $k = $istek->user();
        if (! $k) {
            return response()->view('yonetim-giris', [], 401)->header('X-Robots-Tag', 'noindex')->header('Cache-Control', 'no-store, private');
        }
        abort_unless($k->yonetici(), 404);
        $yanit = $devam($istek);
        $yanit->headers->add([
            'Cache-Control' => 'no-store, private',
            'X-Robots-Tag' => 'noindex',
            'Referrer-Policy' => 'same-origin',
            'Content-Security-Policy' => "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
        ]);

        return $yanit;
    }
}
