// Public API of the drone engine. Nothing here touches the DOM.

export { atmosphereAt, STANDARD_AIR } from './atmosphere.js';
export { createDefaultDesign, resolveDesign, DESIGN_VERSION } from './design.js';
export { analysePerformance, trimLevelFlight, hoverThrustNeeded, safeDescentSpeed } from './performance.js';
export { solvePowertrain, maximumThrust, motorStateAt } from './powertrain.js';
export { proposeCombinations, suggestFrame, PURPOSES } from './matching.js';
export { designPropeller, bladeSections } from './propellerDesign.js';
export { analyseBlade, typicalGeometry } from './bladeElement.js';
export {
  createPropeller,
  rotorForces,
  rpmForThrust,
  staticCoefficients,
  figureOfMerit,
  noiseIndicators,
} from './propeller.js';
export { createMotor, estimateMotor } from './motor.js';
export { createBattery, dischargeAtPower, estimateBatteryMass, CHEMISTRY } from './battery.js';
export { createEsc } from './esc.js';
export { createLayout, propellerClearance, wheelbaseForPropeller, LAYOUT_TYPES } from './layout.js';
export { createSimulator } from './simulator.js';
export { FLIGHT_MODES } from './controller.js';
export { MOTORS } from '../data/motors.js';
export { PROPELLERS } from '../data/propellers.js';
export { BATTERIES } from '../data/batteries.js';
export { MATERIALS, PROCESSES, resolveMaterial } from '../data/materials.js';
