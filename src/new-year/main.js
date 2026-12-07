// Light Up 2027 — a New Year's Eve fireworks game in real-time 3D.
// Tap the sky to launch fireworks; bursts light the paper lanterns drifting over the harbour.
// At midnight the finale scales with how many lanterns you lit, and the sky spells the new year.
// Everything is procedural (skyline, water, lanterns, mirror ball, fireworks): no external models.
import '@fontsource-variable/geist';
import * as THREE from 'three';
import { Water } from 'three/addons/objects/Water.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createSound } from './sound.js';
import './style.css';

const params = new URLSearchParams(location.search);
const ROUND = Math.max(10, Math.min(90, Number(params.get('round')) || 30)); // seconds before midnight
const YEAR = new Date().getMonth() === 11 || new Date().getMonth() > 6 ? new Date().getFullYear() + 1 : new Date().getFullYear();
const NEXT = Number(params.get('year')) || YEAR;
const BEST_KEY = 'configuro.newyear.best.v1';

// ------------------------------------------------------------------ seeded randomness (replayable)
let seed = Number(params.get('seed')) || 2027;
const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const rr = (a, b) => a + (b - a) * rnd();

// ------------------------------------------------------------------ DOM
const root = document.getElementById('ny-root');
root.innerHTML = `
  <canvas class="ny-canvas" aria-label="Night harbour sky. Tap to launch fireworks."></canvas>
  <div class="ny-hud" hidden>
    <div class="ny-clock"><span class="ny-clock-time">23:59:30</span><span class="ny-clock-label">until ${NEXT}</span></div>
    <div class="ny-score"><span class="ny-lantern-icon"></span><span class="ny-score-n">0</span></div>
  </div>
  <div class="ny-count" aria-live="polite"></div>
  <div class="ny-pops"></div>
  <section class="ny-card ny-start">
    <p class="ny-kicker">New Year's Eve · ${NEXT}</p>
    <h1>Light up<br><span>${NEXT}</span></h1>
    <p class="ny-lede">Tap the sky to launch fireworks. Light as many lanterns as you can before midnight.</p>
    <button class="ny-play" type="button">Play</button>
    <p class="ny-best"></p>
  </section>
  <section class="ny-card ny-end" hidden>
    <p class="ny-kicker">Happy New Year</p>
    <h2 class="ny-end-year">${NEXT}</h2>
    <p class="ny-end-score">You lit <strong>0</strong> lanterns</p>
    <p class="ny-best"></p>
    <div class="ny-actions"><button class="ny-play" type="button">Play again</button><button class="ny-share" type="button">Challenge a friend</button></div>
    <p class="ny-toast" hidden></p>
  </section>
  <button class="ny-mute" type="button" aria-label="Sound on" aria-pressed="true"></button>
  <a class="ny-credit" href="https://configuro.studio/">Made in 3D by Configuro Studio</a>
  <div class="ny-flash"></div>`;
const $ = s => root.querySelector(s);
const canvas = $('.ny-canvas');
const ui = {
  hud: $('.ny-hud'), clock: $('.ny-clock-time'), score: $('.ny-score-n'), count: $('.ny-count'), pops: $('.ny-pops'),
  start: $('.ny-start'), end: $('.ny-end'), endScore: $('.ny-end-score strong'), flash: $('.ny-flash'), mute: $('.ny-mute'), toast: $('.ny-toast'),
};
if (params.has('clean')) root.classList.add('is-clean'); // capture: no credit link / mute button

// ------------------------------------------------------------------ renderer, scene, camera
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x070a1c, 0.0065);
const camera = new THREE.PerspectiveCamera(56, 1, 0.5, 900);
const camBase = new THREE.Vector3(0, 5, 24);
const camLook = new THREE.Vector3(0, 15, -30);

// sky dome: deep navy to a violet city glow on the horizon
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color(0x02030b) }, mid: { value: new THREE.Color(0x0b1033) }, horizon: { value: new THREE.Color(0x3a2350) } },
  vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform vec3 top, mid, horizon; varying vec3 vP;
    void main(){ float h = clamp(vP.y, -0.2, 1.); vec3 c = mix(horizon, mid, smoothstep(-0.02, 0.18, h)); c = mix(c, top, smoothstep(0.18, 0.75, h)); gl_FragColor = vec4(c, 1.); }`,
}));
scene.add(sky);

// stars
{
  const n = 1400, p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const th = rr(0, Math.PI * 2), y = rr(0.08, 1), r = Math.sqrt(1 - y * y);
    p.set([Math.cos(th) * r * 500, y * 500, Math.sin(th) * r * 500], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xbfc8ff, size: 1.6, sizeAttenuation: false, transparent: true, opacity: .7, fog: false })));
}

scene.add(new THREE.HemisphereLight(0x3a4a8a, 0x0a0710, 0.35));
const moon = new THREE.DirectionalLight(0x8fa3ff, 0.35); moon.position.set(-30, 60, 20); scene.add(moon);

// ------------------------------------------------------------------ skyline (procedural towers with lit windows)
function windowTexture(warm) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128);
  for (let y = 4; y < 128; y += 8) for (let x = 4; x < 64; x += 8) {
    if (rnd() < .42) continue;
    const k = rnd();
    g.fillStyle = warm ? (k < .7 ? '#ffcf8a' : '#ffe9c4') : (k < .6 ? '#a9c8ff' : '#e8f0ff');
    g.globalAlpha = rr(.35, 1); g.fillRect(x, y, 4, 5);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
const facadeMats = [0, 1, 2, 3, 4, 5].map(i => {
  const tex = windowTexture(i % 2 === 0);
  return new THREE.MeshStandardMaterial({ color: 0x0b0d16, roughness: .55, metalness: .35, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .7 });
});
const skyline = new THREE.Group(); scene.add(skyline);
let towerTop = new THREE.Vector3(0, 40, -70);
function building(x, z, w, d, h, mat) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const uv = geo.attributes.uv;
  // repeat the 8x16-window texture so every window is ~1.1 x 1.1 units whatever the building size
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 8.8 * 1.0, uv.getY(i) * h / 17.6);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, h / 2, z); skyline.add(m);
  return m;
}
for (let i = 0; i < 110; i++) {
  const row = i % 3;
  const x = rr(-95, 95), z = -62 - row * 14 - rr(0, 10);
  if (Math.abs(x) < 7 && row === 0) continue; // keep the hero tower clear
  const h = rr(8, 26) + (Math.abs(x) < 40 ? rr(0, 16) : 0) + row * 6;
  building(x, z, rr(5, 11), rr(5, 10), h, facadeMats[i % 6]);
}
{ // hero tower with a spire: the mirror ball drops down it at midnight
  const mat = facadeMats[1];
  building(0, -70, 9, 9, 44, mat); building(0, -70, 6.5, 6.5, 52, mat);
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(.18, .35, 12, 8), new THREE.MeshStandardMaterial({ color: 0x9aa3b8, metalness: .9, roughness: .3 }));
  spire.position.set(0, 58, -70); skyline.add(spire);
  towerTop = new THREE.Vector3(0, 64, -70);
}

// ------------------------------------------------------------------ water (planar reflection + procedural ripples)
function waterNormals() {
  const S = 256, data = new Uint8Array(S * S * 4);
  const hgt = (x, y) => {
    let v = 0;
    for (let k = 0; k < 6; k++) { const f = (k + 1) * 2 * Math.PI / S; v += Math.sin(x * f * (1 + k * .7) + k * 1.7) * Math.cos(y * f * (1.3 + k * .4) + k) / (k + 1); }
    return v;
  };
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = hgt(x + 1, y) - hgt(x - 1, y), dy = hgt(x, y + 1) - hgt(x, y - 1);
    const n = new THREE.Vector3(-dx * 2.2, -dy * 2.2, 1).normalize();
    data.set([(n.x * .5 + .5) * 255, (n.y * .5 + .5) * 255, (n.z * .5 + .5) * 255, 255], (y * S + x) * 4);
  }
  const t = new THREE.DataTexture(data, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
const water = new Water(new THREE.PlaneGeometry(900, 900), {
  textureWidth: 512, textureHeight: 512, waterNormals: waterNormals(), sunDirection: new THREE.Vector3(-.3, .6, -.7).normalize(),
  sunColor: 0x9db0ff, waterColor: 0x02060f, distortionScale: 1.4, fog: true,
});
water.rotation.x = -Math.PI / 2;
water.material.uniforms.size.value = 6;
scene.add(water);

// ------------------------------------------------------------------ mirror ball
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(new RoomEnvironment(), .04).texture;
const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1.7, 3), new THREE.MeshStandardMaterial({
  color: 0xffffff, metalness: 1, roughness: .1, flatShading: true, envMap: envTex, envMapIntensity: 1.1, emissive: 0xffd9a0, emissiveIntensity: 0,
}));
ball.position.copy(towerTop); scene.add(ball);
const ballLight = new THREE.PointLight(0xffe2b0, 0, 60, 1.6); ball.add(ballLight);

// ------------------------------------------------------------------ particles (fireworks, sparks, the year)
const MAX = 42000;
const P = {
  pos: new Float32Array(MAX * 3), vel: new Float32Array(MAX * 3), col: new Float32Array(MAX * 3), tgt: new Float32Array(MAX * 3),
  size: new Float32Array(MAX), alpha: new Float32Array(MAX), seed: new Float32Array(MAX),
  life: new Float32Array(MAX), max: new Float32Array(MAX), drag: new Float32Array(MAX), grav: new Float32Array(MAX), base: new Float32Array(MAX),
  delay: new Float32Array(MAX), kind: new Uint8Array(MAX), cursor: 0,
};
for (let i = 0; i < MAX; i++) P.seed[i] = rnd();
const pGeo = new THREE.BufferGeometry();
const aPos = new THREE.BufferAttribute(P.pos, 3).setUsage(THREE.DynamicDrawUsage);
const aCol = new THREE.BufferAttribute(P.col, 3).setUsage(THREE.DynamicDrawUsage);
const aSize = new THREE.BufferAttribute(P.size, 1).setUsage(THREE.DynamicDrawUsage);
const aAlpha = new THREE.BufferAttribute(P.alpha, 1).setUsage(THREE.DynamicDrawUsage);
pGeo.setAttribute('position', aPos); pGeo.setAttribute('pcolor', aCol); pGeo.setAttribute('psize', aSize);
pGeo.setAttribute('palpha', aAlpha); pGeo.setAttribute('pseed', new THREE.BufferAttribute(P.seed, 1));
const pMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
  uniforms: { uScale: { value: 400 }, uTime: { value: 0 } },
  vertexShader: `attribute vec3 pcolor; attribute float psize; attribute float palpha; attribute float pseed;
    uniform float uScale; uniform float uTime; varying vec3 vC; varying float vA;
    void main(){
      vec4 mv = modelViewMatrix * vec4(position, 1.);
      gl_Position = projectionMatrix * mv;
      float tw = fract(pseed * 7.13) > .55 ? .55 + .45 * sin(uTime * 34. + pseed * 91.) : 1.;
      vA = palpha * tw; vC = pcolor;
      gl_PointSize = psize * uScale / max(1., -mv.z);
    }`,
  fragmentShader: `varying vec3 vC; varying float vA;
    void main(){
      float r = length(gl_PointCoord - .5) * 2.; if (r > 1.) discard;
      float a = pow(1. - r, 1.7), core = pow(1. - r, 7.) * 1.6;
      gl_FragColor = vec4(vC * (a + core) * vA, 1.);
    }`,
});
const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; scene.add(points);

const KIND = { SPARK: 0, ATTRACT: 1 };
function emit(x, y, z, vx, vy, vz, c, { life = 1.8, size = 1, drag = 1.6, grav = 5, alpha = 1, kind = KIND.SPARK, delay = 0, tgt } = {}) {
  const i = P.cursor; P.cursor = (P.cursor + 1) % MAX;
  P.pos.set([x, y, z], i * 3); P.vel.set([vx, vy, vz], i * 3); P.col.set([c.r, c.g, c.b], i * 3);
  if (tgt) P.tgt.set(tgt, i * 3);
  P.life[i] = life; P.max[i] = life; P.size[i] = size; P.base[i] = alpha; P.alpha[i] = 0;
  P.drag[i] = drag; P.grav[i] = grav; P.kind[i] = kind; P.delay[i] = delay;
  return i;
}
function stepParticles(dt) {
  const { pos, vel, tgt } = P;
  for (let i = 0; i < MAX; i++) {
    if (P.life[i] <= 0) { if (P.alpha[i] !== 0) { P.alpha[i] = 0; P.size[i] = 0; } continue; }
    P.life[i] -= dt;
    if (P.life[i] <= 0) { P.alpha[i] = 0; P.size[i] = 0; continue; } // a NaN here would smear across the whole bloom
    const age = P.max[i] - P.life[i], j = i * 3;
    if (P.kind[i] === KIND.ATTRACT && age > P.delay[i]) {
      const k = 9, d = Math.exp(-5 * dt);
      vel[j] = (vel[j] + (tgt[j] - pos[j]) * k * dt) * d;
      vel[j + 1] = (vel[j + 1] + (tgt[j + 1] - pos[j + 1]) * k * dt) * d;
      vel[j + 2] = (vel[j + 2] + (tgt[j + 2] - pos[j + 2]) * k * dt) * d;
    } else {
      const d = Math.exp(-P.drag[i] * dt);
      vel[j] *= d; vel[j + 1] = vel[j + 1] * d - P.grav[i] * dt; vel[j + 2] *= d;
    }
    pos[j] += vel[j] * dt; pos[j + 1] += vel[j + 1] * dt; pos[j + 2] += vel[j + 2] * dt;
    const t = P.life[i] / P.max[i];
    const fadeIn = Math.min(1, age / .05);
    P.alpha[i] = P.base[i] * fadeIn * (P.kind[i] === KIND.ATTRACT ? Math.min(1, t * 6) : Math.pow(Math.min(1, t * 1.6), 1.3));
  }
  aPos.needsUpdate = aCol.needsUpdate = aSize.needsUpdate = aAlpha.needsUpdate = true;
}

// ------------------------------------------------------------------ fireworks
const PALETTE = [0xffd27a, 0xff5a7a, 0x7ad7ff, 0xb98cff, 0x8affc1, 0xfff1d6, 0xff8a3d].map(c => new THREE.Color(c).multiplyScalar(2.2));
const GOLD = new THREE.Color(0xffc46b).multiplyScalar(2.4), WHITE = new THREE.Color(0xffffff).multiplyScalar(2.6);
const rockets = [];
const lights = Array.from({ length: 4 }, () => { const l = new THREE.PointLight(0xffffff, 0, 140, 1.2); scene.add(l); return { l, t: 9, i: 0 }; });
let lightCursor = 0;
const PADS = [-11, 0, 11].map(x => new THREE.Vector3(x, .6, -22));

function launch(target, opts = {}) {
  const pad = PADS.reduce((a, b) => Math.abs(b.x - target.x) < Math.abs(a.x - target.x) ? b : a);
  const from = pad.clone().add(new THREE.Vector3(rr(-1, 1), 0, rr(-1, 1)));
  rockets.push({ from, to: target.clone(), t: 0, dur: opts.dur ?? .8, color: opts.color ?? PALETTE[Math.floor(rnd() * PALETTE.length)], type: opts.type, player: !!opts.player, year: opts.year });
  sound.launch();
}
function stepRockets(dt) {
  for (let k = rockets.length - 1; k >= 0; k--) {
    const r = rockets[k]; r.t += dt;
    const u = Math.min(1, r.t / r.dur), e = 1 - Math.pow(1 - u, 2.2);
    const x = r.from.x + (r.to.x - r.from.x) * e, y = r.from.y + (r.to.y - r.from.y) * e, z = r.from.z + (r.to.z - r.from.z) * e;
    for (let s = 0; s < 3; s++) emit(x + rr(-.08, .08), y - s * .15, z, rr(-.6, .6), rr(-2, -.5), rr(-.6, .6), GOLD, { life: rr(.25, .5), size: rr(.35, .6), drag: 3, grav: 2, alpha: .9 });
    emit(x, y, z, 0, 0, 0, WHITE, { life: .06, size: 1.1 });
    if (u >= 1) { rockets.splice(k, 1); burst(r.to, r.color, r.type, r.player); }
  }
}
function burst(p, color, type, player) {
  type ??= ['peony', 'peony', 'willow', 'ring', 'crackle'][Math.floor(rnd() * 5)];
  const n = type === 'ring' ? 200 : type === 'willow' ? 280 : 380;
  const speed = type === 'willow' ? rr(9, 11) : rr(13, 16);
  const c = type === 'willow' ? GOLD : color;
  const axis = new THREE.Vector3(rr(-1, 1), rr(-1, 1), rr(-1, 1)).normalize();
  const u = new THREE.Vector3().crossVectors(axis, new THREE.Vector3(0, 1, 0)).normalize(), w = new THREE.Vector3().crossVectors(axis, u);
  for (let i = 0; i < n; i++) {
    let dx, dy, dz;
    if (type === 'ring') { const a = i / n * Math.PI * 2; dx = u.x * Math.cos(a) + w.x * Math.sin(a); dy = u.y * Math.cos(a) + w.y * Math.sin(a); dz = u.z * Math.cos(a) + w.z * Math.sin(a); }
    else { const y = rr(-1, 1), a = rr(0, Math.PI * 2), r = Math.sqrt(1 - y * y); dx = r * Math.cos(a); dy = y; dz = r * Math.sin(a); }
    const s = speed * rr(.82, 1.05);
    const tint = rnd() < .12 ? WHITE : c;
    emit(p.x, p.y, p.z, dx * s, dy * s, dz * s, tint, {
      life: type === 'willow' ? rr(2.6, 3.4) : rr(1.5, 2.2), size: rr(1.5, 2.1), alpha: 1.25, drag: type === 'willow' ? 1.25 : 1.7, grav: type === 'willow' ? 3.2 : 4.5,
    });
  }
  if (type === 'crackle') for (let i = 0; i < 120; i++) emit(p.x, p.y, p.z, rr(-6, 6), rr(-6, 6), rr(-6, 6), WHITE, { life: rr(.8, 1.4), size: rr(.4, .7), drag: 2.4, grav: 3 });
  const L = lights[lightCursor]; lightCursor = (lightCursor + 1) % lights.length;
  L.l.color.copy(c).multiplyScalar(1 / 2.2); L.l.position.copy(p); L.t = 0;
  sound.boom(Math.min(1, 0.5 + Math.abs(p.x) / 40), type === 'crackle');
  if (state.mode === 'play' && player) hitLanterns(p);
  shake = Math.min(1, shake + .25);
}
function stepLights(dt) { for (const L of lights) { L.t += dt; L.l.intensity = 900 * Math.exp(-L.t * 4.5); } }

// ------------------------------------------------------------------ lanterns (the targets)
const lanternGeo = (() => {
  const pts = [[.0, -.75], [.42, -.72], [.6, -.2], [.62, .3], [.5, .72], [.0, .78]].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, 16);
})();
const lanterns = [];
function spawnLantern(y0 = rr(-2, 6)) {
  const mat = new THREE.MeshStandardMaterial({ color: 0x5a2a12, roughness: .8, emissive: 0xff8a2a, emissiveIntensity: .35, side: THREE.DoubleSide });
  const m = new THREE.Mesh(lanternGeo, mat);
  m.position.set(rr(-14, 14), y0, rr(-35, -26)); m.scale.setScalar(rr(.85, 1.15));
  scene.add(m);
  lanterns.push({ m, vy: rr(.9, 1.5), sway: rr(0, 6.28), lit: false, glow: .35 });
}
function stepLanterns(dt, t) {
  for (let k = lanterns.length - 1; k >= 0; k--) {
    const L = lanterns[k];
    L.m.position.y += (L.lit ? L.vy * 2.4 : L.vy) * dt;
    L.m.position.x += Math.sin(t * .7 + L.sway) * .35 * dt;
    L.m.rotation.y += dt * .4;
    const target = L.lit ? (state.mode === 'finale' || state.mode === 'end' ? .9 : 2.2) : .3;
    L.glow += (target - L.glow) * Math.min(1, dt * 6);
    L.m.material.emissiveIntensity = L.glow + (L.lit ? Math.sin(t * 9 + L.sway) * .25 : 0);
    if (L.m.position.y > (L.lit ? 58 : 40)) { scene.remove(L.m); L.m.material.dispose(); lanterns.splice(k, 1); }
  }
  const want = state.mode === 'play' ? 13 : state.mode === 'intro' ? 9 : 0;
  if (lanterns.filter(l => !l.lit).length < want && rnd() < dt * 6) spawnLantern();
}
let lastHit = -9, streak = 0;
function hitLanterns(p) {
  let n = 0;
  for (const L of lanterns) {
    if (L.lit || L.m.position.distanceTo(p) > 7) continue;
    L.lit = true; n++;
    L.m.material.emissive.set(0xffb347);
    for (let i = 0; i < 40; i++) emit(L.m.position.x, L.m.position.y, L.m.position.z, rr(-3, 3), rr(-1, 4), rr(-3, 3), GOLD, { life: rr(.6, 1), size: rr(.5, .8), drag: 2.5, grav: 2 });
    pop(L.m.position, '+1');
  }
  if (!n) return;
  state.score += n; ui.score.textContent = state.score;
  streak = state.t - lastHit < 1.6 ? streak + 1 : 1; lastHit = state.t;
  const label = n >= 4 ? 'MEGA!' : n === 3 ? 'TRIPLE!' : n === 2 ? 'DOUBLE!' : streak >= 3 ? `${streak}x STREAK` : '';
  if (label) banner(label);
  sound.chime(n);
}

// ------------------------------------------------------------------ floating text
const v3 = new THREE.Vector3();
function toScreen(p) { v3.copy(p).project(camera); return { x: (v3.x * .5 + .5) * innerWidth, y: (-v3.y * .5 + .5) * innerHeight }; }
function pop(p, text) {
  const s = toScreen(p), el = document.createElement('span');
  el.className = 'ny-pop'; el.textContent = text; el.style.left = `${s.x}px`; el.style.top = `${s.y}px`;
  ui.pops.append(el); setTimeout(() => el.remove(), 1100);
}
function banner(text) {
  ui.pops.querySelectorAll('.ny-banner').forEach(b => b.remove());
  const el = document.createElement('span'); el.className = 'ny-banner'; el.textContent = text;
  ui.pops.append(el); setTimeout(() => el.remove(), 1200);
}

// ------------------------------------------------------------------ the year in fireworks
async function yearTargets(text) {
  await document.fonts.load('800 200px "Geist Variable"').catch(() => {});
  const c = document.createElement('canvas'); c.width = 900; c.height = 300;
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.font = '800 250px "Geist Variable", system-ui, sans-serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 450, 160);
  const img = g.getImageData(0, 0, 900, 300).data, out = [];
  for (let y = 0; y < 300; y += 3) for (let x = 0; x < 900; x += 3) if (img[(y * 900 + x) * 4 + 3] > 140) out.push([x, y]);
  return out;
}
let yearPts = [];
yearTargets(String(NEXT)).then(p => { yearPts = p; });
function formYear(center) {
  const aspect = innerWidth / innerHeight;
  const width = aspect < 1 ? 27 : 36, s = width / 900;
  const n = Math.min(yearPts.length, 5200);
  for (let i = 0; i < n; i++) {
    const [px, py] = yearPts[Math.floor(i * yearPts.length / n)];
    const tgt = [center.x + (px - 450) * s, center.y - (py - 150) * s, center.z];
    const c = rnd() < .35 ? WHITE : GOLD;
    emit(center.x + rr(-2, 2), center.y + rr(-2, 2), center.z, rr(-22, 22), rr(-16, 22), rr(-8, 8), c, { kind: KIND.ATTRACT, delay: rr(.25, .5), life: 9, size: rr(1, 1.3), alpha: 1.05, tgt });
  }
}

// ------------------------------------------------------------------ game state
const state = { mode: 'intro', t: 0, start: 0, score: 0, midnight: 0, finale: [], best: Number(localStorage.getItem(BEST_KEY) || 0) };
let shake = 0;
const showBest = () => root.querySelectorAll('.ny-best').forEach(el => { el.textContent = state.best ? `Your best: ${state.best} lanterns` : ''; });
showBest();

function startGame() {
  sound.unlock();
  for (const L of lanterns) { scene.remove(L.m); } lanterns.length = 0;
  for (let i = 0; i < 10; i++) spawnLantern(rr(4, 24));
  state.mode = 'play'; state.start = state.t; state.score = 0; streak = 0; ui.score.textContent = '0';
  ui.start.hidden = true; ui.end.hidden = true; ui.hud.hidden = false; root.classList.add('is-playing');
  ball.position.copy(towerTop); ball.material.emissiveIntensity = 0; ballLight.intensity = 0;
}
function midnight() {
  state.mode = 'finale'; state.midnight = state.t;
  ui.count.textContent = ''; ui.hud.hidden = true; root.classList.remove('is-playing');
  ui.flash.classList.remove('is-on'); void ui.flash.offsetWidth; ui.flash.classList.add('is-on');
  sound.boom(1, false); sound.boom(.8, true);
  const shells = Math.min(46, 10 + state.score * 1.5);
  state.finale = Array.from({ length: shells }, (_, i) => ({ at: .15 + i / shells * 5.2 + rr(-.1, .1), done: false }));
  const c = new THREE.Vector3(0, 31, -24);
  for (let i = 0; i < 260; i++) emit(towerTop.x, ball.position.y, towerTop.z, rr(-20, 20), rr(-6, 22), rr(-10, 10), rnd() < .5 ? WHITE : GOLD, { life: rr(1.6, 2.6), size: rr(.9, 1.4), drag: 1.4, grav: 4 });
  setTimeout(() => formYear(c), 0);
  state.best = Math.max(state.best, state.score); localStorage.setItem(BEST_KEY, String(state.best));
}
function endCard() {
  state.mode = 'end';
  ui.endScore.textContent = state.score; showBest();
  ui.end.hidden = false;
}

// input
const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 30), hit = new THREE.Vector3();
let lastTap = -1;
canvas.addEventListener('pointerdown', e => {
  if (state.mode !== 'play' || state.t - lastTap < .12) return;
  lastTap = state.t;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  if (!ray.ray.intersectPlane(plane, hit)) return;
  hit.y = Math.max(6, Math.min(48, hit.y));
  launch(hit, { player: true });
});
root.querySelectorAll('.ny-play').forEach(b => b.addEventListener('click', startGame));
root.querySelector('.ny-share').addEventListener('click', async () => {
  const url = location.origin + location.pathname;
  const text = `I lit ${state.score} lanterns before midnight 🎆 Can you beat me?`;
  try {
    if (navigator.share) await navigator.share({ title: `Light up ${NEXT}`, text, url });
    else { await navigator.clipboard.writeText(`${text} ${url}`); ui.toast.hidden = false; ui.toast.textContent = 'Link copied'; setTimeout(() => { ui.toast.hidden = true; }, 1800); }
  } catch { /* share sheet dismissed */ }
});
const sound = createSound();
ui.mute.addEventListener('click', () => { const on = sound.toggle(); ui.mute.setAttribute('aria-pressed', String(on)); ui.mute.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); ui.mute.classList.toggle('is-off', !on); });

// ------------------------------------------------------------------ render loop
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .85, .45, .82);
composer.addPass(bloom);
composer.addPass(new OutputPass());

function resize() {
  const w = innerWidth, h = innerHeight, aspect = w / h;
  const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2_600_000 / (w * h)));
  renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
  composer.setPixelRatio(ratio); composer.setSize(w, h);
  camera.aspect = aspect; camera.fov = aspect < 1 ? 62 : 44; camera.updateProjectionMatrix();
  pMat.uniforms.uScale.value = h * ratio / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2)) * .12;
  plane.constant = 30;
}
addEventListener('resize', resize); resize();

let attractAt = 0, last = performance.now();
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  state.t += dt; const t = state.t;
  pMat.uniforms.uTime.value = t;
  water.material.uniforms.time.value += dt * .6;

  if (state.mode === 'intro' || state.mode === 'end') {
    if (t > attractAt) { attractAt = t + rr(.9, 1.6); launch(new THREE.Vector3(rr(-12, 12), rr(20, 38), rr(-36, -28))); }
  }
  if (state.mode === 'play') {
    const left = ROUND - (t - state.start);
    const s = Math.max(0, Math.ceil(left));
    const clock = 24 * 3600 - s;
    ui.clock.textContent = [Math.floor(clock / 3600) % 24, Math.floor(clock / 60) % 60, clock % 60].map(v => String(v).padStart(2, '0')).join(':');
    // the ball drops down the spire over the last 10 seconds
    const drop = THREE.MathUtils.clamp((10 - left) / 10, 0, 1);
    ball.position.y = towerTop.y - drop * 9;
    ball.material.emissiveIntensity = drop * .25; ballLight.intensity = drop * 300;
    if (left <= 10 && left > 0) {
      const n = String(Math.ceil(left));
      if (ui.count.textContent !== n) { ui.count.textContent = n; ui.count.classList.remove('is-tick'); void ui.count.offsetWidth; ui.count.classList.add('is-tick'); sound.tick(10 - Math.ceil(left)); }
    }
    if (left <= 0) midnight();
  }
  if (state.mode === 'finale') {
    const ft = t - state.midnight;
    for (const f of state.finale) if (!f.done && ft >= f.at) { f.done = true; launch(new THREE.Vector3(rr(-14, 14), rr(14, 44), rr(-40, -30)), { dur: rr(.6, .9) }); }
    ball.visible = ft > 2.5;
    if (ft > 7.5) { ball.visible = true; endCard(); }
  }
  ball.rotation.y += dt * .8;

  stepRockets(dt); stepParticles(dt); stepLanterns(dt, t); stepLights(dt);

  shake *= Math.exp(-dt * 6);
  camera.position.set(camBase.x + Math.sin(t * .13) * 1.2 + (rnd() - .5) * shake * .25, camBase.y + Math.sin(t * .2) * .3 + (rnd() - .5) * shake * .25, camBase.z);
  camera.lookAt(camLook);
  composer.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// hooks for automated checks and screen capture
window.__newYear = {
  get state() { return { mode: state.mode, score: state.score, t: state.t, left: state.mode === 'play' ? ROUND - (state.t - state.start) : null }; },
  start: startGame,
  /** Screen point (CSS px) to tap to hit the best cluster of unlit lanterns, leading their motion. */
  aim(lead = .8) {
    const cands = lanterns.filter(l => !l.lit && l.m.position.y > 7 && l.m.position.y < 40);
    if (!cands.length) return null;
    const pred = l => l.m.position.clone().add(new THREE.Vector3(0, l.vy * lead, 0));
    let best = null, bestN = -1;
    for (const c of cands) { const p = pred(c); const n = cands.filter(o => pred(o).distanceTo(p) < 6.5).length; if (n > bestN) { bestN = n; best = p; } }
    return { ...toScreen(best), n: bestN };
  },
  ready: true,
};
