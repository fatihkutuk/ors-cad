<?php

namespace App\Servis;

use App\Mail\Posta;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Throwable;

/** E-postayla giden tek kullanımlık bağlantılar. Veritabanında yalnız özetleri durur. */
class Baglanti
{
    private const SURE = ['dogrula' => 24 * 60, 'sifre' => 60]; // dakika

    public function gonder(User $k, string $tur): void
    {
        $gizli = Str::random(64);
        DB::table('baglantilar')->updateOrInsert(['user_id' => $k->id, 'tur' => $tur], ['ozet' => hash('sha256', $gizli), 'son' => now()->addMinutes(self::SURE[$tur])]);
        // # sonrası sunucu kayıtlarına ve yönlendiren adrese düşmez
        $this->posta($k->eposta, $tur, ['ad' => $k->ad, 'adres' => rtrim(config('app.url'), '/')."/#$tur=$gizli"]);
    }

    /** Geçerliyse sahibini döner, bağlantıyı tüketmez. */
    public function bak(string $gizli, string $tur): ?User
    {
        return User::find(DB::table('baglantilar')->where('ozet', hash('sha256', $gizli))->where('tur', $tur)->where('son', '>', now())->value('user_id'));
    }

    /** Geçerliyse bağlantıyı tüketir ve sahibini döner. */
    public function kullan(string $gizli, string $tur): ?User
    {
        $s = DB::table('baglantilar')->where('ozet', hash('sha256', $gizli))->where('tur', $tur)->where('son', '>', now())->first();
        if (! $s || DB::table('baglantilar')->where('id', $s->id)->delete() !== 1) {
            return null;
        }

        return User::find($s->user_id);
    }

    /** Yanıttan sonra gider: hem beklenmez hem de adresin kayıtlı olup olmadığı süreden anlaşılmaz. */
    public function posta(string $kime, string $tur, array $veri): void
    {
        if (! config('mail.mailers.smtp.password')) {
            return;
        }
        dispatch(function () use ($kime, $tur, $veri) {
            try {
                Mail::to($kime)->send(new Posta($tur, $veri));
            } catch (Throwable $h) {
                report($h);
            }
        })->afterResponse();
    }
}
