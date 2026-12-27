// 3B görünüm: tabla, ışık, parçaların ağları, ışın ve izdüşüm yardımcıları.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export let SELECTION = '#1769d2';
const THEME = {
  isOpen: {
    ground: '#e9edf1',
    plate: '#fbfcfd',
    thin: '#e3e8ec',
    thick: '#c6ced6',
    frame: '#8a97a5',
    selection: '#1769d2',
    edge: '#26323a',
  },
  dark: {
    ground: '#171b21',
    plate: '#1c222a',
    thin: '#2b333d',
    thick: '#3d4854',
    frame: '#5c6977',
    selection: '#65a5ff',
    edge: '#0c1116',
  },
};

export function setupScene(canvas) {
  let color = THEME.isOpen,
    size = null;
  const rn = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true });
  rn.setPixelRatio(Math.min(devicePixelRatio, 2));
  rn.localClippingEnabled = true;
  rn.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(color.ground);
  const cam = new THREE.PerspectiveCamera(32, 1, 1, 6000);
  cam.up.set(0, 0, 1);
  cam.position.set(120, -190, 135);
  const orb = new OrbitControls(cam, canvas);
  orb.target.set(0, 0, 8);
  orb.enableDamping = true;
  orb.dampingFactor = 0.18;
  orb.maxDistance = 2500;
  orb.minDistance = 8;
  orb.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE };
  scene.add(new THREE.HemisphereLight('#ffffff', '#b9c3c7', 2.5));
  const day = new THREE.DirectionalLight('#fff6ea', 2.1);
  day.position.set(-90, -130, 210);
  day.castShadow = true;
  day.shadow.mapSize.set(2048, 2048);
  Object.assign(day.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, far: 700 });
  day.shadow.bias = -0.0004;
  day.shadow.normalBias = 0.35;
  scene.add(day);
  const parts = new THREE.Group(),
    top = new THREE.Group(),
    plateGroup = new THREE.Group();
  scene.add(plateGroup, parts, top);
  const sectionD = new THREE.Plane(V(0, 1, 0), 0),
    setting = { section2d: false, overhang: false };
  let drawingSolid = null,
    dirty = true;
  const paint = () => {
    dirty = true;
  };
  orb.addEventListener('change', paint);

  function theme(name) {
    color = THEME[name] || THEME.isOpen;
    SELECTION = color.selection;
    scene.background.set(color.ground);
    if (size) setupPlate(...size);
    paint();
  }
  function setupPlate(x, y, rounded) {
    size = [x, y, rounded];
    const half = a => (rounded ? Math.sqrt(Math.max(0, (x * x) / 4 - a * a)) : null);
    release(plateGroup);
    plateGroup.clear();
    const t = new THREE.Mesh(
      rounded ? new THREE.CircleGeometry(x / 2, 96) : new THREE.PlaneGeometry(x, y),
      new THREE.MeshStandardMaterial({ color: color.plate, roughness: 1 }),
    );
    t.position.z = -0.08;
    t.receiveShadow = true;
    plateGroup.add(t);
    const thin = [],
      thick = [],
      track = (l, a) => l.push(...a);
    for (let i = -Math.floor(x / 20) * 10; i <= x / 2 + 0.01; i += 10)
      track(i % 50 ? thin : thick, [i, -(half(i) ?? y / 2), 0, i, half(i) ?? y / 2, 0]);
    for (let i = -Math.floor(y / 20) * 10; i <= y / 2 + 0.01; i += 10)
      track(i % 50 ? thin : thick, [-(half(i) ?? x / 2), i, 0, half(i) ?? x / 2, i, 0]);
    const frame = rounded
      ? Array.from({ length: 96 }, (_, i) =>
          [i, i + 1].flatMap(j => [(x / 2) * Math.cos((j * Math.PI) / 48), (x / 2) * Math.sin((j * Math.PI) / 48), 0]),
        ).flat()
      : [
          -x / 2,
          -y / 2,
          0,
          x / 2,
          -y / 2,
          0,
          x / 2,
          -y / 2,
          0,
          x / 2,
          y / 2,
          0,
          x / 2,
          y / 2,
          0,
          -x / 2,
          y / 2,
          0,
          -x / 2,
          y / 2,
          0,
          -x / 2,
          -y / 2,
          0,
        ];
    for (const [l, c] of [
      [thin, color.thin],
      [thick, color.thick],
      [frame, color.frame],
    ]) {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3));
      const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: c }));
      m.position.z = -0.04;
      plateGroup.add(m);
    }
    paint();
  }
  const release = o =>
    o.traverse(c => {
      c.geometry?.dispose();
      c.material?.dispose?.();
    });

  // --- parça ağları: geometri önbellekten, yalnız değişen parça yeniden kurulur
  const geo = new Map(),
    itsMesh = new Map();
  function getGeometry(K, no, m) {
    let g = geo.get(no);
    if (g) return g;
    const a = K.mesh(m),
      b = new THREE.BufferGeometry();
    b.setAttribute('position', new THREE.BufferAttribute(a.v, 3));
    b.setIndex(new THREE.BufferAttribute(a.u, 1));
    const edge = new THREE.EdgesGeometry(b, 28),
      y = toCreasedNormals(b, 0.5);
    y.computeBoundingBox();
    b.dispose();
    g = { y, edge };
    geo.set(no, g);
    return g;
  }
  const lineLayer = {};
  function makeMesh(g, d, { hole, selected, temporary }) {
    const c = setting.overhang && !hole; // saydam olur, içerideki kırmızı yer de görünür
    const m = new THREE.Mesh(
      g.y,
      new THREE.MeshStandardMaterial({
        color: hole ? '#7f9cbc' : d.color,
        roughness: 0.68,
        transparent: hole || temporary || c,
        opacity: temporary ? 0.7 : hole ? 0.42 : c ? 0.3 : 1,
        depthWrite: !hole && !c,
        side: setting.section2d ? THREE.DoubleSide : THREE.FrontSide,
        clippingPlanes: setting.section2d ? [sectionD] : [],
        clipShadows: true,
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      }),
    );
    if (selected) {
      m.material.emissive.set(SELECTION);
      m.material.emissiveIntensity = 0.07;
    }
    m.castShadow = !hole && !temporary && !c;
    m.receiveShadow = !hole;
    const n = g.edge.attributes.position.count;
    m.add(
      new THREE.LineSegments(
        g.edge,
        new THREE.LineBasicMaterial({
          color: selected ? SELECTION : hole ? '#4a6787' : color.edge,
          transparent: true,
          opacity: n > 9000 ? (selected ? 0.25 : 0.07) : selected ? 1 : 0.38,
          clippingPlanes: setting.section2d ? [sectionD] : [],
        }),
      ),
    );
    m.userData = { id: d.id };
    m.matrixAutoUpdate = false;
    return m;
  }
  function plug(m) {
    m.parent?.remove(m);
    m.material.dispose();
    m.children.forEach(c => c.material.dispose());
  }
  // Desteksiz çıkıntılar: birleşimden hesaplanan üçgenler. Parça değişince yenisi gelene kadar gizlenir.
  const overhangMaterial = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ color: '#d0230f', side: THREE.DoubleSide, clippingPlanes: [] }),
  );
  overhangMaterial.visible = false;
  scene.add(overhangMaterial);
  let hasOverhang = false,
    lastTrace = '',
    overhangTrace = '';
  function drawOverhang(p) {
    overhangMaterial.geometry.dispose();
    overhangMaterial.geometry = new THREE.BufferGeometry();
    if (p?.length) overhangMaterial.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3));
    hasOverhang = !!p?.length;
    overhangTrace = lastTrace;
    viewOverhang();
  }
  function viewOverhang() {
    overhangMaterial.visible = setting.overhang && hasOverhang && overhangTrace === lastTrace;
    overhangMaterial.material.clippingPlanes = setting.section2d ? [sectionD] : [];
    paint();
  }
  // liste: [{ d, m, no, secili }]
  function drawPart(K, list) {
    const var_ = new Set(),
      lug = new Set();
    lastTrace = list.map(l => `${l.d.id}:${l.no}:${l.d.operation || ''}`).join();
    viewOverhang();
    for (const { d, m, no, selected } of list) {
      const hole = d.operation === 'hole',
        signature = [no, selected, d.color, hole, setting.section2d, setting.overhang, SELECTION].join('|');
      var_.add(d.id);
      lug.add(no);
      const e = itsMesh.get(d.id);
      if (e?.signature === signature) {
        e.m.matrix.identity();
        e.m.matrixWorldNeedsUpdate = true;
        continue;
      }
      if (e) plug(e.m);
      const y = makeMesh(getGeometry(K, no, m), d, { hole, selected });
      parts.add(y);
      itsMesh.set(d.id, { m: y, signature });
    }
    for (const [id, e] of itsMesh)
      if (!var_.has(id)) {
        plug(e.m);
        itsMesh.delete(id);
      }
    if (geo.size > lug.size + 60)
      for (const [no, g] of geo)
        if (!lug.has(no)) {
          g.y.dispose();
          g.edge.dispose();
          geo.delete(no);
        }
    paint();
  }
  const previewIt = (id, mat) => {
    const e = itsMesh.get(id);
    if (e) {
      overhangMaterial.visible = false;
      e.m.matrix.copy(mat);
      e.m.matrixWorldNeedsUpdate = true;
      paint();
    }
  };

  // Hareket: yalnız ağların matrisi oynar, listede olmayan yerinde durur
  function playIt(l) {
    for (const [id, e] of itsMesh) {
      const q = l.get(id);
      if (q) e.m.matrix.fromArray(q);
      else e.m.matrix.identity();
      e.m.matrixWorldNeedsUpdate = true;
    }
    overhangMaterial.visible = false;
    paint();
  }
  // Çalışırken içi görünsün diye duran parçaları saydamlaştırır; null eski haline döndürür
  function transparent(l) {
    for (const [id, e] of itsMesh) {
      const m = e.m.material,
        s = !!l?.has(id);
      if (e.m.userData.tally === undefined)
        e.m.userData.tally = [m.transparent, m.opacity, m.depthWrite, e.m.castShadow];
      const o = e.m.userData.tally;
      m.transparent = s || o[0];
      m.opacity = s ? 0.22 : o[1];
      m.depthWrite = !s && o[2];
      e.m.castShadow = !s && o[3];
      m.needsUpdate = true;
    }
    paint();
  }
  const show = (id, v) => {
    const e = itsMesh.get(id);
    if (e) e.m.visible = v;
  };

  // --- fare
  const raycaster = new THREE.Raycaster(),
    box = () => canvas.getBoundingClientRect();
  const rayAt = e => {
    const r = box();
    raycaster.setFromCamera(
      new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2),
      cam,
    );
    return raycaster.ray;
  };
  function hitTest(e, except) {
    rayAt(e);
    parts.updateMatrixWorld(true);
    const l = raycaster
      .intersectObjects(parts.children, false)
      .filter(
        q => !except?.has(q.object.userData.id) && (!setting.section2d || sectionD.distanceToPoint(q.point) >= 0),
      );
    const q = l[0];
    if (!q) return null;
    return {
      id: q.object.userData.id,
      point: q.point.clone(),
      normal: q.face.normal.clone().transformDirection(q.object.matrixWorld),
      triangle: ['a', 'b', 'c'].map(k =>
        V().fromBufferAttribute(q.object.geometry.attributes.position, q.face[k]).applyMatrix4(q.object.matrixWorld),
      ),
    };
  }
  const plane = (e, n, p) => rayAt(e).intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, p), V());
  // Farenin ışınına en yakın eksen noktası: eksen boyunca kaç mm
  function onAxis(e, p, a) {
    const r = rayAt(e),
      w = V().subVectors(p, r.origin),
      b = a.dot(r.direction),
      d = a.dot(w),
      f = r.direction.dot(w),
      q = 1 - b * b;
    return q < 1e-4 ? null : (b * f - d) / q;
  }
  const projection = v => {
    const p = v.clone().project(cam);
    return [((p.x + 1) / 2) * canvas.clientWidth, ((1 - p.y) / 2) * canvas.clientHeight, p.z];
  };
  const pxmm = p => {
    const h = 2 * Math.tan((cam.fov * Math.PI) / 360) * cam.position.distanceTo(p);
    return h / canvas.clientHeight;
  };

  // --- kamera
  let flight = null;
  function flyTo(target, location, duration = 260) {
    if (!duration) {
      orb.target.copy(target);
      cam.position.copy(location);
      orb.update();
      paint();
      return;
    }
    flight = {
      t0: performance.now(),
      duration,
      h0: orb.target.clone(),
      k0: cam.position.clone(),
      h: target.clone(),
      k: location.clone(),
    };
    paint();
  }
  const DIRECTIONS = {
    iso: [0.52, -0.78, 0.56],
    top: [0, -0.0001, 1],
    bottom: [0, -0.0001, -1],
    front: [0, -1, 0.0001],
    rear: [0, 1, 0.0001],
    right: [1, 0, 0.0001],
    left: [-1, 0, 0.0001],
  };
  function look(direction, boxB, duration) {
    const c = boxB.getCenter(V()),
      r = Math.max(boxB.getSize(V()).length() / 2, 14),
      y = Array.isArray(direction)
        ? V(...direction)
        : direction
          ? V(...DIRECTIONS[direction])
          : cam.position.clone().sub(orb.target),
      a = Math.min(1, canvas.clientWidth / canvas.clientHeight);
    flyTo(
      c,
      c.clone().add(y.normalize().multiplyScalar((r / Math.tan((cam.fov * Math.PI) / 360) / a) * 1.32)),
      duration,
    );
  }
  /** Görünümü hedefin çevresinde çevirir (radyan). Üstten ve alttan taşmaz */
  function rotateVector(horizontal, vertical) {
    flight = null;
    const y = cam.position.clone().sub(orb.target),
      r = y.length(),
      a = Math.atan2(y.y, y.x) + horizontal,
      d = Math.min(Math.PI - 1e-4, Math.max(1e-4, Math.acos(Math.max(-1, Math.min(1, y.z / r))) + vertical));
    cam.position
      .set(Math.sin(d) * Math.cos(a), Math.sin(d) * Math.sin(a), Math.cos(d))
      .multiplyScalar(r)
      .add(orb.target);
    orb.dispatchEvent({ type: 'start' });
    orb.update();
    paint();
  }
  const scaleBy = k => {
    const y = cam.position.clone().sub(orb.target).multiplyScalar(k);
    flyTo(orb.target.clone(), orb.target.clone().add(y), 160);
  };

  const after = []; // her çizimden önce çalışanlar (etiketler, küp)
  function loop(t) {
    if (flight) {
      const q = Math.min(1, (performance.now() - flight.t0) / flight.duration),
        s = 1 - (1 - q) ** 3,
        travel = flight.k0.distanceTo(flight.h0) * (1 - s) + flight.k.distanceTo(flight.h) * s;
      orb.target.lerpVectors(flight.h0, flight.h, s);
      const a = flight.k0.clone().sub(flight.h0).normalize(),
        b = flight.k.clone().sub(flight.h).normalize(),
        qt = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(a, b), s);
      cam.position.copy(orb.target).add(a.applyQuaternion(qt).multiplyScalar(travel));
      if (q >= 1) {
        cam.position.copy(flight.k);
        flight = null;
      }
      dirty = true;
    }
    orb.update();
    if (!dirty) return;
    dirty = false;
    cam.updateMatrixWorld();
    for (const f of after) f();
    rn.render(scene, drawingSolid || cam);
  }
  // Eskiz çizerken: düzleme dik, paralel izdüşüm. d: { o, x, y, n }, k: düzlemdeki [sol, sağ, üst, alt]; null: eski görünüme döner
  function viewDrawing(d, k) {
    day.castShadow = !d;
    if (!d) {
      drawingSolid = null;
      paint();
      return;
    }
    drawingSolid ||= new THREE.OrthographicCamera();
    const o = V(...d.o);
    drawingSolid.position.copy(o).addScaledVector(V(...d.n), 3000);
    drawingSolid.matrixAutoUpdate = false;
    drawingSolid.matrix.makeBasis(V(...d.x), V(...d.y), V(...d.n)).setPosition(drawingSolid.position);
    drawingSolid.matrixWorldNeedsUpdate = true;
    Object.assign(drawingSolid, { left: k[0], right: k[1], top: k[2], bottom: k[3], near: 1, far: 7000 });
    drawingSolid.updateProjectionMatrix();
    paint();
  }
  new ResizeObserver(() => {
    const w = canvas.parentElement.clientWidth,
      h = canvas.parentElement.clientHeight;
    if (!w || !h) return;
    rn.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    paint();
  }).observe(canvas.parentElement);
  rn.setAnimationLoop(loop);
  return {
    rn,
    scene,
    cam,
    orb,
    top,
    parts,
    setting,
    sectionD,
    paint,
    theme,
    setupPlate,
    drawPart,
    previewIt,
    playIt,
    transparent,
    show,
    getGeometry,
    drawOverhang,
    makeMesh,
    plug,
    release,
    rayAt,
    hitTest,
    plane,
    onAxis,
    projection,
    pxmm,
    flyTo,
    look,
    rotateVector,
    scaleBy,
    after,
    viewDrawing,
  };
}
