// A swinging part should keep its energy. The engine straightens every joint a little in each step and that costs
// about a fifth of the energy of a pendulum in ten seconds. Joints do no work, so while a group of jointed parts
// swings freely (no contact, motor, spring or pull) its speeds are scaled back to the energy it had. No DOM.

const LARGEST = 0.01; // a bigger change in one step is a real event, such as reaching a limit

/** Groups of moving bodies held together by joints. A motor or a damped spring in a group leaves the whole group out. */
export function jointedGroups(bodies, joints) {
  const groupOf = new Map(
    bodies.filter(body => !body.fixed).map(body => [body.id, { bodies: [body], springs: [], free: false }]),
  );
  for (const joint of joints) {
    const [first, second] = [joint.first, joint.second].map(id => groupOf.get(id));
    if (!first && !second) continue;
    const group = first ?? second;
    group.free = group.free || joint.type !== 'fixed';
    if (joint.motor || joint.damping > 0) group.driven = true;
    if (joint.type === 'spring') group.springs.push(joint);
    if (!first || !second || first === second) continue;
    first.bodies.push(...second.bodies);
    first.springs.push(...second.springs);
    first.free ||= second.free;
    first.driven ||= second.driven;
    for (const body of second.bodies) groupOf.set(body.id, first);
  }
  return [...new Set(groupOf.values())].filter(group => group.free && !group.driven);
}

/**
 * measure(body): { moving, height } energies now. stored(spring): the energy in a spring. scale(body, factor): changes its speeds. touched(body): in contact.
 * Call keep(disturbed) after every step.
 */
export function createEnergyKeeper(groups, { measure, stored, scale, touched }) {
  const states = groups.map(group => ({ group, energy: null, last: 0, peak: 0 }));
  return function keep(disturbed) {
    for (const state of states) {
      const { bodies } = state.group;
      let moving = 0;
      let height = state.group.springs.reduce((sum, spring) => sum + stored(spring), 0);
      for (const body of bodies) {
        const part = measure(body);
        moving += part.moving;
        height += part.height;
      }
      const total = moving + height;
      state.peak = Math.max(state.peak, moving);
      const event = Math.abs(total - state.last) > LARGEST * state.peak;
      if (disturbed || state.energy === null || event || bodies.some(touched)) {
        state.energy = total;
        state.last = total;
        continue;
      }
      state.last = total;
      // Near the turning point nearly nothing moves: wait until there is speed to correct
      if (moving <= LARGEST * state.peak) continue;
      const change = Math.min(1 + LARGEST, Math.max(1 - LARGEST, (state.energy - height) / moving));
      for (const body of bodies) scale(body, Math.sqrt(change));
      state.last = height + moving * change;
    }
  };
}
