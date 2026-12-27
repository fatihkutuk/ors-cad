# Drone modu: fizik motoru

Bu belge `src/modes/drone/engine/` içindeki her hesabın denklemini, kaynağını, geçerli olduğu aralığı ve gerçek hatasını anlatır. Hatalar yayımlanmış ölçümlerle karşılaştırılarak bulundu; `test/drone-*.test.js` her çalıştığında yeniden denetler. Motor ve metinler yapay zekâ yardımıyla yazıldı.

**Kısa sonuç:** Parça seçmek, denge kurmak ve kontrolü denemek için yeterlidir. Uçuş süresinde ±%20, itkide ±%10, kendi çizdiğin pervanede ±%20 hata bekle. Uçmadan önce itkiyi tartı ile, akımı ampermetreyle ölç.

## Doğrulama tablosu

| Ne | Neyle karşılaştırıldı | Gerçek hata |
|---|---|---|
| Hava yoğunluğu, ses hızı | ISA tablosu | < %0,1 |
| Katalog pervanesi, durağan, kataloğun kullanmadığı düşük devirler | UIUC, 12 nokta | itki %5,8, güç %10,6 |
| Katalog pervanesi, ileri uçuş (eksenel) | UIUC rüzgâr tüneli, 9 pervane, 39 nokta | itki %3,3, güç %4,0 (duran değere oranla) |
| Geometriden hesaplanan pervane | UIUC, 16 pervane | itki %17, güç %19; en çok %40 |
| Motor devri ve akımı, tam gaz | T-Motor yük tabloları, 16 satır | devir %3,9, akım %6,0 |
| Motor ve pervane ayrı tablolardan | T-Motor, 7 satır | itki %8,8, akım %7,0; en çok %21 |
| Yarım gazda batarya akımı | T-Motor, 15 satır | %6,9 |
| En uzun uçuş süresi | 6 hazır drone | %20; en çok %40 |
| Sürükleme eğimi, 5 inç, 3-6 m/s | Hattenberger ve ark. bağıntısı | en çok %13 |
| Havada durma gücü, benzetim ile denge hesabı | kendi içinde | < %0,5 |
| 1 ms adımın sayısal hatası, 2 s manevra | 0,125 ms adım | 2 mm |

Hatalar karesel ortalamadır. Altı drone’un ayrıntısı:

| Drone | Yazılı (dk) | Hesap (dk) | Fark |
|---|---|---|---|
| DJI Mavic 2 | 31 | 27,3 | −%12 |
| DJI Mavic 3 | 46 | 37,2 | −%19 |
| DJI Phantom 3 | 23 | 23,3 | +%2 |
| DJI Matrice 200 | 24 | 28,4 | +%18 |
| DJI Matrice 600 Pro | 18 | 25,2 | +%40 |
| Skydio 2 | 23 | 21,9 | −%5 |

Bu drone’ların motor ve pervane ayrıntısı yayımlanmadığı için sınıf değeri kullanıldı. Yazılı süreler üretici beyanıdır; Matrice 600 Pro'nunki büyük olasılıkla yüklü ve paylıdır. Phantom 3 için Deters ve ark. (2017) kendi hesaplarında havada durma süresini 28,4 dakika bulmuş, bu motor 22 dakika bulur.

### Hangi sayı neye göre ayarlandı

Ayarlanan bir sayı, ayarlandığı veriyle sınanınca iyi görünür. Bu yüzden açıkça yazıyoruz:

- Kanat kesiti sabitleri 23 UIUC pervanesine ayarlandı. Doğrulamadaki 16 pervane bunların içindendir. Bir pervane ailesi dışarıda bırakılıp yeniden ayarlanınca hata itkide %33, güçte %56 oldu; bunun çoğu 2,5 inçlik GWS pervanesinden gelir. **Alışılmadık, çok küçük bir pervane çizersen hata büyüktür.**
- İtki eğrisi düzeltmesi (0,22) ve ileri uçuşta profil gücü eğrisi 12 UIUC pervanesine ayarlandı; doğrulamadaki dokuzu bunların içindendir.
- Motor direncinin yük altındaki büyümesi T-Motor tablolarına ayarlandı.
- Arka rotorların ön rotor rüzgârında çalışma payı (0,6), en uzun uçuş gücü/havada durma gücü oranı 0,914 ± 0,032 çıksın diye seçildi (Bauersfeld ve Scaramuzza). Hesap ortalaması 0,96'dır.
- Kanat esnemesi payı (0,7) Hattenberger bağıntısına göre seçildi.

## Modeller

### Hava (`atmosphere.js`)
ISA troposferi: T = 288,15 − 0,0065 h, basınç hidrostatik denklemden, yoğunluk ρ = p/(RT), viskozite Sutherland. Sıcaklığı kullanıcı verebilir. 0-11 000 m. Nem hesaba katılmaz (etkisi %1'in altındadır).

### Pervane (`propeller.js`, `bladeElement.js`, `airfoil.js`)
Katsayılar: T = C_T ρ n² D⁴, P = C_P ρ n³ D⁵, J = V/(nD).

Her pervane üç ölçülebilir sayıya iner: duran C_T0 ve C_P0, itkinin sıfırlandığı J0. Bunlardan kanat elemanı ve momentum denklemi birlikte çözülür:

- Kanat: C_T = A (θ − λ/2) + küçük eğrilik düzeltmesi; A ve θ, C_T0 ile J0'dan bulunur.
- Momentum (Glauert): C_T = 2 λ_i √(μ² + λ²).
- Güç: P = T (V_c + v_i) + profil gücü (1 + 4,65 μ²).
- Alçalma: momentum denklemi çözümsüzdür; Leishman'ın kitabındaki ölçüm eğrisi kullanılır.
- Reynolds etkisi: C_T ve C_P devirle üstel değişir; üs iki UIUC noktasından bulunur, ölçülen aralığın 2,5 katından öteye taşınmaz.
- Rotor düzlemindeki sürükleme: uyarılmış ve profil sürüklemesi, artı kanat esnemesiyle geriye yatan itki.

Yalnız geometrisi bilinen pervanede C_T0, C_P0, J0 kanat elemanı momentum yöntemiyle hesaplanır: 24 halka, Prandtl uç ve göbek kaybı, Prandtl-Glauert sıkıştırılabilirlik düzeltmesi, kopmadan sonra düz levha davranışı.

Uç hızı 0,7 Mach'ı geçince uyarı verilir. Gürültü için desibel verilmez; yalnız uç hızı, kanat geçiş frekansı ve sözlü bir derece vardır.

### Motor (`motor.js`)
Drela'nın birinci derece DC motor modeli: V = ω/K_v + I R, Q = (I − I₀)/K_v. I₀ devirle artar.

Üretici sayfasındaki direnç soğuk sargının değeridir. Aynı motorların yük tabloları bunun 2-4 katını gösterir (sıcak bakır, komütasyon, ESC). Kullanılan eğilim: R_etkin = R (1,7 + 0,6 f_kHz (m/100 g)^0,875). Yük tablosu olan motorlarda tablodan okunan değer (`effectiveResistance`) kullanılır. Yalnız sayfadaki direnç kullanılsaydı devir hatası %22 olurdu.

Sıcaklık: ısı × ısıl direnç, pervane rüzgârı altında. Altı tablodaki sıcaklıklardan çıkarıldı, dağılımı yaklaşık %30'dur. Mıknatıs doyması ayrı modellenmez.

### ESC (`esc.js`)
Ortalama değerli kıyıcı: I_batarya = d I_motor + anahtarlama kaybı; kayıp d (1 − d) ile değişir, yarım gazda en büyüktür. Isıl direnç sınıf değeridir.

### Batarya (`battery.js`)
Açık devre gerilimi, seri direnç ve 3,3 s zaman sabitli bir RC kolu. LiPo eğrisi, zaman sabiti ve direnç ölçeği Bauersfeld ve Scaramuzza'nın on paketlik ölçümünden. Li-ion direnci Molicel P42A veri sayfasından (16 mΩ). LiHV ve Li-ion gerilim eğrileri sınıf değeridir. Direnç soğukta artar (Arrhenius). Peukert üssü kullanılmaz; aynı etki direnç ve kesme geriliminden doğar.

Yazılı C değeri iyimserdir. "Dürüst akım", paketi saniyede 2,5 °C'den fazla ısıtmayan akımdır.

### Kütle, denge, eylemsizlik (`massProperties.js`, `design.js`)
Her parça kutu ya da çubuk sayılır, paralel eksen teoremiyle toplanır. Adı verilmeyen elektronik için sınıf kütlesi kullanılır.

### Kol dayanımı (`structure.js`)
Ucunda motor olan ankastre kiriş: gerilme σ = M c / I, çökme F L³ / (3 E I), ilk titreşim √(3EI / ((m + 33/140 m_kol) L³)) / 2π. Dolgulu baskıda çekirdek sertliği doluluğun karesiyle azalır (Gibson-Ashby). Üretim yöntemi ve yorulma için düşürme katsayıları (0,7-0,85 ve 0,35-0,5) **mühendislik kabulüdür, ölçüm değildir**. Vida delikleri, köşe yığılmaları ve gerçek çarpma hesaplanmaz.

### Gövde sürüklemesi (`airframe.js`)
Kutu, kol ve motorların önden ve üstten alanı × sürükleme katsayısı. NASA rüzgâr tüneli dört drone’da 0,017-0,028 m² ölçtü. Bizim alan tahminimiz bu drone’ların ölçüleriyle sınanmadı; ölçüm varsa `frame.dragArea` ile girilir. Kolun üstüne düşen rüzgârın itkiden çaldığı pay %2-15 (NASA: %5-15).

### Uçuş başarımı (`performance.js`)
Düz uçuşta kuvvet dengesi yinelemeyle çözülür. En yüksek hız ve rüzgâr sınırı, gaz ve yatma sınırına dayanılan yerdir. Rüzgâr sınırında gaz %85'i, yatma 35°'yi geçmez. Süreler %20 batarya payı bırakır. Üst üste motorlarda üst rotor 0,90, alt rotor 0,81 itki verir (NASA); bu yaklaşık %26 ek güçtür, Southampton ölçümü %22-27.

Dik alçalma sınırı havada durma rüzgârının yarısıdır. Girdap halkasının başladığı kesin hız kaynaklarda farklıdır; bu bilerek erken bir uyarıdır.

### Pervane tasarımı (`propellerDesign.js`)
Betz koşulu (en az uyarılmış kayıp) ve Prandtl uç kaybı; Larrabee ile Adkins-Liebeck yönteminin havada durmada da çalışan hali. Veter ve burulma bulunur, sonuç kanat elemanı yöntemiyle yeniden çözülerek istenen itkiye getirilir. Kesit NACA 4 haneli, kanat ucu için en küçük veter uygulanır. Dayanım: merkezkaç + eğilme. Titreşim ve yorulma çatlağı hesaplanmaz. **Evde basılan pervane kopabilir; kafes arkasında dene.**

### Parça önerisi (`matching.js`)
Uyumlu motor, pervane ve batarya üçlülerinin hepsi denenir, sınırları aşanlar elenir, kalanlar süre, itki, kütle ve hıza göre puanlanır. Rastgelelik yoktur. Fiyat ve stok bilinmez.

### Uçuş benzetimi (`simulator.js` ve yanındakiler)
- Altı serbestlik dereceli katı cisim, kuaterniyon, 1 ms sabit adım.
- Her rotorun devri motor denkleminden, uyarılmış hızı görünür hava kütlesinden (0,637 · 4/3 π ρ R³) çözülür. Jiroskop ve tepki momentleri vardır.
- Yer etkisi Cheeseman-Bennett. Çok rotorlularda gerçek etkinin daha güçlü olduğu gösterilmiştir (Sanchez-Cuevas ve ark.), yani bizimki eksik söyler.
- Girdap halkasında itki azalır ve titrer; büyüklüğü temsilidir.
- Rüzgâr: logaritmik yer kesmesi ve alçak irtifa Dryden esintisi (MIL-F-8785C). `gustIntensity` yatay esintinin standart sapmasıdır (m/s).
- Kontrolcü: konum → hız → açı → dönüş hızı → moment. Kazançlar motor gecikmesi ve eylemsizlikten kendiliğinden bulunur. Kipler: `acro`, `angle`, `altitude`, `position`.
- Algılayıcılar: gerçek değer + tipik gürültü ve yavaş kayma. Gerçek bir kestirici (EKF) çalıştırılmaz.
- Tek motor kaybı: dört motorluda güç kesilir ve drone düşer; altı ve sekiz motorlu kalan motorlarla uçar.
- Hız: bu bilgisayarda gerçek zamanın yaklaşık 125 katı.

## Hesaplanmayanlar
Rotorların birbirine etkisinin ayrıntısı, kanat çırpması, gövde esnemesinin uçuşa etkisi, elektromanyetik parazit, telsiz menzili, yağmur ve buzlanma, motor mıknatısının doyması, batarya yaşlanması, gerçek uçuş yazılımının (Betaflight, ArduPilot) ayarları, engele çarpma, mevzuat.

## Katalog
55 motor, 63 pervane, 53 batarya, 10 malzeme, 5 üretim yöntemi. Güven notları:

- `measured`: bağımsız ölçüm (UIUC).
- `manufacturer`: üreticinin ya da satıcının yazdığı değer. Motorda `estimatedFields`, sayfada bulunmayıp eğilimden doldurulan alanları sayar.
- `typical`: sınıf değeri. Alınacak ürünün gerçek değeri girilmelidir.

Pervane kütlelerinin çoğu tahmindir (`massEstimated`). APC devir sınırları yaygın olarak bilinen değerlerdir; APC sitesi otomatik okumaya kapalı olduğu için doğrulanmadı.

## Kaynaklar

Açılıp okunanlar:

- J.B. Brandt, R.W. Deters, G.K. Ananda, O.D. Dantsker, M.S. Selig, *UIUC Propeller Database*, Vols 1-4, University of Illinois at Urbana-Champaign. https://m-selig.ae.illinois.edu/props/propDB.html . Sayfada lisans metni bulunamadı, kaynak gösterilmesi isteniyor. Veri tabanı kopyalanmadı; kendi katsayılarımız ve karşılaştırma için az sayıda nokta tutuldu.
- R.W. Deters, S. Kleinke, M.S. Selig, *Static Testing of Propulsion Elements for Small Multirotor Unmanned Aerial Vehicles*, AIAA 2017-3743.
- C. Russell ve ark., *Wind Tunnel and Hover Performance Test Results for Multicopter UAS Vehicles*, AHS Forum 72, 2016. https://rotorcraft.arc.nasa.gov/Publications/files/72-2016-374.pdf
- C. Russell, C. Theodore, M. Sekula, NASA, 2018. https://ntrs.nasa.gov/api/citations/20180008701/downloads/20180008701.pdf
- L. Bauersfeld, D. Scaramuzza, *Range, Endurance, and Optimal Speed Estimates for Multicopters*, IEEE RA-L, 2022. https://arxiv.org/abs/2109.04741
- M. Faessler, A. Franchi, D. Scaramuzza, rotor sürüklemesi, IEEE RA-L, 2018. https://arxiv.org/abs/1712.02402
- G. Hattenberger ve ark., IMAV 2022. https://www.imavs.org/papers/2022/4.pdf
- P.J. Sanchez-Cuevas, G. Heredia, A. Ollero, çok rotorlularda yer etkisi, 2017. https://idus.us.es/handle/11441/94910
- University of Southampton, üst üste küçük rotorlar. https://eprints.soton.ac.uk/401416
- Dryden rüzgâr modeli, MathWorks belgesi. https://www.mathworks.com/help/aeroblks/drydenwindturbulencemodelcontinuous.html
- Motor, batarya ve malzeme sayfaları: `src/modes/drone/data/sources.js`.

Yaygın ders kitabı ve makale bilgisi olarak kullanılanlar (bu çalışmada açılıp okunmadı):

- J.G. Leishman, *Principles of Helicopter Aerodynamics*.
- M. Drela, *First-Order DC Electric Motor Model* ve *QPROP*.
- E.E. Larrabee, SAE 790585; C.N. Adkins, R.H. Liebeck, *Design of Optimum Propellers*, 1994.
- I.C. Cheeseman, W.E. Bennett, yer etkisi, 1955; P.J. Carpenter, B. Fridovich, NACA TN 3044, 1953.
- J.W. Lim, K.W. McAlister, W. Johnson, üst üste rotorlar, JAHS, 2009.
- L.J. Gibson, M.F. Ashby, *Cellular Solids*.
- MIL-F-8785C; ISO 2533.
