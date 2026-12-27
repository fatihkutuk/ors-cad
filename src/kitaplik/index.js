// Bütün hazır parçalar tek listede. Paletin sırası buradaki sıradır.
import { TEMEL } from '../parcalar.js';
import { TIPLER } from '../yazi.js';
import temel from './temel.js'; import mekanik from './mekanik.js'; import elektronik from './elektronik.js'; import ev from './ev.js';
export const GRUPLAR = ['Bağlantı', 'Delikler', 'Mekanik', 'Elektronik', 'Su ve boru', 'Temel', 'Ev ve atölye', 'Deneme baskıları'];
export const PARCALAR = { ...TEMEL, ...temel, ...mekanik, ...elektronik, ...ev };
for (const P of Object.values(PARCALAR)) { if (P.grup === 'Temel' && P.esnek === undefined) P.esnek = true; for (const a of Object.values(P.alan)) if (a.tur === 'tip') a.sec = Object.entries(TIPLER); }
export { TIPLER };
