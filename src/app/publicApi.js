// window.ors: the script interface used by the console, the tests and the automation tools.
import { setTheme, look } from './view.js';
import { openHole } from './holes.js';
import { S } from './state.js';
import { add, combine, solve } from './actions.js';
import { load, outward, receiveFile } from './files.js';
import { app } from './context.js';

export function exposeApi() {
  const { modes, tool, live, motion, assembly, screw, gear, help, commands, G, T, K } = app;
  window.ors = {
    modes,
    tool,
    live,
    motion,
    assembly,
    screw,
    gear,
    tapHole: help,
    command: commands,
    setTheme,
    openHole,
    S,
    G,
    T,
    K,
    orb: G.orb,
    cam: G.cam,
    add,
    combine,
    solve,
    load,
    look,
    outward,
    options: S.options,
    modify: S.modify,
    refresh: S.refresh,
    receiveFile,
    get doc() {
      return S.doc;
    },
    last: S.last,
    selected: () => S.selected,
  };
}
