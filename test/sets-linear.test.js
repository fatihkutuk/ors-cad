import { testSets } from './set-suite.js';

// { set: [pieces, moving pieces] }
testSets('Doğrusal hareket takımları', {
  screwActuator: [26, 11],
  linearStage: [36, 23],
  cameraSlider: [32, 17],
  conveyor: [20, 5],
});
