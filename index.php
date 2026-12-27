<?php
// Örs CAD web sürümü: yalnız /api, /gizlilik, /kvkk ve /admin (altıyla) buraya gelir. Program dosyaları doğrudan sunulur.
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));
require __DIR__.'/_sunucu/vendor/autoload.php';
(require __DIR__.'/_sunucu/bootstrap/app.php')->handleRequest(Request::capture());
