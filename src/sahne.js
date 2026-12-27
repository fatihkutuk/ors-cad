// 3B görünüm: tabla, ışık, parçaların ağları, ışın ve izdüşüm yardımcıları.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export let SECIM = '#1769d2';
const TEMA = { acik: { zemin: '#e9edf1', tabla: '#fbfcfd', ince: '#e3e8ec', kalin: '#c6ced6', cerceve: '#8a97a5', secim: '#1769d2', kenar: '#26323a' }, koyu: { zemin: '#171b21', tabla: '#1c222a', ince: '#2b333d', kalin: '#3d4854', cerceve: '#5c6977', secim: '#65a5ff', kenar: '#0c1116' } };

export function sahneKur(tuval) {
  let renk = TEMA.acik, olcu = null;
  const rn = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, preserveDrawingBuffer: true });
  rn.setPixelRatio(Math.min(devicePixelRatio, 2)); rn.localClippingEnabled = true; rn.shadowMap.enabled = true;
  const sahne = new THREE.Scene(); sahne.background = new THREE.Color(renk.zemin);
  const kam = new THREE.PerspectiveCamera(32, 1, 1, 6000); kam.up.set(0, 0, 1); kam.position.set(120, -190, 135);
  const orb = new OrbitControls(kam, tuval); orb.target.set(0, 0, 8); orb.enableDamping = true; orb.dampingFactor = .18; orb.maxDistance = 2500; orb.minDistance = 8;
  orb.mouseButtons = { LEFT: null, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.ROTATE };
  sahne.add(new THREE.HemisphereLight('#ffffff', '#b9c3c7', 2.5));
  const gun = new THREE.DirectionalLight('#fff6ea', 2.1); gun.position.set(-90, -130, 210); gun.castShadow = true; gun.shadow.mapSize.set(2048, 2048);
  Object.assign(gun.shadow.camera, { left: -190, right: 190, top: 190, bottom: -190, far: 700 }); gun.shadow.bias = -.0004; gun.shadow.normalBias = .35; sahne.add(gun);
  const parcalar = new THREE.Group(), ust = new THREE.Group(), tablaG = new THREE.Group(); sahne.add(tablaG, parcalar, ust);
  const kesitD = new THREE.Plane(V(0, 1, 0), 0), ayar = { kesit: false, cikinti: false };
  let cizimK = null, kirli = true; const boya = () => { kirli = true; }; orb.addEventListener('change', boya);

  function tema(ad) { renk = TEMA[ad] || TEMA.acik; SECIM = renk.secim; sahne.background.set(renk.zemin); if (olcu) tablaKur(...olcu); boya(); }
  function tablaKur(x, y, yuvarlak) {
    olcu = [x, y, yuvarlak]; const yari = a => yuvarlak ? Math.sqrt(Math.max(0, x * x / 4 - a * a)) : null;
    birak(tablaG); tablaG.clear();
    const t = new THREE.Mesh(yuvarlak ? new THREE.CircleGeometry(x / 2, 96) : new THREE.PlaneGeometry(x, y), new THREE.MeshStandardMaterial({ color: renk.tabla, roughness: 1 })); t.position.z = -.08; t.receiveShadow = true; tablaG.add(t);
    const ince = [], kalin = [], hat = (l, a) => l.push(...a);
    for (let i = -Math.floor(x / 20) * 10; i <= x / 2 + .01; i += 10) hat(i % 50 ? ince : kalin, [i, -(yari(i) ?? y / 2), 0, i, yari(i) ?? y / 2, 0]);
    for (let i = -Math.floor(y / 20) * 10; i <= y / 2 + .01; i += 10) hat(i % 50 ? ince : kalin, [-(yari(i) ?? x / 2), i, 0, yari(i) ?? x / 2, i, 0]);
    const cerceve = yuvarlak ? Array.from({ length: 96 }, (_, i) => [i, i + 1].flatMap(j => [x / 2 * Math.cos(j * Math.PI / 48), x / 2 * Math.sin(j * Math.PI / 48), 0])).flat() : [-x / 2, -y / 2, 0, x / 2, -y / 2, 0, x / 2, -y / 2, 0, x / 2, y / 2, 0, x / 2, y / 2, 0, -x / 2, y / 2, 0, -x / 2, y / 2, 0, -x / 2, -y / 2, 0];
    for (const [l, c] of [[ince, renk.ince], [kalin, renk.kalin], [cerceve, renk.cerceve]]) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: c })); m.position.z = -.04; tablaG.add(m); }
    boya();
  }
  const birak = o => o.traverse(c => { c.geometry?.dispose(); c.material?.dispose?.(); });

  // --- parça ağları: geometri önbellekten, yalnız değişen parça yeniden kurulur
  const geo = new Map(), agi = new Map();
  function geoAl(K, no, m) {
    let g = geo.get(no); if (g) return g;
    const a = K.ag(m), b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(a.v, 3)); b.setIndex(new THREE.BufferAttribute(a.u, 1));
    const kenar = new THREE.EdgesGeometry(b, 28), y = toCreasedNormals(b, .5); y.computeBoundingBox(); b.dispose(); g = { y, kenar }; geo.set(no, g); return g;
  }
  const cizgiKatmani = {};
  function agYap(g, d, { delik, secili, gecici }) {
    const c = ayar.cikinti && !delik; // saydam olur, içerideki kırmızı yer de görünür
    const m = new THREE.Mesh(g.y, new THREE.MeshStandardMaterial({ color: delik ? '#7f9cbc' : d.renk, roughness: .68, transparent: delik || gecici || c, opacity: gecici ? .7 : delik ? .42 : c ? .3 : 1, depthWrite: !delik && !c, side: ayar.kesit ? THREE.DoubleSide : THREE.FrontSide, clippingPlanes: ayar.kesit ? [kesitD] : [], clipShadows: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }));
    if (secili) { m.material.emissive.set(SECIM); m.material.emissiveIntensity = .07; }
    m.castShadow = !delik && !gecici && !c; m.receiveShadow = !delik; const n = g.kenar.attributes.position.count;
    m.add(new THREE.LineSegments(g.kenar, new THREE.LineBasicMaterial({ color: secili ? SECIM : delik ? '#4a6787' : renk.kenar, transparent: true, opacity: n > 9000 ? (secili ? .25 : .07) : secili ? 1 : .38, clippingPlanes: ayar.kesit ? [kesitD] : [] })));
    m.userData = { id: d.id }; m.matrixAutoUpdate = false; return m;
  }
  function sok(m) { m.parent?.remove(m); m.material.dispose(); m.children.forEach(c => c.material.dispose()); }
  // Desteksiz çıkıntılar: birleşimden hesaplanan üçgenler. Parça değişince yenisi gelene kadar gizlenir.
  const cikintiM = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ color: '#d0230f', side: THREE.DoubleSide, clippingPlanes: [] })); cikintiM.visible = false; sahne.add(cikintiM); let cikintiVar = false, sonIz = '', cikintiIz = '';
  function cikintiCiz(p) { cikintiM.geometry.dispose(); cikintiM.geometry = new THREE.BufferGeometry(); if (p?.length) cikintiM.geometry.setAttribute('position', new THREE.BufferAttribute(p, 3)); cikintiVar = !!p?.length; cikintiIz = sonIz; cikintiGor(); }
  function cikintiGor() { cikintiM.visible = ayar.cikinti && cikintiVar && cikintiIz === sonIz; cikintiM.material.clippingPlanes = ayar.kesit ? [kesitD] : []; boya(); }
  // liste: [{ d, m, no, secili }]
  function parcaCiz(K, liste) {
    const var_ = new Set(), kul = new Set(); sonIz = liste.map(l => `${l.d.id}:${l.no}:${l.d.islem || ''}`).join(); cikintiGor();
    for (const { d, m, no, secili } of liste) {
      const delik = d.islem === 'delik', imza = [no, secili, d.renk, delik, ayar.kesit, ayar.cikinti, SECIM].join('|'); var_.add(d.id); kul.add(no);
      const e = agi.get(d.id); if (e?.imza === imza) { e.m.matrix.identity(); e.m.matrixWorldNeedsUpdate = true; continue; }
      if (e) sok(e.m); const y = agYap(geoAl(K, no, m), d, { delik, secili }); parcalar.add(y); agi.set(d.id, { m: y, imza });
    }
    for (const [id, e] of agi) if (!var_.has(id)) { sok(e.m); agi.delete(id); }
    if (geo.size > kul.size + 60) for (const [no, g] of geo) if (!kul.has(no)) { g.y.dispose(); g.kenar.dispose(); geo.delete(no); }
    boya();
  }
  const onizle = (id, mat) => { const e = agi.get(id); if (e) { cikintiM.visible = false; e.m.matrix.copy(mat); e.m.matrixWorldNeedsUpdate = true; boya(); } };

  // Hareket: yalnız ağların matrisi oynar, listede olmayan yerinde durur
  function oynat(l) { for (const [id, e] of agi) { const q = l.get(id); if (q) e.m.matrix.fromArray(q); else e.m.matrix.identity(); e.m.matrixWorldNeedsUpdate = true; } cikintiM.visible = false; boya(); }
  // Çalışırken içi görünsün diye duran parçaları saydamlaştırır; null eski haline döndürür
  function saydam(l) { for (const [id, e] of agi) { const m = e.m.material, s = !!l?.has(id); if (e.m.userData.say === undefined) e.m.userData.say = [m.transparent, m.opacity, m.depthWrite, e.m.castShadow]; const o = e.m.userData.say; m.transparent = s || o[0]; m.opacity = s ? .22 : o[1]; m.depthWrite = !s && o[2]; e.m.castShadow = !s && o[3]; m.needsUpdate = true; } boya(); }
  const goster = (id, v) => { const e = agi.get(id); if (e) e.m.visible = v; };

  // --- fare
  const isinci = new THREE.Raycaster(), kutu = () => tuval.getBoundingClientRect();
  const isin = e => { const r = kutu(); isinci.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), kam); return isinci.ray; };
  function vur(e, haric) {
    isin(e); parcalar.updateMatrixWorld(true); const l = isinci.intersectObjects(parcalar.children, false).filter(q => !haric?.has(q.object.userData.id) && (!ayar.kesit || kesitD.distanceToPoint(q.point) >= 0)); const q = l[0]; if (!q) return null;
    return { id: q.object.userData.id, nokta: q.point.clone(), normal: q.face.normal.clone().transformDirection(q.object.matrixWorld), ucgen: ['a', 'b', 'c'].map(k => V().fromBufferAttribute(q.object.geometry.attributes.position, q.face[k]).applyMatrix4(q.object.matrixWorld)) };
  }
  const duzlem = (e, n, p) => isin(e).intersectPlane(new THREE.Plane().setFromNormalAndCoplanarPoint(n, p), V());
  // Farenin ışınına en yakın eksen noktası: eksen boyunca kaç mm
  function eksendeki(e, p, a) { const r = isin(e), w = V().subVectors(p, r.origin), b = a.dot(r.direction), d = a.dot(w), f = r.direction.dot(w), q = 1 - b * b; return q < 1e-4 ? null : (b * f - d) / q; }
  const izdusum = v => { const p = v.clone().project(kam); return [(p.x + 1) / 2 * tuval.clientWidth, (1 - p.y) / 2 * tuval.clientHeight, p.z]; };
  const pxmm = p => { const h = 2 * Math.tan(kam.fov * Math.PI / 360) * kam.position.distanceTo(p); return h / tuval.clientHeight; };

  // --- kamera
  let ucus = null;
  function ucur(hedef, konum, sure = 260) { if (!sure) { orb.target.copy(hedef); kam.position.copy(konum); orb.update(); boya(); return; } ucus = { t0: performance.now(), sure, h0: orb.target.clone(), k0: kam.position.clone(), h: hedef.clone(), k: konum.clone() }; boya(); }
  const YON = { iso: [.52, -.78, .56], ust: [0, -.0001, 1], alt: [0, -.0001, -1], on: [0, -1, .0001], arka: [0, 1, .0001], sag: [1, 0, .0001], sol: [-1, 0, .0001] };
  function bak(yon, kutuB, sure) {
    const c = kutuB.getCenter(V()), r = Math.max(kutuB.getSize(V()).length() / 2, 14), y = Array.isArray(yon) ? V(...yon) : yon ? V(...YON[yon]) : kam.position.clone().sub(orb.target), a = Math.min(1, tuval.clientWidth / tuval.clientHeight);
    ucur(c, c.clone().add(y.normalize().multiplyScalar(r / Math.tan(kam.fov * Math.PI / 360) / a * 1.32)), sure);
  }
  /** Görünümü hedefin çevresinde çevirir (radyan). Üstten ve alttan taşmaz */
  function cevir(yatay, dikey) { ucus = null; const y = kam.position.clone().sub(orb.target), r = y.length(), a = Math.atan2(y.y, y.x) + yatay, d = Math.min(Math.PI - 1e-4, Math.max(1e-4, Math.acos(Math.max(-1, Math.min(1, y.z / r))) + dikey)); kam.position.set(Math.sin(d) * Math.cos(a), Math.sin(d) * Math.sin(a), Math.cos(d)).multiplyScalar(r).add(orb.target); orb.dispatchEvent({ type: 'start' }); orb.update(); boya(); }
  const olcekle = k => { const y = kam.position.clone().sub(orb.target).multiplyScalar(k); ucur(orb.target.clone(), orb.target.clone().add(y), 160); };

  const sonra = []; // her çizimden önce çalışanlar (etiketler, küp)
  function dongu(t) {
    if (ucus) { const q = Math.min(1, (performance.now() - ucus.t0) / ucus.sure), s = 1 - (1 - q) ** 3, mes = ucus.k0.distanceTo(ucus.h0) * (1 - s) + ucus.k.distanceTo(ucus.h) * s; orb.target.lerpVectors(ucus.h0, ucus.h, s); const a = ucus.k0.clone().sub(ucus.h0).normalize(), b = ucus.k.clone().sub(ucus.h).normalize(), qt = new THREE.Quaternion().slerp(new THREE.Quaternion().setFromUnitVectors(a, b), s); kam.position.copy(orb.target).add(a.applyQuaternion(qt).multiplyScalar(mes)); if (q >= 1) { kam.position.copy(ucus.k); ucus = null; } kirli = true; }
    orb.update(); if (!kirli) return; kirli = false; kam.updateMatrixWorld(); for (const f of sonra) f(); rn.render(sahne, cizimK || kam);
  }
  // Eskiz çizerken: düzleme dik, paralel izdüşüm. d: { o, x, y, n }, k: düzlemdeki [sol, sağ, üst, alt]; null: eski görünüme döner
  function cizimBak(d, k) {
    gun.castShadow = !d; if (!d) { cizimK = null; boya(); return; } cizimK ||= new THREE.OrthographicCamera(); const o = V(...d.o); cizimK.position.copy(o).addScaledVector(V(...d.n), 3000); cizimK.matrixAutoUpdate = false; cizimK.matrix.makeBasis(V(...d.x), V(...d.y), V(...d.n)).setPosition(cizimK.position); cizimK.matrixWorldNeedsUpdate = true; Object.assign(cizimK, { left: k[0], right: k[1], top: k[2], bottom: k[3], near: 1, far: 7000 }); cizimK.updateProjectionMatrix(); boya();
  }
  new ResizeObserver(() => { const w = tuval.parentElement.clientWidth, h = tuval.parentElement.clientHeight; if (!w || !h) return; rn.setSize(w, h, false); kam.aspect = w / h; kam.updateProjectionMatrix(); boya(); }).observe(tuval.parentElement);
  rn.setAnimationLoop(dongu);
  return { rn, sahne, kam, orb, ust, parcalar, ayar, kesitD, boya, tema, tablaKur, parcaCiz, onizle, oynat, saydam, goster, geoAl, cikintiCiz, agYap, sok, birak, isin, vur, duzlem, eksendeki, izdusum, pxmm, ucur, bak, cevir, olcekle, sonra, cizimBak };
}
