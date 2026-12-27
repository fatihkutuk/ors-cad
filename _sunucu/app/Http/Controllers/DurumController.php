<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\Mailer\Transport\Smtp\SmtpTransport;
use Throwable;

/**
 * Ayar dosyasını açmadan şifrelerin çalıştığını gösterir: yalnız evet ya da hayır der, ayrıntı vermez.
 * Sonuç bir dakika saklanır; ne kadar çağrılırsa çağrılsın dakikada bir kez denenir. Posta göndermez, yalnız oturum açar.
 */
class DurumController
{
    public function __invoke(): JsonResponse
    {
        return response()->json(Cache::remember('durum', 60, fn () => [
            'veritabani' => $this->dene(fn () => DB::select('select 1') !== []),
            'posta' => (bool) config('mail.mailers.smtp.password') && $this->dene(function () {
                $t = Mail::mailer('smtp')->getSymfonyTransport();
                if ($t instanceof SmtpTransport) {
                    $t->start();
                    $t->stop();
                }

                return true;
            }),
        ]));
    }

    private function dene(callable $is): bool
    {
        try {
            return $is();
        } catch (Throwable) {
            return false;
        }
    }
}
