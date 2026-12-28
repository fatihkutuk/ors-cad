// What parts are made of. density: kg/m³. friction and bounce belong to one surface:
// two touching surfaces use the average friction and the larger bounce (0 stops dead, 1 loses nothing).
// Sources and the reasons for the chosen numbers: docs/physics.md

export const MATERIALS = [
  { id: 'pla', name: 'PLA', density: 1240, friction: 0.3, bounce: 0.4, printed: true },
  { id: 'petg', name: 'PETG', density: 1270, friction: 0.2, bounce: 0.4, printed: true },
  { id: 'abs', name: 'ABS', density: 1060, friction: 0.3, bounce: 0.45, printed: true },
  { id: 'tpu', name: 'TPU (esnek)', density: 1220, friction: 0.6, bounce: 0.5, printed: true },
  { id: 'wood', name: 'Ahşap (çam)', density: 510, friction: 0.4, bounce: 0.6, printed: false },
  { id: 'aluminium', name: 'Alüminyum', density: 2710, friction: 0.6, bounce: 0.5, printed: false },
  { id: 'steel', name: 'Çelik', density: 7850, friction: 0.6, bounce: 0.6, printed: false },
  { id: 'rubber', name: 'Kauçuk', density: 1100, friction: 1, bounce: 0.8, printed: false },
];

export const materialOf = id => MATERIALS.find(material => material.id === id) ?? MATERIALS[0];

/** m/s². */
export const GRAVITIES = [
  { id: 'earth', name: 'Dünya', value: 9.81 },
  { id: 'moon', name: 'Ay', value: 1.62 },
  { id: 'mars', name: 'Mars', value: 3.73 },
  { id: 'none', name: 'Yer çekimi yok', value: 0 },
];
