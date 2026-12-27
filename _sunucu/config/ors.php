<?php

return [
    // Hesaplar açıktır. Acil durumda .env içine GIRIS_KAPALI=true yazılınca giriş düğmesi görünmez, giriş isteği reddedilir.
    'giris_acik' => ! env('GIRIS_KAPALI', false),
    // Yönetim sayfasını (/admin) açabilen adresler, virgülle. Boşsa sayfa hiç yoktur.
    'yonetici' => array_values(array_filter(array_map(fn ($e) => mb_strtolower(trim($e), 'UTF-8'), explode(',', (string) env('YONETICI_EPOSTA', ''))))),
    'google_istemci' => env('GOOGLE_CLIENT_ID'),
    'google_anahtarlar' => 'https://www.googleapis.com/oauth2/v3/certs',
    'iletisim' => 'destek@orscad.com',

    'tasarim_boyu' => 8 * 1024 * 1024,   // tek tasarım, bayt
    'hesap_boyu' => 100 * 1024 * 1024,   // bir hesabın toplamı, bayt
    'hesap_adedi' => 300,
];
