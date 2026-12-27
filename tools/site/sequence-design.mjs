// "From sketch to part": every state of the pillow block is a real document state, built with the program's own commands.
const DEPTH = 22;
const FILLET_STEPS = [0, 1, 2, 3, 4, 5, 6];
const FOOT = 34;

// Side profile, drawn standing up: foot, shoulders, arch. Third number is the arc bulge of the segment that follows.
export const PROFILE = {
  width: 92,
  footHeight: 10,
  archRadius: 21,
  archCenter: 31,
  bore: 22.3,
};

function profilePoints() {
  const { width, footHeight, archRadius, archCenter } = PROFILE;
  return [
    [-width / 2, 0],
    [width / 2, 0],
    [width / 2, footHeight],
    [archRadius, footHeight],
    [archRadius, archCenter, 1],
    [-archRadius, archCenter],
    [-archRadius, footHeight],
    [-width / 2, footHeight],
  ];
}

export function buildSequence(engine, newBench, meshOf) {
  const meshes = [];
  const bench = newBench('Rulman yatağı');
  const shapes = [
    { type: 'line', points: profilePoints() },
    { type: 'circle', centre: [0, PROFILE.archCenter], diameter: PROFILE.bore, clearance: true },
  ];
  bench.is('add_sketch', {
    name: 'Gövde',
    shapes: shapes,
    height: DEPTH,
    location: [0, DEPTH / 2, 0],
    rotation: [90, 0, 0],
  });
  const add = (state, nameOrId, extra = {}) => {
    const node = bench.lookup(nameOrId);
    meshes.push({
      state,
      name: node.name,
      color: node.color,
      bought: !!node.metal,
      ...extra,
      ...meshOf(engine.single(node, []).m),
    });
  };
  add('extrude', 'Gövde');
  for (const radius of FILLET_STEPS.slice(1)) {
    bench.is('modify', { part: 'Gövde', sizes: { round: radius / 2 } });
    add('fillet', 'Gövde', { radius: radius / 2 });
  }
  bench.is('add_part', {
    type: 'box',
    name: 'Sac',
    sizes: { x: 120, y: 46, z: 5, r: 4 },
    location: [0, 0, -5],
    color: '#66737f',
  });
  const screws = bench.is('screw', {
    places: [
      [-FOOT, 0],
      [FOOT, 0],
    ],
    diameter: 'M5',
    head: 'top',
    grip: 'nut',
  });
  if (screws.warning.length) throw new Error(screws.warning.join('. '));
  add('drilled', 'Gövde');
  add('plate', 'Sac');
  for (const node of bench.doc.nodes.filter(item => item.metal))
    add(node.type === 'nutMetal' ? 'nut' : 'screw', node.id);
  bench.is('add_part', {
    type: 'bearing',
    name: 'Rulman',
    sizes: { kind: '608' },
    location: [0, -4, PROFILE.archCenter],
    rotation: [90, 0, 0],
  });
  add('bearing', 'Rulman');
  // The sample file stands on the build plate
  bench.doc.nodes.forEach(node => {
    node.position = [node.position[0], node.position[1], node.position[2] + 5];
  });
  const document = bench.output('ors');
  return {
    meshes,
    document,
    extra: { profile: PROFILE, depth: DEPTH, points: profilePoints(), foot: FOOT, screwNames: screws.screws },
  };
}
