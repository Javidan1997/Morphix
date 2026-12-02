import {
  ACESFilmicToneMapping, DirectionalLight, Fog, HemisphereLight, MathUtils, PCFShadowMap, PerspectiveCamera,
  PMREMGenerator, PointLight, Scene, Spherical, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { blendConditions, conditions, createAtmosphere } from './tower-atmosphere.js';
import { createTower, residencePoint } from './tower-architecture.js';

const ease = value => value * value * (3 - 2 * value);
const overviewTarget = new Vector3(0, 20.8, 0);
const dollyPosition = residencePoint.clone().add(new Vector3(.55, .06, 2.4));
const dollyTarget = residencePoint.clone().add(new Vector3(-.20, -.08, -2.7));

export function createTowerViewer(host, mode, options) {
  const renderer = new WebGLRenderer({ alpha: false, antialias: true, powerPreference: 'high-performance' });
  const canvas = renderer.domElement;
  const scene = new Scene();
  const camera = new PerspectiveCamera(42, 1, .12, 360);
  scene.fog = new Fog(0x486080, 75, 225);
  const mobile = matchMedia('(max-width: 760px)');
  const coarse = matchMedia('(pointer: coarse)').matches;
  const reduced = options.reduced;
  const modest = coarse || mobile.matches || (navigator.hardwareConcurrency ?? 8) < 6;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.13;
  const shadows = !mobile.matches && !coarse;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const ambient = new HemisphereLight(0xc7ddff, 0x65513c, 1.25);
  const sun = new DirectionalLight(0xffe0b1, 2.4);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(modest ? 768 : 1024, modest ? 768 : 1024);
  sun.shadow.camera.left = -35;
  sun.shadow.camera.right = 35;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  sun.shadow.camera.far = 155;
  sun.shadow.bias = -.0003;
  sun.shadow.normalBias = .08;
  sun.target.position.set(0,20,0);
  const fixtures = [[-5,2.15,8.4], [4.6,2.4,8.8], [.20,residencePoint.y - .7,5.72]].map(([x,y,z]) => {
    const light = new PointLight(0xffad68, 0, 11, 2);
    light.position.set(x,y,z);
    return light;
  });
  scene.add(ambient, sun, sun.target, ...fixtures);

  const studio = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(studio, .022, .1, 60, { size: modest ? 32 : 64 });
  scene.environment = environment.texture;
  scene.environmentIntensity = .42;
  studio.dispose();
  pmrem.dispose();

  const sky = createAtmosphere(scene, !modest);
  const tower = createTower(scene);
  const orbit = new Spherical(73, Math.PI / 2 - .045, .38);
  const origin = new Vector3();
  const target = overviewTarget.clone();
  const marker = new Vector3();
  let width = 0;
  let height = 0;
  let visible = true;
  let inViewport = true;
  let frame = 0;
  let disposed = false;
  let lastDraw = 0;
  let time = blendConditions(conditions[mode], conditions[mode], 1);
  let lighting;
  let lastShadow = 0;
  let flight;
  let entering = false;
  const started = performance.now();

  function applyTime(now = performance.now(), force = false) {
    ambient.color.copy(time.ambient);
    ambient.groundColor.copy(time.floor);
    ambient.intensity = time.fill;
    sun.color.copy(time.sun);
    sun.intensity = time.direct;
    sun.position.copy(time.direction).multiplyScalar(71).add(sun.target.position);
    scene.environmentIntensity = .19 + time.fill*.17;
    scene.fog.color.copy(time.horizon).multiplyScalar(.68);
    if (shadows && (force || now-lastShadow > 115)) {
      renderer.shadowMap.needsUpdate = true;
      lastShadow = now;
    }
    fixtures.forEach((light, index) => { light.intensity = time.practical * (index === 2 ? 8.0 : 33.0); });
    tower.update(time);
  }

  function resetCamera() {
    orbit.radius = mobile.matches ? 78 : 81;
    orbit.phi = Math.PI/2 - .046;
    orbit.theta = mobile.matches ? .31 : .39;
    camera.position.setFromSpherical(orbit).add(overviewTarget);
    target.copy(overviewTarget);
    camera.lookAt(target);
    entering = false;
  }

  function tick(now) {
    frame = 0;
    if (!visible || !inViewport || disposed || document.hidden || !width) return;
    if (!flight && !lighting && now - lastDraw < (modest ? 48 : 30)) {
      if (!reduced()) schedule();
      return;
    }
    if (lighting) {
      const progress = Math.min(1, (now - lighting.start) / 1250);
      time = blendConditions(lighting.from, lighting.to, ease(progress));
      applyTime(now, progress >= 1);
      if (progress >= 1) lighting = null;
    }
    if (flight) {
      const progress = Math.min(1, (now - flight.start) / 1050);
      const momentum = ease(progress);
      camera.position.lerpVectors(flight.position, dollyPosition, momentum);
      target.lerpVectors(flight.target, dollyTarget, momentum);
      camera.lookAt(target);
      const shift = Math.round(width * (mobile.matches ? 0 : .134) * (1 - momentum));
      camera.setViewOffset(width,height,-shift,0,width,height);
      if (progress >= 1) {
        flight.resolve();
        flight = null;
      }
    }
    sky.update(time, reduced() ? 0 : (now-started)/1000);
    renderer.render(scene, camera);
    lastDraw = now;
    marker.copy(residencePoint).project(camera);
    options.onMarker((marker.x + 1)*50, (1-marker.y)*50);
    if (!reduced() || flight || lighting) schedule();
  }

  function schedule() {
    if (!frame && visible && inViewport && !disposed && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (!host.clientWidth || !host.clientHeight) return;
    width = host.clientWidth;
    height = host.clientHeight;
    const budget = modest ? 760_000 : 1_650_000;
    renderer.setPixelRatio(Math.min(devicePixelRatio, modest ? 1.6 : 1.85, Math.sqrt(budget/(width*height))));
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.fov = mobile.matches ? 42 : 41;
    camera.setViewOffset(width,height,mobile.matches ? 0 : -Math.round(width*.134),0,width,height);
    camera.updateProjectionMatrix();
    lastDraw = 0;
    schedule();
  }

  function cancelFlight() {
    if (!flight) return;
    flight.resolve();
    flight = null;
  }

  const observer = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(entries => {
    inViewport = entries[0].isIntersecting;
    if (inViewport) schedule();
  });
  observer.observe(host);
  intersection.observe(host);
  function loss(event) { event.preventDefault(); options.onFailure(); }
  canvas.addEventListener('webglcontextlost',loss);
  document.addEventListener('visibilitychange',schedule);
  canvas.setAttribute('aria-hidden','true');
  host.append(canvas);
  resetCamera();
  applyTime(performance.now(), true);
  resize();
  return {
    setMode(next) {
      if (!conditions[next]) return;
      if (reduced() || !visible) {
        time = blendConditions(conditions[next], conditions[next], 1);
        lighting = null;
        applyTime(performance.now(), true);
      } else lighting = { from: time, to: conditions[next], start: performance.now() };
      lastDraw = 0;
      schedule();
    },
    orbit(dx) {
      if (entering) return;
      orbit.theta = MathUtils.clamp(orbit.theta - dx*.004, -.75, .80);
      origin.setFromSpherical(orbit).add(overviewTarget);
      camera.position.copy(origin);
      camera.lookAt(target);
      lastDraw = 0;
      schedule();
    },
    approach() {
      if (!visible || !inViewport || reduced()) return Promise.resolve();
      cancelFlight();
      entering = true;
      return new Promise(resolve => {
        flight = { start: performance.now(), position: camera.position.clone(), target: target.clone(), resolve };
        schedule();
      });
    },
    show(active) {
      visible = active;
      cancelFlight();
      if (active) {
        resetCamera();
        resize();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    destroy() {
      disposed = true;
      cancelFlight();
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange',schedule);
      canvas.removeEventListener('webglcontextlost',loss);
      sun.shadow.map?.dispose();
      environment.dispose();
      const geometries = new Set();
      const materials = new Set();
      const maps = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      for (const material of materials) {
        if (material.map) maps.add(material.map);
        material.dispose();
      }
      for (const geometry of geometries) geometry.dispose();
      for (const map of maps) map.dispose();
      canvas.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
