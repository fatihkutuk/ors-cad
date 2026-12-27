<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;

class User extends Authenticatable
{
    protected $fillable = ['google_id', 'ad', 'eposta', 'dogrulandi', 'sifre', 'son_giris'];

    protected $hidden = ['sifre', 'remember_token'];

    protected $authPasswordName = 'sifre';

    protected function casts(): array
    {
        return ['son_giris' => 'datetime', 'dogrulandi' => 'datetime', 'sifre' => 'hashed'];
    }

    public function yonetici(): bool
    {
        return $this->dogrulandi !== null && in_array($this->eposta, config('ors.yonetici'), true);
    }

    public function tasarimlar(): HasMany
    {
        return $this->hasMany(Tasarim::class);
    }
}
