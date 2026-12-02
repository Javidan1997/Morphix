import { Vector3 as J, Color as O, Mesh as he, SphereGeometry as Ce, ShaderMaterial as ve, BackSide as Ie, PlaneGeometry as Ee, Group as Ge, BoxGeometry as De, IcosahedronGeometry as ke, CylinderGeometry as Ae, Object3D as Le, InstancedMesh as Oe, CanvasTexture as je, SRGBColorSpace as Fe, RepeatWrapping as Re, MeshStandardMaterial as _e, Shape as He, ExtrudeGeometry as qe, WebGLRenderer as Ne, Scene as Ue, PerspectiveCamera as Ve, Fog as We, ACESFilmicToneMapping as Be, PCFShadowMap as Ke, HemisphereLight as $e, DirectionalLight as Xe, PointLight as Ye, PMREMGenerator as Je, Spherical as we, MathUtils as B } from "three";
import { R as Qe } from "./maison-08-RoomEnvironment.js";
const Y = {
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
}, Ze = ["zenith", "horizon", "cloud", "sun", "water", "ambient", "floor"], et = ["direct", "fill", "practical", "stars"], ge = (f) => new J(...f).normalize();
function le(f, p, s) {
  const c = {};
  for (const l of Ze) c[l] = new O(f[l]).lerp(new O(p[l]), s);
  for (const l of et) c[l] = f[l] + (p[l] - f[l]) * s;
  const d = Array.isArray(f.direction) ? ge(f.direction) : f.direction, a = Array.isArray(p.direction) ? ge(p.direction) : p.direction;
  return c.direction = d.clone().lerp(a, s).normalize(), c;
}
const ye = `
  varying vec3 worldPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldPoint = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`, ze = `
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
`, tt = `
  varying vec3 worldPoint;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 cloudTint;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float stars;
  ${ze}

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
`, ot = `
  varying vec3 worldPoint;
  uniform vec3 waterTint;
  uniform vec3 horizon;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float practical;
  ${ze}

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
function nt(f, p) {
  const s = {
    horizon: { value: new O() },
    sunTint: { value: new O() },
    sunDirection: { value: new J() },
    elapsed: { value: 0 }
  }, c = new he(new Ce(205, 24, 16), new ve({
    side: Ie,
    depthWrite: !1,
    uniforms: { ...s, zenith: { value: new O() }, cloudTint: { value: new O() }, stars: { value: 0 } },
    defines: { CLOUD_DETAIL: p ? 1 : 0 },
    vertexShader: ye,
    fragmentShader: tt
  })), d = new he(new Ee(430, 280), new ve({
    uniforms: { ...s, waterTint: { value: new O() }, practical: { value: 0 } },
    defines: { CLOUD_DETAIL: 0 },
    vertexShader: ye,
    fragmentShader: ot
  }));
  return c.renderOrder = -10, d.rotation.x = -Math.PI / 2, d.position.set(0, -0.69, -14), f.add(c, d), {
    update(a, l) {
      s.elapsed.value = l, s.horizon.value.copy(a.horizon), s.sunTint.value.copy(a.sun), s.sunDirection.value.copy(a.direction), c.material.uniforms.zenith.value.copy(a.zenith), c.material.uniforms.cloudTint.value.copy(a.cloud), c.material.uniforms.stars.value = a.stars, d.material.uniforms.waterTint.value.copy(a.water), d.material.uniforms.practical.value = a.practical;
    }
  };
}
const xe = 19, fe = 2.05, de = 3.74, Se = { overview: 8, "loft-living": 14, "penthouse-salon": 19 }, re = Object.fromEntries(Object.entries(Se).map(([f, p]) => [
  f,
  new J(0.32, de + (p - 1) * fe + 1.15, p > 15 ? 5.28 : 6.1)
]));
function Te(f) {
  let p = f;
  return () => (p = Math.imul(1664525, p) + 1013904223 >>> 0, p / 4294967296);
}
function be(f) {
  const p = document.createElement("canvas");
  p.width = p.height = 128;
  const s = p.getContext("2d"), c = Te(f === "stone" ? 45 : 97);
  if (f === "stone") {
    const a = s.createImageData(128, 128);
    for (let l = 0; l < 128; l++)
      for (let M = 0; M < 128; M++) {
        const F = (l * 128 + M) * 4, S = 227 + Math.sin(l * 0.29 + Math.sin(M * 0.04) * 0.55) * 9 + c() * 18;
        a.data.set([S, S - 3, S - 8, 255], F);
      }
    s.putImageData(a, 0, 0);
  } else {
    const a = s.createLinearGradient(0, 0, 0, 128);
    a.addColorStop(0, "#d6e4e8"), a.addColorStop(0.45, "#a7bdca"), a.addColorStop(0.76, "#6b8497"), a.addColorStop(1, "#a0acb1"), s.fillStyle = a, s.fillRect(0, 0, 128, 128), s.fillStyle = "#e1edea44", s.fillRect(11, 0, 14, 128), s.fillStyle = "#50637c28";
    for (let l = 0; l < 128; l += 9) {
      const M = 10 + c() * 18;
      s.fillRect(l, 113 - M, 10, M);
    }
  }
  const d = new je(p);
  return d.colorSpace = Fe, d.wrapS = d.wrapT = Re, d.anisotropy = 4, d;
}
function at(f, p) {
  const s = f / 2, c = p / 2, d = new He();
  d.moveTo(-s + 0.34, -c), d.lineTo(s - 0.91, -c), d.quadraticCurveTo(s, -c, s, -c + 0.91), d.lineTo(s, c - 0.49), d.quadraticCurveTo(s, c, s - 0.49, c), d.lineTo(-s + 0.34, c), d.quadraticCurveTo(-s, c, -s, c - 0.34), d.lineTo(-s, -c + 0.34), d.quadraticCurveTo(-s, -c, -s + 0.34, -c);
  const a = new qe(d, { depth: 1, bevelEnabled: !1, curveSegments: 8 });
  return a.rotateX(-Math.PI / 2), a;
}
function st(f) {
  const p = new Ge();
  f.add(p);
  const s = Te(808), c = be("stone"), d = be("glass"), a = (e, o = {}) => new _e({ color: e, roughness: 0.72, ...o }), l = a("#f0e5d6", { map: c, bumpMap: c, bumpScale: 0.023 }), M = a("#82796b", { map: c }), F = a("#c7bba6", { map: c }), S = a("#3a3c39", { roughness: 0.44, metalness: 0.54 }), k = a("#69564c", { roughness: 0.52, metalness: 0.52 }), U = a("#686a66", { roughness: 0.42, metalness: 0.63 }), R = a("#3b3d3f"), h = a("#425e74", { roughness: 0.23, metalness: 0.47, map: d }), Q = a("#799ea9", { roughness: 0.29, metalness: 0.3, transparent: !0, opacity: 0.31, depthWrite: !1 }), Z = a("#54604b"), oe = a("#594d3b"), $ = a("#5b6b48"), ne = a("#506075"), ae = a("#a68d68", { roughness: 0.41, metalness: 0.32 }), T = a("#474d48"), P = a("#526276", { roughness: 0.46, metalness: 0.34 }), G = [
    a("#906a46", { emissive: "#ffad60", emissiveIntensity: 0.65, roughness: 0.42 }),
    a("#aa8965", { emissive: "#ffa156", emissiveIntensity: 0.65, roughness: 0.38 }),
    a("#937465", { emissive: "#ff9252", emissiveIntensity: 0.65, roughness: 0.43 })
  ], ee = ["#ad8466", "#9d6a42", "#88563d"].map((e) => new O(e)), V = a("#a67a4a", { emissive: "#ffb96d", emissiveIntensity: 0.55 }), A = Object.fromEntries(Object.entries(Se).map(([e, o]) => [
    o,
    { id: e, material: a("#d3ae6c", { emissive: "#f6bc70", emissiveIntensity: 0.38 }) }
  ])), L = new De(), _ = new ke(1, 1), K = new Ae(0.7, 1, 1, 6), j = at(14.1, 11.45), W = /* @__PURE__ */ new Map();
  function t(e, o, i, n, I, g, v, m = L, w = null, b = 0) {
    const u = e.id + ":" + m.id;
    W.has(u) || W.set(u, { surface: e, geometry: m, items: [] }), W.get(u).items.push({ x: o, y: i, z: n, width: I, height: g, depth: v, tint: w, turn: b });
  }
  function X(e, o, i) {
    t(oe, e, 0.47 * i, o, 0.13, i, 0.13, K);
    for (let n = 0; n < 5; n++) {
      const I = n * 2.4, g = new O().setScalar(0.74 + s() * 0.48), v = 0.43 + s() * 0.35;
      t(
        $,
        e + Math.cos(I) * v,
        i * (0.84 + n * 0.09),
        o + Math.sin(I) * v,
        i * 0.36,
        i * 0.3,
        i * 0.34,
        _,
        g
      );
    }
  }
  t(R, 0, -0.4, 0, 35, 0.55, 35), t(F, 0, -0.05, 1.8, 32, 0.57, 30.4), t(l, 0, 0.19, 16.8, 31.2, 0.19, 0.67), t(F, 0, 0.23, 0, 22.6, 0.55, 17.5), t(R, 0, 1.64, 0.25, 18.1, 3.02, 14.2), t(F, 0, 3.41, 0, 20, 0.36, 15.8), t(l, 0, 3.62, 0, 20.4, 0.19, 16.1), t(M, 0, 3.22, 0, 20.25, 0.073, 15.95);
  for (let e = 0; e < 16; e++) {
    const o = -8.46 + e * 1.13;
    t(G[e % 3], o, 1.82, 7.42, 1.08, 2.64, 0.075), t(S, o - 0.56, 1.85, 7.5, 0.046, 2.77, 0.13), t(S, o, 1.04, 7.49, 1.11, 0.055, 0.1), e % 3 === 0 && t(F, o, 1.8, 7.8, 0.29, 3.13, 0.34);
  }
  for (const e of [-1, 1])
    for (let o = 0; o < 11; o++) {
      const i = -5.75 + o * 1.19;
      t(o % 3 === 1 ? h : G[o % 3], e * 9.15, 1.84, i, 0.074, 2.64, 1.15), t(S, e * 9.23, 1.84, i + 0.57, 0.13, 2.68, 0.045);
    }
  for (let e = 0; e < 19; e++) {
    const o = -14.1 + e * 1.56;
    t(M, o, 0.276, 13.3, 1.46, 0.045, 5.3, L, new O().setScalar(0.85 + s() * 0.24)), e % 3 === 0 && (t(V, o, 0.7, 15.42, 0.1, 0.17, 0.1), t(U, o, 0.44, 15.42, 0.1, 0.45, 0.1), Math.abs(o) > 3.5 && (t(Z, o, 0.31, 10.52, 1.72, 0.12, 2.1), X(o, 10.45, 1.75 + s() * 1.15)));
  }
  for (const e of [-13.2, 13.2, -11.5, 11.5]) X(e, 5.7, 2.8 + s() * 0.8);
  for (let e = 0; e < xe; e++) {
    const o = de + e * fe, i = A[e + 1], n = e >= 15 ? 1 - (e - 14) * 0.035 : 1, I = -1 + 0.1 * Math.sin(e * 0.6);
    t(l, I * 0.16, o, 0, n, 0.185, n, j), t(M, I * 0.16, o - 0.071, 0, n * 0.992, 0.077, n * 0.992, j), t(M, 0, o + 0.243, 0, 12.72 * n, 0.065, 9.6 * n);
    const g = 11.5 * n, v = 8.58 * n;
    t(R, 0, o + 1.14, 0, g - 0.34, 1.68, v - 0.34);
    for (let m = 0; m < 10; m++) {
      const w = -g / 2 + (m + 0.5) * g / 10, b = s(), u = i && m >= 2 && m <= 7, q = u || b < 0.32 ? G[(m + e) % 3] : h, N = new O().setScalar(0.78 + s() * 0.4);
      t(q, w, o + 1.13, v / 2, 0.96 * g / 10, 1.6, 0.064, L, N);
      const se = u || b > 0.79 ? G[(m + e + 1) % 3] : h;
      t(se, w, o + 1.13, -v / 2, 0.96 * g / 10, 1.6, 0.064, L, N), t(S, w - g / 20, o + 1.13, v / 2 + 0.048, 0.038, 1.67, 0.082), t(S, w - g / 20, o + 1.13, -v / 2 - 0.048, 0.038, 1.67, 0.082), (m === 0 || m === 9) && t(k, w, o + 1.11, v / 2 + 0.16, 0.115, 1.71, 0.25);
    }
    for (const m of [-1, 1]) {
      for (let w = 0; w < 7; w++) {
        const b = -v / 2 + (w + 0.5) * v / 7, u = s() < 0.22 ? G[(e + w) % 3] : h;
        t(u, m * g / 2, o + 1.13, b, 0.067, 1.6, v / 7 * 0.96), t(S, m * (g / 2 + 0.043), o + 1.13, b - v / 14, 0.087, 1.68, 0.038);
      }
      t(Q, m * 6.93 * n, o + 0.59, 0, 0.052, 0.73, 9.96 * n), t(U, m * 6.95 * n, o + 0.979, 0, 0.075, 0.049, 9.97 * n);
    }
    for (const m of [-1, 1]) {
      const w = m * 5.64 * n;
      t(Q, -0.18, o + 0.59, w, 12.9 * n, 0.72, 0.047), t(U, -0.18, o + 0.984, w, 12.96 * n, 0.046, 0.069);
      for (let b = 0; b < 8; b++) t(U, (-6.15 + b * 1.73) * n, o + 0.61, w, 0.031, 0.78, 0.036);
      for (const b of [-4.2, 0, 4.2]) t(V, b * n, o + 1.93, m * 4.82 * n, 0.17, 0.024, 0.12);
      if (i) {
        const b = i.material, u = m * 5.77 * n;
        t(b, 0.31, o + 0.17, u, 9.65 * n, 0.04, 0.048), t(b, 0.31, o + 2.08, u, 9.65 * n, 0.034, 0.049);
        for (const q of [-4.5, 5.12]) t(b, q * n, o + 1.12, u, 0.041, 1.94, 0.048);
      }
    }
    if (e % 3 === 2)
      for (const m of [-5.5, 5]) {
        t(k, m * n, o + 0.32, 5.02 * n, 1.2, 0.34, 0.57);
        for (let w = 0; w < 4; w++) t($, m * n - 0.42 + w * 0.27, o + 0.65, 5.02 * n, 0.25, 0.34 + 0.14 * s(), 0.26, _);
      }
  }
  const H = de + (xe - 1) * fe;
  for (const e of [-3.55, 0.85])
    t(k, e, 22.2, 4.407, 0.23, 36.4, 0.24), t(ae, e - 0.106, 22.2, 4.542, 0.033, 36.4, 0.041);
  const D = H + 2.2;
  t(l, 0, D, 0, 0.83, 0.205, 0.83, j), t(R, 0.17, D + 0.94, -0.14, 9.3, 1.72, 6.15);
  for (let e = 0; e < 8; e++) {
    const o = -3.93 + e * 1.14;
    t(e % 3 ? h : G[1], o, D + 1.02, 3.03, 1.08, 1.51, 0.067), t(S, o - 0.55, D + 1.02, 3.08, 0.048, 1.67, 0.085);
  }
  t(l, 0.16, D + 1.95, 0, 0.79, 0.22, 0.77, j), t(V, 0, D + 1.85, 3.68, 9.94, 0.045, 0.038), t(Z, 0, D + 0.27, 4, 7.8, 0.11, 0.52);
  for (let e = 0; e < 15; e++) t($, -3.65 + e * 0.51, D + 0.48, 4.01, 0.41, 0.3 + s() * 0.18, 0.29, _);
  t(T, 0, -0.4, -97, 290, 0.46, 119);
  for (let e = 0; e < 19; e++) X(-57 + e * 6, -34, 1.65 + s() * 0.9);
  for (const [e, o, i, n, I] of [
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
    t(ne, e, I / 2 - 0.14, o, i, I, n, L, new O().setScalar(0.73 + s() * 0.38)), t(P, e, I - 0.35, o, i * 0.95, 0.35, n * 0.95);
    for (let g = 1.8; g < I - 0.6; g += 1.75)
      for (let v = 0; v < 5; v++) {
        const m = e - i * 0.43 + v * i * 0.215;
        t(s() < 0.21 ? G[2] : P, m, g, o + n * 0.501, i * 0.143, 0.52, 0.062);
      }
  }
  const x = new Le();
  for (const { surface: e, geometry: o, items: i } of W.values()) {
    const n = new Oe(o, e, i.length);
    i.forEach(({ x: I, y: g, z: v, width: m, height: w, depth: b, tint: u, turn: q }, N) => {
      x.position.set(I, g, v), x.rotation.set(0, q, 0), x.scale.set(m, w, b), x.updateMatrix(), n.setMatrixAt(N, x.matrix), u && n.setColorAt(N, u);
    }), n.computeBoundingSphere(), n.castShadow = e !== ne && e !== P && e !== T && !e.transparent, n.receiveShadow = !e.transparent, p.add(n);
  }
  return {
    update(e, o) {
      for (const [i, n] of G.entries())
        n.emissiveIntensity = e.practical * (1 - 0.19 * i), n.color.copy(h.color).lerp(ee[i], Math.min(0.86, e.practical * 0.46));
      V.emissiveIntensity = e.practical * 0.86;
      for (const { id: i, material: n } of Object.values(A))
        n.emissiveIntensity = (i === o ? 0.46 : 0.11) + e.practical * 0.19;
      h.color.set("#6f8ba0").lerp(e.horizon, 0.25);
    }
  };
}
const ie = (f) => f * f * (3 - 2 * f), ce = new J(0, 20.8, 0), Me = (f, p) => B.euclideanModulo(p - f + Math.PI, 2 * Math.PI) - Math.PI;
function ct(f, p, s) {
  const c = new Ne({ alpha: !1, antialias: !0, powerPreference: "high-performance" }), d = c.domElement, a = new Ue(), l = new Ve(42, 1, 0.12, 360);
  a.fog = new We(4743296, 75, 225);
  const M = matchMedia("(max-width: 760px)"), F = matchMedia("(pointer: coarse)").matches, S = s.reduced, k = F || M.matches || (navigator.hardwareConcurrency ?? 8) < 6;
  c.toneMapping = Be, c.toneMappingExposure = 1.1;
  const U = !M.matches && !F;
  c.shadowMap.enabled = U, c.shadowMap.type = Ke, c.shadowMap.autoUpdate = !1;
  const R = new $e(13098495, 6639932, 1.25), h = new Xe(16769201, 2.4);
  h.castShadow = U, h.shadow.mapSize.set(k ? 768 : 1536, k ? 768 : 1536), h.shadow.camera.left = -35, h.shadow.camera.right = 35, h.shadow.camera.top = 32, h.shadow.camera.bottom = -32, h.shadow.camera.far = 155, h.shadow.bias = -3e-4, h.shadow.normalBias = 0.08, h.target.position.set(0, 20, 0);
  const Q = [[-5, 2.15, 8.4], [4.6, 2.4, 8.8], ...Object.values(re).map((r) => [
    r.x,
    r.y - 0.66,
    r.z - 0.35
  ])].map(([r, C, E]) => {
    const y = new Ye(16756072, 0, 11, 2);
    return y.position.set(r, C, E), y;
  });
  a.add(R, h, h.target, ...Q);
  const Z = new Qe(), oe = new Je(c), $ = oe.fromScene(Z, 0.022, 0.1, 60, { size: k ? 32 : 64 });
  a.environment = $.texture, a.environmentIntensity = 0.42, Z.dispose(), oe.dispose();
  const ne = nt(a, !k), ae = st(a), T = new we(), P = new we(), G = ce.clone(), ee = new J(), V = Object.fromEntries(Object.keys(re).map((r) => [r, { x: 0, y: 0 }]));
  let A = 0, L = 0, _ = !0, K = !0, j = 0, W = !1, t = 0, X = 0, H = !1, D = s.selected, x = le(Y[p], Y[p], 1), e, o = 0, i, n = !1;
  const I = performance.now();
  function g(r = performance.now(), C = !1) {
    R.color.copy(x.ambient), R.groundColor.copy(x.floor), R.intensity = x.fill, h.color.copy(x.sun), h.intensity = x.direct, h.position.copy(x.direction).multiplyScalar(71).add(h.target.position), a.environmentIntensity = 0.24 + x.fill * 0.19, a.fog.color.copy(x.horizon).multiplyScalar(0.68), U && (C || r - o > 115) && (c.shadowMap.needsUpdate = !0, o = r), Q.forEach((E, y) => {
      E.intensity = x.practical * (y > 1 ? 6.1 : 30);
    }), ae.update(x, D);
  }
  function v(r = 1) {
    const C = M.matches ? 0 : Math.round(A * 0.134 * r);
    l.setViewOffset(A, L, -C, 0, A, L);
  }
  function m() {
    l.position.setFromSpherical(T).add(ce), G.copy(ce), l.lookAt(G);
  }
  function w(r = !1) {
    P.set(M.matches ? 78 : 81, Math.PI / 2 - 0.056, T.theta + Me(T.theta, M.matches ? 0.31 : 0.39)), H = !r, r && (T.copy(P), m()), A && v(), n = !1;
  }
  function b(r) {
    if (j = 0, !_ || !K || W || document.hidden || !A) return;
    const C = H || i || e;
    if (!C && r - t < (k ? 53 : 35)) {
      S() || u();
      return;
    }
    if (C && !S() && k && t && r - t < 29) {
      u();
      return;
    }
    const E = Math.min(0.22, (r - X) / 1e3);
    if (X = r, H && !i) {
      const y = Math.abs(P.theta - T.theta) < 7e-4 && Math.abs(P.phi - T.phi) < 7e-4 && Math.abs(P.radius - T.radius) < 0.036;
      S() || y ? (T.copy(P), H = !1) : (T.theta = B.damp(T.theta, P.theta, 10.5, E), T.phi = B.damp(T.phi, P.phi, 10.5, E), T.radius = B.damp(T.radius, P.radius, 10.5, E)), m();
    }
    if (e) {
      const y = Math.min(1, (r - e.start) / 1250);
      x = le(e.from, e.to, ie(y)), g(r, y >= 1), y >= 1 && (e = null);
    }
    if (i) {
      const y = Math.min(1, (r - i.start) / 1470), z = ie(y), te = i.theta + Me(i.theta, 0.11) * ie(Math.min(1, y * 1.45)), ue = B.lerp(i.radius, 2.45, z), Pe = B.lerp(i.elevation, 0.115, z);
      l.position.set(Math.sin(te) * ue, Pe, Math.cos(te) * ue).add(i.point), G.lerpVectors(ce, i.focus, ie(Math.min(1, y * 1.22))), l.lookAt(G), v(1 - z), y >= 1 && (i.resolve(), i = null);
    }
    ne.update(x, S() ? 0 : (r - I) / 1e3), c.render(a, l), t = r;
    for (const [y, z] of Object.entries(re)) {
      const te = n ? 0.11 : T.theta;
      ee.set(z.x + Math.sin(te) * 5.1, z.y, Math.cos(te) * z.z).project(l), V[y].x = (ee.x + 1) * 50, V[y].y = (1 - ee.y) * 50;
    }
    s.onMarkers(V), (!S() || i || e || H) && u();
  }
  function u() {
    !j && _ && K && !W && !document.hidden && (j = requestAnimationFrame(b));
  }
  function q() {
    if (!f.clientWidth || !f.clientHeight) return;
    A = f.clientWidth, L = f.clientHeight;
    const r = k ? 92e4 : 205e4;
    c.setPixelRatio(Math.min(devicePixelRatio, k ? 1.8 : 2, Math.sqrt(r / (A * L)))), c.setSize(A, L, !1), l.aspect = A / L, l.fov = M.matches ? 42 : 41, v(), l.updateProjectionMatrix(), t = 0, u();
  }
  function N() {
    i && (i.resolve(), i = null);
  }
  const se = new ResizeObserver(q), me = new IntersectionObserver((r) => {
    K = r[0].isIntersecting, K && u();
  });
  se.observe(f), me.observe(f);
  function pe(r) {
    r.preventDefault(), s.onFailure();
  }
  return d.addEventListener("webglcontextlost", pe), document.addEventListener("visibilitychange", u), d.setAttribute("aria-hidden", "true"), f.append(d), w(!0), g(performance.now(), !0), q(), {
    setMode(r) {
      Y[r] && (S() || !_ ? (x = le(Y[r], Y[r], 1), e = null, g(performance.now(), !0)) : e = { from: x, to: Y[r], start: performance.now() }, t = 0, u());
    },
    select(r) {
      D !== r && (D = r, ae.update(x, D), t = 0, u());
    },
    orbit(r, C) {
      n || (P.theta -= r * 6e-3, P.phi = B.clamp(P.phi - C * 45e-4, 0.88, 1.74), H = !0, t = 0, u());
    },
    zoom(r) {
      n || (P.radius = B.clamp(P.radius * Math.exp(r * 1e-3), M.matches ? 33 : 30, 120), H = !0, t = 0, u());
    },
    reset() {
      n || (w(), t = 0, u());
    },
    approach(r) {
      const C = re[r];
      if (!C || !_ || !K || S()) return Promise.resolve();
      N(), n = !0;
      const E = l.position.clone().sub(C);
      return new Promise((y) => {
        i = {
          start: performance.now(),
          point: C,
          theta: Math.atan2(E.x, E.z),
          radius: Math.hypot(E.x, E.z),
          elevation: E.y,
          focus: C.clone().add(new J(-0.15, -0.04, -2.8)),
          resolve: y
        }, u();
      });
    },
    show(r) {
      _ = r, N(), r ? (n = !1, m(), q()) : (cancelAnimationFrame(j), j = 0);
    },
    destroy() {
      var y;
      W = !0, N(), cancelAnimationFrame(j), se.disconnect(), me.disconnect(), document.removeEventListener("visibilitychange", u), d.removeEventListener("webglcontextlost", pe), (y = h.shadow.map) == null || y.dispose(), $.dispose();
      const r = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set(), E = /* @__PURE__ */ new Set();
      a.traverse((z) => {
        z.geometry && r.add(z.geometry), z.material && C.add(z.material);
      });
      for (const z of C)
        z.map && E.add(z.map), z.dispose();
      for (const z of r) z.dispose();
      for (const z of E) z.dispose();
      d.remove(), c.dispose(), c.forceContextLoss();
    }
  };
}
export {
  ct as createTowerViewer
};
