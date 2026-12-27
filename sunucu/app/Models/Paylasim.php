<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Paylasim extends Model
{
    public const LISANS = ['CC0' => 'CC0 1.0', 'CC-BY' => 'CC BY 4.0', 'CC-BY-SA' => 'CC BY-SA 4.0'];

    public const GRUP = ['mekanik' => 'Mekanik', 'elektronik' => 'Elektronik ve kutu', 'robot' => 'Robot ve dron', 'su' => 'Su ve bahçe', 'ev' => 'Ev ve atölye', 'oyun' => 'Oyun ve model', 'diger' => 'Öteki'];

    public const NEDEN = ['telif' => 'Başkasının tasarımı', 'uygunsuz' => 'Uygunsuz içerik', 'bozuk' => 'Açılmıyor ya da bozuk', 'diger' => 'Başka neden'];

    protected $table = 'paylasimlar';

    protected $fillable = ['kod', 'user_id', 'kimlik', 'baslik', 'aciklama', 'arama', 'grup', 'lisans', 'takma', 'kaynak', 'durum', 'gerekce', 'boyut', 'resim', 'icerik', 'yayin'];

    protected function casts(): array
    {
        return ['acilma' => 'integer', 'boyut' => 'integer', 'yayin' => 'datetime'];
    }
}
