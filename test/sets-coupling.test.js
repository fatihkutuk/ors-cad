import { testSets } from './set-suite.js';

// { set: [pieces, moving pieces] }
testSets('Kaplin, gergi ve tabla takımları', {
  universalJoint: [16, 15],
  oldham: [12, 11],
  detentDial: [6, 2],
  beltTensioner: [13, 6],
  turntable: [21, 15],
  omniWheel: [28, 23],
  feeder: [14, 2],
  panTilt: [9, 6],
  parallelGripper: [12, 4],
});
