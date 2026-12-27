// A small netlist: components with pads, and wires that join pads into nets.
//
// Pad types:
//   powerOut, powerIn, ground, output, input, bidirectional, triState, openDrain, passive, noConnect
// powerOut carries voltage { min, max }. powerIn carries the range it accepts.
// Signal pads may carry level (volts driven) or tolerates (highest volts accepted).

export class NetlistBuilder {
  constructor() {
    this.components = [];
    this.wires = [];
    this.parents = new Map();
    this.netNames = new Map();
    this.byRef = new Map();
  }

  add(component) {
    if (this.byRef.has(component.ref)) {
      throw new Error(`Component ${component.ref} exists already`);
    }
    this.components.push(component);
    this.byRef.set(component.ref, component);
    for (const pad of component.pads) {
      const key = padKey(component.ref, pad.id);
      if (this.parents.has(key)) {
        throw new Error(`Pad ${key} is listed twice`);
      }
      this.parents.set(key, key);
    }
    return component;
  }

  has(ref, padId) {
    return this.parents.has(padKey(ref, padId));
  }

  /** Joins two pads with a wire. Pads are given as [ref, padId]. */
  connect(from, to, wire = {}) {
    const first = this.root(padKey(...from));
    const second = this.root(padKey(...to));
    if (first !== second) {
      this.parents.set(second, first);
      const name = this.netNames.get(first) ?? this.netNames.get(second);
      if (name) {
        this.netNames.set(first, name);
      }
    }
    const entry = {
      id: `W${this.wires.length + 1}`,
      from: { ref: from[0], pad: from[1] },
      to: { ref: to[0], pad: to[1] },
      ...wire,
    };
    this.wires.push(entry);
    return entry;
  }

  /** Names the net that holds this pad. */
  name(pad, name, kind) {
    this.netNames.set(this.root(padKey(...pad)), { name, kind });
  }

  root(key) {
    let current = key;
    if (!this.parents.has(current)) {
      throw new Error(`Unknown pad ${key}`);
    }
    while (this.parents.get(current) !== current) {
      current = this.parents.get(current);
    }
    return current;
  }

  build() {
    const groups = new Map();
    for (const component of this.components) {
      for (const pad of component.pads) {
        const root = this.root(padKey(component.ref, pad.id));
        if (!groups.has(root)) {
          groups.set(root, []);
        }
        groups.get(root).push({ ref: component.ref, pad: pad.id });
      }
    }
    const nets = [];
    const netByPad = new Map();
    const usedNames = new Set();
    for (const [root, nodes] of groups) {
      if (nodes.length < 2) {
        continue;
      }
      const given = this.netNames.get(root);
      let name = given?.name ?? `N$${nets.length + 1}`;
      if (usedNames.has(name)) {
        name = `${name}_${nets.length + 1}`;
      }
      usedNames.add(name);
      const net = { id: name, name, kind: given?.kind ?? 'signal', nodes };
      nets.push(net);
      for (const node of nodes) {
        netByPad.set(padKey(node.ref, node.pad), net.id);
      }
    }
    const wires = this.wires.map(wire => ({ ...wire, net: netByPad.get(padKey(wire.from.ref, wire.from.pad)) }));
    return { components: this.components, nets, wires };
  }
}

export function padKey(ref, padId) {
  return `${ref}.${padId}`;
}

/** Index helpers used by the checks and the drawings. */
export function indexNetlist(netlist) {
  const pads = new Map();
  const components = new Map();
  const netByPad = new Map();
  for (const component of netlist.components) {
    components.set(component.ref, component);
    for (const pad of component.pads) {
      pads.set(padKey(component.ref, pad.id), { ...pad, ref: component.ref });
    }
  }
  for (const net of netlist.nets) {
    for (const node of net.nodes) {
      netByPad.set(padKey(node.ref, node.pad), net);
    }
  }
  return { pads, components, netByPad };
}

const DRIVERS = ['output'];
const SUPPLY_SLACK = 0.3;

/**
 * Electrical rules that hold for every netlist, drone or circuit board.
 * Returns problems: { rule, message, refs, net }.
 */
export function validateNetlist(netlist) {
  const { pads, netByPad } = indexNetlist(netlist);
  const problems = [];
  const report = (rule, message, refs, net = null) => problems.push({ rule, message, refs, net });

  for (const [key, pad] of pads) {
    const net = netByPad.get(key);
    if (pad.required && !net) {
      report('unconnected', `${key} bağlı değil.`, [pad.ref]);
    }
    if (pad.type === 'noConnect' && net) {
      report('no-connect', `${key} boş kalmalı ama bağlanmış.`, [pad.ref], net.id);
    }
  }

  const seen = new Set();
  for (const net of netlist.nets) {
    const members = [];
    for (const node of net.nodes) {
      const key = padKey(node.ref, node.pad);
      if (seen.has(key)) {
        report('pin-twice', `${key} iki ayrı ağda.`, [node.ref], net.id);
      }
      seen.add(key);
      const pad = pads.get(key);
      if (!pad) {
        report('unknown-pad', `${key} diye bir uç yok.`, [node.ref], net.id);
        continue;
      }
      members.push(pad);
    }
    checkNet(net, members, report);
  }
  return problems;
}

function checkNet(net, members, report) {
  const refs = [...new Set(members.map(pad => pad.ref))];
  const names = list => list.map(pad => padKey(pad.ref, pad.id)).join(', ');
  const sources = members.filter(pad => pad.type === 'powerOut');
  const grounds = members.filter(pad => pad.type === 'ground');
  const loads = members.filter(pad => pad.type === 'powerIn');
  const drivers = members.filter(pad => DRIVERS.includes(pad.type));
  const shared = members.filter(pad => pad.type === 'triState' || pad.type === 'openDrain');

  if (sources.length > 0 && grounds.length > 0) {
    report('short', `${names(sources)} toprakla birleşmiş. Kısa devre olur.`, refs, net.id);
  }
  if (sources.length > 1) {
    report('supply-conflict', `${names(sources)} aynı hatta. İki besleme birbirine bağlanmaz.`, refs, net.id);
  }
  if (drivers.length > 1) {
    report('output-conflict', `${names(drivers)} aynı hatta. İki çıkış birbirine bağlanmaz.`, refs, net.id);
  }
  if (drivers.length > 0 && shared.length > 0) {
    report('output-conflict', `${names([...drivers, ...shared])} aynı hatta çakışır.`, refs, net.id);
  }
  if (drivers.length > 0 && (sources.length > 0 || grounds.length > 0)) {
    report('output-supply', `${names(drivers)} çıkışı besleme ya da toprak hattında.`, refs, net.id);
  }
  if (loads.length > 0 && sources.length === 0) {
    report('unpowered', `${names(loads)} için besleme yok.`, refs, net.id);
  }
  if (sources.length === 1) {
    checkSupplyRange(net, sources[0], loads, report);
  }
  const drivenLevel = Math.max(0, ...members.map(pad => (pad.level && pad.type !== 'input' ? pad.level : 0)));
  for (const pad of members) {
    if (pad.tolerates && drivenLevel > pad.tolerates + SUPPLY_SLACK) {
      report(
        'level',
        `${padKey(pad.ref, pad.id)} en çok ${pad.tolerates} V kabul eder, hatta ${drivenLevel} V var.`,
        [pad.ref],
        net.id,
      );
    }
  }
}

function checkSupplyRange(net, source, loads, report) {
  if (!source.voltage) {
    return;
  }
  for (const load of loads) {
    if (!load.voltage) {
      continue;
    }
    const { min, max } = load.voltage;
    const key = padKey(load.ref, load.id);
    if (max !== null && max !== undefined && source.voltage.max > max + SUPPLY_SLACK) {
      report(
        'over-voltage',
        `${key} en çok ${max} V alır, hatta ${source.voltage.max} V var.`,
        [load.ref, source.ref],
        net.id,
      );
    }
    if (min !== null && min !== undefined && source.voltage.min < min - SUPPLY_SLACK) {
      report(
        'under-voltage',
        `${key} en az ${min} V ister, hat ${source.voltage.min} V'a düşebilir.`,
        [load.ref, source.ref],
        net.id,
      );
    }
  }
}
