// A solid in two forms: the mesh the screen uses (`flat`) and, when asked, an OCCT solid with true surfaces.
// Both follow the same recipe, so one can be checked against the other.

import { BooleanOp } from 'occt-wasm';
import { planarFaces } from './facets.js';
import { layersOf, sagOf, smoothBar } from './layers.js';

const FACET_LIMIT = 700; // flat faces in the pieces of a solid; above it booleans take minutes, so the whole becomes flat

const ROUND = Math.cos((24 * Math.PI) / 180);

/**
 * track: keeps every mesh object until the export ends.
 * check(shape, flat, slack): empty when both are the same shape; asked after every boolean when given.
 */
export function createSolid({ Manifold, Mesh, Section, brep, track, check = null }) {
  const { occt } = brep;
  const list = value => (Array.isArray(value) ? value : [value]);

  class Solid {
    /**
     * make: builds the exact solid. facets: flat faces that came from meshes, a measure of how slow booleans get.
     * sources: the solids it is made from.
     */
    constructor(content, make = null, facets = 0, sources = []) {
      this.flat = track(content instanceof Manifold ? content : new Manifold(content));
      this.facets = make ? facets : facets || this.flat.numTri();
      this.make = this.facets > FACET_LIMIT ? null : make;
      this.sources = this.make ? sources : [];
      this.rounded = !this.make && hasRoundFacets(this.flat);
      this.slack = 0; // how much coarser than usual the mesh is drawn, in mm
    }

    /** True when small flat faces stand for a curved surface somewhere in it. Final only after `shape` was built. */
    get approximate() {
      return this.rounded || this.sources.some(source => source.approximate);
    }

    /** Why a step could not be built with true surfaces, if any. */
    get trouble() {
      return this.reason ?? this.sources.map(source => source.trouble).find(Boolean);
    }

    withSlack(slack) {
      this.slack = slack;
      return this;
    }

    get shape() {
      if (this.built !== undefined) return this.built;
      try {
        this.built = this.make?.();
      } catch (error) {
        this.reason = String(error?.message ?? error);
        this.make = null;
      }
      if (!this.make) {
        // Flat faces for one piece are fine; thousands of them would make every later step crawl
        if (this.flat.numTri() > 3 * FACET_LIMIT) throw new Error(this.reason ?? 'too many flat faces');
        this.sources = [];
        this.rounded = hasRoundFacets(this.flat);
        this.built = brep.solidOf(meshOf(this.flat));
      }
      return this.built;
    }

    static extrude(content, height, divisions = 0, twist = 0, scaleTop = [1, 1], center = false) {
      const section = Section.of(content);
      const scale = list(scaleTop);
      const [sx, sy = sx] = scale;
      const flat = Manifold.extrude(section.flat, height, divisions, twist, [sx, sy], center);
      const down = center ? -height / 2 : 0;
      const upright = !twist && sx === 1 && sy === 1;
      if (divisions > 1 || twist) {
        const islands = section.islands;
        if (islands.length === 1 && sx > 0 && sy > 0) {
          const layers = layersOf(islands[0], height, divisions, twist, [sx, sy], down);
          const straight = () => brep.move(occt.extrude(section.face, 0, 0, height), [0, 0, down]);
          const bar = new Solid(flat, upright ? straight : smoothBar(brep, islands[0], layers, section.cornered));
          bar.layers = { polygons: islands[0], layers, cornered: section.cornered };
          return bar.withSlack(sagOf(layers));
        }
      }
      if (twist || sx !== sy || sx <= 0) return new Solid(flat);
      if (sx === 1) return new Solid(flat, () => brep.move(occt.extrude(section.face, 0, 0, height), [0, 0, down]));
      const single = section.circles?.length === 1 ? section.circles[0] : null;
      if (!single?.[2] || !section.curved) return new Solid(flat);
      const [x, y, radius] = single;
      if (x || y) return new Solid(flat);
      return new Solid(flat, () => brep.move(occt.makeCone(radius, radius * sx, height), [0, 0, down]));
    }

    static revolve(content, segments = 0, degrees = 360) {
      const section = onAxis(Section.of(content));
      const flat = Manifold.revolve(section.flat, segments, degrees);
      if (segments > 2 && segments < 12) return new Solid(flat, () => brep.solidOf(meshOf(flat))); // meant to have corners
      return new Solid(flat, () => {
        const { min, max } = section.bounds();
        // Only the part right of the axis turns
        const right =
          min[0] < -1e-9
            ? section.intersect(
                Section.of([
                  [0, min[1] - 1],
                  [max[0] + 1, min[1] - 1],
                  [max[0] + 1, max[1] + 1],
                  [0, max[1] + 1],
                ]),
              )
            : section;
        return occt.revolve(
          brep.turn(right.face, [90, 0, 0]),
          { point: brep.ORIGIN, direction: brep.AXES[2] },
          (Math.min(360, degrees) * Math.PI) / 180,
        );
      });
    }

    static cylinder(height, low, high = low, segments = 64, center = false) {
      const top = high < 0 ? low : high;
      const flat = Manifold.cylinder(height, low, top, segments, center);
      const down = center ? -height / 2 : 0;
      if (segments < 12) {
        if (Math.abs(low - top) > 1e-9) return new Solid(flat, () => brep.solidOf(meshOf(track(flat))));
        return new Solid(flat, () =>
          brep.move(occt.extrude(Section.circle(low, segments).face, 0, 0, height), [0, 0, down]),
        );
      }
      return new Solid(flat, () =>
        brep.move(Math.abs(low - top) < 1e-9 ? occt.makeCylinder(low, height) : occt.makeCone(low, top, height), [
          0,
          0,
          down,
        ]),
      );
    }

    /** The same solid, every flat face of it wanted: a prism with 40 sides is not a cylinder. */
    static cornered(solid) {
      return new Solid(solid.flat, () => brep.solidOf(meshOf(solid.flat)));
    }

    static sphere(radius, segments = 64) {
      const ball = new Solid(Manifold.sphere(radius, segments), () => occt.makeSphere(radius));
      ball.ball = [0, 0, 0, radius];
      return ball;
    }

    /** A rod with a triangular thread, as threadRod in parts/primitives.js draws it with short lines. */
    static thread(flat, { radius, depth, step, length, crest, root }) {
      return new Solid(flat, () => {
        const groove = occt.threadGroove(brep.ORIGIN, brep.AXES[2], {
          pitch: step,
          length,
          coverRadius: radius,
          rootRadius: radius - depth,
          coverHalfWidth: (step - crest) / 2,
          rootHalfWidth: root / 2,
          tolerance: 1e-4,
        });
        return occt.cut(occt.makeCylinder(radius, length), groove);
      }).withSlack(0.03 * radius);
    }

    static cube(size, center = false) {
      const [x, y, z] = Array.isArray(size) ? size : [size, size, size];
      return new Solid(Manifold.cube([x, y, z], center), () =>
        brep.move(occt.makeBox(x, y, z), center ? [-x / 2, -y / 2, -z / 2] : [0, 0, 0]),
      );
    }

    static combine(solids, name) {
      const filled = solids.filter((solid, index) => !index || name === 'intersection' || !solid.isEmpty());
      const flat = Manifold[name](solids.map(solid => solid.flat));
      const facets = filled.reduce((sum, solid) => sum + solid.facets, 0);
      const slack = Math.max(0, ...filled.map(solid => solid.slack));
      const build = () => {
        const [first, ...others] = filled.map(solid => solid.shape);
        if (!others.length) return first;
        if (name === 'union' && filled[0].isEmpty()) return occt.fuseAll(others);
        return joined(name, first, others, flat, slack);
      };
      return new Solid(flat, build, facets, filled).withSlack(slack);
    }

    static union(first, second) {
      return Solid.combine(Array.isArray(first) ? first : [first, second], 'union');
    }
    static difference(first, second) {
      return Solid.combine(Array.isArray(first) ? first : [first, second], 'difference');
    }
    static intersection(first, second) {
      return Solid.combine(Array.isArray(first) ? first : [first, second], 'intersection');
    }
    static hull(items) {
      const flat = Manifold.hull(items.map(item => (item instanceof Solid ? item.flat : item)));
      const balls = items.map(item => item.ball).filter(Boolean);
      return new Solid(flat, items.length === 2 && balls.length === 2 ? () => capsule(...balls) : null);
    }

    placed(flat, change) {
      return new Solid(flat, this.make ? () => change(this.shape) : null, this.facets, [this]).withSlack(this.slack);
    }
    translate(x, y = 0, z = 0) {
      const by = Array.isArray(x) ? x : [x, y, z];
      const moved = this.placed(this.flat.translate(by), shape => brep.move(shape, by));
      if (this.ball) moved.ball = this.ball.map((value, axis) => value + (by[axis] ?? 0));
      return moved;
    }
    rotate(x, y = 0, z = 0) {
      const by = Array.isArray(x) ? x : [x, y, z];
      return this.placed(this.flat.rotate(by), shape => brep.turn(shape, by));
    }
    mirror(normal) {
      const [x, y, z] = normal;
      return this.placed(this.flat.mirror(normal), shape => occt.mirror(shape, brep.ORIGIN, { x, y, z }));
    }
    scale(factor) {
      const by = Array.isArray(factor) ? factor : [factor, factor, factor];
      const flat = this.flat.scale(by);
      if (by[0] === by[1] && by[1] === by[2]) return this.placed(flat, shape => occt.scale(shape, brep.ORIGIN, by[0]));
      return this.placed(flat, shape => occt.generalTransform(shape, [by[0], 0, 0, 0, 0, by[1], 0, 0, 0, 0, by[2], 0]));
    }
    /** matrix: 16 numbers, column by column */
    transform(matrix) {
      const rows = [0, 1, 2].flatMap(row => [0, 4, 8, 12].map(column => matrix[column + row]));
      const columns = [0, 4, 8].map(start => matrix.slice(start, start + 3));
      const rigid = columns.every((a, first) =>
        columns.every((b, second) => {
          const product = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
          return Math.abs(product - (first === second ? 1 : 0)) < 1e-6;
        }),
      );
      return this.placed(this.flat.transform(matrix), shape =>
        rigid ? occt.transform(shape, rows) : occt.generalTransform(shape, rows),
      );
    }

    add(other) {
      return Solid.combine([this, other], 'union');
    }
    subtract(other) {
      return Solid.combine([this, other], 'difference');
    }
    intersect(other) {
      return Solid.combine([this, other], 'intersection');
    }

    /** Keeps the side the normal points to */
    trimByPlane(normal, offset = 0) {
      const flat = this.flat.trimByPlane(normal, offset);
      if (this.isEmpty()) return new Solid(flat);
      return new Solid(
        flat,
        () => {
          const length = Math.hypot(...normal);
          const unit = normal.map(value => value / length);
          const { min, max } = this.boundingBox();
          const middle = [0, 1, 2].map(axis => (min[axis] + max[axis]) / 2);
          const reach = Math.hypot(...[0, 1, 2].map(axis => max[axis] - min[axis])) + 1;
          const far = offset / length - unit.reduce((sum, value, axis) => sum + value * middle[axis], 0);
          if (far > reach || far < -reach) return this.shape;
          const center = middle.map((value, axis) => value + unit[axis] * far);
          let block = brep.move(occt.makeBox(2 * reach, 2 * reach, 2 * reach), [-reach, -reach, 0]);
          const angle = Math.acos(Math.max(-1, Math.min(1, unit[2])));
          if (angle > 1e-12) {
            const flatLength = Math.hypot(unit[0], unit[1]);
            const direction =
              flatLength > 1e-12 ? { x: -unit[1] / flatLength, y: unit[0] / flatLength, z: 0 } : brep.AXES[0];
            block = occt.rotate(block, { point: brep.ORIGIN, direction }, angle);
          }
          return occt.common(this.shape, brep.move(block, center));
        },
        this.facets,
        [this],
      );
    }

    warp(change) {
      const flat = this.flat.warp(change);
      if (!this.layers) return new Solid(flat);
      const layers = this.layers.layers.map(contours =>
        contours.map(points =>
          points.map(place => {
            const moved = [...place];
            change(moved);
            return moved;
          }),
        ),
      );
      return new Solid(flat, smoothBar(brep, this.layers.polygons, layers, this.layers.cornered)).withSlack(
        sagOf(layers),
      );
    }
    minkowskiSum(other) {
      return new Solid(this.flat.minkowskiSum(other.flat));
    }
    minkowskiDifference(other) {
      return new Solid(this.flat.minkowskiDifference(other.flat));
    }
    hull() {
      return new Solid(this.flat.hull());
    }
    slice(height) {
      return new Section(this.flat.slice(height), null, []);
    }
    project() {
      return new Section(this.flat.project(), null, []);
    }
    decompose() {
      const pieces = this.flat.decompose();
      return pieces.length === 1
        ? [new Solid(pieces[0], this.make && (() => this.shape), this.facets, [this])]
        : pieces.map(piece => new Solid(piece));
    }

    volume() {
      return this.flat.volume();
    }
    surfaceArea() {
      return this.flat.surfaceArea();
    }
    boundingBox() {
      return this.flat.boundingBox();
    }
    genus() {
      return this.flat.genus();
    }
    isEmpty() {
      return this.flat.isEmpty();
    }
    status() {
      return this.flat.status();
    }
    numTri() {
      return this.flat.numTri();
    }
    getMesh() {
      return this.flat.getMesh();
    }
    windingNumber(points) {
      return this.flat.windingNumber(points);
    }
    delete() {} // the export frees everything at once
  }

  /** The hull of two balls: a slot section turned around the line through their centres. */
  function capsule([ax, ay, az, first], [bx, by, bz, second]) {
    const way = [bx - ax, by - ay, bz - az];
    const length = Math.hypot(...way);
    if (length <= Math.abs(first - second) + 1e-9) {
      const [x, y, z, radius] = first > second ? [ax, ay, az, first] : [bx, by, bz, second];
      return brep.move(occt.makeSphere(radius), [x, y, z]);
    }
    const lean = Math.asin((first - second) / length);
    const at = (height, radius, angle) => [radius * Math.cos(angle), height + radius * Math.sin(angle)];
    const [low, high] = [at(0, first, lean), at(length, second, lean)];
    const face = brep.faceFromEdges([
      { type: 'arc', from: [0, -first], middle: at(0, first, (lean - Math.PI / 2) / 2), to: low },
      { type: 'line', from: low, to: high },
      { type: 'arc', from: high, middle: at(length, second, (lean + Math.PI / 2) / 2), to: [0, length + second] },
      { type: 'line', from: [0, length + second], to: [0, -first] },
    ]);
    const upright = occt.revolve(
      brep.turn(face, [90, 0, 0]),
      { point: brep.ORIGIN, direction: brep.AXES[2] },
      2 * Math.PI,
    );
    const tilt = (Math.acos(Math.max(-1, Math.min(1, way[2] / length))) * 180) / Math.PI;
    return brep.move(brep.turn(upright, [0, tilt, (Math.atan2(way[1], way[0]) * 180) / Math.PI]), [ax, ay, az]);
  }

  /** Points a hair beside the axis would leave a hole along it. */
  function onAxis(section) {
    if (section.curved || section.bounds().min[0] < -1e-9) return section;
    const outlines = section.toPolygons();
    if (!outlines.flat().some(([x]) => x && x < 1e-6)) return section;
    return Section.of(outlines.map(outline => outline.map(([x, y]) => [x < 1e-6 ? 0 : x, y])));
  }

  /**
   * One boolean, tried in several ways. Surfaces that only just touch can make OCCT lose a piece without a word,
   * so the volume is compared with the mesh before a result is accepted.
   */
  function joined(name, first, others, flat, slack) {
    const operation = { union: BooleanOp.Fuse, difference: BooleanOp.Cut, intersection: BooleanOp.Common }[name];
    const oneByOne = { union: 'fuse', difference: 'cut', intersection: 'common' }[name];
    const ways = [
      () => {
        if (name === 'union') return occt.fuseAll([first, ...others]);
        if (name === 'difference') return occt.cutAll(first, others);
        return others.reduce((shape, other) => occt.common(shape, other), first);
      },
      () => fuzzy(operation, first, others, 2e-3),
      () => fuzzy(operation, first, others, 2e-2),
      () => others.reduce((shape, other) => occt[oneByOne](shape, other), first),
      () => others.reduce((shape, other) => fuzzy(operation, shape, [other], 2e-2), first),
    ];
    const allowed = flat.surfaceArea() * (0.03 + slack / 2) + 1e-3;
    let reason = 'boolean failed';
    for (const way of ways) {
      try {
        const shape = way();
        const missing = Math.abs(occt.getVolume(shape) - flat.volume());
        reason = missing > allowed ? `off by ${missing.toFixed(2)} mm3` : (check?.(shape, flat, slack) ?? '');
        if (!reason && occt.isValid(shape)) return shape;
        reason = `${name}: ${reason || 'invalid'}`;
      } catch (error) {
        reason = `${name}: ${error?.message ?? error}`;
      }
    }
    throw new Error(reason);
  }

  const fuzzy = (operation, first, others, fuzzyValue) =>
    occt.booleanOp(operation, [first], others, { fuzzyValue }).result;

  /** Neighbouring faces that meet at a very small angle stand for a curve; a box or a pyramid has none. */
  function hasRoundFacets(flat) {
    if (flat.numTri() > 3 * FACET_LIMIT) return true;
    const mesh = meshOf(flat);
    const faces = planarFaces(mesh);
    const across = new Map();
    const key = (a, b) => [a, b].map(point => point.map(value => value.toFixed(4)).join()).join('/');
    for (const { normal, loops } of faces)
      for (const loop of loops)
        loop.forEach((point, index) => across.set(key(point, loop[(index + 1) % loop.length]), normal));
    let round = 0;
    for (const { normal, loops } of faces)
      for (const loop of loops)
        loop.forEach((point, index) => {
          const other = across.get(key(loop[(index + 1) % loop.length], point));
          const cosine = other ? normal[0] * other[0] + normal[1] * other[1] + normal[2] * other[2] : 0;
          if (cosine > ROUND && cosine < 0.99999) round += 1;
        });
    return round > 5;
  }

  function meshOf(flat) {
    const { numProp, numVert, vertProperties, triVerts, mergeFromVert, mergeToVert } = flat.getMesh();
    const positions = new Float32Array(numVert * 3);
    for (let vertex = 0; vertex < numVert; vertex += 1)
      positions.set(vertProperties.subarray(vertex * numProp, vertex * numProp + 3), vertex * 3);
    const same = Uint32Array.from({ length: numVert }, (_, vertex) => vertex);
    mergeFromVert?.forEach((vertex, index) => {
      same[vertex] = mergeToVert[index];
    });
    return { positions, indices: triVerts.map(vertex => same[vertex]) };
  }

  return { Solid, meshOf, fromMesh: mesh => new Solid(new Manifold(new Mesh(mesh))) };
}
