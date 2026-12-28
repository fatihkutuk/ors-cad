// Builds the design again with true surfaces. The recipe and the code that reads it are the ones the screen uses;
// only the classes it calls are replaced by pairs of a mesh and an exact solid.

import { createKernel } from '../manifold.js';
import { bodiesOf } from './bodies.js';
import { createBrep } from './brep.js';
import { createFeatures } from './features.js';
import { createSection } from './section.js';
import { createSolid } from './solid.js';
import { largestGap } from './distance.js';

/** wasm: Manifold module, occt: OcctKernel, meshes: Map of imported meshes by number. */
export function createExactKernel(wasm, occt, meshes = new Map()) {
  const quick = build(wasm, occt, meshes, false);
  let careful;
  return {
    ...quick,
    /**
     * Returns { shape, approximate, reason, solid }. approximate: some round surfaces are made of small flat faces.
     * A result that differs from the screen is never used: the mesh on the screen is written instead.
     * No shape comes back when that mesh has more than mostTriangles.
     */
    solid(node, variables, { mostTriangles = Infinity } = {}) {
      const first = quick.solid(node, variables);
      if (!first.reason) return first;
      const flat = () => {
        if (first.solid.numTri() > mostTriangles) return null;
        try {
          return quick.flat(first.solid);
        } catch {
          return null;
        }
      };
      if (first.reason === 'mesh') return { ...first, approximate: first.solid.approximate, shape: flat() };
      // Once more, this time looking at every step to find a way around the one that went wrong
      careful ??= build(wasm, occt, meshes, true);
      const second = careful.solid(node, variables);
      return { ...second, shape: second.shape ?? flat() };
    },
    clear() {
      occt.releaseAll();
      quick.clear();
      careful?.clear();
      careful = null;
    },
  };
}

function build(wasm, occt, meshes, careful) {
  const kept = new Set();
  const track = item => {
    kept.add(item);
    return item;
  };
  const brep = createBrep(occt);
  const Section = createSection({
    CrossSection: wasm.CrossSection,
    brep,
    track,
  });
  const { Solid, meshOf } = createSolid({
    Manifold: wasm.Manifold,
    Mesh: wasm.Mesh,
    Section,
    brep,
    track,
    check: careful ? (...pair) => difference(...pair) : null,
  });

  /** How far the mesh of a correct solid may stand from the true surface: round shapes are drawn with short lines. */
  const allowance = flat => {
    const { min, max } = flat.boundingBox();
    return 0.05 + 0.002 * Math.max(...[0, 1, 2].map(axis => max[axis] - min[axis]));
  };

  function miscounted(shape, flat) {
    const solids = occt.getSubShapes(shape, 'solid').length;
    const bodies = bodiesOf(meshOf(flat)).length;
    return solids === bodies ? '' : `${solids} solids, ${bodies} on the screen`;
  }

  /** The mesh as it is, with flat faces. Nothing is written when even that does not give the same volume. */
  function flatShape({ flat }) {
    const shape = brep.solidOf(meshOf(flat));
    const [volume, own] = [flat.volume(), occt.getVolume(shape)];
    const wrong = miscounted(shape, flat);
    if (wrong || Math.abs(volume - own) > 1e-3 * volume) throw new Error(wrong || `volume ${volume} and ${own}`);
    return shape;
  }

  /** Why an exact solid is not the shape on the screen, or an empty text when it is. */
  function difference(shape, flat, slack = 0) {
    if (!occt.isValid(shape)) return 'invalid';
    const wrong = miscounted(shape, flat);
    if (wrong) return wrong;
    const allowed = allowance(flat) + slack;
    const [screen, own] = [meshOf(flat), brep.mesh(shape, Math.min(0.05, allowed / 3))];
    const gap = Math.max(largestGap(own, screen), largestGap(screen, own));
    if (gap > allowed) return `gap ${gap.toFixed(3)} mm, allowed ${allowed.toFixed(3)}`;
    const [volume, exact] = [flat.volume(), occt.getVolume(shape)];
    if (Math.abs(volume - exact) > flat.surfaceArea() * allowed * 0.6 + 1e-3) return `volume ${volume} and ${exact}`;
    return '';
  }

  const exactWasm = { Manifold: Solid, CrossSection: Section, Mesh: wasm.Mesh, triangulate: wasm.triangulate };
  exactWasm.applyOperation = createFeatures({ wasm, exactWasm, Solid, brep, difference, track });
  const kernel = createKernel(exactWasm);
  for (const [number, mesh] of meshes) kernel.meshes.set(number, mesh);

  return {
    classes: { M: Solid, C: Section },
    difference,
    flat: flatShape,
    solid(node, variables) {
      const { m: solid } = kernel.single(node, variables);
      if (!solid.make) return { approximate: true, reason: 'mesh', solid };
      let shape;
      let reason;
      try {
        ({ shape } = solid);
        reason = solid.make ? difference(shape, solid.flat, solid.slack) : solid.reason;
        // It is the right shape, but a step inside had to be made of flat faces
        if (!reason && solid.trouble && !careful) return { reason: solid.trouble, solid };
      } catch (error) {
        reason = String(error?.message ?? error);
      }
      return reason ? { approximate: true, reason, solid } : { shape, approximate: solid.approximate, solid };
    },
    clear() {
      for (const item of kept) item.delete?.();
      kept.clear();
    },
  };
}
