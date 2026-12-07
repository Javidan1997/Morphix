import '@fontsource-variable/geist';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { AERO, CALIPERS, FINISHES, PAINTS, RIMS, loadCar } from './car.js';
import './style.css';

const $ = (s, el = document) => el.querySelector(s);
const params = new URLSearchParams(location.search);

// ------------------------------------------------------------------ state (shareable via ?b=)
const ENVS = {
  studio: { name: 'Studio', top: '#24262b', bottom: '#0b0c0e', floor: '#0d0e10', floorOpacity: .88, key: 1.6, env: .85, exposure: .95, bloom: 2.4, lights: false },
  neon: { name: 'Neon night', top: '#0a0716', bottom: '#020205', floor: '#06060a', floorOpacity: .66, key: .25, env: .8, exposure: 1, bloom: 1.05, lights: true },
  daylight: { name: 'Daylight', top: '#dcd9d2', bottom: '#b9b4aa', floor: '#c3beb3', floorOpacity: .93, key: 2.6, env: .9, exposure: .82, bloom: 2, lights: false },
};
const KEYS = ['paint', 'finish', 'rims', 'caliper', 'aero', 'env'];
const state = { paint: 'yellow', finish: 'gloss', rims: 'black', caliper: 'red', aero: 'stock', env: 'studio', drop: 0, poke: 0, tint: .6, lights: false, explode: 0, view: 'hero' };
const OPTIONS = { paint: PAINTS, finish: FINISHES, rims: RIMS, caliper: CALIPERS, aero: AERO, env: ENVS };
(params.get('b') || '').split('.').forEach((v, i) => { if (v && OPTIONS[KEYS[i]]?.[v]) state[KEYS[i]] = v; });
if (params.has('drop')) state.drop = Math.max(-60, Math.min(0, +params.get('drop') || 0));
state.lights = ENVS[state.env].lights;

// ------------------------------------------------------------------ DOM
const app = document.getElementById('motor-root');
const seg = (key, table) => `<div class="m-seg">${Object.entries(table).map(([id, o]) => `<button data-set="${key}" data-id="${id}" aria-label="${o.name}">${o.name}</button>`).join('')}</div>`;
const dots = (key, table) => `<div class="m-swatches">${Object.entries(table).map(([id, o]) => `<button class="m-dot" data-set="${key}" data-id="${id}" aria-label="${o.name}" style="--c:${o.color}"><span>${o.name}</span></button>`).join('')}</div>`;
app.innerHTML = `
<header class="m-top">
  <a class="m-brand" href="/" aria-label="Configuro home"><b>MOTOR 02</b><span>911 Carrera 4S tuning studio</span></a>
  <div class="m-top-r">
    <div class="m-price" aria-live="polite"><span>Your build</span><b>$0</b></div>
    <button class="m-share" aria-label="Share build">Share</button>
  </div>
</header>
<main class="m-stage">
  <canvas class="m-canvas" aria-label="3D car. Drag to orbit."></canvas>
  <div class="m-load"><b>MOTOR 02</b><i><s></s></i><span>Loading the car</span></div>
  <div class="m-pick" aria-live="polite"><span class="m-pick-k"></span><b class="m-pick-v"></b></div>
  <div class="m-views" role="toolbar" aria-label="Camera">
    ${['hero', 'front', 'side', 'rear', 'wheel', 'top'].map((v, i) => `<button data-view="${v}" class="${i ? '' : 'is-on'}" aria-label="${v} view">${v[0].toUpperCase() + v.slice(1)}</button>`).join('')}
    <button data-spin aria-label="360-degree spin">360°</button>
  </div>
</main>
<aside class="m-panel">
  <nav class="m-tabs" role="tablist">
    ${['paint', 'wheels', 'aero', 'stance', 'scene'].map((t, i) => `<button role="tab" data-tab="${t}" class="${i ? '' : 'is-on'}" aria-label="${t} tab">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}
  </nav>
  <section data-pane="paint" class="is-on">
    <h2>Paint <small>every colour · always $0</small></h2>
    ${dots('paint', PAINTS)}
    <h3>Finish</h3>${seg('finish', FINISHES)}
    <h3>Window tint</h3><input class="m-range" data-range="tint" type="range" min="0" max="1" step=".01" value="${state.tint}" aria-label="Window tint">
  </section>
  <section data-pane="wheels">
    <h2>Wheels <small>20" centre-lock look</small></h2>
    <h3>Rim finish</h3>${dots('rims', RIMS)}
    <h3>Calipers</h3>${dots('caliper', CALIPERS)}
  </section>
  <section data-pane="aero">
    <h2>Aero <small>carbon · generated in code</small></h2>
    <div class="m-cards">${Object.entries(AERO).map(([id, a]) => `<button class="m-card" data-set="aero" data-id="${id}" aria-label="${a.name}"><b>${a.name}</b><small>${{ stock: 'Clean factory lines', street: 'Swan-neck wing, splitter, skirts', track: 'Two-tier GT wing, splitter with fences' }[id]}</small><em>$0</em></button>`).join('')}</div>
  </section>
  <section data-pane="stance">
    <h2>Stance <small>coilovers · spacers</small></h2>
    <h3>Ride height <output class="m-out" data-out="drop">0 mm</output></h3><input class="m-range" data-range="drop" type="range" min="-60" max="0" step="1" value="${state.drop}" aria-label="Ride height">
    <h3>Wheel fitment <output class="m-out" data-out="poke">0 mm</output></h3><input class="m-range" data-range="poke" type="range" min="0" max="30" step="1" value="${state.poke}" aria-label="Wheel fitment">
    <h3>Exploded view</h3><input class="m-range" data-range="explode" type="range" min="0" max="1" step=".005" value="0" aria-label="Exploded view">
  </section>
  <section data-pane="scene">
    <h2>Scene <small>light it your way</small></h2>
    ${seg('env', ENVS)}
    <h3>Lights</h3><div class="m-seg"><button data-lights="1" aria-label="Lights on">On</button><button data-lights="0" aria-label="Lights off">Off</button></div>
  </section>
  <p class="m-note">Independent fan-made demo by Configuro. Not affiliated with or endorsed by Porsche AG. 3D model: “(FREE) Porsche 911 Carrera 4S” by <a href="https://sketchfab.com/karolmiklas" rel="noopener" target="_blank">Karol Miklas</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noopener" target="_blank">CC BY-SA 4.0</a>, modified (badges removed, aero kit added, compressed).</p>
</aside>`;
if (params.has('clean')) document.body.classList.add('is-clean');
const ui = { canvas: $('.m-canvas'), load: $('.m-load'), bar: $('.m-load s'), pick: $('.m-pick'), spin: $('[data-spin]') };

// ------------------------------------------------------------------ renderer + scene
const renderer = new THREE.WebGLRenderer({ canvas: ui.canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);

/** Studio environments: emissive softboxes in a dark room, baked to a PMREM so the paint gets long clean highlights. */
function envMap(kind) {
  if (kind === 'daylight') return pmrem.fromScene(new RoomEnvironment(), .04).texture;
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(40, 20, 40), new THREE.MeshBasicMaterial({ color: kind === 'neon' ? '#030208' : '#0c0d10', side: THREE.BackSide })));
  const box = (w, h, d, x, y, z, color, k = 1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) })); m.position.set(x, y, z); s.add(m); };
  if (kind === 'neon') {
    box(30, .25, .6, 0, 8, -6, '#ff2bd6', 7); box(30, .25, .6, 0, 8, 6, '#21d4ff', 7);
    box(.4, 6, 24, -14, 3, 0, '#7a3cff', 3); box(.4, 6, 24, 14, 3, 0, '#ff2bd6', 3);
    box(20, .2, .3, 0, 1, -16, '#21d4ff', 6); box(20, .2, .3, 0, 1, 16, '#ff6a2b', 5);
  } else {
    for (const z of [-4, 0, 4]) box(14, .2, 1.4, 0, 9, z, '#ffffff', 3.2);
    box(.3, 5, 18, -13, 4, 0, '#ffffff', 2.2); box(.3, 5, 18, 13, 4, 0, '#fff2e6', 1.6);
    box(18, 4, .3, 0, 3, -15, '#ffffff', .8);
  }
  return pmrem.fromScene(s, .02).texture;
}
const ENV_TEX = Object.fromEntries(Object.keys(ENVS).map(k => [k, envMap(k)]));

const camera = new THREE.PerspectiveCamera(32, 1, .05, 200);
const controls = new OrbitControls(camera, ui.canvas);
controls.enableDamping = true; controls.dampingFactor = .07; controls.minDistance = 2.6; controls.maxDistance = 16;
controls.maxPolarAngle = Math.PI * .495; controls.autoRotateSpeed = 1.6; controls.enablePan = false;

const skyU = { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } };
scene.add(new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float t = smoothstep(-.02, .5, vP.y); gl_FragColor = vec4(mix(bottom, top, t), 1.); }',
})));

// floor: a mirror under a semi-transparent radial-fade floor = glossy showroom / wet street reflections
const fade = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const r = g.createRadialGradient(256, 256, 40, 256, 256, 256); r.addColorStop(0, '#fff'); r.addColorStop(.55, '#fff'); r.addColorStop(1, '#000');
  g.fillStyle = r; g.fillRect(0, 0, 512, 512); return new THREE.CanvasTexture(c);
})();
const mirror = new Reflector(new THREE.CircleGeometry(14, 64), { textureWidth: 1024, textureHeight: 1024, color: '#8a8a8a' });
mirror.rotation.x = -Math.PI / 2; scene.add(mirror);
const floor = new THREE.Mesh(new THREE.CircleGeometry(14.2, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#121316', roughness: .5, metalness: 0, transparent: true, envMapIntensity: .2 }));
floor.position.y = .002; floor.receiveShadow = true; scene.add(floor);
floor.material.alphaMap = fade; // fades into the backdrop
const blob = (() => {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
  const r = g.createRadialGradient(128, 256, 20, 128, 256, 250); r.addColorStop(0, 'rgba(0,0,0,.85)'); r.addColorStop(.6, 'rgba(0,0,0,.45)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 256, 512);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.position.y = .004; m.renderOrder = 1; return m;
})();
scene.add(blob);

const key = new THREE.DirectionalLight('#fff4ea', 2.2);
key.position.set(4, 9, 5); key.castShadow = true;
Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 });
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 6; key.shadow.bias = -.0003; key.shadow.normalBias = .02;
scene.add(key);
const rimA = new THREE.PointLight('#ff2bd6', 0, 14, 1.5); rimA.position.set(-3.5, 2, -2.5); scene.add(rimA);
const rimB = new THREE.PointLight('#21d4ff', 0, 14, 1.5); rimB.position.set(3.5, 2, 2.5); scene.add(rimB);
const beams = new THREE.Group(); scene.add(beams); // headlight pools on the floor at night
for (const s of [-1, 1]) {
  const sp = new THREE.SpotLight('#eaf2ff', 0, 12, .42, .6, 1.4); sp.position.set(s * .62, .62, 2.05); sp.target.position.set(s * .9, 0, 7); beams.add(sp, sp.target);
}

// ------------------------------------------------------------------ post
const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .38, .45, 1.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ------------------------------------------------------------------ camera views ([position], [target]) for landscape; portrait pulls back
const VIEWS = {
  hero: [[5.3, 1.55, 6.2], [0, .55, .05]],
  front: [[.01, .9, 7.6], [0, .55, 0]],
  side: [[8.6, 1, 0], [0, .55, 0]],
  rear: [[-4.7, 1.5, -6.2], [0, .62, -.2]],
  wheel: [[2.95, .55, 3.2], [.85, .36, 1.3]],
  top: [[0, 11, .01], [0, 0, 0]],
  low: [[3.1, .28, 4.4], [0, .62, .4]],
  explode: [[7.6, 3.7, 7.9], [0, 1.1, 0]],
  wing: [[-3.3, 1.9, -4.4], [0, .95, -1.5]],
};
const portrait = () => ui.canvas.clientWidth / Math.max(1, ui.canvas.clientHeight) < 1.05;
let fly = null;
function viewPos(name) {
  const [p, t] = VIEWS[name];
  const P = new THREE.Vector3(...p), T = new THREE.Vector3(...t);
  const aspect = ui.canvas.clientWidth / Math.max(1, ui.canvas.clientHeight);
  if (portrait() && name !== 'top') P.sub(T).multiplyScalar(Math.max(1, (name === 'wheel' ? .66 : name === 'explode' ? .8 : .7) / aspect)).add(T);
  if (portrait() && name === 'top') P.y *= 1.6;
  return { p: P, t: T };
}
function view(name, instant = false, dur = 1200) {
  if (!VIEWS[name]) return;
  state.view = name;
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('is-on', b.dataset.view === name));
  const to = viewPos(name);
  if (instant) { camera.position.copy(to.p); controls.target.copy(to.t); fly = null; return; }
  fly = { from: { p: camera.position.clone(), t: controls.target.clone() }, to, t0: performance.now(), dur };
}
function resize() {
  const w = ui.canvas.clientWidth, h = ui.canvas.clientHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
  camera.aspect = w / h; camera.fov = portrait() ? 40 : 30; camera.updateProjectionMatrix();
  const pr = renderer.getPixelRatio(); mirror.getRenderTarget().setSize(Math.round(w * pr * .6), Math.round(h * pr * .6));
}
new ResizeObserver(resize).observe(ui.canvas);
resize();
view(VIEWS[params.get('view')] ? params.get('view') : 'hero', true);

// ------------------------------------------------------------------ car
let car = null;
const LABEL = { paint: 'Paint', finish: 'Finish', rims: 'Wheels', caliper: 'Calipers', aero: 'Aero', env: 'Scene' };
let pickTimer = 0;
function showPick(k) {
  if (!LABEL[k]) return;
  $('.m-pick-k').textContent = LABEL[k]; $('.m-pick-v').textContent = OPTIONS[k][state[k]].name;
  ui.pick.classList.add('is-on'); clearTimeout(pickTimer); pickTimer = setTimeout(() => ui.pick.classList.remove('is-on'), 1500);
}
function apply() {
  const e = ENVS[state.env];
  skyU.top.value.set(e.top); skyU.bottom.value.set(e.bottom);
  scene.environment = ENV_TEX[state.env]; scene.environmentIntensity = e.env;
  floor.material.color.set(e.floor); floor.material.opacity = e.floorOpacity;
  key.intensity = e.key; renderer.toneMappingExposure = e.exposure; bloom.threshold = e.bloom;
  rimA.intensity = rimB.intensity = state.env === 'neon' ? 6 : 0;
  beams.children.forEach(o => { if (o.isSpotLight) o.intensity = state.lights ? (state.env === 'daylight' ? 0 : 5) : 0; });
  document.body.dataset.env = state.env;
  if (car) {
    car.setPaint(state.paint, state.finish); car.setRims(state.rims); car.setCalipers(state.caliper); car.setAero(state.aero);
    car.setTint(state.tint); car.setLights(state.lights); car.setStance(state.drop / 1000, state.poke / 1000);
  }
  document.querySelectorAll('[data-set]').forEach(b => { const on = state[b.dataset.set] === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  document.querySelectorAll('[data-lights]').forEach(b => b.classList.toggle('is-on', (b.dataset.lights === '1') === state.lights));
  for (const k of ['drop', 'poke']) { const o = $(`[data-out="${k}"]`); if (o) o.textContent = `${state[k]} mm`; }
  const q = new URLSearchParams(location.search); q.set('b', KEYS.map(k => state[k]).join('.'));
  if (state.drop) q.set('drop', state.drop); else q.delete('drop');
  history.replaceState(null, '', `${location.pathname}?${q}`);
}
apply();

loadCar('/motor-02-assets/c4s.glb', p => { ui.bar.style.width = `${Math.round(p * 100)}%`; }).then(c => {
  car = c; scene.add(car.root);
  apply();
  ui.load.classList.add('is-done');
  window.__motor.ready = true;
}).catch(err => { ui.load.querySelector('span').textContent = 'Could not load the car. Please reload.'; console.error(err); });

document.addEventListener('click', e => {
  const b = e.target.closest('[data-set]');
  if (b) {
    state[b.dataset.set] = b.dataset.id;
    if (b.dataset.set === 'env') state.lights = ENVS[state.env].lights;
    if (b.dataset.set === 'aero' && b.dataset.id !== 'stock' && !controls.autoRotate) view('wing');
    if (b.dataset.set === 'caliper' || b.dataset.set === 'rims') if (!controls.autoRotate && state.view !== 'wheel') view('wheel');
    apply(); showPick(b.dataset.set);
  }
  const l = e.target.closest('[data-lights]'); if (l) { state.lights = l.dataset.lights === '1'; apply(); }
  const t = e.target.closest('[data-tab]');
  if (t) {
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('is-on', x === t));
    document.querySelectorAll('[data-pane]').forEach(p => p.classList.toggle('is-on', p.dataset.pane === t.dataset.tab));
    if (t.dataset.tab !== 'stance' && state.explode > 0) animateExplode(0);
  }
  const v = e.target.closest('[data-view]'); if (v) { controls.autoRotate = false; ui.spin.classList.remove('is-on'); view(v.dataset.view); }
});
document.querySelectorAll('[data-range]').forEach(r => r.addEventListener('input', () => {
  const k = r.dataset.range, v = +r.value;
  if (k === 'explode') { explodeAnim = null; state.explode = v; if (v > .05 && state.view !== 'explode') view('explode'); return; }
  state[k] = v; apply();
}));
ui.spin.addEventListener('click', () => { controls.autoRotate = !controls.autoRotate; ui.spin.classList.toggle('is-on', controls.autoRotate); });
$('.m-share').addEventListener('click', async () => {
  const url = location.href, text = `My MOTOR 02 build: ${PAINTS[state.paint].name} ${FINISHES[state.finish].name.toLowerCase()}, ${RIMS[state.rims].name.toLowerCase()} wheels, ${AERO[state.aero].name.toLowerCase()}. Total: $0. Build yours:`;
  try { if (navigator.share) await navigator.share({ title: 'MOTOR 02', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Link copied'); } } catch { /* dismissed */ }
});
function toast(msg) { const t = document.createElement('div'); t.className = 'm-toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 1800); }

let explodeAnim = null;
function animateExplode(to, dur = 1600) { explodeAnim = { from: state.explode, to, t0: performance.now(), dur }; }

// ------------------------------------------------------------------ loop
const ease = t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const anims = [];
function frame() {
  const now = performance.now();
  if (fly) {
    const k = Math.min(1, (now - fly.t0) / fly.dur), e = ease(k);
    camera.position.lerpVectors(fly.from.p, fly.to.p, e); controls.target.lerpVectors(fly.from.t, fly.to.t, e);
    if (k >= 1) fly = null;
  }
  if (explodeAnim) {
    const k = Math.min(1, (now - explodeAnim.t0) / explodeAnim.dur);
    state.explode = explodeAnim.from + (explodeAnim.to - explodeAnim.from) * ease(k);
    const r = $('[data-range="explode"]'); if (r) r.value = state.explode;
    if (k >= 1) explodeAnim = null;
  }
  for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i], k = Math.min(1, (now - a.t0) / a.dur); a.fn(ease(k)); if (k >= 1) anims.splice(i, 1); }
  if (car) car.explode(state.explode);
  blob.material.opacity = 1 - Math.min(1, state.explode * 1.6);
  controls.update();
  composer.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// for automated capture and tests
window.__motor = {
  ready: false,
  get state() { return { ...state }; },
  view,
  set(k, id) { if (OPTIONS[k]?.[id]) { state[k] = id; if (k === 'env') state.lights = ENVS[id].lights; apply(); showPick(k); } },
  lights(on) { state.lights = on; apply(); },
  explode(to, ms = 1600) { animateExplode(to, ms); },
  spin(on, speed = 1.6) { controls.autoRotate = on; controls.autoRotateSpeed = speed; },
  /** animate ride height / fitment (mm) */
  stance(drop, poke = state.poke, ms = 900) {
    const d0 = state.drop, p0 = state.poke;
    anims.push({ t0: performance.now(), dur: ms, fn: k => { state.drop = d0 + (drop - d0) * k; state.poke = p0 + (poke - p0) * k; car?.setStance(state.drop / 1000, state.poke / 1000); } });
  },
  /** orbit the camera to an arbitrary position (for scripted shots) */
  cam(p, t, ms = 1200) { fly = { from: { p: camera.position.clone(), t: controls.target.clone() }, to: { p: new THREE.Vector3(...p), t: new THREE.Vector3(...t) }, t0: performance.now(), dur: ms }; },
};
