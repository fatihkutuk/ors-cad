// All mechanism sets. Import this file to have them registered.
import './mechanisms-linkages.js';
import './mechanisms-linkages2.js';
import './mechanisms-couplings.js';
import './mechanisms-robotics.js';
import './mechanisms-workshop.js';
import './mechanisms-fluids.js';
import hardware from './mechanisms-hardware.js';
import { SETS, SET_PARTS } from './mechanisms-core.js';

export const MECHANISM_PARTS = { ...hardware, ...SET_PARTS };
export { SETS };
