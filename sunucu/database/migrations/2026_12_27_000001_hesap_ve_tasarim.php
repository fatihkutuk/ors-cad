<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $t) {
            $t->id();
            $t->string('google_id', 64)->nullable()->unique();
            $t->string('ad', 120);
            $t->string('eposta', 190)->unique();
            $t->timestamp('dogrulandi')->nullable();
            $t->string('sifre')->nullable();          // yalnız özeti; Google ile girende boş
            $t->timestamp('son_giris')->nullable();
            $t->rememberToken();
            $t->timestamps();
        });

        Schema::create('baglantilar', function (Blueprint $t) { // e-postayla giden tek kullanımlık bağlantılar
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('tur', 10);
            $t->string('ozet', 64)->unique();
            $t->timestamp('son');
            $t->unique(['user_id', 'tur']);
        });

        Schema::create('tasarimlar', function (Blueprint $t) {
            $t->id();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('kimlik', 40);
            $t->string('ad', 120);
            $t->unsignedBigInteger('zaman');          // kullanıcının cihazındaki kayıt anı, ms
            $t->unsignedInteger('surum')->default(1); // her kayıtta artar, çakışmayı yakalar
            $t->unsignedInteger('boyut');
            $t->mediumText('resim')->nullable();
            $t->longText('icerik');
            $t->timestamps();
            $t->unique(['user_id', 'kimlik']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tasarimlar');
        Schema::dropIfExists('baglantilar');
        Schema::dropIfExists('users');
    }
};
