// Ready variants of the gear parts, shown in the palette next to the parts themselves.
const words = 'dişli gear redüktör';

export const GEAR_PRESETS = {
  'gear:helical': { type: 'gear', name: 'Helis dişli', search: `${words} helisel eğik sessiz`, p: { helixAngle: 15 } },
  'gear:hub': {
    type: 'gear',
    name: 'Göbekli dişli, D mil',
    search: `${words} göbek tespit vidası motor mili setskur`,
    p: { z: 32, boreType: 'd', shaft: 5, hubH: 7, hubD: 16, screw: '3' },
  },
  'gear:spokes': {
    type: 'gear',
    name: 'Kollu dişli',
    search: `${words} hafif boşaltma büyük çark`,
    p: { z: 60, shaft: 8, hubH: 4, hubD: 20, web: 'spokes', webCount: 5 },
  },
  'gear:helicalRing': { type: 'ringGear', name: 'Helis iç dişli', search: `${words} halka helisel`, p: { helix: 15 } },
  'gear:helicalRack': {
    type: 'rack',
    name: 'Helis kremayer',
    search: `${words} doğrusal eğik cetvel`,
    p: { helix: 15 },
  },
};
