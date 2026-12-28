// Runs one scene in the physics engine. No DOM. The only file that talks to the engine.
//
// Outside: millimetres, kilograms, seconds, newtons, m/s for speed, radians.
// Inside: one unit is 10 mm. In metres a 0.1 mm gap is 0.0001 and gets lost in the rounding of the engine:
// a 10 mm shaft then does not fall through a 10.2 mm hole (measured, docs/physics.md).

import { createImpacts } from './impacts.js';
import { createEnergyKeeper, jointedGroups } from './joint-energy.js';
import { feetOf, reachOf, timeToFloor } from './landing.js';
import { principalAxes } from './mass.js';
import { dot, inverse, rotate, subtract, turnBetween } from './vector.js';

const UNIT = 0.1; // engine units in a millimetre
const PER_METRE = 1000 * UNIT;
const TORQUE = PER_METRE ** 2; // N m to kg unit² / s²
export const STEP = 1 / 480; // seconds, chosen by measurement: docs/physics.md
const ITERATIONS = 8;
const STIFFNESS = 240; // Hz: how hard contacts push back. Softer lets a pile sink, harder shakes it
// Who touches whom: the group of a shape in the upper half, the groups it touches in the lower half.
// A part cut into many pieces meets other parts with its pieces and the floor with its feet.
const MOVING = 0x0001ffff;
const STILL = 0x0002fffd; // everything but each other
const FLOOR = 0x00040009;
const FEET = 0x00080004;
const PIECES = 0x00100013;
// The engine never lets anything go faster than four of its length units in a hundredth of a second, and pushes parts that start
// inside each other apart at a speed that grows with it: a unit of 100 mm allows 40 m/s and a gentle push.
const SIZE = 10;
export const FASTEST = 40; // m/s
const SLACK = 0.01; // mm: overlap the engine leaves alone
const PREDICTION = 0.02; // mm: looking further ahead closes narrow gaps
const MOST_LANDINGS = 200; // in one step
const KNOCK = 1e-5; // seconds
const VALUES = 13; // numbers for each body in a frame: place 3, turn 4, speed 3, spin 3

const vector = ([x, y, z], scale = 1) => ({ x: x * scale, y: y * scale, z: z * scale });
const list = ({ x, y, z }, scale = 1) => [x * scale, y * scale, z * scale];
const turn = ([x, y, z, w]) => ({ x, y, z, w });
const NO_TURN = { x: 0, y: 0, z: 0, w: 1 };

/** Gravity in the frame of the table. Tilting the table is the same as leaning gravity the other way. */
export function gravityOn({ gravity, tilt = 0, direction = 0 }) {
  const [slope, side] = [tilt, direction].map(degrees => (degrees * Math.PI) / 180);
  return [
    gravity * Math.sin(slope) * Math.cos(side),
    gravity * Math.sin(slope) * Math.sin(side),
    -gravity * Math.cos(slope),
  ];
}

/**
 * scene: {
 *   gravity (m/s²), tilt and direction (degrees), step (seconds),
 *   floor: null or { height, friction, bounce },
 *   bodies: [{ id, fixed, shape, mass, centre, place, inertia, friction, bounce, turn, speed: m/s, spin: rad/s }], see mass.js and collision-shape.js,
 *   joints: [{ id, type, first, second, point, ... }], see joints.js. second: null means the world,
 *   ignored: [[id, id]]: pairs that pass through each other,
 * }
 * A body moves around its centre of mass. shape, inertia and centre are given as drawn;
 * place (of the centre) and turn, if given, say where and how it starts instead.
 */
export function createSimulation(engine, scene) {
  const step = scene.step ?? STEP;
  const world = new engine.World({ x: 0, y: 0, z: 0 });
  const settings = world.integrationParameters;
  world.timestep = step;
  world.lengthUnit = SIZE;
  world.numSolverIterations = scene.iterations ?? ITERATIONS;
  settings.normalizedPredictionDistance = (PREDICTION * UNIT) / SIZE;
  settings.normalizedAllowedLinearError = (SLACK * UNIT) / SIZE;
  // More than one lets parts overshoot by up to a sixth of a millisecond when many land in the same step
  settings.maxCcdSubsteps = 1;
  settings.contact_natural_frequency = STIFFNESS;
  scene.tune?.(world, settings);

  const bodies = scene.bodies.map(body => addBody(engine, world, body));
  const byId = new Map(bodies.map(body => [body.id, body]));
  const ground = world.createRigidBody(stillBody(engine));
  // Joints to the world hang on a body of their own: a joint turns contact off between its two bodies
  const anchor = world.createRigidBody(stillBody(engine));
  if (scene.floor) {
    const { height, friction } = scene.floor;
    world.createCollider(
      // Everything below a plane. A wide block instead gives small pieces wrong directions, and they jump
      new engine.ColliderDesc(new engine.HalfSpace({ x: 0, y: 0, z: 1 }))
        .setTranslation(0, 0, height * UNIT)
        .setDensity(0)
        .setCollisionGroups(FLOOR)
        .setFriction(friction)
        .setRestitution(0),
      ground,
    );
  }
  const joints = (scene.joints ?? []).map(joint => addJoint(engine, world, byId, anchor, joint)).filter(Boolean);
  const hooks = ignoringHooks(engine, byId, scene.ignored ?? []);
  const events = hooks && new engine.EventQueue(true); // the engine asks the hooks only when it has a queue

  function gapOf(id) {
    const joint = joints.find(item => item.id === id);
    const [first, second] = [joint.handle.body1(), joint.handle.body2()].map((rigid, index) => {
      const { x, y, z, w } = rigid.rotation();
      const anchor = list(index ? joint.handle.anchor2() : joint.handle.anchor1());
      return rotate([x, y, z, w], anchor).map((value, axis) => value + list(rigid.translation())[axis]);
    });
    return Math.hypot(...subtract(first, second)) / UNIT;
  }

  const keepEnergy = createEnergyKeeper(jointedGroups(scene.bodies, scene.joints ?? []), {
    measure({ id, mass, inertia }) {
      const { rigid } = byId.get(id);
      const [place, speed] = [rigid.translation(), rigid.linvel()];
      const { x, y, z, w } = rigid.rotation();
      const spin = rotate(inverse([x, y, z, w]), list(rigid.angvel()));
      const turning = spin.reduce((sum, value, row) => sum + value * dot(inertia[row], spin), 0) * UNIT * UNIT;
      return {
        moving: (mass * (speed.x ** 2 + speed.y ** 2 + speed.z ** 2) + turning) / 2,
        height: -mass * dot(list(world.gravity), list(place)),
      };
    },
    stored: ({ id, length, stiffness }) => (stiffness * 1000 * ((gapOf(id) - length) * UNIT) ** 2) / 2,
    scale({ id }, factor) {
      const { rigid } = byId.get(id);
      rigid.setLinvel(vector(list(rigid.linvel()), factor), false);
      rigid.setAngvel(vector(list(rigid.angvel()), factor), false);
    },
    touched: ({ id }) => isTouched(world, byId.get(id).rigid),
  });

  const impacts = createImpacts(world, bodies, {
    perMetre: PER_METRE,
    ground: { rigid: ground, fixed: true, bounce: scene.floor?.bounce ?? 0 },
  });

  let environment = { gravity: scene.gravity, tilt: scene.tilt ?? 0, direction: scene.direction ?? 0 };
  let count = 0;
  let grip = null; // the point a person pulls
  let disturbed = true;
  function lean() {
    world.gravity = vector(gravityOn(environment), PER_METRE);
  }
  lean();

  function pull() {
    const { body, local, target } = grip;
    const { rigid } = body;
    const centre = list(rigid.translation(), 1 / UNIT);
    const { x, y, z, w } = rigid.rotation();
    const arm = rotate([x, y, z, w], local);
    const point = centre.map((value, axis) => value + arm[axis]);
    const speed = list(rigid.velocityAtPoint(vector(point, UNIT)), 1 / UNIT);
    // A damped spring that would bring a free part to the pointer in about a tenth of a second
    const rate = 30;
    const wanted = point.map((value, axis) => rate * rate * (target[axis] - value) - 2 * rate * speed[axis]);
    const size = Math.hypot(...wanted);
    const limit = 60000; // mm/s²: about six times the weight
    const share = size > limit ? limit / size : 1;
    rigid.applyImpulseAtPoint(vector(wanted, share * body.mass * step * UNIT), vector(point, UNIT), true);
    rigid.setAngvel(vector(list(rigid.angvel(), 1 - 3 * step)), true);
  }

  /** The engine for a part of a step. */
  function run(time) {
    world.timestep = time;
    impacts.before();
    world.step(events, hooks);
    if (impacts.after(time)) disturbed = true;
    keepEnergy(disturbed || Boolean(grip));
    disturbed = false;
  }

  /** The earliest moment within `time` when a part reaches the floor, or null. */
  function nextLanding(time) {
    if (!scene.floor) return null;
    let first = null;
    for (const { rigid, fixed, feet, extent } of bodies) {
      if (fixed) continue;
      const { x, y, z, w } = rigid.rotation();
      const state = {
        feet,
        reach: extent,
        z: rigid.translation().z - scene.floor.height * UNIT,
        turn: [x, y, z, w],
        fall: rigid.linvel().z + (world.gravity.z * time) / 2,
        spin: list(rigid.angvel()),
      };
      first = timeToFloor(state, first ?? time) ?? first;
    }
    return first;
  }

  return {
    step,
    values: VALUES,
    ids: bodies.map(body => body.id),
    get time() {
      return count * step;
    },
    get tilt() {
      return environment.tilt;
    },
    advance() {
      if (grip) pull();
      let left = step;
      for (let landings = 0; landings < MOST_LANDINGS; landings += 1) {
        const next = nextLanding(left);
        if (next === null || next >= left * 0.999) break;
        run(next);
        // The knock itself takes a moment of its own: it can turn the part so fast that its next corner lands at once
        const knock = Math.min(KNOCK, left - next);
        run(knock);
        left -= next + knock;
        if (left < 1e-9) break;
      }
      if (left >= 1e-9) run(left);
      count += 1;
    },
    /** Tilts the table while running. */
    setTilt(tilt, direction = environment.direction) {
      environment = { ...environment, tilt, direction };
      lean();
      disturbed = true;
    },
    /** Writes place (mm), turn, speed (m/s) and spin (rad/s) of every body into `target` from `offset` on. */
    read(target, offset = 0) {
      bodies.forEach(({ rigid }, index) => {
        const [place, way] = [rigid.translation(), rigid.rotation()];
        const [speed, spin] = [rigid.linvel(), rigid.angvel()];
        const start = offset + index * VALUES;
        target[start] = place.x / UNIT;
        target[start + 1] = place.y / UNIT;
        target[start + 2] = place.z / UNIT;
        target[start + 3] = way.x;
        target[start + 4] = way.y;
        target[start + 5] = way.z;
        target[start + 6] = way.w;
        target[start + 7] = speed.x / PER_METRE;
        target[start + 8] = speed.y / PER_METRE;
        target[start + 9] = speed.z / PER_METRE;
        target[start + 10] = spin.x;
        target[start + 11] = spin.y;
        target[start + 12] = spin.z;
      });
      return target;
    },
    /** Holds a point of a body (mm, now) and draws it to `target`. Call with null to let go. */
    hold(id, point) {
      const body = id === null ? null : byId.get(id);
      if (!body || body.fixed) {
        grip = null;
        return false;
      }
      const { x, y, z, w } = body.rigid.rotation();
      const arm = subtract(point, list(body.rigid.translation(), 1 / UNIT));
      grip = { body, local: rotate(inverse([x, y, z, w]), arm), target: point };
      return true;
    },
    moveHold(target) {
      if (grip) grip.target = target;
    },
    /** A knock at a point (mm). impulse: N s. */
    hit(id, point, impulse) {
      const body = byId.get(id);
      if (!body || body.fixed) return false;
      body.rigid.applyImpulseAtPoint(vector(impulse, PER_METRE), vector(point, UNIT), true);
      disturbed = true;
      return true;
    },
    /** Pairs that are inside each other now: [{ first, second, depth }], depth in mm. The floor has the id null. */
    overlaps(limit = 0.05) {
      return findOverlaps(world, bodies, limit);
    },
    /** How far the two sides of a joint are apart, in mm. */
    jointGap: gapOf,
    free() {
      events?.free();
      world.free();
    },
  };
}

/**
 * A body that never moves. Not the engine's own "fixed" kind: that one is always softly supported, so a light box
 * under a heavy one sinks into the floor by its whole height, and the stiffness cannot be set.
 */
function stillBody(engine) {
  return engine.RigidBodyDesc.dynamic().lockTranslations().lockRotations().setAdditionalMass(1).setGravityScale(0);
}

function addBody(engine, world, body) {
  const { id, fixed } = body;
  const centre = body.place ?? body.centre;
  const description = fixed ? stillBody(engine) : engine.RigidBodyDesc.dynamic();
  description.setTranslation(centre[0] * UNIT, centre[1] * UNIT, centre[2] * UNIT);
  if (body.turn) description.setRotation(turn(body.turn));
  // Sleeping bodies would ignore a table that tilts slowly
  description.setCanSleep(false);
  const { moments, frame } = principalAxes(body.inertia);
  const axes = { moments: moments.map(value => value * UNIT * UNIT), frame };
  if (!fixed) {
    description
      .setCcdEnabled(true)
      .setAdditionalMassProperties(body.mass, { x: 0, y: 0, z: 0 }, vector(axes.moments), turn(frame))
      .setLinvel(...(body.speed ?? [0, 0, 0]).map(value => value * PER_METRE))
      .setAngvel(vector(body.spin ?? [0, 0, 0]));
  }
  const rigid = world.createRigidBody(description);
  for (const { collider, groups = MOVING } of describeShape(engine, body))
    world.createCollider(
      collider
        .setCollisionGroups(fixed ? STILL : groups)
        .setDensity(0) // the mass comes from the solid itself
        .setFriction(body.friction)
        .setRestitution(0), // impacts.js does the bouncing
      rigid,
    );
  rigid.recomputeMassPropertiesFromColliders(); // or a knock before the first step would find no mass
  // How far the part reaches, near enough: the radius of a ball that is as hard to turn
  const reach = Math.sqrt((2.5 * Math.max(...axes.moments)) / body.mass);
  const feet = fixed ? [] : feetOf(body, UNIT);
  return {
    id,
    fixed: Boolean(fixed),
    mass: body.mass,
    bounce: body.bounce,
    axes,
    reach,
    feet,
    extent: fixed ? 0 : reachOf(feet),
    rigid,
  };
}

/** The engine cannot build a sliver thinner than its rounding, and one of them would stop the whole part. */
function isSound(piece) {
  const raw = piece.intoRaw();
  raw?.free();
  return Boolean(raw);
}

/** shape: { kind: 'ball' | 'box' | 'cylinder' | 'convex' | 'pieces', ... } of collision-shape.js, in world millimetres. */
function describeShape(engine, { shape, centre, fixed }) {
  const place = point => subtract(point, centre).map(value => value * UNIT);
  const corners = points => {
    const moved = new Float32Array(points.length);
    for (let index = 0; index < points.length; index += 3)
      moved.set(place([points[index], points[index + 1], points[index + 2]]), index);
    return moved;
  };
  if (shape.kind === 'ball')
    return [{ collider: engine.ColliderDesc.ball(shape.radius * UNIT).setTranslation(...place(shape.centre)) }];
  if (shape.kind === 'box')
    return [
      {
        collider: engine.ColliderDesc.cuboid(...shape.half.map(value => value * UNIT))
          .setTranslation(...place(shape.centre))
          .setRotation(turn(shape.turn)),
      },
    ];
  const hulls = list => {
    if (list.length === 1) return engine.ColliderDesc.convexHull(corners(list[0]));
    const pieces = list.map(piece => new engine.ConvexPolyhedron(corners(piece))).filter(isSound);
    return engine.ColliderDesc.compound(
      pieces,
      pieces.map(() => ({ x: 0, y: 0, z: 0 })),
      pieces.map(() => NO_TURN),
      engine.CompoundFlags.FIX_INTERNAL_EDGES,
    );
  };
  const bar = ({ half, radius, centre: middle, axis, feet: slices }) => [
    // A little shorter than its feet, so the bar stands on them
    engine.ColliderDesc.cylinder((half - Math.min(0.05, half / 20)) * UNIT, radius * UNIT)
      .setTranslation(...place(middle))
      .setRotation(turn(turnBetween([0, 1, 0], axis))), // the engine stands its cylinders along y
    hulls(slices),
  ];
  if (shape.kind === 'cylinder') return bar(shape).map(collider => ({ collider }));
  const pieces = hulls(shape.pieces);
  if (fixed) return [{ collider: pieces }];
  const lower = shape.wheel ? bar(shape.wheel) : [feet(engine, corners(shape.corners))];
  return [{ collider: pieces, groups: PIECES }, ...lower.map(collider => ({ collider, groups: FEET }))];
}

/**
 * The corners of a part, three to a triangle. A flat floor touches a convex shape only at its corners, and the engine
 * looks at every corner of a triangle but at four corners at most of a piece: a round foot then rocks and creeps.
 */
function feet(engine, points) {
  const count = points.length / 3;
  const third = Math.ceil(count / 3);
  const at = index => {
    const start = (index % count) * 3;
    return { x: points[start], y: points[start + 1], z: points[start + 2] };
  };
  const triangles = Array.from(
    { length: third },
    (_, index) => new engine.Triangle(at(index), at(index + third), at(index + 2 * third)),
  );
  return engine.ColliderDesc.compound(
    triangles,
    triangles.map(() => ({ x: 0, y: 0, z: 0 })),
    triangles.map(() => NO_TURN),
  );
}

function addJoint(engine, world, byId, still, joint) {
  const first = byId.get(joint.first)?.rigid;
  const second = joint.second === null ? still : byId.get(joint.second)?.rigid;
  if (!first || !second) return null;
  const anchor = (rigid, point) => vector(subtract(point, list(rigid.translation(), 1 / UNIT)), UNIT);
  const [here, there] = [anchor(first, joint.point), anchor(second, joint.end ?? joint.point)];
  const axis = joint.axis && vector(joint.axis);
  const { JointData } = engine;
  const data = {
    hinge: () => JointData.revolute(here, there, axis),
    slider: () => JointData.prismatic(here, there, axis),
    ball: () => JointData.spherical(here, there),
    fixed: () => JointData.fixed(here, NO_TURN, there, NO_TURN),
    // stiffness: N/mm, damping: N s/m
    spring: () => JointData.spring(joint.length * UNIT, joint.stiffness * 1000, joint.damping, here, there),
  }[joint.type]();
  // The engine measures the second body against the first; the first part should turn, so the ends are swapped
  const handle = world.createImpulseJoint(data, first, second, true);
  handle.setContactsEnabled(Boolean(joint.contacts));
  const scale = joint.type === 'slider' ? UNIT : 1;
  if (joint.limits) handle.setLimits(-joint.limits[1] * scale, -joint.limits[0] * scale);
  if (joint.motor) {
    const { speed, force } = joint.motor; // hinge: rad/s and N m; slider: mm/s and N
    const limit = joint.type === 'slider' ? force * PER_METRE : force * TORQUE;
    handle.configureMotorModel(engine.MotorModel.ForceBased);
    handle.setMotorMaxForce(limit);
    // Full force until the speed is within a hundredth of the wanted one
    handle.configureMotorVelocity(-speed * scale, limit / Math.max(Math.abs(speed * scale) * 0.01, 1e-3));
  }
  return { id: joint.id, handle };
}

/** Pairs the engine should not let touch. */
function ignoringHooks(engine, byId, pairs) {
  if (!pairs.length) return undefined;
  const key = (first, second) => (first < second ? `${first}/${second}` : `${second}/${first}`);
  const keys = new Set();
  for (const pair of pairs) {
    const rigid = pair.map(id => byId.get(id)?.rigid);
    if (!rigid[0] || !rigid[1]) continue;
    keys.add(key(rigid[0].handle, rigid[1].handle));
    for (const body of rigid)
      for (let index = 0; index < body.numColliders(); index += 1)
        body.collider(index).setActiveHooks(engine.ActiveHooks.FILTER_CONTACT_PAIRS);
  }
  return {
    filterContactPair: (_first, _second, body1, body2) =>
      keys.has(key(body1, body2)) ? engine.SolverFlags.EMPTY : engine.SolverFlags.COMPUTE_IMPULSE,
    filterIntersectionPair: () => true,
  };
}

function isTouched(world, rigid) {
  let touched = false;
  for (let index = 0; index < rigid.numColliders() && !touched; index += 1) {
    const collider = rigid.collider(index);
    world.contactPairsWith(collider, other => {
      if (touched) return;
      world.contactPair(collider, other, manifold => {
        for (let contact = 0; contact < manifold.numContacts(); contact += 1)
          if (manifold.contactImpulse(contact) > 0) touched = true;
      });
    });
  }
  return touched;
}

function findOverlaps(world, bodies, limit) {
  const idOf = new Map();
  for (const { id, rigid } of bodies)
    for (let index = 0; index < rigid.numColliders(); index += 1) idOf.set(rigid.collider(index).handle, id);
  const depths = new Map();
  for (const [handle, id] of idOf) {
    const collider = world.getCollider(handle);
    world.contactPairsWith(collider, other => {
      const second = idOf.get(other.handle) ?? null;
      if (second !== null && second < id) return;
      world.contactPair(collider, other, manifold => {
        for (let index = 0; index < manifold.numContacts(); index += 1) {
          const depth = -manifold.contactDist(index) / UNIT;
          const key = `${id}/${second}`;
          if (depth > limit && depth > (depths.get(key)?.depth ?? 0)) depths.set(key, { first: id, second, depth });
        }
      });
    });
  }
  return [...depths.values()];
}
