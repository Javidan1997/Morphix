// The thing under the sheet. A tall shrouded figure: tattered hooded cloth that drifts, a gaunt hollow face
// (sculpted from a sphere: sunken sockets, a long gaping mouth, pinpoint eyes), long bony hands and a little mist.
// Entirely procedural; vertex colours darken the cavities so it reads in near-darkness.
import * as THREE from 'three';

const H = 2.02; // a little taller than a person

// ------------------------------------------------------------------ helpers
function hash(x, y) { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }
function vnoise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const fbm = (x, y) => vnoise(x, y) * .55 + vnoise(x * 2.1, y * 2.1) * .3 + vnoise(x * 4.3, y * 4.3) * .15;
const gauss = (dx, dy, rx, ry) => Math.exp(-((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry)));

/** Cloth alpha: tattered hem, a few moth holes, and (optionally) the hood's face opening. */
function clothAlpha({ face = false, hemRows = .16 } = {}) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 512;
  const g = c.getContext('2d'), im = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const u = x / 512, v = 1 - y / 512; // v = 0 at the hem
    let a = 1;
    const tear = hemRows * (.35 + .9 * fbm(u * 26, 3.1)) + .05 * Math.sin(u * 140) * fbm(u * 60, 9);
    if (v < tear) a = 0;
    if (fbm(u * 18 + 4, v * 18) > .78 && v < .6) a = 0; // holes
    if (face) { const du = (u - .5) / .085, dv = (v - .855) / .075; if (du * du + dv * dv < 1 + .3 * (fbm(u * 40, v * 40) - .5)) a = 0; }
    const i = (y * 512 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = a * 255; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function clothTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d'), im = g.createImageData(512, 512);
  for (let y = 0; y < 512; y++) for (let x = 0; x < 512; x++) {
    const u = x / 512, v = 1 - y / 512;
    const stain = fbm(u * 9, v * 7) * .55 + (1 - v) * .35 * fbm(u * 30, v * 4); // grime rises from the hem
    const weave = .94 + .06 * Math.sin(x * 1.7) * Math.sin(y * 1.7);
    const l = (.74 - stain * .42) * weave;
    const i = (y * 512 + x) * 4; im.data[i] = l * 236; im.data[i + 1] = l * 232; im.data[i + 2] = l * 222; im.data[i + 3] = 255;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}

// ------------------------------------------------------------------ face
/** Painted face, in the face's own front projection: u = (x + 1) / 2, v = (y + 1) / 2 of the unit sphere. */
function faceTexture() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  const P = (x, y) => [(x + 1) / 2 * S, (1 - (y + 1) / 2) * S]; // face coords -> canvas px
  const base = g.createRadialGradient(...P(0, .05), 40, ...P(0, 0), S * .55);
  base.addColorStop(0, '#c4c3ba'); base.addColorStop(.55, '#8f8f87'); base.addColorStop(1, '#3a3b38');
  g.fillStyle = base; g.fillRect(0, 0, S, S);
  // mottled, dead skin
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * S, y = Math.random() * S, r = 4 + Math.random() * 40, d = Math.random() < .5;
    g.fillStyle = d ? `rgba(40,42,38,${Math.random() * .1})` : `rgba(220,222,214,${Math.random() * .07})`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const blob = (x, y, rx, ry, rot, alpha, blur) => {
    g.save(); g.filter = `blur(${blur}px)`; g.fillStyle = `rgba(0,0,0,${alpha})`;
    const [px, py] = P(x, y); g.translate(px, py); g.rotate(rot); g.beginPath(); g.ellipse(0, 0, rx * S / 2, ry * S / 2, 0, 0, 7); g.fill(); g.restore();
  };
  // hollow cheeks and temples
  for (const s of [-1, 1]) { blob(s * .5, -.3, .17, .28, s * .25, .55, 28); blob(s * .8, .15, .12, .35, 0, .5, 30); }
  // skull orbits: soft halo, then a hard black core with an angular brow
  for (const s of [-1, 1]) {
    blob(s * .33, .15, .3, .34, s * .2, .75, 26);
    g.save(); g.filter = 'blur(3px)'; g.fillStyle = '#000';
    const pts = [[-.2, .34], [.05, .42], [.22, .3], [.25, .05], [.15, -.12], [-.05, -.15], [-.2, -.02]];
    g.beginPath(); pts.forEach(([x, y], i) => { const [px, py] = P(s * .33 + s * x, .14 + y * .95); i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.closePath(); g.fill(); g.restore();
    // black streaks running down from the eyes
    for (let k = 0; k < 3; k++) {
      g.save(); g.filter = 'blur(2px)'; const [sx, sy] = P(s * (.27 + k * .05), -.02);
      const grad = g.createLinearGradient(sx, sy, sx, sy + S * (.2 + Math.random() * .2)); grad.addColorStop(0, 'rgba(0,0,0,.85)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.strokeStyle = grad; g.lineWidth = 3 + Math.random() * 5; g.beginPath(); g.moveTo(sx, sy);
      g.bezierCurveTo(sx + (Math.random() - .5) * 20, sy + S * .1, sx + (Math.random() - .5) * 30, sy + S * .2, sx + (Math.random() - .5) * 30, sy + S * .32); g.stroke(); g.restore();
    }
  }
  // nasal cavity (inverted heart)
  g.save(); g.filter = 'blur(2px)'; g.fillStyle = '#050505';
  { const [nx, ny] = P(0, -.02); g.beginPath(); g.moveTo(nx, ny); g.bezierCurveTo(nx - 40, ny + 30, nx - 34, ny + 70, nx - 6, ny + 74); g.lineTo(nx, ny + 60); g.lineTo(nx + 6, ny + 74); g.bezierCurveTo(nx + 34, ny + 70, nx + 40, ny + 30, nx, ny); g.fill(); }
  g.restore();
  // the long, gaping mouth with a ragged rim
  blob(0, -.58, .32, .6, 0, .7, 30);
  g.save(); g.filter = 'blur(2.5px)'; g.fillStyle = '#000';
  g.beginPath();
  const N = 48;
  for (let i = 0; i <= N; i++) {
    const a = i / N * Math.PI * 2, rag = 1 + .08 * Math.sin(a * 9) + .05 * Math.sin(a * 23);
    const rx = .15 * (1 + .25 * Math.max(0, Math.sin(a))), ry = .43;
    const [px, py] = P(Math.cos(a) * rx * rag, -.57 + Math.sin(a) * ry * rag);
    i ? g.lineTo(px, py) : g.moveTo(px, py);
  }
  g.fill(); g.restore();
  // cracks across the forehead and cheek
  g.strokeStyle = 'rgba(20,20,18,.75)'; g.lineWidth = 2;
  for (let k = 0; k < 7; k++) {
    let [x, y] = P((Math.random() - .5) * 1.1, .5 + Math.random() * .35); g.beginPath(); g.moveTo(x, y);
    for (let j = 0; j < 8; j++) { x += (Math.random() - .5) * 40; y += 10 + Math.random() * 22; g.lineTo(x, y); }
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function buildFace() {
  const geo = new THREE.SphereGeometry(1, 120, 90);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const front = Math.max(0, v.z), x = v.x, y = v.y;
    uv.setXY(i, (x + 1) / 2, (y + 1) / 2);
    // sculpt the cavities so the light catches real edges
    const eyes = gauss(x - .33, y - .16, .24, .28) + gauss(x + .33, y - .16, .24, .28);
    const mouth = gauss(x, y + .57, .17, .44);
    const nose = gauss(x, y + .1, .07, .08);
    const cheeks = gauss(x - .5, y + .3, .16, .24) + gauss(x + .5, y + .3, .16, .24);
    const temples = gauss(x - .8, y - .15, .14, .32) + gauss(x + .8, y - .15, .14, .32);
    const brow = gauss(x - .32, y - .4, .24, .07) + gauss(x + .32, y - .4, .24, .07);
    const cheekbone = gauss(x - .55, y + .02, .15, .07) + gauss(x + .55, y + .02, .15, .07);
    const depth = front * (eyes * .45 + mouth * .7 + nose * .25 + cheeks * .22 + temples * .1 - brow * .1 - cheekbone * .07);
    v.multiplyScalar(1 - depth);
    v.y *= 1.32;
    if (y < -.15) v.y -= (-.15 - y) * .95 * Math.max(.2, front); // long, hanging jaw
    v.x *= 1 - .2 * Math.max(0, -y) * front;
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();
  const map = faceTexture();
  const mat = new THREE.MeshStandardMaterial({ map, roughness: .82, emissive: new THREE.Color('#ffffff'), emissiveMap: map, emissiveIntensity: .03 });
  const face = new THREE.Mesh(geo, mat); face.scale.setScalar(.12); face.castShadow = true;
  // pinpoint eyes deep in the sockets
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#dfe8ff', toneMapped: false, transparent: true });
  const pupils = [-1, 1].map(s => { const e = new THREE.Mesh(new THREE.SphereGeometry(.032, 12, 8), eyeMat); e.position.set(s * .32, .16, .5); face.add(e); return e; });
  return { face, mat, eyeMat, pupils };
}

// ------------------------------------------------------------------ hands
function buildHand(bone, side) {
  const hand = new THREE.Group();
  const palm = new THREE.Mesh(new THREE.CapsuleGeometry(.03, .06, 4, 10), bone); palm.scale.set(1.3, 1, .45); palm.position.y = -.05; hand.add(palm);
  const fingers = [];
  [[-.032, .12, .06], [-.012, .14, .02], [.01, .14, -.01], [.03, .125, -.04], [.044, .08, -.09]].forEach(([fx, len, spread], i) => {
    let parent = new THREE.Group(); parent.position.set(fx * side * 1.2, -.1, 0); parent.rotation.z = spread * side * 4.5; hand.add(parent);
    const segs = i === 4 ? [len * .55, len * .45] : [len * .5, len * .32, len * .26];
    const chain = [];
    segs.forEach((l, k) => {
      const seg = new THREE.Mesh(new THREE.CapsuleGeometry(.0062 - k * .001, l, 3, 8), bone); seg.position.y = -l / 2; parent.add(seg);
      const next = new THREE.Group(); next.position.y = -l - .004; parent.add(next); chain.push(parent); parent = next;
    });
    // a long dark nail
    const nail = new THREE.Mesh(new THREE.ConeGeometry(.005, .025, 6), new THREE.MeshStandardMaterial({ color: '#2a2622', roughness: .4 })); nail.position.y = -.01; nail.rotation.x = Math.PI; parent.add(nail);
    fingers.push(chain);
  });
  if (side < 0) hand.scale.x = -1;
  return { hand, fingers };
}

// ------------------------------------------------------------------ figure
export function buildGhost() {
  const root = new THREE.Group(); root.name = 'ghost';
  const body = new THREE.Group(); root.add(body);
  const clothTex = clothTexture();
  const cloth = new THREE.MeshStandardMaterial({ map: clothTex, alphaMap: clothAlpha({ hemRows: .22 }), alphaTest: .5, side: THREE.DoubleSide, roughness: .95, color: '#8a8984', emissive: new THREE.Color('#0b0c0f'), emissiveIntensity: 1 });
  const hoodMat = new THREE.MeshStandardMaterial({ map: clothTex, side: THREE.DoubleSide, roughness: .95, color: '#8a8984', emissive: new THREE.Color('#0b0c0f') });
  const sleeveMat = new THREE.MeshStandardMaterial({ map: clothTex, alphaMap: clothAlpha({ hemRows: .3 }), alphaTest: .5, side: THREE.DoubleSide, roughness: .95, color: '#8a8984', emissive: new THREE.Color('#0b0c0f') });
  const bone = new THREE.MeshStandardMaterial({ color: '#5e584f', roughness: .6, emissive: new THREE.Color('#0c0c0c') });

  // shroud: a lathed cloth from the tattered hem to the shoulders...
  const prof = [[.64, 0], [.57, .1], [.47, .4], [.38, .8], [.31, 1.15], [.29, 1.36], [.25, 1.47], [.17, 1.56], [.12, 1.6]]
    .map(([r, y]) => new THREE.Vector2(r, y));
  const shroudGeo = new THREE.LatheGeometry(new THREE.SplineCurve(prof).getPoints(60), 72, Math.PI, Math.PI * 2);
  const shroud = new THREE.Mesh(shroudGeo, cloth); shroud.castShadow = true; body.add(shroud);
  const base = shroudGeo.attributes.position.array.slice();
  // ...and a deep hood, open at the front, that frames the face
  const hoodProf = [[.2, 1.5], [.2, 1.62], [.205, 1.76], [.19, 1.88], [.14, 1.97], [.06, 2.02], [.01, H + .02]].map(([r, y]) => new THREE.Vector2(r, y));
  const gap = 1.35; // radians left open at the front
  const hood = new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(hoodProf).getPoints(30), 48, gap / 2, Math.PI * 2 - gap), hoodMat);
  hood.castShadow = true; body.add(hood);
  // a rim of cloth folding back at the hood's opening
  const rim = new THREE.Mesh(new THREE.TorusGeometry(.17, .025, 8, 32, Math.PI * 1.15), hoodMat); rim.position.set(0, 1.76, .1); rim.rotation.set(0, 0, -Math.PI * .075); rim.scale.set(.85, 1.25, 1); body.add(rim);

  // head inside the hood
  const neck = new THREE.Group(); neck.position.set(0, 1.62, .0); body.add(neck);
  const { face, mat: faceMat, eyeMat, pupils } = buildFace(); face.position.set(0, .14, .06); neck.add(face);
  const hoodDark = new THREE.Mesh(new THREE.SphereGeometry(.16, 24, 16), new THREE.MeshBasicMaterial({ color: '#000' })); hoodDark.position.set(0, .15, -.09); neck.add(hoodDark);

  // arms: tattered sleeves with bony hands
  const arms = [-1, 1].map(side => {
    const sh = new THREE.Group(); sh.position.set(side * .24, 1.45, 0); body.add(sh);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(.06, .1, .52, 18, 6, true), sleeveMat); sleeve.position.y = -.26; sh.add(sleeve);
    const wrist = new THREE.Group(); wrist.position.y = -.5; sh.add(wrist);
    const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(.018, .14, 4, 8), bone); forearm.position.y = -.04; wrist.add(forearm);
    const { hand, fingers } = buildHand(bone, side); hand.position.y = -.1; hand.scale.multiplyScalar(1.45); wrist.add(hand);
    sh.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { sh, wrist, hand, fingers };
  });

  // mist at the hem
  const N = 70, mist = new THREE.BufferGeometry(), mp = new Float32Array(N * 3), seeds = [];
  for (let i = 0; i < N; i++) seeds.push([Math.random() * 6.28, .2 + Math.random() * .55, Math.random()]);
  mist.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const sprite = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const mistMat = new THREE.PointsMaterial({ map: sprite, size: .55, transparent: true, opacity: .09, depthWrite: false, color: '#a9b4c8', blending: THREE.AdditiveBlending });
  const mistPts = new THREE.Points(mist, mistMat); mistPts.frustumCulled = false; root.add(mistPts);

  // poses: [bow, tilt, lean, armL x, armL z, armR x, armR z, curl, hands visible]
  const POSES = [
    [.62, 0, 0, .05, .06, .05, -.06, .9, 0], // covered exhibit: head bowed into the hood, hands hidden
    [-.05, .35, .14, -1.35, .12, -1.48, -.08, .2, 1], // reaching for you
    [.08, -.55, -.04, -2.55, .15, -.35, -.2, .5, 1], // one arm up
    [-.12, .95, .22, -.95, .55, -1.65, -.45, .1, 1], // head snapped sideways
    [-.18, .12, .08, -1.55, .35, -1.55, -.35, .1, 1], // lunge
  ];
  let pose = POSES[0], jaw = 0;
  const api = {
    root, body, head: face, neck, faceMat, eyeMat, pupils, pose: 0, height: H,
    setPose(i) {
      api.pose = i % POSES.length; pose = POSES[api.pose];
      neck.rotation.set(pose[0], 0, pose[1]); body.rotation.x = pose[2];
      arms[0].sh.rotation.set(pose[3], 0, pose[4]); arms[1].sh.rotation.set(pose[5], 0, pose[6]);
      for (const a of arms) {
        a.sh.visible = !!pose[8] || api.pose === 0;
        a.hand.visible = !!pose[8];
        a.wrist.rotation.x = pose[8] ? .35 : 0;
        a.fingers.forEach((chain, k) => chain.forEach((j, n) => (j.rotation.x = (pose[7] + .35 + .25 * Math.sin(k * 2.3 + n * 1.3)) * (n ? .75 : .35))));
      }
      eyeMat.opacity = api.pose === 0 ? 0 : 1;
    },
    /** 0 = mouth as sculpted, 1 = jaw stretched for the scare */
    setJaw(k) { jaw = k; face.scale.set(.12 * (1 - .06 * k), .12 * (1 + .32 * k), .12); faceMat.emissiveIntensity = .03 + .35 * k; eyeMat.color.setScalar(1 + 3 * k); },
    update(t, dt) {
      // cloth drift: radial ripples that grow towards the hem
      const p = shroudGeo.attributes.position, a = p.array;
      for (let i = 0; i < a.length; i += 3) {
        const x = base[i], y = base[i + 1], z = base[i + 2];
        const low = Math.max(0, 1 - y / 1.3), ang = Math.atan2(x, z);
        const w = low * low * (.045 * Math.sin(ang * 5 + t * 1.6 + y * 3) + .03 * Math.sin(ang * 9 - t * 2.3));
        const r = 1 + w / Math.max(.15, Math.hypot(x, z));
        a[i] = x * r; a[i + 2] = z * r; a[i + 1] = y + low * .015 * Math.sin(ang * 7 + t * 2);
      }
      p.needsUpdate = true;
      if (Math.floor(t * 10) !== Math.floor((t - dt) * 10)) shroudGeo.computeVertexNormals();
      body.position.y = .04 + Math.sin(t * 1.3) * .03;
      // mist
      for (let i = 0; i < N; i++) {
        const [a0, r0, ph] = seeds[i], k = (ph + t * .08) % 1;
        mp[i * 3] = Math.sin(a0 + t * .2) * (r0 + k * .4); mp[i * 3 + 1] = .05 + k * .7; mp[i * 3 + 2] = Math.cos(a0 + t * .2) * (r0 + k * .4);
      }
      mist.attributes.position.needsUpdate = true;
      if (!jaw) eyeMat.color.setScalar(.75 + .25 * Math.sin(t * 7) * Math.sin(t * 2.3));
    },
  };
  api.setPose(0);
  return api;
}
