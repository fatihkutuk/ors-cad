// Gear commands without a user interface: used by the MCP server through src/tezgah.js.
import * as ops from './ops.js';
import { settle } from './bed.js';
import { designTrain, describeTrain } from './train.js';
import { buildTrain } from './trainbuild.js';

const short = v => (typeof v === 'number' ? Math.round(v * 1000) / 1000 : v);
const LIFTED = 'Takım birleşik duruyor. Baskı dosyası almadan önce montajla ile dagit: true ver.';

const positive = (v, name) => {
  if (v === undefined || v === null) return undefined;
  if (!(typeof v === 'number' && Number.isFinite(v) && v > 0))
    throw new Error(`${name} sıfırdan büyük bir sayı olmalı`);
  return v;
};

/** What a pair report tells the caller */
function describePair(report) {
  const { info } = report;
  return {
    mesh: report.ok,
    ...(info.ratio ? { ratio: short(1 / info.ratio) } : {}),
    ...(info.distance != null ? { distance: short(info.distance) } : {}),
    ...(info.ideal != null ? { ideal_distance: short(info.ideal) } : {}),
    ...(info.contact ? { contact_ratio: short(info.contact + (info.overlap || 0)) } : {}),
    ...(info.backlash != null ? { backlash: short(info.backlash) } : {}),
    ...(report.ok ? {} : { reasons: report.reasons.map(r => r.text) }),
    ...(report.warnings.length ? { warnings: report.warnings } : {}),
    ...(report.fix ? { can_fit: true } : {}),
  };
}

/**
 * host: { K, doc(), deg(), change(f), find(name) -> node at any depth, makeNode(list, tur, p, name), makeGroup(list, children, name), freeX() }
 * change(f) runs f as one undoable step and restores the document when f or the geometry fails
 */
export function gearCommands(host) {
  const { K } = host;

  /** Top node and gear element for a name; the name may belong to a gear inside a joined part */
  function gearOf(name) {
    const hit = host.find(name);
    const node = host.doc().nodes.find(d => ops.findNode(d, hit.id));
    const elements = ops.elementsOf(node, host.vars()).filter(e => hit.id === node.id || e.node === hit.id);
    if (!elements.length) throw new Error(`${hit.name} dişli değil`);
    if (elements.length > 1) {
      const names = elements.map(e => ops.findNode(node, e.node)?.name).filter(Boolean);
      throw new Error(`${hit.name} içinde birden çok dişli var. Birinin adını ver: ${names.join(', ')}`);
    }
    return { node, element: elements[0] };
  }

  function write(settled) {
    const doc = host.doc();
    doc.nodes = settled.nodes;
    if (settled.assembly) doc.assembly = settled.assembly;
  }

  const gear_mate = g =>
    host.change(() => {
      let { node, element } = gearOf(g.gear);
      const doc = host.doc();
      const vars = host.vars();
      const part = ops.findNode(node, element.node);
      const kinds = ops.mateKinds(element, part);
      if (!kinds.length) throw new Error(`${node.name} için eş eklenemiyor`);
      if (g.kind && !kinds.some(([k]) => k === g.kind))
        throw new Error(`${node.name} için kind: ${kinds.map(([k, t]) => `${k} (${t})`).join(', ')}`);
      const kind = g.kind || kinds[0][0];
      const teeth = positive(g.teeth, 'teeth');
      const ratio = positive(g.ratio, 'ratio');
      if (kind === 'bevel' && (teeth || ratio)) {
        node = ops.patchParams(node, element.node, { mate: Math.round(teeth || ratio * element.z) });
        K.single(node, doc.vars);
        element = ops.elementsOf(node, vars).find(e => e.node === element.node);
      }
      const counted = ops.hasTeethChoice(kind, element);
      const wanted = teeth || (ratio && ops.teethForRatio(ratio, element)) || (kind === 'wormWheel' ? 30 : element.z);
      const options = { kind, along: g.along || 0, rackTeeth: g.rack_teeth };
      if (counted) options.teeth = wanted;
      if (g.bore !== undefined) options.bore = g.bore;
      const partners = ops
        .linksOf(doc.nodes, vars)
        .filter(l => l.kind !== 'shaft' && l.da && l.db && (l.a === node.id || l.b === node.id))
        .map(l => (l.a === node.id ? l.db : l.da));
      const obstacles = doc.nodes
        .filter(d => d.id !== node.id && !d.hidden)
        .map(d => {
          const { min, max } = K.single(d, doc.vars).m.boundingBox();
          return { o: min.map((v, i) => (v + max[i]) / 2), r: Math.max(max[0] - min[0], max[1] - min[1]) / 2 };
        });
      options.angle = g.angle ?? ops.roomyDirection(element, partners, options.teeth || element.z, obstacles);
      const taken = [...doc.nodes];
      const mates = ops.addMate(
        node,
        element,
        options,
        (type, p) => {
          const d = host.makeNode(taken, type, p, g.name);
          taken.push(d);
          return d;
        },
        vars,
      );
      const nodes = [...doc.nodes.map(d => (d.id === node.id ? node : d)), ...mates];
      const settled = settle(K, doc, nodes, node.id, vars);
      write(settled);
      const report =
        mates.length === 1 &&
        ops.judge(
          settled.nodes.find(d => d.id === node.id),
          settled.nodes.find(d => d.id === mates[0].id),
          vars,
        );
      return {
        ids: [...mates.map(d => d.id), node.id],
        gears: { added: mates.map(d => d.name), ...(report ? describePair(report) : {}) },
        warning: settled.assembly ? [LIFTED] : [],
      };
    });

  const gear_fit = g =>
    host.change(() => {
      const a = gearOf(g.first).node;
      const b = gearOf(g.second).node;
      if (a.id === b.id) throw new Error('İki ayrı dişli ver');
      if (b.locked) throw new Error(`${b.name} kilitli`);
      const doc = host.doc();
      const vars = host.vars();
      const r = ops.fitPair(a, b, vars);
      if (a.locked && Object.keys(r.changed.a).length) throw new Error(`${a.name} kilitli, ölçüsü değişemez`);
      const settled = settle(
        K,
        doc,
        doc.nodes.map(d => (d.id === a.id ? r.a : d.id === b.id ? r.b : d)),
        a.id,
        vars,
      );
      write(settled);
      const report = ops.judge(
        settled.nodes.find(d => d.id === a.id),
        settled.nodes.find(d => d.id === b.id),
        vars,
      );
      return { ids: [b.id, a.id], gears: describePair(report), warning: settled.assembly ? [LIFTED] : [] };
    });

  const gear_train = g =>
    host.change(() => {
      const doc = host.doc();
      const input = positive(g.input_rpm, 'input_rpm');
      const output = positive(g.output_rpm, 'output_rpm');
      const ratio = positive(g.ratio, 'ratio') || (input && output && input / output);
      if (!ratio) throw new Error('ratio ya da input_rpm ile output_rpm ver');
      const wish = {
        ratio,
        module: positive(g.module, 'module') || 1.5,
        distance: positive(g.distance, 'distance') || null,
        stages: g.stages || 3,
        maxTeeth: g.max_teeth || 60,
        worm: g.worm !== false,
      };
      const list = designTrain({ ...wish, minTeeth: Math.min(14, wish.maxTeeth - 1) });
      const choice = g.choice || 1;
      const solution = list[choice - 1];
      if (!solution) throw new Error(`choice 1 ile ${list.length} arasında olmalı`);
      const taken = [...doc.nodes];
      const keep = d => {
        taken.push(d);
        return d;
      };
      const sizes = {};
      for (const key of ['height', 'bore']) if (g[key] !== undefined) sizes[key] = g[key];
      const x = host.freeX();
      const first = solution.stages[0];
      const reach = first.m * ((solution.kind === 'worm' ? first.z2 : first.z1) / 2 + 2);
      const origin = [
        x === null ? (solution.kind === 'worm' ? 0 : -Math.round(solution.distance / 2)) : Math.round(x + reach + 10),
        0,
        0,
      ];
      const built = buildTrain(
        solution,
        { ...sizes, distance: wish.distance, origin, centreBed: x === null },
        {
          make: (type, p, name) => keep(host.makeNode(taken, type, p, name)),
          makeGroup: (children, name) => keep(host.makeGroup(taken, children, name)),
        },
        host.vars(),
      );
      doc.nodes.push(...built.nodes);
      doc.assembly = { ...doc.assembly, ...built.bed };
      return {
        ids: built.nodes.map(d => d.id),
        gears: {
          built: describeTrain(solution),
          ratio: short(solution.ratio),
          error_percent: short(solution.error),
          distance: short(solution.distance),
          motor: built.nodes.find(d => d.id === built.motor).name,
          choices: list.map(
            (s, i) =>
              `${i + 1}: ${describeTrain(s)}, oran ${short(s.ratio)}, sapma %${short(s.error)}, eksen aralığı ${short(s.distance)} mm`,
          ),
        },
        warning: [LIFTED],
      };
    });

  /** Reads only */
  function gearCheck(first, second) {
    const report = ops.judge(gearOf(first).node, gearOf(second).node, host.vars());
    if (!report) throw new Error('Bu iki parça karşılaştırılamıyor');
    return describePair(report);
  }

  /** Names of the gears that do not mesh any more after a size was changed */
  function misfits(before, id) {
    try {
      const doc = host.doc();
      return ops
        .brokenLinks(before, doc.nodes, id, host.vars())
        .map(l => doc.nodes.find(d => d.id === (l.a === id ? l.b : l.a))?.name)
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  return { commands: { gear_mate, gear_fit, gear_train }, gearCheck, misfits };
}

/** How a person does the same step in the program */
export const GEAR_HELP = {
  gear_mate: { helper: 'gear', caption: 'Dişliye tıkla, **Dişli** (G) aracında eşini ve oranını seç, **Ekle**.' },
  gear_fit: { helper: 'gear', caption: '**Dişli** (G) aracını aç, iki dişliye tıkla, **Yerine oturt**.' },
  gear_train: {
    helper: 'gear',
    caption: '**Dişli** (G) › **Dişli dizisi**: oranı yaz, listeden bir çözüm seç, **Kur**.',
  },
};
