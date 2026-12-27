<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/** Paylaşımları inceleyecek bir yönetici tanımlı değilse topluluk bölümü kapalıdır. */
class PaylasimAcik
{
    public function handle(Request $istek, Closure $devam)
    {
        abort_unless(config('ors.yonetici') !== [], 404, 'Topluluk bölümü kapalı');

        return $devam($istek);
    }
}
