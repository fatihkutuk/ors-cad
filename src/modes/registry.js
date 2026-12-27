// The modes of the program. A mode is a full screen of its own for one kind of work.
// To add one: write `open<Name>Mode(host)` (see docs/modes.md) and add a line here.

export const MODES = [
  {
    id: 'drone',
    title: 'Drone',
    icon: 'mode-drone',
    hint: 'Drone tasarla, uçuşunu dene, parçalarını sipariş et',
    search: 'drone iha multikopter quadcopter fpv motor pervane pil esc uçuş kartı uçur simülasyon',
    version: 1,
    load: () => import('./drone/ui/index.js').then((module) => module.openDroneMode),
  },
];
