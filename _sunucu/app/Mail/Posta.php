<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class Posta extends Mailable
{
    private const KONU = [
        'hosgeldin' => 'Örs CAD hesabın açıldı',
        'dogrula' => 'Örs CAD: e-posta adresini doğrula',
        'sifre' => 'Örs CAD: şifreni yenile',
        'var' => 'Örs CAD: bu adresle zaten hesabın var',
        'degisti' => 'Örs CAD: şifren değişti',
    ];

    public function __construct(public string $tur, public array $veri) {}

    public function envelope(): Envelope
    {
        return new Envelope(subject: self::KONU[$this->tur], replyTo: [new Address(config('ors.iletisim'))]);
    }

    public function content(): Content
    {
        return new Content(text: 'posta.'.$this->tur, with: $this->veri);
    }
}
