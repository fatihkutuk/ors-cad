<?php

return [
    // Hesaplar açıktır. Acil durumda .env içine GIRIS_KAPALI=true yazılınca giriş düğmesi görünmez, giriş isteği reddedilir.
    'giris_acik' => ! env('GIRIS_KAPALI', false),
    'google_istemci' => env('GOOGLE_CLIENT_ID'),
    'google_anahtarlar' => 'https://www.googleapis.com/oauth2/v3/certs',
    'iletisim' => 'destek@orscad.com',

    'tasarim_boyu' => 8 * 1024 * 1024,   // tek tasarım, bayt
    'hesap_boyu' => 100 * 1024 * 1024,   // bir hesabın toplamı, bayt
    'hesap_adedi' => 300,
];
