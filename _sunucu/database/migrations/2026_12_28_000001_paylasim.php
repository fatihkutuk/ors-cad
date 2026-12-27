<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Özel tasarımdan ayrı bir kopyadır: sahibi tasarımını değiştirince yayındaki hali değişmez.
        Schema::create('paylasimlar', function (Blueprint $t) {
            $t->id();
            $t->string('kod', 16)->unique();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('kimlik', 40);              // sahibinin tasarımı; dışarı verilmez
            $t->string('baslik', 80);
            $t->string('aciklama', 600);
            $t->text('arama');                     // ad, açıklama ve görünen ad, küçük harfle
            $t->string('grup', 20);
            $t->string('lisans', 12);
            $t->string('takma', 40);               // görünen ad: hesaptaki ad ve e-posta dışarı verilmez
            $t->text('kaynak')->nullable();        // başka paylaşımdan türediyse bütün zincir: ad, yapan, lisans
            $t->string('durum', 12);               // incelemede, yayinda, geri, kapali
            $t->string('gerekce', 300)->nullable();
            $t->unsignedInteger('acilma')->default(0);
            $t->unsignedInteger('boyut');
            $t->mediumText('resim');
            $t->longText('icerik');
            $t->timestamp('yayin')->nullable();
            $t->timestamps();
            $t->index(['durum', 'yayin']);
            $t->index(['user_id', 'kimlik']);
        });

        Schema::create('bildirimler', function (Blueprint $t) {
            $t->id();
            $t->foreignId('paylasim_id')->constrained('paylasimlar')->cascadeOnDelete();
            $t->foreignId('user_id')->constrained()->cascadeOnDelete();
            $t->string('neden', 12);
            $t->string('aciklama', 400)->nullable();
            $t->timestamps();
            $t->unique(['paylasim_id', 'user_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bildirimler');
        Schema::dropIfExists('paylasimlar');
    }
};
