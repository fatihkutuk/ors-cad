// Turns the neutral solids of a mode into ordinary, editable CAD parts.
// A solid: { id, name, shape, position (its centre), turn (degrees around z), color, hole, partOf, ...sizes in mm }.

const round = value => Math.round(value * 1000) / 1000;

function rootOf(solid, byId) {
  let root = solid;
  while (root.partOf && byId.has(root.partOf)) root = byId.get(root.partOf);
  return root;
}

function describe(solid, registerMesh) {
  if (solid.shape === 'box') {
    const [x, y, z] = solid.size;
    return { type: 'box', p: { x: round(x), y: round(y), z: round(z), r: round(solid.corner ?? 0) }, height: z };
  }
  if (solid.shape === 'cylinder')
    return {
      type: 'cylinder',
      p: { d: round(solid.radius * 2), z: round(solid.height), chamfer: 0 },
      height: solid.height,
    };
  if (solid.shape === 'tube') {
    // lies along its own x axis
    const [length, diameter] = solid.size;
    return {
      type: 'pipe',
      p: { d: round(diameter), wall: round(solid.wall), z: round(length) },
      height: length,
      lying: true,
    };
  }
  if (solid.shape === 'mesh') return { type: 'mesh', p: {}, mesh: registerMesh(solid.mesh), height: 0 };
  throw new Error(`Bilinmeyen şekil: ${solid.shape}`);
}

/**
 * makeNode(type, extra) and makeGroup(nodes, extra) come from the document side; registerMesh(mesh) returns the id of the stored mesh.
 * Solids that belong together become one group; its holes cut only that group.
 */
export function solidsToNodes(solids, { makeNode, makeGroup, registerMesh }) {
  const byId = new Map(solids.map(solid => [solid.id, solid]));
  const families = new Map();
  for (const solid of solids) {
    const root = rootOf(solid, byId);
    if (!families.has(root)) families.set(root, []);
    families.get(root).push(solid);
  }
  return [...families].map(([root, members]) => {
    const nodes = members.map(solid => {
      const { type, p, mesh, height, lying } = describe(solid, registerMesh);
      const turn = solid.turn ?? 0;
      const angle = (turn * Math.PI) / 180;
      const axis = lying ? [Math.cos(angle), Math.sin(angle), 0] : [0, 0, 1];
      // A CAD part stands on its origin, a solid is given by its centre
      const place = solid.position.map((value, index) => round(value - (axis[index] * height) / 2));
      return makeNode(type, {
        p,
        name: solid.name,
        color: solid.color,
        position: place,
        rotation: [0, lying ? 90 : 0, round(turn)],
        ...(mesh ? { mesh } : {}),
        ...(solid.hole ? { operation: 'hole' } : {}),
      });
    });
    return nodes.length === 1 ? nodes[0] : makeGroup(nodes, { name: root.name });
  });
}
