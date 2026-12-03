import { Group as U, SphereGeometry as Z, TorusGeometry as K, IcosahedronGeometry as Q, CylinderGeometry as $, BoxGeometry as X, DataTexture as Y, RGBAFormat as tt, SRGBColorSpace as et, RepeatWrapping as ot, LinearFilter as nt, LinearMipmapLinearFilter as st, MeshStandardMaterial as at, Mesh as it, Vector3 as q, WebGLRenderer as rt, ACESFilmicToneMapping as ct, PCFShadowMap as ft, Scene as lt, PMREMGenerator as dt, HemisphereLight as ht, DirectionalLight as J, PointLight as pt, OrthographicCamera as mt, Spherical as ut, MathUtils as _ } from "three";
import { R as wt } from "./maison-08-RoomEnvironment.js";
import { R as bt } from "./maison-08-RoundedBoxGeometry.js";
const gt = {
  loft: { wall: "#493327", floor: "#725242", wood: "#66422e", stone: "#69382f", seating: "#9c593a", linen: "#aa805d", metal: "#98713e", rug: "#857061", green: "#5b664e" },
  penthouse: { wall: "#cfbca0", floor: "#d2bea1", wood: "#b28d65", stone: "#d8c5a6", seating: "#e4d8c2", linen: "#ddcfb9", metal: "#94754f", rug: "#beae95", green: "#777d60" }
};
function Mt(u) {
  const m = new Uint8Array(65536);
  let y = 14640;
  const w = () => (y = Math.imul(y, 1664525) + 1013904223 >>> 0) / 4294967296;
  for (let l = 0; l < 128; l++) for (let c = 0; c < 128; c++) {
    let e = 205 + w() * 19;
    if (u === "wood" && (e = 190 + 23 * Math.sin(c * 0.71 + Math.sin(l * 0.038) * 0.85) + 14 * Math.sin(c * 2.18 + Math.sin(l * 0.08) * 0.4) + w() * 13), u === "marble") {
      const S = Math.abs(Math.sin((c + l * 0.58) * 0.11 + Math.sin(l * 0.08) * 1.7 + Math.sin(c * 0.16) * 0.48));
      e = 169 + Math.exp(-S * 15) * 76 + 12 * Math.sin(l * 0.16 + c * 0.08) + w() * 9;
    }
    u === "stone" && (e = 203 + 14 * Math.sin(l * 0.48 + Math.sin(c * 0.08) * 0.49) + w() * 26 - (w() < 0.015 ? 48 : 0)), u === "linen" && (e = 215 + 10 * Math.sin(c * Math.PI * 0.5) * Math.sin(l * Math.PI * 0.5) + w() * 19);
    const v = (l * 128 + c) * 4, t = Math.max(0, Math.min(255, e));
    m[v] = m[v + 1] = m[v + 2] = t, m[v + 3] = 255;
  }
  const g = new Y(m, 128, 128, tt);
  return g.colorSpace = et, g.wrapS = g.wrapT = ot, g.magFilter = nt, g.minFilter = st, g.generateMipmaps = !0, g.needsUpdate = !0, g;
}
function yt(u) {
  const F = u.startsWith("loft-") ? "loft" : u.startsWith("penthouse-") ? "penthouse" : null;
  if (!F) throw new Error(`Unknown MAISON residence: ${u}`);
  const m = F === "loft", y = gt[F], w = new U();
  w.name = m ? "Loft 14 · two-room cutaway" : "Penthouse 19 · two-room cutaway";
  const g = { box: new X(), soft: new bt(1, 1, 1, 3, 0.125), cylinder: new $(0.5, 0.5, 1, 32), taper: new $(0.29, 0.5, 1, 20), sphere: new Z(0.5, 18, 12), leaf: new Q(0.5, 1), ring: new K(0.5, 0.033, 8, 56), dome: new Z(0.5, 24, 12, 0, 2 * Math.PI, 0, Math.PI / 2) }, l = Object.fromEntries(["wood", "marble", "stone", "linen"].map((o) => [o, Mt(o)])), c = (o, n, a = {}) => new at({ color: o, roughness: 0.76, ...n ? { map: l[n], bumpMap: l[n], bumpScale: n === "linen" ? 0.016 : 0.034 } : {}, ...a }), e = {
    base: c("#44423e"),
    floor: c(y.floor, m ? "wood" : "stone"),
    wall: c(y.wall, m ? "wood" : "stone"),
    wood: c(y.wood, "wood"),
    stone: c(y.stone, m ? "marble" : "stone", { roughness: 0.43 }),
    stoneLight: c(m ? "#b79b7c" : "#ece0ca", "stone"),
    fabric: c(y.seating, "linen", { roughness: 0.94 }),
    linen: c(y.linen, "linen"),
    pillow: c(m ? "#b79169" : "#b3a48c", "linen"),
    rug: c(y.rug, "linen"),
    bronze: c(y.metal, null, { metalness: 0.64, roughness: 0.38 }),
    frame: c(m ? "#38302b" : "#8d7d64", null, { metalness: 0.55, roughness: 0.39 }),
    glass: c("#95b4c5", null, { transparent: !0, opacity: 0.24, metalness: 0.35, roughness: 0.17, depthWrite: !1 }),
    green: c(y.green),
    bark: c("#745d41", "wood"),
    black: c("#242625"),
    ceramic: c("#c7af90", "stone"),
    white: c("#e6d9be"),
    glow: c("#ffe1a9", null, { emissive: "#ffb65d", emissiveIntensity: 1.35 }),
    sea: c("#446273", null, { metalness: 0.38, roughness: 0.32 }),
    accent: c(m ? "#c9a376" : "#8c7759")
  }, v = {}, t = (o, n, a, s, i, r, f, d = "box", E = 0, G = w) => {
    const C = new it(g[d], o);
    return C.position.set(n, a, s), C.scale.set(i, r, f), C.rotation.y = E, C.castShadow = !o.transparent, C.receiveShadow = !o.transparent, G.add(C), C;
  }, S = (o, n, a, s, i) => {
    (v[o] || (v[o] = {}))[n] = new q(a, s, i);
  };
  function I(o, n, a, s) {
    t(e.rug, o, 0.095, n, a, 0.055, s, "soft");
    for (let i = 0; i < 4; i++) t(e.accent, o, 0.13, n - s / 2 + 0.12 + i * 0.065, a - 0.17, 9e-3, 0.015);
  }
  function R(o, n, a, s = 1) {
    t(e.ceramic, o, n + 0.14 * s, a, 0.31 * s, 0.33 * s, 0.31 * s, "taper"), t(e.black, o, n + 0.32 * s, a, 0.13 * s, 0.035 * s, 0.13 * s, "cylinder");
    for (let i = 0; i < 5; i++) {
      const r = i * 2.4, f = t(e.bark, o + Math.cos(r) * 0.066 * s, n + 0.5 * s, a + Math.sin(r) * 0.067 * s, 0.016 * s, 0.4 * s, 0.016 * s, "cylinder");
      f.rotation.z = Math.cos(r) * 0.44, f.rotation.x = Math.sin(r) * 0.44;
      const d = t(e.green, o + Math.cos(r) * 0.15 * s, n + 0.62 * s + i % 3 * 0.07 * s, a + Math.sin(r) * 0.15 * s, 0.14 * s, 0.055 * s, 0.23 * s, "leaf", r);
      d.rotation.z = 0.3;
    }
  }
  function k(o, n, a = 2.2) {
    t(e.ceramic, o, 0.26, n, 0.67, 0.48, 0.67, "taper"), t(e.black, o, 0.49, n, 0.53, 0.055, 0.53, "cylinder"), t(e.bark, o, a * 0.46 + 0.28, n, 0.085, a * 0.78, 0.08, "cylinder");
    for (let s = 0; s < 12; s++) {
      const i = s * 2.399, r = 0.17 + s % 4 * 0.11, f = a * 0.53 + s % 5 * a * 0.105, d = t(e.bark, o + Math.cos(i) * r * 0.5, f - 0.13, n + Math.sin(i) * r * 0.5, 0.035, 0.67, 0.035, "cylinder");
      d.rotation.z = -Math.cos(i) * 0.72, d.rotation.x = Math.sin(i) * 0.72, t(e.green, o + Math.cos(i) * r, f + 0.18, n + Math.sin(i) * r, 0.46, 0.41, 0.32, "leaf", i);
    }
  }
  function j(o, n, a = 3.4, s = 0, i = e.fabric) {
    const r = new U();
    r.position.set(o, 0, n), r.rotation.y = s, w.add(r), t(e.wood, 0, 0.16, 0, a - 0.18, 0.11, 0.83, "soft", 0, r), t(i, 0, 0.33, 0, a, 0.36, 1.02, "soft", 0, r), t(i, 0, 0.67, -0.39, a - 0.04, 0.57, 0.29, "soft", 0, r);
    const f = Math.max(2, Math.round(a / 0.9));
    for (let d = 0; d < f; d++) {
      const E = (d - (f - 1) / 2) * (a - 0.18) / f;
      t(i, E, 0.53, 0.12, (a - 0.14) / f - 0.028, 0.14, 0.65, "soft", 0, r);
      const G = t(d % 3 === 0 ? e.pillow : e.linen, E, 0.78, -0.19, 0.55, 0.36, 0.14, "soft", 0, r);
      G.rotation.x = -0.13, G.rotation.z = d % 2 ? 0.14 : -0.1;
    }
    for (const d of [-1, 1]) t(i, d * (a / 2 - 0.11), 0.6, 0.04, 0.24, 0.46, 0.97, "soft", 0, r);
    return r;
  }
  function B(o, n, a = 2.1, s = 1.16, i = e.stone) {
    t(i, o, 0.2, n, a * 0.64, 0.28, s * 0.68, "cylinder"), t(i, o, 0.39, n, a, 0.16, s, "cylinder"), R(o - 0.18, 0.48, n + 0.05, 0.69), t(e.white, o + 0.47, 0.49, n + 0.03, 0.43, 0.045, 0.31, "soft", -0.12), t(e.accent, o + 0.47, 0.535, n + 0.03, 0.35, 0.04, 0.28, "soft", 0.08);
  }
  function P(o, n) {
    for (let a = 0; a < 7; a++) {
      const s = (a - 3) / 3, i = o + s * 1.9, r = n + 0.43 * s * s, f = new U();
      if (f.position.set(i, 0, r), f.rotation.y = -Math.atan(s * 0.46), w.add(f), t(e.wood, 0, 0.16, 0, 0.66, 0.12, 0.83, "soft", 0, f), t(e.fabric, 0, 0.34, 0, 0.72, 0.37, 1.03, "soft", 0, f), t(e.fabric, 0, 0.54, 0.08, 0.73, 0.15, 0.72, "soft", 0, f), t(e.fabric, 0, 0.68, -0.36, 0.73, 0.54, 0.35, "soft", 0, f), a % 2 === 0) {
        const d = t(a === 0 || a === 6 ? e.pillow : e.linen, 0, 0.79, -0.19, 0.52, 0.38, 0.17, "soft", 0, f);
        d.rotation.x = -0.18;
      }
      (a === 0 || a === 6) && t(e.fabric, Math.sign(s) * 0.21, 0.6, 0.06, 0.31, 0.46, 0.83, "soft", 0, f);
    }
  }
  function z(o, n, a) {
    const s = new U();
    s.position.set(o, 0, n), s.rotation.y = a, w.add(s), t(e.wood, 0, 0.17, 0, 0.9, 0.17, 1.02, "soft", 0, s), t(e.linen, 0, 0.39, 0.06, 0.83, 0.24, 0.84, "soft", 0, s);
    const i = t(e.linen, 0, 0.7, -0.4, 0.82, 0.65, 0.2, "soft", 0, s);
    i.rotation.x = -0.18;
    for (const r of [-1, 1]) {
      t(e.wood, r * 0.44, 0.49, 0, 0.075, 0.1, 1.02, "soft", 0, s);
      for (const f of [-0.38, 0.38]) t(e.wood, r * 0.42, 0.25, f, 0.075, 0.48, 0.075, "soft", 0, s);
    }
    return s;
  }
  function M(o, n, a = 0.77) {
    t(e.bronze, o, a + 0.02, n, 0.3, 0.07, 0.3, "cylinder"), t(e.bronze, o, a + 0.22, n, 0.075, 0.43, 0.075, "cylinder"), t(e.glow, o, a + 0.4, n, 0.47, 0.08, 0.47, "cylinder"), t(e.bronze, o, a + 0.46, n, 0.69, 0.42, 0.69, "dome");
  }
  function T(o, n, a, s = e.wood) {
    const i = new U();
    i.position.set(o, 0, n), i.rotation.y = a, w.add(i), t(e.linen, 0, 0.44, 0, 0.52, 0.14, 0.55, "soft", 0, i), t(e.linen, 0, 0.77, -0.23, 0.53, 0.42, 0.13, "soft", 0, i);
    for (const r of [-1, 1]) for (const f of [-1, 1]) t(s, r * 0.19, 0.23, f * 0.18, 0.075, 0.45, 0.075, "soft", 0, i);
  }
  function A(o, n) {
    I(o, n, 4.6, 3.35);
    for (const i of [-1, 1]) t(e.wood, o + i * 0.72, 0.34, n, 0.64, 0.66, 0.72, "cylinder");
    t(m ? e.wood : e.stone, o, 0.77, n, 2.93, 0.16, 1.34, "cylinder");
    for (const i of [-1, 1]) for (const r of [-0.91, 0, 0.91]) T(o + r, n + i * 1.05, i > 0 ? Math.PI : 0);
    R(o, 0.87, n, 0.85);
    for (const i of [-1, 1]) for (const r of [-0.85, 0.85]) t(e.white, o + r, 0.87, n + i * 0.33, 0.26, 0.036, 0.26, "cylinder");
    t(e.bronze, o, 2.72, n, 0.05, 0.75, 0.05, "cylinder");
    const a = t(e.bronze, o, 2.4, n, 1.36, 1.36, 0.65, "ring");
    a.rotation.x = Math.PI / 2;
    const s = t(e.glow, o, 2.382, n, 1.29, 1.29, 0.6, "ring");
    s.rotation.x = Math.PI / 2, S("loft-dining", "arc-dining-table", o, 0.86, n), S("loft-dining", "halo-pendant", o, 2.4, n);
  }
  t(e.base, 0, -0.36, 0, 14.05, 0.31, 7.85, "soft"), t(e.stoneLight, 0, -0.14, 0, 13.8, 0.31, 7.6, "soft"), t(e.floor, 0, 0.03, 0, 13.48, 0.1, 7.3);
  for (let o = 0; o < 13; o++) t(e.base, -6.23 + o * 1.03, 0.086, 0, 0.018, 0.012, 7.18);
  for (let o = 0; o < 7; o++) t(e.base, 0, 0.086, -3.06 + o * 1.02, 13.4, 0.012, 0.018);
  const h = -3.48;
  if (m) {
    t(e.wall, -3.2, 1.52, h, 6.85, 2.9, 0.19);
    for (let o = 0; o < 25; o++) t(e.wood, -6.45 + o * 0.26, 1.48, h + 0.15, 0.055, 2.75, 0.068);
    t(e.stone, -3.19, 0.74, -2.93, 5.3, 1.34, 0.65, "soft"), t(e.stoneLight, -3.19, 1.44, -2.94, 5.37, 0.11, 0.73, "soft"), t(e.stone, -3.35, 2.08, h + 0.14, 4.8, 0.95, 0.09);
    for (let o = 0; o < 4; o++) t(e.bronze, -5.63 + o * 1.52, 2.09, h + 0.2, 0.027, 0.96, 0.02);
    M(-4.92, -2.93, 1.5), S("loft-living", "dome-lamp", -4.92, 2.05, -2.93), R(-1.69, 1.5, -2.95, 1), I(-3.45, 0.64, 5.63, 3.85), j(-3.32, -0.89, 4.5), j(-5.36, 0.97, 2.78, Math.PI / 2), j(-1.26, 0.97, 2.78, -Math.PI / 2), B(-3.44, 0.68, 2.85, 1.38, e.wood), t(e.stone, -5.96, 0.43, 2.75, 0.67, 0.78, 0.72, "soft"), M(-5.96, 2.75, 0.83), t(e.wall, 3.47, 1.51, h, 6.06, 2.9, 0.18);
    for (let o = 0; o < 19; o++) t(e.wood, 1.05 + o * 0.28, 1.5, h + 0.14, 0.044, 2.74, 0.07);
    t(e.stone, 3.64, 0.59, -2.88, 4.2, 1.02, 0.67, "soft"), R(4.92, 1.12, -2.86, 1.2), A(3.41, 0.43), k(6.05, -2.61, 2.45);
  } else {
    t(e.wall, -3.8, 1.51, h, 5.9, 2.9, 0.2);
    for (const n of [-6.55, -4.8, -3.05, -1.3]) t(e.stoneLight, n, 1.52, h + 0.2, 0.32, 2.91, 0.33, "soft");
    t(e.wood, -3.88, 0.54, -2.98, 4.25, 0.96, 0.54, "soft"), t(e.stoneLight, -3.88, 1.04, -2.98, 4.35, 0.11, 0.61, "soft"), R(-5.11, 1.11, -2.98, 1.2);
    const o = t(e.accent, -3.5, 2.08, h + 0.16, 2.7, 1.04, 0.05);
    o.rotation.y = 0.01, t(e.stoneLight, -3.5, 2.08, h + 0.21, 2.45, 0.87, 0.025), I(-3.37, 0.61, 5.99, 4.65), P(-3.63, -0.73), z(-5.72, 0.87, Math.PI / 2), S("penthouse-salon", "cloud-sofa", -3.53, 0.88, -0.55), B(-3.37, 0.89, 2.72, 1.38, e.stone), t(e.stone, -1, 0.39, -0.64, 0.8, 0.77, 0.81, "cylinder"), R(-1, 0.79, -0.64, 0.67), k(-5.85, -2.28, 2.45), t(e.stoneLight, 3.4, 0.1, 0, 6.3, 0.04, 7.18);
    for (let n = 0.58; n < 6.5; n += 1.03) t(e.base, n, 0.13, 0, 0.018, 9e-3, 7.06);
    for (const n of [0.5, 3.54, 6.55])
      t(e.stone, n, 1.59, -3.15, 0.52, 2.94, 0.53, "soft"), t(e.stone, n, 2.99, -0.5, 0.34, 0.2, 5.53, "soft");
    t(e.stone, 3.53, 3.04, -3.19, 6.5, 0.25, 0.56, "soft"), I(3.55, 0.58, 5.48, 4.45), j(3.55, -0.77, 3.8, 0, e.linen), z(1.69, 0.71, Math.PI / 2), z(5.45, 0.71, -Math.PI / 2), S("penthouse-loggia", "olive-lounge-chair", 1.68, 0.88, 0.73), B(3.55, 0.8, 2.5, 1.27, e.stone), k(6.05, -2.35, 2.58), t(e.stoneLight, 6, 0.4, 2.58, 0.72, 0.77, 0.72, "soft"), R(6, 0.8, 2.58, 0.7);
  }
  for (const o of [-1, 1]) {
    for (let n = 0; n < 4; n++) {
      const a = -2.67 + n * 1.42;
      t(e.glass, o * 6.7, 1.44, a, 0.035, 2.67, 1.36), t(e.frame, o * 6.73, 1.46, a - 0.68, 0.065, 2.77, 0.055);
    }
    t(e.frame, o * 6.72, 2.84, -0.53, 0.07, 0.07, 5.7), t(e.frame, o * 6.72, 0.17, -0.53, 0.075, 0.07, 5.7);
  }
  t(e.glass, 0, 0.53, 3.62, 13.38, 0.86, 0.035), t(e.frame, 0, 1, 3.62, 13.4, 0.055, 0.065);
  for (let o = 0; o < 9; o++) t(e.frame, -6.56 + o * 1.64, 0.53, 3.62, 0.047, 0.92, 0.04);
  return { root: w, anchors: v[u] || {}, allAnchors: v, family: F };
}
function St(u, F, { onMarkers: m, onFailure: y, reduced: w }) {
  const g = matchMedia("(max-width: 760px), (pointer: coarse)").matches, l = new rt({ antialias: !0, alpha: !0, powerPreference: "high-performance" });
  l.setClearColor(0, 0), l.toneMapping = ct;
  const { root: c, anchors: e, family: v } = yt(F), t = v === "loft", S = F.endsWith("loggia");
  l.toneMappingExposure = t ? 1.18 : 1.21, l.shadowMap.enabled = !0, l.shadowMap.type = ft, l.shadowMap.autoUpdate = !1, l.shadowMap.needsUpdate = !0;
  const I = new lt(), R = new wt(), k = new dt(l);
  let j;
  try {
    j = k.fromScene(R, 0.04, 0.1, 60, { size: g ? 32 : 64 });
  } catch (p) {
    throw l.dispose(), l.forceContextLoss(), p;
  } finally {
    R.dispose(), k.dispose();
  }
  I.environment = j.texture, I.environmentIntensity = t ? 0.35 : 0.62;
  const B = new ht(t ? 12109531 : 15854046, t ? 5651249 : 11770747, t ? 1.1 : 1.45), P = new J(t ? 16764570 : S ? 16760704 : 16773332, t ? 2.05 : S ? 3.02 : 3.45);
  P.position.set(-5, 9, 9), P.castShadow = !0, P.shadow.mapSize.setScalar(g ? 768 : 1536), Object.assign(P.shadow.camera, { left: -10, right: 10, top: 8, bottom: -8, near: 0.25, far: 32 }), P.shadow.camera.updateProjectionMatrix(), P.shadow.normalBias = 0.023, P.shadow.bias = -2e-4;
  const z = new J(t ? 9283783 : 14084597, t ? 0.65 : 0.82);
  if (z.position.set(7, 5, -5), I.add(c, B, P, z), t)
    for (const [p, L, x, W] of [[-4.92, 2.2, -2.93, 7], [-1.6, 2.55, 0, 9], [3.4, 2.45, 0.43, 12]]) {
      const b = new pt(16757099, W, 5, 2);
      b.position.set(p, L, x), I.add(b);
    }
  const M = new mt(-12, 12, 6, -6, 0.1, 90), T = new ut(23, 0.93, F.endsWith("dining") || S ? 0.42 : -0.38), A = T.clone(), h = T.clone(), o = new q(0, 0.62, 0), n = new q();
  let a = 0, s = 0, i = 0, r = 0, f = 1, d = 1, E = !1;
  const G = l.domElement;
  G.setAttribute("aria-hidden", "true"), u.append(G);
  function C(p) {
    if (i = 0, E || !a || !s || document.hidden) return;
    const L = r ? Math.min(0.1, (p - r) / 1e3) : 0.016;
    r = p;
    const x = w();
    A.theta = x ? h.theta : _.damp(A.theta, h.theta, 13, L), A.phi = x ? h.phi : _.damp(A.phi, h.phi, 13, L), f = x ? d : _.damp(f, d, 13, L), M.position.setFromSpherical(A).add(o), M.lookAt(o), M.zoom = f, M.updateProjectionMatrix(), l.render(I, M), m(Object.fromEntries(Object.entries(e).map(([W, b]) => (n.copy(b).project(M), [W, { x: (n.x + 1) * 50, y: (1 - n.y) * 50, visible: Math.abs(n.x) < 0.9 && Math.abs(n.y) < 0.88 && Math.abs(n.z) < 1 }])))), (Math.abs(A.theta - h.theta) > 4e-4 || Math.abs(A.phi - h.phi) > 4e-4 || Math.abs(f - d) > 1e-3) && O();
  }
  function O() {
    !i && !E && !document.hidden && (i = requestAnimationFrame(C));
  }
  function H() {
    if (!u.clientWidth || !u.clientHeight || E) return;
    a = u.clientWidth, s = u.clientHeight;
    const p = a / s, L = g ? 115e4 : 26e5;
    l.setPixelRatio(Math.min(devicePixelRatio, g ? 1.55 : 2, Math.sqrt(L / (a * s)))), l.setSize(a, s, !1);
    const x = Math.max(8.85, p * 4.75), W = p > 1.2 ? Math.min(1.25, x * 0.095) : 0;
    M.left = -x - W, M.right = x - W, M.top = x / p, M.bottom = -M.top, M.updateProjectionMatrix(), r = 0, O();
  }
  const V = new ResizeObserver(H);
  V.observe(u);
  const N = (p) => {
    p.preventDefault(), y();
  };
  return G.addEventListener("webglcontextlost", N), document.addEventListener("visibilitychange", O), H(), {
    rotate(p, L) {
      h.theta -= p * 6e-3, h.phi = _.clamp(h.phi - L * 45e-4, 0.51, 1.35), O();
    },
    zoom(p) {
      d = _.clamp(d * Math.exp(-p * 115e-5), 0.73, 1.7), O();
    },
    reset() {
      h.copy(T), d = 1, O();
    },
    redraw: H,
    destroy() {
      var W;
      if (E) return;
      E = !0, cancelAnimationFrame(i), V.disconnect(), document.removeEventListener("visibilitychange", O), G.removeEventListener("webglcontextlost", N);
      const p = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Set(), x = /* @__PURE__ */ new Set();
      c.traverse((b) => {
        b.geometry && p.add(b.geometry), b.material && L.add(b.material);
      });
      for (const b of L) {
        for (const D of Object.values(b)) D != null && D.isTexture && x.add(D);
        b.dispose();
      }
      for (const b of p) b.dispose();
      for (const b of x) b.dispose();
      (W = P.shadow.map) == null || W.dispose(), j.dispose(), G.remove(), l.dispose(), l.forceContextLoss();
    }
  };
}
export {
  St as createResidenceViewer
};
