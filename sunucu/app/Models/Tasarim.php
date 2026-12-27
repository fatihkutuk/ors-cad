<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tasarim extends Model
{
    protected $table = 'tasarimlar';

    protected $fillable = ['kimlik', 'ad', 'zaman', 'surum', 'boyut', 'resim', 'icerik'];

    protected function casts(): array
    {
        return ['zaman' => 'integer', 'surum' => 'integer', 'boyut' => 'integer'];
    }
}
