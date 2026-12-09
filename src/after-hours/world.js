// AFTER HOURS world: the Configuro showroom at night. Room, exhibits (911, GR Supra, KEYS 01 keyboard, lounge sofa),
// their display lights and switches, the kiosk screen and the covered "coming soon" exhibit. Only the two cars are models.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { loadCar, PAINTS } from '../motor-02/car.js';
import { buildGhost } from './ghost.js';
import { createKeyboard, COLORWAYS, CASES } from '../keys-01/keyboard.js';

export const ROOM = { x: 14, zBack: -10, zFront: 10, h: 5.2 };
export const DOOR = { x: 1.3, z: 9.4 };
const BLUE = new THREE.Color('#5b78ff');

// ------------------------------------------------------------------ canvas textures
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  t.userData.canvas = c;
  return t;
}
function floorTexture() {
  // 4 x 4 polished concrete tiles with seams and mottling
  return canvasTex(1024, 1024, (g, w) => {
    g.fillStyle = '#5a5a5e'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 9000; i++) {
      const v = 70 + Math.random() * 40 | 0; g.fillStyle = `rgba(${v},${v},${v + 3},${Math.random() * .25})`;
      const s = 2 + Math.random() * 18; g.beginPath(); g.arc(Math.random() * w, Math.random() * w, s, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(15,15,18,.85)'; g.lineWidth = 3;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * w / 4, 0); g.lineTo(i * w / 4, w); g.stroke(); g.beginPath(); g.moveTo(0, i * w / 4); g.lineTo(w, i * w / 4); g.stroke(); }
  });
}
function cityTexture() {
  return canvasTex(2048, 512, (g, w, h) => {
    const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#04050c'); sky.addColorStop(.75, '#121530'); sky.addColorStop(1, '#2a1d3a');
    g.fillStyle = sky; g.fillRect(0, 0, w, h);
    let x = 0;
    while (x < w) {
      const bw = 60 + Math.random() * 140, bh = 120 + Math.random() * 320, top = h - bh;
      g.fillStyle = `hsl(232, 25%, ${4 + Math.random() * 5}%)`; g.fillRect(x, top, bw, bh);
      for (let wy = top + 10; wy < h - 10; wy += 14) for (let wx = x + 8; wx < x + bw - 8; wx += 12)
        if (Math.random() < .12) { g.fillStyle = Math.random() < .8 ? `rgba(255,${200 + Math.random() * 40 | 0},140,.75)` : 'rgba(150,190,255,.7)'; g.fillRect(wx, wy, 6, 8); }
      x += bw + 4;
    }
  });
}
function labelTexture(title, sub) {
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = '#0b0d14'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5b78ff'; g.fillRect(28, 34, 46, 6);
    g.fillStyle = '#f2f4fa'; g.font = '700 58px "Geist Variable", system-ui, sans-serif'; g.fillText(title, 28, 118);
    g.fillStyle = 'rgba(242,244,250,.6)'; g.font = '500 30px "Geist Variable", system-ui, sans-serif'; g.fillText(sub, 28, 172);
    g.fillStyle = 'rgba(242,244,250,.35)'; g.font = '600 22px "Geist Variable", system-ui, sans-serif'; g.fillText('CONFIGURO SHOWROOM', 28, 222);
  });
}

// ------------------------------------------------------------------ helpers
const std = (color, rough = .6, metal = 0, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...extra });
function box(w, h, d, mat, x = 0, y = 0, z = 0, parent) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; parent?.add(m); return m;
}

// ------------------------------------------------------------------ room
function buildRoom(scene, colliders, occluders, reflect) {
  const { x: X, zBack: ZB, zFront: ZF, h: H } = ROOM;
  const floorTex = floorTexture(); floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set((2 * X) / 4, (ZF - ZB) / 4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, ZF - ZB), std('#8a8a90', .32, .05, { map: floorTex }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = (ZF + ZB) / 2; floor.receiveShadow = true; scene.add(floor);
  // polished floor: a half-resolution planar reflection seen through the (slightly transparent) concrete
  let mirror = null;
  if (reflect) {
    mirror = new Reflector(new THREE.PlaneGeometry(2 * X, ZF - ZB), { textureWidth: 1024, textureHeight: 1024, color: 0x6a6d78, clipBias: .003 });
    mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, -.004, (ZF + ZB) / 2); scene.add(mirror);
    floor.material.transparent = true; floor.material.opacity = .8; floor.renderOrder = -1;
  }

  const wallMat = std('#2a2b31', .85);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(2 * X, ZF - ZB), std('#121318', .95));
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, (ZF + ZB) / 2); scene.add(ceil);
  box(2 * X, H, .3, wallMat, 0, H / 2, ZB - .15, scene);
  box(.3, H, ZF - ZB, wallMat, -X - .15, H / 2, (ZF + ZB) / 2, scene);
  box(.3, H, ZF - ZB, wallMat, X + .15, H / 2, (ZF + ZB) / 2, scene);

  // vertical slats on the back wall, behind the logo
  const slat = new THREE.InstancedMesh(new THREE.BoxGeometry(.08, H - .3, .1), std('#3a3530', .7), 70);
  const d = new THREE.Object3D();
  for (let i = 0; i < 70; i++) { d.position.set(-7 + i * .2, H / 2, ZB + .06); d.updateMatrix(); slat.setMatrixAt(i, d.matrix); }
  scene.add(slat);

  // back-wall brand letters (dim with the house lights)
  const logoTex = canvasTex(2048, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.font = '700 180px "Geist Variable", system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '40px'; g.fillText('CONFIGURO', w / 2, h / 2 + 8);
  });
  const logoMat = new THREE.MeshBasicMaterial({ map: logoTex, transparent: true, color: new THREE.Color('#dfe5ff'), toneMapped: false });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.25), logoMat); logo.position.set(0, 3.6, ZB + .13); scene.add(logo);

  // glass front with mullions, door gap at x = 0, the city outside
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0d1220', roughness: .05, metalness: 0, transparent: true, opacity: .28, depthWrite: false });
  for (const [x0, x1] of [[-X, -DOOR.x], [DOOR.x, X]]) {
    const gm = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, H), glass); gm.position.set((x0 + x1) / 2, H / 2, ZF); gm.rotation.y = Math.PI; scene.add(gm);
  }
  const mull = std('#121318', .4, .8);
  for (let x = -X; x <= X + .01; x += 3.5) if (Math.abs(x) > DOOR.x + .1) box(.12, H, .16, mull, x, H / 2, ZF, scene);
  box(.14, H, .18, mull, -DOOR.x, H / 2, ZF, scene); box(.14, H, .18, mull, DOOR.x, H / 2, ZF, scene);
  box(2 * X, .18, .2, mull, 0, H - .09, ZF, scene); box(2 * DOOR.x, .14, .18, mull, 0, 2.6, ZF, scene);
  // door leaves (closed until the end), with bar handles
  const doorGlass = new THREE.MeshPhysicalMaterial({ color: '#0d1220', roughness: .05, transparent: true, opacity: .35, depthWrite: false });
  const door = new THREE.Group(); scene.add(door);
  const leaves = [-1, 1].map(s => {
    const leaf = new THREE.Group(); leaf.position.set(s * DOOR.x, 0, ZF); door.add(leaf);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(DOOR.x - .02, 2.58), doorGlass); p.position.set(-s * DOOR.x / 2, 1.3, 0); leaf.add(p);
    box(.05, 1.1, .05, std('#c9ccd1', .25, 1), -s * (DOOR.x - .16), 1.15, -.08, leaf);
    return leaf;
  });
  const city = new THREE.Mesh(new THREE.PlaneGeometry(110, 28), new THREE.MeshBasicMaterial({ map: cityTexture(), fog: false }));
  city.position.set(0, 9, ZF + 30); city.rotation.y = Math.PI; scene.add(city);
  const street = new THREE.Mesh(new THREE.PlaneGeometry(110, 30), std('#07080c', .7)); street.rotation.x = -Math.PI / 2; street.position.set(0, -.01, ZF + 15); scene.add(street);

  // exit sign over the door
  const exitTex = canvasTex(256, 96, (g, w, h) => {
    g.fillStyle = '#0b3d20'; g.fillRect(0, 0, w, h); g.fillStyle = '#5dff9a'; g.font = '800 64px system-ui, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXIT', w / 2, h / 2 + 3);
  });
  const exitMat = new THREE.MeshBasicMaterial({ map: exitTex, toneMapped: false });
  const exit = new THREE.Mesh(new THREE.PlaneGeometry(.8, .3), exitMat); exit.position.set(0, 2.95, ZF - .12); exit.rotation.y = Math.PI; scene.add(exit);
  const exitLight = new THREE.PointLight('#3dff86', 0, 6, 2); exitLight.position.set(0, 2.7, ZF - .6); scene.add(exitLight);

  // pillars
  for (const [x, z] of [[-4.6, .6], [4.6, .6], [-4.6, -7.4], [4.6, -7.4]]) {
    const p = box(.7, H, .7, std('#24252b', .7), x, H / 2, z, scene);
    colliders.push({ x, z, r: .55 }); occluders.push(new THREE.Box3().setFromObject(p));
  }

  // ceiling light strips (the house lights)
  const stripMat = new THREE.MeshBasicMaterial({ color: '#e8ecff', toneMapped: false });
  for (const x of [-9, -3, 3, 9]) box(.18, .05, 15, stripMat, x, H - .03, -1, scene).castShadow = false;
  const house = [];
  for (const [x, z] of [[-7, 0], [7, 0], [0, -6]]) {
    const l = new THREE.PointLight('#dfe6ff', 0, 18, 1.6); l.position.set(x, H - .4, z); scene.add(l); house.push(l);
  }
  const hemi = new THREE.HemisphereLight('#6d7aa8', '#0c0d12', .4); scene.add(hemi);

  // floor-level LED reveal along the walls
  const ledMat = new THREE.MeshBasicMaterial({ color: '#5b78ff', toneMapped: false });
  box(2 * X, .03, .03, ledMat, 0, .05, ZB + .03, scene).castShadow = false;
  box(.03, .03, ZF - ZB, ledMat, -X + .03, .05, (ZF + ZB) / 2, scene).castShadow = false;
  box(.03, .03, ZF - ZB, ledMat, X - .03, .05, (ZF + ZB) / 2, scene).castShadow = false;

  // lightbox posters on the side walls
  const posterMats = [];
  const POSTERS = [['MOTOR 02', 'Every colour. Always $0.', '#c3121b'], ['KEYS 01', 'Build the board you type on.', '#ff3ea5'], ['MOTOR 01', 'Your Supra, your spec.', '#f0be1c'],
    ['MAISON 08', 'Shop a house from the inside.', '#ead6b8'], ['CONFIGURO', 'Your product, in real-time 3D.', '#5b78ff'], ['AFTER HOURS', 'Please leave before closing.', '#ff3b30']];
  POSTERS.forEach(([t, s, accent], i) => {
    const side = i < 3 ? -1 : 1, z = [-6, -1.2, 3.6][i % 3];
    const tex = canvasTex(512, 768, (g, w, h) => {
      const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#11131c'); bg.addColorStop(1, '#05060a'); g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.fillStyle = accent; g.globalAlpha = .85; g.beginPath(); g.arc(w / 2, h * .4, 150, 0, 7); g.fill(); g.globalAlpha = 1;
      g.fillStyle = '#05060a'; g.beginPath(); g.arc(w / 2 + 40, h * .4 - 30, 120, 0, 7); g.fill();
      g.fillStyle = '#f2f4fa'; let fs = 64; do { g.font = `800 ${fs}px "Geist Variable", system-ui, sans-serif`; fs -= 2; } while (g.measureText(t).width > w - 80);
      g.fillText(t, 40, h - 150);
      g.fillStyle = 'rgba(242,244,250,.6)'; g.font = '500 28px "Geist Variable", system-ui, sans-serif'; g.fillText(s, 40, h - 100);
      g.fillStyle = 'rgba(242,244,250,.35)'; g.font = '600 20px "Geist Variable", system-ui, sans-serif'; g.fillText('CONFIGURO.STUDIO', 40, h - 50);
    });
    const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); posterMats.push(mat);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), mat);
    p.position.set(side * (X - .04), 2.2, z); p.rotation.y = side * -Math.PI / 2; scene.add(p);
    box(.06, 2.52, 1.72, std('#0c0d10', .4, .6), side * (X - .01), 2.2, z, scene);
  });

  return { logoMat, stripMat, ledMat, posterMats, house, hemi, exitMat, exitLight, leaves, mirror };
}

// ------------------------------------------------------------------ fake volumetric light cone (additive, fades at the rim and floor)
function lightCone(radius) {
  const geo = new THREE.CylinderGeometry(.18, radius, ROOM.h, 48, 1, true);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
    uniforms: { k: { value: 1 }, color: { value: new THREE.Color('#ffe9cc') } },
    vertexShader: `varying float vY; varying float vRim; void main(){ vY = uv.y; vec3 n = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.);
      vRim = abs(dot(n, normalize(-mv.xyz))); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float k; uniform vec3 color; varying float vY; varying float vRim;
      void main(){ float a = pow(vRim, 2.) * (0.025 + 0.14 * pow(vY, 1.6)) * smoothstep(0., .25, vY) * k; gl_FragColor = vec4(color * a, a); }`,
  });
  const m = new THREE.Mesh(geo, mat); m.renderOrder = 5; return m;
}

// ------------------------------------------------------------------ exhibit shell: podium, glow ring, spotlight, switch, label
function makeExhibit(scene, { id, name, sub, x, z, r, rot = 0, switchAt, color = BLUE, power = 55 }, colliders) {
  const group = new THREE.Group(); group.position.set(x, 0, z); scene.add(group);
  const podium = new THREE.Mesh(new THREE.CylinderGeometry(r, r + .05, .22, 64), new THREE.MeshPhysicalMaterial({ color: '#101116', roughness: .2, metalness: .3, clearcoat: 1 }));
  podium.position.y = .11; podium.receiveShadow = true; group.add(podium);
  const ringMat = new THREE.MeshBasicMaterial({ color: color.clone().multiplyScalar(1.6), toneMapped: false });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(r + .02, .018, 8, 128), ringMat); ring.rotation.x = Math.PI / 2; ring.position.y = .2; group.add(ring);
  const stage = new THREE.Group(); stage.position.y = .22; stage.rotation.y = rot; group.add(stage);

  const SPOT = power;
  const spot = new THREE.SpotLight('#fff1dc', SPOT, 14, .42, .55, 1.6);
  spot.position.set(x, ROOM.h - .2, z + 1.2); spot.target.position.set(x, .4, z); scene.add(spot, spot.target);
  const cone = lightCone(r * 1.05); cone.position.set(x, ROOM.h / 2, z + .6); cone.rotation.x = -.12; scene.add(cone);

  // switch post with a glowing button
  const [sx, sz] = switchAt;
  const post = new THREE.Group(); post.position.set(x + sx, 0, z + sz); scene.add(post);
  box(.14, 1.05, .14, std('#1a1b20', .35, .7), 0, .525, 0, post);
  const btnMat = new THREE.MeshBasicMaterial({ color: '#7d93ff', toneMapped: false });
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .03, 24), btnMat); btn.position.y = 1.065; post.add(btn);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(.5, .25), new THREE.MeshBasicMaterial({ map: labelTexture(name, sub), toneMapped: false }));
  label.position.set(0, .85, .075); post.add(label);
  post.lookAt(x, 0, z); post.rotateY(Math.PI); // label faces away from the exhibit, towards the visitor
  colliders.push({ x, z, r: r + .15 }, { x: x + sx, z: z + sz, r: .2 });

  return {
    id, name, group, stage, ring, ringMat, spot, cone, btnMat, post, r, on: true,
    pos: new THREE.Vector3(x, 1, z), switchPos: new THREE.Vector3(x + sx, 1, z + sz),
    unseen: 0, changed: false, sinceChange: 99,
    setOn(v, k = 1) {
      this.on = v;
      spot.intensity = v ? SPOT * k : 0; cone.material.uniforms.k.value = v ? k : 0;
      ringMat.color.copy(v ? color.clone().multiplyScalar(1.6 * k) : new THREE.Color('#200a0a'));
      btnMat.color.set(v ? '#7d93ff' : '#ff3b30');
    },
  };
}

// ------------------------------------------------------------------ MOTOR 01 Supra (lbrtwlk, CC BY 4.0, see public/motor-01-assets/VEHICLE-LICENSE.txt)
async function loadSupra(onProgress) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/motor-01-assets/supra-lod1.glb', e => e.lengthComputable && onProgress?.(e.loaded / e.total));
  const src = gltf.scene; src.updateMatrixWorld(true);
  // face the nose towards +z, whatever the source axis
  const head = src.getObjectByName('headlight-l')?.getWorldPosition(new THREE.Vector3()), tail = src.getObjectByName('taillight-l')?.getWorldPosition(new THREE.Vector3());
  const turn = new THREE.Group(); turn.add(src);
  if (head && tail) turn.rotation.y = -Math.atan2(head.x - tail.x, head.z - tail.z);
  turn.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(turn), size = box.getSize(new THREE.Vector3());
  const k = 4.38 / Math.max(size.x, size.z);
  const root = new THREE.Group(); root.add(turn); turn.scale.setScalar(k);
  turn.position.set(-(box.min.x + box.max.x) / 2 * k, -box.min.y * k, -(box.min.z + box.max.z) / 2 * k);
  // a showroom at night only shows the shell: drop the mechanicals, engine bay and cabin (about two thirds of the triangles)
  const HIDDEN = /^(rear-differential|driveshaft|fuel-tank|halfshaft|hub-|lower-arm|shock-|spring-|steering-|strut-|subframe|sway-bar|toe-link|tie-rod|transmission|upper-arm|muffler|intercooler|radiator|engine-|hood-hinge|dashboard|seat-|interior-|door-card|emblem|license-plate-light|rear-fog|reverse-light|headlight-marker|mirror-signal|third-brake)/;
  for (const n of [...src.children]) if (HIDDEN.test(n.name)) n.removeFromParent();
  const mats = new Map();
  src.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = false; o.receiveShadow = false;
    o.material = [o.material].flat().map(m => {
      if (m.name === 'mv-body-paint' || !m.isMeshPhysicalMaterial || /Glass|Tint/.test(m.name)) return m;
      const s = new THREE.MeshStandardMaterial({ name: m.name, color: m.color, map: m.map, roughness: m.roughness, metalness: m.metalness, emissive: m.emissive, emissiveMap: m.emissiveMap, transparent: m.transparent, opacity: m.opacity, side: m.side });
      return s;
    });
    if (o.material.length === 1) o.material = o.material[0];
    for (const m of [o.material].flat()) if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, .45); }
    for (const m of [o.material].flat()) mats.set(m.name, m);
  });
  const paint = mats.get('mv-body-paint');
  const lamps = ['MV_DRLJewel', 'MV_HalogenLamp', 'MV_TailLED'].map(n => mats.get(n)).filter(Boolean);
  lamps.forEach(m => m.emissive?.set(m.name === 'MV_TailLED' ? '#e60214' : '#d8e9ff'));
  const PAINT = ['#b5121b', '#16171a', '#f0be1c', '#1f4fc4', '#8e949a', '#5d2b8c', '#d36a12'];
  let i = 0;
  const api = {
    root,
    setPaint(n) { i = n % PAINT.length; paint?.color.set(PAINT[i]); },
    setLights(on) { lamps.forEach(m => (m.emissiveIntensity = on ? 2.4 : 0)); },
    next() { api.setPaint(i + 3); },
  };
  api.setPaint(0); api.setLights(false);
  return api;
}

// ------------------------------------------------------------------ lounge sofa (procedural)
function buildSofa() {
  const g = new THREE.Group();
  const fabric = std('#9c8f7d', .92);
  const legs = std('#1a1410', .4, .2);
  const rb = (w, h, d, x, y, z, m = fabric) => { const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, .06), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  rb(2.3, .28, .95, 0, .36, 0);
  rb(1.08, .2, .82, -.56, .6, .05); rb(1.08, .2, .82, .56, .6, .05);
  rb(2.3, .58, .22, 0, .78, -.38);
  rb(.2, .5, .95, -1.17, .6, 0); rb(.2, .5, .95, 1.17, .6, 0);
  const pillow = rb(.45, .42, .14, .7, .9, -.2, std('#c6b79d', .95)); pillow.rotation.set(-.2, -.25, .1);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.025, .02, .22, 10), legs); l.position.set(x * 1.05, .11, z * .38); g.add(l); }
  const FABRICS = ['#9c8f7d', '#3f4a3c', '#6e2f2b', '#2b3245', '#c9c1b2'];
  let f = 0;
  return { root: g, pillow, change() { f = (f + 1) % FABRICS.length; fabric.color.set(FABRICS[f]); pillow.rotation.z = -pillow.rotation.z; return f; } };
}

// ------------------------------------------------------------------ kiosk screen
function buildKiosk(scene) {
  const g = new THREE.Group(); g.position.set(3, 0, 7.2); g.rotation.y = -.5; scene.add(g);
  box(.08, 1.2, .08, std('#1a1b20', .35, .7), 0, .6, 0, g);
  box(.5, .02, .4, std('#1a1b20', .35, .7), 0, .01, 0, g);
  const tex = canvasTex(768, 512, () => {});
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.96, .64), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.position.set(0, 1.55, .05); g.add(screen);
  box(1.02, .7, .05, std('#0d0e12', .3, .6), 0, 1.55, 0, g);
  const c = tex.userData.canvas, ctx = c.getContext('2d');
  const api = {
    lines: [], typed: '',
    draw(title = 'Closing checklist', done = 0, alert = false) {
      ctx.fillStyle = alert ? '#1a0306' : '#080b18'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = alert ? '#ff3b30' : '#5b78ff'; ctx.fillRect(40, 40, 60, 8);
      ctx.fillStyle = '#f2f4fa'; ctx.font = '700 44px "Geist Variable", system-ui, sans-serif'; ctx.fillText(title, 40, 110);
      ctx.font = '500 30px "Geist Variable", system-ui, sans-serif';
      const items = ['MOTOR 02 display', 'KEYS 01 display', 'MOTOR 01 display', 'MAISON 08 display'];
      if (!api.typed) items.forEach((it, i) => {
        const ok = Array.isArray(done) ? done[i] : i < done; ctx.fillStyle = ok ? 'rgba(242,244,250,.35)' : 'rgba(242,244,250,.85)';
        ctx.fillText(`${ok ? '■' : '□'}  ${it}`, 40, 180 + i * 52);
      });
      else { ctx.fillStyle = '#ff5a4f'; ctx.font = '800 76px ui-monospace, monospace'; ctx.fillText(api.typed, 40, 300); }
      ctx.fillStyle = 'rgba(242,244,250,.35)'; ctx.font = '600 22px "Geist Variable", system-ui, sans-serif'; ctx.fillText('CONFIGURO · NIGHT MODE', 40, 470);
      tex.needsUpdate = true;
    },
  };
  api.draw();
  return api;
}

// ------------------------------------------------------------------ build everything
export async function buildWorld(scene, onProgress, { reflect = true } = {}) {
  const colliders = [], occluders = [];
  const room = buildRoom(scene, colliders, occluders, reflect);
  const prog = [0, 0], report = () => onProgress?.((prog[0] * 4 + prog[1] * 2.8) / 6.8);
  const kiosk = buildKiosk(scene);
  colliders.push({ x: 3, z: 7.2, r: .3 });

  const exhibits = {};
  // MOTOR 02 — the 911 on the centre turntable
  exhibits.car = makeExhibit(scene, { id: 'car', name: 'MOTOR 02', sub: '911 Carrera 4S', x: 0, z: -2.6, r: 3.1, rot: .5, switchAt: [2.4, 2.9], power: 32 }, colliders);
  const [car, supra] = await Promise.all([loadCar('/motor-02-assets/c4s.glb', p => { prog[0] = p; report(); }), loadSupra(p => { prog[1] = p; report(); })]);
  car.setPaint('silver', 'metallic'); car.setRims('black'); car.setCalipers('yellow');
  exhibits.car.stage.add(car.root);
  car.root.traverse(o => { if (o.isMesh) o.castShadow = false; });
  occluders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(0, .7, -2.6), new THREE.Vector3(3.2, 1.3, 3.2)));
  const paintIds = Object.keys(PAINTS), finishIds = ['gloss', 'metallic', 'pearl', 'satin', 'matte'];
  let pi = 0;
  exhibits.car.change = (camPos) => {
    pi = (pi + 3) % paintIds.length; car.setPaint(paintIds[pi], finishIds[pi % finishIds.length]);
    // the car turns to face you
    const s = exhibits.car.stage, gp = exhibits.car.group.position;
    s.rotation.y = Math.atan2(camPos.x - gp.x, camPos.z - gp.z);
    car.setLights(true);
  };
  exhibits.car.model = car;

  // KEYS 01 — giant keyboard on a tilted stand
  exhibits.keys = makeExhibit(scene, { id: 'keys', name: 'KEYS 01', sub: 'Custom keyboard', x: -8.6, z: 3.4, r: 1.7, rot: Math.PI / 2 - .35, switchAt: [2.1, 1.0] }, colliders);
  const kb = createKeyboard(); kb.setColorway('midnight'); kb.setCase('black', 'anodized');
  const kbHolder = new THREE.Group(); kbHolder.position.y = .95; kbHolder.rotation.x = .55; kbHolder.scale.setScalar(.11); kbHolder.add(kb.root);
  box(1.2, .9, .5, std('#15161b', .4, .5), 0, .45, -.12, exhibits.keys.stage);
  exhibits.keys.stage.add(kbHolder);
  kb.root.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const cwIds = Object.keys(COLORWAYS), caseIds = Object.keys(CASES).filter(c => c !== 'frost');
  let ci = 5;
  exhibits.keys.change = () => { ci = (ci + 1) % cwIds.length; kb.setColorway(cwIds[ci]); kb.setCase(caseIds[ci % caseIds.length], 'anodized'); };
  exhibits.keys.model = kb;

  // MOTOR 01 — GR Supra, back right
  exhibits.supra = makeExhibit(scene, { id: 'supra', name: 'MOTOR 01', sub: 'GR Supra A90', x: 8.4, z: -5.2, r: 2.9, rot: -.6, switchAt: [-2.6, 2.3], power: 32 }, colliders);
  exhibits.supra.stage.add(supra.root);
  occluders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(8.4, .7, -5.2), new THREE.Vector3(3, 1.2, 3)));
  exhibits.supra.change = (camPos) => {
    supra.next();
    const s = exhibits.supra.stage, gp = exhibits.supra.group.position;
    s.rotation.y = Math.atan2(camPos.x - gp.x, camPos.z - gp.z); supra.setLights(true);
  };
  exhibits.supra.model = supra;

  // MAISON 08 — lounge sofa
  exhibits.sofa = makeExhibit(scene, { id: 'sofa', name: 'MAISON 08', sub: 'Lounge sofa', x: 8.6, z: 3.6, r: 1.7, rot: -Math.PI / 2 + .35, switchAt: [-2.1, 1.0] }, colliders);
  const sofa = buildSofa(); exhibits.sofa.stage.add(sofa.root);
  exhibits.sofa.change = () => sofa.change();
  exhibits.sofa.model = sofa;

  // the "COMING SOON" exhibit in the back-left corner: something under a sheet
  const man = buildGhost();
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .12, 48), new THREE.MeshPhysicalMaterial({ color: '#101116', roughness: .2, clearcoat: 1 }));
  plinth.position.set(-11.2, .06, -7.6); scene.add(plinth);
  const soon = new THREE.Mesh(new THREE.PlaneGeometry(.7, .2), new THREE.MeshBasicMaterial({ map: canvasTex(512, 146, (g, w2, h2) => {
    g.fillStyle = '#0b0d14'; g.fillRect(0, 0, w2, h2); g.fillStyle = '#f2f4fa'; g.font = '700 54px "Geist Variable", system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('COMING SOON', w2 / 2, 72);
    g.fillStyle = 'rgba(242,244,250,.45)'; g.font = '600 22px "Geist Variable", system-ui, sans-serif'; g.fillText('DO NOT REMOVE THE COVER', w2 / 2, 116);
  }), toneMapped: false }));
  soon.position.set(-10.55, .5, -6.95); soon.rotation.y = .75; soon.rotation.x = -.5; scene.add(soon);
  box(.06, .5, .06, std('#1a1b20', .35, .7), -10.6, .25, -7, scene);
  man.root.position.set(-11.2, .12, -7.6); man.root.rotation.y = .6; scene.add(man.root);
  colliders.push({ x: -11.2, z: -7.6, r: .1 });
  const manSpot = new THREE.SpotLight('#fff1dc', 22, 9, .3, .6, 1.6);
  manSpot.position.set(-11, ROOM.h - .2, -6.4); manSpot.target = man.root; scene.add(manSpot);

  return { room, kiosk, exhibits, colliders, occluders, man, manSpot, plinthPos: new THREE.Vector3(-11.2, .12, -7.6) };
}
