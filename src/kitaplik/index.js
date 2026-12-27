// Bütün hazır parçalar tek listede. Paletin sırası buradaki sıradır.
import { TEMEL } from '../parcalar.js';
import { TIPLER } from '../yazi.js';
import temel from './temel.js'; import mekanik from './mekanik.js'; import elektronik from './elektronik.js'; import ev from './ev.js'; import ek from './ek.js'; import vida from './vida.js';
export const GRUPLAR = ['Bağlantı', 'Delikler', 'Mekanik', 'Elektronik', 'Su ve boru', 'Temel', 'Ev ve atölye', 'Ofis ve masa', 'Oyun ve model', 'Deneme baskıları'];
export const PARCALAR = { ...TEMEL, ...temel, ...mekanik, ...elektronik, ...ev, ...ek, ...vida };
for (const P of Object.values(PARCALAR)) { if (P.grup === 'Temel' && P.esnek === undefined) P.esnek = true; for (const a of Object.values(P.alan)) if (a.tur === 'tip') a.sec = Object.entries(TIPLER); }
export { TIPLER };
