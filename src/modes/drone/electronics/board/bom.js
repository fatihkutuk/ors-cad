// Parts list of the circuit board: equal parts are one row.

export function boardBom(board) {
  const rows = new Map();
  for (const component of board.netlist.components) {
    const key = component.mpn;
    if (!rows.has(key)) {
      rows.set(key, {
        mpn: component.mpn,
        manufacturer: component.manufacturer,
        name: component.name,
        kind: component.kind,
        footprint: component.footprint,
        count: 0,
        refs: [],
        purposes: [],
      });
    }
    const row = rows.get(key);
    row.count += 1;
    row.refs.push(component.ref);
    if (component.purpose && !row.purposes.includes(component.purpose)) {
      row.purposes.push(component.purpose);
    }
  }
  return [...rows.values()];
}
