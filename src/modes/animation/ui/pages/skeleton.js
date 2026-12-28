// The skeleton of parts from the design: joints, what hangs on what, and which part belongs to which bone.

import { button, checkField, element, note, numberField, section, selectField } from '../../../shared/dom.js';
import {
  compareParts,
  jointAt,
  measureParts,
  newBoneId,
  possibleParents,
  proposeRig,
  removeBone,
} from '../../cad-rig.js';
import { add as addVector, distance } from '../../math.js';
import { changeWork } from '../../project.js';
import { boneTree } from '../bone-tree.js';

const AXES = [
  ['z', 'Dikey (Z)', [0, 0, 1]],
  ['x', 'Sağa sola (X)', [1, 0, 0]],
  ['y', 'Öne arkaya (Y)', [0, 1, 0]],
];
const KIND = {
  hole: 'Eklem deliğin ortasına kondu',
  shaft: 'Eklem milin ortasına kondu',
  face: 'Eklem yüzün ortasına kondu',
};

/** Changes of the skeleton by mouse: clicks on parts and dragging of joints. */
export function createJointTools(app) {
  const { studio, session } = app;
  let measured = null;
  const changeRig = change => app.store.update(changeWork(work => ({ rig: change(work.rig) })));
  const changeBone = (id, change) =>
    changeRig(rig => ({
      ...rig,
      bones: rig.bones.map(bone => (bone.id === id ? { ...bone, ...change(bone) } : bone)),
    }));

  const partUnder = event => {
    const hit = app.figure.hit(event);
    if (!hit?.id) return null;
    measured ??= new Map(measureParts(studio.context.parts).map(part => [part.id, part]));
    return { hit, part: measured.get(hit.id) };
  };

  return {
    changeRig,
    changeBone,
    /** A click on the stage while the skeleton page is open. */
    pick(event) {
      const { bone } = studio.state;
      const found = partUnder(event);
      if (session.picking && bone) {
        if (!found) return;
        if (session.picking === 'joint') {
          const { head, axis, kind } = jointAt(found.part, found.hit.point, found.hit.normal);
          session.picking = null;
          app.setHint(null);
          changeBone(bone, old => ({ head, ...(old.hinge ? { hinge: { ...old.hinge, axis } } : {}) }));
          app.toast(KIND[kind]);
        } else {
          const { id, revision } = found.part;
          changeRig(rig => ({ ...rig, parts: { ...rig.parts, [id]: { bone, revision } } }));
        }
        return;
      }
      const dot = app.bonesView.at(event);
      studio.selectBone(dot ?? studio.work.rig.parts[found?.hit.id]?.bone ?? null);
    },
    hover(event) {
      return (
        Boolean(event && studio.work?.rig) &&
        session.tab === 'skeleton' &&
        !session.picking &&
        app.bonesView.hover(event)
      );
    },
    /** Dragging a joint moves it across the screen, at the depth it already has. */
    hit(event) {
      if (session.tab !== 'skeleton' || session.picking || !studio.work?.rig) return null;
      const id = app.bonesView.at(event);
      if (!id) return null;
      const { viewport } = app;
      const { THREE, camera, ray } = viewport;
      const bone = studio.work.rig.bones.find(item => item.id === id);
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
        camera.getWorldDirection(new THREE.Vector3()),
        new THREE.Vector3(...bone.head),
      );
      const placeOf = moved => {
        viewport.hit(moved, []);
        const point = ray.ray.intersectPlane(plane, new THREE.Vector3());
        return point ? point.toArray().map(value => Math.round(value * 100) / 100) : bone.head;
      };
      const grip = placeOf(event);
      const shift = bone.head.map((value, axis) => value - grip[axis]);
      const dot = app.bonesView.dotOf(id);
      return {
        move(moved) {
          dot.position.set(...addVector(placeOf(moved), shift));
          viewport.redraw();
        },
        end(moved) {
          const head = addVector(placeOf(moved), shift).map(value => Math.round(value * 100) / 100);
          if (distance(head, bone.head) > 0.05) changeBone(id, () => ({ head }));
          studio.selectBone(id);
        },
        cancel: () => app.refreshPose(),
      };
    },
  };
}

export function skeletonPage(app) {
  const { store, studio, session, joints } = app;
  const { rig } = studio.work;
  const { parts, skipped } = studio.context;
  const { missing, changed, loose } = compareParts(rig, parts);
  const bone = rig.bones.find(item => item.id === studio.state.bone);

  const start = (kind, text) => {
    session.picking = session.picking === kind ? null : kind;
    app.setHint(session.picking ? text : null);
    app.render();
  };

  function addBone() {
    const parent = bone ?? rig.bones[0];
    const id = newBoneId();
    joints.changeRig(old => ({
      ...old,
      bones: [
        ...old.bones,
        {
          id,
          label: `Eklem ${old.bones.length}`,
          parent: parent.id,
          head: addVector(parent.head, [0, 0, 20]),
          hinge: { axis: [0, 0, 1] },
        },
      ],
    }));
    studio.selectBone(id);
    session.picking = null;
    start('joint', 'Eklemin yerini seç: bir deliğe, mile ya da düz yüze tıkla. Vazgeçmek için Esc.');
  }

  const problems = [
    skipped.length ? note(`Hatalı olduğu için alınmayan parça: ${skipped.join(', ')}`, 'warning') : null,
    missing.length
      ? element(
          'div',
          {},
          note(`Kemiğe bağlı ${missing.length} parça tasarımda artık yok.`, 'warning'),
          button('Listeden çıkar', () =>
            joints.changeRig(old => ({
              ...old,
              parts: Object.fromEntries(Object.entries(old.parts).filter(([id]) => !missing.includes(id))),
            })),
          ),
        )
      : null,
    changed.length
      ? element(
          'div',
          {},
          note(
            `Eklemler kurulduktan sonra değişen parça: ${changed.map(part => part.name).join(', ')}. Eklem yerlerine bak.`,
            'warning',
          ),
          button('Yerleri doğru', () =>
            joints.changeRig(old => ({
              ...old,
              parts: {
                ...old.parts,
                ...Object.fromEntries(
                  changed.map(part => [part.id, { ...old.parts[part.id], revision: part.revision }]),
                ),
              },
            })),
          ),
        )
      : null,
    loose.length
      ? note(
          `Kemiğe bağlı olmayan parça: ${loose.map(part => part.name).join(', ')}. Şimdilik ilk kemikle gider.`,
          'warning',
        )
      : null,
  ];

  return [
    element('h2', { textContent: 'İskelet' }),
    ...problems,
    bone
      ? boneEditor(app, bone, start)
      : note('Bir kemik seç ya da ekle. Her parça bir kemiğe bağlıdır ve hiç eğilmez.'),
    section(
      'Kemikler',
      boneTree(app),
      element(
        'div',
        { className: 'mode-buttons' },
        button('Kemik ekle', addBone, { dataset: { add: 'bone' } }),
        button('Yeniden öner', () => {
          store.update(changeWork(() => ({ rig: proposeRig(measureParts(parts)) })));
          studio.selectBone(null);
          app.toast('Eklemler parçaların deliklerine bakılarak yeniden önerildi');
        }),
      ),
    ),
  ];
}

function boneEditor(app, bone, start) {
  const { studio, session, joints } = app;
  const { rig, clips } = studio.work;
  const change = changes => joints.changeBone(bone.id, () => changes);
  const setHinge = changes => change({ hinge: { ...bone.hinge, ...changes } });
  const name = element('input', {
    value: bone.label,
    maxLength: 60,
    onchange: () => name.value.trim() && change({ label: name.value.trim() }),
  });
  const known = bone.hinge && AXES.find(([, , axis]) => distance(axis, bone.hinge.axis) < 1e-3);
  const own = studio.context.parts.filter(part => rig.parts[part.id]?.bone === bone.id);

  return section(
    bone.label,
    element('label', { className: 'mode-field' }, element('span', { textContent: 'Adı' }), name),
    bone.parent
      ? selectField({
          label: 'Bağlı olduğu kemik',
          value: bone.parent,
          options: possibleParents(rig, bone.id).map(item => [item.id, item.label]),
          onChange: parent => change({ parent }),
        })
      : null,
    element(
      'div',
      { className: 'mode-buttons' },
      button(
        'Yerini parçadan seç',
        () => start('joint', 'Bir deliğe, mile ya da düz yüze tıkla. Vazgeçmek için Esc.'),
        { attributes: { 'aria-pressed': String(session.picking === 'joint') }, dataset: { pick: 'joint' } },
      ),
      button('Parça bağla', () => start('parts', 'Bu kemiğe bağlanacak parçalara tıkla. Bitince Esc.'), {
        attributes: { 'aria-pressed': String(session.picking === 'parts') },
        dataset: { pick: 'parts' },
      }),
    ),
    element(
      'div',
      { className: 'animation-triple' },
      ...['X', 'Y', 'Z'].map((label, axis) =>
        numberField({
          label,
          unit: 'mm',
          value: bone.head[axis],
          onChange: value => change({ head: bone.head.map((old, at) => (at === axis ? (value ?? 0) : old)) }),
        }),
      ),
    ),
    selectField({
      label: 'Nasıl döner',
      value: bone.hinge ? 'hinge' : 'free',
      options: [
        ['hinge', 'Tek eksende, menteşe gibi'],
        ['free', 'Her yöne, bilye gibi'],
      ],
      onChange(value) {
        // Keys of the other kind of joint would mean nothing here
        const channel = value === 'hinge' ? 'turn' : 'angle';
        app.store.update(
          changeWork(work => ({
            rig: {
              ...work.rig,
              bones: work.rig.bones.map(item => {
                if (item.id !== bone.id) return item;
                const { hinge, ...rest } = item;
                return value === 'hinge' ? { ...rest, hinge: { axis: [0, 0, 1] } } : rest;
              }),
            },
            clips: clips.map(clip => {
              if (!clip.tracks[bone.id]?.[channel]) return clip;
              const { [bone.id]: gone, ...tracks } = clip.tracks;
              return { ...clip, tracks };
            }),
          })),
        );
      },
    }),
    bone.hinge
      ? selectField({
          label: 'Dönme ekseni',
          value: known?.[0] ?? 'own',
          options: [...AXES.map(([id, label]) => [id, label]), ...(known ? [] : [['own', 'Seçilen deliğin ekseni']])],
          onChange: value => setHinge({ axis: AXES.find(([id]) => id === value)[2] }),
        })
      : null,
    bone.hinge
      ? checkField({
          label: 'Dönmesini sınırla',
          checked: bone.hinge.min !== undefined,
          onChange: on => change({ hinge: on ? { ...bone.hinge, min: -90, max: 90 } : { axis: bone.hinge.axis } }),
        })
      : null,
    bone.hinge?.min === undefined
      ? null
      : element(
          'div',
          { className: 'animation-triple' },
          numberField({
            label: 'En az',
            unit: '°',
            value: bone.hinge.min,
            min: -360,
            max: 0,
            onChange: value => setHinge({ min: value ?? 0 }),
          }),
          numberField({
            label: 'En çok',
            unit: '°',
            value: bone.hinge.max,
            min: 0,
            max: 360,
            onChange: value => setHinge({ max: value ?? 0 }),
          }),
        ),
    element('p', {
      className: 'animation-parts',
      textContent: own.length ? `Bağlı parçalar: ${own.map(part => part.name).join(', ')}` : 'Bağlı parça yok',
    }),
    button('Kemiği sil', () => joints.changeRig(old => removeBone(old, bone.id)), { disabled: rig.bones.length < 2 }),
  );
}
