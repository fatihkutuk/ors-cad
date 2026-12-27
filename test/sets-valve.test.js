import { testSets } from './set-suite.js';

// { set: [pieces, moving pieces] }
testSets('Vana takımları', {
  ballValve: [15, 5],
  butterflyValve: [6, 5],
  checkValve: [8, 1],
  pinchValve: [11, 2],
  threeWayValve: [15, 4],
  valveManifold: [30, 12],
});
