import {
  ACESFilmicToneMapping, Color, DirectionalLight, Fog, HemisphereLight, MathUtils, PCFShadowMap, PerspectiveCamera,
  PMREMGenerator, PointLight, Scene, Spherical, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { blendConditions, conditions, createAtmosphere } from './tower-atmosphere.js';
import { createTower, residencePoints } from './tower-architecture.js';
import { createWaterfrontLife } from './tower-life.js';
import { installCaptureStudio, isCaptureMode } from './capture-director.js';
import { createResidenceModel } from './residence-models.js';

const ease = value => value * value * (3 - 2 * value);
const overviewTarget = new Vector3(0, 18.5, 0);
const shortestAngle = (from, to) => MathUtils.euclideanModulo(to - from + Math.PI, 2*Math.PI) - Math.PI;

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
  renderer.toneMappingExposure = 1.10;
  const shadows = !mobile.matches && !coarse;
  renderer.shadowMap.enabled = shadows;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const ambient = new HemisphereLight(0xc7ddff, 0x65513c, 1.25);
  const sun = new DirectionalLight(0xffe0b1, 2.4);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(modest ? 768 : 1536, modest ? 768 : 1536);
  sun.shadow.camera.left = -35;
  sun.shadow.camera.right = 35;
  sun.shadow.camera.top = 32;
  sun.shadow.camera.bottom = -32;
  sun.shadow.camera.far = 155;
  sun.shadow.bias = -.0003;
  sun.shadow.normalBias = .08;
  sun.target.position.set(0,20,0);
  const fixtures = [[-5,2.15,8.4], [4.6,2.4,8.8], ...Object.values(residencePoints).map(point => [
    point.x, point.y - .66, point.z - .35,
  ])].map(([x,y,z]) => {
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
  const waterfront = createWaterfrontLife(scene, modest && !isCaptureMode(location));
  const orbit = new Spherical();
  const goal = new Spherical();
  const target = overviewTarget.clone();
  const marker = new Vector3();
  const projected = Object.fromEntries(Object.keys(residencePoints).map(id => [id, { x: 0, y: 0 }]));
  let width = 0;
  let height = 0;
  let visible = true;
  let inViewport = true;
  let frame = 0;
  let disposed = false;
  let lastDraw = 0;
  let lastTick = 0;
  let moving = false;
  let selected = options.selected;
  let time = blendConditions(conditions[mode], conditions[mode], 1);
  let lighting;
  let lastShadow = 0;
  let flight;
  let entering = false;
  let capturing = false;
  let captureStudio;
  const started = performance.now();

  function applyTime(now = performance.now(), force = false) {
    ambient.color.copy(time.ambient);
    ambient.groundColor.copy(time.floor);
    ambient.intensity = time.fill;
    sun.color.copy(time.sun);
    sun.intensity = time.direct;
    sun.position.copy(time.direction).multiplyScalar(71).add(sun.target.position);
    scene.environmentIntensity = .24 + time.fill*.19;
    scene.fog.color.copy(time.horizon).multiplyScalar(.68);
    if (shadows && (force || now-lastShadow > 115)) {
      renderer.shadowMap.needsUpdate = true;
      lastShadow = now;
    }
    fixtures.forEach((light, index) => { light.intensity = time.practical * (index > 1 ? 6.1 : 30); });
    tower.update(time, selected);
  }

  function frameCamera(shift = 1) {
    const offset = mobile.matches ? 0 : Math.round(width*.134*shift);
    camera.setViewOffset(width, height, -offset, 0, width, height);
  }

  function positionCamera() {
    camera.position.setFromSpherical(orbit).add(overviewTarget);
    target.copy(overviewTarget);
    camera.lookAt(target);
  }

  function resetCamera(immediately = false) {
    goal.set(mobile.matches ? 94 : 112, Math.PI/2 - .23, orbit.theta + shortestAngle(orbit.theta, mobile.matches ? .31 : .39));
    moving = !immediately;
    if (immediately) {
      orbit.copy(goal);
      positionCamera();
    }
    if (width) frameCamera();
    entering = false;
  }

  function tick(now) {
    frame = 0;
    if (capturing || !visible || !inViewport || disposed || document.hidden || !width) return;
    const motion = moving || flight || lighting;
    if (!motion && now - lastDraw < (modest ? 53 : 35)) {
      if (!reduced()) schedule();
      return;
    }
    if (motion && !reduced() && modest && lastDraw && now - lastDraw < 29) {
      schedule();
      return;
    }
    const seconds = Math.min(.22, (now - lastTick)/1000);
    lastTick = now;
    if (moving && !flight) {
      const settled = Math.abs(goal.theta-orbit.theta) < .0007 && Math.abs(goal.phi-orbit.phi) < .0007 && Math.abs(goal.radius-orbit.radius) < .036;
      if (reduced() || settled) {
        orbit.copy(goal);
        moving = false;
      } else {
        orbit.theta = MathUtils.damp(orbit.theta, goal.theta, 10.5, seconds);
        orbit.phi = MathUtils.damp(orbit.phi, goal.phi, 10.5, seconds);
        orbit.radius = MathUtils.damp(orbit.radius, goal.radius, 10.5, seconds);
      }
      positionCamera();
    }
    if (lighting) {
      const progress = Math.min(1, (now - lighting.start) / 1250);
      time = blendConditions(lighting.from, lighting.to, ease(progress));
      applyTime(now, progress >= 1);
      if (progress >= 1) lighting = null;
    }
    if (flight) {
      const progress = Math.min(1, (now - flight.start) / 1470);
      const momentum = ease(progress);
      const angle = flight.theta + shortestAngle(flight.theta, .11) * ease(Math.min(1, progress*1.45));
      const radius = MathUtils.lerp(flight.radius, 2.45, momentum);
      const elevation = MathUtils.lerp(flight.elevation, .115, momentum);
      camera.position.set(Math.sin(angle)*radius, elevation, Math.cos(angle)*radius).add(flight.point);
      target.lerpVectors(overviewTarget, flight.focus, ease(Math.min(1, progress*1.22)));
      camera.lookAt(target);
      frameCamera(1 - momentum);
      if (progress >= 1) {
        flight.resolve();
        flight = null;
      }
    }
    const elapsed = reduced() ? 0 : (now-started)/1000;
    sky.update(time, elapsed);
    waterfront.update(time, elapsed);
    renderer.render(scene, camera);
    lastDraw = now;
    for (const [id, point] of Object.entries(residencePoints)) {
      const angle = entering ? .11 : orbit.theta;
      marker.set(point.x + Math.sin(angle)*5.1, point.y, Math.cos(angle)*point.z).project(camera);
      projected[id].x = (marker.x + 1)*50;
      projected[id].y = (1-marker.y)*50;
    }
    options.onMarkers(projected);
    if (!reduced() || flight || lighting || moving) schedule();
  }

  function schedule() {
    if (!capturing && !frame && visible && inViewport && !disposed && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function resize() {
    if (capturing || !host.clientWidth || !host.clientHeight) return;
    width = host.clientWidth;
    height = host.clientHeight;
    const budget = modest ? 920_000 : 2_050_000;
    renderer.setPixelRatio(Math.min(devicePixelRatio, modest ? 1.8 : 2, Math.sqrt(budget/(width*height))));
    renderer.setSize(width,height,false);
    camera.aspect = width/height;
    camera.fov = mobile.matches ? 44 : 45;
    frameCamera();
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
  resetCamera(true);
  applyTime(performance.now(), true);
  resize();
  // Separate capture camera: the live orbit, target and storefront controls are preserved.
  if (isCaptureMode(location)) {
    const captureCamera = new PerspectiveCamera(45, 1, .12, 360);
    let liveTime, liveRatio, liveWidth, liveHeight, liveExposure, roomCapture;
    function makeRoomCapture(id) {
      const {root,family}=createResidenceModel(id);
      const loft=family==='loft', room=new Scene();
      room.background=new Color(loft?0x302823:0xc9c2b5);
      room.environment=environment.texture;
      room.environmentIntensity=loft?.35:.62;
      const fill=new HemisphereLight(loft?0xb8c6db:0xf1e9de,loft?0x563b31:0xb39b7b,loft?1.10:1.45);
      const light=new DirectionalLight(loft?0xffce9a:0xfff0d4,loft?2.05:3.45);
      light.position.set(-5,9,9);light.castShadow=shadows;
      light.shadow.mapSize.setScalar(1536);
      Object.assign(light.shadow.camera,{left:-10,right:10,top:8,bottom:-8,near:.25,far:32});
      light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.023;
      const edge=new DirectionalLight(loft?0x8da8c7:0xd6e9f5,loft?.65:.82);edge.position.set(7,5,-5);
      room.add(root,fill,light,edge);
      if(loft)for(const [x,y,z,power] of [[-4.92,2.2,-2.93,7],[-1.6,2.55,0,9],[3.4,2.45,.43,12]]) {
        const point=new PointLight(0xffb16b,power,5,2);point.position.set(x,y,z);room.add(point);
      }
      renderer.shadowMap.needsUpdate=true;
      return {room,root,light,id,exposure:loft?1.18:1.21};
    }
    function disposeRoomCapture() {
      if(!roomCapture)return;
      const geometries=new Set(),materials=new Set(),textures=new Set();
      roomCapture.root.traverse(obj=>{if(obj.geometry)geometries.add(obj.geometry);if(obj.material)materials.add(obj.material);});
      for(const material of materials){for(const value of Object.values(material))if(value?.isTexture)textures.add(value);material.dispose();}
      for(const geo of geometries)geo.dispose();
      for(const tex of textures)tex.dispose();
      roomCapture.light.shadow.map?.dispose();
      roomCapture=null;
    }
    captureStudio = installCaptureStudio({
      begin({ width: w, height: h }) {
        if (disposed || !visible || flight || entering || capturing) throw new Error('Return to the tower and wait for its camera to settle.');
        if (w > renderer.capabilities.maxTextureSize || h > renderer.capabilities.maxTextureSize) throw new Error('Capture dimensions exceed GPU limits.');
        liveTime = time;
        liveRatio = renderer.getPixelRatio();
        liveWidth = width;
        liveHeight = height;
        liveExposure=renderer.toneMappingExposure;
        capturing = true;
        cancelAnimationFrame(frame);
        frame = 0;
        try {
          renderer.setPixelRatio(1);
          renderer.setSize(w, h, false);
          captureCamera.aspect = w / h;
        } catch (error) {
          restoreCapture();
          throw error;
        }
      },
      renderFrame(pose) {
        if (disposed || !visible || renderer.getContext().isContextLost()) throw new Error('Capture interrupted: tower hidden or WebGL context lost.');
        captureCamera.position.set(...pose.eye);
        captureCamera.lookAt(...pose.look);
        captureCamera.fov = pose.fov;
        captureCamera.updateProjectionMatrix();
        if(pose.scene!=='tower'){
          if(!roomCapture||roomCapture.id!==pose.scene){disposeRoomCapture();roomCapture=makeRoomCapture(pose.scene);}
          renderer.toneMappingExposure=roomCapture.exposure;
          renderer.render(roomCapture.room,captureCamera);
          return canvas;
        }
        time = blendConditions(conditions[pose.mode], conditions[pose.mode], 1);
        applyTime(pose.time * 1000, true);
        sky.update(time, pose.time);
        waterfront.update(time, pose.time);
        renderer.render(scene, captureCamera);
        return canvas;
      },
      end: restoreCapture,
    });
    function restoreCapture() {
      if (!capturing) return;
      capturing = false;
      disposeRoomCapture();
      if (disposed) return;
      renderer.toneMappingExposure=liveExposure;
      time = liveTime;
      applyTime(performance.now(), true);
      renderer.setPixelRatio(liveRatio);
      renderer.setSize(liveWidth, liveHeight, false);
      lastTick = performance.now();
      lastDraw = 0;
      resize();
    }
  }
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
    select(id) {
      if (selected === id) return;
      selected = id;
      tower.update(time, selected);
      lastDraw = 0;
      schedule();
    },
    orbit(dx, dy) {
      if (entering) return;
      goal.theta -= dx*.006;
      goal.phi = MathUtils.clamp(goal.phi - dy*.0045, .88, 1.74);
      moving = true;
      lastDraw = 0;
      schedule();
    },
    zoom(delta) {
      if (entering) return;
      goal.radius = MathUtils.clamp(goal.radius * Math.exp(delta*.001), mobile.matches ? 33 : 30, 145);
      moving = true;
      lastDraw = 0;
      schedule();
    },
    reset() {
      if (entering) return;
      resetCamera();
      lastDraw = 0;
      schedule();
    },
    approach(id) {
      const point = residencePoints[id];
      if (!point || !visible || !inViewport || reduced()) return Promise.resolve();
      cancelFlight();
      entering = true;
      const relative = camera.position.clone().sub(point);
      return new Promise(resolve => {
        flight = {
          start: performance.now(), point, theta: Math.atan2(relative.x, relative.z),
          radius: Math.hypot(relative.x, relative.z), elevation: relative.y,
          focus: point.clone().add(new Vector3(-.15, -.04, -2.8)), resolve,
        };
        schedule();
      });
    },
    show(active) {
      visible = active;
      captureStudio?.setVisible(active);
      cancelFlight();
      if (active) {
        entering = false;
        positionCamera();
        resize();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    },
    destroy() {
      disposed = true;
      captureStudio?.destroy();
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


