import {
  ACESFilmicToneMapping, DirectionalLight, DoubleSide, HemisphereLight, MathUtils,
  OrthographicCamera, PCFShadowMap, PerspectiveCamera, PMREMGenerator, PointLight, Scene, Spherical, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { rooms } from './catalog.js';

const anchors = new Map(rooms.map(({ id, anchor }) => [id, new Vector3(...anchor)]));
const roomLights = [[-4.7, 2.0, 2.4], [-.15, 2.1, .25], [4.9, 1.6, -2.7], [6.2, 1.4, 2.8]];
const roomViews = {
  living: { eye: [-4.14, 1.44, 4.10], look: [-4.8, .93, 1.45] },
  dining: { eye: [1.53, 1.46, 2.63], look: [-.42, 1.06, -.72] },
  bedroom: { eye: [5.88, 1.39, -.73], look: [4.56, 1.04, -3.51] },
  terrace: { eye: [6.57, 1.47, 4.24], look: [5.41, 1.13, .92] },
};
const perspectives = {
  day: { exposure: 1.19, bake: 1.19, fill: 1.18, practical: 4.2 },
  dusk: { exposure: 1.02, bake: 1.11, fill: .96, practical: 9.5 },
  night: { exposure: .86, bake: .53, fill: .46, practical: 19 },
};

export async function createViewer(host, modelUrl, onMarkers, onFailure) {
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const constrained = compact || (navigator.hardwareConcurrency ?? 8) < 6 || (navigator.deviceMemory ?? 8) < 4;
  const pixelBudget = constrained ? 1_400_000 : 3_000_000;
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  renderer.domElement.setAttribute('aria-hidden', 'true');

  let model;
  try {
    const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(modelUrl);
    model = gltf.scene;
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }
  host.append(renderer.domElement);

  const scene = new Scene();
  const environmentScene = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(environmentScene, .022, .1, 60, { size: constrained ? 32 : 64 });
  scene.environment = environment.texture;
  scene.environmentIntensity = .34;
  environmentScene.dispose();
  pmrem.dispose();
  const camera = new OrthographicCamera(-10, 10, 6, -6, .1, 90);
  const interiorCamera = new PerspectiveCamera(50, 1, .04, 90);
  const homeView = new Spherical(26, 1.01, -.47);
  const offset = homeView.clone();
  const home = new Vector3(0, .48, 0);
  const target = home.clone();
  const project = new Vector3();
  const sunlight = new DirectionalLight(0xffdfbc, 1.65);
  sunlight.position.set(-5, 8, 10);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.setScalar(constrained ? 768 : 1536);
  sunlight.shadow.camera.left = -11;
  sunlight.shadow.camera.right = 11;
  sunlight.shadow.camera.top = 9;
  sunlight.shadow.camera.bottom = -9;
  sunlight.shadow.normalBias = .035;
  sunlight.shadow.bias = -.0002;
  const bakedMaterials = new Set();
  model.traverse(node => {
    if (!node.isMesh) return;
    const material = node.material;
    const baked = material.name.endsWith('[Baked]') && material.emissiveMap;
    node.castShadow = !material.transparent;
    node.receiveShadow = !baked;
    if (baked) {
      bakedMaterials.add(material);
      material.emissiveIntensity = 1.11;
      material.onBeforeCompile = shader => {
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <emissivemap_fragment>', `
            #include <emissivemap_fragment>
            totalEmissiveRadiance *= diffuseColor.rgb;
          `)
          .replace('#include <lights_fragment_end>', `
            #include <lights_fragment_end>
            reflectedLight.directDiffuse *= 0.10;
            reflectedLight.indirectDiffuse *= 0.16;
          `);
      };
      material.customProgramCacheKey = () => 'maison-diffuse-lightmap';
    } else if (material.name.startsWith('Olive leaf')) {
      material.side = DoubleSide;
    }
  });
  renderer.shadowMap.enabled = !bakedMaterials.size;
  const fill = new HemisphereLight(0xaec5e8, 0x493524, .96);
  scene.add(model, sunlight, fill);
  const practicals = roomLights.map(position => {
    const light = new PointLight(0xffb66c, 9.5, 4.1);
    light.position.set(...position);
    scene.add(light);
    return light;
  });

  let frame = 0;
  let transition = 0;
  let finishFlight;
  let width = 1;
  let height = 1;
  let zoom = 1;
  let slowFrames = 0;
  let lastSample = 0;
  let nativeRatio = 1;
  let interactionEnd;
  let moving = false;
  let inside = false;
  let destroyed = false;

  function pixelRatio(ratio) {
    if (Math.abs(renderer.getPixelRatio() - ratio) < .06) return;
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
  }

  function trackMotion() {
    moving = true;
    clearTimeout(interactionEnd);
    interactionEnd = setTimeout(() => {
      moving = false;
      lastSample = slowFrames = 0;
      pixelRatio(nativeRatio);
      queueRender();
    }, 150);
  }

  function render(now) {
    frame = 0;
    if (destroyed || !host.clientWidth || !host.clientHeight) return;
    camera.position.setFromSpherical(offset).add(target);
    camera.lookAt(target);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    renderer.render(scene, inside ? interiorCamera : camera);
    if (moving && lastSample) {
      const elapsed = now - lastSample;
      slowFrames = elapsed > 29 && elapsed < 90 ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames >= 4) {
        pixelRatio(Math.max(.85, nativeRatio * .74));
        slowFrames = 0;
      }
    }
    lastSample = now;
    onMarkers(Array.from(anchors, ([id, anchor]) => {
      project.copy(anchor).project(camera);
      return { id, x: (project.x + 1) * 50, y: (1 - project.y) * 50 };
    }));
  }

  function queueRender() {
    if (!frame && !destroyed) frame = requestAnimationFrame(render);
  }

  function resize() {
    if (!host.clientWidth || !host.clientHeight || destroyed) return;
    width = host.clientWidth;
    height = host.clientHeight;
    const aspect = width / height;
    interiorCamera.aspect = aspect;
    interiorCamera.updateProjectionMatrix();
    nativeRatio = Math.min(devicePixelRatio, 2.35, Math.sqrt(pixelBudget / (width * height)));
    renderer.setPixelRatio(nativeRatio);
    const halfWidth = Math.max(9.62, aspect * 5.85);
    camera.left = -halfWidth;
    camera.right = halfWidth;
    camera.top = halfWidth / aspect;
    camera.bottom = -camera.top;
    renderer.setSize(width, height, false);
    queueRender();
  }

  function contextLoss(event) {
    event.preventDefault();
    onFailure();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  renderer.domElement.addEventListener('webglcontextlost', contextLoss);
  resize();

  function cancelFlight() {
    cancelAnimationFrame(transition);
    finishFlight?.();
    finishFlight = undefined;
  }

  return {
    redraw: queueRender,
    rotate(dx, dy) {
      trackMotion();
      offset.theta -= dx * .006;
      offset.phi = MathUtils.clamp(offset.phi - dy * .005, .43, 1.26);
      queueRender();
    },
    zoom(delta) {
      trackMotion();
      zoom = MathUtils.clamp(zoom * Math.exp(-delta * .0011), .76, 1.65);
      queueRender();
    },
    reset() {
      cancelFlight();
      inside = false;
      target.copy(home);
      offset.copy(homeView);
      zoom = 1;
      queueRender();
    },
    setTimeOfDay(mode) {
      const mood = perspectives[mode] || perspectives.dusk;
      renderer.toneMappingExposure = mood.exposure;
      fill.intensity = mood.fill;
      for (const material of bakedMaterials) material.emissiveIntensity = mood.bake;
      for (const light of practicals) light.intensity = mood.practical;
      queueRender();
    },
    flyTo(id, duration) {
      const anchor = anchors.get(id);
      const path = roomViews[id];
      if (!anchor || !path || !duration || destroyed) return Promise.resolve();
      cancelFlight();
      inside = false;
      const from = target.clone();
      const fromZoom = zoom;
      const start = performance.now();
      const eye = new Vector3(...path.eye);
      const look = new Vector3(...path.look);
      const aligned = new Vector3().setFromSpherical(offset).add(anchor);
      const point = new Vector3();
      const turn = .36;
      const switchZoom = 1.62;
      const startFov = MathUtils.radToDeg(2*Math.atan(camera.top/(switchZoom*offset.radius)));

      return new Promise(resolve => {
        finishFlight = resolve;
        function advance(now) {
          if (destroyed) { resolve(); return; }
          const t = Math.min(1, (now - start) / duration);
          if (t < turn) {
            const f = t/turn;
            const eased = f*f*(3-2*f);
            target.lerpVectors(from, anchor, eased);
            zoom = MathUtils.lerp(fromZoom, switchZoom, eased);
          } else {
            const f = (t-turn)/(1-turn);
            const eased = f*f*(3-2*f);
            inside = true;
            interiorCamera.position.lerpVectors(aligned, eye, eased);
            point.lerpVectors(anchor,look,eased);
            interiorCamera.lookAt(point);
            interiorCamera.fov = MathUtils.lerp(startFov, 51, eased);
            interiorCamera.updateProjectionMatrix();
          }
          trackMotion();
          render(now);
          if (t < 1) transition = requestAnimationFrame(advance);
          else cancelFlight();
        }
        transition = requestAnimationFrame(advance);
      });
    },
    destroy() {
      destroyed = true;
      clearTimeout(interactionEnd);
      cancelFlight();
      environment.dispose();
      sunlight.shadow.map?.dispose();
      cancelAnimationFrame(frame);
      observer.disconnect();
      const geometries = new Set();
      const materials = new Set();
      const textures = new Set();
      model.traverse(node => {
        if (node.geometry) geometries.add(node.geometry);
        if (node.material) for (const material of [node.material].flat()) materials.add(material);
      });
      for (const material of materials) {
        for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
        material.dispose();
      }
      for (const texture of textures) {
        texture.image?.close?.();
        texture.dispose();
      }
      for (const geometry of geometries) geometry.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', contextLoss);
      renderer.domElement.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
