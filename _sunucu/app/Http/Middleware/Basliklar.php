<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class Basliklar
{
    public function handle(Request $istek, Closure $devam)
    {
        $yanit = $devam($istek);
        $yanit->headers->set('X-Content-Type-Options', 'nosniff');
        $yanit->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        if ($istek->is('api/*')) {
            $yanit->headers->set('Cache-Control', 'no-store, private');
        }

        return $yanit;
    }
}
