import '@fontsource-variable/geist';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { CASES, COLORWAYS, FINISHES, PLATES, SWITCHES, WEIGHTS, createKeyboard } from './keyboard.js';
import { createSound } from './sound.js';
import './style.css';

const $ = (s, el = document) => el.querySelector(s);
const params = new URLSearchParams(location.search);

// ------------------------------------------------------------------ state (shareable via ?b=)
const RGB_MODES = { wave: 'Wave', reactive: 'Reactive', breathe: 'Breathe', static: 'Static', off: 'Off' };
const RGB_COLORS = { pink: '#ff2d6f', cyan: '#21e6ff', violet: '#9b5cff', green: '#3dff8a', amber: '#ffb020', white: '#ffffff' };
const ENVS = {
  studio: { name: 'Studio', top: '#2b2c31', bottom: '#0d0d0f', desk: '#19191b', key: 2.4, env: .5, rgb: 1 },
  night: { name: 'Night', top: '#0b0a18', bottom: '#030307', desk: '#0b0b10', key: .3, env: .1, rgb: 1.35 },
  daylight: { name: 'Daylight', top: '#e4e1da', bottom: '#b9b4aa', desk: '#a59d90', key: 1.5, env: .55, rgb: .7 },
};
const KEYS = ['colorway', 'case', 'finish', 'weight', 'switch', 'plate', 'rgb', 'color', 'env'];
const state = { colorway: 'synthwave', case: 'black', finish: 'anodized', weight: 'brass', switch: 'linear', plate: 'aluminum', rgb: 'wave', color: 'pink', env: 'night', bright: 1, explode: 0 };
const OPTIONS = { colorway: COLORWAYS, case: CASES, finish: FINISHES, weight: WEIGHTS, switch: SWITCHES, plate: PLATES, rgb: RGB_MODES, color: RGB_COLORS, env: ENVS };
(params.get('b') || '').split('.').forEach((v, i) => { if (v && OPTIONS[KEYS[i]]?.[v]) state[KEYS[i]] = v; });

const BASE_PRICE = 189;
const price = () => BASE_PRICE + COLORWAYS[state.colorway].price + FINISHES[state.finish].price + WEIGHTS[state.weight].price + PLATES[state.plate].price + SWITCHES[state.switch].price + (CASES[state.case].frost ? 30 : 0);

// ------------------------------------------------------------------ DOM
const app = document.getElementById('keys-root');
app.innerHTML = `
<header class="k-top">
  <a class="k-brand" href="/" aria-label="Configuro home"><b>KEYS 01</b><span>Custom keyboard studio</span></a>
  <div class="k-top-r">
    <div class="k-price" aria-live="polite"><span>Your build</span><b class="k-price-n">$0</b></div>
    <button class="k-icon k-mute" aria-label="Mute typing sound" aria-pressed="false">♪</button>
    <button class="k-share" aria-label="Share build">Share</button>
  </div>
</header>
<main class="k-stage">
  <canvas class="k-canvas" aria-label="3D keyboard. Type on your keyboard or tap the keys."></canvas>
  <div class="k-labels" aria-hidden="true"></div>
  <div class="k-type" aria-live="off"><span class="k-type-t"></span><i class="k-caret"></i></div>
  <div class="k-views" role="toolbar" aria-label="Camera">
    <button data-view="hero" aria-label="Hero view" class="is-on">Hero</button>
    <button data-view="top" aria-label="Top view">Top</button>
    <button data-view="side" aria-label="Side view">Side</button>
    <button data-view="macro" aria-label="Macro view">Macro</button>
    <button data-spin aria-label="360-degree spin">360°</button>
  </div>
  <button class="k-test" aria-label="Sound test">▶ Sound test</button>
</main>
<aside class="k-panel">
  <nav class="k-tabs" role="tablist">
    ${['keycaps', 'case', 'switches', 'lighting', 'build'].map((t, i) => `<button role="tab" data-tab="${t}" class="${i ? '' : 'is-on'}" aria-label="${t[0].toUpperCase() + t.slice(1)} tab">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}
  </nav>
  <section data-pane="keycaps" class="is-on">
    <h2>Keycaps <small>PBT doubleshot · cherry profile</small></h2>
    <div class="k-cards">${Object.entries(COLORWAYS).map(([id, c]) => `
      <button class="k-card" data-set="colorway" data-id="${id}" aria-label="${c.name} keycaps">
        <span class="k-sw3"><i style="background:${c.alpha}"></i><i style="background:${c.mod}"></i><i style="background:${c.accent}"></i></span>
        <b>${c.name}</b><em>$${c.price}</em></button>`).join('')}</div>
  </section>
  <section data-pane="case">
    <h2>Case <small>CNC 6063 aluminium · 65%</small></h2>
    <div class="k-swatches">${Object.entries(CASES).map(([id, c]) => `<button class="k-dot${c.frost ? ' is-frost' : ''}" data-set="case" data-id="${id}" aria-label="${c.name} case" style="--c:${c.color}"><span>${c.name}</span></button>`).join('')}</div>
    <h3>Finish</h3>
    <div class="k-seg">${Object.entries(FINISHES).map(([id, f]) => `<button data-set="finish" data-id="${id}" aria-label="${f.name} finish">${f.name}</button>`).join('')}</div>
    <h3>Back weight</h3>
    <div class="k-swatches">${Object.entries(WEIGHTS).map(([id, w]) => `<button class="k-dot is-metal" data-set="weight" data-id="${id}" aria-label="${w.name} weight" style="--c:${w.color}"><span>${w.name}</span></button>`).join('')}</div>
  </section>
  <section data-pane="switches">
    <h2>Switches <small>hot-swap · 68 pcs · hear them</small></h2>
    <div class="k-cards is-list">${Object.entries(SWITCHES).map(([id, s]) => `
      <button class="k-card" data-set="switch" data-id="${id}" aria-label="${s.name} switches">
        <span class="k-stem" style="--c:${s.stem}"></span><b>${s.name}</b><small>${s.note}</small><em>$${s.price}</em></button>`).join('')}</div>
    <h3>Plate</h3>
    <div class="k-seg">${Object.entries(PLATES).map(([id, p]) => `<button data-set="plate" data-id="${id}" aria-label="${p.name} plate">${p.name}</button>`).join('')}</div>
  </section>
  <section data-pane="lighting">
    <h2>Lighting <small>per-key RGB + underglow</small></h2>
    <div class="k-seg is-wrap">${Object.entries(RGB_MODES).map(([id, n]) => `<button data-set="rgb" data-id="${id}" aria-label="${n} lighting">${n}</button>`).join('')}</div>
    <h3>Colour</h3>
    <div class="k-swatches">${Object.entries(RGB_COLORS).map(([id, c]) => `<button class="k-dot is-glow" data-set="color" data-id="${id}" aria-label="${id} light" style="--c:${c}"><span>${id}</span></button>`).join('')}</div>
    <h3>Brightness</h3>
    <input class="k-range" type="range" min="0" max="1.6" step=".01" value="1" aria-label="RGB brightness">
    <h3>Room</h3>
    <div class="k-seg">${Object.entries(ENVS).map(([id, e]) => `<button data-set="env" data-id="${id}" aria-label="${e.name} room">${e.name}</button>`).join('')}</div>
  </section>
  <section data-pane="build">
    <h2>Build <small>pull it apart</small></h2>
    <input class="k-range k-explode" type="range" min="0" max="1" step=".005" value="0" aria-label="Exploded view">
    <ul class="k-bom"></ul>
    <p class="k-note">A Configuro concept studio. Every part is rendered live in your browser. Nothing is for sale.</p>
  </section>
</aside>`;

if (params.has('clean')) document.body.classList.add('is-clean');

const ui = {
  canvas: $('.k-canvas'), labels: $('.k-labels'), type: $('.k-type-t'), price: $('.k-price-n'), bom: $('.k-bom'),
  explode: $('.k-explode'), bright: $('.k-range:not(.k-explode)'), test: $('.k-test'), spin: $('[data-spin]'),
};

// ------------------------------------------------------------------ renderer + scene
const renderer = new THREE.WebGLRenderer({ canvas: ui.canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;

const camera = new THREE.PerspectiveCamera(36, 1, .1, 400);
const controls = new OrbitControls(camera, ui.canvas);
controls.enableDamping = true; controls.dampingFactor = .07; controls.minDistance = 5; controls.maxDistance = 48;
controls.maxPolarAngle = Math.PI * .49; controls.autoRotateSpeed = 2.2; controls.enablePan = false;

// backdrop: gradient dome + fog so the desk melts into it
const skyU = { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float t = smoothstep(-.05, .55, vP.y); gl_FragColor = vec4(mix(bottom, top, t), 1.); }',
}));
scene.add(sky);
scene.fog = new THREE.Fog('#000', 40, 120);

const desk = new THREE.Mesh(new THREE.CircleGeometry(120, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#19191b', roughness: .55, metalness: 0 }));
desk.receiveShadow = true; scene.add(desk);

// desk mat: fabric with a stitched edge, colour follows the keycaps
const matTex = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 440;
  const g = c.getContext('2d'); const im = g.createImageData(c.width, c.height);
  for (let i = 0; i < c.width * c.height; i++) { const v = 215 + Math.random() * 40; im.data.set([v, v, v, 255], i * 4); }
  g.putImageData(im, 0, 0);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.setLineDash([10, 8]); g.lineWidth = 4; g.beginPath(); g.roundRect(14, 14, c.width - 28, c.height - 28, 30); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
})();
const matShape = new THREE.Shape();
{ const x = -13, y = -5.6, w = 26, h = 11.2, r = .7;
  matShape.moveTo(x + r, y); matShape.lineTo(x + w - r, y); matShape.quadraticCurveTo(x + w, y, x + w, y + r); matShape.lineTo(x + w, y + h - r);
  matShape.quadraticCurveTo(x + w, y + h, x + w - r, y + h); matShape.lineTo(x + r, y + h); matShape.quadraticCurveTo(x, y + h, x, y + h - r);
  matShape.lineTo(x, y + r); matShape.quadraticCurveTo(x, y, x + r, y); }
const deskMat = new THREE.Mesh(new THREE.ShapeGeometry(matShape, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: matTex, color: '#1d1631', roughness: .95 }));
{ // ShapeGeometry UVs are in shape units: remap to 0..1
  const uv = deskMat.geometry.attributes.uv, p = deskMat.geometry.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (p.getX(i) + 13) / 26, (-p.getZ(i) + 5.6) / 11.2);
}
deskMat.position.set(0, .01, .2); deskMat.receiveShadow = true; scene.add(deskMat);

const key = new THREE.DirectionalLight('#fff3e6', 2.4);
key.position.set(-7, 16, 9); key.castShadow = true;
Object.assign(key.shadow.camera, { left: -15, right: 15, top: 10, bottom: -10, near: 1, far: 50 });
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 4; key.shadow.bias = -.0004; key.shadow.normalBias = .02;
scene.add(key);
const rim = new THREE.DirectionalLight('#9fb7ff', .8); rim.position.set(10, 6, -12); scene.add(rim);
const under = new THREE.PointLight('#ff2d6f', 0, 22, 1.6); under.position.set(0, .6, 0); scene.add(under);

const kb = createKeyboard();
document.fonts.load('600 64px "Geist Variable"').then(() => kb.redrawLegends(), () => {});
scene.add(kb.root);

// ------------------------------------------------------------------ post
const size = new THREE.Vector2();
const rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .75, .55, .92);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ------------------------------------------------------------------ camera views
const portrait = () => ui.canvas.clientWidth / Math.max(1, ui.canvas.clientHeight) < 1.05;
const VIEWS = {
  hero: { land: [[-11.5, 12, 19], [.4, .3, .3]], port: [[-17, 13, 13], [1.4, .2, -.4]] },
  explode: { land: [[-15, 12.5, 21], [.6, 2.4, 0]], port: [[-15.5, 12.5, 11.5], [2.4, 2.4, -.6]] },
  top: { land: [[0, 23, 4.5], [0, 0, .3]], port: [[0, 36, 7], [0, 0, .3]] },
  side: { land: [[19, 3.6, 4], [0, 1, 0]], port: [[22, 4.5, 7], [1, 1, 0]] },
  macro: { land: [[-5.6, 2.6, 6.4], [-3.4, 1.2, 0]], port: [[-6.6, 3, 6.6], [-3, 1.2, -.4]] },
};
let fly = null;
function view(name, instant = false) {
  const v = VIEWS[name][portrait() ? 'port' : 'land'];
  document.querySelectorAll('[data-view]').forEach(b => b.classList.toggle('is-on', b.dataset.view === name));
  state.view = name;
  const to = { p: new THREE.Vector3(...v[0]), t: new THREE.Vector3(...v[1]) };
  if (instant) { camera.position.copy(to.p); controls.target.copy(to.t); fly = null; return; }
  fly = { from: { p: camera.position.clone(), t: controls.target.clone() }, to, t0: performance.now(), dur: 1100 };
}

function resize() {
  const w = ui.canvas.clientWidth, h = ui.canvas.clientHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
  camera.aspect = w / h; camera.fov = portrait() ? 46 : 34; camera.updateProjectionMatrix();
  size.set(w, h);
}
new ResizeObserver(() => { resize(); }).observe(ui.canvas);
resize();
view(params.get('view') in VIEWS ? params.get('view') : 'hero', true);

// ------------------------------------------------------------------ apply state
const sound = createSound();
function apply() {
  kb.setColorway(state.colorway); kb.setCase(state.case, state.finish); kb.setPlate(state.plate); kb.setWeight(state.weight); kb.setSwitch(state.switch);
  sound.set(state.switch, state.plate);
  deskMat.material.color.set(COLORWAYS[state.colorway].mat);
  const e = ENVS[state.env];
  skyU.top.value.set(e.top); skyU.bottom.value.set(e.bottom); scene.fog.color.set(e.bottom); desk.material.color.set(e.desk);
  key.intensity = e.key; scene.environmentIntensity = e.env; rim.intensity = state.env === 'daylight' ? .4 : .8;
  bloom.threshold = state.env === 'daylight' ? 2 : .92; renderer.toneMappingExposure = state.env === 'daylight' ? .85 : 1;
  document.body.dataset.env = state.env;
  document.querySelectorAll('[data-set]').forEach(b => { const on = state[b.dataset.set] === b.dataset.id; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
  ui.price.textContent = `$${price()}`;
  ui.bom.innerHTML = [
    ['Keycaps', COLORWAYS[state.colorway].name, COLORWAYS[state.colorway].price],
    ['Switches', `${SWITCHES[state.switch].name} ×68`, SWITCHES[state.switch].price],
    ['Plate', PLATES[state.plate].name, PLATES[state.plate].price],
    ['Case', `${CASES[state.case].name} · ${FINISHES[state.finish].name}`, FINISHES[state.finish].price + (CASES[state.case].frost ? 30 : 0)],
    ['Weight', WEIGHTS[state.weight].name, WEIGHTS[state.weight].price],
    ['PCB, foam, stabilizers', 'Hot-swap · Poron · screw-in', BASE_PRICE],
  ].map(([a, b, p]) => `<li><span>${a}</span><b>${b}</b><em>${p ? '$' + p : 'incl.'}</em></li>`).join('') + `<li class="is-total"><span>Total</span><b></b><em>$${price()}</em></li>`;
  const q = new URLSearchParams(location.search); q.set('b', KEYS.map(k => state[k]).join('.'));
  history.replaceState(null, '', `${location.pathname}?${q}`);
}
apply();

document.addEventListener('click', e => {
  const b = e.target.closest('[data-set]');
  if (b) { state[b.dataset.set] = b.dataset.id; apply(); sound.unlock(); if (b.dataset.set === 'switch' || b.dataset.set === 'plate') demoType('asdf jkl;', 14); }
  const t = e.target.closest('[data-tab]');
  if (t) {
    document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('is-on', x === t));
    document.querySelectorAll('[data-pane]').forEach(p => p.classList.toggle('is-on', p.dataset.pane === t.dataset.tab));
    if (t.dataset.tab === 'build' && state.explode < .05) { animateExplode(.85); controls.autoRotate = false; view('explode'); }
    if (t.dataset.tab !== 'build' && state.explode > 0) { animateExplode(0); if (state.view === 'explode') view('hero'); }
  }
  const v = e.target.closest('[data-view]');
  if (v) { controls.autoRotate = false; ui.spin.classList.remove('is-on'); view(v.dataset.view); }
});
ui.spin.addEventListener('click', () => { controls.autoRotate = !controls.autoRotate; ui.spin.classList.toggle('is-on', controls.autoRotate); });
ui.bright.addEventListener('input', () => { state.bright = +ui.bright.value; });
ui.explode.addEventListener('input', () => { explodeAnim = null; state.explode = +ui.explode.value; });
$('.k-mute').addEventListener('click', e => { const m = sound.toggle(); e.currentTarget.setAttribute('aria-pressed', m); e.currentTarget.classList.toggle('is-off', m); });
$('.k-share').addEventListener('click', async () => {
  const url = location.href, text = `My KEYS 01 build: ${COLORWAYS[state.colorway].name} keycaps, ${SWITCHES[state.switch].name.toLowerCase()} switches, ${CASES[state.case].name.toLowerCase()} case. Build yours:`;
  try { if (navigator.share) await navigator.share({ title: 'KEYS 01', text, url }); else { await navigator.clipboard.writeText(`${text} ${url}`); toast('Link copied'); } } catch { /* dismissed */ }
});
function toast(msg) { const t = document.createElement('div'); t.className = 'k-toast'; t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 1800); }

let explodeAnim = null;
function animateExplode(to) { explodeAnim = { from: state.explode, to, t0: performance.now(), dur: 1400 }; }

// ------------------------------------------------------------------ typing
const byCode = new Map(kb.keys.map(k => [k.code, k]));
let typed = '';
const ripples = [];
function pressKey(k, hold = false) {
  if (!k) return;
  k.target = 1; k.until = hold ? Infinity : performance.now() + 85; k.flash = 1;
  sound.down(k.w, k.x / 8);
  ripples.push({ x: k.x, z: k.z, t0: performance.now() / 1000, hue: Math.random() });
  if (ripples.length > 24) ripples.shift();
  const ch = k.code === 'Space' ? ' ' : k.code === 'Backspace' ? '\b' : k.code.startsWith('Key') ? k.code.slice(3).toLowerCase() : k.code.startsWith('Digit') ? k.code.slice(5) : k.label.length === 3 && k.label[1] === '\n' ? k.label[2] : '';
  if (ch === '\b') typed = typed.slice(0, -1); else if (ch) typed = (typed + ch).slice(-60);
  ui.type.textContent = typed;
  app.classList.add('is-typing');
}
function releaseKey(k) { if (k && k.target) { k.target = 0; k.until = 0; sound.up(k.w, k.x / 8); } }
addEventListener('keydown', e => {
  if (e.target.closest?.('input, textarea') || e.metaKey || e.ctrlKey && e.code !== 'ControlLeft' && e.code !== 'ControlRight') return;
  const k = byCode.get(e.code); if (!k) return;
  sound.unlock();
  if (['Space', 'Tab', 'Backspace', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(e.code)) e.preventDefault();
  if (!e.repeat) pressKey(k, true);
});
addEventListener('keyup', e => releaseKey(byCode.get(e.code)));

// tap a key in 3D
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
const caps = kb.keys.map(k => k.cap);
let tapped = null;
ui.canvas.addEventListener('pointerdown', e => {
  sound.unlock();
  const r = ui.canvas.getBoundingClientRect();
  ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(caps, false)[0];
  if (hit) { tapped = kb.keys[hit.object.userData.key]; pressKey(tapped, true); controls.enableRotate = false; }
});
addEventListener('pointerup', () => { if (tapped) { releaseKey(tapped); tapped = null; } controls.enableRotate = true; });

// sound test: types a line with human timing
let demo = null;
function demoType(text, cps = 11) {
  demo = { text, i: 0, next: performance.now() + 120, cps };
  ui.test.classList.add('is-on');
}
const DEMO = 'the quick brown fox jumps over the lazy dog';
ui.test.addEventListener('click', () => { sound.unlock(); if (demo) { demo = null; ui.test.classList.remove('is-on'); } else { typed = ''; demoType(DEMO); } });
function stepDemo(now) {
  if (!demo || now < demo.next) return;
  const c = demo.text[demo.i];
  const k = byCode.get(c === ' ' ? 'Space' : /[a-z]/.test(c) ? 'Key' + c.toUpperCase() : c === ';' ? 'Semicolon' : 'Digit' + c);
  pressKey(k);
  demo.i++;
  if (demo.i >= demo.text.length) { demo = null; ui.test.classList.remove('is-on'); return; }
  demo.next = now + (1000 / demo.cps) * (.6 + Math.random() * .8) + (c === ' ' ? 60 : 0);
}

// ------------------------------------------------------------------ RGB
const tmpC = new THREE.Color(), baseC = new THREE.Color(), hsl = new THREE.Color();
function rgbAt(x, z, t, out) {
  const b = state.bright * ENVS[state.env].rgb;
  baseC.set(RGB_COLORS[state.color]);
  switch (state.rgb) {
    case 'wave': out.setHSL(((x / 16) * .9 - t * .22) % 1 + 1, 1, .52); out.multiplyScalar(2.4 * b); break;
    case 'breathe': out.copy(baseC).multiplyScalar((.15 + .85 * (.5 + .5 * Math.sin(t * 2.2))) * 2.4 * b); break;
    case 'static': out.copy(baseC).multiplyScalar(2.2 * b); break;
    case 'reactive': {
      out.copy(baseC).multiplyScalar(.12 * b);
      for (const r of ripples) {
        const age = t - r.t0; if (age > 1.4) continue;
        const d = Math.hypot(x - r.x, (z - r.z) * 1.2), ring = Math.exp(-((d - age * 10) ** 2) / 1.2) * (1 - age / 1.4);
        if (ring > .01) out.add(hsl.setHSL((r.hue + d * .03) % 1, 1, .55).multiplyScalar(ring * 3.2 * b));
      }
      break;
    }
    default: out.setRGB(0, 0, 0);
  }
  return out;
}

// ------------------------------------------------------------------ exploded-view labels
const LAYER_LABELS = [['caps', 'Keycaps', () => COLORWAYS[state.colorway].name + ' · PBT'], ['switches', 'Switches', () => SWITCHES[state.switch].name + ' · 5-pin'], ['plate', 'Plate', () => PLATES[state.plate].name], ['pcb', 'PCB', () => 'Hot-swap · RGB'], ['foam', 'Foam', () => 'Poron dampening'], ['case', 'Case', () => CASES[state.case].name + ' · ' + FINISHES[state.finish].name], ['weight', 'Weight', () => WEIGHTS[state.weight].name]];
ui.labels.innerHTML = LAYER_LABELS.map(([id, n]) => `<div class="k-lab" data-layer="${id}"><i></i><b>${n}</b><span></span></div>`).join('');
const labEls = [...ui.labels.children];
const v3 = new THREE.Vector3();

// ------------------------------------------------------------------ loop
const clock = new THREE.Clock();
const ease = t => (t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
function frame() {
  const dt = Math.min(clock.getDelta(), .05), now = performance.now(), t = now / 1000;
  stepDemo(now);
  if (fly) {
    const k = Math.min(1, (now - fly.t0) / fly.dur), e = ease(k);
    camera.position.lerpVectors(fly.from.p, fly.to.p, e); controls.target.lerpVectors(fly.from.t, fly.to.t, e);
    if (k >= 1) fly = null;
  }
  if (explodeAnim) {
    const k = Math.min(1, (now - explodeAnim.t0) / explodeAnim.dur);
    state.explode = explodeAnim.from + (explodeAnim.to - explodeAnim.from) * ease(k); ui.explode.value = state.explode;
    if (k >= 1) explodeAnim = null;
  }
  kb.explode(state.explode);
  controls.update();

  // key travel
  for (const k of kb.keys) {
    if (k.until && now > k.until) { k.target = 0; k.until = 0; sound.up(k.w, k.x / 8); }
    k.press += (k.target - k.press) * Math.min(1, dt * (k.target ? 55 : 30));
    k.flash = Math.max(0, (k.flash || 0) - dt * 3);
  }
  kb.syncPress();

  // RGB
  const col = kb.keyGlow.instanceColor;
  let ar = 0, ag = 0, ab = 0;
  kb.keys.forEach((k, i) => {
    rgbAt(k.x, k.z, t, tmpC);
    if (k.flash && state.rgb !== 'off') tmpC.addScalar(k.flash * 1.6 * state.bright);
    col.setXYZ(i, tmpC.r, tmpC.g, tmpC.b); ar += tmpC.r; ag += tmpC.g; ab += tmpC.b;
    if (k.legend) k.legend.material.emissive.copy(tmpC).multiplyScalar(state.env === 'daylight' ? .25 : .55);
  });
  col.needsUpdate = true;
  const sp = kb.strip.geometry.attributes.position, sc = kb.strip.geometry.attributes.color;
  for (let i = 0; i < sp.count; i += 1) { rgbAt(sp.getX(i) * .95, sp.getZ(i), t, tmpC); sc.setXYZ(i, tmpC.r * 1.3, tmpC.g * 1.3, tmpC.b * 1.3); }
  sc.needsUpdate = true;
  const n = kb.keys.length;
  tmpC.setRGB(ar / n, ag / n, ab / n);
  const pc = kb.pool.instanceColor, pk = state.env === 'daylight' ? .05 : .17;
  kb.pool.userData.xs.forEach((x, i) => { rgbAt(x, 0, t, tmpC); pc.setXYZ(i, tmpC.r * pk, tmpC.g * pk, tmpC.b * pk); });
  pc.needsUpdate = true;
  tmpC.setRGB(ar / n, ag / n, ab / n);
  under.color.copy(tmpC).multiplyScalar(1 / Math.max(.001, Math.max(tmpC.r, tmpC.g, tmpC.b)));
  under.intensity = Math.min(6, (tmpC.r + tmpC.g + tmpC.b) * 2.2);

  // labels
  const show = state.explode > .25;
  ui.labels.style.opacity = show ? Math.min(1, (state.explode - .25) * 4) : 0;
  if (show) labEls.forEach((el, i) => {
    v3.copy(kb.layerAnchor(LAYER_LABELS[i][0])).project(camera);
    const x = (v3.x * .5 + .5) * size.x, y = (-v3.y * .5 + .5) * size.y, left = x > size.x * .6;
    el.classList.toggle('is-left', left);
    el.style.display = LAYER_LABELS[i][0] === 'weight' && portrait() ? 'none' : '';
    el.style.transform = `translate(${x}px, ${y}px)${left ? ' translateX(-100%)' : ''}`;
    el.lastChild.textContent = LAYER_LABELS[i][2]();
  });

  composer.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// for automated capture and tests
window.__keys = {
  ready: true,
  get state() { return { ...state, typed, view: state.view }; },
  type: (text, cps) => demoType(text, cps),
  view,
  set(k, id) { if (OPTIONS[k]?.[id]) { state[k] = id; apply(); } },
  explode(to, ms = 1400) { animateExplode(to); if (explodeAnim) explodeAnim.dur = ms; },
  spin(on, speed = 2.2) { controls.autoRotate = on; controls.autoRotateSpeed = speed; },
  /** Show the generated meshes as a wireframe (the "it's all code" look). */
  wire(on) {
    for (const n of ['foam', 'pcb', 'plate', 'switches']) kb.layers[n].visible = !on;
    kb.pool.visible = kb.strip.visible = kb.keyGlow.visible = !on;
    bloom.strength = on ? .35 : .75;
    kb.root.traverse(o => {
      if (!o.isMesh || o.material.blending === THREE.AdditiveBlending || o === kb.strip) return;
      if (o.parent?.isMesh && o.material.map) { o.visible = !on; return; } // legends
      if (on) { o.userData.solid ??= o.material; o.material = wireMat; } else if (o.userData.solid) o.material = o.userData.solid;
    });
  },
};
const wireMat = new THREE.MeshBasicMaterial({ color: '#b6ec34', wireframe: true, transparent: true, opacity: .6 });
