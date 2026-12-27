@extends('sayfa')
@section('baslik', 'Gizlilik')
@section('ic')
<h1>Gizlilik</h1>
<p class="t">Son güncelleme: 28 Aralık 2026</p>
@if (config('ors.giris_acik'))
<h2>Hesap gerekir mi</h2>
<p>app.orscad.com'daki programa hesapla girilir. Hesap açmak istemezsen programı GitHub'dan indirip kendi bilgisayarında çalıştırabilirsin; o zaman tasarımların bize gönderilmez. Reklam ve ziyaretçi izleme aracı kullanmıyoruz. Siteyi barındıran Hostinger, her web sunucusunda olduğu gibi güvenlik için IP adresi, zaman ve istenen sayfa gibi erişim kayıtları tutabilir.</p>
@else
<h2>Giriş yapmadan kullanırken</h2>
<p>Üyelik gerekmez. Tasarımların tarayıcının kendi deposunda, yalnız senin bilgisayarında durur; bize gönderilmez. Reklam ve ziyaretçi izleme aracı kullanmıyoruz. Siteyi barındıran Hostinger, her web sunucusunda olduğu gibi güvenlik için IP adresi, zaman ve istenen sayfa gibi erişim kayıtları tutabilir.</p>
@endif
<p>Site, oturumu tanımak ve sahte istekleri önlemek için iki zorunlu çerez kullanır: <code>ors-oturum</code> ve <code>XSRF-TOKEN</code>.</p>
@if (config('ors.giris_acik'))
<h2>E-posta ve şifreyle üye olursan</h2>
<p>Adını, e-posta adresini ve şifrenin geri çevrilemeyen özetini saklarız. Şifrenin kendisi saklanmaz. Doğrulama ve şifre yenileme postaları <code>destek@orscad.com</code> adresinden gelir.</p>
<h2>Google ile giriş yaparsan</h2>
<p>Google'dan yalnız adını, e-posta adresini ve hesap kimliğini alırız. Şifreni görmeyiz. Google hesabındaki başka hiçbir bilgiye erişmeyiz. Google düğmesi, sen "Hesap aç" ya da "Giriş yap" düğmesine basana kadar yüklenmez.</p>
<p>Girişliyken kaydettiğin tasarımlar hesabına da kaydedilir. Sen paylaşmadıkça bunlar yalnız sana görünür; reklam için ya da yapay zekâ eğitimi için kullanılmaz, satılmaz.</p>
<p>Google'dan alınan bilgiler, <a href="https://developers.google.com/terms/api-services-user-data-policy">Google API Hizmetleri Kullanıcı Verileri Politikası</a>'na ve oradaki sınırlı kullanım kurallarına uygun olarak yalnız giriş ve bulut kayıt için kullanılır.</p>
<h2>Toplulukla paylaşırsan</h2>
<p>Paylaş düğmesine basıp gönderdiğin tasarımın bir kopyası, incelenip onaylanınca bütün üyelere görünür: adı, açıklaması, resmi, içeriği, seçtiğin lisans ve yazdığın görünen ad. Hesabındaki ad ve e-posta gösterilmez. İnceleyen yönetici paylaşımı kimin gönderdiğini bilebilir. İstediğin an kaldırabilirsin; daha önce başkalarının açtığı kopyalar onlarda kalır.</p>
<h2>Verilerin senin elinde</h2>
<p>Hesap menüsünden bütün verini tek dosyada indirebilir, hesabını silebilirsin. Hesabı sildiğinde hesap bilgilerin, buluttaki tasarımların ve paylaşımların veritabanından hemen silinir. Barındırma şirketinin yedeklerinden, yedek süresi dolunca çıkar.</p>
<p>Ayrıntılar: <a href="/kvkk">KVKK aydınlatma metni</a>. Soruların için: <a href="mailto:{{ config('ors.iletisim') }}">{{ config('ors.iletisim') }}</a></p>
@else
<h2>Hesap ve giriş</h2>
<p>Hesap açma ve bulutta kayıt hazırlanıyor, şu an kapalı. Açılmadan önce bu sayfa ve KVKK aydınlatma metni güncellenecek.</p>
@endif
@endsection
