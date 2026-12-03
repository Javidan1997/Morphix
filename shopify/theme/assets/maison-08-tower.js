import { Vector3 as ne, Color as re, Mesh as be, SphereGeometry as Pe, ShaderMaterial as Ce, BackSide as Ze, PlaneGeometry as _e, Group as ae, BoxGeometry as Te, IcosahedronGeometry as He, CylinderGeometry as ke, Object3D as Be, InstancedMesh as Me, CanvasTexture as Ke, SRGBColorSpace as Ye, RepeatWrapping as Xe, MeshStandardMaterial as Ae, Shape as Je, ExtrudeGeometry as Qe, TorusGeometry as Ge, CatmullRomCurve3 as ze, TubeGeometry as Ee, MathUtils as Q, WebGLRenderer as et, Scene as tt, PerspectiveCamera as ot, Fog as nt, ACESFilmicToneMapping as st, PCFShadowMap as at, HemisphereLight as rt, DirectionalLight as it, PointLight as ct, PMREMGenerator as lt, Spherical as je } from "three";
import { R as ft } from "./maison-08-RoomEnvironment.js";
import { R as Ve } from "./maison-08-RoundedBoxGeometry.js";
const we = {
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
}, dt = ["zenith", "horizon", "cloud", "sun", "water", "ambient", "floor"], mt = ["direct", "fill", "practical", "stars"], Oe = (z) => new ne(...z).normalize();
function xe(z, M, f) {
  const g = {};
  for (const d of dt) g[d] = new re(z[d]).lerp(new re(M[d]), f);
  for (const d of mt) g[d] = z[d] + (M[d] - z[d]) * f;
  const i = Array.isArray(z.direction) ? Oe(z.direction) : z.direction, l = Array.isArray(M.direction) ? Oe(M.direction) : M.direction;
  return g.direction = i.clone().lerp(l, f).normalize(), g;
}
const De = `
  varying vec3 worldPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldPoint = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`, We = `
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
`, ut = `
  varying vec3 worldPoint;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 cloudTint;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float stars;
  ${We}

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
`, pt = `
  varying vec3 worldPoint;
  uniform vec3 waterTint;
  uniform vec3 horizon;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float practical;
  ${We}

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
function ht(z, M) {
  const f = {
    horizon: { value: new re() },
    sunTint: { value: new re() },
    sunDirection: { value: new ne() },
    elapsed: { value: 0 }
  }, g = new be(new Pe(205, 24, 16), new Ce({
    side: Ze,
    depthWrite: !1,
    uniforms: { ...f, zenith: { value: new re() }, cloudTint: { value: new re() }, stars: { value: 0 } },
    defines: { CLOUD_DETAIL: M ? 1 : 0 },
    vertexShader: De,
    fragmentShader: ut
  })), i = new be(new _e(430, 280), new Ce({
    uniforms: { ...f, waterTint: { value: new re() }, practical: { value: 0 } },
    defines: { CLOUD_DETAIL: 0 },
    vertexShader: De,
    fragmentShader: pt
  }));
  return g.renderOrder = -10, i.rotation.x = -Math.PI / 2, i.position.set(0, -0.69, -14), z.add(g, i), {
    update(l, d) {
      f.elapsed.value = d, f.horizon.value.copy(l.horizon), f.sunTint.value.copy(l.sun), f.sunDirection.value.copy(l.direction), g.material.uniforms.zenith.value.copy(l.zenith), g.material.uniforms.cloudTint.value.copy(l.cloud), g.material.uniforms.stars.value = l.stars, i.material.uniforms.waterTint.value.copy(l.water), i.material.uniforms.practical.value = l.practical;
    }
  };
}
const Le = 19, Se = 2.05, Ie = 3.74, Ue = { overview: 8, "loft-living": 14, "penthouse-salon": 19 }, ge = Object.fromEntries(Object.entries(Ue).map(([z, M]) => [
  z,
  new ne(0.32, Ie + (M - 1) * Se + 1.15, M > 15 ? 5.28 : 6.1)
]));
function qe(z) {
  let M = z;
  return () => (M = Math.imul(1664525, M) + 1013904223 >>> 0, M / 4294967296);
}
function Fe(z) {
  const M = document.createElement("canvas");
  M.width = M.height = 128;
  const f = M.getContext("2d"), g = qe(z === "stone" ? 45 : 97);
  if (z === "stone") {
    const l = f.createImageData(128, 128);
    for (let d = 0; d < 128; d++)
      for (let I = 0; I < 128; I++) {
        const W = (d * 128 + I) * 4, m = 227 + Math.sin(d * 0.29 + Math.sin(I * 0.04) * 0.55) * 9 + g() * 18;
        l.data.set([m, m - 3, m - 8, 255], W);
      }
    f.putImageData(l, 0, 0);
  } else {
    const l = f.createLinearGradient(0, 0, 0, 128);
    l.addColorStop(0, "#d6e4e8"), l.addColorStop(0.45, "#a7bdca"), l.addColorStop(0.76, "#6b8497"), l.addColorStop(1, "#a0acb1"), f.fillStyle = l, f.fillRect(0, 0, 128, 128), f.fillStyle = "#e1edea44", f.fillRect(11, 0, 14, 128), f.fillStyle = "#50637c28";
    for (let d = 0; d < 128; d += 9) {
      const I = 10 + g() * 18;
      f.fillRect(d, 113 - I, 10, I);
    }
  }
  const i = new Ke(M);
  return i.colorSpace = Ye, i.wrapS = i.wrapT = Xe, i.anisotropy = 4, i;
}
function wt(z, M) {
  const f = z / 2, g = M / 2, i = new Je();
  i.moveTo(-f + 0.34, -g), i.lineTo(f - 0.91, -g), i.quadraticCurveTo(f, -g, f, -g + 0.91), i.lineTo(f, g - 0.49), i.quadraticCurveTo(f, g, f - 0.49, g), i.lineTo(-f + 0.34, g), i.quadraticCurveTo(-f, g, -f, g - 0.34), i.lineTo(-f, -g + 0.34), i.quadraticCurveTo(-f, -g, -f + 0.34, -g);
  const l = new Qe(i, { depth: 1, bevelEnabled: !1, curveSegments: 8 });
  return l.rotateX(-Math.PI / 2), l;
}
function gt(z) {
  const M = new ae();
  z.add(M);
  const f = qe(808), g = Fe("stone"), i = Fe("glass"), l = (o, e = {}) => new Ae({ color: o, roughness: 0.72, ...e }), d = l("#f0e5d6", { map: g, bumpMap: g, bumpScale: 0.023 }), I = l("#82796b", { map: g }), W = l("#c7bba6", { map: g }), m = l("#3a3c39", { roughness: 0.44, metalness: 0.54 }), H = l("#69564c", { roughness: 0.52, metalness: 0.52 }), B = l("#686a66", { roughness: 0.42, metalness: 0.63 }), U = l("#3b3d3f"), T = l("#425e74", { roughness: 0.23, metalness: 0.47, map: i }), se = l("#799ea9", { roughness: 0.29, metalness: 0.3, transparent: !0, opacity: 0.31, depthWrite: !1 }), F = l("#54604b"), ee = l("#594d3b"), te = l("#5b6b48"), ie = l("#506075"), k = l("#a68d68", { roughness: 0.41, metalness: 0.32 }), R = l("#474d48"), P = l("#526276", { roughness: 0.46, metalness: 0.34 }), D = l("#a17e57", { roughness: 0.76 }), Z = l("#c7b9a1"), ce = l("#a79b83"), A = [
    l("#906a46", { emissive: "#ffad60", emissiveIntensity: 0.65, roughness: 0.42 }),
    l("#aa8965", { emissive: "#ffa156", emissiveIntensity: 0.65, roughness: 0.38 }),
    l("#937465", { emissive: "#ff9252", emissiveIntensity: 0.65, roughness: 0.43 })
  ], K = ["#ad8466", "#9d6a42", "#88563d"].map((o) => new re(o)), q = l("#a67a4a", { emissive: "#ffb96d", emissiveIntensity: 0.55 }), oe = Object.fromEntries(Object.entries(Ue).map(([o, e]) => [
    e,
    { id: o, material: l("#d3ae6c", { emissive: "#f6bc70", emissiveIntensity: 0.38 }) }
  ])), C = new Te(), Y = new He(1, 1), N = new ke(0.7, 1, 1, 6), G = wt(14.1, 11.45), J = /* @__PURE__ */ new Map();
  function a(o, e, r, n, u, p, b, y = C, v = null, S = 0) {
    const _ = o.id + ":" + y.id;
    J.has(_) || J.set(_, { surface: o, geometry: y, items: [] }), J.get(_).items.push({ x: e, y: r, z: n, width: u, height: p, depth: b, tint: v, turn: S });
  }
  function X(o, e, r) {
    a(ee, o, 0.47 * r, e, 0.13, r, 0.13, N);
    for (let n = 0; n < 5; n++) {
      const u = n * 2.4, p = new re().setScalar(0.74 + f() * 0.48), b = 0.43 + f() * 0.35;
      a(
        te,
        o + Math.cos(u) * b,
        r * (0.84 + n * 0.09),
        e + Math.sin(u) * b,
        r * 0.36,
        r * 0.3,
        r * 0.34,
        Y,
        p
      );
    }
  }
  a(U, 0, -0.4, 0, 35, 0.55, 35), a(W, 0, -0.05, 1.8, 32, 0.57, 30.4), a(d, 0, 0.19, 16.8, 31.2, 0.19, 0.67), a(W, 0, 0.23, 0, 22.6, 0.55, 17.5), a(U, 0, 1.64, 0.25, 18.1, 3.02, 14.2), a(W, 0, 3.41, 0, 20, 0.36, 15.8), a(d, 0, 3.62, 0, 20.4, 0.19, 16.1), a(I, 0, 3.22, 0, 20.25, 0.073, 15.95);
  for (let o = 0; o < 16; o++) {
    const e = -8.46 + o * 1.13;
    a(A[o % 3], e, 1.82, 7.42, 1.08, 2.64, 0.075), a(m, e - 0.56, 1.85, 7.5, 0.046, 2.77, 0.13), a(m, e, 1.04, 7.49, 1.11, 0.055, 0.1), o % 3 === 0 && a(W, e, 1.8, 7.8, 0.29, 3.13, 0.34);
  }
  for (const o of [-1, 1])
    for (let e = 0; e < 11; e++) {
      const r = -5.75 + e * 1.19;
      a(e % 3 === 1 ? T : A[e % 3], o * 9.15, 1.84, r, 0.074, 2.64, 1.15), a(m, o * 9.23, 1.84, r + 0.57, 0.13, 2.68, 0.045);
    }
  for (let o = 0; o < 19; o++) {
    const e = -14.1 + o * 1.56;
    a(I, e, 0.276, 13.3, 1.46, 0.045, 5.3, C, new re().setScalar(0.85 + f() * 0.24)), o % 3 === 0 && (a(q, e, 0.7, 15.42, 0.1, 0.17, 0.1), a(B, e, 0.44, 15.42, 0.1, 0.45, 0.1), Math.abs(e) > 3.5 && (a(F, e, 0.31, 10.52, 1.72, 0.12, 2.1), X(e, 10.45, 1.75 + f() * 1.15)));
  }
  for (const o of [-13.2, 13.2, -11.5, 11.5]) X(o, 5.7, 2.8 + f() * 0.8);
  a(d, 0, 3.05, 8.62, 6.7, 0.2, 2.15), a(I, 0, 2.91, 8.62, 6.58, 0.09, 2.02);
  for (const o of [-1, 1]) {
    a(H, o * 2.97, 1.63, 9.43, 0.15, 2.9, 0.15), a(W, o * 4.3, 0.48, 8.83, 1.48, 0.46, 0.91);
    for (let e = 0; e < 4; e++) a(te, o * 4.3 - 0.45 + e * 0.3, 0.87, 8.83, 0.36, 0.43, 0.36, Y);
  }
  for (let o = 0; o < 3; o++) a(d, 0, 0.33 + o * 0.08, 10.32 - o * 0.35, 5.55, 0.14, 0.46);
  for (const o of [-2.1, 0, 2.1]) a(q, o, 2.87, 8.84, 0.13, 0.038, 0.13);
  for (let o = 0; o < Le; o++) {
    const e = Ie + o * Se, r = oe[o + 1], n = o >= 15 ? 1 - (o - 14) * 0.035 : 1, u = -1 + 0.1 * Math.sin(o * 0.6);
    a(d, u * 0.16, e, 0, n, 0.185, n, G), a(I, u * 0.16, e - 0.071, 0, n * 0.992, 0.077, n * 0.992, G), a(I, 0, e + 0.243, 0, 12.72 * n, 0.065, 9.6 * n);
    const p = 11.5 * n, b = 8.58 * n;
    a(U, 0, e + 1.14, 0, p - 0.34, 1.68, b - 0.34);
    for (let y = 0; y < 10; y++) {
      const v = -p / 2 + (y + 0.5) * p / 10, S = f(), _ = r && y >= 2 && y <= 7, fe = _ || S < 0.32 ? A[(y + o) % 3] : T, le = new re().setScalar(0.78 + f() * 0.4);
      a(fe, v, e + 1.13, b / 2, 0.96 * p / 10, 1.6, 0.064, C, le);
      const he = _ || S > 0.79 ? A[(y + o + 1) % 3] : T;
      a(he, v, e + 1.13, -b / 2, 0.96 * p / 10, 1.6, 0.064, C, le), a(m, v - p / 20, e + 1.13, b / 2 + 0.048, 0.038, 1.67, 0.082), a(m, v - p / 20, e + 1.13, -b / 2 - 0.048, 0.038, 1.67, 0.082), (y === 0 || y === 9) && a(H, v, e + 1.11, b / 2 + 0.16, 0.115, 1.71, 0.25);
    }
    for (const y of [-1, 1]) {
      for (let v = 0; v < 7; v++) {
        const S = -b / 2 + (v + 0.5) * b / 7, _ = f() < 0.22 ? A[(o + v) % 3] : T;
        a(_, y * p / 2, e + 1.13, S, 0.067, 1.6, b / 7 * 0.96), a(m, y * (p / 2 + 0.043), e + 1.13, S - b / 14, 0.087, 1.68, 0.038);
      }
      a(se, y * 6.93 * n, e + 0.59, 0, 0.052, 0.73, 9.96 * n), a(B, y * 6.95 * n, e + 0.979, 0, 0.075, 0.049, 9.97 * n);
    }
    for (const y of [-1, 1]) {
      const v = y * 5.64 * n;
      a(se, -0.18, e + 0.59, v, 12.9 * n, 0.72, 0.047), a(B, -0.18, e + 0.984, v, 12.96 * n, 0.046, 0.069);
      for (let S = 0; S < 8; S++) a(B, (-6.15 + S * 1.73) * n, e + 0.61, v, 0.031, 0.78, 0.036);
      for (const S of [-4.2, 0, 4.2]) a(q, S * n, e + 1.93, y * 4.82 * n, 0.17, 0.024, 0.12);
      if (r) {
        const S = r.material, _ = y * 5.77 * n;
        a(S, 0.31, e + 0.17, _, 9.65 * n, 0.04, 0.048), a(S, 0.31, e + 2.08, _, 9.65 * n, 0.034, 0.049);
        for (const fe of [-4.5, 5.12]) a(S, fe * n, e + 1.12, _, 0.041, 1.94, 0.048);
      }
    }
    if (o % 3 === 2)
      for (const y of [-5.5, 5]) {
        a(H, y * n, e + 0.32, 5.02 * n, 1.2, 0.34, 0.57);
        for (let v = 0; v < 4; v++) a(te, y * n - 0.42 + v * 0.27, e + 0.65, 5.02 * n, 0.25, 0.34 + 0.14 * f(), 0.26, Y);
      }
    if (o % 3 === 1 || r)
      for (const y of [-1, 1]) {
        const v = (y === -1 ? -4.7 : 4.5) * n, S = (y === -1 ? 4.91 : -4.86) * n;
        a(D, v, e + 0.31, S, 0.77, 0.18, 0.64), a(Z, v, e + 0.43, S, 0.71, 0.12, 0.56), a(Z, v, e + 0.58, S - y * 0.23, 0.71, 0.34, 0.13), a(B, v - 0.46, e + 0.32, S + 0.21, 0.035, 0.3, 0.035), a(B, v + 0.46, e + 0.32, S + 0.21, 0.035, 0.3, 0.035), a(ce, v + 1.02 * n, e + 0.36, S, 0.42, 0.35, 0.42, N), a(te, v + 1.02 * n, e + 0.66, S, 0.57, 0.48, 0.57, Y);
      }
  }
  const E = Ie + (Le - 1) * Se;
  for (const o of [-3.55, 0.85])
    a(H, o, 22.2, 4.407, 0.23, 36.4, 0.24), a(k, o - 0.106, 22.2, 4.542, 0.033, 36.4, 0.041);
  const j = E + 2.2;
  a(d, 0, j, 0, 0.83, 0.205, 0.83, G), a(U, 0.17, j + 0.94, -0.14, 9.3, 1.72, 6.15);
  for (let o = 0; o < 8; o++) {
    const e = -3.93 + o * 1.14;
    a(o % 3 ? T : A[1], e, j + 1.02, 3.03, 1.08, 1.51, 0.067), a(m, e - 0.55, j + 1.02, 3.08, 0.048, 1.67, 0.085);
  }
  a(d, 0.16, j + 1.95, 0, 0.79, 0.22, 0.77, G), a(q, 0, j + 1.85, 3.68, 9.94, 0.045, 0.038), a(F, 0, j + 0.27, 4, 7.8, 0.11, 0.52);
  for (let o = 0; o < 15; o++) a(te, -3.65 + o * 0.51, j + 0.48, 4.01, 0.41, 0.3 + f() * 0.18, 0.29, Y);
  a(R, 0, -0.4, -97, 290, 0.46, 119);
  for (let o = 0; o < 19; o++) X(-57 + o * 6, -34, 1.65 + f() * 0.9);
  for (const [o, e, r, n, u] of [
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
    const p = e - 10;
    a(ie, o, u / 2 - 0.14, p, r, u, n, C, new re().setScalar(0.73 + f() * 0.38)), a(P, o, u - 0.35, p, r * 0.95, 0.35, n * 0.95), a(ie, o, u - 0.24, p - 1.2, r * 0.44, 0.96, n * 0.34), a(U, o, u + 0.18, p - 1.2, r * 0.49, 0.12, n * 0.39);
    for (let b = 1.8; b < u - 0.6; b += 1.75)
      for (let y = 0; y < 5; y++) {
        const v = o - r * 0.43 + y * r * 0.215;
        a(f() < 0.21 ? A[2] : P, v, b, p + n * 0.501, r * 0.143, 0.52, 0.062), y % 2 === 0 && a(P, o + r * 0.502, b, p - n * 0.4 + y * n * 0.2, 0.062, 0.52, n * 0.143);
      }
  }
  const $ = new Be();
  for (const { surface: o, geometry: e, items: r } of J.values()) {
    const n = new Me(e, o, r.length);
    r.forEach(({ x: u, y: p, z: b, width: y, height: v, depth: S, tint: _, turn: fe }, le) => {
      $.position.set(u, p, b), $.rotation.set(0, fe, 0), $.scale.set(y, v, S), $.updateMatrix(), n.setMatrixAt(le, $.matrix), _ && n.setColorAt(le, _);
    }), n.computeBoundingSphere(), n.castShadow = o !== ie && o !== P && o !== R && !o.transparent, n.receiveShadow = !o.transparent, M.add(n);
  }
  return {
    update(o, e) {
      for (const [r, n] of A.entries())
        n.emissiveIntensity = o.practical * (1 - 0.19 * r), n.color.copy(T.color).lerp(K[r], Math.min(0.86, o.practical * 0.46));
      q.emissiveIntensity = o.practical * 0.86;
      for (const { id: r, material: n } of Object.values(oe))
        n.emissiveIntensity = (r === e ? 0.46 : 0.11) + o.practical * 0.19;
      T.color.set("#6f8ba0").lerp(o.horizon, 0.25);
    }
  };
}
function vt(z, M = !1) {
  const f = new ae();
  f.name = "MAISON waterfront park attractions", z.add(f);
  const g = new Te(), i = new Ve(1, 1, 1, 2, 0.11), l = new ke(0.5, 0.5, 1, 10);
  new Pe(0.5, 10, 8);
  const d = (e, r = {}) => new Ae({ color: e, roughness: 0.63, ...r }), I = d("#e3dac7", { metalness: 0.36, roughness: 0.43 }), W = d("#84654b", { metalness: 0.57, roughness: 0.39 }), m = d("#657278", { metalness: 0.58, roughness: 0.4 }), H = d("#c88c61", { metalness: 0.45, roughness: 0.42 }), B = d("#41596a", { metalness: 0.45, roughness: 0.22 }), U = d("#282d2f"), T = d("#e8dbc0"), se = d("#b28d62", { metalness: 0.35, roughness: 0.42 }), F = d("#965640", { metalness: 0.38, roughness: 0.39 }), ee = d("#e4c49b", { emissive: "#ffbd73", emissiveIntensity: 0.35, roughness: 0.38 }), te = d("#d3b08a", { emissive: "#ff8d4d", emissiveIntensity: 0.22 }), ie = new ne(0, 1, 0);
  function k(e, r, n, u, p = g) {
    const b = new be(p, r);
    return b.position.set(...n), b.scale.set(...u), b.receiveShadow = !0, e.add(b), b;
  }
  function R(e, r, n, u, p = 0.12) {
    const b = new ne(...n), y = new ne(...u), v = y.clone().sub(b), S = k(e, r, b.clone().add(y).multiplyScalar(0.5).toArray(), [p, v.length(), p], l);
    return S.quaternion.setFromUnitVectors(ie, v.normalize()), S;
  }
  const P = new ae();
  P.name = "Observation wheel", P.position.set(-36, 0.2, 1.5), f.add(P);
  const D = 6.8, Z = 8.05, ce = M ? 10 : 14;
  k(P, I, [0, 0.12, 0], [9.8, 0.24, 5.4], i), k(P, W, [0, 0.28, 0], [9.3, 0.12, 5], i);
  for (const e of [-4.45, 4.45]) for (const r of [-2, 2]) R(P, I, [e, 0.38, r], [0, Z, r > 0 ? 0.62 : -0.62], 0.34);
  R(P, m, [0, Z, -1.15], [0, Z, 1.15], 0.82), k(P, W, [0, Z, 0], [1.32, 1.18, 1.12], i);
  const A = new ae();
  A.name = "Observation wheel rotor", A.position.y = Z, P.add(A);
  const K = new Ge(D, 0.105, 8, M ? 70 : 108), q = new Ge(D - 0.21, 0.037, 6, M ? 64 : 96);
  for (const e of [-0.3, 0.3]) k(A, I, [0, 0, e], [1, 1, 1], K);
  for (const e of [-0.38, 0.38]) k(A, ee, [0, 0, e], [1, 1, 1], q);
  const oe = [];
  for (let e = 0; e < ce; e++) {
    const r = e * Math.PI * 2 / ce, n = Math.cos(r) * D, u = Math.sin(r) * D;
    for (const b of [-1, 1]) R(A, I, [0, 0, b * 0.27], [n, u, b * 0.27], 0.076);
    R(A, W, [n, u, -0.34], [n, u, 0.34], 0.08);
    const p = new ae();
    p.name = "Upright observation cabin", p.position.set(n, u, 0), A.add(p), k(p, W, [0, -0.19, 0], [0.08, 0.38, 0.08], l), k(p, se, [0, -0.61, 0], [1.11, 0.67, 0.89], i), k(p, B, [0, -0.51, 0], [1.02, 0.44, 0.82], i), k(p, T, [0, -0.29, 0], [1.12, 0.13, 0.9], i), k(p, ee, [0, -0.87, 0], [0.92, 0.075, 0.13], i), oe.push(p);
  }
  const C = new ae();
  C.name = "Roller coaster", C.position.set(44, 0.18, -1.2), f.add(C);
  const Y = [[-16, 1.3, 7], [-12, 2.7, 9], [-7, 5.7, 9], [0, 8.5, 8], [7, 6.8, 7], [13, 2.2, 5], [16, 1.5, 1], [14, 2.5, -4], [8, 4.3, -8], [2, 5.6, -9], [-5, 3.8, -8], [-11, 1.6, -6], [-15, 2.5, -3], [-17, 2, 1]], N = new ze(Y.map((e) => new ne(...e)), !0, "catmullrom", 0.38), G = new ne(), J = new ne();
  function a(e, r = 0) {
    const n = N.getPointAt(Q.euclideanModulo(e, 1));
    return N.getTangentAt(Q.euclideanModulo(e, 1), G), J.crossVectors(ie, G).normalize(), n.addScaledVector(J, r);
  }
  const X = M ? 96 : 150;
  for (const e of [-0.4, 0.4]) {
    const r = new ze(Array.from({ length: X }, (n, u) => a(u / X, e)), !0, "catmullrom", 0.42);
    k(C, H, [0, 0, 0], [1, 1, 1], new Ee(r, X, 0.065, 6, !0));
  }
  k(C, m, [0, 0, 0], [1, 1, 1], new Ee(N, X, 0.095, 6, !0));
  const E = M ? 60 : 92, j = new Me(g, I, E), $ = new Be();
  for (let e = 0; e < E; e++) {
    const r = e / E, n = a(r);
    if (N.getTangentAt(r, G), $.position.copy(n), $.scale.set(0.97, 0.075, 0.14), $.quaternion.setFromUnitVectors(new ne(0, 0, 1), G), $.updateMatrix(), j.setMatrixAt(e, $.matrix), e % 4 === 0) {
      const u = Math.max(0.2, n.y - 0.25);
      if (R(C, m, [n.x, 0.06, n.z], [n.x, u, n.z], 0.18), u > 3.1) for (const p of [-1, 1]) R(C, m, [n.x + J.x * p * 0.72, 0.06, n.z + J.z * p * 0.72], [n.x, u, n.z], 0.1);
    }
  }
  j.computeBoundingSphere(), C.add(j), k(C, T, [-14.9, 0.17, 7.2], [5.8, 0.34, 3.15], i), k(C, W, [-14.9, 2.67, 7.2], [5.9, 0.2, 3.2], i);
  for (const e of [-17.5, -12.3]) for (const r of [5.8, 8.6]) R(C, I, [e, 0.3, r], [e, 2.61, r], 0.17);
  const o = [];
  for (let e = 0; e < (M ? 3 : 4); e++) {
    const r = new ae();
    r.name = `Coaster train car ${e + 1}`, C.add(r), k(r, F, [0, 0.23, 0], [0.83, 0.34, 1.09], i), k(r, T, [0, 0.43, -0.23], [0.69, 0.24, 0.23], i), k(r, U, [0, 0.39, 0.09], [0.63, 0.16, 0.36], i), k(r, W, [0, 0.55, 0.29], [0.61, 0.07, 0.07], i);
    for (const n of [-1, 1]) for (const u of [-0.3, 0.3]) {
      const p = k(r, U, [n * 0.39, 0.09, u], [0.25, 0.13, 0.25], l);
      p.rotation.z = Math.PI / 2;
    }
    e === 0 && k(r, te, [0, 0.3, 0.55], [0.54, 0.1, 0.055], i), o.push(r);
  }
  for (const e of [P, A, C]) {
    const r = /* @__PURE__ */ new Map();
    for (const n of e.children) {
      if (!n.isMesh || n.isInstancedMesh) continue;
      const u = `${n.geometry.id}:${n.material.id}`;
      r.has(u) || r.set(u, []), r.get(u).push(n);
    }
    for (const n of r.values()) {
      if (n.length < 2) continue;
      const u = new Me(n[0].geometry, n[0].material, n.length);
      for (const [p, b] of n.entries())
        b.updateMatrix(), u.setMatrixAt(p, b.matrix), e.remove(b);
      u.computeBoundingSphere(), u.receiveShadow = !0, e.add(u);
    }
  }
  return {
    update(e, r) {
      ee.emissiveIntensity = 0.16 + e.practical * 1.45, te.emissiveIntensity = 0.2 + e.practical * 1.22, A.rotation.z = r * 0.105;
      for (const n of oe) n.rotation.z = -A.rotation.z;
      for (const [n, u] of o.entries()) {
        const p = Q.euclideanModulo(0.18 + r * 0.026 - n * 0.0125, 1);
        u.position.copy(N.getPointAt(p)), u.position.y += 0.1, N.getTangentAt(p, G), u.lookAt(u.position.clone().add(G));
      }
    }
  };
}
function yt(z, M = !1) {
  const f = new ae();
  f.name = "MAISON waterfront · public realm", z.add(f);
  const g = new Te(), i = new Ve(1, 1, 1, 1, 0.14), l = new ke(0.5, 0.5, 1, 10), d = new Pe(0.5, 8, 6), I = new He(0.5, 0), W = new _e(1, 1), m = (t, s = {}) => new Ae({ color: t, roughness: 0.75, ...s }), H = m("#a89a84"), B = m("#c7b79d"), U = m("#4b5151", { roughness: 0.96 }), T = m("#b5a493"), se = m("#e0d7c6"), F = m("#4c4944", { metalness: 0.55, roughness: 0.42 }), ee = m("#806247"), te = m("#535745"), ie = m("#747f71"), k = m("#637b51"), R = m("#b7a98e"), P = m("#9b6651"), D = m("#617452"), Z = m("#52633d"), ce = m("#756347"), A = m("#efcd96", { emissive: "#ffba68", emissiveIntensity: 0.5 }), K = m("#e7f3ed", { emissive: "#f1ead5", emissiveIntensity: 0.35 }), q = m("#8b3727", { emissive: "#ff462f", emissiveIntensity: 0.24 }), oe = m("#202323"), C = m("#3b5367", { roughness: 0.18, metalness: 0.6 }), Y = m("#9b9c96", { metalness: 0.86, roughness: 0.29 }), N = m("#d9d5c9", { roughness: 0.33 }), G = [m("#b68b71"), m("#84533d"), m("#d5ad86")], J = ["#8b8778", "#536466", "#9d5743", "#595251", "#c9b49b", "#5c6f84"].map((t) => m(t)), a = [m("#2c3537"), m("#675f52"), m("#918a77")], X = ["#b6b8b2", "#465a62", "#ddd3c4", "#784e42", "#343e43"].map((t) => m(t, { metalness: 0.54, roughness: 0.33 })), E = [], j = [], $ = [];
  function o(t, s, c, h, x = g, O = 0) {
    const L = new be(x, s);
    return L.position.set(...c), L.scale.set(...h), L.rotation.y = O, L.receiveShadow = !0, t.add(L), L;
  }
  const e = (t, s, c, h, x) => o(f, t, s, c, h, x), r = 232, n = r / 2, u = 20.05, p = -28.4, b = [-98, -21, 21, 98];
  e(ie, [0, -0.39, -0.2], [r, 0.56, 33.6]), e(ie, [0, -0.38, -61.5], [270, 0.55, 75]), e(H, [0, -0.28, 20.4], [r, 0.52, 13.6]), e(B, [0, 0.035, 25.4], [r, 0.13, 3.8]), e(H, [0, -0.055, 27.3], [r, 0.48, 0.32]), e(U, [0, 0.02, u], [r, 0.14, 6.7]), e(B, [0, 0.13, 23.5], [r, 0.2, 0.22]);
  let y = -n;
  for (const t of [...b, n + 3.8]) {
    const s = Math.min(n, t - 3.8), c = s - y;
    c > 0 && (e(T, [(y + s) / 2, 0.11, 15.65], [c, 0.15, 1.45]), e(B, [(y + s) / 2, 0.13, 16.65], [c, 0.2, 0.22])), y = t + 3.8;
  }
  e(U, [0, 0.035, p], [244, 0.17, 6.7]);
  for (const t of b) {
    e(H, [t, -0.25, -4.3], [8.1, 0.52, 50.2]), e(U, [t, 0.033, -4.3], [6.55, 0.15, 50.2]);
    for (const s of [-1, 1]) {
      e(B, [t + s * 3.68, 0.13, -4.3], [0.76, 0.18, 49.5]), e(F, [t + s * 3.97, 0.85, -20.3], [0.075, 0.09, 10.2]);
      for (let c = -25.1; c <= -15.5; c += 2.4) e(F, [t + s * 3.97, 0.47, c], [0.065, 0.9, 0.065]);
    }
    for (let s = -26; s < 16; s += 5.2) e(se, [t, 0.115, s], [0.055, 0.017, 2.2]);
    for (let s = 0; s < 8; s++) e(se, [t - 2.2 + s * 0.62, 0.116, 16.9], [0.27, 0.018, 1.23]);
  }
  for (let t = -111; t <= 111; t += 5.6)
    e(se, [t, 0.101, 20.05], [2.45, 0.018, 0.055]), e(se, [t, 0.125, p], [2.45, 0.018, 0.055]);
  for (const t of [-16, 16])
    for (let s = 0; s < 9; s++) e(se, [t - 1.2 + s * 0.3, 0.101, 20.05], [0.16, 0.015, 5.65]);
  e(F, [0, 1, 27.02], [r, 0.075, 0.075]), e(F, [0, 0.52, 27.02], [r, 0.046, 0.046]);
  for (let t = -114; t <= 114; t += 4.25) e(F, [t, 0.54, 27.02], [0.065, 1, 0.065]);
  for (let t = -110; t <= 110; t += 11) {
    e(F, [t, 1.62, 23.75], [0.1, 3.08, 0.1], l), e(F, [t, 3.19, 23.52], [0.08, 0.07, 0.55]), e(A, [t, 3.12, 23.28], [0.42, 0.13, 0.27], i), e(ee, [t + 2.1, 0.62, 26.05], [1.85, 0.12, 0.38], i), e(ee, [t + 2.1, 0.92, 26.24], [1.85, 0.4, 0.13], i);
    for (const s of [-1, 1]) e(F, [t + 2.1 + s * 0.69, 0.31, 26.05], [0.065, 0.53, 0.28]);
  }
  e(k, [-42, 0.04, -0.4], [34, 0.25, 29], i), e(k, [46, 0.04, -0.4], [42, 0.25, 29], i), e(R, [-36, 0.19, 1.5], [15.5, 0.12, 13.2], l), e(R, [-42, 0.18, 12.1], [34, 0.1, 2.1], i), e(R, [46, 0.18, 12.1], [42, 0.1, 2.1], i), e(R, [-36, 0.18, 8.6], [2.5, 0.1, 7], i), e(R, [28, 0.18, 5.6], [2.5, 0.1, 13], i), e(R, [-42, 0.18, -12.9], [34, 0.1, 1.5], i), e(R, [46, 0.18, -12.9], [42, 0.1, 1.5], i);
  for (const t of [-83, -72, 76, 86])
    e(k, [t, 0.05, -1], [10, 0.18, 22], i), e(R, [t, 0.18, 10.2], [9.8, 0.1, 1.6], i);
  function v(t, s, c = 3.6) {
    e(ce, [t, c * 0.45 + 0.12, s], [0.19, c * 0.86, 0.19], l);
    for (let h = 0; h < 4; h++) {
      const x = h * 2.399;
      e(Z, [t + Math.cos(x) * c * 0.16, c * (0.75 + h * 0.1), s + Math.sin(x) * c * 0.16], [c * 0.6, c * 0.48, c * 0.54], I);
    }
  }
  for (const [t, s, c] of [[-55, -10.9, 4.2], [-46, -10.3, 3.7], [-37, -11.2, 4.4], [-28, -10.5, 3.4], [-56, 8.2, 3.7], [-46, 9.6, 3.1], [-28, 9.4, 4], [28, -11.1, 3.2], [40, -11.6, 3.7], [54, -11.2, 4.1], [64, -9.8, 3.7], [29, 9.9, 3.6], [43, 10.9, 3.1], [62, 9.9, 4.1], [-78, -6, 3.8], [-78, 4.1, 4.3], [82, -7, 4.2], [82, 3.9, 3.5]]) v(t, s, c);
  for (const t of [-55, -46, -28, 28, 42, 57, 65]) {
    e(F, [t, 1.31, 13], [0.07, 2.4, 0.07], l), e(A, [t, 2.51, 13], [0.2, 0.22, 0.2], d), e(ee, [t, 0.56, 11], [1.65, 0.12, 0.4], i), e(F, [t - 0.57, 0.32, 11], [0.08, 0.37, 0.34]), e(F, [t + 0.57, 0.32, 11], [0.08, 0.37, 0.34]), e(te, [t, 0.26, 9.72], [1.42, 0.2, 0.59], i);
    for (let s = 0; s < 5; s++) e(P, [t - 0.5 + s * 0.24, 0.42, 9.72], [0.16, 0.18, 0.2], I);
  }
  e(B, [-52, 0.96, 2], [4.5, 1.8, 3.2], i), e(C, [-52, 1.25, 3.62], [3.25, 1.03, 0.06]), e(ee, [-52, 1.94, 2], [4.85, 0.22, 3.63], i), e(A, [-52, 1.82, 3.64], [3.52, 0.07, 0.06]), e(B, [-46, 0.2, -2.7], [4.6, 0.25, 4.6], l), e(C, [-46, 0.34, -2.7], [4.15, 0.07, 4.15], l), e(B, [-46, 0.65, -2.7], [0.45, 0.65, 0.45], l);
  for (const [t, s, c] of [[-63, 13.2, 4.1], [-31, 13.5, 4.6], [-12, 15, 4], [12, 15, 4.1], [35, 13.5, 4.7], [70, 13.2, 4.3], [-90, 13.2, 4.3], [90, 13.2, 4.4]]) {
    e(te, [t, 0.2, s], [1.9, 0.28, 1.9], i), e(ce, [t, c * 0.5 + 0.18, s], [0.23, c, 0.23], l);
    for (let h = 0; h < 7; h++) {
      const x = h * Math.PI * 2 / 7, O = e(D, [t + Math.sin(x) * 0.65, c + 0.16, s + Math.cos(x) * 0.65], [0.48, 0.19, 1.72], I, x);
      O.rotation.x = -0.38;
    }
    e(Z, [t, c + 0.3, s], [0.74, 0.43, 0.74], I);
  }
  const S = /* @__PURE__ */ new Map();
  for (const t of [...f.children]) {
    const s = `${t.geometry.id}:${t.material.id}`;
    S.has(s) || S.set(s, []), t.updateMatrix(), S.get(s).push(t), f.remove(t);
  }
  for (const t of S.values()) {
    const s = new Me(t[0].geometry, t[0].material, t.length);
    t.forEach((c, h) => s.setMatrixAt(h, c.matrix)), s.receiveShadow = !0, s.computeBoundingSphere(), f.add(s);
  }
  const _ = vt(f, M);
  function fe(t) {
    const s = t * 21, c = t * 98, h = u + t * 1.62, x = p - t * 1.55, O = [[s, 0, h - 2.3], [s, 0, x + 2.3], [s + t * 2.3, 0, x], [c - t * 2.3, 0, x], [c, 0, x + 2.3], [c, 0, h - 2.3], [c - t * 2.3, 0, h], [s + t * 2.3, 0, h]];
    return new ze(O.map((L) => new ne(...L)), !0, "catmullrom", 0.04);
  }
  function le(t, s, c = null) {
    const h = new ae();
    f.add(h), h.name = c ? "Animated mainland connector traffic" : "Animated coastal traffic";
    const x = X[t % X.length];
    o(h, x, [0, 0.56, 0], [1.7, 0.66, 3.48], i), o(h, C, [0, 0.96, -0.14], [1.38, 0.51, 1.78], i), o(h, x, [0, 1.19, -0.18], [1.27, 0.13, 1.12], i), o(h, x, [0, 0.85, 0.87], [1.51, 0.19, 1.38], i);
    for (const O of [-1, 1]) {
      for (const L of [-1.05, 1.05]) {
        const de = o(h, oe, [O * 0.79, 0.31, L], [0.65, 0.18, 0.65], l);
        de.rotation.z = Math.PI / 2;
        const me = o(h, Y, [O * 0.88, 0.31, L], [0.35, 0.05, 0.35], l);
        me.rotation.z = Math.PI / 2;
      }
      o(h, K, [O * 0.6, 0.56, 1.726], [0.46, 0.13, 0.056], i), o(h, q, [O * 0.61, 0.57, -1.73], [0.43, 0.13, 0.06], i);
    }
    o(h, F, [0, 0.39, 1.744], [0.73, 0.16, 0.05], i), h.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2, E.push({ group: h, lane: s, route: c, phase: 111 + t * 23.7 + (s > 0 ? 5.5 : 0), speed: 2.8 + t % 3 * 0.33 });
  }
  const he = M ? 6 : 10;
  for (let t = 0; t < he; t++) le(t, t % 2 ? -1 : 1);
  for (const [t, s] of [-1, 1].entries()) le(he + t, s, fe(s));
  function w(t) {
    const s = new ae();
    f.add(s), s.name = "Animated promenade pedestrian";
    const c = J[t % J.length], h = a[t % a.length], x = 1.48 + t % 4 * 0.07;
    o(s, c, [0, 0.64 * x, 0], [0.38, 0.49, 0.24], i), o(s, G[t % G.length], [0, 0.92 * x, 0], [0.23, 0.25, 0.23], d), o(s, h, [0, x * 0.43, 0], [0.3, 0.19, 0.21], i);
    const O = [];
    for (const me of [-1, 1]) {
      const ue = new ae();
      ue.position.set(me * 0.1, x * 0.44, 0), s.add(ue), o(ue, h, [0, -0.31, 0], [0.13, 0.59, 0.14], i), o(ue, oe, [0, -0.61, 0.06], [0.14, 0.12, 0.29], i);
      const pe = new ae();
      pe.position.set(me * 0.22, x * 0.75, 0), s.add(pe), o(pe, c, [0, -0.22, 0], [0.12, 0.42, 0.13], i), o(pe, G[t % G.length], [0, -0.45, 0], [0.1, 0.12, 0.1], d), O.push({ leg: ue, arm: pe, sign: me });
    }
    const L = t % 2 ? 1 : -1;
    s.rotation.y = L * Math.PI / 2;
    const de = t % 4 === 0;
    j.push({ group: s, limbs: O, direction: L, phase: 95 + t * 14.9, speed: 0.62 + t % 3 * 0.14, z: de ? 12.15 : t % 3 === 0 ? 15.5 : 24.5 + t % 2 * 0.61, center: de ? t % 8 === 0 ? -42 : 46 : 0, length: de ? 28 : 228 });
  }
  for (let t = 0; t < (M ? 5 : 11); t++) w(t);
  function V(t) {
    const s = new ae();
    f.add(s), s.name = "Slow moving motor yacht", o(s, N, [0, 0.33, 0], [2.45, 0.7, 6.3], i), o(s, ee, [0, 0.75, 0.12], [1.95, 0.095, 5.1], i), o(s, N, [0, 1.04, -0.55], [1.76, 0.57, 2.16], i), o(s, C, [0, 1.41, -0.32], [1.58, 0.45, 1.64], i), o(s, N, [0, 1.68, -0.36], [1.72, 0.12, 1.72], i), o(s, F, [0, 2.12, -0.44], [0.045, 0.81, 0.045], l), o(s, A, [0, 2.55, -0.44], [0.14, 0.13, 0.14], d);
    const c = m("#c9d4d6", { transparent: !0, opacity: 0.16, depthWrite: !1 });
    for (const h of [-1, 1])
      o(s, c, [h * 0.77, -0.13, -5.7], [0.28, 5.2, 1], W).rotation.set(-Math.PI / 2, 0, h * 0.18);
    s.rotation.y = t % 2 ? -Math.PI / 2 : Math.PI / 2, $.push({ group: s, direction: t % 2 ? -1 : 1, phase: 101 + t * 5, z: 33 + t * 13 });
  }
  for (let t = 0; t < (M ? 1 : 2); t++) V(t);
  return {
    update(t, s) {
      A.emissiveIntensity = Math.max(0.1, t.practical * 1.24), K.emissiveIntensity = 0.13 + t.practical * 1.3, q.emissiveIntensity = 0.18 + t.practical * 0.85;
      for (const { group: c, lane: h, phase: x, speed: O, route: L } of E)
        if (L) {
          const de = Q.euclideanModulo(x / 232 + s * O / L.getLength(), 1);
          c.position.copy(L.getPointAt(de)), c.position.y = 0.1;
          const me = L.getTangentAt(de);
          c.rotation.y = Math.atan2(me.x, me.z);
        } else c.position.set(h * (Q.euclideanModulo(s * O + x, r) - n), 0.1, u - h * 1.62);
      for (const { group: c, limbs: h, direction: x, phase: O, speed: L, z: de, center: me, length: ue } of j) {
        c.position.set(me + x * (Q.euclideanModulo(s * L + O, ue) - ue / 2), 0.19 + Math.abs(Math.sin(s * 5.5 + O)) * 0.026, de);
        for (const { leg: pe, arm: Ne, sign: $e } of h)
          pe.rotation.x = Math.sin(s * 5.5 + O) * 0.3 * $e, Ne.rotation.x = -pe.rotation.x * 0.75;
      }
      for (const { group: c, direction: h, phase: x, z: O } of $)
        c.position.set(h * (Q.euclideanModulo(s * 0.88 + x, 157) - 78.5), -0.52 + Math.sin(s * 0.95 + x) * 0.045, O), c.rotation.z = Math.sin(s * 0.72 + x) * 0.024;
      _.update(t, s);
    }
  };
}
const ve = (z) => z * z * (3 - 2 * z), ye = new ne(0, 19.7, 0), Re = (z, M) => Q.euclideanModulo(M - z + Math.PI, 2 * Math.PI) - Math.PI;
function zt(z, M, f) {
  const g = new et({ alpha: !1, antialias: !0, powerPreference: "high-performance" }), i = g.domElement, l = new tt(), d = new ot(42, 1, 0.12, 360);
  l.fog = new nt(4743296, 75, 225);
  const I = matchMedia("(max-width: 760px)"), W = matchMedia("(pointer: coarse)").matches, m = f.reduced, H = W || I.matches || (navigator.hardwareConcurrency ?? 8) < 6;
  g.toneMapping = st, g.toneMappingExposure = 1.1;
  const B = !I.matches && !W;
  g.shadowMap.enabled = B, g.shadowMap.type = at, g.shadowMap.autoUpdate = !1;
  const U = new rt(13098495, 6639932, 1.25), T = new it(16769201, 2.4);
  T.castShadow = B, T.shadow.mapSize.set(H ? 768 : 1536, H ? 768 : 1536), T.shadow.camera.left = -35, T.shadow.camera.right = 35, T.shadow.camera.top = 32, T.shadow.camera.bottom = -32, T.shadow.camera.far = 155, T.shadow.bias = -3e-4, T.shadow.normalBias = 0.08, T.target.position.set(0, 20, 0);
  const se = [[-5, 2.15, 8.4], [4.6, 2.4, 8.8], ...Object.values(ge).map((w) => [
    w.x,
    w.y - 0.66,
    w.z - 0.35
  ])].map(([w, V, t]) => {
    const s = new ct(16756072, 0, 11, 2);
    return s.position.set(w, V, t), s;
  });
  l.add(U, T, T.target, ...se);
  const F = new ft(), ee = new lt(g), te = ee.fromScene(F, 0.022, 0.1, 60, { size: H ? 32 : 64 });
  l.environment = te.texture, l.environmentIntensity = 0.42, F.dispose(), ee.dispose();
  const ie = ht(l, !H), k = gt(l), R = yt(l, H), P = new je(), D = new je(), Z = ye.clone(), ce = new ne(), A = Object.fromEntries(Object.keys(ge).map((w) => [w, { x: 0, y: 0 }]));
  let K = 0, q = 0, oe = !0, C = !0, Y = 0, N = !1, G = 0, J = 0, a = !1, X = f.selected, E = xe(we[M], we[M], 1), j, $ = 0, o, e = !1;
  const r = performance.now();
  function n(w = performance.now(), V = !1) {
    U.color.copy(E.ambient), U.groundColor.copy(E.floor), U.intensity = E.fill, T.color.copy(E.sun), T.intensity = E.direct, T.position.copy(E.direction).multiplyScalar(71).add(T.target.position), l.environmentIntensity = 0.24 + E.fill * 0.19, l.fog.color.copy(E.horizon).multiplyScalar(0.68), B && (V || w - $ > 115) && (g.shadowMap.needsUpdate = !0, $ = w), se.forEach((t, s) => {
      t.intensity = E.practical * (s > 1 ? 6.1 : 30);
    }), k.update(E, X);
  }
  function u(w = 1) {
    const V = I.matches ? 0 : Math.round(K * 0.134 * w);
    d.setViewOffset(K, q, -V, 0, K, q);
  }
  function p() {
    d.position.setFromSpherical(P).add(ye), Z.copy(ye), d.lookAt(Z);
  }
  function b(w = !1) {
    D.set(I.matches ? 89 : 98, Math.PI / 2 - 0.145, P.theta + Re(P.theta, I.matches ? 0.31 : 0.39)), a = !w, w && (P.copy(D), p()), K && u(), e = !1;
  }
  function y(w) {
    if (Y = 0, !oe || !C || N || document.hidden || !K) return;
    const V = a || o || j;
    if (!V && w - G < (H ? 53 : 35)) {
      m() || v();
      return;
    }
    if (V && !m() && H && G && w - G < 29) {
      v();
      return;
    }
    const t = Math.min(0.22, (w - J) / 1e3);
    if (J = w, a && !o) {
      const c = Math.abs(D.theta - P.theta) < 7e-4 && Math.abs(D.phi - P.phi) < 7e-4 && Math.abs(D.radius - P.radius) < 0.036;
      m() || c ? (P.copy(D), a = !1) : (P.theta = Q.damp(P.theta, D.theta, 10.5, t), P.phi = Q.damp(P.phi, D.phi, 10.5, t), P.radius = Q.damp(P.radius, D.radius, 10.5, t)), p();
    }
    if (j) {
      const c = Math.min(1, (w - j.start) / 1250);
      E = xe(j.from, j.to, ve(c)), n(w, c >= 1), c >= 1 && (j = null);
    }
    if (o) {
      const c = Math.min(1, (w - o.start) / 1470), h = ve(c), x = o.theta + Re(o.theta, 0.11) * ve(Math.min(1, c * 1.45)), O = Q.lerp(o.radius, 2.45, h), L = Q.lerp(o.elevation, 0.115, h);
      d.position.set(Math.sin(x) * O, L, Math.cos(x) * O).add(o.point), Z.lerpVectors(ye, o.focus, ve(Math.min(1, c * 1.22))), d.lookAt(Z), u(1 - h), c >= 1 && (o.resolve(), o = null);
    }
    const s = m() ? 0 : (w - r) / 1e3;
    ie.update(E, s), R.update(E, s), g.render(l, d), G = w;
    for (const [c, h] of Object.entries(ge)) {
      const x = e ? 0.11 : P.theta;
      ce.set(h.x + Math.sin(x) * 5.1, h.y, Math.cos(x) * h.z).project(d), A[c].x = (ce.x + 1) * 50, A[c].y = (1 - ce.y) * 50;
    }
    f.onMarkers(A), (!m() || o || j || a) && v();
  }
  function v() {
    !Y && oe && C && !N && !document.hidden && (Y = requestAnimationFrame(y));
  }
  function S() {
    if (!z.clientWidth || !z.clientHeight) return;
    K = z.clientWidth, q = z.clientHeight;
    const w = H ? 92e4 : 205e4;
    g.setPixelRatio(Math.min(devicePixelRatio, H ? 1.8 : 2, Math.sqrt(w / (K * q)))), g.setSize(K, q, !1), d.aspect = K / q, d.fov = I.matches ? 42 : 41, u(), d.updateProjectionMatrix(), G = 0, v();
  }
  function _() {
    o && (o.resolve(), o = null);
  }
  const fe = new ResizeObserver(S), le = new IntersectionObserver((w) => {
    C = w[0].isIntersecting, C && v();
  });
  fe.observe(z), le.observe(z);
  function he(w) {
    w.preventDefault(), f.onFailure();
  }
  return i.addEventListener("webglcontextlost", he), document.addEventListener("visibilitychange", v), i.setAttribute("aria-hidden", "true"), z.append(i), b(!0), n(performance.now(), !0), S(), {
    setMode(w) {
      we[w] && (m() || !oe ? (E = xe(we[w], we[w], 1), j = null, n(performance.now(), !0)) : j = { from: E, to: we[w], start: performance.now() }, G = 0, v());
    },
    select(w) {
      X !== w && (X = w, k.update(E, X), G = 0, v());
    },
    orbit(w, V) {
      e || (D.theta -= w * 6e-3, D.phi = Q.clamp(D.phi - V * 45e-4, 0.88, 1.74), a = !0, G = 0, v());
    },
    zoom(w) {
      e || (D.radius = Q.clamp(D.radius * Math.exp(w * 1e-3), I.matches ? 33 : 30, 120), a = !0, G = 0, v());
    },
    reset() {
      e || (b(), G = 0, v());
    },
    approach(w) {
      const V = ge[w];
      if (!V || !oe || !C || m()) return Promise.resolve();
      _(), e = !0;
      const t = d.position.clone().sub(V);
      return new Promise((s) => {
        o = {
          start: performance.now(),
          point: V,
          theta: Math.atan2(t.x, t.z),
          radius: Math.hypot(t.x, t.z),
          elevation: t.y,
          focus: V.clone().add(new ne(-0.15, -0.04, -2.8)),
          resolve: s
        }, v();
      });
    },
    show(w) {
      oe = w, _(), w ? (e = !1, p(), S()) : (cancelAnimationFrame(Y), Y = 0);
    },
    destroy() {
      var s;
      N = !0, _(), cancelAnimationFrame(Y), fe.disconnect(), le.disconnect(), document.removeEventListener("visibilitychange", v), i.removeEventListener("webglcontextlost", he), (s = T.shadow.map) == null || s.dispose(), te.dispose();
      const w = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set();
      l.traverse((c) => {
        c.geometry && w.add(c.geometry), c.material && V.add(c.material);
      });
      for (const c of V)
        c.map && t.add(c.map), c.dispose();
      for (const c of w) c.dispose();
      for (const c of t) c.dispose();
      i.remove(), g.dispose(), g.forceContextLoss();
    }
  };
}
export {
  zt as createTowerViewer
};
