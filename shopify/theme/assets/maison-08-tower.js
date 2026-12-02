import { Vector3 as U, Color as G, Mesh as re, SphereGeometry as he, ShaderMaterial as se, BackSide as ve, PlaneGeometry as we, Group as ge, BoxGeometry as ye, IcosahedronGeometry as xe, CylinderGeometry as be, Object3D as ze, InstancedMesh as Me, CanvasTexture as Se, SRGBColorSpace as Te, RepeatWrapping as Pe, MeshStandardMaterial as Ce, Shape as Ie, ExtrudeGeometry as Ge, WebGLRenderer as De, Scene as Ae, PerspectiveCamera as ke, Fog as Ee, ACESFilmicToneMapping as Le, PCFShadowMap as Fe, HemisphereLight as Re, DirectionalLight as _e, PointLight as He, PMREMGenerator as Oe, Spherical as Ve, MathUtils as qe } from "three";
import { R as Ne } from "./maison-08-RoomEnvironment.js";
const j = {
  day: {
    zenith: "#4b87b0",
    horizon: "#d8daf0",
    cloud: "#fcf4e0",
    sun: "#fff1c9",
    water: "#58797d",
    ambient: "#e4efff",
    floor: "#857466",
    direction: [0.06, 0.32, -0.93],
    direct: 3.25,
    fill: 1.28,
    practical: 0.1,
    stars: 0
  },
  dusk: {
    zenith: "#203b66",
    horizon: "#a38c92",
    cloud: "#e1ae8b",
    sun: "#ffaf73",
    water: "#334958",
    ambient: "#a7c7ff",
    floor: "#6b4332",
    direction: [-0.52, 0.095, -0.84],
    direct: 1.95,
    fill: 0.85,
    practical: 1.35,
    stars: 0.08
  },
  night: {
    zenith: "#09132e",
    horizon: "#29466c",
    cloud: "#637da0",
    sun: "#a1c7ff",
    water: "#182b43",
    ambient: "#8cb4ff",
    floor: "#655043",
    direction: [0.42, 0.35, -0.81],
    direct: 0.38,
    fill: 0.5,
    practical: 2.3,
    stars: 0.72
  }
}, Ue = ["zenith", "horizon", "cloud", "sun", "water", "ambient", "floor"], We = ["direct", "fill", "practical", "stars"], ie = (f) => new U(...f).normalize();
function oe(f, h, a) {
  const r = {};
  for (const c of Ue) r[c] = new G(f[c]).lerp(new G(h[c]), a);
  for (const c of We) r[c] = f[c] + (h[c] - f[c]) * a;
  const l = Array.isArray(f.direction) ? ie(f.direction) : f.direction, n = Array.isArray(h.direction) ? ie(h.direction) : h.direction;
  return r.direction = l.clone().lerp(n, a).normalize(), r;
}
const ce = `
  varying vec3 worldPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldPoint = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`, me = `
  float fragmentHash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float cloudNoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(fragmentHash(i), fragmentHash(i + vec2(1., 0.)), f.x),
      mix(fragmentHash(i + vec2(0., 1.)), fragmentHash(i + 1.), f.x), f.y
    );
  }
  float clouds(vec2 p) {
    float result = .53 * cloudNoise(p);
    p = mat2(.86,.50,-.50,.86) * p * 2.1 + vec2(14.6, 3.9);
    result += .26 * cloudNoise(p);
    p *= 2.05;
    result += .14 * cloudNoise(p);
    #if CLOUD_DETAIL
      result += .07 * cloudNoise(p * 2.03);
    #endif
    return result;
  }
`, Be = `
  varying vec3 worldPoint;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 cloudTint;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float stars;
  ${me}

  void main() {
    vec3 view = normalize(worldPoint - cameraPosition);
    float y = view.y;
    vec3 color = mix(horizon, zenith, clamp(pow(max(y+.08, 0.), .64)*1.42, 0., 1.));
    float alignment = max(dot(view, sunDirection), 0.);
    float disc = smoothstep(.99922, .99963, alignment);
    float halo = pow(alignment, 11.)*.18 + pow(alignment, 105.)*.17;
    color += sunTint * (disc * mix(2.0, .68, stars) + halo) * smoothstep(-.12, .02, y);
    vec2 starGrid = vec2(atan(view.z, view.x), asin(clamp(y, -1., 1.))) * vec2(127., 111.);
    float random = fragmentHash(floor(starGrid));
    vec2 center = vec2(fragmentHash(floor(starGrid) + 8.9), fragmentHash(floor(starGrid) + 43.1));
    float point = 1. - smoothstep(.045, .19, length(fract(starGrid) - mix(vec2(.24), vec2(.76), center)));
    color += vec3(.67, .77, 1.) * point * stars * pow(random, 24.) * smoothstep(.01,.24,y);
    vec2 p = view.xz / max(y + .27, .15);
    p = p * vec2(3.6, 4.4) + vec2(elapsed * .026, elapsed * .011);
    float density = clouds(p);
    float cloud = smoothstep(.43, .72, density) * smoothstep(-.06, .17, y);
    float edge = max(clouds(p + sunDirection.xz * .33) - density, 0.);
    vec3 shade = mix(horizon * .62, cloudTint, .35 + .42 * pow(alignment, 3.));
    shade += sunTint * edge * mix(1.7, .35, stars);
    color = mix(color, shade, cloud * .86);
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`, je = `
  varying vec3 worldPoint;
  uniform vec3 waterTint;
  uniform vec3 horizon;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float practical;
  ${me}

  void main() {
    vec2 p = worldPoint.xz;
    vec3 view = normalize(cameraPosition - worldPoint);
    float a = sin(p.x*1.18 + p.y*2.35 + elapsed*1.02 + sin(p.x*.22)*1.3);
    float b = sin(p.x*2.6 - p.y*4.6 - elapsed*.74 + sin(p.y*.32)*2.);
    float n = cloudNoise(vec2(p.x*.73,p.y*2.4) + vec2(-elapsed*.09,elapsed*.08));
    vec3 normal = normalize(vec3(a*.029+b*.017, 1., b*.034 + n*.024));
    float fresnel = pow(1.0 - max(dot(view, normal), 0.), 3.5);
    float glint = pow(max(dot(reflect(-sunDirection, normal),view),0.),72.);
    vec3 color = mix(waterTint*.72, horizon*.77, fresnel);
    vec3 reflected = reflect(-view, normal);
    float distanceToGlass = (5.6 - worldPoint.z) / min(reflected.z, -.002);
    vec3 facade = worldPoint + reflected * max(distanceToGlass, 0.);
    float silhouette = (1.-smoothstep(5.4, 7.5, abs(facade.x))) *
      smoothstep(.4, 2.4, facade.y) * (1.-smoothstep(42., 44., facade.y)) *
      step(0., distanceToGlass) * step(facade.y, 65.);
    float course = (facade.y + .18) / 2.05;
    float rim = smoothstep(.75, .91, fract(course));
    float occupied = step(.73, fragmentHash(vec2(floor(course), floor(facade.x*1.08))));
    vec3 reflection = waterTint*.66 + horizon*.25*rim +
      sunTint*(.14+practical*.12)*occupied*(1.-rim);
    color = mix(color, reflection, silhouette * (.30+.17*n));
    color += sunTint * glint * .17 + (a*.25+b*.32+n)*.009;
    float bars = exp(-abs(p.x - a*.56)*.135) * exp(-max(p.y-17.,0.)*.079);
    float lights = smoothstep(.54,.86,n*.67 + (a*.5 + .5)*.33);
    color += vec3(.9,.44,.13) * bars * lights * practical * .21;
    gl_FragColor = vec4(color, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;
function Ke(f, h) {
  const a = {
    horizon: { value: new G() },
    sunTint: { value: new G() },
    sunDirection: { value: new U() },
    elapsed: { value: 0 }
  }, r = new re(new he(205, 24, 16), new se({
    side: ve,
    depthWrite: !1,
    uniforms: { ...a, zenith: { value: new G() }, cloudTint: { value: new G() }, stars: { value: 0 } },
    defines: { CLOUD_DETAIL: h ? 1 : 0 },
    vertexShader: ce,
    fragmentShader: Be
  })), l = new re(new we(430, 280), new se({
    uniforms: { ...a, waterTint: { value: new G() }, practical: { value: 0 } },
    defines: { CLOUD_DETAIL: 0 },
    vertexShader: ce,
    fragmentShader: je
  }));
  return r.renderOrder = -10, l.rotation.x = -Math.PI / 2, l.position.set(0, -0.69, -14), f.add(r, l), {
    update(n, c) {
      a.elapsed.value = c, a.horizon.value.copy(n.horizon), a.sunTint.value.copy(n.sun), a.sunDirection.value.copy(n.direction), r.material.uniforms.zenith.value.copy(n.zenith), r.material.uniforms.cloudTint.value.copy(n.cloud), r.material.uniforms.stars.value = n.stars, l.material.uniforms.waterTint.value.copy(n.water), l.material.uniforms.practical.value = n.practical;
    }
  };
}
const le = 19, ne = 2.05, ae = 3.74, pe = 8, ee = new U(0.35, ae + (pe - 1) * ne + 1.15, 6.1);
function ue(f) {
  let h = f;
  return () => (h = Math.imul(1664525, h) + 1013904223 >>> 0, h / 4294967296);
}
function de(f) {
  const h = document.createElement("canvas");
  h.width = h.height = 128;
  const a = h.getContext("2d"), r = ue(f === "stone" ? 45 : 97);
  if (f === "stone") {
    const n = a.createImageData(128, 128);
    for (let c = 0; c < 128; c++)
      for (let x = 0; x < 128; x++) {
        const F = (c * 128 + x) * 4, b = 227 + Math.sin(c * 0.29 + Math.sin(x * 0.04) * 0.55) * 9 + r() * 18;
        n.data.set([b, b - 3, b - 8, 255], F);
      }
    a.putImageData(n, 0, 0);
  } else {
    const n = a.createLinearGradient(0, 0, 0, 128);
    n.addColorStop(0, "#d6e4e8"), n.addColorStop(0.45, "#a7bdca"), n.addColorStop(0.76, "#6b8497"), n.addColorStop(1, "#a0acb1"), a.fillStyle = n, a.fillRect(0, 0, 128, 128), a.fillStyle = "#e1edea44", a.fillRect(11, 0, 14, 128), a.fillStyle = "#50637c28";
    for (let c = 0; c < 128; c += 9) {
      const x = 10 + r() * 18;
      a.fillRect(c, 113 - x, 10, x);
    }
  }
  const l = new Se(h);
  return l.colorSpace = Te, l.wrapS = l.wrapT = Pe, l.anisotropy = 4, l;
}
function $e(f, h) {
  const a = f / 2, r = h / 2, l = new Ie();
  l.moveTo(-a + 0.34, -r), l.lineTo(a - 0.91, -r), l.quadraticCurveTo(a, -r, a, -r + 0.91), l.lineTo(a, r - 0.49), l.quadraticCurveTo(a, r, a - 0.49, r), l.lineTo(-a + 0.34, r), l.quadraticCurveTo(-a, r, -a, r - 0.34), l.lineTo(-a, -r + 0.34), l.quadraticCurveTo(-a, -r, -a + 0.34, -r);
  const n = new Ge(l, { depth: 1, bevelEnabled: !1, curveSegments: 8 });
  return n.rotateX(-Math.PI / 2), n;
}
function Xe(f) {
  const h = new ge();
  f.add(h);
  const a = ue(808), r = de("stone"), l = de("glass"), n = (e, o = {}) => new Ce({ color: e, roughness: 0.72, ...o }), c = n("#f0e5d6", { map: r }), x = n("#82796b", { map: r }), F = n("#c7bba6", { map: r }), b = n("#3a3c39", { roughness: 0.44, metalness: 0.54 }), D = n("#69564c", { roughness: 0.52, metalness: 0.52 }), V = n("#686a66", { roughness: 0.42, metalness: 0.63 }), R = n("#3b3d3f"), p = n("#425e74", { roughness: 0.3, metalness: 0.41, map: l }), K = n("#799ea9", { roughness: 0.29, metalness: 0.3, transparent: !0, opacity: 0.31, depthWrite: !1 }), $ = n("#54604b"), Y = n("#594d3b"), W = n("#5b6b48"), J = n("#506075"), te = n("#a68d68", { roughness: 0.41, metalness: 0.32 }), E = n("#474d48"), B = n("#526276", { roughness: 0.46, metalness: 0.34 }), T = [
    n("#906a46", { emissive: "#ffad60", emissiveIntensity: 0.65, roughness: 0.42 }),
    n("#aa8965", { emissive: "#ffa156", emissiveIntensity: 0.65, roughness: 0.38 }),
    n("#937465", { emissive: "#ff9252", emissiveIntensity: 0.65, roughness: 0.43 })
  ], X = ["#ad8466", "#9d6a42", "#88563d"].map((e) => new G(e)), S = n("#a67a4a", { emissive: "#ffb96d", emissiveIntensity: 0.55 }), P = n("#d3ae6c", { emissive: "#f6bc70", emissiveIntensity: 0.38, transparent: !0, opacity: 0.72 }), A = new ye(), _ = new xe(1, 1), q = new be(0.7, 1, 1, 6), N = $e(14.1, 11.45), L = /* @__PURE__ */ new Map();
  function t(e, o, m, s, v, w, u, d = A, y = null, k = 0) {
    const i = e.id + ":" + d.id;
    L.has(i) || L.set(i, { surface: e, geometry: d, items: [] }), L.get(i).items.push({ x: o, y: m, z: s, width: v, height: w, depth: u, tint: y, turn: k });
  }
  function C(e, o, m) {
    t(Y, e, 0.47 * m, o, 0.13, m, 0.13, q);
    for (let s = 0; s < 5; s++) {
      const v = s * 2.4, w = new G().setScalar(0.74 + a() * 0.48), u = 0.43 + a() * 0.35;
      t(
        W,
        e + Math.cos(v) * u,
        m * (0.84 + s * 0.09),
        o + Math.sin(v) * u,
        m * 0.36,
        m * 0.3,
        m * 0.34,
        _,
        w
      );
    }
  }
  t(R, 0, -0.4, 0, 35, 0.55, 35), t(F, 0, -0.05, 1.8, 32, 0.57, 30.4), t(c, 0, 0.19, 16.8, 31.2, 0.19, 0.67), t(F, 0, 0.23, 0, 22.6, 0.55, 17.5), t(R, 0, 1.64, 0.25, 18.1, 3.02, 14.2), t(F, 0, 3.41, 0, 20, 0.36, 15.8), t(c, 0, 3.62, 0, 20.4, 0.19, 16.1), t(x, 0, 3.22, 0, 20.25, 0.073, 15.95);
  for (let e = 0; e < 16; e++) {
    const o = -8.46 + e * 1.13;
    t(T[e % 3], o, 1.82, 7.42, 1.08, 2.64, 0.075), t(b, o - 0.56, 1.85, 7.5, 0.046, 2.77, 0.13), t(b, o, 1.04, 7.49, 1.11, 0.055, 0.1), e % 3 === 0 && t(F, o, 1.8, 7.8, 0.29, 3.13, 0.34);
  }
  for (const e of [-1, 1])
    for (let o = 0; o < 11; o++) {
      const m = -5.75 + o * 1.19;
      t(o % 3 === 1 ? p : T[o % 3], e * 9.15, 1.84, m, 0.074, 2.64, 1.15), t(b, e * 9.23, 1.84, m + 0.57, 0.13, 2.68, 0.045);
    }
  for (let e = 0; e < 19; e++) {
    const o = -14.1 + e * 1.56;
    t(x, o, 0.276, 13.3, 1.46, 0.045, 5.3, A, new G().setScalar(0.85 + a() * 0.24)), e % 3 === 0 && (t(S, o, 0.7, 15.42, 0.1, 0.17, 0.1), t(V, o, 0.44, 15.42, 0.1, 0.45, 0.1), Math.abs(o) > 3.5 && (t($, o, 0.31, 10.52, 1.72, 0.12, 2.1), C(o, 10.45, 1.75 + a() * 1.15)));
  }
  for (const e of [-13.2, 13.2, -11.5, 11.5]) C(e, 5.7, 2.8 + a() * 0.8);
  for (let e = 0; e < le; e++) {
    const o = ae + e * ne, m = e === pe - 1, s = e >= 15 ? 1 - (e - 14) * 0.035 : 1, v = -1 + 0.1 * Math.sin(e * 0.6);
    t(c, v * 0.16, o, 0, s, 0.185, s, N), t(x, v * 0.16, o - 0.071, 0, s * 0.992, 0.077, s * 0.992, N), t(x, 0, o + 0.243, 0, 12.72 * s, 0.065, 9.6 * s);
    const w = 11.5 * s, u = 8.58 * s;
    t(R, 0, o + 1.14, 0, w - 0.34, 1.68, u - 0.34);
    for (let d = 0; d < 10; d++) {
      const y = -w / 2 + (d + 0.5) * w / 10, k = a(), z = m && d >= 2 && d <= 7 || k < 0.32 ? T[(d + e) % 3] : p, M = new G().setScalar(0.78 + a() * 0.4);
      t(z, y, o + 1.13, u / 2, 0.96 * w / 10, 1.6, 0.064, A, M), t(p, y, o + 1.13, -u / 2, 0.96 * w / 10, 1.6, 0.064, A, M), t(b, y - w / 20, o + 1.13, u / 2 + 0.048, 0.038, 1.67, 0.082), t(b, y - w / 20, o + 1.13, -u / 2 - 0.048, 0.038, 1.67, 0.082), (d === 0 || d === 9) && t(D, y, o + 1.11, u / 2 + 0.16, 0.115, 1.71, 0.25);
    }
    for (const d of [-1, 1]) {
      for (let y = 0; y < 7; y++) {
        const k = -u / 2 + (y + 0.5) * u / 7, i = a() < 0.22 ? T[(e + y) % 3] : p;
        t(i, d * w / 2, o + 1.13, k, 0.067, 1.6, u / 7 * 0.96), t(b, d * (w / 2 + 0.043), o + 1.13, k - u / 14, 0.087, 1.68, 0.038);
      }
      t(K, d * 6.93 * s, o + 0.59, 0, 0.052, 0.73, 9.96 * s), t(V, d * 6.95 * s, o + 0.979, 0, 0.075, 0.049, 9.97 * s);
    }
    t(K, -0.18, o + 0.59, 5.64 * s, 12.9 * s, 0.72, 0.047), t(V, -0.18, o + 0.984, 5.65 * s, 12.96 * s, 0.046, 0.069);
    for (let d = 0; d < 8; d++)
      t(V, (-6.15 + d * 1.73) * s, o + 0.61, 5.665 * s, 0.031, 0.78, 0.036);
    if (m) {
      t(P, 0.31, o + 0.17, 5.77, 9.65, 0.053, 0.056), t(P, 0.31, o + 2.18, 5.77, 9.65, 0.046, 0.055);
      for (const d of [-4.5, 5.12]) t(P, d, o + 1.17, 5.77, 0.058, 2.08, 0.057);
    }
    if (e % 3 === 2)
      for (const d of [-5.5, 5]) {
        t(D, d * s, o + 0.32, 5.02 * s, 1.2, 0.34, 0.57);
        for (let y = 0; y < 4; y++) t(W, d * s - 0.42 + y * 0.27, o + 0.65, 5.02 * s, 0.25, 0.34 + 0.14 * a(), 0.26, _);
      }
  }
  const Q = ae + (le - 1) * ne;
  for (const e of [-3.55, 0.85])
    t(D, e, 22.2, 4.407, 0.23, 36.4, 0.24), t(te, e - 0.106, 22.2, 4.542, 0.033, 36.4, 0.041);
  const g = Q + 2.2;
  t(c, 0, g, 0, 0.83, 0.205, 0.83, N), t(R, 0.17, g + 0.94, -0.14, 9.3, 1.72, 6.15);
  for (let e = 0; e < 8; e++) {
    const o = -3.93 + e * 1.14;
    t(e % 3 ? p : T[1], o, g + 1.02, 3.03, 1.08, 1.51, 0.067), t(b, o - 0.55, g + 1.02, 3.08, 0.048, 1.67, 0.085);
  }
  t(c, 0.16, g + 1.95, 0, 0.79, 0.22, 0.77, N), t(S, 0, g + 1.85, 3.68, 9.94, 0.045, 0.038), t($, 0, g + 0.27, 4, 7.8, 0.11, 0.52);
  for (let e = 0; e < 15; e++) t(W, -3.65 + e * 0.51, g + 0.48, 4.01, 0.41, 0.3 + a() * 0.18, 0.29, _);
  t(E, 0, -0.4, -97, 290, 0.46, 119);
  for (let e = 0; e < 19; e++) C(-57 + e * 6, -34, 1.65 + a() * 0.9);
  for (const [e, o, m, s, v] of [
    [-50, -26, 9, 7, 13],
    [-39, -31, 10, 10, 22],
    [-31, -39, 7, 8, 15],
    [-22, -50, 7, 7, 13],
    [-67, -57, 11, 9, 25],
    [24, -56, 10, 8, 11],
    [35, -49, 13, 12, 20],
    [47, -41, 9, 10, 19],
    [53, -67, 11, 10, 29],
    [65, -34, 13, 12, 16],
    [-79, -36, 13, 10, 19],
    [77, -49, 11, 12, 25]
  ]) {
    t(J, e, v / 2 - 0.14, o, m, v, s, A, new G().setScalar(0.73 + a() * 0.38)), t(B, e, v - 0.35, o, m * 0.95, 0.35, s * 0.95);
    for (let w = 1.8; w < v - 0.6; w += 1.75)
      for (let u = 0; u < 5; u++) {
        const d = e - m * 0.43 + u * m * 0.215;
        t(a() < 0.21 ? T[2] : B, d, w, o + s * 0.501, m * 0.143, 0.52, 0.062);
      }
  }
  const H = new ze();
  for (const { surface: e, geometry: o, items: m } of L.values()) {
    const s = new Me(o, e, m.length);
    m.forEach(({ x: v, y: w, z: u, width: d, height: y, depth: k, tint: i, turn: z }, M) => {
      H.position.set(v, w, u), H.rotation.set(0, z, 0), H.scale.set(d, y, k), H.updateMatrix(), s.setMatrixAt(M, H.matrix), i && s.setColorAt(M, i);
    }), s.computeBoundingSphere(), s.castShadow = e !== J && e !== B && e !== E && !e.transparent, s.receiveShadow = !e.transparent, h.add(s);
  }
  return {
    update(e) {
      for (const [o, m] of T.entries())
        m.emissiveIntensity = e.practical * (1 - 0.19 * o), m.color.copy(p.color).lerp(X[o], Math.min(0.86, e.practical * 0.46));
      S.emissiveIntensity = e.practical * 0.86, P.emissiveIntensity = 0.3 + e.practical * 0.26, p.color.set("#6f8ba0").lerp(e.horizon, 0.25);
    }
  };
}
const fe = (f) => f * f * (3 - 2 * f), Z = new U(0, 20.8, 0), Ye = ee.clone().add(new U(0.55, 0.06, 2.4)), Je = ee.clone().add(new U(-0.2, -0.08, -2.7));
function et(f, h, a) {
  const r = new De({ alpha: !1, antialias: !0, powerPreference: "high-performance" }), l = r.domElement, n = new Ae(), c = new ke(42, 1, 0.12, 360);
  n.fog = new Ee(4743296, 75, 225);
  const x = matchMedia("(max-width: 760px)"), F = matchMedia("(pointer: coarse)").matches, b = a.reduced, D = F || x.matches || (navigator.hardwareConcurrency ?? 8) < 6;
  r.toneMapping = Le, r.toneMappingExposure = 1.13;
  const V = !x.matches && !F;
  r.shadowMap.enabled = V, r.shadowMap.type = Fe, r.shadowMap.autoUpdate = !1;
  const R = new Re(13098495, 6639932, 1.25), p = new _e(16769201, 2.4);
  p.castShadow = V, p.shadow.mapSize.set(D ? 768 : 1024, D ? 768 : 1024), p.shadow.camera.left = -35, p.shadow.camera.right = 35, p.shadow.camera.top = 32, p.shadow.camera.bottom = -32, p.shadow.camera.far = 155, p.shadow.bias = -3e-4, p.shadow.normalBias = 0.08, p.target.position.set(0, 20, 0);
  const K = [[-5, 2.15, 8.4], [4.6, 2.4, 8.8], [0.2, ee.y - 0.7, 5.72]].map(([i, z, M]) => {
    const O = new He(16756072, 0, 11, 2);
    return O.position.set(i, z, M), O;
  });
  n.add(R, p, p.target, ...K);
  const $ = new Ne(), Y = new Oe(r), W = Y.fromScene($, 0.022, 0.1, 60, { size: D ? 32 : 64 });
  n.environment = W.texture, n.environmentIntensity = 0.42, $.dispose(), Y.dispose();
  const J = Ke(n, !D), te = Xe(n), E = new Ve(73, Math.PI / 2 - 0.045, 0.38), B = new U(), T = Z.clone(), X = new U();
  let S = 0, P = 0, A = !0, _ = !0, q = 0, N = !1, L = 0, t = oe(j[h], j[h], 1), C, Q = 0, g, H = !1;
  const e = performance.now();
  function o(i = performance.now(), z = !1) {
    R.color.copy(t.ambient), R.groundColor.copy(t.floor), R.intensity = t.fill, p.color.copy(t.sun), p.intensity = t.direct, p.position.copy(t.direction).multiplyScalar(71).add(p.target.position), n.environmentIntensity = 0.19 + t.fill * 0.17, n.fog.color.copy(t.horizon).multiplyScalar(0.68), V && (z || i - Q > 115) && (r.shadowMap.needsUpdate = !0, Q = i), K.forEach((M, O) => {
      M.intensity = t.practical * (O === 2 ? 8 : 33);
    }), te.update(t);
  }
  function m() {
    E.radius = x.matches ? 78 : 81, E.phi = Math.PI / 2 - 0.046, E.theta = x.matches ? 0.31 : 0.39, c.position.setFromSpherical(E).add(Z), T.copy(Z), c.lookAt(T), H = !1;
  }
  function s(i) {
    if (q = 0, !(!A || !_ || N || document.hidden || !S)) {
      if (!g && !C && i - L < (D ? 48 : 30)) {
        b() || v();
        return;
      }
      if (C) {
        const z = Math.min(1, (i - C.start) / 1250);
        t = oe(C.from, C.to, fe(z)), o(i, z >= 1), z >= 1 && (C = null);
      }
      if (g) {
        const z = Math.min(1, (i - g.start) / 1050), M = fe(z);
        c.position.lerpVectors(g.position, Ye, M), T.lerpVectors(g.target, Je, M), c.lookAt(T);
        const O = Math.round(S * (x.matches ? 0 : 0.134) * (1 - M));
        c.setViewOffset(S, P, -O, 0, S, P), z >= 1 && (g.resolve(), g = null);
      }
      J.update(t, b() ? 0 : (i - e) / 1e3), r.render(n, c), L = i, X.copy(ee).project(c), a.onMarker((X.x + 1) * 50, (1 - X.y) * 50), (!b() || g || C) && v();
    }
  }
  function v() {
    !q && A && _ && !N && !document.hidden && (q = requestAnimationFrame(s));
  }
  function w() {
    if (!f.clientWidth || !f.clientHeight) return;
    S = f.clientWidth, P = f.clientHeight;
    const i = D ? 76e4 : 165e4;
    r.setPixelRatio(Math.min(devicePixelRatio, D ? 1.6 : 1.85, Math.sqrt(i / (S * P)))), r.setSize(S, P, !1), c.aspect = S / P, c.fov = x.matches ? 42 : 41, c.setViewOffset(S, P, x.matches ? 0 : -Math.round(S * 0.134), 0, S, P), c.updateProjectionMatrix(), L = 0, v();
  }
  function u() {
    g && (g.resolve(), g = null);
  }
  const d = new ResizeObserver(w), y = new IntersectionObserver((i) => {
    _ = i[0].isIntersecting, _ && v();
  });
  d.observe(f), y.observe(f);
  function k(i) {
    i.preventDefault(), a.onFailure();
  }
  return l.addEventListener("webglcontextlost", k), document.addEventListener("visibilitychange", v), l.setAttribute("aria-hidden", "true"), f.append(l), m(), o(performance.now(), !0), w(), {
    setMode(i) {
      j[i] && (b() || !A ? (t = oe(j[i], j[i], 1), C = null, o(performance.now(), !0)) : C = { from: t, to: j[i], start: performance.now() }, L = 0, v());
    },
    orbit(i) {
      H || (E.theta = qe.clamp(E.theta - i * 4e-3, -0.75, 0.8), B.setFromSpherical(E).add(Z), c.position.copy(B), c.lookAt(T), L = 0, v());
    },
    approach() {
      return !A || !_ || b() ? Promise.resolve() : (u(), H = !0, new Promise((i) => {
        g = { start: performance.now(), position: c.position.clone(), target: T.clone(), resolve: i }, v();
      }));
    },
    show(i) {
      A = i, u(), i ? (m(), w()) : (cancelAnimationFrame(q), q = 0);
    },
    destroy() {
      var O;
      N = !0, u(), cancelAnimationFrame(q), d.disconnect(), y.disconnect(), document.removeEventListener("visibilitychange", v), l.removeEventListener("webglcontextlost", k), (O = p.shadow.map) == null || O.dispose(), W.dispose();
      const i = /* @__PURE__ */ new Set(), z = /* @__PURE__ */ new Set(), M = /* @__PURE__ */ new Set();
      n.traverse((I) => {
        I.geometry && i.add(I.geometry), I.material && z.add(I.material);
      });
      for (const I of z)
        I.map && M.add(I.map), I.dispose();
      for (const I of i) I.dispose();
      for (const I of M) I.dispose();
      l.remove(), r.dispose(), r.forceContextLoss();
    }
  };
}
export {
  et as createTowerViewer
};
