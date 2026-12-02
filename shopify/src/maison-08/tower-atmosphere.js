import { BackSide, Color, Mesh, PlaneGeometry, ShaderMaterial, SphereGeometry, Vector3 } from 'three';

export const conditions = {
  day: {
    zenith: '#4b87b0', horizon: '#d8daf0', cloud: '#fcf4e0', sun: '#fff1c9',
    water: '#58797d', ambient: '#e4efff', floor: '#857466',
    direction: [.06, .32, -.93], direct: 3.25, fill: 1.28, practical: .10, stars: 0,
  },
  dusk: {
    zenith: '#203b66', horizon: '#a38c92', cloud: '#e1ae8b', sun: '#ffaf73',
    water: '#334958', ambient: '#a7c7ff', floor: '#6b4332',
    direction: [-.52, .095, -.84], direct: 1.95, fill: .85, practical: 1.35, stars: .08,
  },
  night: {
    zenith: '#09132e', horizon: '#29466c', cloud: '#637da0', sun: '#a1c7ff',
    water: '#182b43', ambient: '#8cb4ff', floor: '#655043',
    direction: [.42, .35, -.81], direct: .38, fill: .50, practical: 2.30, stars: .72,
  },
};

const colorKeys = ['zenith', 'horizon', 'cloud', 'sun', 'water', 'ambient', 'floor'];
const valueKeys = ['direct', 'fill', 'practical', 'stars'];
const sunDirection = value => new Vector3(...value).normalize();

export function blendConditions(from, to, amount) {
  const result = {};
  for (const key of colorKeys) result[key] = new Color(from[key]).lerp(new Color(to[key]), amount);
  for (const key of valueKeys) result[key] = from[key] + (to[key] - from[key]) * amount;
  const start = Array.isArray(from.direction) ? sunDirection(from.direction) : from.direction;
  const end = Array.isArray(to.direction) ? sunDirection(to.direction) : to.direction;
  result.direction = start.clone().lerp(end, amount).normalize();
  return result;
}

const backdropVertex = `
  varying vec3 worldPoint;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    worldPoint = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const noise = `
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
`;

const skyFragment = `
  varying vec3 worldPoint;
  uniform vec3 zenith;
  uniform vec3 horizon;
  uniform vec3 cloudTint;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float stars;
  ${noise}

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
`;

const waterFragment = `
  varying vec3 worldPoint;
  uniform vec3 waterTint;
  uniform vec3 horizon;
  uniform vec3 sunTint;
  uniform vec3 sunDirection;
  uniform float elapsed;
  uniform float practical;
  ${noise}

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

export function createAtmosphere(scene, detailed) {
  const shared = {
    horizon: { value: new Color() }, sunTint: { value: new Color() },
    sunDirection: { value: new Vector3() }, elapsed: { value: 0 },
  };
  const sky = new Mesh(new SphereGeometry(205, 24, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false,
    uniforms: { ...shared, zenith: { value: new Color() }, cloudTint: { value: new Color() }, stars: { value: 0 } },
    defines: { CLOUD_DETAIL: detailed ? 1 : 0 }, vertexShader: backdropVertex, fragmentShader: skyFragment,
  }));
  const water = new Mesh(new PlaneGeometry(430, 280), new ShaderMaterial({
    uniforms: { ...shared, waterTint: { value: new Color() }, practical: { value: 0 } },
    defines: { CLOUD_DETAIL: 0 }, vertexShader: backdropVertex, fragmentShader: waterFragment,
  }));
  sky.renderOrder = -10;
  water.rotation.x = -Math.PI/2;
  water.position.set(0, -.69, -14);
  scene.add(sky, water);
  return {
    update(state, elapsed) {
      shared.elapsed.value = elapsed;
      shared.horizon.value.copy(state.horizon);
      shared.sunTint.value.copy(state.sun);
      shared.sunDirection.value.copy(state.direction);
      sky.material.uniforms.zenith.value.copy(state.zenith);
      sky.material.uniforms.cloudTint.value.copy(state.cloud);
      sky.material.uniforms.stars.value = state.stars;
      water.material.uniforms.waterTint.value.copy(state.water);
      water.material.uniforms.practical.value = state.practical;
    },
  };
}
