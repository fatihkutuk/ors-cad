// First page: what is going to move.

import { button, element, note } from '../../../shared/dom.js';
import { measureParts, proposeRig } from '../../cad-rig.js';
import { createWork } from '../../project.js';

export function modelPage(app) {
  const { store, studio } = app;
  const { active, works } = store.project;
  const { parts } = studio.context;

  function openDesign() {
    if (works.design) return store.update({ active: 'design' });
    const rig = proposeRig(measureParts(parts));
    store.update(project => ({
      active: 'design',
      works: { ...project.works, design: createWork('design', { rig }) },
    }));
    app.goTo('skeleton');
    return undefined;
  }

  return [
    element('h2', { textContent: 'Ne hareket edecek?' }),
    parts.length
      ? button('Tasarımımdaki parçalar', openDesign, {
          className: active === 'design' ? '' : 'is-primary',
          dataset: { subject: 'design' },
          attributes: { 'aria-pressed': String(active === 'design') },
        })
      : note('Tasarımında parça yok. Tasarım ekranında bir şey çizersen onu da burada hareket ettirebilirsin.'),
  ];
}
