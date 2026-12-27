@php use App\Models\Paylasim as P; use App\Http\Controllers\YonetimController as Y; @endphp
@extends('sayfa')
@section('baslik', 'Paylaşımlar')
@section('ic')
<style>
main,header{max-width:1000px}article{display:grid;grid-template-columns:240px 1fr;gap:20px;padding:20px 0;border-bottom:1px solid var(--c)}article img{width:100%;border-radius:8px;border:1px solid var(--c)}h3{margin:0;font-size:18px}article p{margin:6px 0;overflow-wrap:anywhere}
form{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}input,button{font:inherit;color:inherit;background:var(--z);border:1px solid var(--c);border-radius:8px;padding:8px 12px}input{flex:1 1 220px}button{cursor:pointer}button.o{background:var(--b);border-color:var(--b);color:#fff}
@media(max-width:640px){article{grid-template-columns:1fr}}
</style>
<p><a href="/admin">Üyeler</a></p><h1>Paylaşımlar</h1>
<p class="t">Onaylamadığın tasarım kimseye görünmez. Karar vermeden önce dosyayı indirip programda İçe al ile aç.</p>
@foreach (['Onay bekleyen' => $bekleyen, 'Bildirilen' => $bildirilen, 'Yayında' => $yayinda] as $ad => $l)
<h2>{{ $ad }}: {{ $ad === 'Yayında' ? $toplam : $l->count() }}{{ $ad !== 'Yayında' && $l->count() === 100 ? ' ve fazlası' : '' }}</h2>
@foreach ($l as $p)
<article><img src="/admin/paylasim/{{ $p->kod }}/resim" alt="" loading="lazy"><div>
<h3>{{ $p->baslik }}</h3><p class="t">{{ $p->takma }} · {{ P::GRUP[$p->grup] ?? $p->grup }} · {{ P::LISANS[$p->lisans] ?? $p->lisans }} · {{ Y::yer($p->boyut) }} · {{ Y::tarih($p->updated_at) }}</p>
<p>{{ $p->aciklama }}</p>@if ($p->kaynak)<p class="t">Kaynak: {{ $p->kaynak }}</p>@endif
@foreach ($bildirim[$p->id] ?? [] as $b)<p><b>Bildirim:</b> {{ P::NEDEN[$b->neden] ?? $b->neden }}@if ($b->aciklama). {{ $b->aciklama }}@endif</p>@endforeach
<p><a href="/admin/paylasim/{{ $p->kod }}/dosya">Örs dosyasını indir</a></p>
<form method="post" action="/admin/paylasim/{{ $p->kod }}">@csrf<input type="hidden" name="surum" value="{{ $p->updated_at->getTimestamp() }}">
@if ($p->durum !== 'yayinda' || isset($bildirim[$p->id]))<button class="o" name="karar" value="onay">{{ $p->durum === 'yayinda' ? 'Sorun yok' : 'Yayınla' }}</button>@endif
<input name="gerekce" maxlength="300" placeholder="Geri çevirme nedeni (sahibi görür)" aria-label="Geri çevirme nedeni">
@if ($p->durum === 'yayinda')<button name="karar" value="kapat">Yayından kaldır</button>@else<button name="karar" value="geri">Geri çevir</button>@endif
</form></div></article>
@endforeach
@endforeach
@if ($toplam > 50)<p>@if ($sayfa > 1)<a href="/admin/paylasim?sayfa={{ $sayfa - 1 }}">Önceki</a> @endif{{ $sayfa }} / {{ (int) ceil($toplam / 50) }}@if ($sayfa * 50 < $toplam) <a href="/admin/paylasim?sayfa={{ $sayfa + 1 }}">Sonraki</a>@endif</p>@endif
@endsection
