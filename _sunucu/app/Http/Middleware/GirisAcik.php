<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class GirisAcik
{
    public function handle(Request $istek, Closure $devam)
    {
        abort_unless(config('ors.giris_acik'), 403, 'Giriş şu an kapalı');

        return $devam($istek);
    }
}
