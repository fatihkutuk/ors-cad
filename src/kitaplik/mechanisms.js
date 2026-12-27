// All mechanism sets. Import this file to have them registered.
import './mechanisms-linkages.js';
import hardware from './mechanisms-hardware.js';
import { SETS, SET_PARTS } from './mechanisms-core.js';

export const MECHANISM_PARTS = { ...hardware, ...SET_PARTS };
export { SETS };
