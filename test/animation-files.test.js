import { unzipSync } from 'fflate';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildSkinned } from '../src/modes/animation/characters/build.js';
import { CHARACTERS, optionsOf } from '../src/modes/animation/characters/index.js';
import { add, axisTurn, cross, dot, rotate, scaled, subtract, unit } from '../src/modes/animation/math.js';
import { makeMotion } from '../src/modes/animation/motions/index.js';
import { fitCamera, reachOverTime } from '../src/modes/animation/output/framing.js';
import { zipFrames } from '../src/modes/animation/output/frames.js';
import { createShow } from '../src/modes/animation/output/show.js';
import { recordVideo } from '../src/modes/animation/output/video.js';
import { createSkeleton, worldPose } from '../src/modes/animation/skeleton.js';
import { skinned } from '../src/modes/animation/skin.js';
import { createBodies } from '../src/modes/animation/ui/bodies.js';

afterEach(() => vi.unstubAllGlobals());

describe('the frame of a picture', () => {
  const skeleton = createSkeleton(CHARACTERS.robot.bones(optionsOf('robot', {})));
  const { meshes } = buildSkinned(CHARACTERS.robot.plan(optionsOf('robot', {})));
  const clip = name => ({ name, ...makeMotion('biped', name, skeleton) });
  const upright = Math.tan((35 * Math.PI) / 360);

  it.each([
    ['jump', 16 / 9, 0],
    ['jump', 9 / 16, 0],
    ['wave', 1, 0],
    ['run', 16 / 9, 360],
  ])('holds all of "%s" at %f with a camera that turns %i degrees', (name, aspect, turn) => {
    const show = createShow(skeleton, [{ clip: clip(name), repeat: 1 }]);
    const sideways = upright * aspect;
    const backAt = share => rotate(axisTurn([0, 0, 1], share * turn), unit([0.62, -0.72, 0.42]));
    const { middle, distance } = fitCamera(reachOverTime({ meshes, skeleton, show }), { backAt, upright, sideways });
    let [most, highest] = [0, 0];
    // Every vertex, at moments the search did not look at
    for (let index = 0; index <= 97; index += 1) {
      const share = index / 97;
      const back = backAt(share);
      const right = unit(cross([0, 0, 1], back));
      const over = cross(back, right);
      const eye = add(middle, scaled(back, distance));
      const world = worldPose(skeleton, show.at(share * show.duration).pose);
      for (const mesh of meshes) {
        const places = skinned(mesh, skeleton, world);
        for (let at = 0; at < places.length; at += 3) {
          const from = subtract([places[at], places[at + 1], places[at + 2]], eye);
          const depth = -dot(from, back);
          highest = Math.max(highest, places[at + 2]);
          most = Math.max(
            most,
            Math.abs(dot(from, right)) / depth / sideways,
            Math.abs(dot(from, over)) / depth / upright,
          );
        }
      }
    }
    expect(most).toBeLessThan(0.98);
    // and the figure is not lost in an empty picture either
    expect(most).toBeGreaterThan(0.8);
    if (name === 'jump') expect(highest).toBeGreaterThan(2000);
  });
});

describe('stopping', () => {
  it('writes every picture into the ZIP, or nothing after a stop during the last one', async () => {
    const drawPng = async index => Uint8Array.of(index, 1, 2);
    const parts = await zipFrames({ name: 'a', count: 3, drawPng });
    const files = unzipSync(new Uint8Array(await new Blob(parts).arrayBuffer()));
    expect(Object.keys(files)).toEqual(['a-0001.png', 'a-0002.png', 'a-0003.png']);
    expect([...files['a-0003.png']]).toEqual([2, 1, 2]);
    let stopped = false;
    const last = async index => {
      if (index === 2) stopped = true;
      return drawPng(index);
    };
    expect(await zipFrames({ name: 'a', count: 3, drawPng: last, isStopped: () => stopped })).toBeNull();
  });

  it('gives no video when it is stopped while the encoder finishes', async () => {
    let stopped = false;
    let onFlush = () => {};
    vi.stubGlobal('VideoFrame', class {
      constructor(_, { timestamp }) {
        this.timestamp = timestamp;
      }
      close() {}
    }); // prettier-ignore
    vi.stubGlobal('VideoEncoder', class {
      static isConfigSupported = async () => ({ supported: true });
      encodeQueueSize = 0;
      state = 'configured';
      constructor({ output }) {
        this.output = output;
      }
      configure() {}
      encode({ timestamp }, { keyFrame }) {
        this.output({ byteLength: 4, copyTo() {}, timestamp, type: keyFrame ? 'key' : 'delta' });
      }
      async flush() {
        onFlush();
      }
      close() {
        this.state = 'closed';
      }
    }); // prettier-ignore
    const order = {
      kind: 'webm',
      width: 64,
      height: 64,
      fps: 30,
      count: 5,
      draw: () => null,
      isStopped: () => stopped,
    };
    expect((await recordVideo(order)).seconds).toBeCloseTo(5 / 30);
    onFlush = () => {
      stopped = true;
    };
    expect(await recordVideo(order)).toBeNull();
  });
});

describe('the worker that makes a body', () => {
  it('stops when the first choice is taken back', () => {
    const workers = [];
    vi.stubGlobal('Worker', class {
      stopped = false;
      constructor() {
        workers.push(this);
      }
      postMessage({ job }) {
        this.job = job;
      }
      terminate() {
        this.stopped = true;
      }
    }); // prettier-ignore
    const said = [];
    const shown = [];
    const studio = { work: { options: {} }, skeleton: null, context: { parts: [] } };
    const store = { project: { active: 'human' } };
    const bodies = createBodies({ studio, store }, { onBody: body => shown.push(body), onProgress: text => said.push(text) }); // prettier-ignore
    bodies.refresh();
    expect(bodies.isBusy()).toBe(true);
    const [first] = workers;
    Object.assign(studio, { work: null });
    store.project = { active: null };
    bodies.refresh();
    expect(first.stopped).toBe(true);
    expect(bodies.isBusy()).toBe(false);
    expect(said.at(-1)).toBeNull();
    // A message that was already on its way changes nothing
    first.onmessage({ data: { job: first.job, body: { meshes: [] } } });
    expect(shown).toEqual([]);
    // Taken back after it was ready: the same choice shows it again
    Object.assign(studio, { work: { options: {} } });
    store.project = { active: 'human' };
    bodies.refresh();
    workers[1].onmessage({ data: { job: workers[1].job, body: { meshes: [{ name: 'Skin' }] } } });
    expect(bodies.body().meshes).toHaveLength(1);
    Object.assign(studio, { work: null });
    bodies.refresh();
    expect(bodies.body()).toBeNull();
    Object.assign(studio, { work: { options: {} } });
    bodies.refresh();
    expect(shown).toHaveLength(2);
  });
});
