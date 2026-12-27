<?php

use App\Http\Controllers\DurumController;
use App\Http\Controllers\HesapController;
use App\Http\Controllers\PaylasimController;
use App\Http\Controllers\TasarimController;
use App\Http\Controllers\YonetimController;
use App\Http\Middleware\GirisAcik;
use App\Http\Middleware\PaylasimAcik;
use App\Http\Middleware\Yonetici;
use Illuminate\Support\Facades\Route;

Route::view('/gizlilik', 'gizlilik');
Route::get('/kvkk', fn () => config('ors.giris_acik') ? view('kvkk') : redirect('/gizlilik'));

Route::match(['get', 'post'], '/admin', YonetimController::class)->middleware(['throttle:60,1,yonetim', 'auth.session', Yonetici::class]);

Route::middleware(['throttle:120,1,yonetim2', 'auth.session', Yonetici::class])->prefix('admin/paylasim')->group(function () {
    Route::get('', [PaylasimController::class, 'yonet']);
    Route::get('{kod}/resim', [PaylasimController::class, 'resim']);
    Route::get('{kod}/dosya', [PaylasimController::class, 'dosya']);
    Route::post('{kod}', [PaylasimController::class, 'karar']);
});

Route::prefix('api')->group(function () {
    Route::get('durum', DurumController::class)->middleware('throttle:20,1,durum');
    Route::get('oturum', [HesapController::class, 'oturum'])->middleware('throttle:120,1');

    Route::middleware([GirisAcik::class, 'throttle:15,1,hesap'])->group(function () {
        Route::post('google', [HesapController::class, 'google']);
        Route::post('kayit', [HesapController::class, 'kayit']);
        Route::post('dogrula', [HesapController::class, 'dogrula']);
        Route::post('giris', [HesapController::class, 'giris']);
        Route::post('unuttum', [HesapController::class, 'unuttum']);
        Route::post('sifre', [HesapController::class, 'sifre']);
    });

    // auth.session: şifre değişince öteki cihazlardaki oturumlar düşer
    Route::middleware([GirisAcik::class, 'auth', 'auth.session', 'throttle:120,1,api'])->group(function () {
        Route::post('cikis', [HesapController::class, 'cikis']);
        Route::get('verilerim', [HesapController::class, 'verilerim'])->middleware('throttle:5,1,indir');
        Route::get('profil', [HesapController::class, 'profil']);
        Route::patch('hesap', [HesapController::class, 'guncelle'])->middleware('throttle:20,1,ad');
        Route::post('sifre-degistir', [HesapController::class, 'sifreDegistir'])->middleware('throttle:10,1,sifre');
        Route::delete('hesap', [HesapController::class, 'sil'])->middleware('throttle:5,1,sil');

        Route::get('tasarimlar', [TasarimController::class, 'liste']);
        Route::get('tasarimlar/{kimlik}', [TasarimController::class, 'oku']);
        Route::put('tasarimlar/{kimlik}', [TasarimController::class, 'yaz']);
        Route::delete('tasarimlar/{kimlik}', [TasarimController::class, 'sil']);

        Route::middleware(PaylasimAcik::class)->group(function () {
            Route::get('topluluk', [PaylasimController::class, 'liste']);
            Route::get('topluluk/{kod}', [PaylasimController::class, 'oku'])->middleware('throttle:40,1,topluluk');
            Route::get('paylasimlarim', [PaylasimController::class, 'benim']);
            Route::post('topluluk', [PaylasimController::class, 'gonder'])->middleware('throttle:10,10,paylas');
            Route::post('topluluk/{kod}/bildir', [PaylasimController::class, 'bildir'])->middleware('throttle:10,10,bildir');
        });
        Route::delete('topluluk/{kod}', [PaylasimController::class, 'sil']);
    });
});
