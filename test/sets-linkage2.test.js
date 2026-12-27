import { testSets } from './set-suite.js';

// { set: [pieces, moving pieces] }
testSets('Mekanizma takımları', {
  toggleClamp: [13, 8],
  pantograph: [17, 14],
  rackActuator: [14, 3],
  iris: [20, 13],
  lazyTongs: [20, 15],
  ratchetDrive: [11, 6],
});
