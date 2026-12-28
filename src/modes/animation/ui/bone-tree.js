// The list of bones, each one indented under the bone it hangs on.

import { button, element } from '../../shared/dom.js';

export function boneTree({ studio }, { onChoose = id => studio.selectBone(id) } = {}) {
  const { skeleton, state } = studio;
  const rows = [];
  const walk = (index, depth) => {
    const bone = skeleton.bones[index];
    rows.push(
      element(
        'li',
        { style: { paddingLeft: `${Math.min(depth, 8) * 14}px` } },
        button(bone.label, () => onChoose(bone.id), {
          dataset: { bone: bone.id },
          attributes: { 'aria-pressed': String(bone.id === state.bone) },
        }),
      ),
    );
    for (const child of skeleton.children[index]) walk(child, depth + 1);
  };
  skeleton.parents.forEach((parent, index) => parent < 0 && walk(index, 0));
  return element('ul', { className: 'mode-list animation-tree' }, ...rows);
}
