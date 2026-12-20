import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { calm } from './lib.js';
export { THREE };

// A 3D scene that draws only when something changed. Returns null without WebGL,
// and every page keeps the same information in ordinary HTML controls.
export function stage(el, o = {}) {
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: !!o.keep }); }
  catch { el.classList.add('no3d'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = o.tone ?? THREE.NeutralToneMapping;
  const cv = renderer.domElement; el.prepend(cv);
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', o.label || '3D view');
  const scene = new THREE.Scene();
  if (o.env !== 0) { scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = o.env ?? .55; }
  const camera = o.ortho ? new THREE.OrthographicCamera() : new THREE.PerspectiveCamera(o.fov ?? 32, 1, .1, 800);
  camera.position.set(...(o.pos ?? [6, 5, 9]));
  const target = new THREE.Vector3(...(o.target ?? [0, 0, 0])); camera.lookAt(target);
  const sun = new THREE.DirectionalLight(0xffffff, o.sunI ?? 2.2); sun.position.set(...(o.sun ?? [6, 10, 6])); sun.castShadow = true;
  const d = o.shadow ?? 8; Object.assign(sun.shadow.camera, { left: -d, right: d, top: d, bottom: -d, near: .1, far: d * 8 });
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02; scene.add(sun, sun.target);
  let dirty = true, seen = true, live = 0, controls = null;
  const ticks = new Set(), labels = [];
  if (o.orbit !== false) {
    controls = new OrbitControls(camera, cv); controls.target.copy(target);
    Object.assign(controls, { enableZoom: false, enablePan: false, enableDamping: !calm, minPolarAngle: o.minPolar ?? .2, maxPolarAngle: o.maxPolar ?? 1.45, minAzimuthAngle: o.minAz ?? -Infinity, maxAzimuthAngle: o.maxAz ?? Infinity });
    cv.style.touchAction = 'pan-y'; cv.tabIndex = 0; controls.addEventListener('change', () => dirty = true);
    cv.setAttribute('aria-label', (o.label || '3D view') + '. Drag, or use the arrow keys, to turn it.');
    cv.addEventListener('keydown', e => {
      const k = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.1], ArrowDown: [0, .1] }[e.key]; if (!k) return; e.preventDefault();
      const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      s.theta = Math.min(controls.maxAzimuthAngle, Math.max(controls.minAzimuthAngle, s.theta + k[0])); s.phi = Math.min(controls.maxPolarAngle, Math.max(controls.minPolarAngle, s.phi + k[1]));
      camera.position.setFromSpherical(s).add(controls.target); controls.update(); dirty = true;
    });
  }
  const size = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false);
    if (o.ortho) { const s = o.ortho({ w, h }); camera.left = -s * w / h / 2; camera.right = s * w / h / 2; camera.top = s / 2; camera.bottom = -s / 2; camera.near = .1; camera.far = 800; }
    else { camera.aspect = w / h; camera.fov = w / h < (o.narrow ?? 1) ? (o.fov ?? 32) * Math.min(1.9, (o.narrow ?? 1) / (w / h)) : o.fov ?? 32; }
    camera.updateProjectionMatrix(); dirty = true;
  };
  new ResizeObserver(size).observe(el); size();
  new IntersectionObserver(e => { seen = e[0].isIntersecting; dirty = true; }).observe(el);
  const v = new THREE.Vector3(), t0 = performance.now(); let last = t0;
  const loop = now => {
    requestAnimationFrame(loop); if (!seen || !el.clientWidth) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (controls?.enableDamping) controls.update();
    for (const f of ticks) if (f(dt, (now - t0) / 1000) === false) ticks.delete(f); else dirty = true;
    if (!dirty) return; dirty = false;
    renderer.render(scene, camera);
    for (const l of labels) {
      (l.at.isObject3D ? l.at.getWorldPosition(v) : v.copy(l.at)).project(camera);
      l.el.style.transform = `translate(-50%,-50%) translate(${((v.x + 1) / 2 * el.clientWidth).toFixed(1)}px,${((1 - v.y) / 2 * el.clientHeight).toFixed(1)}px)`;
    }
    el.dataset.ready = 1;
  };
  requestAnimationFrame(loop);
  const s = {
    scene, camera, renderer, controls, sun, el,
    draw: () => dirty = true, tick: f => (ticks.add(f), f), stop: f => ticks.delete(f),
    // Ease numbers: ease(600, k => …) with k running from 0 to 1.
    ease(ms, f, end) { if (calm) { f(1); end?.(); dirty = true; return; } const a = performance.now(); const g = () => { const k = Math.min(1, (performance.now() - a) / ms); f(k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2); if (k === 1) { end?.(); dirty = true; return false; } }; ticks.add(g); return g; },
    label(elm, at) { elm.style.position = 'absolute'; elm.style.left = elm.style.top = 0; labels.push({ el: elm, at }); dirty = true; },
    pick(objects, fn, hover) {
      const ray = new THREE.Raycaster(), p = new THREE.Vector2(); let down;
      const hit = e => { const r = cv.getBoundingClientRect(); p.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(p, camera); return ray.intersectObjects(typeof objects === 'function' ? objects() : objects, true)[0]; };
      cv.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
      cv.addEventListener('click', e => { if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; const h = hit(e); if (h) fn(h, e); });
      cv.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons) return; const h = hit(e); cv.style.cursor = h ? 'pointer' : 'grab'; hover?.(h); });
    }
  };
  return s;
}

export const mat = (color, rough = .7, metal = 0, more) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...more });
export function mesh(geo, m, x = 0, y = 0, z = 0, parent, shade = true) {
  const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = shade; o.receiveShadow = true; parent?.add(o); return o;
}
export const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const cyl = (a, b, h, n = 32) => new THREE.CylinderGeometry(a, b, h, n);
// Rounded slab, standing in the XY plane and centred on its depth.
export function slab(w, h, d, r, bevel = .02) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - bevel * 2), bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(d / 2 - bevel)); return g;
}
export function paint(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
