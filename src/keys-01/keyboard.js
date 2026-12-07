// KEYS 01: a procedural 65% mechanical keyboard. Every part is generated here (no model files):
// sculpted keycaps with cylindrical dish, switches, plate, PCB, foam, the aluminium tray case, the back weight
// and an RGB underglow strip. Units: 1 = one key unit (19.05 mm). The board is centred on the origin.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ------------------------------------------------------------------ layout (65%, 68 keys, 16u wide)
// [legend, width, KeyboardEvent.code, kind]  kind: a = alpha, m = modifier, x = accent
const ROWS = [
  [['esc', 1, 'Escape', 'x'], ['!\n1', 1, 'Digit1'], ['@\n2', 1, 'Digit2'], ['#\n3', 1, 'Digit3'], ['$\n4', 1, 'Digit4'], ['%\n5', 1, 'Digit5'], ['^\n6', 1, 'Digit6'], ['&\n7', 1, 'Digit7'], ['*\n8', 1, 'Digit8'], ['(\n9', 1, 'Digit9'], [')\n0', 1, 'Digit0'], ['_\n-', 1, 'Minus'], ['+\n=', 1, 'Equal'], ['bksp', 2, 'Backspace', 'm'], ['del', 1, 'Delete', 'm']],
  [['tab', 1.5, 'Tab', 'm'], ...'QWERTYUIOP'.split('').map(c => [c, 1, 'Key' + c]), ['{\n[', 1, 'BracketLeft'], ['}\n]', 1, 'BracketRight'], ['|\n\\', 1.5, 'Backslash'], ['pgup', 1, 'PageUp', 'm']],
  [['caps', 1.75, 'CapsLock', 'm'], ...'ASDFGHJKL'.split('').map(c => [c, 1, 'Key' + c]), [':\n;', 1, 'Semicolon'], ['"\n\'', 1, 'Quote'], ['enter', 2.25, 'Enter', 'x'], ['pgdn', 1, 'PageDown', 'm']],
  [['shift', 2.25, 'ShiftLeft', 'm'], ...'ZXCVBNM'.split('').map(c => [c, 1, 'Key' + c]), ['<\n,', 1, 'Comma'], ['>\n.', 1, 'Period'], ['?\n/', 1, 'Slash'], ['shift', 1.75, 'ShiftRight', 'm'], ['↑', 1, 'ArrowUp', 'm'], ['end', 1, 'End', 'm']],
  [['ctrl', 1.25, 'ControlLeft', 'm'], ['◆', 1.25, 'MetaLeft', 'm'], ['alt', 1.25, 'AltLeft', 'm'], ['', 6.25, 'Space'], ['alt', 1, 'AltRight', 'm'], ['fn', 1, 'Fn', 'm'], ['ctrl', 1, 'ControlRight', 'm'], ['←', 1, 'ArrowLeft', 'm'], ['↓', 1, 'ArrowDown', 'm'], ['→', 1, 'ArrowRight', 'm']],
];
export const WIDTH = 16, DEPTH = 5;
// Cherry-like row profile: [cap height, tilt (rad, + leans the top toward the typist)]
const PROFILE = [[.56, .17], [.5, .08], [.46, 0], [.48, -.07], [.48, -.12]];
export const TRAVEL = .2; // 4 mm

// ------------------------------------------------------------------ colour data
export const COLORWAYS = {
  sakura: { name: 'Sakura', alpha: '#f4e7e4', mod: '#2b2427', accent: '#ef8ca6', la: '#2b2427', lm: '#f2b3c3', lx: '#2b2427', mat: '#2a2226', price: 119 },
  synthwave: { name: 'Synthwave', alpha: '#1d1631', mod: '#2c1f4d', accent: '#ff3ea5', la: '#3fe9ff', lm: '#ff3ea5', lx: '#1d1631', mat: '#140f22', price: 129 },
  matcha: { name: 'Matcha', alpha: '#ebe6d4', mod: '#5e7a4f', accent: '#c4a64a', la: '#40573a', lm: '#ebe6d4', lx: '#2d3a27', mat: '#2c3527', price: 109 },
  ember: { name: 'Ember', alpha: '#2c2c2f', mod: '#47474c', accent: '#ff6a1f', la: '#ff7a33', lm: '#e8e8ea', lx: '#1b1b1c', mat: '#1c1c1e', price: 119 },
  milk: { name: 'Milk', alpha: '#f5f4f0', mod: '#e1dfd8', accent: '#9fc6ff', la: '#7c7c80', lm: '#7c7c80', lx: '#ffffff', mat: '#dcd9d2', price: 99 },
  midnight: { name: 'Midnight', alpha: '#1b2339', mod: '#121828', accent: '#e8443d', la: '#e9ecf5', lm: '#8190b6', lx: '#ffffff', mat: '#0f1424', price: 119 },
};
export const CASES = {
  silver: { name: 'Silver', color: '#c9ccd1' },
  black: { name: 'Space black', color: '#1f2023' },
  navy: { name: 'Navy', color: '#1f2c4d' },
  sakura: { name: 'Sakura', color: '#e8aab8' },
  olive: { name: 'Olive', color: '#6c7148' },
  orange: { name: 'Ember', color: '#f2672a' },
  frost: { name: 'Frosted', color: '#e9eef5', frost: true },
};
export const FINISHES = { anodized: { name: 'Anodized', price: 0 }, cerakote: { name: 'Cerakote', price: 15 }, polished: { name: 'Mirror', price: 45 } };
export const PLATES = {
  aluminum: { name: 'Aluminium', color: '#a9acb2', metal: 1, rough: .52, price: 0 },
  brass: { name: 'Brass', color: '#d6a54a', metal: 1, rough: .3, price: 25 },
  carbon: { name: 'Carbon', color: '#26272a', metal: .2, rough: .45, price: 20 },
  pom: { name: 'POM', color: '#efeeea', metal: 0, rough: .7, price: 10 },
};
export const WEIGHTS = {
  brass: { name: 'Brass', color: '#d9a94e', rough: .18, price: 0 },
  copper: { name: 'Copper', color: '#d07a52', rough: .2, price: 20 },
  chrome: { name: 'Mirror', color: '#e8eaee', rough: .04, price: 25 },
  black: { name: 'PVD black', color: '#1c1c1e', rough: .22, price: 15 },
};
export const SWITCHES = {
  linear: { name: 'Linear', note: 'Smooth · 45 g · thock', stem: '#e2312f', price: 38 },
  tactile: { name: 'Tactile', note: 'Bump · 55 g · crisp', stem: '#8a5530', price: 42 },
  clicky: { name: 'Clicky', note: 'Click · 60 g · loud', stem: '#2f6fe3', price: 34 },
  silent: { name: 'Silent', note: 'Damped · 40 g · quiet', stem: '#2a2a2e', price: 49 },
};

// ------------------------------------------------------------------ geometry helpers
/** Points around a rounded rectangle (centre 0): n per corner arc plus m along each straight edge.
 *  The count depends only on n and m, so rings of different sizes connect one-to-one. */
function rrect(w, d, r, n = 5, m = 0) {
  const pts = [], hw = w / 2, hd = d / 2;
  r = Math.min(r, hw - 1e-3, hd - 1e-3);
  const corners = [[hw - r, hd - r, 0], [-hw + r, hd - r, Math.PI / 2], [-hw + r, -hd + r, Math.PI], [hw - r, -hd + r, Math.PI * 1.5]];
  const arc = ([cx, cz, a0], i) => { const a = a0 + (i / n) * Math.PI / 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; };
  corners.forEach((c, k) => {
    for (let i = 0; i <= n; i++) pts.push(arc(c, i));
    const [x0, z0] = arc(c, n), [x1, z1] = arc(corners[(k + 1) % 4], 0);
    for (let j = 1; j <= m; j++) { const t = j / (m + 1); pts.push([x0 + (x1 - x0) * t, z0 + (z1 - z0) * t]); }
  });
  return pts;
}
const CAP_N = 5, CAP_M = 9;

const geoCache = new Map();
/** A sculpted keycap: lofted rounded-rect walls that taper, a rounded top edge and a cylindrical dish. */
function keycapGeometry(units, h) {
  const key = `${units}|${h}`;
  if (geoCache.has(key)) return geoCache.get(key);
  const bw = units - .06, bd = .94, tw = units - .3, td = .7, dish = .035;
  const dishY = (x, hw) => -dish * Math.max(0, 1 - (x / hw) ** 2);
  const rings = [
    { w: bw, d: bd, r: .06, y: 0, dish: 0 },
    { w: bw - .04, d: bd - .04, r: .07, y: h * .45, dish: 0 },
    { w: tw + .05, d: td + .05, r: .1, y: h - .035, dish: .6 },
    { w: tw, d: td, r: .09, y: h, dish: 1 },
  ];
  const pos = [], idx = [];
  const N = rrect(1, 1, .1, CAP_N, CAP_M).length;
  for (const ring of rings) for (const [x, z] of rrect(ring.w, ring.d, ring.r, CAP_N, CAP_M)) pos.push(x, ring.y + ring.dish * dishY(x, tw / 2), z);
  for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) {
    const a = k * N + i, b = k * N + (i + 1) % N, c = (k + 1) * N + i, d = (k + 1) * N + (i + 1) % N;
    idx.push(a, c, b, b, c, d);
  }
  // top cap: concentric rings shrinking to the centre, following the dish
  const top = rrect(tw, td, .09, CAP_N, CAP_M);
  let prev = (rings.length - 1) * N;
  const steps = 7;
  for (let s = 1; s <= steps; s++) {
    const f = 1 - s / (steps + .001);
    const start = pos.length / 3;
    for (const [x, z] of top) { const X = x * f, Z = z * f; pos.push(X, h + dishY(X, tw / 2), Z); }
    for (let i = 0; i < N; i++) { const a = prev + i, b = prev + (i + 1) % N, c = start + i, d = start + (i + 1) % N; idx.push(a, c, b, b, c, d); }
    prev = start;
  }
  const centre = pos.length / 3; pos.push(0, h - dish, 0);
  for (let i = 0; i < N; i++) idx.push(prev + i, centre, prev + (i + 1) % N);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.userData = { tw, td, dish, h };
  geoCache.set(key, g);
  return g;
}

/** A legend decal that follows the keycap dish. */
function legendGeometry(cap, units, uv) {
  const { tw, td, dish, h } = cap.userData;
  const w = Math.min(tw * .86, .62), d = td * .86;
  const g = new THREE.PlaneGeometry(w, d, 10, 1);
  g.rotateX(-Math.PI / 2);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setY(i, h + .004 - dish * Math.max(0, 1 - (x / (tw / 2)) ** 2)); }
  const u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, uv[0] + u.getX(i) * uv[2], uv[1] + u.getY(i) * uv[3]);
  g.userData.units = units;
  return g;
}

/** Atlas of every legend (white on transparent): tinted per key group by material colour. */
function legendAtlas(keys) {
  const cols = 9, cell = 256, rows = Math.ceil(keys.length / cols);
  const c = document.createElement('canvas'); c.width = cols * cell; c.height = rows * cell;
  const g = c.getContext('2d');
  const draw = () => {
  g.clearRect(0, 0, c.width, c.height);
  g.fillStyle = '#fff'; g.textBaseline = 'middle';
  keys.forEach((k, i) => {
    const x0 = (i % cols) * cell, y0 = Math.floor(i / cols) * cell;
    const pad = 30;
    const lines = k.label.split('\n');
    if (k.kind === 'm' || k.kind === 'x' && k.label.length > 1) {
      g.font = `600 ${k.label.length > 3 ? 54 : 62}px "Geist Variable", system-ui, sans-serif`; g.textAlign = 'left';
      g.fillText(k.label, x0 + pad, y0 + pad + 34);
    } else if (lines.length === 2) {
      g.textAlign = 'left'; g.font = `600 68px "Geist Variable", system-ui, sans-serif`;
      g.fillText(lines[0], x0 + pad, y0 + pad + 40); g.fillText(lines[1], x0 + pad, y0 + cell - pad - 48);
    } else {
      g.textAlign = 'left'; g.font = `600 ${k.label.length === 1 && /[←→↑↓◆]/.test(k.label) ? 80 : 92}px "Geist Variable", system-ui, sans-serif`;
      g.fillText(k.label, x0 + pad, y0 + pad + 52);
    }
    k.uv = [(i % cols) / cols, 1 - (Math.floor(i / cols) + 1) / rows, 1 / cols, 1 / rows];
  });
  };
  draw();
  const t = new THREE.CanvasTexture(c);
  t.userData.redraw = () => { draw(); t.needsUpdate = true; };
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true;
  return t;
}

/** Fine noise used as a roughness map (PBT texture, bead-blasted aluminium). */
function noiseTexture(size = 256, lo = 150, hi = 255) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), im = g.createImageData(size, size);
  for (let i = 0; i < size * size; i++) { const v = lo + Math.random() * (hi - lo); im.data.set([v, v, v, 255], i * 4); }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 4);
  return t;
}

/** Radial soft dot for the per-key glow and the desk light pool. */
export function glowTexture(size = 128) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.35, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

/** Carbon weave for the carbon plate. */
function carbonTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const gr = (x + y) % 2 ? g.createLinearGradient(x * 8, 0, x * 8 + 8, 0) : g.createLinearGradient(0, y * 8, 0, y * 8 + 8);
    gr.addColorStop(0, '#1b1c1e'); gr.addColorStop(.5, '#3a3b3f'); gr.addColorStop(1, '#1b1c1e');
    g.fillStyle = gr; g.fillRect(x * 8, y * 8, 8, 8);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 4); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** PCB: solder mask with gold traces and pads. */
function pcbTexture(keys) {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 640;
  const g = c.getContext('2d'), sx = c.width / WIDTH, sz = c.height / DEPTH;
  g.fillStyle = '#0d3b2a'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = 'rgba(214,170,80,.55)'; g.lineWidth = 3;
  for (let i = 0; i < 70; i++) { g.beginPath(); let x = Math.random() * c.width, y = Math.random() * c.height; g.moveTo(x, y); for (let j = 0; j < 4; j++) { (j % 2 ? (y += (Math.random() - .5) * 220) : (x += (Math.random() - .5) * 420)); g.lineTo(x, y); } g.stroke(); }
  for (const k of keys) {
    const x = (k.x + WIDTH / 2) * sx, y = (k.z + DEPTH / 2) * sz;
    g.fillStyle = '#e8c46a'; g.beginPath(); g.arc(x - 22, y - 14, 9, 0, 7); g.arc(x + 16, y - 26, 9, 0, 7); g.fill();
    g.fillStyle = '#f2f2f2'; g.fillRect(x - 14, y + 18, 28, 12);
  }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.font = '600 34px monospace'; g.fillText('KEYS 01 · HOT-SWAP · REV B', 60, c.height - 30);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// ------------------------------------------------------------------ the board
export function createKeyboard() {
  const root = new THREE.Group(); root.name = 'keyboard';
  const tilt = new THREE.Group(); tilt.rotation.x = .1; tilt.position.y = .36; root.add(tilt); // typing angle (~6°), on feet

  // keys with positions
  const keys = [];
  ROWS.forEach((row, r) => {
    let x = -WIDTH / 2;
    for (const [label, w, code, kind = 'a'] of row) {
      keys.push({ label, w, code, kind, row: r, x: x + w / 2, z: -DEPTH / 2 + r + .5 });
      x += w;
    }
  });

  // layers (each its own group so the exploded view can lift it)
  const L = {};
  for (const n of ['case', 'weight', 'foam', 'pcb', 'plate', 'switches', 'caps']) { L[n] = new THREE.Group(); L[n].name = n; tilt.add(L[n]); }
  const BASE = { case: 0, weight: 0, foam: .28, pcb: .42, plate: .62, switches: .66, caps: 1.08 };
  for (const [n, y] of Object.entries(BASE)) L[n].position.y = y;

  const pbt = noiseTexture(256, 175, 255);
  const brushed = noiseTexture(256, 120, 200);

  // ---- case: tray walls + floor
  const CW = WIDTH + .9, CD = DEPTH + .9, CH = 1.22;
  const shape = new THREE.Shape(), hole = new THREE.Path();
  const outer = rrect(CW, CD, .42, 8), inner = rrect(WIDTH + .1, DEPTH + .1, .06, 4);
  outer.forEach(([x, z], i) => (i ? shape.lineTo(x, z) : shape.moveTo(x, z)));
  inner.slice().reverse().forEach(([x, z], i) => (i ? hole.lineTo(x, z) : hole.moveTo(x, z)));
  shape.holes.push(hole);
  const wallGeo = new THREE.ExtrudeGeometry(shape, { depth: CH - .1, bevelEnabled: true, bevelThickness: .05, bevelSize: .05, bevelSegments: 4, curveSegments: 8 });
  wallGeo.rotateX(Math.PI / 2); wallGeo.translate(0, CH - .05, 0);
  const caseMat = new THREE.MeshPhysicalMaterial({ color: '#c9ccd1', metalness: .9, roughness: .34, roughnessMap: brushed, clearcoat: .3, clearcoatRoughness: .25 });
  const walls = new THREE.Mesh(wallGeo, caseMat); walls.castShadow = walls.receiveShadow = true;
  const floor = new THREE.Mesh(new RoundedBoxGeometry(CW - .02, .22, CD - .02, 4, .1), caseMat);
  floor.position.y = .11; floor.castShadow = floor.receiveShadow = true;
  L.case.add(walls, floor);
  const footMat = new THREE.MeshStandardMaterial({ color: '#111', roughness: .9 });
  for (const [fx, fz, fh] of [[-CW / 2 + 1, CD / 2 - .7, .16], [CW / 2 - 1, CD / 2 - .7, .16], [-CW / 2 + 1, -CD / 2 + .7, .6], [CW / 2 - 1, -CD / 2 + .7, .6]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, fh, 20), footMat); foot.position.set(fx, -fh / 2 + .02, fz); L.case.add(foot);
  }

  // ---- back weight: a polished bar set into the back of the case
  const weightMat = new THREE.MeshPhysicalMaterial({ color: '#d9a94e', metalness: 1, roughness: .18, clearcoat: .6 });
  const weight = new THREE.Mesh(new RoundedBoxGeometry(9, .5, .16, 4, .06), weightMat);
  weight.position.set(0, .55, -CD / 2 - .02); weight.castShadow = true;
  L.weight.add(weight);

  // ---- foam, PCB, plate
  const foam = new THREE.Mesh(new RoundedBoxGeometry(WIDTH, .12, DEPTH, 2, .04), new THREE.MeshStandardMaterial({ color: '#d8d4cb', roughness: .95, roughnessMap: pbt }));
  foam.receiveShadow = true; L.foam.add(foam);
  const pcbMat = new THREE.MeshStandardMaterial({ map: pcbTexture(keys), roughness: .45, metalness: .1 });
  const pcb = new THREE.Mesh(new RoundedBoxGeometry(WIDTH, .06, DEPTH, 2, .02), [pcbMat, pcbMat, pcbMat, pcbMat, pcbMat, pcbMat].map((m, i) => (i === 2 ? m : new THREE.MeshStandardMaterial({ color: '#0b2f22', roughness: .5 }))));
  pcb.receiveShadow = true; L.pcb.add(pcb);
  const plateMat = new THREE.MeshPhysicalMaterial({ color: '#b9bcc2', metalness: 1, roughness: .38, roughnessMap: brushed });
  const plateGeo = new RoundedBoxGeometry(WIDTH - .02, .06, DEPTH - .02, 2, .02);
  const plate = new THREE.Mesh(plateGeo, plateMat); plate.receiveShadow = true; plate.castShadow = true;
  L.plate.add(plate);
  const carbon = carbonTexture();

  // ---- switches (instanced): housing bottom, clear top, coloured stem
  const n = keys.length;
  const housingB = new THREE.InstancedMesh(new RoundedBoxGeometry(.66, .2, .66, 2, .04), new THREE.MeshStandardMaterial({ color: '#1a1a1d', roughness: .55 }), n);
  const housingT = new THREE.InstancedMesh(new RoundedBoxGeometry(.6, .16, .6, 2, .05), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, transmission: .85, thickness: .3, ior: 1.45, transparent: true, opacity: .75 }), n);
  const stemMat = new THREE.MeshStandardMaterial({ color: '#e2312f', roughness: .4 });
  const stemA = new THREE.InstancedMesh(new THREE.BoxGeometry(.24, .22, .07), stemMat, n);
  const stemB = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, .22, .24), stemMat, n);
  for (const m of [housingB, housingT, stemA, stemB]) { m.castShadow = true; L.switches.add(m); }

  // ---- keycaps + legends
  const capMats = {
    a: new THREE.MeshPhysicalMaterial({ color: '#f4e7e4', roughness: .62, roughnessMap: pbt, sheen: .3, sheenRoughness: .8 }),
    m: new THREE.MeshPhysicalMaterial({ color: '#2b2427', roughness: .62, roughnessMap: pbt, sheen: .3, sheenRoughness: .8 }),
    x: new THREE.MeshPhysicalMaterial({ color: '#ef8ca6', roughness: .62, roughnessMap: pbt, sheen: .3, sheenRoughness: .8 }),
  };
  const atlas = legendAtlas(keys);
  const legMats = { a: null, m: null, x: null };
  for (const k of Object.keys(legMats)) legMats[k] = new THREE.MeshStandardMaterial({ map: atlas, emissiveMap: atlas, emissive: '#000', transparent: true, roughness: .6, color: '#000', depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });

  const dummy = new THREE.Object3D();
  keys.forEach((k, i) => {
    const [h, rot] = PROFILE[k.row];
    const holder = new THREE.Group(); holder.position.set(k.x, 0, k.z); holder.rotation.x = rot;
    const capGeo = keycapGeometry(k.w, h);
    const cap = new THREE.Mesh(capGeo, capMats[k.kind]); cap.castShadow = true; cap.receiveShadow = true;
    cap.userData.key = i;
    holder.add(cap);
    if (k.label) { const leg = new THREE.Mesh(legendGeometry(capGeo, k.w, k.uv), legMats[k.kind].clone()); leg.renderOrder = 2; cap.add(leg); k.legend = leg; }
    L.caps.add(holder);
    k.holder = holder; k.cap = cap; k.press = 0; k.target = 0; k.until = 0; k.index = i;
    // switch under every key (big keys get theirs in the middle)
    dummy.position.set(k.x, .1, k.z); dummy.updateMatrix(); housingB.setMatrixAt(i, dummy.matrix);
    dummy.position.y = .28; dummy.updateMatrix(); housingT.setMatrixAt(i, dummy.matrix);
  });

  // ---- RGB: a soft glow under every key (seen through the gaps) + an underglow strip + a light pool on the desk
  const glowTex = glowTexture();
  const keyGlow = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.25, 1.25).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), n);
  keyGlow.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3);
  keys.forEach((k, i) => { dummy.position.set(k.x, -.02, k.z); dummy.scale.set(Math.max(1.2, k.w * .85), 1, 1.2); dummy.updateMatrix(); keyGlow.setMatrixAt(i, dummy.matrix); });
  dummy.scale.set(1, 1, 1);
  keyGlow.renderOrder = 1;
  L.caps.add(keyGlow);

  const stripPath = new THREE.CurvePath();
  const sp = rrect(CW - .5, CD - .5, .3, 6).map(([x, z]) => new THREE.Vector3(x, 0, z));
  for (let i = 0; i < sp.length; i++) stripPath.add(new THREE.LineCurve3(sp[i], sp[(i + 1) % sp.length]));
  const stripGeo = new THREE.TubeGeometry(stripPath, 240, .05, 6, true);
  stripGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(stripGeo.attributes.position.count * 3), 3));
  const strip = new THREE.Mesh(stripGeo, new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }));
  strip.position.y = .02;
  root.add(strip);
  const pool = new THREE.InstancedMesh(new THREE.PlaneGeometry(7, CD + 6).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 9);
  pool.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(9 * 3), 3);
  pool.userData.xs = [];
  for (let i = 0; i < 9; i++) { const x = -CW / 2 + 1 + i * (CW - 2) / 8; pool.userData.xs.push(x); dummy.position.set(x, .012, 0); dummy.updateMatrix(); pool.setMatrixAt(i, dummy.matrix); }
  dummy.position.set(0, 0, 0); dummy.updateMatrix();
  root.add(pool);

  // ------------------------------------------------------------------ appearance setters
  const api = {
    root, tilt, keys, layers: L, redrawLegends: () => atlas.userData.redraw(), strip, pool, keyGlow, caseSize: [CW, CH, CD],
    setColorway(id) {
      const c = COLORWAYS[id];
      capMats.a.color.set(c.alpha); capMats.m.color.set(c.mod); capMats.x.color.set(c.accent);
      const lc = { a: c.la, m: c.lm, x: c.lx };
      for (const k of keys) k.legend?.material.color.set(lc[k.kind]);
    },
    setCase(id, finish) {
      const c = CASES[id];
      caseMat.color.set(c.color);
      if (c.frost) Object.assign(caseMat, { metalness: 0, roughness: .32, transmission: .92, thickness: 1.2, ior: 1.5, clearcoat: .2, roughnessMap: null });
      else if (finish === 'cerakote') Object.assign(caseMat, { metalness: .05, roughness: .72, transmission: 0, clearcoat: 0, roughnessMap: null });
      else if (finish === 'polished') Object.assign(caseMat, { metalness: 1, roughness: .06, transmission: 0, clearcoat: 1, clearcoatRoughness: .04, roughnessMap: null });
      else Object.assign(caseMat, { metalness: .9, roughness: .34, transmission: 0, clearcoat: .3, clearcoatRoughness: .25, roughnessMap: brushed });
      caseMat.needsUpdate = true;
    },
    setPlate(id) {
      const p = PLATES[id];
      plateMat.color.set(id === 'carbon' ? '#ffffff' : p.color); plateMat.metalness = p.metal; plateMat.roughness = p.rough;
      plateMat.map = id === 'carbon' ? carbon : null; plateMat.needsUpdate = true;
    },
    setWeight(id) { const w = WEIGHTS[id]; weightMat.color.set(w.color); weightMat.roughness = w.rough; },
    setSwitch(id) { stemMat.color.set(SWITCHES[id].stem); },
    /** Pressed amount per key (0..1) -> keycap and stem positions. */
    syncPress() {
      keys.forEach((k, i) => {
        k.holder.position.y = -k.press * TRAVEL;
        dummy.position.set(k.x, .36 - k.press * TRAVEL, k.z); dummy.updateMatrix();
        stemA.setMatrixAt(i, dummy.matrix); stemB.setMatrixAt(i, dummy.matrix);
      });
      stemA.instanceMatrix.needsUpdate = stemB.instanceMatrix.needsUpdate = true;
    },
    /** Lift the layers apart: e 0..1. */
    explode(e) {
      const lift = { case: 0, weight: -.15 * e, foam: .7 * e, pcb: 1.5 * e, plate: 2.4 * e, switches: 3.3 * e, caps: 4.6 * e };
      for (const [nme, y] of Object.entries(lift)) L[nme].position.y = BASE[nme] + y;
      weight.position.z = -CD / 2 - .02 - 1.2 * e;
    },
    /** World point to pin a layer's label to (right-hand edge of the layer). */
    layerAnchor(nme) {
      if (nme === 'weight') return weight.localToWorld(new THREE.Vector3(4.5, 0, 0));
      if (nme === 'case') return L.case.localToWorld(new THREE.Vector3(CW / 2 - .3, CH * .5, CD / 2 - .2));
      const x = { caps: 7.7, switches: 6.9, plate: 7.6, pcb: 6.8, foam: 6.2 }[nme];
      return L[nme].localToWorld(new THREE.Vector3(x, nme === 'caps' ? .5 : .1, 0));
    },
  };
  api.syncPress();
  housingB.instanceMatrix.needsUpdate = housingT.instanceMatrix.needsUpdate = true;
  return api;
}
