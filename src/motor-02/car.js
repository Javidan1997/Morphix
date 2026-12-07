// MOTOR 02 vehicle: loads the prepared 911 Carrera 4S (Karol Miklas, CC BY-SA 4.0, see public/motor-02-assets/LICENSE.txt),
// owns every configurable material, and generates the carbon aero kit (GT wing, splitter, skirts) procedurally,
// fitted to the body with raycasts so nothing is hand-placed.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PAINTS = {
  chalk: { name: 'Chalk', color: '#c9c6bd' },
  yellow: { name: 'Racing yellow', color: '#f0be1c' },
  red: { name: 'Signal red', color: '#c3121b' },
  blue: { name: 'Electric blue', color: '#1450c8' },
  sky: { name: 'Sky blue', color: '#4fb8e6' },
  acid: { name: 'Acid green', color: '#7fcf00' },
  orange: { name: 'Blaze orange', color: '#ff5414' },
  violet: { name: 'Ultraviolet', color: '#4a2590' },
  silver: { name: 'Liquid silver', color: '#a9adb2' },
  black: { name: 'Jet black', color: '#0b0c0e' },
};
export const FINISHES = {
  gloss: { name: 'Gloss', metal: .05, rough: .32, coat: 1, coatRough: .09 },
  metallic: { name: 'Metallic', metal: .55, rough: .34, coat: 1, coatRough: .04, flake: 1 },
  pearl: { name: 'Pearl', metal: .35, rough: .3, coat: 1, coatRough: .04, irid: .8 },
  satin: { name: 'Satin', metal: .25, rough: .48, coat: .3, coatRough: .4 },
  matte: { name: 'Matte', metal: .1, rough: .72, coat: 0, coatRough: 1 },
  chrome: { name: 'Chrome wrap', metal: 1, rough: .06, coat: .6, coatRough: .02, chrome: 1 },
};
export const RIMS = {
  silver: { name: 'Silver', color: '#c4c8cd', metal: 1, rough: .25 },
  black: { name: 'Gloss black', color: '#121315', metal: .6, rough: .18 },
  bronze: { name: 'Satin bronze', color: '#8d6a3e', metal: 1, rough: .36 },
  gunmetal: { name: 'Gunmetal', color: '#4a4e55', metal: 1, rough: .3 },
  white: { name: 'White', color: '#e9e9e6', metal: .1, rough: .3 },
};
export const CALIPERS = {
  yellow: { name: 'Yellow', color: '#f2c21b' },
  red: { name: 'Red', color: '#c81a1f' },
  acid: { name: 'Acid green', color: '#86d600' },
  blue: { name: 'Blue', color: '#1b5fd8' },
  black: { name: 'Black', color: '#16171a' },
};
export const AERO = {
  stock: { name: 'Stock' },
  street: { name: 'Street kit' },
  track: { name: 'Track kit' },
};

const shared = {}; // carbon texture, flake normal map

function carbonTexture() {
  if (shared.carbon) return shared.carbon;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const h = ((x + y) % 4) < 2;
    const s = g.createLinearGradient(x * 8, y * 8, x * 8 + (h ? 0 : 8), y * 8 + (h ? 8 : 0));
    s.addColorStop(0, '#1b1c1f'); s.addColorStop(.5, '#3d3f44'); s.addColorStop(1, '#1b1c1f');
    g.fillStyle = s; g.fillRect(x * 8, y * 8, 8, 8);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.repeat.set(5, 5);
  return (shared.carbon = t);
}
function flakeNormal() {
  if (shared.flake) return shared.flake;
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), im = g.createImageData(256, 256);
  for (let i = 0; i < 256 * 256; i++) { im.data.set([128 + (Math.random() - .5) * 70, 128 + (Math.random() - .5) * 70, 255, 255], i * 4); }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30);
  return (shared.flake = t);
}

/** Groups used by the exploded view: node name -> where it travels (x sign handled for wheels). */
const GROUPS = {
  shell: /^(boot00[2-689]|boot008|boot009|boot010|windshield|window_rear|window_rear001|Cube00[12])$/,
  front: /^(bumper_front\d+|Plane006)$/,
  rear: /^(boot00[13]|Plane00[1-5])$/,
  chassis: /^(boot|underbody)$/,
};

export async function loadCar(url, onProgress) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url, e => e.lengthComputable && onProgress?.(e.loaded / e.total));
  const src = gltf.scene;
  src.updateMatrixWorld(true);

  // normalise: centred on x/z, tyres on y = 0, front towards +z
  const box = new THREE.Box3().setFromObject(src);
  const root = new THREE.Group(); root.name = 'MOTOR 02';
  const body = new THREE.Group(); body.name = 'body'; root.add(body);
  const offset = new THREE.Vector3(-(box.min.x + box.max.x) / 2, -box.min.y, -(box.min.z + box.max.z) / 2);

  // flatten the source hierarchy into explode groups (keeps world transforms)
  const parts = { shell: new THREE.Group(), front: new THREE.Group(), rear: new THREE.Group(), chassis: new THREE.Group() };
  for (const [k, g] of Object.entries(parts)) { g.name = k; body.add(g); }
  const wheels = [];
  const top = src.getObjectByName('Root') ?? src;
  for (const child of [...top.children]) {
    const isWheel = child.name.startsWith('wheel-');
    const target = isWheel ? null : Object.entries(GROUPS).find(([, re]) => re.test(child.name))?.[0] ?? 'shell';
    const holder = new THREE.Group(); holder.name = child.name;
    child.updateMatrixWorld(true);
    // bake the world matrix into a holder positioned at the part's centre (so wheels spin/translate about their hub)
    const b = new THREE.Box3().setFromObject(child), centre = b.getCenter(new THREE.Vector3());
    holder.position.copy(centre).add(offset);
    const m = child.matrixWorld.clone();
    child.removeFromParent();
    child.matrix.copy(m); child.matrix.decompose(child.position, child.quaternion, child.scale);
    child.position.sub(centre);
    holder.add(child);
    if (isWheel) { root.add(holder); wheels.push({ obj: holder, side: Math.sign(holder.position.x) || 1, front: holder.position.z > 0, base: holder.position.clone() }); }
    else { parts[target].add(holder); holder.userData.base = holder.position.clone(); }
  }

  // ---------------------------------------------------------------- materials
  const mats = {};
  root.traverse(o => {
    if (!o.isMesh) return;
    o.castShadow = true; o.receiveShadow = true;
    const n = o.material.name;
    (mats[n] ??= []).push(o);
  });
  const paint = new THREE.MeshPhysicalMaterial({ name: 'paint', color: PAINTS.chalk.color, metalness: .05, roughness: .32, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.25 });
  const rim = new THREE.MeshStandardMaterial({ name: 'rim', color: '#c4c8cd', metalness: 1, roughness: .25 });
  const caliper = new THREE.MeshPhysicalMaterial({ name: 'caliper', color: CALIPERS.yellow.color, roughness: .32, clearcoat: .8, clearcoatRoughness: .1 });
  const carbon = new THREE.MeshPhysicalMaterial({ name: 'carbon', side: THREE.DoubleSide, map: carbonTexture(), color: '#ffffff', metalness: .35, roughness: .38, clearcoat: 1, clearcoatRoughness: .05 });
  const glass = new THREE.MeshPhysicalMaterial({ name: 'window', color: '#0b0f14', metalness: .2, roughness: .03, transparent: true, opacity: .82, clearcoat: 1, envMapIntensity: 1.6 });
  for (const o of mats.paint ?? []) o.material = paint;
  for (const o of mats.rim ?? []) o.material = rim;
  for (const o of mats.caliper ?? []) o.material = caliper;
  for (const o of mats.window ?? []) { o.material = glass; o.castShadow = false; }
  for (const o of mats['lamp-lens'] ?? []) { o.material = new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: .02, transmission: 0, transparent: true, opacity: .18, clearcoat: 1 }); o.castShadow = false; }
  for (const o of mats['lamp-glass'] ?? []) { o.material.transparent = true; o.material.opacity = .35; o.castShadow = false; }
  const lamps = (mats.lamps ?? [])[0]?.material;
  if (lamps) { lamps.emissive = new THREE.Color('#ffffff'); lamps.emissiveIntensity = 0; }
  for (const o of mats.tyre ?? []) o.material.roughness = .85;

  // ---------------------------------------------------------------- body probe (raycasts against the shell)
  root.updateMatrixWorld(true);
  const shellMeshes = []; parts.shell.traverse(o => o.isMesh && shellMeshes.push(o)); parts.rear.traverse(o => o.isMesh && shellMeshes.push(o));
  const allBody = []; body.traverse(o => o.isMesh && allBody.push(o));
  const ray = new THREE.Raycaster();
  const down = (x, z) => { ray.set(new THREE.Vector3(x, 5, z), new THREE.Vector3(0, -1, 0)); return ray.intersectObjects(shellMeshes, false)[0]?.point.y ?? null; };
  const inward = (y, z, side) => { ray.set(new THREE.Vector3(side * 3, y, z), new THREE.Vector3(-side, 0, 0)); return ray.intersectObjects(allBody, false)[0]?.point.x ?? null; };
  const nb = new THREE.Box3().setFromObject(body), len = nb.max.z - nb.min.z;

  // rear deck: sample the centre-line profile of the tail and find the engine lid's rear edge
  const frontMeshes = []; parts.front.traverse(o => o.isMesh && frontMeshes.push(o));
  const profile = [];
  for (let z = nb.min.z; z < nb.min.z + 1.3; z += .01) profile.push([z, down(0, z)]);
  const lidTop = Math.max(...profile.filter(([z, y]) => y && z < nb.min.z + .75).map(([, y]) => y));
  const deckEdgeZ = profile.find(([, y]) => y && y > lidTop - .05)?.[0] ?? nb.min.z + .25;
  const deckAt = z => down(0, z) ?? lidTop;

  // ---------------------------------------------------------------- procedural aero kit
  const aero = new THREE.Group(); aero.name = 'aero'; body.add(aero);
  const kit = { street: new THREE.Group(), track: new THREE.Group() };
  aero.add(kit.street, kit.track);

  /** 2D outline in (z, y) -> prism across x (z stays z: rotateY(-90deg) maps shape x to world z). */
  function prism(points, width) {
    const sh = new THREE.Shape(points.map(([z, y]) => new THREE.Vector2(z, y)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: width, bevelEnabled: false, curveSegments: 6 });
    g.translate(0, 0, -width / 2); g.rotateY(-Math.PI / 2);
    return g;
  }
  /** inverted (downforce) airfoil, leading edge towards +z, chord centred on 0 */
  function airfoil(chord, thick, camber) {
    const up = [], lo = [], n = 24;
    for (let i = 0; i <= n; i++) {
      const t = (1 - Math.cos(i / n * Math.PI)) / 2;
      const yt = 5 * thick * (.2969 * Math.sqrt(t) - .126 * t - .3516 * t * t + .2843 * t ** 3 - .1036 * t ** 4);
      const yc = -camber * 4 * t * (1 - t);
      up.push([chord / 2 - t * chord, (yc + yt) * chord]); lo.push([chord / 2 - t * chord, (yc - yt) * chord]);
    }
    return [...up, ...lo.reverse().slice(1, -1)];
  }
  function buildWing(target, { span, chord, height, plateH, twoTier, aoa = .14 }) {
    const g = [];
    const zc = deckEdgeZ + chord * .95;            // over the engine lid, trailing edge near the tail
    const base = deckAt(zc + chord * .35), wy = base + height;
    const main = prism(airfoil(chord, .13, .06), span); main.rotateX(aoa); main.translate(0, wy, zc); g.push(main);
    if (twoTier) { const flap = prism(airfoil(chord * .42, .11, .05), span); flap.rotateX(aoa + .38); flap.translate(0, wy + .06, zc - chord * .5); g.push(flap); }
    const gurney = new THREE.BoxGeometry(span, .022, .005); gurney.translate(0, wy + chord * Math.sin(aoa) * .5 + .012, zc - chord / 2 * Math.cos(aoa)); g.push(gurney);
    for (const sx of [-1, 1]) {
      const ep = prism([[chord * .62, -plateH * .45], [chord * .55, plateH * .3], [-chord * .2, plateH * .55], [-chord * .75, plateH * .5], [-chord * .8, -plateH * .25], [chord * .1, -plateH * .55]], .009);
      ep.translate(sx * (span / 2 + .0045), wy, zc); g.push(ep);
      // swan neck: rises from the lid, arcs back over the wing and clamps onto its upper surface
      const h = wy - base, top = h + chord * .06;
      const neck = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; neck.push([.035 + Math.sin(t * Math.PI * .5) * .02 - t * .02, t * top]); }
      for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI; neck.push([.015 - (1 - Math.cos(a)) * chord * .16, top + Math.sin(a) * .035]); }
      neck.push([.015 - chord * .32, top - .012], [-.01 - chord * .3, top - .02], [-.02, top - .014]);
      for (let i = 12; i >= 0; i--) { const t = i / 12; neck.push([-.035 + Math.sin(t * Math.PI * .5) * .02 - t * .02, t * (top - .03)]); }
      const st = prism(neck, .014); st.translate(sx * span * .23, base - .01, zc + chord * .1); g.push(st);
      const foot = new THREE.BoxGeometry(.06, .012, .1); foot.translate(sx * span * .23, base, zc + chord * .1); g.push(foot);
    }
    const mesh = new THREE.Mesh(mergeGeometries(g.map(q => q.index ? q.toNonIndexed() : q)), carbon);
    mesh.castShadow = true; mesh.name = 'wing';
    target.add(mesh);
  }
  function buildSplitter(target, protrude, fences) {
    // bumper underside height on the centre line, then its plan outline at that height (rays from the front)
    const fb = new THREE.Box3().setFromObject(parts.front);
    const zIn = fb.max.z - .18;
    ray.set(new THREE.Vector3(0, -1, zIn), new THREE.Vector3(0, 1, 0));
    const yb = (ray.intersectObjects([...frontMeshes, ...allBody], false)[0]?.point.y ?? fb.min.y) - .004;
    const pts = [];
    const hw = (fb.max.x - fb.min.x) / 2 * .93;
    for (let i = 0; i <= 28; i++) {
      const x = -hw + 2 * hw * i / 28;
      ray.set(new THREE.Vector3(x, yb + .03, fb.max.z + 1), new THREE.Vector3(0, 0, -1));
      const z = ray.intersectObjects(frontMeshes, false)[0]?.point.z;
      if (z !== undefined) pts.push([x, z + protrude]);
    }
    if (pts.length < 4) return;
    const back = Math.min(...pts.map(([, z]) => z)) - .2;
    const sh = new THREE.Shape([new THREE.Vector2(pts[0][0], -back), ...pts.map(([x, z]) => new THREE.Vector2(x, -z)), new THREE.Vector2(pts.at(-1)[0], -back)]);
    const gs = new THREE.ExtrudeGeometry(sh, { depth: .016, bevelEnabled: true, bevelThickness: .003, bevelSize: .004, bevelSegments: 2 });
    gs.rotateX(-Math.PI / 2); gs.translate(0, yb - .016, 0); // shape y = -z
    const g = [gs];
    if (fences) for (const [x, z] of [pts[1], pts.at(-2)]) { const f = new THREE.BoxGeometry(.008, .07, .22); f.translate(x * .97, yb + .02, z - .1); g.push(f); }
    const mesh = new THREE.Mesh(mergeGeometries(g.map(q => q.index ? q.toNonIndexed() : q)), carbon); mesh.castShadow = true; mesh.name = 'splitter';
    target.add(mesh);
  }
  function buildSkirts(target, drop) {
    const wf = wheels.find(w => w.front).base.z, wr = wheels.find(w => !w.front).base.z;
    const z0 = wr + .4, z1 = wf - .4;
    for (const sx of [-1, 1]) {
      ray.set(new THREE.Vector3(sx * .3, -1, (z0 + z1) / 2 * .5 + z0 * .5), new THREE.Vector3(0, 1, 0));
      const y = (ray.intersectObjects(allBody, false)[0]?.point.y ?? .2) - .006;
      const x = inward(y + .05, (z0 + z1) / 2, sx) ?? sx * .88;
      const g = new THREE.BoxGeometry(.06 + drop, .02, z1 - z0);
      const m = new THREE.Mesh(g, carbon); m.position.set(x - sx * .01 + sx * drop * .5, y - .01, (z0 + z1) / 2); m.castShadow = true; m.name = 'skirt';
      target.add(m);
    }
  }
  buildWing(kit.street, { span: 1.3, chord: .26, height: .17, plateH: .14 });
  buildSplitter(kit.street, .02, false);
  buildSkirts(kit.street, 0);
  buildWing(kit.track, { span: 1.58, chord: .34, height: .3, plateH: .24, twoTier: true, aoa: .18 });
  buildSplitter(kit.track, .07, true);
  buildSkirts(kit.track, .03);
  kit.street.visible = kit.track.visible = false;

  // ---------------------------------------------------------------- API
  const stance = { poke: 0, e: 0 };
  const api = {
    root, body, wheels, parts, paint, rim, caliper, carbon, glass, lamps,
    dims: { length: len, width: nb.max.x - nb.min.x, height: nb.max.y, lidTop, deckEdgeZ },
    setPaint(id, finish) {
      const p = PAINTS[id], f = FINISHES[finish];
      paint.color.set(p.color);
      if (f.chrome) paint.color.lerp(new THREE.Color('#ffffff'), .35);
      paint.metalness = f.metal; paint.roughness = f.rough; paint.clearcoat = f.coat; paint.clearcoatRoughness = f.coatRough;
      paint.iridescence = f.irid ?? 0; paint.iridescenceIOR = 1.5; paint.iridescenceThicknessRange = [250, 700];
      paint.normalMap = f.flake ? flakeNormal() : null; paint.normalScale.setScalar(f.flake ? .12 : 1);
      paint.needsUpdate = true;
    },
    setRims(id) { const r = RIMS[id]; rim.color.set(r.color); rim.metalness = r.metal; rim.roughness = r.rough; },
    setCalipers(id) { caliper.color.set(CALIPERS[id].color); },
    setAero(id) { kit.street.visible = id === 'street'; kit.track.visible = id === 'track'; },
    setTint(v) { glass.opacity = .55 + v * .4; glass.color.setScalar(.04 - v * .03); },
    /** ride height in metres (negative = lower) and wheel fitment (track widening per side). */
    setStance(drop, poke) {
      body.position.y = drop; stance.poke = poke; api.explode(stance.e);
    },
    setLights(on) { if (lamps) lamps.emissiveIntensity = on ? 3.2 : 0; },
    /** 0 = assembled, 1 = fully exploded. */
    explode(e) {
      stance.e = e;
      const k = THREE.MathUtils.smootherstep(e, 0, 1);
      parts.shell.position.y = k * 1.05;
      parts.front.position.set(0, k * .25, k * .95);
      parts.rear.position.set(0, k * .3, -k * .95);
      aero.position.set(0, k * 1.55, -k * .35);
      parts.chassis.position.y = -k * .02;
      for (const w of wheels) w.obj.position.set(w.base.x + w.side * (stance.poke + k * .75), w.base.y, w.base.z + (w.front ? 1 : -1) * k * .15);
    },
  };
  return api;
}
