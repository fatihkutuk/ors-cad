// Bütün hazır parçalar tek listede. Paletin sırası buradaki sıradır.
import { TEMEL } from '../parcalar.js';
import { TIPLER } from '../yazi.js';
import temel from './temel.js'; import mekanik from './mekanik.js'; import elektronik from './elektronik.js'; import ev from './ev.js'; import ek from './ek.js'; import vida from './vida.js';
import pompa from './pompa.js'; import dron from './dron.js'; import robot from './robot.js'; import kasa, { KASA } from './kasa.js'; import io, { HAZIR_IO } from './io.js'; import yayli from './yayli.js'; import motor from './motor.js'; import gears from './gears.js'; import { GEAR_PRESETS } from '../gears/presets.js';
import { MECHANISM_PARTS, SETS } from './mechanisms.js';
import { PART_GROUP, SET_GROUP, TOPICS } from './mechanisms-core.js';
export const GRUPLAR = [SET_GROUP, 'Bağlantı', 'Delikler', 'Mekanik', 'Yaylı parçalar', 'Kutular ve IO', 'Elektronik', 'Robot ve RC', 'Drone', 'Su ve pompa', 'Su ve boru', 'Bahçe ve sulama', 'Temel', 'Ev ve atölye', 'Ofis ve masa', 'Oyun ve model', 'Deneme baskıları', PART_GROUP];
export const PARCALAR = { ...TEMEL, ...temel, ...mekanik, ...kasa, ...io, ...elektronik, ...ev, ...ek, ...gears, ...vida, ...yayli, ...motor, ...pompa, ...dron, ...robot, ...MECHANISM_PARTS };
for (const P of Object.values(PARCALAR)) { if (P.grup === 'Temel' && P.esnek === undefined) P.esnek = true; for (const a of Object.values(P.alan)) if (a.tur === 'tip') a.sec = Object.entries(TIPLER); }
// Hazır seçimler: bir parçanın adıyla aranan, ölçüleri dolu hali. Belgeye parçanın kendisi girer; parça sayısına katılmaz
export const HAZIR = { ...Object.fromEntries(Object.entries(KASA).map(([k, q]) => [`kasa:${k}`, { tur: 'kasa', ad: `${q.ad} kutusu`, ara: 'kasa muhafaza case kılıf kart', p: { kart: k } }])), ...Object.fromEntries(Object.entries(HAZIR_IO).map(([k, q]) => [k, { tur: 'iokutu', ...q }])), ...GEAR_PRESETS };
for (const H of Object.values(HAZIR)) H.grup = PARCALAR[H.tur].grup;
// Ready sets: the card stands for all pieces, `set` names them. `tur` is the base part of the set
for (const [id, set] of Object.entries(SETS)) HAZIR[`set:${id}`] = { tur: set.seats({})[0].type, ad: set.name, ara: `${set.search} takım set mekanizma hazır`, p: {}, set: id, grup: SET_GROUP, konu: TOPICS[set.topic] };
/** Anahtar hazır seçimse parçasına ve ölçülerine çevirir */
export const coz = (t, ek = {}) => { const H = HAZIR[t]; return H ? [H.tur, { ...ek, ad: ek.ad || H.ad, p: { ...H.p, ...ek.p } }] : [t, ek]; };
export { TIPLER };
