@php use App\Http\Controllers\YonetimController as Y; @endphp
@extends('sayfa')
@section('baslik', 'Yönetim')
@section('ic')
<style>
main,header{max-width:1120px}.oz{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:20px 0 28px}
.oz div{border:1px solid var(--c);border-radius:10px;padding:14px 16px}.oz b{display:block;font-size:26px;line-height:1.2;font-variant-numeric:tabular-nums}.oz span{color:var(--s);font-size:14px}
form{display:flex;gap:8px;margin:0 0 12px}input,button{font:inherit;color:inherit;background:var(--z);border:1px solid var(--c);border-radius:8px;padding:8px 12px}input{flex:1;max-width:340px}button{cursor:pointer}
.kay{overflow-x:auto}th,td{white-space:nowrap}th:last-child,td:last-child{padding-left:20px}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums}td small{display:block;color:var(--s)}th a{text-decoration:none}th a[aria-current]{color:var(--y);text-decoration:underline;text-underline-offset:4px}
.bar{display:block;width:90px;height:4px;border-radius:2px;background:var(--c);margin:6px 0 0 auto;overflow:hidden}.bar i{display:block;height:100%;background:var(--b)}nav{display:flex;gap:16px;margin:16px 0}
</style>
<h1>Yönetim</h1>
<p class="t">Üyeler ve ne kadar kullandıkları. Tasarımların adı ve içeriği burada görünmez. <a href="/admin/paylasim">Paylaşımlar: {{ $bekleyen }} onay bekliyor</a></p>
<div class="oz">@foreach ($ozet as $ad => $deger)<div><b>{{ $deger }}</b><span>{{ $ad }}</span></div>@endforeach</div>
<form method="post" action="/admin?sira={{ $sira }}">@csrf<input name="ara" value="{{ $ara }}" placeholder="Ad ya da e-posta" aria-label="Ad ya da e-posta" maxlength="190"><button>Ara</button></form>
@if ($ara !== '')<p>{{ $bulunan }} sonuç. <a href="/admin?sira={{ $sira }}">Bütün üyeler</a></p>@endif
<div class="kay"><table>
<tr>@foreach (['ad' => 0, 'kayit' => 0, 'son' => 0, 'adet' => 1, 'boyut' => 1] as $s => $sag)<th @class(['n' => $sag])><a href="/admin?sira={{ $s }}" @if ($s === $sira) aria-current="true" @endif>{{ $siralar[$s] }}</a></th>@endforeach<th>Giriş</th></tr>
@forelse ($kisiler as $k)
<tr><td>{{ $k->ad }}<small>{{ $k->eposta }}</small></td><td>{{ Y::tarih($k->created_at) }}</td><td>{{ Y::tarih($k->son) }}</td><td class="n">{{ $k->adet }}</td>
<td class="n">{{ Y::yer((int) $k->boyut) }}<span class="bar"><i style="width:{{ min(100, round($k->boyut / config('ors.hesap_boyu') * 100, 1)) }}%"></i></span></td>
<td>{{ implode(' ve ', array_filter([$k->google_id ? 'Google' : null, $k->sifreli ? 'şifre' : null])) ?: 'yok' }}@if (! $k->dogrulandi)<small>e-posta doğrulanmadı</small>@endif</td></tr>
@empty
<tr><td colspan="6">Kimse bulunamadı.</td></tr>
@endforelse
</table></div>
@if ($ara === '' && $sayfalar > 1)<nav>@if ($sayfa > 1)<a href="/admin?sira={{ $sira }}&amp;sayfa={{ $sayfa - 1 }}">Önceki</a>@endif<span>{{ $sayfa }} / {{ $sayfalar }}</span>@if ($sayfa < $sayfalar)<a href="/admin?sira={{ $sira }}&amp;sayfa={{ $sayfa + 1 }}">Sonraki</a>@endif</nav>@endif
<p class="t">Çizgi, hesap başına {{ Y::yer((int) config('ors.hesap_boyu')) }} sınırının ne kadarının dolduğunu gösterir. Son kullanım, son giriş ile son kayıttan yeni olanıdır.</p>
@endsection
