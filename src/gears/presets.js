// Ready variants of the gear parts, shown in the palette next to the parts themselves.
const words = 'dişli gear redüktör';

export const GEAR_PRESETS = {
  'gear:helical': { tur: 'disli', ad: 'Helis dişli', ara: `${words} helisel eğik sessiz`, p: { helis: 15 } },
  'gear:hub': { tur: 'disli', ad: 'Göbekli dişli, D mil', ara: `${words} göbek tespit vidası motor mili setskur`, p: { z: 32, boreType: 'd', mil: 5, hubH: 7, hubD: 16, screw: '3' } },
  'gear:spokes': { tur: 'disli', ad: 'Kollu dişli', ara: `${words} hafif boşaltma büyük çark`, p: { z: 60, mil: 8, hubH: 4, hubD: 20, web: 'spokes', webCount: 5 } },
  'gear:helicalRing': { tur: 'icdisli', ad: 'Helis iç dişli', ara: `${words} halka helisel`, p: { helix: 15 } },
  'gear:helicalRack': { tur: 'kremayer', ad: 'Helis kremayer', ara: `${words} doğrusal eğik cetvel`, p: { helix: 15 } },
};
