// AFTER HOURS — a first-person horror game in a Configuro showroom at night.
// Close the showroom: switch off the four displays, then get out. The exhibits reconfigure themselves when you look
// away, and the display mannequin only moves while you're not watching it.
import '@fontsource-variable/geist';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildWorld, ROOM, DOOR } from './world.js';
import { createSound } from './sound.js';
import './style.css';

const params = new URLSearchParams(location.search);
const TOUCH = matchMedia('(pointer: coarse)').matches;
const BEST_KEY = 'configuro.afterhours.best.v1';
const EYE = 1.65;
// ?film: capture mode for the reels. Nothing happens on its own; a script drives events through window.__AH.
const FILM = params.has('film');

// ------------------------------------------------------------------ DOM
const root = document.getElementById('ah-root');
root.innerHTML = `
  <canvas class="ah-canvas" aria-label="A dark showroom, seen in first person."></canvas>
  <div class="ah-hud" hidden>
    <div class="ah-obj"><span class="ah-obj-k">Close the showroom</span><span class="ah-obj-t">Switch off the displays <b>0/4</b></span></div>
    <div class="ah-dot"></div>
    <div class="ah-prompt" hidden></div>
  </div>
  <div class="ah-toast" aria-live="polite"></div>
  <div class="ah-typed" aria-live="assertive"></div>
  <div class="ah-scare"></div>
  <section class="ah-card ah-start">
    <p class="ah-kicker">Configuro showroom · night shift</p>
    <h1>AFTER<br>HOURS</h1>
    <p class="ah-lede">You're the last one here. Switch off every display and lock up.<br><em>Some things here don't like being looked away from.</em></p>
    <p class="ah-keys">${TOUCH ? 'Left thumb: walk · Right thumb: look' : '<b>WASD</b> walk · <b>Mouse</b> look · <b>E</b> switch off · <b>F</b> flashlight · <b>Shift</b> run'}</p>
    <button class="ah-play" type="button" disabled>Loading showroom…</button>
    <p class="ah-best"></p>
  </section>
  <section class="ah-card ah-end" hidden>
    <p class="ah-kicker"></p>
    <h2></h2>
    <p class="ah-stats"></p>
    <div class="ah-actions"><button class="ah-play" type="button">Play again</button></div>
    <p class="ah-ep">Episode 1 · comment what the showroom should do next</p>
  </section>
  <section class="ah-card ah-pause" hidden><h2>Paused</h2><p class="ah-lede">Click to keep going.</p></section>
  <div class="ah-touch" hidden><div class="ah-stick"><div class="ah-knob"></div></div><button class="ah-use" type="button" hidden>Switch off</button><button class="ah-torch" type="button" aria-label="Flashlight"></button></div>
  <button class="ah-mute" type="button" aria-label="Sound on"></button>
  <p class="ah-credit"><a href="https://configuro.studio/">Made in 3D by Configuro Studio</a> · 911 model: Karol Miklas, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Supra model: lbrtwlk, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>`;
const $ = s => root.querySelector(s);
const ui = {
  canvas: $('.ah-canvas'), hud: $('.ah-hud'), objN: $('.ah-obj-t b'), objK: $('.ah-obj-k'), objT: $('.ah-obj-t'), prompt: $('.ah-prompt'), toast: $('.ah-toast'), typed: $('.ah-typed'), scare: $('.ah-scare'),
  start: $('.ah-start'), startBtn: $('.ah-start .ah-play'), best: $('.ah-start .ah-best'), end: $('.ah-end'), pause: $('.ah-pause'),
  touch: $('.ah-touch'), stick: $('.ah-stick'), knob: $('.ah-knob'), use: $('.ah-use'), torch: $('.ah-torch'), mute: $('.ah-mute'),
};
if (params.has('clean')) root.classList.add('is-clean');

// ------------------------------------------------------------------ renderer
const renderer = new THREE.WebGLRenderer({ canvas: ui.canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Number(params.get('dpr')) || Math.min(devicePixelRatio, TOUCH ? 1.25 : 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#030407');
scene.fog = new THREE.FogExp2('#04050a', .045);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .22;
const camera = new THREE.PerspectiveCamera(70, 1, .05, 120);
camera.rotation.order = 'YXZ';
scene.add(camera);

// flashlight
const torch = new THREE.SpotLight('#fff4e0', 0, 20, .36, .65, 1.7);
torch.position.set(.18, -.22, .1); torch.castShadow = true; torch.shadow.mapSize.set(1024, 1024); torch.shadow.bias = -.0004; torch.shadow.camera.near = .2;
camera.add(torch); camera.add(torch.target); torch.target.position.set(0, -.08, -4);

// post: bloom, then grain / vignette / fear tint
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: params.has('hq') ? 4 : 0 }));
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), .45, .45, .9); composer.addPass(bloom);
const film = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, fear: { value: 0 }, dark: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, fear, dark; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + time*7.) * 43758.5453); }
    void main(){
      vec2 uv = vUv; vec2 d = uv - .5;
      float ca = .0015 + .004 * fear;
      vec3 c = vec3(texture2D(tDiffuse, uv + d*ca).r, texture2D(tDiffuse, uv).g, texture2D(tDiffuse, uv - d*ca).b);
      float v = smoothstep(.85, .2, length(d) * (1. + .35*fear + .25*dark));
      c *= mix(.35, 1., v);
      c += (h(uv*vec2(1920.,1080.)) - .5) * (.02 + .05*fear);
      c = mix(c, c * vec3(1.25,.7,.7), fear * .5);
      gl_FragColor = vec4(c, 1.);
    }`,
});
composer.addPass(film);
composer.addPass(new OutputPass());

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w / 2, h / 2);
  camera.aspect = w / h; camera.fov = w / h < .8 ? 78 : 70; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

// ------------------------------------------------------------------ world
const sound = createSound();
let W = null;
const startBtnLabel = 'Start shift';
buildWorld(scene, p => { ui.startBtn.textContent = `Loading showroom ${Math.round(p * 100)}%`; }, { reflect: false }).then(w => {
  W = w; reset(); ui.startBtn.disabled = false; ui.startBtn.textContent = startBtnLabel;
  if (params.has('autostart')) begin();
}).catch(e => { ui.startBtn.textContent = 'Could not load the showroom'; console.error(e); });
const best = Number(localStorage.getItem(BEST_KEY)) || 0;
if (best) ui.best.textContent = `Best escape: ${fmt(best)}`;
function fmt(s) { const m = Math.floor(s / 60), r = Math.floor(s % 60); return `${m}:${String(r).padStart(2, '0')}`; }

// ------------------------------------------------------------------ game state
const P = { x: 0, z: 8.4, yaw: 0, pitch: -.04, bob: 0, lastStep: 0, torch: true };
const G = { state: 'menu', t: 0, off: 0, lights: 1, flick: 0, spotted: 0, typed: false, typing: null, doorOpen: 0, caught: 0, hintMoved: false, manMoved: false, sawMan: 0 };
const M = { active: false, timer: 2, x: -11.2, z: -7.6 };
const LEVELS = [1, .62, .38, .18, 0];

function reset() {
  Object.assign(P, { x: 0, z: 8.4, yaw: 0, pitch: -.04, bob: 0, torch: true });
  Object.assign(G, { t: 0, off: 0, lights: 1, flick: 0, spotted: 0, typed: false, typing: null, doorOpen: 0, caught: 0, hintMoved: false, manMoved: false, sawMan: 0 });
  Object.assign(M, { active: false, timer: 2, x: -11.2, z: -7.6 });
  for (const e of Object.values(W.exhibits)) { e.setOn(true); e.changed = false; e.unseen = 0; e.sinceChange = 99; }
  W.exhibits.car.stage.rotation.y = .5; W.exhibits.car.model.setLights(false);
  W.exhibits.supra.stage.rotation.y = -.6; W.exhibits.supra.model.setLights(false);
  W.man.root.position.set(M.x, .12, M.z); W.man.root.rotation.y = .6; W.man.setPose(0); W.manSpot.intensity = 22;
  W.kiosk.typed = ''; W.kiosk.draw();
  W.room.leaves.forEach(l => (l.rotation.y = 0));
  W.room.exitLight.intensity = 0;
  applyLights(1);
  ui.objN.textContent = '0/4'; ui.objK.textContent = 'Close the showroom'; ui.objT.innerHTML = 'Switch off the displays <b>0/4</b>'; ui.objN = $('.ah-obj-t b');
  film.uniforms.fear.value = 0; ui.scare.classList.remove('is-on'); ui.typed.classList.remove('is-on'); ui.typed.textContent = '';
}

function applyLights(L) {
  G.lights = L;
  const { room } = W;
  room.house.forEach(l => (l.intensity = 30 * L));
  room.ledMat.color.setRGB(.36 * L + .02, .47 * L + .02, 1 * L + .05);
  room.posterMats.forEach(p => p.color.setScalar(.12 + .88 * L));
  room.stripMat.color.setRGB(.9 * L + .02, .92 * L + .02, 1 * L + .03);
  room.logoMat.color.setRGB(.55 * L + .03, .6 * L + .03, .9 * L + .05);
  room.hemi.intensity = .05 + .4 * L;
  scene.environmentIntensity = .08 + .16 * L;
  film.uniforms.dark.value = 1 - L;
}

let toastTimer = 0;
function toast(text, dur = 3.2) {
  if (FILM) return; ui.toast.textContent = text; ui.toast.classList.add('is-on'); toastTimer = dur; }

function begin() {
  if (!W) return;
  sound.unlock();
  if (G.state !== 'menu' && G.state !== 'end') return;
  if (G.state === 'end') reset();
  G.state = 'play'; ui.start.hidden = true; ui.end.hidden = true; ui.hud.hidden = false;
  root.classList.add('is-playing'); if (TOUCH) ui.touch.hidden = false;
  lock();
  setTimeout(() => toast('Switch off all four displays. Then lock up.', 4), 600);
}
ui.startBtn.addEventListener('click', begin);
$('.ah-end .ah-play').addEventListener('click', begin);
ui.mute.addEventListener('click', () => { const on = sound.toggle(); ui.mute.classList.toggle('is-off', !on); ui.mute.setAttribute('aria-label', on ? 'Sound on' : 'Sound off'); });

// ------------------------------------------------------------------ input
const keys = new Set();
addEventListener('keydown', e => {
  keys.add(e.code);
  if (G.state !== 'play') return;
  if (e.code === 'KeyE') interact();
  if (e.code === 'KeyF') toggleTorch();
});
addEventListener('keyup', e => keys.delete(e.code));
function lock() { if (!TOUCH && !params.has('nolock')) ui.canvas.requestPointerLock?.()?.catch?.(() => {}); }
ui.canvas.addEventListener('click', () => { if (G.state === 'play' && document.pointerLockElement !== ui.canvas) lock(); });
ui.pause.addEventListener('click', () => { ui.pause.hidden = true; lock(); });
document.addEventListener('pointerlockchange', () => {
  if (G.state === 'play' && !document.pointerLockElement && !params.has('nolock')) ui.pause.hidden = false;
  else ui.pause.hidden = true;
});
addEventListener('mousemove', e => {
  if (G.state !== 'play' || (document.pointerLockElement !== ui.canvas && !params.has('nolock'))) return;
  look(e.movementX, e.movementY, .0022);
});
function look(dx, dy, s) { P.yaw -= dx * s; P.pitch = THREE.MathUtils.clamp(P.pitch - dy * s, -1.25, 1.2); }
function toggleTorch() { P.torch = !P.torch; sound.clunk(); }

// touch: left half = joystick, right half = look
const stick = { id: null, x: 0, y: 0, ox: 0, oy: 0 }, lookT = { id: null, x: 0, y: 0 };
ui.canvas.addEventListener('touchstart', e => {
  for (const t of e.changedTouches) {
    if (t.clientX < innerWidth * .45 && stick.id === null) {
      Object.assign(stick, { id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 });
      ui.stick.style.transform = `translate(${t.clientX - 60}px, ${t.clientY - 60}px)`; ui.stick.classList.add('is-on');
    } else if (lookT.id === null) Object.assign(lookT, { id: t.identifier, x: t.clientX, y: t.clientY });
  }
}, { passive: true });
ui.canvas.addEventListener('touchmove', e => {
  for (const t of e.changedTouches) {
    if (t.identifier === stick.id) {
      const dx = t.clientX - stick.ox, dy = t.clientY - stick.oy, l = Math.min(1, Math.hypot(dx, dy) / 55), a = Math.atan2(dy, dx);
      stick.x = Math.cos(a) * l; stick.y = Math.sin(a) * l; ui.knob.style.transform = `translate(${stick.x * 40}px, ${stick.y * 40}px)`;
    } else if (t.identifier === lookT.id) { look(t.clientX - lookT.x, t.clientY - lookT.y, .0045); lookT.x = t.clientX; lookT.y = t.clientY; }
  }
}, { passive: true });
const endTouch = e => { for (const t of e.changedTouches) { if (t.identifier === stick.id) { stick.id = null; stick.x = stick.y = 0; ui.knob.style.transform = ''; ui.stick.classList.remove('is-on'); } if (t.identifier === lookT.id) lookT.id = null; } };
ui.canvas.addEventListener('touchend', endTouch); ui.canvas.addEventListener('touchcancel', endTouch);
ui.use.addEventListener('click', () => interact());
ui.torch.addEventListener('click', () => toggleTorch());

// ------------------------------------------------------------------ visibility
const frustum = new THREE.Frustum(), projM = new THREE.Matrix4(), sphere = new THREE.Sphere(), ray = new THREE.Ray(), hit = new THREE.Vector3();
function updateFrustum() { camera.updateMatrixWorld(); projM.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse); frustum.setFromProjectionMatrix(projM); }
/** Is a sphere at p (radius r) on screen and not hidden behind a pillar or the car? */
function seen(p, r, skipBox = -1) {
  sphere.center.copy(p); sphere.radius = r;
  if (!frustum.intersectsSphere(sphere)) return false;
  const dist = camera.position.distanceTo(p);
  ray.origin.copy(camera.position); ray.direction.subVectors(p, camera.position).normalize();
  for (let i = 0; i < W.occluders.length; i++) {
    if (i === skipBox) continue;
    if (W.occluders[i].containsPoint(p)) continue;
    if (ray.intersectBox(W.occluders[i], hit) && camera.position.distanceTo(hit) < dist - r) return false;
  }
  return true;
}

// ------------------------------------------------------------------ interaction
function nearestSwitch() {
  let best = null, bd = 2.1;
  for (const e of Object.values(W.exhibits)) {
    if (!e.on) continue;
    const d = Math.hypot(e.switchPos.x - P.x, e.switchPos.z - P.z);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function interact() {
  const e = nearestSwitch(); if (!e) return;
  e.setOn(false); sound.clunk();
  G.off++; G.flick = 1.1; sound.flicker();
  drawKiosk();
  ui.objN.textContent = `${G.off}/4`;
  if (G.off === 1) { M.active = true; W.manSpot.intensity = 0; toast('Somewhere behind you, a sheet slides to the floor.', 3.8); }
  if (G.off === 2) toast('Two to go.');
  if (G.off === 3) toast('One more. Keep your eyes open.');
  if (G.off === 4) {
    toast('The door just unlocked. GET OUT.', 4);
    ui.objK.textContent = 'Get out'; ui.objT.textContent = 'Reach the front door';
    sound.door();
  }
}
const ORDER = ['car', 'keys', 'supra', 'sofa'];
function drawKiosk() { W.kiosk.draw(G.off === 4 ? 'Doors unlocked' : 'Closing checklist', ORDER.map(id => !W.exhibits[id].on)); }

// keyboard types a message by itself
function startTyping(msg) {
  G.typed = true;
  const kb = W.exhibits.keys.model;
  G.typing = { kb, msg, i: 0, t: .4 };
}
function updateTyping(dt) {
  const T = G.typing; if (!T) return;
  for (const k of T.kb.keys) k.press = Math.max(0, (k.press || 0) - dt * 6);
  T.t -= dt;
  if (T.t <= 0 && T.i < T.msg.length) {
    const ch = T.msg[T.i++];
    const code = ch === ' ' ? 'Space' : ch === '.' ? 'Period' : 'Key' + ch;
    const k = T.kb.keys.find(q => q.code === code); if (k) k.press = 1;
    sound.key();
    W.kiosk.typed = T.msg.slice(0, T.i); W.kiosk.draw('', 0, true);
    ui.typed.textContent = W.kiosk.typed; ui.typed.classList.add('is-on');
    T.t = ch === ' ' ? .45 : .2;
  } else if (T.i >= T.msg.length && T.t < -1.2) {
    G.typing = null; ui.typed.classList.remove('is-on');
    // ...and it's right behind you
    const bx = P.x + Math.sin(P.yaw) * 2.8, bz = P.z + Math.cos(P.yaw) * 2.8;
    if (!FILM && free(bx, bz, .4)) { M.x = bx; M.z = bz; placeMan(3); sound.creak(.6); M.timer = 1.8; }
  }
  T.kb.syncPress();
}

// ------------------------------------------------------------------ movement & collisions
function free(x, z, r) {
  if (Math.abs(x) > ROOM.x - r || z < ROOM.zBack + r || z > ROOM.zFront - r) return false;
  for (const c of W.colliders) if (Math.hypot(x - c.x, z - c.z) < c.r + r) return false;
  return true;
}
function movePlayer(dt) {
  let fx = 0, fz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) fz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) fz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) fx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) fx += 1;
  fx += stick.x; fz += stick.y;
  const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
  const sprint = keys.has('ShiftLeft') || keys.has('ShiftRight') || Math.hypot(stick.x, stick.y) > .95;
  const sp = (sprint ? 4.6 : 2.7) * dt;
  const s = Math.sin(P.yaw), c = Math.cos(P.yaw);
  const dx = (fx * c + fz * s) * sp, dz = (-fx * s + fz * c) * sp;
  const exiting = G.doorOpen > .5 && Math.abs(P.x) < DOOR.x - .3;
  const ok = (x, z) => free(x, z, .3) || (exiting && z > ROOM.zFront - 1.5 && Math.abs(x) < DOOR.x - .3 && z < ROOM.zFront + 2);
  if (ok(P.x + dx, P.z)) P.x += dx;
  if (ok(P.x, P.z + dz)) P.z += dz;
  const moving = Math.hypot(dx, dz) / dt;
  P.bob += moving * dt * 2.2;
  if (moving > .5 && Math.floor(P.bob / Math.PI) !== P.lastStep) { P.lastStep = Math.floor(P.bob / Math.PI); sound.step(sprint); }
  return moving;
}

// ------------------------------------------------------------------ mannequin
const manTarget = new THREE.Vector3();
function placeMan(pose) {
  const m = W.man; m.root.position.set(M.x, 0, M.z);
  m.root.rotation.y = Math.atan2(P.x - M.x, P.z - M.z);
  m.setPose(pose ?? 1 + Math.floor(Math.random() * 4)); m.setJaw(0);
}
function updateMan(dt, manVisible) {
  if (!M.active) return;
  const dist = Math.hypot(P.x - M.x, P.z - M.z);
  if (manVisible) { if (M.timer < .15) M.timer = .15; return; }
  M.timer -= dt;
  if (M.timer > 0) return;
  const off = G.off;
  M.timer = Math.max(.22, .62 - off * .1) * (.8 + Math.random() * .4);
  const step = Math.min(dist - .5, .45 + off * .12 + (dist > 12 ? .5 : 0));
  let a = Math.atan2(P.x - M.x, P.z - M.z);
  for (const da of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) {
    const nx = M.x + Math.sin(a + da) * step, nz = M.z + Math.cos(a + da) * step;
    if (free(nx, nz, .3)) { M.x = nx; M.z = nz; break; }
  }
  placeMan();
  G.manMoved = true;
  sound.creak(THREE.MathUtils.clamp(1 - dist / 16, .05, .45));
  if (Math.hypot(P.x - M.x, P.z - M.z) < .95) caught();
}
function caught() {
  if (G.state !== 'play') return;
  G.state = 'caught'; G.caught = 0;
  // put it right in your face
  // it appears a few steps away... then rushes your face
  const fx = P.x - Math.sin(P.yaw) * 2.2, fz = P.z - Math.cos(P.yaw) * 2.2;
  M.x = fx; M.z = fz; placeMan(4); P.torch = true;
  sound.scare(); ui.scare.classList.add('is-on');
  document.exitPointerLock?.();
  if (!FILM) setTimeout(() => finish(false), 1700);
}
function finish(won) {
  G.state = 'end'; root.classList.remove('is-playing'); ui.hud.hidden = true; ui.touch.hidden = true; ui.pause.hidden = true;
  ui.scare.classList.remove('is-on'); film.uniforms.fear.value = .25;
  const kicker = $('.ah-end .ah-kicker'), h2 = $('.ah-end h2'), stats = $('.ah-end .ah-stats');
  if (won) {
    sound.win();
    const prev = Number(localStorage.getItem(BEST_KEY)) || 0; const pb = !prev || G.t < prev; if (pb) localStorage.setItem(BEST_KEY, String(G.t));
    kicker.textContent = 'Showroom closed'; h2.textContent = `You got out in ${fmt(G.t)}`;
    stats.textContent = `${G.spotted} change${G.spotted === 1 ? '' : 's'} spotted${pb ? ' · new best' : ''}`;
  } else {
    kicker.textContent = 'You looked away'; h2.textContent = 'It got you.';
    stats.textContent = `Displays off: ${G.off}/4 · ${G.spotted} change${G.spotted === 1 ? '' : 's'} spotted`;
  }
  ui.end.hidden = false;
  document.exitPointerLock?.();
}

// ------------------------------------------------------------------ main loop
let last = performance.now(), now = 0;
function frame() {
  const t = performance.now(), dt = Math.min((t - last) / 1000, 1 / 20); last = t; now += dt;
  film.uniforms.time.value = now % 100;
  if (W) { tick(dt, now); W.man.update(now, dt); }
  composer.render();
  window.__AH && (window.__AH.frames = (window.__AH.frames || 0) + 1);
  requestAnimationFrame(frame);
}
function tick(dt, now) {
  const playing = G.state === 'play' && ui.pause.hidden;
  let moving = 0;
  if (playing) { G.t += dt; moving = movePlayer(dt); }
  else if (G.state === 'menu') { P.yaw = Math.sin(now * .12) * .35 + .1; P.pitch = -.06; }

  // camera
  camera.position.set(P.x, EYE + Math.sin(P.bob) * .03 * (FILM ? 1 : Math.min(1, moving / 2)), P.z);
  camera.rotation.set(P.pitch, P.yaw, Math.sin(P.bob * .5) * .004 * Math.min(1, moving / 2));
  updateFrustum();

  // house lights: step down per display, with a flicker on each change
  if (G.flick > 0) {
    G.flick -= dt;
    const target = LEVELS[G.off];
    applyLights(G.flick > 0 ? (Math.sin(G.flick * 23) > .2 ? LEVELS[Math.max(0, G.off - 1)] : target * .3) : target);
  }
  // display lights shiver when the mannequin is near
  const dist = Math.hypot(P.x - M.x, P.z - M.z);
  const near = M.active ? THREE.MathUtils.clamp(1 - (dist - 1.2) / 7, 0, 1) : 0;
  torch.intensity = G.state === 'caught' ? 6 : P.torch ? (near > .6 && Math.sin(now * 31) * Math.sin(now * 7) > .6 ? 3 : 16) : 0;

  if (playing) {
    // exhibits change while unseen; noticing it plays a sting
    for (const e of Object.values(W.exhibits)) {
      const vis = seen(e.pos, e.r * .9);
      e.sinceChange += dt;
      if (vis) {
        if (e.changed && e.sinceChange > .25) {
          e.changed = false; G.spotted++; sound.sting();
          if (G.spotted === 1) toast('Was it that colour before?');
          if (e.id === 'car' || e.id === 'supra') setTimeout(() => e.model.setLights(false), 900);
        }
        e.unseen = 0;
      } else if (!e.changed) {
        if (FILM) continue;
        e.unseen += dt;
        const wait = 2.5 + (e.id.length % 3);
        if (e.unseen > wait && Math.hypot(e.pos.x - P.x, e.pos.z - P.z) > 2.5) { e.change(camera.position); e.changed = true; e.sinceChange = 0; }
      }
    }

    // mannequin
    const manPos = W.man.root.position;
    const manVisible = seen(new THREE.Vector3(manPos.x, 1.2, manPos.z), .6);
    if (manVisible && G.manMoved && !G.hintMoved) { G.hintMoved = true; toast('It only moves when you look away.', 3.6); }
    if (manVisible) G.sawMan += dt;
    if (!FILM) updateMan(dt, manVisible);
    sound.heart(near, now);
    film.uniforms.fear.value += ((manVisible ? near : near * .6) - film.uniforms.fear.value) * Math.min(1, dt * 3);

    // scripted: after two displays the keyboard writes to you
    if (!FILM && G.off >= 2 && !G.typed && seen(W.exhibits.keys.pos, 1) && Math.hypot(W.exhibits.keys.pos.x - P.x, W.exhibits.keys.pos.z - P.z) < 9) startTyping('BEHIND YOU');
    updateTyping(dt);

    // prompt
    const sw = nearestSwitch();
    if (sw) { ui.prompt.hidden = false; ui.prompt.innerHTML = TOUCH ? `Switch off ${sw.name}` : `<kbd>E</kbd> Switch off ${sw.name}`; ui.use.hidden = !TOUCH; }
    else { ui.prompt.hidden = true; ui.use.hidden = true; }

    // the end: door slides open, reach it to win
    if (G.off === 4) {
      G.doorOpen = Math.min(1, G.doorOpen + dt * .6);
      W.room.leaves.forEach((l, i) => (l.rotation.y = (i ? -1 : 1) * G.doorOpen * 1.35));
      W.room.exitLight.intensity = 3 + Math.sin(now * 3) * 1.2;
      if (P.z > ROOM.zFront + .4) finish(true);
    }
    sound.ambience(G.lights, Math.max(1 - G.lights, near));
  } else if (G.state === 'caught') {
    // hold the face, slight shake
    G.caught += dt;
    const k = Math.min(1, Math.max(0, (G.caught - .12) / .22)), ease = k * k;
    const d = 2.2 - 1.45 * ease;
    W.man.root.position.set(P.x - Math.sin(P.yaw) * d, ease * (EYE - 1.84) + .02, P.z - Math.cos(P.yaw) * d);
    W.man.setJaw(ease);
    camera.position.x += (Math.random() - .5) * .02; camera.position.y += (Math.random() - .5) * .02;
    camera.lookAt(W.man.head.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -.08, 0)));
    W.man.neck.rotation.z = Math.sin(G.caught * 40) * .08 * Math.max(0, 1 - G.caught);
    film.uniforms.fear.value = Math.min(1, G.caught * 3);
  }

  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove('is-on'); }
}
requestAnimationFrame(frame);

// ------------------------------------------------------------------ debug / capture hooks
window.__AH = {
  get state() { return G.state; }, G, P, M, get world() { return W; }, camera, begin, reset, interact, caught, finish, toast,
  view(x, z, yaw, pitch = -.04, bob = 0) { Object.assign(P, { x, z, yaw, pitch, bob }); },
  // film helpers
  change(id) { const e = W.exhibits[id]; e.change(camera.position); e.changed = true; e.sinceChange = 0; },
  type(msg) { startTyping(msg); },
  place(x, z, pose, faceX = P.x, faceZ = P.z) { M.active = true; M.x = x; M.z = z; const g = W.man; g.root.position.set(x, 0, z); g.root.rotation.y = Math.atan2(faceX - x, faceZ - z); g.setPose(pose); g.setJaw(0); },
  off(id) { const e = W.exhibits[id]; if (!e.on) return; const s = P.x, t = P.z; P.x = e.switchPos.x; P.z = e.switchPos.z + .3; interact(); P.x = s; P.z = t; },
  unscare() { G.state = 'play'; ui.scare.classList.remove('is-on'); film.uniforms.fear.value = 0; },
  torch(on) { P.torch = on; },
  clearTyped() { ui.typed.classList.remove('is-on'); },
};
