<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use RuntimeException;

/** Paylaşımlı sunucuda komut satırı yok: yeni tablo tanımı gelince ilk istekte bir kez uygulanır. */
class Kurulum
{
    public function handle(Request $istek, Closure $devam)
    {
        if (! app()->environment('production') || ! config('ors.giris_acik')) { // hesap kapalıyken veritabanı hiç gerekmez
            return $devam($istek);
        }

        $dosyalar = glob(database_path('migrations/*.php'));
        $iz = storage_path('app/sema-'.md5(implode('|', array_map('basename', $dosyalar))));
        if (! is_file($iz)) {
            $kilit = fopen(storage_path('app/sema.kilit'), 'c');
            flock($kilit, LOCK_EX);
            try {
                clearstatcache();
                if (! is_file($iz)) {
                    if (Artisan::call('migrate', ['--force' => true]) !== 0) {
                        throw new RuntimeException('Tablolar kurulamadı: '.Artisan::output());
                    }
                    touch($iz);
                }
            } finally {
                flock($kilit, LOCK_UN);
                fclose($kilit);
            }
        }

        return $devam($istek);
    }
}
