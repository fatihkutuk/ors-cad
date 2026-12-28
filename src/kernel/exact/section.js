// A 2D section in two forms: the polygon the screen uses (`flat`) and, when asked, a face with true arcs.

const RADIANS = Math.PI / 180;
const CORNERS_OF_CIRCLE = 12; // a circle with fewer corners is meant to be a polygon (hexagon)

/** track: keeps every polygon object until the export ends. */
export function createSection({ CrossSection, brep, track }) {
  const { occt } = brep;

  class Section {
    /**
     * make: builds the exact face, or nothing when the polygon says it all.
     * circles: [[x, y, radius]] whose hull is also the hull of this section; it has exact arcs.
     */
    constructor(content, make = null, circles = null) {
      this.flat = track(content instanceof CrossSection ? content : new CrossSection(content));
      this.make = make;
      this.cornered = false; // short lines in the outline are meant to stay lines
      this.circles = circles ?? (content instanceof CrossSection ? null : content.flat().map(([x, y]) => [x, y, 0]));
    }

    /** True when the polygon only comes near the real shape, so the exact face has to be built step by step. */
    get curved() {
      return Boolean(this.make);
    }

    get islands() {
      return this.flat.decompose().map(island => track(island).toPolygons());
    }

    get face() {
      this.built ??= this.make ? this.make() : brep.faceOf(this.islands);
      return this.built;
    }

    static of(value) {
      if (value instanceof Section) return value;
      return new Section(typeof value[0]?.[0] === 'number' ? [value] : value);
    }

    static circle(radius, segments = 64) {
      const flat = CrossSection.circle(radius, segments);
      if (segments < CORNERS_OF_CIRCLE)
        return new Section(
          flat,
          null,
          track(flat)
            .toPolygons()
            .flat()
            .map(([x, y]) => [x, y, 0]),
        );
      return new Section(flat, () => brep.circle(0, 0, radius), [[0, 0, radius]]);
    }

    /** The same outline, every corner of it wanted: a polygon with 40 sides is not a circle. */
    static cornered(section) {
      const sharp = new Section(
        section.flat,
        () => brep.faceOf(section.islands, true),
        section.flat
          .toPolygons()
          .flat()
          .map(([x, y]) => [x, y, 0]),
      );
      sharp.cornered = true;
      return sharp;
    }

    static square(size, center) {
      const flat = CrossSection.square(size, center);
      return new Section(
        flat,
        null,
        track(flat)
          .toPolygons()
          .flat()
          .map(([x, y]) => [x, y, 0]),
      );
    }

    static combine(sections, name) {
      const list = sections.map(Section.of);
      const flat = CrossSection[name](list.map(section => section.flat));
      if (!list.some(section => section.curved)) return new Section(flat, null);
      const [first, ...others] = list;
      const joined = new Section(flat, () => {
        const filled = others.filter(section => !section.flat.isEmpty());
        if (first.flat.isEmpty() || !filled.length) return first.face;
        if (name === 'union') return occt.unifySameDomain(occt.fuseAll([first.face, ...filled.map(item => item.face)]));
        if (name === 'difference')
          return occt.cutAll(
            first.face,
            filled.map(item => item.face),
          );
        return filled.reduce((face, item) => occt.common(face, item.face), first.face);
      });
      joined.cornered = list.length === 1 && first.cornered;
      return joined;
    }

    static union(first, second) {
      return Section.combine(Array.isArray(first) ? first : [first, second], 'union');
    }

    static hull(sections) {
      const list = (typeof sections[0]?.[0] === 'number' ? [sections] : sections).map(Section.of);
      const flat = CrossSection.hull(list.map(section => section.flat));
      const circles = list.every(section => section.circles) ? list.flatMap(section => section.circles) : null;
      if (!circles) return new Section(flat, null);
      return new Section(
        flat,
        circles.some(([, , radius]) => radius) ? () => hullFace(circles) : null,
        circles.length ? circles : null,
      );
    }

    /** move(x, y) gives the new place of a point. change: the same movement for the exact face. */
    placed(flat, change, move) {
      const { circles } = this;
      const moved = new Section(
        flat,
        this.curved ? () => change(this.face) : null,
        circles ? circles.map(([x, y, radius]) => [...move(x, y), radius]) : null,
      );
      moved.cornered = this.cornered;
      return moved;
    }

    translate(x, y = 0) {
      const [dx, dy] = Array.isArray(x) ? x : [x, y];
      return this.placed(
        this.flat.translate([dx, dy]),
        face => brep.move(face, [dx, dy]),
        (px, py) => [px + dx, py + dy],
      );
    }

    rotate(degrees) {
      const [cosine, sine] = [Math.cos(degrees * RADIANS), Math.sin(degrees * RADIANS)];
      return this.placed(
        this.flat.rotate(degrees),
        face => brep.turn(face, [0, 0, degrees]),
        (x, y) => [x * cosine - y * sine, x * sine + y * cosine],
      );
    }

    mirror(normal) {
      const [nx, ny] = normal;
      const length = nx * nx + ny * ny;
      return this.placed(
        this.flat.mirror(normal),
        face => occt.mirror(face, brep.ORIGIN, { x: nx, y: ny, z: 0 }),
        (x, y) => {
          const far = (2 * (x * nx + y * ny)) / length;
          return [x - far * nx, y - far * ny];
        },
      );
    }

    scale(factor) {
      const [x, y] = Array.isArray(factor) ? factor : [factor, factor];
      const flat = this.flat.scale([x, y]);
      if (x !== y) return new Section(flat, null, []);
      return new Section(
        flat,
        this.curved ? () => occt.scale(this.face, brep.ORIGIN, x) : null,
        this.circles?.map(circle => circle.map(value => value * x)) ?? null,
      );
    }

    add(other) {
      return Section.combine([this, other], 'union');
    }
    subtract(other) {
      return Section.combine([this, other], 'difference');
    }
    intersect(other) {
      return Section.combine([this, other], 'intersection');
    }

    offset(delta, join = 'Round', ...rest) {
      const flat = this.flat.offset(delta, join, ...rest);
      // The offset of a convex shape made of circles is the hull of larger or smaller circles
      if (join === 'Round' && this.convex && this.circles.every(([, , radius]) => radius + delta > 1e-6)) {
        const circles = this.circles.map(([x, y, radius]) => [x, y, radius + delta]);
        return new Section(flat, () => hullFace(circles), circles);
      }
      return new Section(flat, null, []);
    }

    get convex() {
      if (!this.circles?.length) return false;
      const hull = track(this.flat.hull());
      return hull.area() - this.flat.area() < 1e-6 * hull.area();
    }

    warp(change) {
      return new Section(this.flat.warp(change), null, []);
    }
    simplify(tolerance) {
      return new Section(this.flat.simplify(tolerance), this.make, this.circles);
    }
    decompose() {
      const pieces = this.flat.decompose();
      if (pieces.length === 1) return [new Section(pieces[0], this.make, this.circles)];
      return pieces.map(piece => {
        const { min, max } = piece.bounds();
        return new Section(
          piece,
          this.curved
            ? () =>
                occt.common(
                  this.face,
                  brep.faceOf([
                    [
                      [
                        [min[0] - 1e-3, min[1] - 1e-3],
                        [max[0] + 1e-3, min[1] - 1e-3],
                        [max[0] + 1e-3, max[1] + 1e-3],
                        [min[0] - 1e-3, max[1] + 1e-3],
                      ],
                    ],
                  ]),
                )
            : null,
          [],
        );
      });
    }

    toPolygons() {
      return this.flat.toPolygons();
    }
    area() {
      return this.flat.area();
    }
    bounds() {
      return this.flat.bounds();
    }
    isEmpty() {
      return this.flat.isEmpty();
    }
    numVert() {
      return this.flat.numVert();
    }
    numContour() {
      return this.flat.numContour();
    }
    delete() {} // the export frees everything at once
  }

  /** The hull of circles is made of arcs and the tangent lines between them. */
  function hullFace(circles) {
    const samples = circles
      .flatMap(([x, y, radius], index) =>
        radius
          ? Array.from({ length: 180 }, (_, step) => [
              x + radius * Math.cos(step * 2 * RADIANS),
              y + radius * Math.sin(step * 2 * RADIANS),
              index,
            ])
          : [[x, y, index]],
      )
      .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const half = points => {
      const chain = [];
      for (const point of points) {
        while (chain.length > 1) {
          const [a, b] = chain.slice(-2);
          if ((b[0] - a[0]) * (point[1] - a[1]) - (b[1] - a[1]) * (point[0] - a[0]) > 1e-9) break;
          chain.pop();
        }
        chain.push(point);
      }
      return chain.slice(0, -1);
    };
    const around = [...half(samples), ...half([...samples].reverse())].map(point => point[2]);
    const order = around.filter((index, place) => index !== around[(place + around.length - 1) % around.length]);
    if (order.length < 2) return brep.circle(...circles[around[0]]);
    const tangents = order.map((index, place) => {
      const [ax, ay, ar] = circles[index];
      const [bx, by, br] = circles[order[(place + 1) % order.length]];
      const distance = Math.hypot(bx - ax, by - ay);
      const angle = Math.atan2(by - ay, bx - ax) - Math.acos(Math.max(-1, Math.min(1, (ar - br) / distance)));
      const at = (x, y, radius) => [x + radius * Math.cos(angle), y + radius * Math.sin(angle)];
      return { angle, from: at(ax, ay, ar), to: at(bx, by, br) };
    });
    const edges = [];
    order.forEach((index, place) => {
      const arriving = tangents[(place + order.length - 1) % order.length];
      const leaving = tangents[place];
      const [x, y, radius] = circles[index];
      let sweep = (leaving.angle - arriving.angle) % (2 * Math.PI);
      if (sweep <= 1e-9) sweep += 2 * Math.PI;
      if (radius > 1e-6 && sweep > 1e-5 && sweep < 2 * Math.PI - 1e-5) {
        const middle = arriving.angle + sweep / 2;
        edges.push({
          type: 'arc',
          from: arriving.to,
          middle: [x + radius * Math.cos(middle), y + radius * Math.sin(middle)],
          to: leaving.from,
        });
      }
      if (Math.hypot(leaving.from[0] - leaving.to[0], leaving.from[1] - leaving.to[1]) > 1e-6)
        edges.push({ type: 'line', from: leaving.from, to: leaving.to });
    });
    return brep.faceFromEdges(edges);
  }

  return Section;
}
