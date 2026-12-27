// Bütün hazır parçalar tek listede. Paletin sırası buradaki sıradır.
import { BASICS } from './primitives.js';
import { FONTS } from '../io/fonts.js';
import basics from './basic.js';
import mechanics from './mechanical.js';
import electronics from './electronics.js';
import home from './household.js';
import extra from './extras.js';
import screw from './fasteners.js';
import pump from './pumps.js';
import drone from './drone.js';
import robot from './robotics.js';
import enclosure, { ENCLOSURES } from './enclosures.js';
import io, { IO_PRESETS } from './io.js';
import springLoaded from './springs.js';
import motor from './motors.js';
import gears from './gears.js';
import { GEAR_PRESETS } from '../gears/presets.js';
import { MECHANISM_PARTS, SETS } from './mechanisms.js';
import { PART_GROUP, SET_GROUP, TOPICS } from './mechanisms-core.js';
export const GROUPS = [
  SET_GROUP,
  'Bağlantı',
  'Delikler',
  'Mekanik',
  'Yaylı parçalar',
  'Kutular ve IO',
  'Elektronik',
  'Robot ve RC',
  'Drone',
  'Su ve pompa',
  'Su ve boru',
  'Bahçe ve sulama',
  'Temel',
  'Ev ve atölye',
  'Ofis ve masa',
  'Oyun ve model',
  'Deneme baskıları',
  PART_GROUP,
];
export const PARTS = {
  ...BASICS,
  ...basics,
  ...mechanics,
  ...enclosure,
  ...io,
  ...electronics,
  ...home,
  ...extra,
  ...gears,
  ...screw,
  ...springLoaded,
  ...motor,
  ...pump,
  ...drone,
  ...robot,
  ...MECHANISM_PARTS,
};
for (const P of Object.values(PARTS)) {
  if (P.group === 'Temel' && P.stretchable === undefined) P.stretchable = true;
  for (const a of Object.values(P.fields)) if (a.type === 'kind') a.options = Object.entries(FONTS);
}
// Hazır seçimler: bir parçanın adıyla aranan, ölçüleri dolu hali. Belgeye parçanın kendisi girer; parça sayısına katılmaz
export const PRESETS = {
  ...Object.fromEntries(
    Object.entries(ENCLOSURES).map(([k, q]) => [
      `enclosure:${k}`,
      { type: 'enclosure', name: `${q.name} kutusu`, search: 'kasa muhafaza case kılıf kart', p: { board: k } },
    ]),
  ),
  ...Object.fromEntries(Object.entries(IO_PRESETS).map(([k, q]) => [k, { type: 'ioBox', ...q }])),
  ...GEAR_PRESETS,
};
for (const H of Object.values(PRESETS)) H.group = PARTS[H.type].group;
// Ready sets: the card stands for all pieces, `set` names them. `tur` is the base part of the set
for (const [id, set] of Object.entries(SETS))
  PRESETS[`set:${id}`] = {
    type: set.seats({})[0].type,
    name: set.name,
    search: `${set.search} takım set mekanizma hazır`,
    p: {},
    set: id,
    group: SET_GROUP,
    topic: TOPICS[set.topic],
  };
/** Anahtar hazır seçimse parçasına ve ölçülerine çevirir */
export const solve = (t, extra = {}) => {
  const H = PRESETS[t];
  return H ? [H.type, { ...extra, name: extra.name || H.name, p: { ...H.p, ...extra.p } }] : [t, extra];
};
export { FONTS };
