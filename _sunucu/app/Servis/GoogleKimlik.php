<?php

namespace App\Servis;

use Firebase\JWT\JWK;
use Firebase\JWT\JWT;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Throwable;

/** Google'ın verdiği kimlik belgesini (ID token) doğrular. Geçersizse null döner. */
class GoogleKimlik
{
    public function dogrula(string $belge, string $nonce): ?object
    {
        $k = $this->coz($belge, false) ?? $this->coz($belge, true); // Google anahtarını yenilediyse bir kez taze listeyle dene
        if (! $k) {
            return null;
        }

        $uygun = ($k->aud ?? null) === config('ors.google_istemci')
            && in_array($k->iss ?? null, ['https://accounts.google.com', 'accounts.google.com'], true)
            && ($k->email_verified ?? false) === true
            && is_string($k->sub ?? null) && $k->sub !== ''
            && isset($k->exp)
            && $nonce !== '' && hash_equals($nonce, (string) ($k->nonce ?? ''));

        return $uygun ? $k : null;
    }

    private function coz(string $belge, bool $taze): ?object
    {
        try {
            if ($taze) {
                // Bozuk belge yağmuru Google'a istek yağmuruna dönmesin
                if (! Cache::add('google-taze', 1, 60)) {
                    return null;
                }
                Cache::forget('google-anahtar');
            }
            $liste = Cache::remember('google-anahtar', 3600, fn () => Http::timeout(8)->get(config('ors.google_anahtarlar'))->throw()->json());
            JWT::$leeway = 30;

            return JWT::decode($belge, JWK::parseKeySet($liste, 'RS256'));
        } catch (Throwable) {
            return null;
        }
    }
}
