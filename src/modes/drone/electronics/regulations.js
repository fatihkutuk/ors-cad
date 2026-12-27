// Turkish rules for unmanned aircraft, read from the SHT-İHA instruction.
// This is a summary for orientation, not legal advice. Check the source before a flight.

export const REGULATION_SOURCE = {
  title: 'SHGM, İnsansız Hava Aracı Sistemleri Talimatı (SHT-İHA)',
  url: 'https://web.shgm.gov.tr/documents/sivilhavacilik/files/SHT-IHA2026.pdf',
  announcement:
    'https://web.shgm.gov.tr/tr/genel-duyurular/7645-insansiz-hava-araci-sistemleri-talimati-sht-iha-yayimlanmistir',
  inForce: '2026-07-30',
  read: '2026-12-28',
};
export const REGISTRATION_URL = 'https://iha.shgm.gov.tr';

/** Take-off mass classes, article 8. Limits in grams, upper limit not included. */
export const MASS_CLASSES = [
  { id: 'M0', from: 500, to: 4000, text: '500 g – 4 kg' },
  { id: 'M1', from: 4000, to: 25000, text: '4 – 25 kg' },
  { id: 'M2', from: 25000, to: 150000, text: '25 – 150 kg' },
  { id: 'M3', from: 150000, to: Infinity, text: '150 kg ve üstü' },
];

/** Returns { id, text, underLightest } for a take-off mass in grams. */
export function massClass(grams) {
  if (grams < MASS_CLASSES[0].from) {
    // Below 500 g the M0 rules apply, unless the aircraft counts as a toy.
    return { id: 'M0', text: '500 g altı', underLightest: true };
  }
  const found = MASS_CLASSES.find(entry => grams >= entry.from && grams < entry.to);
  return { id: found.id, text: found.text, underLightest: false };
}

/** Advice lines { id, text, article } for a drone of this mass. */
export function flightRules(grams) {
  const entry = massClass(grams);
  const lines = [];
  const add = (id, article, text) => lines.push({ id, article, text });
  add('class', 'Madde 8', `Kalkış ağırlığın ${Math.round(grams)} g: ${entry.id} sınıfı (${entry.text}).`);
  if (entry.underLightest) {
    add(
      'toy',
      'Madde 8',
      '500 g altı da M0 kurallarına uyar. Yalnız 10 m yarıçap ve 20 m yükseklikten çıkamayan oyuncaklar hariç.',
    );
  }
  add('register', 'Madde 11', 'Uçurmadan önce SHGM’nin İHA sistemine kullanıcı kaydı yap.');
  add(
    'certificate',
    'Madde 23 ve 25',
    'Uçuş yazılımının sertifikalı olması zorunlu; sertifikasız drone uçurulamaz. Betaflight ve ArduPilot ile kendi yaptığın drone için bu bir engel. Dışarıda uçmadan önce SHGM’ye yazıp sor.',
  );
  add(
    'remote-id',
    'Madde 23',
    'Kayda giren drone uzaktan tanınabilmeli (uzaktan kimlik). Kendi yaptığın drone’da bu özellik yoktur; SHGM’ye bunu da sor.',
  );
  add(
    'licence',
    'Madde 15 ve 17',
    'Hobi uçuşu için P0 lisansı gerekir, en az 10 yaş. Ticari uçuş P1 ister, en az 18 yaş.',
  );
  add(
    'limits',
    'Madde 15',
    'P0 ile yalnız gündüz, drone’u gözünle görerek, en çok 120 m yükseklikte ve 3000 m uzaklıkta uç.',
  );
  add(
    'zones',
    'Madde 12',
    'SHGM haritasında yalnız yeşil bölgede izinsiz uçulur. Kırmızı, turuncu ve boyanmamış her yer için uçuş izni al.',
  );
  add('link-loss', 'Madde 18', 'Bağlantı kopunca drone güvenle inmeli ya da uçuşu bitirmeli. Bu ayarı kapatma.');
  add(
    'indoor',
    'Madde 2',
    'Kapalı alanda uçuş bu talimatın dışındadır. İlk denemeler için iyi yer, geniş ve boş bir salondur.',
  );
  return lines;
}

export const REGULATION_NOTE =
  'Bu özet 28 Aralık 2026’da okunan talimattan çıkarıldı, hukuki görüş değildir. Eski kayıt sisteminden yenisine geçiş sürüyor: uçmadan önce SHGM sayfasına bak.';
