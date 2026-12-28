// The modes of the program. A mode is a full screen of its own for one kind of work.
// To add one: write `open<Name>Mode(host)` (see docs/modes.md) and add a line here.
// command: its name in the search when "<title> tasarla" does not fit.

export const MODES = [
  {
    id: 'drone',
    title: 'Drone',
    icon: 'mode-drone',
    hint: 'Drone tasarla, uçuşunu dene, parçalarını sipariş et',
    search: 'drone iha multikopter quadcopter fpv motor pervane pil esc uçuş kartı uçur simülasyon',
    version: 1,
    load: () => import('./drone/ui/index.js').then(module => module.openDroneMode),
  },
  {
    id: 'animation',
    title: 'Animasyon',
    icon: 'mode-animation',
    hint: 'Karakter ya da tasarımını hareket ettir, oyuna ve videoya aktar',
    search: 'animasyon karakter iskelet kemik yürüyüş poz hareket oyun glb video blender rig',
    version: 1,
    load: () => import('./animation/ui/index.js').then(module => module.openAnimationMode),
  },
  {
    id: 'physics',
    title: 'Fizik',
    icon: 'mode-physics',
    hint: 'Parçaları düşür, devir, menteşeyle bağla: ne olacağını gör',
    command: 'Fizik dene',
    search: 'fizik simülasyon benzetim düşür devrilme yer çekimi menteşe eklem yay motor sürtünme çarpışma physics',
    version: 1,
    load: () => import('./physics/ui/index.js').then(module => module.openPhysicsMode),
  },
];
