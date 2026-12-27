// "From sketch to part": every state of the pillow block is a real document state, built with the program's own commands.
const DEPTH = 22;
const FILLET_STEPS = [0, 1, 2, 3, 4, 5, 6];
const FOOT = 34;

// Side profile, drawn standing up: foot, shoulders, arch. Third number is the arc bulge of the segment that follows.
export const PROFILE = {
  width: 92, footHeight: 10, archRadius: 21, archCenter: 31, bore: 22.3,
};

function profilePoints() {
  const { width, footHeight, archRadius, archCenter } = PROFILE;
  return [
    [-width / 2, 0], [width / 2, 0], [width / 2, footHeight], [archRadius, footHeight],
    [archRadius, archCenter, 1], [-archRadius, archCenter], [-archRadius, footHeight], [-width / 2, footHeight],
  ];
}

export function buildSequence(engine, newBench, meshOf) {
  const meshes = [];
  const bench = newBench('Rulman yatağı');
  const shapes = [{ tur: 'cizgi', noktalar: profilePoints() }, { tur: 'daire', merkez: [0, PROFILE.archCenter], cap: PROFILE.bore, bosluk: true }];
  bench.is('eskiz_ekle', { ad: 'Gövde', sekiller: shapes, yukseklik: DEPTH, konum: [0, DEPTH / 2, 0], donus: [90, 0, 0] });
  const add = (state, nameOrId, extra = {}) => {
    const node = bench.bul(nameOrId);
    meshes.push({ state, name: node.ad, color: node.renk, bought: !!node.metal, ...extra, ...meshOf(engine.tek(node, []).m) });
  };
  add('extrude', 'Gövde');
  for (const radius of FILLET_STEPS.slice(1)) {
    bench.is('degistir', { parca: 'Gövde', olculer: { yuv: radius / 2 } });
    add('fillet', 'Gövde', { radius: radius / 2 });
  }
  bench.is('parca_ekle', { tur: 'kutu', ad: 'Sac', olculer: { x: 120, y: 46, z: 5, r: 4 }, konum: [0, 0, -5], renk: '#66737f' });
  const screws = bench.is('vida', { yerler: [[-FOOT, 0], [FOOT, 0]], cap: 'M5', bas: 'ust', tutunma: 'somun' });
  if (screws.uyari.length) throw new Error(screws.uyari.join('. '));
  add('drilled', 'Gövde');
  add('plate', 'Sac');
  for (const node of bench.belge.dugum.filter(item => item.metal)) add(node.tur === 'metalsomun' ? 'nut' : 'screw', node.id);
  bench.is('parca_ekle', { tur: 'rulman', ad: 'Rulman', olculer: { tip: '608' }, konum: [0, -4, PROFILE.archCenter], donus: [90, 0, 0] });
  add('bearing', 'Rulman');
  // The sample file stands on the build plate
  bench.belge.dugum.forEach(node => { node.kon = [node.kon[0], node.kon[1], node.kon[2] + 5]; });
  const document = bench.cikti('ors');
  return { meshes, document, extra: { profile: PROFILE, depth: DEPTH, points: profilePoints(), foot: FOOT, screwNames: screws.vidalar } };
}
