// The live pergola in the "build their own quote" panel. It uses the same
// parametric geometry as /pergola-configurator, on a transparent canvas so the
// panel colour is the backdrop. Loaded when the panel is near the screen.
//
// It draws only while something moves, and stops when scrolled out of view.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { FINISHES, SLIDING_OPEN_MAX, normalizeConfig } from "../pergola/configModel.js";
import { applyDynamic, bladeGeometry, buildPergola, disposePergola } from "../pergola/viewer/buildPergola.js";

const DEPTH = 3.6;
const HEIGHT = 2.6;
const INTRO_MS = 2600;
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOut = (t) => 1 - Math.pow(1 - clamp01(t), 3);
const easeInOut = (t) => ((t = clamp01(t)) < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mix = THREE.MathUtils.lerp;
const color = (hex) => new THREE.Color(hex);
const finishHex = (id) => FINISHES.find((f) => f.id === id)?.hex || FINISHES[0].hex;

const DAY = { sun: color("#fff4e2"), sky: color("#ffffff"), ground: color("#cbb9a3"), floor: color("#c6bcaf"), line: color("#1c1712") };
const DUSK = color("#ff9a55");
const NIGHT = { sun: color("#9aaccb"), sky: color("#8f9bb0"), ground: color("#1f1a15"), floor: color("#4d4238"), line: color("#f3e9dc") };

function radialTexture(stops) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([at, value]) => gradient.addColorStop(at, `rgb(${value},${value},${value})`));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(canvas);
}

export class PergolaStage {
  /**
   * @param host    element that receives the canvas
   * @param labels  { width, depth } elements placed on the dimension lines
   * @param onValue called with (key, value) while a value animates
   * @param view    fixed camera for a film, see shoot(). Hides the dimensions.
   */
  constructor(host, { state, labels, view, still = false, onValue = () => {}, onReady = () => {}, onError = () => {} }) {
    Object.assign(this, { host, labels, still, onValue, onError });
    this.target = { ...state };
    this.now = { width: state.width, glass: state.glass ? 1 : 0, night: state.night ? 1 : 0 };
    this.angles = [];
    this.yaw = this.yawTarget = 0;
    this.frame = 0;
    this.visible = true;
    this.sway = !still && !view;
    this.swayTime = 0;

    const coarse = matchMedia("(pointer: coarse)").matches;
    const renderer = (this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }));
    this.pixelRatio = Math.min(devicePixelRatio || 1, 2);
    renderer.setPixelRatio(this.pixelRatio);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.localClippingEnabled = true;
    host.appendChild(renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(27, 1, 1, 80);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    pmrem.dispose();

    // Rises during the opening, so the structure appears to grow from the ground.
    this.clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), still ? 99 : 0);
    const clippingPlanes = [this.clip];
    const metal = { roughness: 0.5, metalness: 0.38, clippingPlanes, clipShadows: true };
    const finish = finishHex(state.finish);
    this.finish = color(finish);
    this.materials = {
      frame: new THREE.MeshStandardMaterial({ ...metal, color: finish }),
      trim: new THREE.MeshStandardMaterial({ color: "#1d1f21", roughness: 0.7, metalness: 0.2, clippingPlanes, clipShadows: true }),
      blade: new THREE.MeshStandardMaterial({ color: finish, roughness: 0.45, metalness: 0.4 }),
      glass: new THREE.MeshPhysicalMaterial({ color: "#d6e8e6", roughness: 0.04, transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide, clippingPlanes }),
      led: new THREE.MeshStandardMaterial({ color: "#fff4e2", emissive: "#ffc98a", emissiveIntensity: 0, roughness: 0.4, clippingPlanes }),
      bladeGeometry: bladeGeometry(),
    };
    this.materials.frame.userData.bevel = true;
    this.materials.bladeGeometry.userData.shared = true;

    this.hemi = new THREE.HemisphereLight("#ffffff", "#cbb9a3", 0.7);
    this.sun = new THREE.DirectionalLight("#fff4e2", 3);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.setScalar(coarse ? 1024 : 2048);
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.radius = 3;
    Object.assign(this.sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 40 });
    this.scene.add(this.hemi, this.sun);
    this.lamps = [0, 1].map(() => {
      const lamp = new THREE.PointLight("#ffc07a", 0, 11, 1.5);
      this.scene.add(lamp);
      return lamp;
    });

    // A lit floor that fades to nothing, so there is no horizon or canvas edge.
    this.floor = new THREE.Mesh(
      new THREE.CircleGeometry(8.5, 72),
      new THREE.MeshStandardMaterial({ color: DAY.floor, roughness: 1, transparent: true, depthWrite: false, alphaMap: radialTexture([[0, 255], [0.42, 215], [0.72, 80], [1, 0]]) }),
    );
    this.floor.rotation.x = -Math.PI / 2;
    this.floor.receiveShadow = true;
    this.scene.add(this.floor);

    this.lines = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: DAY.line, transparent: true, opacity: 0, toneMapped: false }));
    this.lines.geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(36), 3));
    this.lines.frustumCulled = false;
    this.scene.add(this.lines);

    if (view) this.shoot(view);
    this.introAt = still ? -1 : performance.now() + 120;
    this.setRoof(state.roof, { instant: true });
    this.rebuild();
    this.bindDrag(renderer.domElement);

    this.onLost = (e) => {
      e.preventDefault();
      this.onError();
    };
    renderer.domElement.addEventListener("webglcontextlost", this.onLost);
    this.resizer = new ResizeObserver(() => this.resize());
    this.resizer.observe(host);
    this.watcher = new IntersectionObserver(([entry]) => {
      this.visible = entry.isIntersecting;
      this.wake();
    });
    this.watcher.observe(host);
    this.onTab = () => this.wake();
    document.addEventListener("visibilitychange", this.onTab);
    this.resize();
    onReady();
  }

  /** Applies any of { width, roof, finish, glass, night }. */
  set(patch, { instant = this.still } = {}) {
    Object.assign(this.target, patch);
    if ("roof" in patch) this.setRoof(patch.roof, { instant });
    if (instant) {
      if ("width" in patch) this.now.width = patch.width;
      if ("glass" in patch) this.now.glass = patch.glass ? 1 : 0;
      if ("night" in patch) this.now.night = patch.night ? 1 : 0;
      if ("finish" in patch) this.finish.set(finishHex(patch.finish));
      this.rebuild();
    }
    this.wake();
  }

  /** Louvres turn one after another, like a real drive shaft taking up slack. */
  setRoof(degrees, { instant = false, quick = false } = {}) {
    this.roof = { from: [...this.angles], to: degrees, start: performance.now(), span: quick ? 260 : 950, step: quick ? 6 : 34 };
    if (instant) {
      this.angles = this.angles.map(() => degrees);
      this.roof.start = -1e6;
    }
  }

  setSway(on) {
    this.sway = on && !this.still;
    this.wake();
  }

  /**
   * Cuts to a film shot: { angle, lift, zoom, y, drift }. Drift is how fast the
   * camera circles the product, in radians per second, while the film rolls.
   */
  shoot(view) {
    this.view = { ...view };
    this.yaw = this.yawTarget = 0;
    this.wake();
  }

  roll(on) {
    this.rolling = on;
    this.wake();
  }

  bindDrag(canvas) {
    let from = null;
    const end = () => {
      from = null;
      canvas.style.cursor = "";
    };
    canvas.addEventListener("pointerdown", (e) => {
      from = { x: e.clientX, yaw: this.yawTarget };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!from) return;
      this.yawTarget = from.yaw - (e.clientX - from.x) * 0.006;
      this.wake();
    });
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
  }

  rebuild() {
    if (this.product) {
      this.scene.remove(this.product);
      disposePergola(this.product);
    }
    const width = Math.round(this.now.width * 20) / 20;
    this.built = width;
    const config = normalizeConfig({ width, depth: DEPTH, height: HEIGHT, sides: { front: "none", right: "none", rear: "sliding", left: "sliding" } });
    this.product = buildPergola(config, this.materials);
    this.parts = this.product.userData.parts;
    this.scene.add(this.product);
    const last = this.angles.at(-1) ?? this.target.roof;
    this.angles = this.parts.bladeData.map((_, i) => this.angles[i] ?? last);
    this.roof.from = this.parts.bladeData.map((_, i) => this.roof.from[i] ?? last);
    this.placeGlass();
    this.drawLines(width);
  }

  placeGlass() {
    applyDynamic(this.product, { roof: 0, slidingOpen: (1 - this.now.glass) * SLIDING_OPEN_MAX, zipOpen: 100 });
  }

  drawLines(w) {
    const z = DEPTH / 2 + 0.6;
    const x = w / 2 + 0.6;
    const y = 0.01;
    const tick = 0.11;
    const at = this.lines.geometry.attributes.position;
    at.array.set([
      -w / 2, y, z, w / 2, y, z,
      -w / 2, y, z - tick, -w / 2, y, z + tick,
      w / 2, y, z - tick, w / 2, y, z + tick,
      x, y, -DEPTH / 2, x, y, DEPTH / 2,
      x - tick, y, -DEPTH / 2, x + tick, y, -DEPTH / 2,
      x - tick, y, DEPTH / 2, x + tick, y, DEPTH / 2,
    ]);
    at.needsUpdate = true;
    this.anchors = { width: new THREE.Vector3(0, y, z), depth: new THREE.Vector3(x, y, 0) };
  }

  resize() {
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    const area = { x: 0.5, y: 0.47, w: 0.94, h: 0.8 };
    this.camera.setViewOffset(w, h, (0.5 - area.x) * w, (0.5 - area.y) * h, w, h);
    const tan = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.fit = { tall: 2.35 / (tan * area.h), wide: 1 / (tan * (w / h) * area.w) };
    this.wake();
  }

  wake() {
    if (this.frame || this.disposed || !this.visible || document.hidden) return;
    this.last = performance.now();
    this.frame = requestAnimationFrame((t) => this.tick(t));
  }

  tick(time) {
    this.frame = 0;
    if (this.disposed) return;
    const elapsed = time - this.last;
    const dt = Math.min(0.05, Math.max(0, elapsed / 1000));
    this.last = time;
    this.adapt(elapsed);
    let moving = this.sway || Boolean(this.rolling);
    if (this.rolling) this.view.angle += this.view.drift * dt;
    const approach = (key, to, rate, precision) => {
      const gap = to - this.now[key];
      if (!gap) return false;
      this.now[key] = Math.abs(gap) < precision ? to : this.now[key] + gap * (1 - Math.exp(-dt * rate));
      moving = true;
      return true;
    };

    if (approach("width", this.target.width, 3.6, 0.004)) {
      if (Math.abs(this.now.width - this.built) >= 0.05 || this.now.width === this.target.width) this.rebuild();
      this.onValue("width", this.now.width);
    }
    if (approach("glass", this.target.glass ? 1 : 0, 2.6, 0.002)) this.placeGlass();
    approach("night", this.target.night ? 1 : 0, 1.5, 0.002);

    const finish = color(finishHex(this.target.finish));
    if (!this.finish.equals(finish)) {
      this.finish.lerp(finish, 1 - Math.exp(-dt * 5));
      if (Math.abs(this.finish.r - finish.r) + Math.abs(this.finish.g - finish.g) + Math.abs(this.finish.b - finish.b) < 0.003) this.finish.copy(finish);
      moving = true;
    }
    this.materials.frame.color.copy(this.finish);
    this.materials.blade.color.copy(this.finish);

    const intro = this.introAt < 0 ? 1 : clamp01((time - this.introAt) / INTRO_MS);
    if (intro < 1) moving = true;
    this.clip.constant = intro >= 1 ? 99 : easeInOut(intro / 0.5) * (HEIGHT + 0.05);
    if (this.turnBlades(time, intro)) moving = true;
    this.light(intro);

    if (this.sway) this.swayTime += dt;
    this.yaw += (this.yawTarget - this.yaw) * (1 - Math.exp(-dt * 9));
    if (Math.abs(this.yawTarget - this.yaw) > 0.0005) moving = true;
    this.aim(intro);

    this.renderer.render(this.scene, this.camera);
    if (moving) this.wake();
  }

  /** Lowers the resolution if a device cannot keep up. */
  adapt(elapsed) {
    if (this.introAt > 0 && performance.now() < this.introAt + INTRO_MS) return;
    this.slow = elapsed > 34 ? (this.slow || 0) + 1 : Math.max(0, (this.slow || 0) - 1);
    if (this.slow > 24 && this.pixelRatio > 1) {
      this.pixelRatio = Math.max(1, this.pixelRatio - 0.5);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.slow = 0;
    }
  }

  turnBlades(time, intro) {
    const { from, to, start, span, step } = this.roof;
    const { blades, bladeData, bladeY } = this.parts;
    const spot = (this.spot ||= new THREE.Object3D());
    let turning = false;
    bladeData.forEach((blade, i) => {
      const t = (time - start - i * step) / span;
      if (t < 1) turning = true;
      this.angles[i] = mix(from[i], to, easeInOut(t));
      const drop = 1 - easeOut((intro - 0.42 - i * 0.011) / 0.26);
      spot.position.set(blade.x, bladeY + drop * 0.9, blade.z);
      spot.rotation.set(0, 0, THREE.MathUtils.degToRad(this.angles[i] + drop * 120));
      spot.scale.set(1, 1, drop === 1 ? 0.0001 : blade.length);
      spot.updateMatrix();
      blades.setMatrixAt(i, spot.matrix);
    });
    blades.instanceMatrix.needsUpdate = true;
    blades.frustumCulled = false;
    if (turning) this.onValue("roof", this.angles[0]);
    return turning;
  }

  /** One value, 0 to 1, takes the scene from late morning through sunset to evening. */
  light(intro) {
    const n = this.now.night;
    const dusk = Math.sin(Math.PI * clamp01(n));
    this.sun.position.set(mix(-5.5, -10, n), mix(11, 3.4, n), mix(7.5, 5, n));
    this.sun.color.copy(DAY.sun).lerp(NIGHT.sun, n).lerp(DUSK, dusk * 0.75);
    this.sun.intensity = mix(2.9, 0.5, n) + dusk * 0.8;
    this.hemi.color.copy(DAY.sky).lerp(NIGHT.sky, n);
    this.hemi.groundColor.copy(DAY.ground).lerp(NIGHT.ground, n);
    this.hemi.intensity = mix(0.75, 0.55, n);
    this.scene.environmentIntensity = mix(0.7, 0.26, n);
    this.floor.material.color.copy(DAY.floor).lerp(NIGHT.floor, n);
    this.floor.material.opacity = easeOut(intro * 2);
    const glow = clamp01((n - 0.35) / 0.65);
    this.materials.led.emissiveIntensity = 0.5 + glow * 6;
    const { bays } = this.parts;
    this.lamps.forEach((lamp, i) => {
      const bay = bays[i];
      lamp.intensity = bay ? (glow * 26) / bays.length ** 0.5 : 0;
      if (bay) lamp.position.set(bay.x, HEIGHT * 0.72, bay.z);
    });
    this.lines.material.color.copy(DAY.line).lerp(NIGHT.line, n);
    this.lines.visible = !this.view;
    this.lines.material.opacity = clamp01((intro - 0.75) * 5) * 0.55;
  }

  aim(intro) {
    const view = this.view || { angle: 0.62, lift: 0.3, zoom: 1, y: HEIGHT * 0.4 };
    const angle = view.angle + this.yaw + Math.sin(this.swayTime * 0.22) * 0.2 - (1 - easeOut(intro)) * 0.55;
    const target = new THREE.Vector3(0, view.y, 0);
    // Steps back as the structure grows, but less than it grows, so it still
    // looks bigger.
    this.distance = Math.max(this.fit.tall, this.fit.wide * (2.05 + this.now.width * 0.41)) * view.zoom;
    const { lift } = view;
    this.camera.position.set(Math.sin(angle) * Math.cos(lift), Math.sin(lift), Math.cos(angle) * Math.cos(lift)).multiplyScalar(this.distance).add(target);
    this.camera.lookAt(target);
    this.camera.updateMatrixWorld();
    const w = this.host.clientWidth;
    const h = this.host.clientHeight;
    for (const [name, anchor] of Object.entries(this.anchors)) {
      const label = this.labels[name];
      if (!label) continue;
      const p = anchor.clone().project(this.camera);
      label.style.transform = `translate(${((p.x + 1) / 2) * w}px, ${((1 - p.y) / 2) * h}px) translate(-50%, -50%)`;
      // Hidden while the line is seen end on or from behind the structure.
      const facing = name === "width" ? Math.cos(angle) : Math.sin(angle);
      label.style.opacity = clamp01((intro - 0.8) * 5) * clamp01((facing - 0.15) * 6);
    }
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    this.resizer.disconnect();
    this.watcher.disconnect();
    document.removeEventListener("visibilitychange", this.onTab);
    this.renderer.domElement.removeEventListener("webglcontextlost", this.onLost);
    disposePergola(this.product);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
