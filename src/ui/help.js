// Program içi kılavuz, araç açıklamaları ve ilk tanıtım. Metinler burada durur; arama da bu listeyi kullanır.
const $ = s => document.querySelector(s);
// Araçların üstüne gelince çıkan tek cümle
export const DESCRIPTION = {
  save: 'Tasarımı hemen kaydeder. Giriş yaptıysan hesabına da gönderir.',
  copy: 'Seçili parçaları panoya alır.',
  paste: 'Kopyaladığın parçaları yanına koyar.',
  duplicatePart: 'Kopyasını çıkarır. Kopyayı taşıyıp yine basarsan aynı aralıkla çoğaltır.',
  erase: 'Seçili parçaları siler. Ctrl+Z geri getirir.',
  back: 'Son değişikliği geri alır.',
  forward: 'Geri aldığın değişikliği yeniden yapar.',
  cutter: 'Parçayı kesiciye çevirir. Kesici, değdiği katıdan çıkarılır.',
  locked: 'Parça yanlışlıkla taşınmaz ve değişmez.',
  hide: 'Parçayı görünmez yapar, silmez.',
  fillet: 'Seçtiğin kenarları yuvarlar. Önce kenara tıkla, sonra yarıçapı yaz.',
  chamfer: 'Seçtiğin kenarları eğik keser.',
  pull: 'Bir yüzü tutup dışarı uzatır ya da içeri kısaltır.',
  shell: 'Parçanın içini boşaltır. Tıkladığın yüzler açık kalır.',
  taper: 'Yan yüzü içeri yatırır. Alt ya da üst kenar yerinde kalır.',
  split: 'Parçayı ikiye keser. İstersen birleştirmek için pim yuvası açar.',
  combine: 'Seçili parçaları tek parça yapar. İçindekiler sonradan değişebilir.',
  gear: 'Dişliye uyan eşi ekler, istenen orana göre dişli dizisi kurar, iki dişlinin uyup uymadığını söyler.',
  hole: 'Bir parçayı ötekinin içinden çıkarır.',
  intersection: 'Yalnız ortak bölge kalır.',
  solve: 'Birleşik parçayı yeniden ayırır.',
  align: 'Parçaları kenarlarından ya da ortalarından hizalar.',
  mirrorPart: 'Seçtiğin eksende ters çevirir.',
  array: 'Sıra, ızgara, daire biçiminde ya da çizdiğin bir yol boyunca çoğaltır.',
  surface: 'Parçayı tıkladığın yüze oturtur.',
  download: 'Parçayı tablaya indirir.',
  layDown: 'Parçayı en az destek isteyecek yöne çevirir.',
  drawing: 'Ölçülü 2B çizim yapar, katıya çevirir.',
  loft: 'Çizdiğin kesitleri üst üste koyup aralarını doldurur.',
  sweep: 'Çizdiğin kesiti bir yol boyunca yürütür.',
  measure:
    'Köşe, kenar, delik merkezi, yüz, tabla ya da boşluk: tıkladığın iki yerin arasını ölçer. İki parça arasındaki en kısa aralığı da söyler.',
  screw: 'Tıkladığın yüze vidayı, deliğini, baş yuvasını ve somununu birlikte yerleştirir.',
  assembly: 'Parçaların birbirine uyan yerlerini bulur, montajı oynatır, beğenirsen yerine oturtur.',
  distribute: 'Birleşen parçaları baskı için yine tablaya dizer.',
  motion: 'Dişlileri, kasnakları ve milleri birbirine bağlı döndürür.',
  collision: 'İç içe giren parçaları kırmızı gösterir.',
  section2d: 'Modeli kesip içini gösterir, parçayı değiştirmez.',
  overhang: 'Parçaları saydamlaştırır, destek isteyen yüzleri kırmızı gösterir.',
};
// Paragraf: metin. Adımlar: dizi. İki sütunlu liste: { l: [[başlık, açıklama]] }
export const TOPICS = [
  {
    id: 'start',
    group: 'Başlarken',
    name: 'İlk parçan',
    search: 'başla yeni nasıl ilk tasarım',
    g: [
      'Ortasında deliği olan bir levha yapalım.',
      [
        'Sağdaki panelde **Kutu**yu tut, tablaya bırak.',
        'Üstündeki ölçülere tıkla ve yaz: 60, 40, 5.',
        'Panelde türü **Delikler** yap, **Yuvarlak delik**i levhanın üstüne bırak.',
        'Altta çıkan **Deliği aç** düğmesine bas.',
        '**Dışa aktar** menüsünden STL ya da 3MF indir, dilimleyicinde aç.',
      ],
    ],
  },
  {
    id: 'screen',
    group: 'Başlarken',
    name: 'Ekranda ne nerede',
    search: 'arayüz panel menü düzen',
    g: [
      {
        l: [
          ['Üst satır', 'Tasarımın adı, arama, baskı durumu, dosya işlemleri'],
          ['Araç şeridi', 'Seçtiğin parçaya göre değişir. Hepsi **Tüm araçlar** içinde'],
          ['Sağ panel', 'Hazır parçalar ve tasarımdaki parçaların listesi'],
          ['Özellik kartı', 'Seçili parçanın ölçüleri. Başlığındaki okla küçülür'],
          ['Sol üst', 'Görünüm küpü ve yakınlaştırma'],
          ['Alt satır', 'O an ne yapabileceğin, tabla, yakalama adımı, tema'],
        ],
      },
    ],
  },
  {
    id: 'view',
    group: 'Başlarken',
    name: 'Görünümü çevirme ve yaklaştırma',
    search: 'kamera döndür kaydır zoom küp bakış',
    g: [
      {
        l: [
          ['Sağ tuşla sürükle', 'Görünümü çevir'],
          ['Orta tuşla sürükle', 'Görünümü kaydır'],
          ['Tekerlek', 'Yaklaş, uzaklaş'],
          ['F', 'Seçili parçaya yaklaş'],
          ['Küpü sürükle', 'Sahneyi çevir. Sahne dönünce küp de döner'],
          ['Küpün yüzü', 'O yönden bak'],
        ],
      },
    ],
  },
  {
    id: 'selecting',
    group: 'Parçayla çalışma',
    name: 'Seçme ve taşıma',
    search: 'taşı sürükle çoklu seçim yakalama yapışma ok tuşu',
    g: [
      'Parçaya tıkla, seçilir. Tutup sürükle, taşınır. Başka bir parçanın yüzüne yaklaşınca kendiliğinden tam değer; değdiği yer yeşil çizgiyle görünür. Yukarı okla taşırken de tablaya ya da alttaki parçanın üstüne oturur. Kenar ve orta hizalarına da yapışır. Kesiciler yüze yapışmaz.',
      {
        l: [
          ['Shift + tık', 'Seçime ekle ya da çıkar'],
          ['Boşlukta sürükle', 'Kutu içindekileri seç'],
          ['Shift basılı sürükle', 'Tek yönde taşı'],
          ['Ctrl basılı sürükle', 'Yapışmadan taşı'],
          ['Alt basılı sürükle', 'Kopyasını taşı'],
          ['Ok tuşları', 'Yakalama adımı kadar taşı. Shift: 10 kat. Ctrl + yukarı, aşağı: yükseklik'],
        ],
      },
    ],
  },
  {
    id: 'sizing',
    group: 'Parçayla çalışma',
    name: 'Boyutlandırma',
    search: 'büyüt küçült ölçü tutamaç kare en boy yükseklik',
    g: [
      {
        l: [
          ['Beyaz kareler', 'Köşedekiler eni ve boyu birlikte, üstteki yüksekliği değiştirir'],
          ['Mavi çubuklar', 'Yalnız o yönde değiştirir'],
          ['Ölçünün üstü', 'Tıkla, tam değeri yaz, Enter'],
          ['Shift', 'Oranı korur'],
          ['Alt', 'Ortadan büyütür'],
        ],
      },
      'Dişli ya da cıvata gibi parçalarda dış ölçü diş sayısı ve modülden çıkar. Onlarda ölçü özellik kartından değişir.',
    ],
  },
  {
    id: 'rotating',
    group: 'Parçayla çalışma',
    name: 'Döndürme ve kaldırma',
    search: 'çevir açı derece yatır yükselt ok yay tabla',
    g: [
      'Çift başlı yayı tut ve çevir. Açı 15 derecede bir yakalar, Shift basılıysa 1 derece döner. Tabladaki yay parçayı olduğu yerde, üstteki iki yay yana ve öne çevirir.',
      'Düz ok parçayı tabladan kaldırır. Yanındaki sayı tabladan yüksekliktir, tıklayıp yazabilirsin. **Tablaya** aracı parçayı geri indirir.',
      'Tam açı yazmak için özellik kartında **Konum, dönüş, ölçek** bölümünü aç.',
    ],
  },
  {
    id: 'duplicating',
    group: 'Parçayla çalışma',
    name: 'Çoğaltma ve dizme',
    search: 'kopya dizi ızgara daire tekrar',
    g: [
      '**Çoğalt** (Ctrl+D) kopyayı yana koyar. Kopyayı yerine taşıyıp yine Ctrl+D dersen aynı aralıkla devam eder.',
      '**Diz** aracı sıra, ızgara ve daire biçiminde çoğaltır. **Yol** sekmesi parçayı bir eskizin çizgisi boyunca dizer; önce eskizi çiz. Sonuç ayrı parçalardır; adet sonradan tek yerden değişmez.',
    ],
  },
  {
    id: 'aligning',
    group: 'Parçayla çalışma',
    name: 'Hizalama, aynalama, yüzeye koyma',
    search: 'ortala simetri ayna yüzey otur',
    g: [
      '**Hizala** için en az iki parça seç. Çıkan noktalardan birine tıkla. Yerinde kalacak parçayı seçmek için önce o parçaya tıkla.',
      '**Aynala** parçayı seçtiğin eksende ters çevirir.',
      '**Yüzeye** aracıyla parçayı başka bir parçanın yüzüne oturtursun.',
    ],
  },
  {
    id: 'sketch',
    group: 'Çizim',
    name: 'Eskiz: ölçülü 2B çizim',
    search: 'çiz çizgi daire yay dikdörtgen kanal katı uzat döndür boru',
    g: [
      [
        '**Eskiz** aracını aç: tablaya çizersin, öteki parçalar yerinde görünür. Bir parçanın yüzüne çizmek için listedeki **Eskiz çiz** kartını o yüze bırak.',
        'Çizgi, dikdörtgen, daire, kanal ya da çokgen seç.',
        'Çizerken sayı yaz, Enter: ölçü tam olur. Dikdörtgende 40x25 yazılır.',
        'Çizdikten sonra karelerinden boyutlandır, üstündeki yuvarlaktan döndür. Ölçüsüne tıklayıp değer de yazabilirsin.',
        '**Boşluk çiz** işaretliyken çizdiğin şekil içeriden çıkarılır.',
        '**Katı yap** ile bitir.',
      ],
      'Katı yapınca kartta **Yükselt**, **Döndür** ya da **Boru, çubuk** seçilir. **Eskizi düzenle** ile çizime geri dönülür.',
    ],
  },
  {
    id: 'relations',
    group: 'Çizim',
    name: 'Eskizde ilişkiler, kırpma, öteleme',
    search: 'kısıt constraint paralel dik teğet eşit eş merkez yatay dikey sabitle ölçü trim offset kırp ötele',
    g: [
      'İlişki verince çizim onu korur: bir ölçüyü değiştirirsin, ötekiler uyar.',
      [
        'Eskizin ikinci çubuğundan ilişkiyi seç: **Paralel**, **Dik**, **Eşit**, **Teğet**, **Eş merkez**, **Çakıştır**, **Orta**, **Yatay**, **Dikey**, **Sabitle**.',
        'Kenara, köşeye ya da daireye tıkla. İki öğe isteyen ilişkide ikincisine de tıkla.',
        '**Ölçü** (D) ile iki yerin arasına çizimi süren bir ölçü koy.',
      ],
      'Verdiğin ilişkiler sağdaki listede durur, oradan silinir. Birbirini tutmayan iki ilişki verirsen çizim bozulmaz, çelişenler gösterilir.',
      '**Kırp** (T) kesişimler arasında kalan parçayı siler. **Ötele** (O) şeklin eşit uzaklıkta bir kopyasını çizer.',
    ],
  },
  {
    id: 'loft',
    group: 'Çizim',
    name: 'Geçiş ve süpürme',
    search: 'loft sweep kesit yol kavisli geçiş huni ray çerçeve pervaz',
    g: [
      '**Geçiş** iki ya da daha çok kesitin arasını doldurur. Kareden daireye inen bir ağız böyle yapılır.',
      [
        '**Tüm araçlar** içinden **Geçiş**i aç.',
        'Alttaki kesiti, sonra üsttekini çiz. Yan yana durabilirler, ortaları üst üste gelir.',
        '**Katı yap**, yüksekliği karttan yaz. İçi boş olsun istersen aynı sırayla **Boşluk çiz** açıkken iki şekil daha çiz.',
      ],
      '**Süpür** bir kesiti çizdiğin yol boyunca yürütür: ray, korkuluk, çerçeve.',
      [
        '**Süpür**ü aç, yolu çizgiyle çiz, Enter ile bitir.',
        'Boş bir yere kesiti çiz. Eni yola dik, boyu yukarı durur.',
        '**Katı yap**. Yol yokuş çıkacaksa kartta **Uç yüksekliği** yaz.',
      ],
      'Yolun dönüşü kesite göre darsa program bozuk parça yerine hata verir.',
    ],
  },
  {
    id: 'hole',
    group: 'Katı işlemleri',
    name: 'Delik açma',
    search: 'kes çıkar kesici oyuk boşluk vida deliği',
    g: [
      'Delik, bir parçanın ötekinden çıkarılmasıdır. Çıkarılan parçaya kesici denir.',
      [
        'Panelde **Delikler** türünden birini parçanın üstüne bırak ve **Deliği aç** de.',
        'Ya da iki parça seç, **Delik aç**a bas. Kesici seçilmemişse son seçtiğin parça kesici olur.',
        'Kartta **Kesici** seçerek hangi parçanın keseceğini kendin de belirleyebilirsin.',
      ],
      'Açılan delik kaybolmaz: **Çöz** ile geri ayırıp yerini ve çapını değiştirebilirsin.',
    ],
  },
  {
    id: 'combine',
    group: 'Katı işlemleri',
    name: 'Birleştirme, kesiştirme, çözme',
    search: 'grup topla ortak ayır',
    g: [
      {
        l: [
          ['Birleştir', 'Seçili parçalar tek parça olur. Seçimde kesici varsa onu da çıkarır'],
          ['Kesiştir', 'Yalnız ortak bölge kalır'],
          ['Çöz', 'Birleşik parçayı içindekilere ayırır'],
        ],
      },
    ],
  },
  {
    id: 'fillet',
    group: 'Katı işlemleri',
    name: 'Kenar yuvarlama ve pah',
    search: 'radius fillet chamfer köşe kavis',
    g: [
      [
        '**Yuvarla** ya da **Pah** aracını aç.',
        'Kenarlara tıkla. Yeniden tıklayınca seçimden çıkar.',
        'Ölçüyü yaz, **Uygula**.',
      ],
      'İşlem parçada kayıtlı kalır. Kartın **İşlemler** bölümünden ölçüsünü değiştir, kapat ya da sil.',
      '**"Şekle sığmıyor"** diyorsa yarıçap yandaki yüzden büyüktür, küçült. Eğri yüzeylerin birleştiği kenarlar çoğunlukla yuvarlanamaz; program bozuk parça üretmek yerine hata verir.',
    ],
  },
  {
    id: 'pull',
    group: 'Katı işlemleri',
    name: 'Yüz çekme, içini boşaltma, bölme',
    search: 'uzat kabuk et kalınlığı pim kes yarı eğim draft',
    g: [
      {
        l: [
          ['Eğim', 'Yan yüzlere tıkla, açıyı yaz. Hangi kenarın yerinde kalacağını seç'],
          ['Çek', 'Yüzü tut, sürükle ya da tıklayıp ölçü yaz. Eksi değer kısaltır'],
          ['İçini boşalt', 'Et kalınlığını yaz. Açık kalacak yüzlere tıkla'],
          ['Böl', 'Yönü ve yeri seç. Geçme pimi seçersen iki yarıya yuva açılır, pim de eklenir'],
        ],
      },
    ],
  },
  {
    id: 'variables',
    group: 'Katı işlemleri',
    name: 'Değişken ve formül',
    search: 'parametre ifade hesap bağlı ölçü',
    g: [
      'Ölçü alanlarına işlem yazılabilir: 60/2 + 3. sin, cos, sqrt, min, max da çalışır.',
      'Aynı ölçüyü birçok yerde kullanmak için **Tasarım** sekmesindeki **Değişkenler** bölümüne ad ve değer ekle: genislik = 60. Sonra ölçü alanına genislik/2 yaz. Değişkeni değiştirince hepsi güncellenir.',
    ],
  },
  {
    id: 'printing',
    group: 'Baskıya hazırlık',
    name: 'Baskı kontrolü',
    search: 'yazıcı destek çıkıntı tabla gram pla uyarı sığmıyor',
    g: [
      'Üst satırdaki rozet parçanın basılıp basılamayacağını özetler. Tıklayınca boyut, yaklaşık PLA ağırlığı ve uyarılar açılır.',
      '**Çıkıntı**, parçanın altı boşta kalan ve 45 dereceden yatık yüzüdür. Yazıcı havaya basamadığı için orası sarkar. Uyarıdaki **Yerini göster** parçayı saydamlaştırır ve o yere yaklaşır; içeride kalan yer de görünür. Vida dişi gibi ince kenarlar ve 10 mm altındaki kısa köprüler sayılmaz.',
      [
        '**Baskıya göre çevir** de: parça en az destek isteyecek yöne döner.',
        'Yetmezse çıkıntının altına 45 derece **Pah** ver.',
        'Yine kalıyorsa dilimleyicide desteği aç.',
      ],
      {
        l: [
          ['Çıkıntı', 'Destek isteyen yüzleri kırmızı gösterir'],
          ['Kesit', 'İçini görmek için modeli keser'],
          ['Çakışma', 'İç içe giren parçaları bulur'],
          ['Ölç', 'Tıkladığın iki yerin arasını ölçer'],
        ],
      },
      'Alttaki yazıcı adına tıklayıp yazıcını seç. Listede yoksa ölçüsünü yaz. Tablaya sığmayan ya da dışına taşan parça için uyarı çıkar.',
      'Ağırlık yüzde 20 dolgu varsayımıyla kaba bir tahmindir. Kesin değer için dilimleyiciye bak.',
    ],
  },
  {
    id: 'measuring',
    group: 'Parçayla çalışma',
    name: 'Ölçme',
    search: 'mesafe uzaklık cetvel aralık çap açı iki parça arası tabla',
    g: [
      '**Ölç** aracını aç (R) ve iki yere tıkla. Köşe, kenar, kenar ortası, delik merkezi, yüz, tabla ve boşluk seçilebilir; fareye yakın olanın adı yazar.',
      {
        l: [
          ['Tek tıklama', 'Kenarın uzunluğu, deliğin çapı, noktanın tabladan yüksekliği'],
          ['İki tıklama', 'Uzaklık ve X, Y, Z farkı. Düz yüzlerde dik uzaklık ya da açı'],
          ['İki ayrı parça', 'Aralarındaki en kısa mesafe. **En kısa yeri göster** ile yerini görürsün'],
          ['Shift basılı', 'İlk noktayla aynı yükseklikte boşluğu seçer'],
        ],
      },
      'Ölçü belgeye kaydedilmez. Tasarım değişince silinir.',
    ],
  },
  {
    id: 'screw',
    group: 'Katı işlemleri',
    name: 'Akıllı vida',
    search: 'cıvata somun havşa imbus alyan pirinç insert m3 m4 bağlantı yuva',
    g: [
      [
        '**Akıllı vida** aracını aç (V).',
        'Vidanın gireceği yüze ya da hazır deliğe gel. Vida saydam görünür, geçeceği parçalar ve kalınlıkları kartta yazar.',
        'Tıkla. Delik, baş yuvası, somun yuvası, vida ve somun birlikte yerleşir.',
        'Yenileri için tıklamaya devam et, **Bitti** de.',
      ],
      'Vidaya tıklayınca çapını, başını, tutunma biçimini ve boyunu değiştirirsin. Önce yalnız o vida değişir, sonra program ötekileri de değiştirmeyi sorar.',
      {
        l: [
          ['Somun yuvası', 'Altta altıgen yuva açar'],
          ['Pirinç somun', 'Havyayla gömülen somun için delik açar'],
          ['Plastiğe doğrudan', 'Vida kendi dişini açar'],
          ['Basılı diş', 'Diş parçayla basılır. M6 ve üstünde daha iyi sonuç verir'],
        ],
      },
      'Vida ve somun satın alınır, STL ve 3MF dosyasına yazılmaz. Parçayı sonradan taşırsan vida kendiliğinden peşinden gelmez.',
    ],
  },
  {
    id: 'assembly',
    group: 'Katı işlemleri',
    name: 'Montajla: parçalar kendiliğinden birleşsin',
    search: 'birleştir otomatik yerine oturt set pompa assembly tak',
    g: [
      [
        'Birleşecek parçaları seç. Hiçbirini seçmezsen hepsine bakılır.',
        '**Montajla** de. Parçaların sırayla nereye gideceği oynar; çubuğu sürükleyerek ileri geri bakabilirsin.',
        'Beğendiysen **Birleştir**, beğenmediysen **Vazgeç**. Önizleme tasarımı değiştirmez.',
      ],
      'Program mili deliğe, vida deliklerini birbirinin karşısına getirir. Hazır parçada da, senin çizdiğinde de çalışır. Milin deliğe girmesi için delik çapı 0,1 ile 0,5 mm kadar büyük olmalı; vidalanacak parçalarda deliklerin aralığı aynı olmalı.',
      'Yerinden oynamasını istemediğin parçayı kilitle: ötekiler ona gelir. Vidaları **Akıllı vida** ile sen koyarsın. **Baskıya diz** parçaları montajdan önceki yerlerine döndürür; STL almadan önce bunu yap.',
      'Tam set örnekleri: parça listesindeki **Hazır takımlar** ve **Tasarımlar › Hazır projeler** içindeki pompalar.',
    ],
  },
  {
    id: 'sets',
    group: 'Katı işlemleri',
    name: 'Hazır takımlar: çalışan mekanizmalar',
    search:
      'mekanizma takım set krank mengene pompa vana tutucu iris kablo zinciri konveyör menteşe döner tabla kamera kaydırağı biyel kam',
    g: [
      'Hazır takım, bütün parçaları birlikte gelen çalışan bir düzenektir: mengene, pistonlu pompa, küresel vana, robot tutucu, iris, konveyör gibi. Satın alınacak vida, rulman ve motor da içindedir.',
      [
        'Parça listesinde türü **Hazır takımlar** yap, takıma tıkla. Parçalar baskıya hazır biçimde tablaya dizilir.',
        '**Montajla** de: hepsi yerine oturur.',
        '**Hareket** ile çalıştır. Bir tam turda çarpan parça varsa gösterilir.',
        'Bir parçanın ölçüsünü değiştirince **Takımı da uydur** çıkar: öteki parçalar ve vida boyları da değişir.',
      ],
      'Takımlar bilgisayarda çarpışma için sınandı, ama basılıp denenmedi. Pompa ve vanaların sızdırmazlığı da denenmedi. Servo, T8 somun ve şırınga ölçüsü markaya göre değişir: basmadan önce kendi parçanı ölç.',
    ],
  },
  {
    id: 'gears',
    group: 'Katı işlemleri',
    name: 'Dişliler: eş ekleme, oran, dişli dizisi',
    search:
      'dişli modül oran redüktör eş kavrama helis konik sonsuz vida kremayer iç dişli taç sektör cırcır cenevre sikloid eksen aralığı profil kaydırma göbek kama',
    g: [
      'Birbirine uyan iki dişlinin modülü aynıdır. **Dişli** (G) aracı ölçüleri, eksen aralığını ve dişlerin birbirine oturmasını kendisi hesaplar.',
      [
        'Bir dişli ekle, **Dişli** aracını aç, dişliye tıkla.',
        'Eşinin türünü seç, oranı ya da diş sayısını yaz. Önizlemeyi sürükleyerek yönünü değiştir.',
        '**Ekle** de. **Çalıştır** ile döndür.',
      ],
      {
        l: [
          [
            'İki dişliye tıkla',
            'Birlikte çalışıp çalışmadığını, oranını, eksen aralığını, kavrama oranını ve diş boşluğunu gör. Uymuyorsa nedeni yazar, tek düğmeyle düzelir',
          ],
          [
            'Dişli dizisi',
            'Oranı ya da giriş ve çıkış devrini yaz. İstersen miller arası uzaklığı ver. Program tek, iki, üç kademeli ve sonsuz vidalı çözümleri sapmasıyla sıralar, seçtiğini milleriyle kurar',
          ],
          [
            'Dişliyi sonradan değiştirme',
            'Diş sayısı ya da modül değişince program komşu dişlileri yeniden oturtmayı önerir',
          ],
          [
            'Göbek ve mil',
            'Dişlinin kartında göbek, D mil, kama kanalı, tespit vidası ve kollu ya da delikli gövde seçilir',
          ],
        ],
      },
      "Çok az dişli dişlide **Profil kaydırma** diş dibini güçlendirir; eş eklerken program gerekeni kendisi seçer. Kavrama oranı 1'den büyük olmalı, 1,2 ve üstü iyidir.",
      'Dik duran ya da havada kalan eşler basılmadan önce **Baskıya diz** ile tablaya yatırılır.',
    ],
  },
  {
    id: 'motion',
    group: 'Katı işlemleri',
    name: 'Hareket: motor, dişli ve kasnakları döndürme',
    search: 'çarpma debi simülasyon animasyon mekanizma motor devir oran redüktör kremayer planet kayış zincir',
    g: [
      [
        'Dişlileri birbirine değecek biçimde yerleştir.',
        '**Hareket** aracını aç. Motor olacak dişliye tıkla, hızını ve yönünü seç.',
        '**Çalıştır** de. Bağlı dişliler oranlarına göre döner, her birinin devri listede yazar.',
      ],
      'Düz, helis ve balıksırtı dişli, iç dişli, kremayer, konik dişli, sonsuz vida, taç ve sektör dişli, cırcır, Cenevre, sikloid redüktör, planet takımı, GT2 ve zincir kasnakları tanınır. Sonsuz vida çarktan döndürülmez, cırcır tek yöne döner; program bunu söyler. Aynı eksendeki parçalar bir mille bağlıysa birlikte döner; başka parçaları **Birlikte dönen parçalar** bölümünden eklersin.',
      'Dişler iç içe giriyorsa **Dişleri hizala** de. Sistem kilitleniyorsa program söyler.',
      'Motor parçasının miline geçen her şey kendiliğinden birlikte döner. Program dönüşü adım adım tarar; birbirine giren parça varsa adını ve yerini gösterir. **Duranlar saydam** açıkken içi görünür. Birleşmiş peristaltik ve dişli pompada en yüksek kuramsal debi de yazar.',
      'Hareket gösterimdir, tasarımın yeri değişmez. Kuvvet, sürtünme ve su akışı hesaplanmaz.',
    ],
  },
  {
    id: 'enclosures',
    group: 'Baskıya hazırlık',
    name: 'Kart kutusu ve giriş çıkış kutusu',
    search: 'arduino raspberry esp32 röle rakor soket klemens din ray panel io kasa',
    g: [
      '**Kutular ve IO** türünde kartının adını seç: vida ayakları ve konektör yerleri hazır gelir. Kendi devren için **Giriş çıkış kutusu** ekle, ön ve arka panelde hangi bağlantıdan kaç tane olacağını sağ panelden seç. Paneller ayrı basılır ve kızağa girer.',
      'Soket ve rakor ölçüsü markaya göre değişir, basmadan önce ölç. Basılan kutu su geçirmez değildir ve 220 V için güvence vermez.',
    ],
  },
  {
    id: 'spring',
    group: 'Baskıya hazırlık',
    name: 'Yaylı parçalar',
    search: 'yay basma çekme burulma yuva pim ayak amortisör mandal esnek',
    g: [
      'Metal yaylar satın alınır: tasarımda yer tutar, çıktıya girmez. **Yay yuvası** bir kesicidir, parçanın içine koyunca yayın yerini açar.',
      'Yaylı ayak, konum pimi, kapı dili ve amortisörde elindeki yayın **dış çapını** ve **serbest boyunu** yaz, parçalar ona göre değişir. Örs yayın kuvvetini hesaplamaz.',
      'Zikzak yay, esnek kızak ve esnek menteşe tek parça basılır. PETG ya da PP kullan, PLA çabuk kırılır.',
    ],
  },
  {
    id: 'clearances',
    group: 'Baskıya hazırlık',
    name: 'Geçme payı ve vida',
    search: 'tolerans boşluk sıkı gevşek somun cıvata diş',
    g: [
      'Baskıda delik biraz küçük, mil biraz büyük çıkar. Bu yüzden birbirine geçen parçalara boşluk bırakılır. Çoğu parçada **Baskı payı** ya da **Boşluk** alanı vardır.',
      'Doğru değer yazıcıya ve malzemeye göre değişir. Önce **Deneme baskıları** içindeki **Geçme payı testi** parçasını bas, rahat geçen değeri kullan.',
    ],
  },
  {
    id: 'drone',
    group: 'Drone',
    name: 'Drone tasarımcısı',
    search: 'drone iha multikopter quadcopter fpv motor pervane pil esc uçuş kartı lehim kablo uçur simülasyon rüzgâr',
    g: [
      'Üstteki **Drone** düğmesi ayrı bir ekran açar. Hiç drone yapmamış biri adımları sırayla izleyebilir; istediğin adıma sonradan dönebilirsin.',
      {
        l: [
          ['Amaç', 'Ne için uçacağını seç, uygun parça takımı önerilsin'],
          ['Parçalar', 'Motor, pil, ESC, uçuş kartı, alıcı, kamera. Uymayanın nedeni yazar'],
          ['Gövde', 'Boy, kol kalınlığı, malzeme. **Tasarım ekranında aç** ile gövde normal parça olur'],
          ['Pervane', 'Hazır pervane seç ya da kendin çiz'],
          ['Hesap', 'Ağırlık, itki, havada kalma süresi, hız ve uyarılar'],
          ['Kablo', 'Hangi uç nereye gider. İstersen uçuş kartının devresi de çizilir'],
          ['Uçur', 'Benzetim. **Boşluk** motorları açar ve kapatır, rüzgâr verilebilir'],
          ['Yap', 'Sipariş listesi, yapım adımları ve uçuş kuralları'],
        ],
      },
      'Uçuş süresi hesabı altı ticari drone ile karşılaştırıldı: ortalama %20, en kötüsünde %40 saptı. Hesap ve benzetim, bu programla yapılmış gerçek bir drone ile denenmedi. Ayar dosyaları gerçek karta yüklenmedi, devre çizimi üretilmedi.',
      'Türkiye’de uçuş yazılımının sertifikalı olması isteniyor (SHT-İHA, Madde 23). Kendi yaptığın drone’u dışarıda uçurmadan önce SHGM’ye sor. **Yap** adımındaki **Uçuş kuralları** bölümünü oku.',
      'Masadaki bütün denemeleri pervaneleri takmadan yap.',
    ],
  },
  {
    id: 'animation',
    group: 'Animasyon',
    name: 'Karakter ve parça hareketi',
    search:
      'animasyon karakter insan robot hayvan iskelet kemik rig poz yürüyüş koşu zıplama anahtar kare zaman çizelgesi glb video mp4 blender oyun',
    g: [
      'Üstteki **Animasyon** düğmesi ayrı bir ekran açar. İnsan, robot ya da dört ayaklı seç; boyunu ve renklerini ayarla.',
      {
        l: [
          ['Model', 'Hazır karakter ya da kendi tasarımın'],
          ['İskelet', 'Kendi tasarımında eklemlerin yeri. Hazır karakterde bu adım yoktur'],
          ['Hareket', 'Yürüyüş, koşu, bekleme, el sallama, zıplama, çömelme, dönüş. Hız ve adım boyu değişir'],
          [
            'Poz',
            'Eli, ayağı ya da kalçayı tutup sürükle: dirsek ve diz kendiliğinden uyar. Halkalar seçili eklemi döndürür',
          ],
          ['Çıktı', 'Oyun için GLB; paylaşmak için MP4 ya da WebM, PNG ve kare dizisi'],
        ],
      },
      'Her poz, zaman çizgisinin durduğu ana anahtar olarak yazılır. Anahtarı sürükleyerek zamanını değiştirirsin.',
      'Çıktı sayfasında kamera bütün hareketi içine alır. Görünümü sen çevirdiysen öyle kalır; **Tamamını göster** yeniden sığdırır.',
      'Kendi tasarımını iki yolla oynatırsın. **Parça parça:** parçalar sert kalır, eklemler deliklerden bulunur; robot kol gibi. **Bükülen:** çizdiğin figürün içine iskelet yerleşir, noktaları sürükleyerek düzeltirsin. Tek parça gövde daha düzgün bükülür.',
      'Yüz ifadesi, tek tek parmak ve kumaş hareketi yoktur; dışarıdan karakter ya da hareket dosyası alınmaz. Video sessizdir ve Chrome’da denendi. GLB dosyası Blender’da denendi, oyun motorlarında henüz denenmedi.',
    ],
  },
  {
    id: 'physics',
    group: 'Fizik',
    name: 'Düşür, devir, çarptır',
    search:
      'fizik simülasyon benzetim yer çekimi düşme devrilme çarpışma sürtünme menteşe kızak yay motor sarkaç ağırlık denge domino',
    g: [
      'Üstteki **Fizik** düğmesi tasarımındaki parçalara ağırlık verir. **Oynat**’a bas ve izle. Tasarımın boşsa hazır bir örnekle başla.',
      {
        l: [
          ['Parçalar', 'Serbest, sabit ya da kapalı. Malzeme, doluluk, başlangıç hızı'],
          ['Dünya', 'Yer çekimi, zemin, sürtünme, eğim'],
          [
            'Eklemler',
            'Menteşe, kızak, küresel, sabit, yay. Önce hareket edecek parçanın deliğine, miline ya da yüzüne, sonra bağlanacağı parçaya tıkla',
          ],
          ['Denemeler', 'Parça kaç derecede devrilir, düşünce ne olur'],
          ['Çek ve Vur', 'Parçayı fareyle tut ya da it'],
        ],
      },
      'Zaman çizgisiyle geri sar, ¼ ve ⅒ hızda izle. Boşluk oynatır, sağ ok bir adım ilerletir, Home başa alır. Hareket GLB, sayılar CSV olarak iner.',
      'Doluluk: duvar, taban ve tavan 1,2 mm dolu sayılır, içi seçtiğin oranda dolar; ağırlık merkezi de buna göre değişir. Gizlediğin, hatalı olan ya da gruba aldığın parçanın fizik ayarı ve eklemi silinmez, parça geri gelince yine çalışır.',
      'Parçalar katı sayılır: eğilmez, kırılmaz; çarpma kuvveti verilmez. En çok saniyede 40 metre gider, dakikada 3600 tur döner. Sürtünme ve zıplama tipik değerlerdir, bir kısmı tahminidir. Çok karmaşık parçada küçük delikler daralmış sayılır, vida dişleri birbirine geçmez.',
    ],
  },
  {
    id: 'mcp',
    group: 'Yapay zekâ',
    name: 'Yapay zekâya çizdirme',
    search: 'mcp claude codex canlı izle otomatik çizim asistan bağla',
    g: [
      "Claude Code gibi MCP destekleyen bir yapay zekâ aracı, Örs'ün motoruyla senin için çizebilir. Örs'ün bilgisayarında kurulu olması gerekir; bağlama komutu projenin README sayfasındadır.",
      'Çizime başlarken sana sorulur: **canlı izle** ya da **doğrudan çiz**.',
      {
        l: [
          ['Canlı izle', 'Örs açılır. Her adım açıklanarak çizilir, elle nasıl yapılacağı da yazar'],
          ['Duraklat, hız', 'Okuman yetmediyse durdur. Yapay zekâ devam eder, adımlar sırada bekler'],
          ['Oklar', 'Önceki adımlara dön, bak'],
          ['Ben devralayım', 'Tasarım sana geçer. Bitirince **Yapay zekâya geri ver** de'],
          ['Baştan izle', 'Çizim bitince bütün adımları yeniden oynatır'],
        ],
      },
      'Çizim sana ait bir tasarım olarak kaydedilir, istediğin gibi düzenlersin.',
    ],
  },
  {
    id: 'file',
    group: 'Dosyalar',
    name: 'Dışa ve içe aktarma',
    search: 'stl 3mf obj step stp glb gltf svg ors png indir aç kaydet solidworks fusion freecad blender',
    g: [
      {
        l: [
          ['STL', 'Her dilimleyicide açılır. Parçalar tek gövde olur'],
          ['3MF', 'Parçalar ayrı ve renkli kalır'],
          ['OBJ', 'Başka 3B programlarda açmak için'],
          [
            'STEP',
            'SolidWorks, Fusion, FreeCAD gibi CAD programları için. Silindir gerçek silindir, delik gerçek delik kalır',
          ],
          ['GLB', 'Oyun motoru ve Blender için. Parçalar ayrı, renkli ve yerli yerinde'],
          ['.ors', 'Örs dosyası. Ölçüler ve işlemler düzenlenebilir kalır'],
          ['PNG', 'Ekrandaki görünümün resmi'],
        ],
      },
      'STEP hazırlanırken program ikinci bir katı motoru yükler; ilk seferde birkaç saniye, dişli ve vida çok olan tasarımda bir dakikaya kadar sürebilir. **Vazgeç** ile durdurulur, tasarımın değişmez. Vida, yatak gibi satın alınan parçalar STEP ve GLB dosyasına girer; parçaya işlenmemiş delikler girmez.',
      'Birkaç parçanın (sonsuz vida çarkı, taç ve konik dişli, içe alınan ağlar gibi) bazı eğri yüzeyleri STEP içinde küçük düz yüzlerden oluşur. İndirmeden önce adları yazar; istersen yalnız gerçek yüzeylileri indirirsin.',
      'İçe alınanlar: STEP, STL, OBJ, 3MF, SVG ve .ors. Dosyayı pencereye sürükleyip bırakabilirsin. STEP parçaları adı, rengi ve yeriyle gelir. STEP, STL, OBJ ve 3MF burada üçgen ağına döner; içindeki ölçü alanları geri gelmez.',
    ],
  },
  {
    id: 'privacy',
    group: 'Dosyalar',
    name: 'Kayıt ve gizlilik',
    search: 'otomatik kaydet nerede bulut yedek üyelik',
    g: [
      'Tasarımların kendiliğinden bu bilgisayarda, tarayıcının deposunda saklanır. Giriş yapmadıysan hiçbiri sunucuya gönderilmez. Web sürümünde hesabınla girdiysen tasarımların hesabına da kaydedilir. Beklemeden kaydetmek için Ctrl+S.',
      'Tarayıcı verisini silersen tasarımlar da silinir. Önemli işleri **Dışa aktar, Örs dosyası** ile yedekle.',
    ],
  },
  {
    id: 'community',
    group: 'Dosyalar',
    name: 'Tasarım paylaşma',
    search: 'topluluk paylaş kütüphane yayınla lisans indir',
    g: [
      'Web sürümünde topluluk bölümü açıksa **Tasarımlarım** penceresinde **Topluluk** sekmesi görünür. Oradaki bir tasarımın **Kopyasını aç** ile kendi kopyanı alırsın.',
      'Kendi tasarımını paylaşmak için kartındaki paylaş simgesine bas, açıklamasını yaz, lisansını seç. İncelenip onaylanınca herkese görünür. İstediğin an kaldırabilirsin.',
      'Paylaşılanlar kullanıcı tasarımıdır; Örs onları sınamaz.',
    ],
  },
  {
    id: 'problems',
    group: 'Yardım',
    name: 'Sık karşılaşılan sorunlar',
    search: 'hata çalışmıyor olmuyor neden',
    g: [
      {
        l: [
          ['Ölçü sürüklenmiyor', 'O parçanın ölçüsü kendi alanlarından hesaplanır. Karttan değiştir'],
          ['Parça taşınmıyor', 'Kilitli olabilir. Karttaki kilide tıkla'],
          ['Delik çıktıda yok', 'Kesici henüz uygulanmamış. İkisini seç, **Delik aç**'],
          ['Kenar yuvarlanmıyor', 'Yarıçapı küçült. Eğri birleşimlerde çalışmayabilir'],
          ['Parça kayboldu', '**F** ile görünümü sığdır, **Tasarım** sekmesinde göz simgesine bak'],
          ['Yanlış bir şey yaptım', '**Ctrl+Z**. Son 150 adım geri alınır'],
        ],
      },
    ],
  },
  { id: 'shortcuts', group: 'Yardım', name: 'Kısayollar', search: 'klavye tuş ctrl', g: [] },
  {
    id: 'limits',
    group: 'Yardım',
    name: 'Bugünkü sınırlar',
    search: 'yapamıyor eksik montaj',
    g: [
      'Kalıcı montaj eklemleri (menteşe, kızak gibi) ve işlem geçmişi ağacı henüz yok. **Montajla** yalnız yuvarlak mil, delik ve vida deliklerinden eşler; köşeli geçmeleri bulamaz. Hareket motor, dişli, kasnak, kremayer ve millerde çalışır; dişlinin dayanımı, ısınması ve verimi hesaplanmaz, konik dişliler düz dişlidir (spiral yok); çarpma aralıklı açılarda denetlenir, su akışı hesaplanmaz; kuvvet ve ağırlık yalnız **Fizik** ekranındadır, orada parçalar eğilmez ve kırılmaz. Akıllı vida, parça taşınınca peşinden gitmez. Eğri yüzeylerin birleştiği kenarlarda yuvarlatma ve pah çoğunlukla yapılamaz. Bazı hazır parçalar gerçek yazıcıda denenmedi: hazır takımlar, pompa, drone, robot, yaylı parçalar ve kart kutuları bunların içinde. Drone hesabı gerçek uçuşla denenmedi. Klon kartlarda konektör yeri değişebilir, basmadan önce kendi kartını ölç.',
      'Örs açık kaynaktır (MIT) ve yapay zekâ yardımıyla geliştirilmektedir.',
    ],
  },
];
const escapeHtml = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]),
  formatText = s => escapeHtml(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
export const topicHtml = k =>
  `<h2>${escapeHtml(k.name)}</h2>` +
  k.g
    .map(q =>
      typeof q === 'string'
        ? `<p>${formatText(q)}</p>`
        : Array.isArray(q)
          ? `<ol>${q.map(x => `<li>${formatText(x)}</li>`).join('')}</ol>`
          : `<dl>${q.l.map(([a, b]) => `<dt>${escapeHtml(a)}</dt><dd>${formatText(b)}</dd>`).join('')}</dl>`,
    )
    .join('');

const INTRO = [
  ['#sidebar', 'Parçalar burada', 'Bir parçayı tut, tablaya bırak. Türü üstteki listeden seçilir.', 'left'],
  [
    '#toolbar',
    'Araçlar seçime göre değişir',
    'Parça seçince ona uygulanabilen araçlar görünür. Hepsi "Tüm araçlar" içinde.',
    'bottom',
  ],
  [
    '#searchOpen',
    'Aradığını yaz',
    '"5 mm yuvarla" ya da "delik nasıl açılır" yaz. Araçları, parçaları ve kılavuzu birlikte arar.',
    'bottom',
  ],
  [
    '#exportOpen',
    'Baskıya gönder',
    'STL ya da 3MF indir, dilimleyicinde aç. Takıldığında sağ alttaki Yardım kılavuzu açar.',
    'bottomRight',
  ],
];
export function setupHelp({ shortcuts, preference }) {
  const p = $('#helpDialog'),
    inner = $('#helpBody'),
    list = $('#helpList'),
    search = $('#helpSearch');
  let isOpen = 'start',
    timed = null;
  TOPICS.find(k => k.id === 'shortcuts').g = [{ l: shortcuts }];
  const caption = k => (k.name + ' ' + (k.search || '') + ' ' + JSON.stringify(k.g)).toLocaleLowerCase('tr');
  function show(id) {
    isOpen = id;
    inner.innerHTML = topicHtml(TOPICS.find(k => k.id === id));
    inner.scrollTop = 0;
    list.querySelectorAll('button').forEach(b => {
      if (b.dataset.id === id) b.setAttribute('aria-current', 'true');
      else b.removeAttribute('aria-current');
    });
  }
  function fillIn() {
    const q = search.value.trim().toLocaleLowerCase('tr').split(/\s+/).filter(Boolean),
      l = TOPICS.filter(k => q.every(x => caption(k).includes(x)));
    list.replaceChildren();
    let g = '';
    for (const k of l) {
      if (k.group !== g) {
        g = k.group;
        list.append(Object.assign(document.createElement('h3'), { textContent: g }));
      }
      const b = Object.assign(document.createElement('button'), { textContent: k.name, onclick: () => show(k.id) });
      b.dataset.id = k.id;
      list.append(b);
    }
    if (!l.length)
      list.append(
        Object.assign(document.createElement('p'), { className: 'clearance', textContent: 'Böyle bir konu yok.' }),
      );
    else show(l.some(k => k.id === isOpen) ? isOpen : l[0].id);
  }
  search.oninput = fillIn;
  search.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape' && search.value) {
      e.preventDefault();
      search.value = '';
      fillIn();
    }
  };
  function open(id) {
    search.value = '';
    if (typeof id === 'string') isOpen = id;
    fillIn();
    if (!p.open) p.showModal();
  }

  // Araç açıklaması: fare durunca ya da klavyeyle gelince
  const box = $('#description'),
    close = () => {
      clearTimeout(timed);
      box.hidden = true;
    };
  function explain(b) {
    const [name, keyPress] = (b.dataset.name || '').split('|');
    box.innerHTML = `<b>${escapeHtml(name)}</b>${keyPress ? `<kbd>${escapeHtml(keyPress)}</kbd>` : ''}<span>${escapeHtml(DESCRIPTION[b.dataset.helper] || '')}</span>`;
    box.hidden = false;
    const r = b.getBoundingClientRect(),
      w = box.offsetWidth;
    box.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    box.style.top = r.bottom + 8 + 'px';
  }
  addEventListener('pointerover', e => {
    if (e.pointerType === 'touch' || e.buttons) return;
    const b = e.target.closest?.('[data-helper]');
    if (!b) return close();
    if (b.contains(e.relatedTarget)) return;
    clearTimeout(timed);
    timed = setTimeout(() => b.isConnected && explain(b), box.hidden ? 420 : 60);
  });
  addEventListener('pointerdown', close, true);
  addEventListener('keydown', close, true);
  addEventListener('focusin', e => {
    const b = e.target.closest?.('[data-helper]');
    if (b?.matches(':focus-visible')) explain(b);
    else close();
  });

  // İlk tanıtım: çalışmayı kilitlemez, istendiği an kapanır
  const t = $('#intro');
  let stepNumber = 0;
  function introduce(i) {
    document.querySelector('.checked')?.classList.remove('checked');
    stepNumber = i;
    const a = INTRO[i];
    if (!a) {
      t.hidden = true;
      preference('introSeen', '1');
      return;
    }
    const h = $(a[0]);
    if (!h) return introduce(i + 1);
    h.classList.add('checked');
    t.innerHTML = `<b>${a[1]}</b><p>${a[2]}</p><div><span>${i + 1} / ${INTRO.length}</span><button data-t="pass">Kapat</button><button data-t="forward" class="main">${i < INTRO.length - 1 ? 'Sonraki' : 'Başla'}</button></div>`;
    t.hidden = false;
    const r = h.getBoundingClientRect(),
      w = t.offsetWidth,
      y = a[3] === 'left' ? r.top + 60 : r.bottom + 12,
      x = a[3] === 'left' ? r.left - w - 14 : a[3] === 'bottomRight' ? r.right - w : r.left + r.width / 2 - w / 2;
    t.style.left = Math.max(10, Math.min(innerWidth - w - 10, x)) + 'px';
    t.style.top = Math.max(10, y) + 'px';
  }
  t.onclick = e => {
    const b = e.target.closest('[data-t]');
    if (b) introduce(b.dataset.t === 'forward' ? stepNumber + 1 : INTRO.length);
  };
  t.onkeydown = e => {
    e.stopPropagation();
    if (e.key === 'Escape') introduce(INTRO.length);
  };
  $('#introOpen').onclick = () => {
    p.close();
    introduce(0);
  };
  return {
    open,
    introduce: () => introduce(0),
    first: () => {
      if (!preference('introSeen') && innerWidth > 760) introduce(0);
    },
  };
}
