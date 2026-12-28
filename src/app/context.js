// The one shared application object. main.js creates the services and puts them here,
// every other file reads them from here.
// The open document, the selection and the undo history are in state.js (S).

export const $ = selector => document.querySelector(selector);

export const app = {
  K: null, // solid kernel (Manifold): turns nodes into solids
  G: null, // three.js scene: camera, drawing, hit test
  T: null, // handles on the selected part; T.mode is the current mouse mode (normal, align, mirrorPart, measure, hole)

  // tools and panels
  tool: null, // tools that pick edges and faces: fillet, chamfer, pull, taper, shell, split
  panel: null, // properties of the selection
  palette: null, // part palette
  screw: null,
  gear: null,
  motion: null,
  assembly: null,
  measurement: null,
  openSketch: null, // opens the 2D sketch editor
  holeTarget: null, // id of the part waiting for its cutter in the "Delik aç" tool

  // around the document
  account: null,
  cloud: null,
  gallery: null,
  modes: null, // designer modes that cover the CAD screen (drone, ...)
  live: null, // live watching of an AI connection; the document is locked meanwhile
  help: null,
  commands: null, // Ctrl+K search
};
