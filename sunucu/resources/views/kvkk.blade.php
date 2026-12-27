@extends('sayfa')
@section('baslik', 'KVKK aydınlatma metni')
@section('ic')
<h1>Kişisel verilerin korunması: aydınlatma metni</h1>
<p class="t">6698 sayılı Kanun md. 10 uyarınca. Son güncelleme: 27 Aralık 2026</p>
<h2>Veri sorumlusu</h2>
<p>Örs CAD, kişisel ve ticari olmayan bir açık kaynak projesidir. Veri sorumlusu gerçek kişi olarak <b>Fatih Kütük</b>'tür. İletişim: <a href="mailto:{{ config('ors.iletisim') }}">{{ config('ors.iletisim') }}</a></p>
<h2>Hangi veri, neden, hangi hukuki sebeple</h2>
<table>
<tr><th>Veri</th><th>Amaç</th><th>Hukuki sebep</th></tr>
<tr><td>Ad, e-posta, Google ile girersen Google hesap kimliği, şifreyle girersen şifrenin geri çevrilemeyen özeti</td><td>Hesap açmak, giriş yapmanı sağlamak, hesabınla ilgili bilgi vermek</td><td>Sözleşmenin kurulması ve ifası (md. 5/2-c)</td></tr>
<tr><td>Hesabına kaydettiğin tasarımlar</td><td>Tasarımlarını saklamak ve başka cihazda açabilmen</td><td>Sözleşmenin kurulması ve ifası (md. 5/2-c)</td></tr>
<tr><td>Toplulukla paylaştığın tasarımın kopyası, yazdığın görünen ad ve açıklama; bir paylaşımı bildirirsen bildirimin</td><td>İsteğin üzerine tasarımı üyelere göstermek, paylaşımları incelemek</td><td>Sözleşmenin kurulması ve ifası (md. 5/2-c), bildirimlerde meşru menfaat (md. 5/2-f)</td></tr>
<tr><td>Oturum çerezi, son giriş zamanı; barındırma sağlayıcısının erişim kayıtlarında IP adresi</td><td>Güvenlik, kötüye kullanımı önlemek</td><td>Meşru menfaat (md. 5/2-f)</td></tr>
</table>
<h2>Nasıl toplanır</h2>
<p>Üye olurken senden, Google ile giriş yaptığında Google'dan ve siteyi kullanırken elektronik ortamda, otomatik yolla.</p>
<h2>Kimlere aktarılır</h2>
<p>Barındırma hizmeti veren Hostinger'a ve giriş hizmeti veren Google'a, yalnız bu hizmetler için. Bu şirketlerin sunucuları yurt dışında bulunabilir; aktarım Kanun'un 9. maddesine göre yapılır. Verin satılmaz, reklam için paylaşılmaz. Yetkili makamların hukuka uygun talepleri saklıdır.</p>
<p>Sitenin yöneticisi, hizmeti yürütmek için üye listesini görür: ad, e-posta, kayıt ve son kullanım zamanı, tasarım sayısı ve kapladığı yer. Yönetim sayfası, paylaşmadığın tasarımların adını ve içeriğini göstermez. Toplulukla paylaşmak için gönderdiklerini inceler; onaylananları bütün üyeler görür.</p>
<h2>Ne kadar saklanır</h2>
<table>
<tr><th>Veri</th><th>Süre</th></tr>
<tr><td>Hesap bilgileri ve tasarımlar</td><td>Hesabın açık kaldığı sürece. Hesabını sildiğinde veritabanından hemen silinir; barındırma yedeklerinden yedek süresi dolunca çıkar.</td></tr>
<tr><td>Topluluk paylaşımların</td><td>Sen kaldırana ya da hesabını silene kadar.</td></tr>
<tr><td>Bir paylaşımı bildirdiğinde bildirimin</td><td>Yönetici karar verene, paylaşım kaldırılana ya da sen hesabını silene kadar.</td></tr>
<tr><td>E-posta adresi doğrulanmamış üyelik</td><td>7 gün sonra silinir.</td></tr>
<tr><td>Oturum kaydı</td><td>Çıkış yapınca ya da 30 gün kullanılmayınca geçersiz olur ve silinir.</td></tr>
<tr><td>Uygulama hata kayıtları</td><td>14 gün.</td></tr>
<tr><td>Barındırma sağlayıcısının erişim kayıtları (IP adresi)</td><td>Hostinger'ın kendi saklama süresi kadar.</td></tr>
</table>

<h2>Hakların</h2>
<p>Kanun'un 11. maddesine göre verinin işlenip işlenmediğini öğrenebilir, bilgi isteyebilir, amacına uygun kullanılıp kullanılmadığını ve kimlere aktarıldığını öğrenebilir, düzeltilmesini ya da silinmesini, bunların aktarılan kişilere bildirilmesini isteyebilir, yalnız otomatik işlemeyle aleyhine çıkan sonuca itiraz edebilir, zarara uğrarsan giderilmesini isteyebilirsin.</p>
<p>Verini indirmek ve hesabını silmek için hesap menüsü yeterlidir. Öteki istekler için yukarıdaki adrese yaz; en geç 30 gün içinde ücretsiz yanıtlanır. Yanıtı yeterli bulmazsan Kişisel Verileri Koruma Kurulu'na şikâyette bulunabilirsin.</p>
@endsection
