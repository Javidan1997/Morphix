import {
  ACESFilmicToneMapping, AmbientLight, DirectionalLight, HemisphereLight, MathUtils,
  OrthographicCamera, PCFShadowMap, PointLight, Scene, Spherical, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { rooms } from './catalog.js';

const anchors = new Map(rooms.map(({ id, anchor }) => [id, new Vector3(...anchor)]));
const roomLights = [[-4.7, 2.0, 2.4], [-.15, 2.1, .25], [4.9, 1.6, -2.7], [6.2, 1.4, 2.8]];

export async function createViewer(host, modelUrl, onMarkers, onFailure) {
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const constrained = compact || (navigator.hardwareConcurrency ?? 8) < 6 || (navigator.deviceMemory ?? 8) < 4;
  const ceiling = Math.min(devicePixelRatio, constrained ? 1.15 : 1.6);
  const renderer = new WebGLRenderer({ alpha: true, antialias: !constrained, powerPreference: constrained ? 'low-power' : 'high-performance' });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(ceiling);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.03;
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
  const camera = new OrthographicCamera(-10, 10, 6, -6, .1, 90);
  const offset = new Spherical(26, .97, -.43);
  const home = new Vector3(0, .48, 0);
  const target = home.clone();
  const project = new Vector3();
  const sunlight = new DirectionalLight(0xffdfb5, 2.05);
  sunlight.position.set(-5, 12, 7);
  sunlight.castShadow = true;
  sunlight.shadow.mapSize.setScalar(constrained ? 768 : 1536);
  sunlight.shadow.camera.left = -11;
  sunlight.shadow.camera.right = 11;
  sunlight.shadow.camera.top = 9;
  sunlight.shadow.camera.bottom = -9;
  sunlight.shadow.normalBias = .035;
  sunlight.shadow.bias = -.0002;
  model.traverse(node => {
    if (node.isMesh) {
      node.castShadow = true;
      node.receiveShadow = true;
    }
  });
  scene.add(model, sunlight, new AmbientLight(0xffffff, .2), new HemisphereLight(0xc8d7f0, 0x62492d, .92));
  for (const position of roomLights) {
    const light = new PointLight(0xffb66c, 18, 5.6);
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
  let renderCount = 0;
  let destroyed = false;

  function render() {
    frame = 0;
    if (destroyed || !host.clientWidth || !host.clientHeight) return;
    camera.position.setFromSpherical(offset).add(target);
    camera.lookAt(target);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    const start = performance.now();
    renderer.render(scene, camera);
    if (++renderCount > 5 && performance.now() - start > 22) slowFrames++;
    else slowFrames = Math.max(0, slowFrames - 1);
    if (slowFrames >= 5 && renderer.getPixelRatio() > .85) {
      renderer.setPixelRatio(.85);
      renderer.setSize(width, height, false);
      slowFrames = 0;
    }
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
    const halfWidth = Math.max(9.3, aspect * 5.2);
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
      offset.theta -= dx * .006;
      offset.phi = MathUtils.clamp(offset.phi - dy * .005, .43, 1.26);
      queueRender();
    },
    zoom(delta) {
      zoom = MathUtils.clamp(zoom * Math.exp(-delta * .0011), .76, 1.65);
      queueRender();
    },
    reset() {
      cancelFlight();
      target.copy(home);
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
          render();
          if (t < 1) transition = requestAnimationFrame(advance);
          else cancelFlight();
        }
        transition = requestAnimationFrame(advance);
      });
    },
    destroy() {
      destroyed = true;
      cancelFlight();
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
