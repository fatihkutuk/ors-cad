// The skeleton inside a drawn figure that bends: which kind, which way it looks, and joints that can be dragged.

import { button, checkField, element, note, section, selectField } from '../../../shared/dom.js';
import { FACINGS, FIT_KINDS, fitPoints, fitSkeleton, movePoint, proposeFit } from '../../fit.js';
import { add, mix } from '../../math.js';
import { changeFigure, changeWork, createWork } from '../../project.js';
import { worldPose } from '../../skeleton.js';
import { boneTree } from '../bone-tree.js';
import { revisionsOf } from './model.js';

/** Dragging the joints of a fitted skeleton. A joint lands in the middle of the body under the pointer. */
export function createFitTools(app) {
  const { viewport, studio, session, bonesView } = app;
  const { THREE } = viewport;
  const group = new THREE.Group(); // dots for the ends that no bone begins at: finger tips, toes, crown
  viewport.helpers.add(group);
  const shape = new THREE.SphereGeometry(1, 14, 10);
  let ends = [];
  const isOpen = () => session.tab === 'skeleton' && Boolean(studio.work?.fit);

  function refresh(fit = studio.work?.fit) {
    group.clear();
    for (const dot of ends) dot.material.dispose();
    ends = [];
    if (!isOpen()) return;
    const color = getComputedStyle(viewport.renderer.domElement).getPropertyValue('--measure').trim() || '#3c4b5a';
    ends = fitPoints(fit)
      .filter(({ key }) => key.endsWith(':end'))
      .map(({ key, place }) => {
        const dot = new THREE.Mesh(
          shape,
          new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.7 }),
        );
        dot.position.set(...place);
        dot.renderOrder = 11;
        dot.userData.key = key;
        group.add(dot);
        return dot;
      });
  }
  const under = event => {
    if (!isOpen()) return null;
    return bonesView.at(event) ?? viewport.hit(event, ends)?.object.userData.key ?? null;
  };
  function showBones(fit) {
    const skeleton = fitSkeleton(fit);
    bonesView.show(skeleton);
    bonesView.pose(worldPose(skeleton));
    refresh(fit);
  }

  return {
    refresh,
    fitDots() {
      for (const dot of ends) dot.scale.setScalar(bonesView.dotSize(dot.position));
    },
    hover: event => Boolean(event) && under(event) !== null,
    hit(event) {
      const key = under(event);
      if (!key) return null;
      const { fit } = studio.work;
      const start = fitPoints(fit).find(point => point.key === key).place;
      const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(
        viewport.camera.getWorldDirection(new THREE.Vector3()),
        new THREE.Vector3(...start),
      );
      const onPlane = moved => {
        viewport.hit(moved, []);
        return viewport.ray.ray.intersectPlane(plane, new THREE.Vector3())?.toArray() ?? start;
      };
      const grip = onPlane(event);
      const placeOf = moved => {
        const through = app.figure.through(moved);
        const place = through
          ? mix(...through, 0.5)
          : add(
              start,
              onPlane(moved).map((value, axis) => value - grip[axis]),
            );
        return place.map(value => Math.round(value * 100) / 100);
      };
      let travelled = 0;
      let next = fit;
      return {
        move(moved) {
          travelled = Math.max(travelled, Math.hypot(moved.clientX - event.clientX, moved.clientY - event.clientY));
          if (travelled < 3) return;
          next = movePoint(fit, key, placeOf(moved));
          showBones(next);
        },
        end() {
          if (next !== fit) app.store.update(changeFigure({ fit: next }));
          studio.selectBone(studio.skeleton.index.has(key) ? key : null);
        },
        cancel: () => showBones(fit),
      };
    },
    dispose() {
      group.removeFromParent();
      shape.dispose();
    },
  };
}

export function fitPage(app) {
  const { store, studio } = app;
  const { fit, revisions = {} } = studio.work;
  const { parts, skipped } = studio.context;
  const set = changes => store.update(changeWork(work => ({ fit: { ...work.fit, ...changes } })));
  const again = (kind, facing) => store.update(changeFigure({ fit: proposeFit(parts, kind, facing) }));
  const missing = Object.keys(revisions).filter(id => !parts.some(part => part.id === id)).length;
  const changed = parts.filter(part => revisions[part.id] !== part.revision);

  return [
    element('h2', { textContent: 'İskelet' }),
    skipped.length ? note(`Hatalı olduğu için alınmayan parça: ${skipped.join(', ')}`, 'warning') : null,
    parts.length ? null : note('Tasarımda parça kalmadı. Hareketlerin duruyor.', 'warning'),
    parts.length && (missing || changed.length)
      ? element(
          'div',
          {},
          note(
            'Tasarımın iskelet kurulduktan sonra değişti. Noktaların hâlâ eklemlerin üstünde olduğuna bak.',
            'warning',
          ),
          button('Yerleri doğru', () => store.update(changeWork({ revisions: revisionsOf(parts) }))),
        )
      : null,
    note(
      'Noktaları figürün eklemlerine sürükle: omuz, dirsek, bilek, kalça, diz. Nokta bıraktığın yerde gövdenin ortasına oturur.',
    ),
    selectField({
      label: 'İskelet',
      value: fit.kind,
      options: FIT_KINDS,
      onChange(kind) {
        // Keys of the other skeleton name bones that are not there any more
        store.update(changeWork(({ revisions: kept }) => createWork('bending', { fit: proposeFit(parts, kind, fit.facing), revisions: kept }))); // prettier-ignore
      },
      hint: 'Değiştirince bu figürün hareketleri baştan başlar',
    }),
    fit.kind === 'chain'
      ? null
      : selectField({
          label: 'Yüzü hangi yana bakıyor',
          value: String(fit.facing),
          options: FACINGS.map(([id, label]) => [String(id), label]),
          onChange: value => again(fit.kind, Number(value)),
        }),
    fit.kind === 'chain'
      ? null
      : checkField({
          label: 'Sağ ve sol birlikte taşınsın',
          checked: fit.mirror,
          onChange: mirror => set({ mirror }),
        }),
    element(
      'div',
      { className: 'mode-buttons' },
      button('Yeniden öner', () => again(fit.kind, fit.facing)),
      button('Hareketlere geç', () => app.goTo('motion'), { className: 'is-primary' }),
    ),
    section('Kemikler', boneTree(app)),
  ];
}
