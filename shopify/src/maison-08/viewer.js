import {
  ACESFilmicToneMapping, DirectionalLight, DoubleSide, HemisphereLight, MathUtils,
  OrthographicCamera, PCFShadowMap, PMREMGenerator, PointLight, Scene, Spherical, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { rooms } from './catalog.js';

const anchors = new Map(rooms.map(({ id, anchor }) => [id, new Vector3(...anchor)]));
const roomLights = [[-4.7, 2.0, 2.4], [-.15, 2.1, .25], [4.9, 1.6, -2.7], [6.2, 1.4, 2.8]];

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
  let hasBakedLighting = false;
  model.traverse(node => {
    if (!node.isMesh) return;
    const material = node.material;
    const baked = material.name.endsWith('[Baked]') && material.emissiveMap;
    node.castShadow = !material.transparent;
    node.receiveShadow = !baked;
    if (baked) {
      hasBakedLighting = true;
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
  renderer.shadowMap.enabled = !hasBakedLighting;
  scene.add(model, sunlight, new HemisphereLight(0xaec5e8, 0x493524, 1.05));
  for (const position of roomLights) {
    const light = new PointLight(0xffb66c, 9.5, 4.1);
    light.position.set(...position);
    scene.add(light);
  }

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
    renderer.render(scene, camera);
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
      target.copy(home);
      offset.copy(homeView);
      zoom = 1;
      queueRender();
    },
    flyTo(id, duration) {
      const anchor = anchors.get(id);
      if (!anchor || !duration || destroyed) return Promise.resolve();
      cancelFlight();
      const from = target.clone();
      const fromZoom = zoom;
      const start = performance.now();
      return new Promise(resolve => {
        finishFlight = resolve;
        function advance(now) {
          if (destroyed) { resolve(); return; }
          const t = Math.min(1, (now - start) / duration);
          const progress = t * t * (3 - 2 * t);
          target.lerpVectors(from, anchor, progress);
          zoom = MathUtils.lerp(fromZoom, 2.1, progress);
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
