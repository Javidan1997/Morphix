import { Vector3 as ce, Color as U, Mesh as he, SphereGeometry as Te, ShaderMaterial as ye, BackSide as Re, PlaneGeometry as Pe, Group as se, BoxGeometry as Ce, IcosahedronGeometry as ke, CylinderGeometry as Ge, Object3D as Fe, InstancedMesh as Ae, CanvasTexture as _e, SRGBColorSpace as He, RepeatWrapping as We, MeshStandardMaterial as Ee, Shape as Be, ExtrudeGeometry as Ne, MathUtils as V, WebGLRenderer as qe, Scene as Ue, PerspectiveCamera as Ve, Fog as $e, ACESFilmicToneMapping as Ke, PCFShadowMap as Xe, HemisphereLight as Ye, DirectionalLight as Je, PointLight as Qe, PMREMGenerator as Ze, Spherical as be } from "three";
import { R as et } from "./maison-08-RoomEnvironment.js";
import { R as tt } from "./maison-08-RoundedBoxGeometry.js";
const ie = {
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
}, ot = ["zenith", "horizon", "cloud", "sun", "water", "ambient", "floor"], nt = ["direct", "fill", "practical", "stars"], xe = (y) => new ce(...y).normalize();
function ue(y, x, r) {
  const u = {};
  for (const v of ot) u[v] = new U(y[v]).lerp(new U(x[v]), r);
  for (const v of nt) u[v] = y[v] + (x[v] - y[v]) * r;
  const l = Array.isArray(y.direction) ? xe(y.direction) : y.direction, a = Array.isArray(x.direction) ? xe(x.direction) : x.direction;
  return u.direction = l.clone().lerp(a, r).normalize(), u;
}
const Me = `
  varying vec3 worldPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldPoint = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`, De = `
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
`, st = `
  varying vec3 worldPoint;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 cloudTint;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float stars;
  ${De}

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
`, at = `
  varying vec3 worldPoint;
  uniform vec3 waterTint;
  uniform vec3 horizon;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float practical;
  ${De}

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
function rt(y, x) {
  const r = {
    horizon: { value: new U() },
    sunTint: { value: new U() },
    sunDirection: { value: new ce() },
    elapsed: { value: 0 }
  }, u = new he(new Te(205, 24, 16), new ye({
    side: Re,
    depthWrite: !1,
    uniforms: { ...r, zenith: { value: new U() }, cloudTint: { value: new U() }, stars: { value: 0 } },
    defines: { CLOUD_DETAIL: x ? 1 : 0 },
    vertexShader: Me,
    fragmentShader: st
  })), l = new he(new Pe(430, 280), new ye({
    uniforms: { ...r, waterTint: { value: new U() }, practical: { value: 0 } },
    defines: { CLOUD_DETAIL: 0 },
    vertexShader: Me,
    fragmentShader: at
  }));
  return u.renderOrder = -10, l.rotation.x = -Math.PI / 2, l.position.set(0, -0.69, -14), y.add(u, l), {
    update(a, v) {
      r.elapsed.value = v, r.horizon.value.copy(a.horizon), r.sunTint.value.copy(a.sun), r.sunDirection.value.copy(a.direction), u.material.uniforms.zenith.value.copy(a.zenith), u.material.uniforms.cloudTint.value.copy(a.cloud), u.material.uniforms.stars.value = a.stars, l.material.uniforms.waterTint.value.copy(a.water), l.material.uniforms.practical.value = a.practical;
    }
  };
}
const ze = 19, ve = 2.05, we = 3.74, Le = { overview: 8, "loft-living": 14, "penthouse-salon": 19 }, de = Object.fromEntries(Object.entries(Le).map(([y, x]) => [
  y,
  new ce(0.32, we + (x - 1) * ve + 1.15, x > 15 ? 5.28 : 6.1)
]));
function Oe(y) {
  let x = y;
  return () => (x = Math.imul(1664525, x) + 1013904223 >>> 0, x / 4294967296);
}
function Se(y) {
  const x = document.createElement("canvas");
  x.width = x.height = 128;
  const r = x.getContext("2d"), u = Oe(y === "stone" ? 45 : 97);
  if (y === "stone") {
    const a = r.createImageData(128, 128);
    for (let v = 0; v < 128; v++)
      for (let I = 0; I < 128; I++) {
        const B = (v * 128 + I) * 4, h = 227 + Math.sin(v * 0.29 + Math.sin(I * 0.04) * 0.55) * 9 + u() * 18;
        a.data.set([h, h - 3, h - 8, 255], B);
      }
    r.putImageData(a, 0, 0);
  } else {
    const a = r.createLinearGradient(0, 0, 0, 128);
    a.addColorStop(0, "#d6e4e8"), a.addColorStop(0.45, "#a7bdca"), a.addColorStop(0.76, "#6b8497"), a.addColorStop(1, "#a0acb1"), r.fillStyle = a, r.fillRect(0, 0, 128, 128), r.fillStyle = "#e1edea44", r.fillRect(11, 0, 14, 128), r.fillStyle = "#50637c28";
    for (let v = 0; v < 128; v += 9) {
      const I = 10 + u() * 18;
      r.fillRect(v, 113 - I, 10, I);
    }
  }
  const l = new _e(x);
  return l.colorSpace = He, l.wrapS = l.wrapT = We, l.anisotropy = 4, l;
}
function it(y, x) {
  const r = y / 2, u = x / 2, l = new Be();
  l.moveTo(-r + 0.34, -u), l.lineTo(r - 0.91, -u), l.quadraticCurveTo(r, -u, r, -u + 0.91), l.lineTo(r, u - 0.49), l.quadraticCurveTo(r, u, r - 0.49, u), l.lineTo(-r + 0.34, u), l.quadraticCurveTo(-r, u, -r, u - 0.34), l.lineTo(-r, -u + 0.34), l.quadraticCurveTo(-r, -u, -r + 0.34, -u);
  const a = new Ne(l, { depth: 1, bevelEnabled: !1, curveSegments: 8 });
  return a.rotateX(-Math.PI / 2), a;
}
function ct(y) {
  const x = new se();
  y.add(x);
  const r = Oe(808), u = Se("stone"), l = Se("glass"), a = (o, s = {}) => new Ee({ color: o, roughness: 0.72, ...s }), v = a("#f0e5d6", { map: u, bumpMap: u, bumpScale: 0.023 }), I = a("#82796b", { map: u }), B = a("#c7bba6", { map: u }), h = a("#3a3c39", { roughness: 0.44, metalness: 0.54 }), A = a("#69564c", { roughness: 0.52, metalness: 0.52 }), R = a("#686a66", { roughness: 0.42, metalness: 0.63 }), N = a("#3b3d3f"), z = a("#425e74", { roughness: 0.23, metalness: 0.47, map: l }), Z = a("#799ea9", { roughness: 0.29, metalness: 0.3, transparent: !0, opacity: 0.31, depthWrite: !1 }), F = a("#54604b"), ee = a("#594d3b"), $ = a("#5b6b48"), oe = a("#506075"), ae = a("#a68d68", { roughness: 0.41, metalness: 0.32 }), re = a("#474d48"), T = a("#526276", { roughness: 0.46, metalness: 0.34 }), C = a("#a17e57", { roughness: 0.76 }), K = a("#c7b9a1"), te = a("#a79b83"), O = [
    a("#906a46", { emissive: "#ffad60", emissiveIntensity: 0.65, roughness: 0.42 }),
    a("#aa8965", { emissive: "#ffa156", emissiveIntensity: 0.65, roughness: 0.38 }),
    a("#937465", { emissive: "#ff9252", emissiveIntensity: 0.65, roughness: 0.43 })
  ], H = ["#ad8466", "#9d6a42", "#88563d"].map((o) => new U(o)), E = a("#a67a4a", { emissive: "#ffb96d", emissiveIntensity: 0.55 }), W = Object.fromEntries(Object.entries(Le).map(([o, s]) => [
    s,
    { id: o, material: a("#d3ae6c", { emissive: "#f6bc70", emissiveIntensity: 0.38 }) }
  ])), _ = new Ce(), j = new ke(1, 1), Q = new Ge(0.7, 1, 1, 6), k = it(14.1, 11.45), X = /* @__PURE__ */ new Map();
  function n(o, s, t, e, c, m, f, d = _, i = null, g = 0) {
    const M = o.id + ":" + d.id;
    X.has(M) || X.set(M, { surface: o, geometry: d, items: [] }), X.get(M).items.push({ x: s, y: t, z: e, width: c, height: m, depth: f, tint: i, turn: g });
  }
  function b(o, s, t) {
    n(ee, o, 0.47 * t, s, 0.13, t, 0.13, Q);
    for (let e = 0; e < 5; e++) {
      const c = e * 2.4, m = new U().setScalar(0.74 + r() * 0.48), f = 0.43 + r() * 0.35;
      n(
        $,
        o + Math.cos(c) * f,
        t * (0.84 + e * 0.09),
        s + Math.sin(c) * f,
        t * 0.36,
        t * 0.3,
        t * 0.34,
        j,
        m
      );
    }
  }
  n(N, 0, -0.4, 0, 35, 0.55, 35), n(B, 0, -0.05, 1.8, 32, 0.57, 30.4), n(v, 0, 0.19, 16.8, 31.2, 0.19, 0.67), n(B, 0, 0.23, 0, 22.6, 0.55, 17.5), n(N, 0, 1.64, 0.25, 18.1, 3.02, 14.2), n(B, 0, 3.41, 0, 20, 0.36, 15.8), n(v, 0, 3.62, 0, 20.4, 0.19, 16.1), n(I, 0, 3.22, 0, 20.25, 0.073, 15.95);
  for (let o = 0; o < 16; o++) {
    const s = -8.46 + o * 1.13;
    n(O[o % 3], s, 1.82, 7.42, 1.08, 2.64, 0.075), n(h, s - 0.56, 1.85, 7.5, 0.046, 2.77, 0.13), n(h, s, 1.04, 7.49, 1.11, 0.055, 0.1), o % 3 === 0 && n(B, s, 1.8, 7.8, 0.29, 3.13, 0.34);
  }
  for (const o of [-1, 1])
    for (let s = 0; s < 11; s++) {
      const t = -5.75 + s * 1.19;
      n(s % 3 === 1 ? z : O[s % 3], o * 9.15, 1.84, t, 0.074, 2.64, 1.15), n(h, o * 9.23, 1.84, t + 0.57, 0.13, 2.68, 0.045);
    }
  for (let o = 0; o < 19; o++) {
    const s = -14.1 + o * 1.56;
    n(I, s, 0.276, 13.3, 1.46, 0.045, 5.3, _, new U().setScalar(0.85 + r() * 0.24)), o % 3 === 0 && (n(E, s, 0.7, 15.42, 0.1, 0.17, 0.1), n(R, s, 0.44, 15.42, 0.1, 0.45, 0.1), Math.abs(s) > 3.5 && (n(F, s, 0.31, 10.52, 1.72, 0.12, 2.1), b(s, 10.45, 1.75 + r() * 1.15)));
  }
  for (const o of [-13.2, 13.2, -11.5, 11.5]) b(o, 5.7, 2.8 + r() * 0.8);
  n(v, 0, 3.05, 8.62, 6.7, 0.2, 2.15), n(I, 0, 2.91, 8.62, 6.58, 0.09, 2.02);
  for (const o of [-1, 1]) {
    n(A, o * 2.97, 1.63, 9.43, 0.15, 2.9, 0.15), n(B, o * 4.3, 0.48, 8.83, 1.48, 0.46, 0.91);
    for (let s = 0; s < 4; s++) n($, o * 4.3 - 0.45 + s * 0.3, 0.87, 8.83, 0.36, 0.43, 0.36, j);
  }
  for (let o = 0; o < 3; o++) n(v, 0, 0.33 + o * 0.08, 10.32 - o * 0.35, 5.55, 0.14, 0.46);
  for (const o of [-2.1, 0, 2.1]) n(E, o, 2.87, 8.84, 0.13, 0.038, 0.13);
  for (let o = 0; o < ze; o++) {
    const s = we + o * ve, t = W[o + 1], e = o >= 15 ? 1 - (o - 14) * 0.035 : 1, c = -1 + 0.1 * Math.sin(o * 0.6);
    n(v, c * 0.16, s, 0, e, 0.185, e, k), n(I, c * 0.16, s - 0.071, 0, e * 0.992, 0.077, e * 0.992, k), n(I, 0, s + 0.243, 0, 12.72 * e, 0.065, 9.6 * e);
    const m = 11.5 * e, f = 8.58 * e;
    n(N, 0, s + 1.14, 0, m - 0.34, 1.68, f - 0.34);
    for (let d = 0; d < 10; d++) {
      const i = -m / 2 + (d + 0.5) * m / 10, g = r(), M = t && d >= 2 && d <= 7, D = M || g < 0.32 ? O[(d + o) % 3] : z, J = new U().setScalar(0.78 + r() * 0.4);
      n(D, i, s + 1.13, f / 2, 0.96 * m / 10, 1.6, 0.064, _, J);
      const fe = M || g > 0.79 ? O[(d + o + 1) % 3] : z;
      n(fe, i, s + 1.13, -f / 2, 0.96 * m / 10, 1.6, 0.064, _, J), n(h, i - m / 20, s + 1.13, f / 2 + 0.048, 0.038, 1.67, 0.082), n(h, i - m / 20, s + 1.13, -f / 2 - 0.048, 0.038, 1.67, 0.082), (d === 0 || d === 9) && n(A, i, s + 1.11, f / 2 + 0.16, 0.115, 1.71, 0.25);
    }
    for (const d of [-1, 1]) {
      for (let i = 0; i < 7; i++) {
        const g = -f / 2 + (i + 0.5) * f / 7, M = r() < 0.22 ? O[(o + i) % 3] : z;
        n(M, d * m / 2, s + 1.13, g, 0.067, 1.6, f / 7 * 0.96), n(h, d * (m / 2 + 0.043), s + 1.13, g - f / 14, 0.087, 1.68, 0.038);
      }
      n(Z, d * 6.93 * e, s + 0.59, 0, 0.052, 0.73, 9.96 * e), n(R, d * 6.95 * e, s + 0.979, 0, 0.075, 0.049, 9.97 * e);
    }
    for (const d of [-1, 1]) {
      const i = d * 5.64 * e;
      n(Z, -0.18, s + 0.59, i, 12.9 * e, 0.72, 0.047), n(R, -0.18, s + 0.984, i, 12.96 * e, 0.046, 0.069);
      for (let g = 0; g < 8; g++) n(R, (-6.15 + g * 1.73) * e, s + 0.61, i, 0.031, 0.78, 0.036);
      for (const g of [-4.2, 0, 4.2]) n(E, g * e, s + 1.93, d * 4.82 * e, 0.17, 0.024, 0.12);
      if (t) {
        const g = t.material, M = d * 5.77 * e;
        n(g, 0.31, s + 0.17, M, 9.65 * e, 0.04, 0.048), n(g, 0.31, s + 2.08, M, 9.65 * e, 0.034, 0.049);
        for (const D of [-4.5, 5.12]) n(g, D * e, s + 1.12, M, 0.041, 1.94, 0.048);
      }
    }
    if (o % 3 === 2)
      for (const d of [-5.5, 5]) {
        n(A, d * e, s + 0.32, 5.02 * e, 1.2, 0.34, 0.57);
        for (let i = 0; i < 4; i++) n($, d * e - 0.42 + i * 0.27, s + 0.65, 5.02 * e, 0.25, 0.34 + 0.14 * r(), 0.26, j);
      }
    if (o % 3 === 1 || t)
      for (const d of [-1, 1]) {
        const i = (d === -1 ? -4.7 : 4.5) * e, g = (d === -1 ? 4.91 : -4.86) * e;
        n(C, i, s + 0.31, g, 0.77, 0.18, 0.64), n(K, i, s + 0.43, g, 0.71, 0.12, 0.56), n(K, i, s + 0.58, g - d * 0.23, 0.71, 0.34, 0.13), n(R, i - 0.46, s + 0.32, g + 0.21, 0.035, 0.3, 0.035), n(R, i + 0.46, s + 0.32, g + 0.21, 0.035, 0.3, 0.035), n(te, i + 1.02 * e, s + 0.36, g, 0.42, 0.35, 0.42, Q), n($, i + 1.02 * e, s + 0.66, g, 0.57, 0.48, 0.57, j);
      }
  }
  const w = we + (ze - 1) * ve;
  for (const o of [-3.55, 0.85])
    n(A, o, 22.2, 4.407, 0.23, 36.4, 0.24), n(ae, o - 0.106, 22.2, 4.542, 0.033, 36.4, 0.041);
  const P = w + 2.2;
  n(v, 0, P, 0, 0.83, 0.205, 0.83, k), n(N, 0.17, P + 0.94, -0.14, 9.3, 1.72, 6.15);
  for (let o = 0; o < 8; o++) {
    const s = -3.93 + o * 1.14;
    n(o % 3 ? z : O[1], s, P + 1.02, 3.03, 1.08, 1.51, 0.067), n(h, s - 0.55, P + 1.02, 3.08, 0.048, 1.67, 0.085);
  }
  n(v, 0.16, P + 1.95, 0, 0.79, 0.22, 0.77, k), n(E, 0, P + 1.85, 3.68, 9.94, 0.045, 0.038), n(F, 0, P + 0.27, 4, 7.8, 0.11, 0.52);
  for (let o = 0; o < 15; o++) n($, -3.65 + o * 0.51, P + 0.48, 4.01, 0.41, 0.3 + r() * 0.18, 0.29, j);
  n(re, 0, -0.4, -97, 290, 0.46, 119);
  for (let o = 0; o < 19; o++) b(-57 + o * 6, -34, 1.65 + r() * 0.9);
  for (const [o, s, t, e, c] of [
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
    n(oe, o, c / 2 - 0.14, s, t, c, e, _, new U().setScalar(0.73 + r() * 0.38)), n(T, o, c - 0.35, s, t * 0.95, 0.35, e * 0.95), n(oe, o, c - 0.24, s - 1.2, t * 0.44, 0.96, e * 0.34), n(N, o, c + 0.18, s - 1.2, t * 0.49, 0.12, e * 0.39);
    for (let m = 1.8; m < c - 0.6; m += 1.75)
      for (let f = 0; f < 5; f++) {
        const d = o - t * 0.43 + f * t * 0.215;
        n(r() < 0.21 ? O[2] : T, d, m, s + e * 0.501, t * 0.143, 0.52, 0.062), f % 2 === 0 && n(T, o + t * 0.502, m, s - e * 0.4 + f * e * 0.2, 0.062, 0.52, e * 0.143);
      }
  }
  const Y = new Fe();
  for (const { surface: o, geometry: s, items: t } of X.values()) {
    const e = new Ae(s, o, t.length);
    t.forEach(({ x: c, y: m, z: f, width: d, height: i, depth: g, tint: M, turn: D }, J) => {
      Y.position.set(c, m, f), Y.rotation.set(0, D, 0), Y.scale.set(d, i, g), Y.updateMatrix(), e.setMatrixAt(J, Y.matrix), M && e.setColorAt(J, M);
    }), e.computeBoundingSphere(), e.castShadow = o !== oe && o !== T && o !== re && !o.transparent, e.receiveShadow = !o.transparent, x.add(e);
  }
  return {
    update(o, s) {
      for (const [t, e] of O.entries())
        e.emissiveIntensity = o.practical * (1 - 0.19 * t), e.color.copy(z.color).lerp(H[t], Math.min(0.86, o.practical * 0.46));
      E.emissiveIntensity = o.practical * 0.86;
      for (const { id: t, material: e } of Object.values(W))
        e.emissiveIntensity = (t === s ? 0.46 : 0.11) + o.practical * 0.19;
      z.color.set("#6f8ba0").lerp(o.horizon, 0.25);
    }
  };
}
function lt(y, x = !1) {
  const r = new se();
  r.name = "MAISON waterfront · public realm", y.add(r);
  const u = new Ce(), l = new tt(1, 1, 1, 1, 0.14), a = new Ge(0.5, 0.5, 1, 10), v = new Te(0.5, 8, 6), I = new ke(0.5, 0), B = new Pe(1, 1), h = (t, e = {}) => new Ee({ color: t, roughness: 0.75, ...e }), A = h("#a89a84"), R = h("#c7b79d"), N = h("#4b5151", { roughness: 0.96 }), z = h("#b5a493"), Z = h("#e0d7c6"), F = h("#4c4944", { metalness: 0.55, roughness: 0.42 }), ee = h("#806247"), $ = h("#535745"), oe = h("#617452"), ae = h("#52633d"), re = h("#756347"), T = h("#efcd96", { emissive: "#ffba68", emissiveIntensity: 0.5 }), C = h("#e7f3ed", { emissive: "#f1ead5", emissiveIntensity: 0.35 }), K = h("#8b3727", { emissive: "#ff462f", emissiveIntensity: 0.24 }), te = h("#202323"), O = h("#3b5367", { roughness: 0.18, metalness: 0.6 }), H = h("#9b9c96", { metalness: 0.86, roughness: 0.29 }), E = h("#d9d5c9", { roughness: 0.33 }), W = [h("#b68b71"), h("#84533d"), h("#d5ad86")], _ = ["#8b8778", "#536466", "#9d5743", "#595251", "#c9b49b", "#5c6f84"].map((t) => h(t)), j = [h("#2c3537"), h("#675f52"), h("#918a77")], Q = ["#b6b8b2", "#465a62", "#ddd3c4", "#784e42", "#343e43"].map((t) => h(t, { metalness: 0.54, roughness: 0.33 })), k = [], X = [], n = [];
  function b(t, e, c, m, f = u, d = 0) {
    const i = new he(f, e);
    return i.position.set(...c), i.scale.set(...m), i.rotation.y = d, i.receiveShadow = !0, t.add(i), i;
  }
  const w = (t, e, c, m, f) => b(r, t, e, c, m, f);
  w(A, [0, -0.28, 20.4], [104, 0.52, 13.6]), w(R, [0, 0.035, 25.4], [104, 0.13, 3.8]), w(A, [0, -0.055, 27.3], [104, 0.48, 0.32]), w(N, [0, 0.02, 20.05], [104, 0.14, 6.7]), w(z, [0, 0.11, 15.65], [104, 0.15, 1.45]), w(R, [0, 0.13, 23.5], [104, 0.2, 0.22]), w(R, [0, 0.13, 16.65], [104, 0.2, 0.22]);
  for (let t = -49; t <= 49; t += 5.6)
    w(Z, [t, 0.101, 20.05], [2.45, 0.018, 0.055]);
  for (const t of [-16, 16])
    for (let e = 0; e < 9; e++) w(Z, [t - 1.2 + e * 0.3, 0.101, 20.05], [0.16, 0.015, 5.65]);
  w(F, [0, 1, 27.02], [104, 0.075, 0.075]), w(F, [0, 0.52, 27.02], [104, 0.046, 0.046]);
  for (let t = -50; t <= 50; t += 4.25) w(F, [t, 0.54, 27.02], [0.065, 1, 0.065]);
  for (let t = -44; t <= 44; t += 11) {
    w(F, [t, 1.62, 23.75], [0.1, 3.08, 0.1], a), w(F, [t, 3.19, 23.52], [0.08, 0.07, 0.55]), w(T, [t, 3.12, 23.28], [0.42, 0.13, 0.27], l), w(ee, [t + 2.1, 0.62, 26.05], [1.85, 0.12, 0.38], l), w(ee, [t + 2.1, 0.92, 26.24], [1.85, 0.4, 0.13], l);
    for (const e of [-1, 1]) w(F, [t + 2.1 + e * 0.69, 0.31, 26.05], [0.065, 0.53, 0.28]);
  }
  for (const [t, e, c] of [[-39, 13.2, 4.1], [-28, 13.5, 4.6], [-20, 10.8, 4], [20, 10.8, 4.1], [28, 13.5, 4.7], [39, 13.2, 4.3]]) {
    w($, [t, 0.2, e], [1.9, 0.28, 1.9], l), w(re, [t, c * 0.5 + 0.18, e], [0.23, c, 0.23], a);
    for (let m = 0; m < 7; m++) {
      const f = m * Math.PI * 2 / 7, d = w(oe, [t + Math.sin(f) * 0.65, c + 0.16, e + Math.cos(f) * 0.65], [0.48, 0.19, 1.72], I, f);
      d.rotation.x = -0.38;
    }
    w(ae, [t, c + 0.3, e], [0.74, 0.43, 0.74], I);
  }
  const P = /* @__PURE__ */ new Map();
  for (const t of [...r.children]) {
    const e = `${t.geometry.id}:${t.material.id}`;
    P.has(e) || P.set(e, []), t.updateMatrix(), P.get(e).push(t), r.remove(t);
  }
  for (const t of P.values()) {
    const e = new Ae(t[0].geometry, t[0].material, t.length);
    t.forEach((c, m) => e.setMatrixAt(m, c.matrix)), e.receiveShadow = !0, e.computeBoundingSphere(), r.add(e);
  }
  function Y(t, e) {
    const c = new se();
    r.add(c), c.name = "Animated coastal traffic";
    const m = Q[t % Q.length];
    b(c, m, [0, 0.56, 0], [1.7, 0.66, 3.48], l), b(c, O, [0, 0.96, -0.14], [1.38, 0.51, 1.78], l), b(c, m, [0, 1.19, -0.18], [1.27, 0.13, 1.12], l), b(c, m, [0, 0.85, 0.87], [1.51, 0.19, 1.38], l);
    for (const f of [-1, 1]) {
      for (const d of [-1.05, 1.05]) {
        const i = b(c, te, [f * 0.79, 0.31, d], [0.65, 0.18, 0.65], a);
        i.rotation.z = Math.PI / 2;
        const g = b(c, H, [f * 0.88, 0.31, d], [0.35, 0.05, 0.35], a);
        g.rotation.z = Math.PI / 2;
      }
      b(c, C, [f * 0.6, 0.56, 1.726], [0.46, 0.13, 0.056], l), b(c, K, [f * 0.61, 0.57, -1.73], [0.43, 0.13, 0.06], l);
    }
    b(c, F, [0, 0.39, 1.744], [0.73, 0.16, 0.05], l), c.rotation.y = e > 0 ? Math.PI / 2 : -Math.PI / 2, k.push({ group: c, lane: e, phase: t * 17.7 + (e > 0 ? 5.5 : 0), speed: 2.8 + t % 3 * 0.33 });
  }
  for (let t = 0; t < (x ? 4 : 7); t++) Y(t, t % 2 ? -1 : 1);
  function o(t) {
    const e = new se();
    r.add(e), e.name = "Animated promenade pedestrian";
    const c = _[t % _.length], m = j[t % j.length], f = 1.48 + t % 4 * 0.07;
    b(e, c, [0, 0.64 * f, 0], [0.38, 0.49, 0.24], l), b(e, W[t % W.length], [0, 0.92 * f, 0], [0.23, 0.25, 0.23], v), b(e, m, [0, f * 0.43, 0], [0.3, 0.19, 0.21], l);
    const d = [];
    for (const g of [-1, 1]) {
      const M = new se();
      M.position.set(g * 0.1, f * 0.44, 0), e.add(M), b(M, m, [0, -0.31, 0], [0.13, 0.59, 0.14], l), b(M, te, [0, -0.61, 0.06], [0.14, 0.12, 0.29], l);
      const D = new se();
      D.position.set(g * 0.22, f * 0.75, 0), e.add(D), b(D, c, [0, -0.22, 0], [0.12, 0.42, 0.13], l), b(D, W[t % W.length], [0, -0.45, 0], [0.1, 0.12, 0.1], v), d.push({ leg: M, arm: D, sign: g });
    }
    const i = t % 2 ? 1 : -1;
    e.rotation.y = i * Math.PI / 2, X.push({ group: e, limbs: d, direction: i, phase: t * 8.7, speed: 0.62 + t % 3 * 0.14, z: t % 3 === 0 ? 15 : 24.5 + t % 2 * 0.61 });
  }
  for (let t = 0; t < (x ? 5 : 11); t++) o(t);
  function s(t) {
    const e = new se();
    r.add(e), e.name = "Slow moving motor yacht", b(e, E, [0, 0.33, 0], [2.45, 0.7, 6.3], l), b(e, ee, [0, 0.75, 0.12], [1.95, 0.095, 5.1], l), b(e, E, [0, 1.04, -0.55], [1.76, 0.57, 2.16], l), b(e, O, [0, 1.41, -0.32], [1.58, 0.45, 1.64], l), b(e, E, [0, 1.68, -0.36], [1.72, 0.12, 1.72], l), b(e, F, [0, 2.12, -0.44], [0.045, 0.81, 0.045], a), b(e, T, [0, 2.55, -0.44], [0.14, 0.13, 0.14], v);
    const c = h("#c9d4d6", { transparent: !0, opacity: 0.16, depthWrite: !1 });
    for (const m of [-1, 1])
      b(e, c, [m * 0.77, -0.13, -5.7], [0.28, 5.2, 1], B).rotation.set(-Math.PI / 2, 0, m * 0.18);
    e.rotation.y = t % 2 ? -Math.PI / 2 : Math.PI / 2, n.push({ group: e, direction: t % 2 ? -1 : 1, phase: 101 + t * 5, z: 33 + t * 13 });
  }
  for (let t = 0; t < (x ? 1 : 2); t++) s(t);
  return {
    update(t, e) {
      T.emissiveIntensity = Math.max(0.1, t.practical * 1.24), C.emissiveIntensity = 0.13 + t.practical * 1.3, K.emissiveIntensity = 0.18 + t.practical * 0.85;
      for (const { group: c, lane: m, phase: f, speed: d } of k)
        c.position.set(m * (V.euclideanModulo(e * d + f, 104) - 52), 0.1, 20.05 - m * 1.62);
      for (const { group: c, limbs: m, direction: f, phase: d, speed: i, z: g } of X) {
        c.position.set(f * (V.euclideanModulo(e * i + d, 103) - 51.5), 0.19 + Math.abs(Math.sin(e * 5.5 + d)) * 0.026, g);
        for (const { leg: M, arm: D, sign: J } of m)
          M.rotation.x = Math.sin(e * 5.5 + d) * 0.3 * J, D.rotation.x = -M.rotation.x * 0.75;
      }
      for (const { group: c, direction: m, phase: f, z: d } of n)
        c.position.set(m * (V.euclideanModulo(e * 0.88 + f, 157) - 78.5), -0.52 + Math.sin(e * 0.95 + f) * 0.045, d), c.rotation.z = Math.sin(e * 0.72 + f) * 0.024;
    }
  };
}
const me = (y) => y * y * (3 - 2 * y), pe = new ce(0, 20.8, 0), Ie = (y, x) => V.euclideanModulo(x - y + Math.PI, 2 * Math.PI) - Math.PI;
function pt(y, x, r) {
  const u = new qe({ alpha: !1, antialias: !0, powerPreference: "high-performance" }), l = u.domElement, a = new Ue(), v = new Ve(42, 1, 0.12, 360);
  a.fog = new $e(4743296, 75, 225);
  const I = matchMedia("(max-width: 760px)"), B = matchMedia("(pointer: coarse)").matches, h = r.reduced, A = B || I.matches || (navigator.hardwareConcurrency ?? 8) < 6;
  u.toneMapping = Ke, u.toneMappingExposure = 1.1;
  const R = !I.matches && !B;
  u.shadowMap.enabled = R, u.shadowMap.type = Xe, u.shadowMap.autoUpdate = !1;
  const N = new Ye(13098495, 6639932, 1.25), z = new Je(16769201, 2.4);
  z.castShadow = R, z.shadow.mapSize.set(A ? 768 : 1536, A ? 768 : 1536), z.shadow.camera.left = -35, z.shadow.camera.right = 35, z.shadow.camera.top = 32, z.shadow.camera.bottom = -32, z.shadow.camera.far = 155, z.shadow.bias = -3e-4, z.shadow.normalBias = 0.08, z.target.position.set(0, 20, 0);
  const Z = [[-5, 2.15, 8.4], [4.6, 2.4, 8.8], ...Object.values(de).map((p) => [
    p.x,
    p.y - 0.66,
    p.z - 0.35
  ])].map(([p, G, L]) => {
    const q = new Qe(16756072, 0, 11, 2);
    return q.position.set(p, G, L), q;
  });
  a.add(N, z, z.target, ...Z);
  const F = new et(), ee = new Ze(u), $ = ee.fromScene(F, 0.022, 0.1, 60, { size: A ? 32 : 64 });
  a.environment = $.texture, a.environmentIntensity = 0.42, F.dispose(), ee.dispose();
  const oe = rt(a, !A), ae = ct(a), re = lt(a, A), T = new be(), C = new be(), K = pe.clone(), te = new ce(), O = Object.fromEntries(Object.keys(de).map((p) => [p, { x: 0, y: 0 }]));
  let H = 0, E = 0, W = !0, _ = !0, j = 0, Q = !1, k = 0, X = 0, n = !1, b = r.selected, w = ue(ie[x], ie[x], 1), P, Y = 0, o, s = !1;
  const t = performance.now();
  function e(p = performance.now(), G = !1) {
    N.color.copy(w.ambient), N.groundColor.copy(w.floor), N.intensity = w.fill, z.color.copy(w.sun), z.intensity = w.direct, z.position.copy(w.direction).multiplyScalar(71).add(z.target.position), a.environmentIntensity = 0.24 + w.fill * 0.19, a.fog.color.copy(w.horizon).multiplyScalar(0.68), R && (G || p - Y > 115) && (u.shadowMap.needsUpdate = !0, Y = p), Z.forEach((L, q) => {
      L.intensity = w.practical * (q > 1 ? 6.1 : 30);
    }), ae.update(w, b);
  }
  function c(p = 1) {
    const G = I.matches ? 0 : Math.round(H * 0.134 * p);
    v.setViewOffset(H, E, -G, 0, H, E);
  }
  function m() {
    v.position.setFromSpherical(T).add(pe), K.copy(pe), v.lookAt(K);
  }
  function f(p = !1) {
    C.set(I.matches ? 83 : 91, Math.PI / 2 - 0.135, T.theta + Ie(T.theta, I.matches ? 0.31 : 0.39)), n = !p, p && (T.copy(C), m()), H && c(), s = !1;
  }
  function d(p) {
    if (j = 0, !W || !_ || Q || document.hidden || !H) return;
    const G = n || o || P;
    if (!G && p - k < (A ? 53 : 35)) {
      h() || i();
      return;
    }
    if (G && !h() && A && k && p - k < 29) {
      i();
      return;
    }
    const L = Math.min(0.22, (p - X) / 1e3);
    if (X = p, n && !o) {
      const S = Math.abs(C.theta - T.theta) < 7e-4 && Math.abs(C.phi - T.phi) < 7e-4 && Math.abs(C.radius - T.radius) < 0.036;
      h() || S ? (T.copy(C), n = !1) : (T.theta = V.damp(T.theta, C.theta, 10.5, L), T.phi = V.damp(T.phi, C.phi, 10.5, L), T.radius = V.damp(T.radius, C.radius, 10.5, L)), m();
    }
    if (P) {
      const S = Math.min(1, (p - P.start) / 1250);
      w = ue(P.from, P.to, me(S)), e(p, S >= 1), S >= 1 && (P = null);
    }
    if (o) {
      const S = Math.min(1, (p - o.start) / 1470), ne = me(S), le = o.theta + Ie(o.theta, 0.11) * me(Math.min(1, S * 1.45)), ge = V.lerp(o.radius, 2.45, ne), je = V.lerp(o.elevation, 0.115, ne);
      v.position.set(Math.sin(le) * ge, je, Math.cos(le) * ge).add(o.point), K.lerpVectors(pe, o.focus, me(Math.min(1, S * 1.22))), v.lookAt(K), c(1 - ne), S >= 1 && (o.resolve(), o = null);
    }
    const q = h() ? 0 : (p - t) / 1e3;
    oe.update(w, q), re.update(w, q), u.render(a, v), k = p;
    for (const [S, ne] of Object.entries(de)) {
      const le = s ? 0.11 : T.theta;
      te.set(ne.x + Math.sin(le) * 5.1, ne.y, Math.cos(le) * ne.z).project(v), O[S].x = (te.x + 1) * 50, O[S].y = (1 - te.y) * 50;
    }
    r.onMarkers(O), (!h() || o || P || n) && i();
  }
  function i() {
    !j && W && _ && !Q && !document.hidden && (j = requestAnimationFrame(d));
  }
  function g() {
    if (!y.clientWidth || !y.clientHeight) return;
    H = y.clientWidth, E = y.clientHeight;
    const p = A ? 92e4 : 205e4;
    u.setPixelRatio(Math.min(devicePixelRatio, A ? 1.8 : 2, Math.sqrt(p / (H * E)))), u.setSize(H, E, !1), v.aspect = H / E, v.fov = I.matches ? 42 : 41, c(), v.updateProjectionMatrix(), k = 0, i();
  }
  function M() {
    o && (o.resolve(), o = null);
  }
  const D = new ResizeObserver(g), J = new IntersectionObserver((p) => {
    _ = p[0].isIntersecting, _ && i();
  });
  D.observe(y), J.observe(y);
  function fe(p) {
    p.preventDefault(), r.onFailure();
  }
  return l.addEventListener("webglcontextlost", fe), document.addEventListener("visibilitychange", i), l.setAttribute("aria-hidden", "true"), y.append(l), f(!0), e(performance.now(), !0), g(), {
    setMode(p) {
      ie[p] && (h() || !W ? (w = ue(ie[p], ie[p], 1), P = null, e(performance.now(), !0)) : P = { from: w, to: ie[p], start: performance.now() }, k = 0, i());
    },
    select(p) {
      b !== p && (b = p, ae.update(w, b), k = 0, i());
    },
    orbit(p, G) {
      s || (C.theta -= p * 6e-3, C.phi = V.clamp(C.phi - G * 45e-4, 0.88, 1.74), n = !0, k = 0, i());
    },
    zoom(p) {
      s || (C.radius = V.clamp(C.radius * Math.exp(p * 1e-3), I.matches ? 33 : 30, 120), n = !0, k = 0, i());
    },
    reset() {
      s || (f(), k = 0, i());
    },
    approach(p) {
      const G = de[p];
      if (!G || !W || !_ || h()) return Promise.resolve();
      M(), s = !0;
      const L = v.position.clone().sub(G);
      return new Promise((q) => {
        o = {
          start: performance.now(),
          point: G,
          theta: Math.atan2(L.x, L.z),
          radius: Math.hypot(L.x, L.z),
          elevation: L.y,
          focus: G.clone().add(new ce(-0.15, -0.04, -2.8)),
          resolve: q
        }, i();
      });
    },
    show(p) {
      W = p, M(), p ? (s = !1, m(), g()) : (cancelAnimationFrame(j), j = 0);
    },
    destroy() {
      var q;
      Q = !0, M(), cancelAnimationFrame(j), D.disconnect(), J.disconnect(), document.removeEventListener("visibilitychange", i), l.removeEventListener("webglcontextlost", fe), (q = z.shadow.map) == null || q.dispose(), $.dispose();
      const p = /* @__PURE__ */ new Set(), G = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Set();
      a.traverse((S) => {
        S.geometry && p.add(S.geometry), S.material && G.add(S.material);
      });
      for (const S of G)
        S.map && L.add(S.map), S.dispose();
      for (const S of p) S.dispose();
      for (const S of L) S.dispose();
      l.remove(), u.dispose(), u.forceContextLoss();
    }
  };
}
export {
  pt as createTowerViewer
};
