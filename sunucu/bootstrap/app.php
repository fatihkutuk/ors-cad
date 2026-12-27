<?php

use App\Http\Middleware\Kurulum;
use App\Http\Middleware\Basliklar;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

$kok = dirname(__DIR__);

$uygulama = Application::configure(basePath: $kok)
    ->withRouting(web: __DIR__.'/../routes/web.php')
    ->withMiddleware(function (Middleware $middleware): void {
        // Kurulum en başta: oturum ve hız sınırı çalışmadan önce klasörler ve tablolar hazır olmalı.
        $middleware->web(prepend: [Kurulum::class], append: [Basliklar::class]);
        $middleware->redirectGuestsTo(fn () => null);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(fn (Request $istek) => $istek->is('api/*'));
    })->create();

// Yayında .env ve kalıcı dosyalar site klasörünün (public_html) dışında durur:
//   alan-adi/.env, alan-adi/ors-depo, alan-adi/public_html/_sunucu (bu klasör)
// Böylece her yayında yenilenen public_html bunlara dokunmaz ve hiçbiri web'den açılamaz.
$disari = dirname($kok, 2);
if (basename($kok) === '_sunucu' && is_file($disari.'/.env')) {
    $depo = $disari.'/ors-depo';
    foreach (['app', 'logs', 'framework/cache/data', 'framework/sessions', 'framework/views'] as $k) {
        is_dir("$depo/$k") || @mkdir("$depo/$k", 0700, true);
    }
    $uygulama->useEnvironmentPath($disari)->useStoragePath($depo);

    // APP_KEY elle girilmediyse ilk açılışta üretilir ve yalnız sunucuda saklanır.
    $anahtar = $depo.'/app/anahtar';
    if (! preg_match('/^APP_KEY=\S+/m', (string) file_get_contents($disari.'/.env'))) {
        if ($d = @fopen($anahtar, 'x')) {
            fwrite($d, 'base64:'.base64_encode(random_bytes(32)));
            fclose($d);
            @chmod($anahtar, 0600);
        }
        $_ENV['APP_KEY'] = $_SERVER['APP_KEY'] = trim((string) file_get_contents($anahtar));
    }
}

return $uygulama;
