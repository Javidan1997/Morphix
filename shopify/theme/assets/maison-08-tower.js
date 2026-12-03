import { Vector3 as fe, Color as ue, Mesh as we, SphereGeometry as Se, ShaderMaterial as Ee, BackSide as Xe, PlaneGeometry as Be, Group as ce, BoxGeometry as ze, IcosahedronGeometry as Ge, CylinderGeometry as Ie, Object3D as We, InstancedMesh as ye, CanvasTexture as Je, SRGBColorSpace as Qe, RepeatWrapping as et, MeshStandardMaterial as Te, Shape as Ne, ExtrudeGeometry as Ve, TorusGeometry as Oe, CatmullRomCurve3 as ke, TubeGeometry as De, MathUtils as le, ConeGeometry as tt, WebGLRenderer as ot, Scene as nt, PerspectiveCamera as st, Fog as at, ACESFilmicToneMapping as rt, PCFShadowMap as it, HemisphereLight as ct, DirectionalLight as lt, PointLight as ft, PMREMGenerator as dt, Spherical as Le } from "three";
import { R as ut } from "./maison-08-RoomEnvironment.js";
import { R as je } from "./maison-08-RoundedBoxGeometry.js";
const ve = {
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
}, mt = ["zenith", "horizon", "cloud", "sun", "water", "ambient", "floor"], pt = ["direct", "fill", "practical", "stars"], Fe = (T) => new fe(...T).normalize();
function Pe(T, z, p) {
  const M = {};
  for (const y of mt) M[y] = new ue(T[y]).lerp(new ue(z[y]), p);
  for (const y of pt) M[y] = T[y] + (z[y] - T[y]) * p;
  const i = Array.isArray(T.direction) ? Fe(T.direction) : T.direction, u = Array.isArray(z.direction) ? Fe(z.direction) : z.direction;
  return M.direction = i.clone().lerp(u, p).normalize(), M;
}
const Re = `
  varying vec3 worldPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldPoint = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`, Ue = `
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
`, ht = `
  varying vec3 worldPoint;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 cloudTint;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float stars;
  ${Ue}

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
`, gt = `
  varying vec3 worldPoint;
  uniform vec3 waterTint;
  uniform vec3 horizon;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float practical;
  ${Ue}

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
function vt(T, z) {
  const p = {
    horizon: { value: new ue() },
    sunTint: { value: new ue() },
    sunDirection: { value: new fe() },
    elapsed: { value: 0 }
  }, M = new we(new Se(205, 24, 16), new Ee({
    side: Xe,
    depthWrite: !1,
    uniforms: { ...p, zenith: { value: new ue() }, cloudTint: { value: new ue() }, stars: { value: 0 } },
    defines: { CLOUD_DETAIL: z ? 1 : 0 },
    vertexShader: Re,
    fragmentShader: ht
  })), i = new we(new Be(430, 280), new Ee({
    uniforms: { ...p, waterTint: { value: new ue() }, practical: { value: 0 } },
    defines: { CLOUD_DETAIL: 0 },
    vertexShader: Re,
    fragmentShader: gt
  }));
  return M.renderOrder = -10, i.rotation.x = -Math.PI / 2, i.position.set(0, -0.69, -14), T.add(M, i), {
    update(u, y) {
      p.elapsed.value = y, p.horizon.value.copy(u.horizon), p.sunTint.value.copy(u.sun), p.sunDirection.value.copy(u.direction), M.material.uniforms.zenith.value.copy(u.zenith), M.material.uniforms.cloudTint.value.copy(u.cloud), M.material.uniforms.stars.value = u.stars, i.material.uniforms.waterTint.value.copy(u.water), i.material.uniforms.practical.value = u.practical;
    }
  };
}
const _e = 19, Ce = 2.05, Ae = 3.74, $e = { overview: 8, "loft-living": 14, "penthouse-salon": 19 }, be = Object.fromEntries(Object.entries($e).map(([T, z]) => [
  T,
  new fe(0.32, Ae + (z - 1) * Ce + 1.15, z > 15 ? 5.28 : 6.1)
]));
function Ye(T) {
  let z = T;
  return () => (z = Math.imul(1664525, z) + 1013904223 >>> 0, z / 4294967296);
}
function qe(T) {
  const z = document.createElement("canvas");
  z.width = z.height = 128;
  const p = z.getContext("2d"), M = Ye(T === "stone" ? 45 : 97);
  if (T === "stone") {
    const u = p.createImageData(128, 128);
    for (let y = 0; y < 128; y++)
      for (let P = 0; P < 128; P++) {
        const J = (y * 128 + P) * 4, m = 227 + Math.sin(y * 0.29 + Math.sin(P * 0.04) * 0.55) * 9 + M() * 18;
        u.data.set([m, m - 3, m - 8, 255], J);
      }
    p.putImageData(u, 0, 0);
  } else {
    const u = p.createLinearGradient(0, 0, 0, 128);
    u.addColorStop(0, "#d6e4e8"), u.addColorStop(0.45, "#a7bdca"), u.addColorStop(0.76, "#6b8497"), u.addColorStop(1, "#a0acb1"), p.fillStyle = u, p.fillRect(0, 0, 128, 128), p.fillStyle = "#e1edea44", p.fillRect(11, 0, 14, 128), p.fillStyle = "#50637c28";
    for (let y = 0; y < 128; y += 9) {
      const P = 10 + M() * 18;
      p.fillRect(y, 113 - P, 10, P);
    }
  }
  const i = new Je(z);
  return i.colorSpace = Qe, i.wrapS = i.wrapT = et, i.anisotropy = 4, i;
}
function wt(T, z) {
  const p = T / 2, M = z / 2, i = new Ne();
  i.moveTo(-p + 0.34, -M), i.lineTo(p - 0.91, -M), i.quadraticCurveTo(p, -M, p, -M + 0.91), i.lineTo(p, M - 0.49), i.quadraticCurveTo(p, M, p - 0.49, M), i.lineTo(-p + 0.34, M), i.quadraticCurveTo(-p, M, -p, M - 0.34), i.lineTo(-p, -M + 0.34), i.quadraticCurveTo(-p, -M, -p + 0.34, -M);
  const u = new Ve(i, { depth: 1, bevelEnabled: !1, curveSegments: 8 });
  return u.rotateX(-Math.PI / 2), u;
}
function yt(T) {
  const z = new ce();
  T.add(z);
  const p = Ye(808), M = qe("stone"), i = qe("glass"), u = (t, e = {}) => new Te({ color: t, roughness: 0.72, ...e }), y = u("#f0e5d6", { map: M, bumpMap: M, bumpScale: 0.023 }), P = u("#82796b", { map: M }), J = u("#c7bba6", { map: M }), m = u("#3a3c39", { roughness: 0.44, metalness: 0.54 }), C = u("#69564c", { roughness: 0.52, metalness: 0.52 }), W = u("#686a66", { roughness: 0.42, metalness: 0.63 }), H = u("#3b3d3f"), A = u("#425e74", { roughness: 0.23, metalness: 0.47, map: i }), ae = u("#799ea9", { roughness: 0.29, metalness: 0.3, transparent: !0, opacity: 0.31, depthWrite: !1 }), U = u("#54604b"), D = u("#594d3b"), te = u("#5b6b48"), Z = u("#506075"), j = u("#a68d68", { roughness: 0.41, metalness: 0.32 }), _ = u("#474d48"), I = u("#526276", { roughness: 0.46, metalness: 0.34 }), L = u("#a17e57", { roughness: 0.76 }), oe = u("#c7b9a1"), de = u("#a79b83"), O = [
    u("#906a46", { emissive: "#ffad60", emissiveIntensity: 0.65, roughness: 0.42 }),
    u("#aa8965", { emissive: "#ffa156", emissiveIntensity: 0.65, roughness: 0.38 }),
    u("#937465", { emissive: "#ff9252", emissiveIntensity: 0.65, roughness: 0.43 })
  ], ne = ["#ad8466", "#9d6a42", "#88563d"].map((t) => new ue(t)), N = u("#a67a4a", { emissive: "#ffb96d", emissiveIntensity: 0.55 }), ie = Object.fromEntries(Object.entries($e).map(([t, e]) => [
    e,
    { id: t, material: u("#d3ae6c", { emissive: "#f6bc70", emissiveIntensity: 0.38 }) }
  ])), E = new ze(), ee = new Ge(1, 1), w = new Ie(0.7, 1, 1, 6), F = wt(14.1, 11.45), re = /* @__PURE__ */ new Map();
  function f(t, e, d, c, b, o, s, r = E, l = null, h = 0) {
    const S = t.id + ":" + r.id;
    re.has(S) || re.set(S, { surface: t, geometry: r, items: [] }), re.get(S).items.push({ x: e, y: d, z: c, width: b, height: o, depth: s, tint: l, turn: h });
  }
  function se(t, e, d) {
    f(D, t, 0.47 * d, e, 0.13, d, 0.13, w);
    for (let c = 0; c < 5; c++) {
      const b = c * 2.4, o = new ue().setScalar(0.74 + p() * 0.48), s = 0.43 + p() * 0.35;
      f(
        te,
        t + Math.cos(b) * s,
        d * (0.84 + c * 0.09),
        e + Math.sin(b) * s,
        d * 0.36,
        d * 0.3,
        d * 0.34,
        ee,
        o
      );
    }
  }
  f(H, 0, -0.4, 0, 35, 0.55, 35), f(J, 0, -0.05, 1.8, 32, 0.57, 30.4), f(y, 0, 0.19, 16.8, 31.2, 0.19, 0.67), f(J, 0, 0.23, 0, 22.6, 0.55, 17.5), f(H, 0, 1.64, 0.25, 18.1, 3.02, 14.2), f(J, 0, 3.41, 0, 20, 0.36, 15.8), f(y, 0, 3.62, 0, 20.4, 0.19, 16.1), f(P, 0, 3.22, 0, 20.25, 0.073, 15.95);
  for (let t = 0; t < 16; t++) {
    const e = -8.46 + t * 1.13;
    f(O[t % 3], e, 1.82, 7.42, 1.08, 2.64, 0.075), f(m, e - 0.56, 1.85, 7.5, 0.046, 2.77, 0.13), f(m, e, 1.04, 7.49, 1.11, 0.055, 0.1), t % 3 === 0 && f(J, e, 1.8, 7.8, 0.29, 3.13, 0.34);
  }
  for (const t of [-1, 1])
    for (let e = 0; e < 11; e++) {
      const d = -5.75 + e * 1.19;
      f(e % 3 === 1 ? A : O[e % 3], t * 9.15, 1.84, d, 0.074, 2.64, 1.15), f(m, t * 9.23, 1.84, d + 0.57, 0.13, 2.68, 0.045);
    }
  for (let t = 0; t < 19; t++) {
    const e = -14.1 + t * 1.56;
    f(P, e, 0.276, 13.3, 1.46, 0.045, 5.3, E, new ue().setScalar(0.85 + p() * 0.24)), t % 3 === 0 && (f(N, e, 0.7, 15.42, 0.1, 0.17, 0.1), f(W, e, 0.44, 15.42, 0.1, 0.45, 0.1), Math.abs(e) > 3.5 && (f(U, e, 0.31, 10.52, 1.72, 0.12, 2.1), se(e, 10.45, 1.75 + p() * 1.15)));
  }
  for (const t of [-13.2, 13.2, -11.5, 11.5]) se(t, 5.7, 2.8 + p() * 0.8);
  f(y, 0, 3.05, 8.62, 6.7, 0.2, 2.15), f(P, 0, 2.91, 8.62, 6.58, 0.09, 2.02);
  for (const t of [-1, 1]) {
    f(C, t * 2.97, 1.63, 9.43, 0.15, 2.9, 0.15), f(J, t * 4.3, 0.48, 8.83, 1.48, 0.46, 0.91);
    for (let e = 0; e < 4; e++) f(te, t * 4.3 - 0.45 + e * 0.3, 0.87, 8.83, 0.36, 0.43, 0.36, ee);
  }
  for (let t = 0; t < 3; t++) f(y, 0, 0.33 + t * 0.08, 10.32 - t * 0.35, 5.55, 0.14, 0.46);
  for (const t of [-2.1, 0, 2.1]) f(N, t, 2.87, 8.84, 0.13, 0.038, 0.13);
  for (let t = 0; t < _e; t++) {
    const e = Ae + t * Ce, d = ie[t + 1], c = t >= 15 ? 1 - (t - 14) * 0.035 : 1, b = -1 + 0.1 * Math.sin(t * 0.6);
    f(y, b * 0.16, e, 0, c, 0.185, c, F), f(P, b * 0.16, e - 0.071, 0, c * 0.992, 0.077, c * 0.992, F), f(P, 0, e + 0.243, 0, 12.72 * c, 0.065, 9.6 * c);
    const o = 11.5 * c, s = 8.58 * c;
    f(H, 0, e + 1.14, 0, o - 0.34, 1.68, s - 0.34);
    for (let r = 0; r < 10; r++) {
      const l = -o / 2 + (r + 0.5) * o / 10, h = p(), S = d && r >= 2 && r <= 7, K = S || h < 0.32 ? O[(r + t) % 3] : A, Y = new ue().setScalar(0.78 + p() * 0.4);
      f(K, l, e + 1.13, s / 2, 0.96 * o / 10, 1.6, 0.064, E, Y);
      const X = S || h > 0.79 ? O[(r + t + 1) % 3] : A;
      f(X, l, e + 1.13, -s / 2, 0.96 * o / 10, 1.6, 0.064, E, Y), f(m, l - o / 20, e + 1.13, s / 2 + 0.048, 0.038, 1.67, 0.082), f(m, l - o / 20, e + 1.13, -s / 2 - 0.048, 0.038, 1.67, 0.082), (r === 0 || r === 9) && f(C, l, e + 1.11, s / 2 + 0.16, 0.115, 1.71, 0.25);
    }
    for (const r of [-1, 1]) {
      for (let l = 0; l < 7; l++) {
        const h = -s / 2 + (l + 0.5) * s / 7, S = p() < 0.22 ? O[(t + l) % 3] : A;
        f(S, r * o / 2, e + 1.13, h, 0.067, 1.6, s / 7 * 0.96), f(m, r * (o / 2 + 0.043), e + 1.13, h - s / 14, 0.087, 1.68, 0.038);
      }
      f(ae, r * 6.93 * c, e + 0.59, 0, 0.052, 0.73, 9.96 * c), f(W, r * 6.95 * c, e + 0.979, 0, 0.075, 0.049, 9.97 * c);
    }
    for (const r of [-1, 1]) {
      const l = r * 5.64 * c;
      f(ae, -0.18, e + 0.59, l, 12.9 * c, 0.72, 0.047), f(W, -0.18, e + 0.984, l, 12.96 * c, 0.046, 0.069);
      for (let h = 0; h < 8; h++) f(W, (-6.15 + h * 1.73) * c, e + 0.61, l, 0.031, 0.78, 0.036);
      for (const h of [-4.2, 0, 4.2]) f(N, h * c, e + 1.93, r * 4.82 * c, 0.17, 0.024, 0.12);
      if (d) {
        const h = d.material, S = r * 5.77 * c;
        f(h, 0.31, e + 0.17, S, 9.65 * c, 0.04, 0.048), f(h, 0.31, e + 2.08, S, 9.65 * c, 0.034, 0.049);
        for (const K of [-4.5, 5.12]) f(h, K * c, e + 1.12, S, 0.041, 1.94, 0.048);
      }
    }
    if (t % 3 === 2)
      for (const r of [-5.5, 5]) {
        f(C, r * c, e + 0.32, 5.02 * c, 1.2, 0.34, 0.57);
        for (let l = 0; l < 4; l++) f(te, r * c - 0.42 + l * 0.27, e + 0.65, 5.02 * c, 0.25, 0.34 + 0.14 * p(), 0.26, ee);
      }
    if (t % 3 === 1 || d)
      for (const r of [-1, 1]) {
        const l = (r === -1 ? -4.7 : 4.5) * c, h = (r === -1 ? 4.91 : -4.86) * c;
        f(L, l, e + 0.31, h, 0.77, 0.18, 0.64), f(oe, l, e + 0.43, h, 0.71, 0.12, 0.56), f(oe, l, e + 0.58, h - r * 0.23, 0.71, 0.34, 0.13), f(W, l - 0.46, e + 0.32, h + 0.21, 0.035, 0.3, 0.035), f(W, l + 0.46, e + 0.32, h + 0.21, 0.035, 0.3, 0.035), f(de, l + 1.02 * c, e + 0.36, h, 0.42, 0.35, 0.42, w), f(te, l + 1.02 * c, e + 0.66, h, 0.57, 0.48, 0.57, ee);
      }
  }
  const B = Ae + (_e - 1) * Ce;
  for (const t of [-3.55, 0.85])
    f(C, t, 22.2, 4.407, 0.23, 36.4, 0.24), f(j, t - 0.106, 22.2, 4.542, 0.033, 36.4, 0.041);
  const q = B + 2.2;
  f(y, 0, q, 0, 0.83, 0.205, 0.83, F), f(H, 0.17, q + 0.94, -0.14, 9.3, 1.72, 6.15);
  for (let t = 0; t < 8; t++) {
    const e = -3.93 + t * 1.14;
    f(t % 3 ? A : O[1], e, q + 1.02, 3.03, 1.08, 1.51, 0.067), f(m, e - 0.55, q + 1.02, 3.08, 0.048, 1.67, 0.085);
  }
  f(y, 0.16, q + 1.95, 0, 0.79, 0.22, 0.77, F), f(N, 0, q + 1.85, 3.68, 9.94, 0.045, 0.038), f(U, 0, q + 0.27, 4, 7.8, 0.11, 0.52);
  for (let t = 0; t < 15; t++) f(te, -3.65 + t * 0.51, q + 0.48, 4.01, 0.41, 0.3 + p() * 0.18, 0.29, ee);
  f(_, 0, -0.4, -97, 290, 0.46, 119);
  for (let t = 0; t < 19; t++) se(-57 + t * 6, -34, 1.65 + p() * 0.9);
  for (const [t, e, d, c, b] of [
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
    const o = e - 10;
    f(Z, t, b / 2 - 0.14, o, d, b, c, E, new ue().setScalar(0.73 + p() * 0.38)), f(I, t, b - 0.35, o, d * 0.95, 0.35, c * 0.95), f(Z, t, b - 0.24, o - 1.2, d * 0.44, 0.96, c * 0.34), f(H, t, b + 0.18, o - 1.2, d * 0.49, 0.12, c * 0.39);
    for (let s = 1.8; s < b - 0.6; s += 1.75)
      for (let r = 0; r < 5; r++) {
        const l = t - d * 0.43 + r * d * 0.215;
        f(p() < 0.21 ? O[2] : I, l, s, o + c * 0.501, d * 0.143, 0.52, 0.062), r % 2 === 0 && f(I, t + d * 0.502, s, o - c * 0.4 + r * c * 0.2, 0.062, 0.52, c * 0.143);
      }
  }
  const $ = new We();
  for (const { surface: t, geometry: e, items: d } of re.values()) {
    const c = new ye(e, t, d.length);
    d.forEach(({ x: b, y: o, z: s, width: r, height: l, depth: h, tint: S, turn: K }, Y) => {
      $.position.set(b, o, s), $.rotation.set(0, K, 0), $.scale.set(r, l, h), $.updateMatrix(), c.setMatrixAt(Y, $.matrix), S && c.setColorAt(Y, S);
    }), c.computeBoundingSphere(), c.castShadow = t !== Z && t !== I && t !== _ && !t.transparent, c.receiveShadow = !t.transparent, z.add(c);
  }
  return {
    update(t, e) {
      for (const [d, c] of O.entries())
        c.emissiveIntensity = t.practical * (1 - 0.19 * d), c.color.copy(A.color).lerp(ne[d], Math.min(0.86, t.practical * 0.46));
      N.emissiveIntensity = t.practical * 0.86;
      for (const { id: d, material: c } of Object.values(ie))
        c.emissiveIntensity = (d === e ? 0.46 : 0.11) + t.practical * 0.19;
      A.color.set("#6f8ba0").lerp(t.horizon, 0.25);
    }
  };
}
function bt(T, z = !1) {
  const p = new ce();
  p.name = "MAISON waterfront park attractions", T.add(p);
  const M = new ze(), i = new je(1, 1, 1, 2, 0.11), u = new Ie(0.5, 0.5, 1, 10);
  new Se(0.5, 10, 8);
  const y = (e, d = {}) => new Te({ color: e, roughness: 0.63, ...d }), P = y("#e3dac7", { metalness: 0.36, roughness: 0.43 }), J = y("#84654b", { metalness: 0.57, roughness: 0.39 }), m = y("#657278", { metalness: 0.58, roughness: 0.4 }), C = y("#c88c61", { metalness: 0.45, roughness: 0.42 }), W = y("#41596a", { metalness: 0.45, roughness: 0.22 }), H = y("#282d2f"), A = y("#e8dbc0"), ae = y("#b28d62", { metalness: 0.35, roughness: 0.42 }), U = y("#965640", { metalness: 0.38, roughness: 0.39 }), D = y("#e4c49b", { emissive: "#ffbd73", emissiveIntensity: 0.35, roughness: 0.38 }), te = y("#d3b08a", { emissive: "#ff8d4d", emissiveIntensity: 0.22 }), Z = new fe(0, 1, 0);
  function j(e, d, c, b, o = M) {
    const s = new we(o, d);
    return s.position.set(...c), s.scale.set(...b), s.receiveShadow = !0, e.add(s), s;
  }
  function _(e, d, c, b, o = 0.12) {
    const s = new fe(...c), r = new fe(...b), l = r.clone().sub(s), h = j(e, d, s.clone().add(r).multiplyScalar(0.5).toArray(), [o, l.length(), o], u);
    return h.quaternion.setFromUnitVectors(Z, l.normalize()), h;
  }
  const I = new ce();
  I.name = "Observation wheel", I.position.set(-36, 0.2, 1.5), p.add(I);
  const L = 6.8, oe = 8.05, de = z ? 10 : 14;
  j(I, P, [0, 0.12, 0], [9.8, 0.24, 5.4], i), j(I, J, [0, 0.28, 0], [9.3, 0.12, 5], i);
  for (const e of [-4.45, 4.45]) for (const d of [-2, 2]) _(I, P, [e, 0.38, d], [0, oe, d > 0 ? 0.62 : -0.62], 0.34);
  _(I, m, [0, oe, -1.15], [0, oe, 1.15], 0.82), j(I, J, [0, oe, 0], [1.32, 1.18, 1.12], i);
  const O = new ce();
  O.name = "Observation wheel rotor", O.position.y = oe, I.add(O);
  const ne = new Oe(L, 0.105, 8, z ? 70 : 108), N = new Oe(L - 0.21, 0.037, 6, z ? 64 : 96);
  for (const e of [-0.3, 0.3]) j(O, P, [0, 0, e], [1, 1, 1], ne);
  for (const e of [-0.38, 0.38]) j(O, D, [0, 0, e], [1, 1, 1], N);
  const ie = [];
  for (let e = 0; e < de; e++) {
    const d = e * Math.PI * 2 / de, c = Math.cos(d) * L, b = Math.sin(d) * L;
    for (const s of [-1, 1]) _(O, P, [0, 0, s * 0.27], [c, b, s * 0.27], 0.076);
    _(O, J, [c, b, -0.34], [c, b, 0.34], 0.08);
    const o = new ce();
    o.name = "Upright observation cabin", o.position.set(c, b, 0), O.add(o), j(o, J, [0, -0.19, 0], [0.08, 0.38, 0.08], u), j(o, ae, [0, -0.61, 0], [1.11, 0.67, 0.89], i), j(o, W, [0, -0.51, 0], [1.02, 0.44, 0.82], i), j(o, A, [0, -0.29, 0], [1.12, 0.13, 0.9], i), j(o, D, [0, -0.87, 0], [0.92, 0.075, 0.13], i), ie.push(o);
  }
  const E = new ce();
  E.name = "Roller coaster", E.position.set(44, 0.18, -1.2), p.add(E);
  const ee = [[-16, 1.3, 7], [-12, 2.7, 9], [-7, 5.7, 9], [0, 8.5, 8], [7, 6.8, 7], [13, 2.2, 5], [16, 1.5, 1], [14, 2.5, -4], [8, 4.3, -8], [2, 5.6, -9], [-5, 3.8, -8], [-11, 1.6, -6], [-15, 2.5, -3], [-17, 2, 1]], w = new ke(ee.map((e) => new fe(...e)), !0, "catmullrom", 0.38), F = new fe(), re = new fe();
  function f(e, d = 0) {
    const c = w.getPointAt(le.euclideanModulo(e, 1));
    return w.getTangentAt(le.euclideanModulo(e, 1), F), re.crossVectors(Z, F).normalize(), c.addScaledVector(re, d);
  }
  const se = z ? 96 : 150;
  for (const e of [-0.4, 0.4]) {
    const d = new ke(Array.from({ length: se }, (c, b) => f(b / se, e)), !0, "catmullrom", 0.42);
    j(E, C, [0, 0, 0], [1, 1, 1], new De(d, se, 0.065, 6, !0));
  }
  j(E, m, [0, 0, 0], [1, 1, 1], new De(w, se, 0.095, 6, !0));
  const B = z ? 60 : 92, q = new ye(M, P, B), $ = new We();
  for (let e = 0; e < B; e++) {
    const d = e / B, c = f(d);
    if (w.getTangentAt(d, F), $.position.copy(c), $.scale.set(0.97, 0.075, 0.14), $.quaternion.setFromUnitVectors(new fe(0, 0, 1), F), $.updateMatrix(), q.setMatrixAt(e, $.matrix), e % 4 === 0) {
      const b = Math.max(0.2, c.y - 0.25);
      if (_(E, m, [c.x, 0.06, c.z], [c.x, b, c.z], 0.18), b > 3.1) for (const o of [-1, 1]) _(E, m, [c.x + re.x * o * 0.72, 0.06, c.z + re.z * o * 0.72], [c.x, b, c.z], 0.1);
    }
  }
  q.computeBoundingSphere(), E.add(q), j(E, A, [-14.9, 0.17, 7.2], [5.8, 0.34, 3.15], i), j(E, J, [-14.9, 2.67, 7.2], [5.9, 0.2, 3.2], i);
  for (const e of [-17.5, -12.3]) for (const d of [5.8, 8.6]) _(E, P, [e, 0.3, d], [e, 2.61, d], 0.17);
  const t = [];
  for (let e = 0; e < (z ? 3 : 4); e++) {
    const d = new ce();
    d.name = `Coaster train car ${e + 1}`, E.add(d), j(d, U, [0, 0.23, 0], [0.83, 0.34, 1.09], i), j(d, A, [0, 0.43, -0.23], [0.69, 0.24, 0.23], i), j(d, H, [0, 0.39, 0.09], [0.63, 0.16, 0.36], i), j(d, J, [0, 0.55, 0.29], [0.61, 0.07, 0.07], i);
    for (const c of [-1, 1]) for (const b of [-0.3, 0.3]) {
      const o = j(d, H, [c * 0.39, 0.09, b], [0.25, 0.13, 0.25], u);
      o.rotation.z = Math.PI / 2;
    }
    e === 0 && j(d, te, [0, 0.3, 0.55], [0.54, 0.1, 0.055], i), t.push(d);
  }
  for (const e of [I, O, E]) {
    const d = /* @__PURE__ */ new Map();
    for (const c of e.children) {
      if (!c.isMesh || c.isInstancedMesh) continue;
      const b = `${c.geometry.id}:${c.material.id}`;
      d.has(b) || d.set(b, []), d.get(b).push(c);
    }
    for (const c of d.values()) {
      if (c.length < 2) continue;
      const b = new ye(c[0].geometry, c[0].material, c.length);
      for (const [o, s] of c.entries())
        s.updateMatrix(), b.setMatrixAt(o, s.matrix), e.remove(s);
      b.computeBoundingSphere(), b.receiveShadow = !0, e.add(b);
    }
  }
  return {
    update(e, d) {
      D.emissiveIntensity = 0.16 + e.practical * 1.45, te.emissiveIntensity = 0.2 + e.practical * 1.22, O.rotation.z = d * 0.105;
      for (const c of ie) c.rotation.z = -O.rotation.z;
      for (const [c, b] of t.entries()) {
        const o = le.euclideanModulo(0.18 + d * 0.026 - c * 0.0125, 1);
        b.position.copy(w.getPointAt(o)), b.position.y += 0.1, w.getTangentAt(o, F), b.lookAt(b.position.clone().add(F));
      }
    }
  };
}
function Mt(T, z = !1) {
  const p = new ce();
  p.name = "MAISON marina and waterfront village", T.add(p);
  const M = new ze(), i = new je(1, 1, 1, 2, 0.1), u = new Ie(0.5, 0.5, 1, 14), y = new Ge(0.5, 1), P = new Se(0.5, 8, 6), J = new tt(0.5, 1, 12), m = (o, s = {}) => new Te({ color: o, roughness: 0.72, ...s }), C = m("#bdb29b"), W = m("#e6d9bf"), H = m("#a47d53"), A = m("#725341"), ae = m("#d2bfa0"), U = m("#796e62"), D = m("#655d4e", { metalness: 0.52, roughness: 0.43 }), te = m("#727c7d", { metalness: 0.56, roughness: 0.37 }), Z = m("#4a6678", { metalness: 0.5, roughness: 0.21 }), j = m("#7996a1", { metalness: 0.48, roughness: 0.22, transparent: !0, opacity: 0.47, depthWrite: !1 }), _ = m("#c5a17a", { emissive: "#ffad60", emissiveIntensity: 0.45 }), I = m("#f3d6a4", { emissive: "#ffbc71", emissiveIntensity: 0.65 }), L = m("#9e876c"), oe = m("#667c52"), de = m("#5e6550"), O = m("#786244"), ne = m("#52694a"), N = m("#e8e2d1"), ie = m("#965b46"), E = m("#2b4558");
  function ee(o, s, r, l, h, S, K, Y, X = M, g = 0) {
    const G = new we(X, s);
    return G.position.set(r, l, h), G.scale.set(S, K, Y), G.rotation.y = g, G.receiveShadow = !0, o.add(G), G;
  }
  const w = (...o) => ee(p, ...o);
  function F(o, s, r = 3.2) {
    w(O, o, r * 0.45 + 0.1, s, 0.16, r * 0.85, 0.16, u);
    for (let l = 0; l < 4; l++) {
      let h = l * 2.4;
      w(ne, o + Math.sin(h) * r * 0.16, r * (0.78 + l * 0.085), s + Math.cos(h) * r * 0.16, r * 0.57, r * 0.49, r * 0.54, y);
    }
  }
  function re(o, s, r = 0.19) {
    w(D, o, r + 1.1, s, 0.085, 2.2, 0.085, u), w(I, o, r + 2.27, s, 0.22, 0.2, 0.22, P);
  }
  function f(o, s, r = 2.2, l = 1.2) {
    w(C, o, 0.27, s, r, 0.26, l, i), w(de, o, 0.42, s, r - 0.15, 0.07, l - 0.15, i);
    for (let h = 0; h < 3; h++) w(ne, o - r * 0.28 + h * r * 0.28, 0.62, s, 0.45, 0.4, 0.42, y);
  }
  function se(o, s, r = 0.2, l = N) {
    w(D, o, r + 0.35, s, 0.07, 0.7, 0.07, u), w(l, o, r + 0.73, s, 0.96, 0.1, 0.96, u);
    for (const h of [-1, 1])
      w(H, o + h * 0.67, r + 0.32, s, 0.37, 0.11, 0.41, i), w(H, o + h * 0.82, r + 0.49, s, 0.09, 0.39, 0.42, i), w(D, o + h * 0.67, r + 0.16, s, 0.22, 0.32, 0.22, u);
    w(D, o, r + 1.18, s, 0.055, 2.3, 0.055, u), w(l, o, r + 2.2, s, 2.05, 0.47, 2.05, J);
  }
  function B(o, s, r, l, h) {
    const Y = h * 2.02;
    w(C, o, 0.16 + Y * 0.5, s, r, Y, l), w(W, o, 0.16 + 0.27, s, r + 0.55, 0.52, l + 0.5);
    for (let X = 0; X < h; X++) {
      const g = 0.16 + X * 2.02;
      w(W, o, g + 2.02 - 0.1, s, r + 0.48, 0.18, l + 0.48);
      for (let G = 0; G < Math.floor(r / 1.5); G++) {
        const R = o - r * 0.5 + 0.76 + G * 1.5, n = (X + G) % 4 === 0 ? _ : Z;
        w(n, R, g + 1.02, s + l * 0.501, 1.12, 1.4, 0.055), w(D, R - 0.6, g + 1.02, s + l * 0.506, 0.046, 1.45, 0.09), X > 0 && G % 2 === 0 && (w(C, R, g + 0.24, s + l * 0.5 + 0.48, 2.01, 0.18, 0.93), w(j, R, g + 0.6, s + l * 0.5 + 0.87, 1.93, 0.57, 0.038), w(D, R, g + 0.91, s + l * 0.5 + 0.88, 1.96, 0.05, 0.05));
      }
      for (const G of [-1, 1]) for (let R = 0; R < Math.floor(l / 1.65); R++)
        w((X + R) % 3 === 0 ? _ : Z, o + G * r * 0.502, g + 1.05, s - l * 0.4 + R * 1.6, 0.05, 1.38, 1.22);
    }
    w(U, o, 0.16 + Y + 0.06, s, r + 0.38, 0.24, l + 0.38), w(H, o, 0.16 + Y + 0.35, s, r * 0.63, 0.33, l * 0.43), w(C, o, 0.16 + Y + 0.7, s, r * 0.53, 0.35, l * 0.35);
    for (const X of [-1, 1]) w(C, o + X * (r * 0.5 - 0.3), 0.16 + Y + 0.22, s, 0.14, 0.43, l + 0.2);
    w(H, o, 0.16 + 1.96, s + l * 0.5 + 0.71, r + 0.3, 0.16, 1.47);
    for (let X = 0; X < 4; X++) w(D, o - r * 0.43 + X * r * 0.285, 0.16 + 0.98, s + l * 0.5 + 0.95, 0.085, 1.95, 0.085, u);
  }
  function q(o, s, r = 7.2, l = 5, h = H) {
    w(C, o, 1.26, s, r, 2.18, l, i), w(Z, o, 1.3, s + l * 0.502, r - 0.62, 1.88, 0.055), w(W, o, 2.46, s, r + 0.63, 0.25, l + 0.53, i), w(h, o, 2.27, s + l * 0.5 + 0.72, r + 0.1, 0.2, 1.56);
    for (let S = 0; S < 4; S++) {
      const K = o - r * 0.42 + S * r * 0.28;
      w(D, K, 1.3, s + l * 0.5 + 0.04, 0.055, 1.98, 0.08), w(I, K, 2.11, s + l * 0.5 + 0.72, 0.13, 0.12, 0.13, P);
    }
    w(_, o, 1.13, s + l * 0.5 - 0.02, r - 0.85, 0.53, 0.055), w(C, o, 0.24, s + l * 0.5 + 1.25, r + 0.55, 0.17, 2.4);
  }
  for (const o of [-1, 1]) {
    const s = o * 81;
    w(ae, s, 0.055, -0.15, 32, 0.23, 28.6, i), w(oe, o * 71, 0.18, 4.5, 10.7, 0.13, 13.3, i), w(C, s, 0.2, 12.8, 32, 0.13, 2.45, i), w(oe, o * 109, 0.06, -0.4, 12.7, 0.23, 27.5, i), B(o * 85, -7.5, 16.1, 11.1, o < 0 ? 4 : 5), q(o * 87, 6, 7.65, 5.5, o < 0 ? ie : E), q(o * 76, 8.1, 7, 4.4, H);
    for (const r of [o * 73, o * 83, o * 93]) re(r, 12.7);
    for (const r of [o * 70, o * 91])
      f(r, 11.3), F(r, 3.3, 3.8);
    for (const r of [-11, -4, 4, 11]) F(o * 109, r, 3.6 + r % 3 * 0.1);
    w(C, o * 109, 0.21, 3, 8.2, 0.15, 7.4, i), w(j, o * 109, 0.31, 3, 4.3, 0.07, 4.3, u), w(C, o * 109, 0.6, 3, 0.45, 0.57, 0.45, u), se(o * 91, 10.2, 0.24, o < 0 ? N : ae);
  }
  const $ = new ce();
  $.name = "MAISON Yacht Club", p.add($);
  const t = (...o) => ee($, ...o);
  t(C, 0, -0.18, 35.2, 43, 0.54, 14.2, i), t(L, 0, 0.14, 35.2, 42.4, 0.14, 13.65, i), t(C, 0, 0.04, 28.6, 10.2, 0.3, 4.8, i), t(L, 0, 0.23, 28.6, 9.7, 0.11, 4.7, i), t(C, 0, 0.46, 35, 16.8, 0.54, 8.2, i), t(_, 0, 1.63, 35, 15.5, 1.99, 7), t(Z, 0, 2.12, 38.51, 15.65, 2.64, 0.055), t(Z, 0, 2.12, 31.49, 15.65, 2.64, 0.055), t(Z, -7.8, 2.12, 35, 0.055, 2.64, 7), t(Z, 7.8, 2.12, 35, 0.055, 2.64, 7);
  for (const o of [-1, 1]) for (let s = 0; s <= 10; s++) t(D, -7.8 + s * 1.56, 2.1, 35 + o * 3.56, 0.055, 2.77, 0.12);
  for (const o of [-1, 1]) for (let s = 0; s <= 4; s++) t(D, o * 7.85, 2.1, 31.5 + s * 1.75, 0.12, 2.77, 0.05);
  t(W, 0, 3.48, 35, 17.25, 0.26, 8.5, i), t(H, 0, 3.69, 35, 15.8, 0.14, 7.3, i), t(_, 0, 4.6, 34, 9.9, 1.61, 4.5), t(Z, 0, 4.62, 36.25, 10, 1.61, 0.06), t(W, 0, 5.47, 34, 11.2, 0.2, 5.3, i);
  for (const o of [-1, 1]) for (let s = 0; s < 5; s++) t(D, o * 7.87, 4.08, 31.61 + s * 1.7, 0.055, 0.86, 0.055);
  for (const o of [-1, 1]) t(j, o * 7.85, 4.09, 35, 0.04, 0.78, 7.53);
  t(j, 0, 4.08, 38.79, 15.75, 0.77, 0.04), t(D, 0, 4.51, 38.82, 15.9, 0.045, 0.05);
  for (const o of [-5.4, 5.4])
    t(H, o, 3.98, 37.52, 1.74, 0.36, 0.74, i), t(I, o, 4.29, 37.52, 0.16, 0.16, 0.16, P);
  for (const o of [-14.3, 14.3]) {
    t(C, o, 0.34, 34.2, 9.6, 0.23, 8.7, i), t(A, o, 2.89, 33.4, 9.65, 0.19, 5.1, i);
    for (const s of [-1, 1]) for (const r of [-1, 1]) t(D, o + s * 4.45, 1.58, 33.4 + r * 2.2, 0.14, 2.55, 0.14, u);
    for (let s = 0; s < 7; s++) t(H, o - 4.2 + s * 1.4, 3.02, 33.4, 0.14, 0.14, 5.23);
    t(_, o, 1.45, 31.2, 7.8, 1.72, 0.16), t(Z, o, 1.45, 31.29, 7.8, 1.7, 0.045), t(I, o, 2.71, 35.58, 8.7, 0.07, 0.07);
    for (const s of [o - 2.45, o + 2.45]) for (const r of [35.2, 38.2]) se(s, r, 0.45, s < 0 ? ae : N);
    f(o - 3.8, 40.2, 1.45, 0.64), f(o + 3.8, 40.2, 1.45, 0.64);
  }
  t(L, 0, -0.13, 42.35, 42, 0.24, 2.2, i);
  for (const o of [-18, -6, 6, 18]) {
    t(L, o, -0.16, 51.1, 1.85, 0.28, 18, i);
    for (let s = 43.3; s <= 58.8; s += 3.4)
      t(A, o, -8e-3, s, 1.76, 0.035, 0.065), t(te, o - 0.8, 0.07, s, 0.1, 0.26, 0.1, u), t(I, o + 0.79, 0.06, s, 0.13, 0.15, 0.13, P);
    t(C, o, -0.16, 60, 2.45, 0.28, 1.9, i);
  }
  for (let o = -19.5; o <= 19.5; o += 3) t(A, o, 0.226, 40.95, 0.045, 0.025, 2.55);
  for (const o of [-20.3, 20.3]) {
    t(D, o, 0.82, 35.3, 0.07, 0.085, 13.15);
    for (let s = 29.4; s <= 41.3; s += 2.4) t(D, o, 0.5, s, 0.065, 0.72, 0.065);
  }
  const e = new Ne();
  e.moveTo(-0.45, 0.45), e.lineTo(0.45, 0.45), e.quadraticCurveTo(0.57, 0.15, 0.36, -0.22), e.quadraticCurveTo(0.18, -0.43, 0, -0.56), e.quadraticCurveTo(-0.18, -0.43, -0.36, -0.22), e.quadraticCurveTo(-0.57, 0.15, -0.45, 0.45);
  const d = new Ve(e, { depth: 0.44, bevelEnabled: !0, bevelThickness: 0.045, bevelSize: 0.045, bevelSegments: 2, curveSegments: 8 });
  d.rotateX(-Math.PI / 2);
  const c = [], b = [[-11.6, 46.6, 0.84], [-0.2, 47.3, 1.08], [11.7, 46.9, 0.94], [-11.5, 55.3, 1.06], [0.4, 55.8, 0.84], [11.8, 55.5, 1.14], [-22, 47.5, 1.18], [22, 47.6, 1.25]];
  for (const [o, [s, r, l]] of b.entries()) {
    if (z && o >= 6) break;
    const h = new ce();
    h.name = "Moored yacht", h.position.set(s, -0.61, r), h.scale.setScalar(l), o % 2 && (h.rotation.y = Math.PI), $.add(h);
    const S = (...K) => ee(h, ...K);
    S(E, 0, 0, 0, 2.8, 1.25, 7.1, d), S(N, 0, 0.36, 0, 2.79, 0.56, 7.05, d), S(L, 0, 0.64, 0, 2.28, 0.12, 6.4, d), S(N, 0, 0.94, -0.63, 2.25, 0.57, 3.12, i), S(Z, 0, 1.34, -0.43, 2.14, 0.55, 2.8, i), S(N, 0, 1.67, -0.48, 2.29, 0.15, 2.91, i), S(L, 0, 1.79, -0.86, 1.7, 0.12, 1.72, i), S(N, 0, 1.93, -1.1, 1.45, 0.31, 0.56, i), S(te, 0, 2.2, -0.83, 0.055, 0.72, 0.055, u), S(I, 0, 2.61, -0.83, 0.13, 0.14, 0.13, P);
    for (const K of [-1, 1]) {
      S(te, K * 1.04, 0.95, 1.12, 0.055, 0.055, 1.93);
      for (let Y = 0; Y < 3; Y++) S(te, K * 1.04, 0.8, 0.28 + Y * 0.82, 0.04, 0.29, 0.04);
      S(E, K * 1.37, 0.4, -0.65, 0.041, 0.15, 2.19);
    }
    S(N, 0, 0.86, 2.05, 1.66, 0.33, 1.47, i), S(I, 0, 0.75, 3.36, 0.13, 0.08, 0.1, P), c.push({ boat: h, phase: o * 1.73 });
  }
  for (const o of [p, $, ...c.map(({ boat: s }) => s)]) {
    const s = /* @__PURE__ */ new Map();
    for (const r of o.children) {
      if (!r.isMesh || r.isInstancedMesh) continue;
      const l = `${r.geometry.id}:${r.material.id}`;
      s.has(l) || s.set(l, []), s.get(l).push(r);
    }
    for (const r of s.values()) {
      if (r.length < 2) continue;
      const l = new ye(r[0].geometry, r[0].material, r.length);
      for (const [h, S] of r.entries())
        S.updateMatrix(), l.setMatrixAt(h, S.matrix), o.remove(S);
      l.computeBoundingSphere(), l.receiveShadow = !0, o.add(l);
    }
  }
  return { update(o, s) {
    _.emissiveIntensity = 0.12 + o.practical * 0.94, I.emissiveIntensity = 0.2 + o.practical * 1.3;
    for (const { boat: r, phase: l } of c)
      r.position.y = -0.61 + Math.sin(s * 0.72 + l) * 0.035, r.rotation.z = Math.sin(s * 0.61 + l) * 0.014;
  } };
}
function xt(T, z = !1) {
  const p = new ce();
  p.name = "MAISON waterfront · public realm", T.add(p);
  const M = new ze(), i = new je(1, 1, 1, 1, 0.14), u = new Ie(0.5, 0.5, 1, 10), y = new Se(0.5, 8, 6), P = new Ge(0.5, 0), J = new Be(1, 1), m = (n, a = {}) => new Te({ color: n, roughness: 0.75, ...a }), C = m("#a89a84"), W = m("#c7b79d"), H = m("#4b5151", { roughness: 0.96 }), A = m("#b5a493"), ae = m("#e0d7c6"), U = m("#4c4944", { metalness: 0.55, roughness: 0.42 }), D = m("#806247"), te = m("#535745"), Z = m("#747f71"), j = m("#637b51"), _ = m("#b7a98e"), I = m("#9b6651"), L = m("#617452"), oe = m("#52633d"), de = m("#756347"), O = m("#efcd96", { emissive: "#ffba68", emissiveIntensity: 0.5 }), ne = m("#e7f3ed", { emissive: "#f1ead5", emissiveIntensity: 0.35 }), N = m("#8b3727", { emissive: "#ff462f", emissiveIntensity: 0.24 }), ie = m("#202323"), E = m("#3b5367", { roughness: 0.18, metalness: 0.6 }), ee = m("#9b9c96", { metalness: 0.86, roughness: 0.29 }), w = m("#d9d5c9", { roughness: 0.33 }), F = [m("#b68b71"), m("#84533d"), m("#d5ad86")], re = ["#8b8778", "#536466", "#9d5743", "#595251", "#c9b49b", "#5c6f84"].map((n) => m(n)), f = [m("#2c3537"), m("#675f52"), m("#918a77")], se = ["#b6b8b2", "#465a62", "#ddd3c4", "#784e42", "#343e43"].map((n) => m(n, { metalness: 0.54, roughness: 0.33 })), B = [], q = [], $ = [];
  function t(n, a, v, x, k = M, V = 0) {
    const Q = new we(k, a);
    return Q.position.set(...v), Q.scale.set(...x), Q.rotation.y = V, Q.receiveShadow = !0, n.add(Q), Q;
  }
  const e = (n, a, v, x, k) => t(p, n, a, v, x, k), d = 232, c = d / 2, b = 20.05, o = -28.4, s = [-98, -21, 21, 98];
  e(Z, [0, -0.39, -0.2], [d, 0.56, 33.6]), e(Z, [0, -0.38, -61.5], [270, 0.55, 75]), e(C, [0, -0.28, 20.4], [d, 0.52, 13.6]), e(W, [0, 0.035, 25.4], [d, 0.13, 3.8]), e(C, [0, -0.055, 27.3], [d, 0.48, 0.32]), e(H, [0, 0.02, b], [d, 0.14, 6.7]), e(W, [0, 0.13, 23.5], [d, 0.2, 0.22]);
  let r = -c;
  for (const n of [...s, c + 3.8]) {
    const a = Math.min(c, n - 3.8), v = a - r;
    v > 0 && (e(A, [(r + a) / 2, 0.11, 15.65], [v, 0.15, 1.45]), e(W, [(r + a) / 2, 0.13, 16.65], [v, 0.2, 0.22])), r = n + 3.8;
  }
  e(H, [0, 0.035, o], [244, 0.17, 6.7]);
  for (const n of s) {
    e(C, [n, -0.25, -4.3], [8.1, 0.52, 50.2]), e(H, [n, 0.033, -4.3], [6.55, 0.15, 50.2]);
    for (const a of [-1, 1]) {
      e(W, [n + a * 3.68, 0.13, -4.3], [0.76, 0.18, 49.5]), e(U, [n + a * 3.97, 0.85, -20.3], [0.075, 0.09, 10.2]);
      for (let v = -25.1; v <= -15.5; v += 2.4) e(U, [n + a * 3.97, 0.47, v], [0.065, 0.9, 0.065]);
    }
    for (let a = -26; a < 16; a += 5.2) e(ae, [n, 0.115, a], [0.055, 0.017, 2.2]);
    for (let a = 0; a < 8; a++) e(ae, [n - 2.2 + a * 0.62, 0.116, 16.9], [0.27, 0.018, 1.23]);
  }
  for (let n = -111; n <= 111; n += 5.6)
    e(ae, [n, 0.101, 20.05], [2.45, 0.018, 0.055]), e(ae, [n, 0.125, o], [2.45, 0.018, 0.055]);
  for (const n of [-16, 16])
    for (let a = 0; a < 9; a++) e(ae, [n - 1.2 + a * 0.3, 0.101, 20.05], [0.16, 0.015, 5.65]);
  for (const n of [-1, 1]) {
    const a = (d - 10.5) / 2, v = n * (c + 5.25) / 2;
    e(U, [v, 1, 27.02], [a, 0.075, 0.075]), e(U, [v, 0.52, 27.02], [a, 0.046, 0.046]);
  }
  for (let n = -114; n <= 114; n += 4.25) Math.abs(n) > 5.4 && e(U, [n, 0.54, 27.02], [0.065, 1, 0.065]);
  for (let n = -110; n <= 110; n += 11) {
    e(U, [n, 1.62, 23.75], [0.1, 3.08, 0.1], u), e(U, [n, 3.19, 23.52], [0.08, 0.07, 0.55]), e(O, [n, 3.12, 23.28], [0.42, 0.13, 0.27], i), e(D, [n + 2.1, 0.62, 26.05], [1.85, 0.12, 0.38], i), e(D, [n + 2.1, 0.92, 26.24], [1.85, 0.4, 0.13], i);
    for (const a of [-1, 1]) e(U, [n + 2.1 + a * 0.69, 0.31, 26.05], [0.065, 0.53, 0.28]);
  }
  e(j, [-42, 0.04, -0.4], [34, 0.25, 29], i), e(j, [46, 0.04, -0.4], [42, 0.25, 29], i), e(_, [-36, 0.19, 1.5], [15.5, 0.12, 13.2], u), e(_, [-42, 0.18, 12.1], [34, 0.1, 2.1], i), e(_, [46, 0.18, 12.1], [42, 0.1, 2.1], i), e(_, [-36, 0.18, 8.6], [2.5, 0.1, 7], i), e(_, [28, 0.18, 5.6], [2.5, 0.1, 13], i), e(_, [-42, 0.18, -12.9], [34, 0.1, 1.5], i), e(_, [46, 0.18, -12.9], [42, 0.1, 1.5], i);
  function l(n, a, v = 3.6) {
    e(de, [n, v * 0.45 + 0.12, a], [0.19, v * 0.86, 0.19], u);
    for (let x = 0; x < 4; x++) {
      const k = x * 2.399;
      e(oe, [n + Math.cos(k) * v * 0.16, v * (0.75 + x * 0.1), a + Math.sin(k) * v * 0.16], [v * 0.6, v * 0.48, v * 0.54], P);
    }
  }
  for (const [n, a, v] of [[-55, -10.9, 4.2], [-46, -10.3, 3.7], [-37, -11.2, 4.4], [-28, -10.5, 3.4], [-56, 8.2, 3.7], [-46, 9.6, 3.1], [-28, 9.4, 4], [28, -11.1, 3.2], [40, -11.6, 3.7], [54, -11.2, 4.1], [64, -9.8, 3.7], [29, 9.9, 3.6], [43, 10.9, 3.1], [62, 9.9, 4.1]]) l(n, a, v);
  for (const n of [-55, -46, -28, 28, 42, 57, 65]) {
    e(U, [n, 1.31, 13], [0.07, 2.4, 0.07], u), e(O, [n, 2.51, 13], [0.2, 0.22, 0.2], y), e(D, [n, 0.56, 11], [1.65, 0.12, 0.4], i), e(U, [n - 0.57, 0.32, 11], [0.08, 0.37, 0.34]), e(U, [n + 0.57, 0.32, 11], [0.08, 0.37, 0.34]), e(te, [n, 0.26, 9.72], [1.42, 0.2, 0.59], i);
    for (let a = 0; a < 5; a++) e(I, [n - 0.5 + a * 0.24, 0.42, 9.72], [0.16, 0.18, 0.2], P);
  }
  e(W, [-52, 0.96, 2], [4.5, 1.8, 3.2], i), e(E, [-52, 1.25, 3.62], [3.25, 1.03, 0.06]), e(D, [-52, 1.94, 2], [4.85, 0.22, 3.63], i), e(O, [-52, 1.82, 3.64], [3.52, 0.07, 0.06]), e(W, [-46, 0.2, -2.7], [4.6, 0.25, 4.6], u), e(E, [-46, 0.34, -2.7], [4.15, 0.07, 4.15], u), e(W, [-46, 0.65, -2.7], [0.45, 0.65, 0.45], u);
  for (const [n, a, v] of [[-63, 13.2, 4.1], [-31, 13.5, 4.6], [-12, 15, 4], [12, 15, 4.1], [35, 13.5, 4.7], [70, 13.2, 4.3], [-90, 13.2, 4.3], [90, 13.2, 4.4]]) {
    e(te, [n, 0.2, a], [1.9, 0.28, 1.9], i), e(de, [n, v * 0.5 + 0.18, a], [0.23, v, 0.23], u);
    for (let x = 0; x < 7; x++) {
      const k = x * Math.PI * 2 / 7, V = e(L, [n + Math.sin(k) * 0.65, v + 0.16, a + Math.cos(k) * 0.65], [0.48, 0.19, 1.72], P, k);
      V.rotation.x = -0.38;
    }
    e(oe, [n, v + 0.3, a], [0.74, 0.43, 0.74], P);
  }
  const h = /* @__PURE__ */ new Map();
  for (const n of [...p.children]) {
    const a = `${n.geometry.id}:${n.material.id}`;
    h.has(a) || h.set(a, []), n.updateMatrix(), h.get(a).push(n), p.remove(n);
  }
  for (const n of h.values()) {
    const a = new ye(n[0].geometry, n[0].material, n.length);
    n.forEach((v, x) => a.setMatrixAt(x, v.matrix)), a.receiveShadow = !0, a.computeBoundingSphere(), p.add(a);
  }
  const S = bt(p, z), K = Mt(p, z);
  function Y(n) {
    const a = n * 21, v = n * 98, x = b + n * 1.62, k = o - n * 1.55, V = [[a, 0, x - 2.3], [a, 0, k + 2.3], [a + n * 2.3, 0, k], [v - n * 2.3, 0, k], [v, 0, k + 2.3], [v, 0, x - 2.3], [v - n * 2.3, 0, x], [a + n * 2.3, 0, x]];
    return new ke(V.map((Q) => new fe(...Q)), !0, "catmullrom", 0.04);
  }
  function X(n, a, v = null) {
    const x = new ce();
    p.add(x), x.name = v ? "Animated mainland connector traffic" : "Animated coastal traffic";
    const k = se[n % se.length];
    t(x, k, [0, 0.56, 0], [1.7, 0.66, 3.48], i), t(x, E, [0, 0.96, -0.14], [1.38, 0.51, 1.78], i), t(x, k, [0, 1.19, -0.18], [1.27, 0.13, 1.12], i), t(x, k, [0, 0.85, 0.87], [1.51, 0.19, 1.38], i);
    for (const V of [-1, 1]) {
      for (const Q of [-1.05, 1.05]) {
        const me = t(x, ie, [V * 0.79, 0.31, Q], [0.65, 0.18, 0.65], u);
        me.rotation.z = Math.PI / 2;
        const pe = t(x, ee, [V * 0.88, 0.31, Q], [0.35, 0.05, 0.35], u);
        pe.rotation.z = Math.PI / 2;
      }
      t(x, ne, [V * 0.6, 0.56, 1.726], [0.46, 0.13, 0.056], i), t(x, N, [V * 0.61, 0.57, -1.73], [0.43, 0.13, 0.06], i);
    }
    t(x, U, [0, 0.39, 1.744], [0.73, 0.16, 0.05], i), x.rotation.y = a > 0 ? Math.PI / 2 : -Math.PI / 2, B.push({ group: x, lane: a, route: v, phase: 111 + n * 23.7 + (a > 0 ? 5.5 : 0), speed: 2.8 + n % 3 * 0.33 });
  }
  const g = z ? 6 : 10;
  for (let n = 0; n < g; n++) X(n, n % 2 ? -1 : 1);
  for (const [n, a] of [-1, 1].entries()) X(g + n, a, Y(a));
  function G(n) {
    const a = new ce();
    p.add(a), a.name = "Animated promenade pedestrian";
    const v = re[n % re.length], x = f[n % f.length], k = 1.48 + n % 4 * 0.07;
    t(a, v, [0, 0.64 * k, 0], [0.38, 0.49, 0.24], i), t(a, F[n % F.length], [0, 0.92 * k, 0], [0.23, 0.25, 0.23], y), t(a, x, [0, k * 0.43, 0], [0.3, 0.19, 0.21], i);
    const V = [];
    for (const pe of [-1, 1]) {
      const he = new ce();
      he.position.set(pe * 0.1, k * 0.44, 0), a.add(he), t(he, x, [0, -0.31, 0], [0.13, 0.59, 0.14], i), t(he, ie, [0, -0.61, 0.06], [0.14, 0.12, 0.29], i);
      const ge = new ce();
      ge.position.set(pe * 0.22, k * 0.75, 0), a.add(ge), t(ge, v, [0, -0.22, 0], [0.12, 0.42, 0.13], i), t(ge, F[n % F.length], [0, -0.45, 0], [0.1, 0.12, 0.1], y), V.push({ leg: he, arm: ge, sign: pe });
    }
    const Q = n % 2 ? 1 : -1;
    a.rotation.y = Q * Math.PI / 2;
    const me = n % 4 === 0;
    q.push({ group: a, limbs: V, direction: Q, phase: 95 + n * 14.9, speed: 0.62 + n % 3 * 0.14, z: me ? 12.15 : n % 3 === 0 ? 15.5 : 24.5 + n % 2 * 0.61, center: me ? n % 8 === 0 ? -42 : 46 : 0, length: me ? 28 : 228 });
  }
  for (let n = 0; n < (z ? 5 : 11); n++) G(n);
  function R(n) {
    const a = new ce();
    p.add(a), a.name = "Slow moving motor yacht", t(a, w, [0, 0.33, 0], [2.45, 0.7, 6.3], i), t(a, D, [0, 0.75, 0.12], [1.95, 0.095, 5.1], i), t(a, w, [0, 1.04, -0.55], [1.76, 0.57, 2.16], i), t(a, E, [0, 1.41, -0.32], [1.58, 0.45, 1.64], i), t(a, w, [0, 1.68, -0.36], [1.72, 0.12, 1.72], i), t(a, U, [0, 2.12, -0.44], [0.045, 0.81, 0.045], u), t(a, O, [0, 2.55, -0.44], [0.14, 0.13, 0.14], y);
    const v = m("#c9d4d6", { transparent: !0, opacity: 0.16, depthWrite: !1 });
    for (const x of [-1, 1])
      t(a, v, [x * 0.77, -0.13, -5.7], [0.28, 5.2, 1], J).rotation.set(-Math.PI / 2, 0, x * 0.18);
    a.rotation.y = n % 2 ? -Math.PI / 2 : Math.PI / 2, $.push({ group: a, direction: n % 2 ? -1 : 1, phase: 101 + n * 5, z: 68 + n * 12 });
  }
  for (let n = 0; n < (z ? 1 : 2); n++) R(n);
  return {
    update(n, a) {
      O.emissiveIntensity = Math.max(0.1, n.practical * 1.24), ne.emissiveIntensity = 0.13 + n.practical * 1.3, N.emissiveIntensity = 0.18 + n.practical * 0.85;
      for (const { group: v, lane: x, phase: k, speed: V, route: Q } of B)
        if (Q) {
          const me = le.euclideanModulo(k / 232 + a * V / Q.getLength(), 1);
          v.position.copy(Q.getPointAt(me)), v.position.y = 0.1;
          const pe = Q.getTangentAt(me);
          v.rotation.y = Math.atan2(pe.x, pe.z);
        } else v.position.set(x * (le.euclideanModulo(a * V + k, d) - c), 0.1, b - x * 1.62);
      for (const { group: v, limbs: x, direction: k, phase: V, speed: Q, z: me, center: pe, length: he } of q) {
        v.position.set(pe + k * (le.euclideanModulo(a * Q + V, he) - he / 2), 0.19 + Math.abs(Math.sin(a * 5.5 + V)) * 0.026, me);
        for (const { leg: ge, arm: Ze, sign: Ke } of x)
          ge.rotation.x = Math.sin(a * 5.5 + V) * 0.3 * Ke, Ze.rotation.x = -ge.rotation.x * 0.75;
      }
      for (const { group: v, direction: x, phase: k, z: V } of $)
        v.position.set(x * (le.euclideanModulo(a * 0.88 + k, 157) - 78.5), -0.52 + Math.sin(a * 0.95 + k) * 0.045, V), v.rotation.z = Math.sin(a * 0.72 + k) * 0.024;
      S.update(n, a), K.update(n, a);
    }
  };
}
const Me = (T) => T * T * (3 - 2 * T), xe = new fe(0, 18.5, 0), He = (T, z) => le.euclideanModulo(z - T + Math.PI, 2 * Math.PI) - Math.PI;
function Tt(T, z, p) {
  const M = new ot({ alpha: !1, antialias: !0, powerPreference: "high-performance" }), i = M.domElement, u = new nt(), y = new st(42, 1, 0.12, 360);
  u.fog = new at(4743296, 75, 225);
  const P = matchMedia("(max-width: 760px)"), J = matchMedia("(pointer: coarse)").matches, m = p.reduced, C = J || P.matches || (navigator.hardwareConcurrency ?? 8) < 6;
  M.toneMapping = rt, M.toneMappingExposure = 1.1;
  const W = !P.matches && !J;
  M.shadowMap.enabled = W, M.shadowMap.type = it, M.shadowMap.autoUpdate = !1;
  const H = new ct(13098495, 6639932, 1.25), A = new lt(16769201, 2.4);
  A.castShadow = W, A.shadow.mapSize.set(C ? 768 : 1536, C ? 768 : 1536), A.shadow.camera.left = -35, A.shadow.camera.right = 35, A.shadow.camera.top = 32, A.shadow.camera.bottom = -32, A.shadow.camera.far = 155, A.shadow.bias = -3e-4, A.shadow.normalBias = 0.08, A.target.position.set(0, 20, 0);
  const ae = [[-5, 2.15, 8.4], [4.6, 2.4, 8.8], ...Object.values(be).map((g) => [
    g.x,
    g.y - 0.66,
    g.z - 0.35
  ])].map(([g, G, R]) => {
    const n = new ft(16756072, 0, 11, 2);
    return n.position.set(g, G, R), n;
  });
  u.add(H, A, A.target, ...ae);
  const U = new ut(), D = new dt(M), te = D.fromScene(U, 0.022, 0.1, 60, { size: C ? 32 : 64 });
  u.environment = te.texture, u.environmentIntensity = 0.42, U.dispose(), D.dispose();
  const Z = vt(u, !C), j = yt(u), _ = xt(u, C), I = new Le(), L = new Le(), oe = xe.clone(), de = new fe(), O = Object.fromEntries(Object.keys(be).map((g) => [g, { x: 0, y: 0 }]));
  let ne = 0, N = 0, ie = !0, E = !0, ee = 0, w = !1, F = 0, re = 0, f = !1, se = p.selected, B = Pe(ve[z], ve[z], 1), q, $ = 0, t, e = !1;
  const d = performance.now();
  function c(g = performance.now(), G = !1) {
    H.color.copy(B.ambient), H.groundColor.copy(B.floor), H.intensity = B.fill, A.color.copy(B.sun), A.intensity = B.direct, A.position.copy(B.direction).multiplyScalar(71).add(A.target.position), u.environmentIntensity = 0.24 + B.fill * 0.19, u.fog.color.copy(B.horizon).multiplyScalar(0.68), W && (G || g - $ > 115) && (M.shadowMap.needsUpdate = !0, $ = g), ae.forEach((R, n) => {
      R.intensity = B.practical * (n > 1 ? 6.1 : 30);
    }), j.update(B, se);
  }
  function b(g = 1) {
    const G = P.matches ? 0 : Math.round(ne * 0.134 * g);
    y.setViewOffset(ne, N, -G, 0, ne, N);
  }
  function o() {
    y.position.setFromSpherical(I).add(xe), oe.copy(xe), y.lookAt(oe);
  }
  function s(g = !1) {
    L.set(P.matches ? 94 : 112, Math.PI / 2 - 0.23, I.theta + He(I.theta, P.matches ? 0.31 : 0.39)), f = !g, g && (I.copy(L), o()), ne && b(), e = !1;
  }
  function r(g) {
    if (ee = 0, !ie || !E || w || document.hidden || !ne) return;
    const G = f || t || q;
    if (!G && g - F < (C ? 53 : 35)) {
      m() || l();
      return;
    }
    if (G && !m() && C && F && g - F < 29) {
      l();
      return;
    }
    const R = Math.min(0.22, (g - re) / 1e3);
    if (re = g, f && !t) {
      const a = Math.abs(L.theta - I.theta) < 7e-4 && Math.abs(L.phi - I.phi) < 7e-4 && Math.abs(L.radius - I.radius) < 0.036;
      m() || a ? (I.copy(L), f = !1) : (I.theta = le.damp(I.theta, L.theta, 10.5, R), I.phi = le.damp(I.phi, L.phi, 10.5, R), I.radius = le.damp(I.radius, L.radius, 10.5, R)), o();
    }
    if (q) {
      const a = Math.min(1, (g - q.start) / 1250);
      B = Pe(q.from, q.to, Me(a)), c(g, a >= 1), a >= 1 && (q = null);
    }
    if (t) {
      const a = Math.min(1, (g - t.start) / 1470), v = Me(a), x = t.theta + He(t.theta, 0.11) * Me(Math.min(1, a * 1.45)), k = le.lerp(t.radius, 2.45, v), V = le.lerp(t.elevation, 0.115, v);
      y.position.set(Math.sin(x) * k, V, Math.cos(x) * k).add(t.point), oe.lerpVectors(xe, t.focus, Me(Math.min(1, a * 1.22))), y.lookAt(oe), b(1 - v), a >= 1 && (t.resolve(), t = null);
    }
    const n = m() ? 0 : (g - d) / 1e3;
    Z.update(B, n), _.update(B, n), M.render(u, y), F = g;
    for (const [a, v] of Object.entries(be)) {
      const x = e ? 0.11 : I.theta;
      de.set(v.x + Math.sin(x) * 5.1, v.y, Math.cos(x) * v.z).project(y), O[a].x = (de.x + 1) * 50, O[a].y = (1 - de.y) * 50;
    }
    p.onMarkers(O), (!m() || t || q || f) && l();
  }
  function l() {
    !ee && ie && E && !w && !document.hidden && (ee = requestAnimationFrame(r));
  }
  function h() {
    if (!T.clientWidth || !T.clientHeight) return;
    ne = T.clientWidth, N = T.clientHeight;
    const g = C ? 92e4 : 205e4;
    M.setPixelRatio(Math.min(devicePixelRatio, C ? 1.8 : 2, Math.sqrt(g / (ne * N)))), M.setSize(ne, N, !1), y.aspect = ne / N, y.fov = P.matches ? 44 : 45, b(), y.updateProjectionMatrix(), F = 0, l();
  }
  function S() {
    t && (t.resolve(), t = null);
  }
  const K = new ResizeObserver(h), Y = new IntersectionObserver((g) => {
    E = g[0].isIntersecting, E && l();
  });
  K.observe(T), Y.observe(T);
  function X(g) {
    g.preventDefault(), p.onFailure();
  }
  return i.addEventListener("webglcontextlost", X), document.addEventListener("visibilitychange", l), i.setAttribute("aria-hidden", "true"), T.append(i), s(!0), c(performance.now(), !0), h(), {
    setMode(g) {
      ve[g] && (m() || !ie ? (B = Pe(ve[g], ve[g], 1), q = null, c(performance.now(), !0)) : q = { from: B, to: ve[g], start: performance.now() }, F = 0, l());
    },
    select(g) {
      se !== g && (se = g, j.update(B, se), F = 0, l());
    },
    orbit(g, G) {
      e || (L.theta -= g * 6e-3, L.phi = le.clamp(L.phi - G * 45e-4, 0.88, 1.74), f = !0, F = 0, l());
    },
    zoom(g) {
      e || (L.radius = le.clamp(L.radius * Math.exp(g * 1e-3), P.matches ? 33 : 30, 145), f = !0, F = 0, l());
    },
    reset() {
      e || (s(), F = 0, l());
    },
    approach(g) {
      const G = be[g];
      if (!G || !ie || !E || m()) return Promise.resolve();
      S(), e = !0;
      const R = y.position.clone().sub(G);
      return new Promise((n) => {
        t = {
          start: performance.now(),
          point: G,
          theta: Math.atan2(R.x, R.z),
          radius: Math.hypot(R.x, R.z),
          elevation: R.y,
          focus: G.clone().add(new fe(-0.15, -0.04, -2.8)),
          resolve: n
        }, l();
      });
    },
    show(g) {
      ie = g, S(), g ? (e = !1, o(), h()) : (cancelAnimationFrame(ee), ee = 0);
    },
    destroy() {
      var n;
      w = !0, S(), cancelAnimationFrame(ee), K.disconnect(), Y.disconnect(), document.removeEventListener("visibilitychange", l), i.removeEventListener("webglcontextlost", X), (n = A.shadow.map) == null || n.dispose(), te.dispose();
      const g = /* @__PURE__ */ new Set(), G = /* @__PURE__ */ new Set(), R = /* @__PURE__ */ new Set();
      u.traverse((a) => {
        a.geometry && g.add(a.geometry), a.material && G.add(a.material);
      });
      for (const a of G)
        a.map && R.add(a.map), a.dispose();
      for (const a of g) a.dispose();
      for (const a of R) a.dispose();
      i.remove(), M.dispose(), M.forceContextLoss();
    }
  };
}
export {
  Tt as createTowerViewer
};
