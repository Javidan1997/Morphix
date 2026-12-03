import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ambient, calipers, colors, finishes, paints, type Configuration, type Features, type Wheel } from '../configuration';
import { makeRim } from './wheels';

export const assetRoot = '/motor-01-assets/';
type Material = T.MeshStandardMaterial | T.MeshPhysicalMaterial;
type Part = { object: T.Group; travel: T.Vector3 };
const wheelCorners = ['fl', 'fr', 'rl', 'rr'] as const;
const cabinParts = ['dashboard','seat-l','seat-r','steering-wheel','interior-trim','interior-carpet'];
const lowerParts = /^(rear-differential|driveshaft|fuel-tank|halfshaft|hub-|lower-arm|shock-rear|spring-rear|steering-rack|strut-front|subframe|sway-bar|toe-link|tie-rod|transmission|upper-arm|exhaust-tip|muffler)/;
const rimSurfaces = new Set(['MV_RimBlack', 'MV_RimMachined']);
const carbonParts = ['front-splitter','side-skirt-l','side-skirt-r','rear-diffuser-center','mirror-cap-l','mirror-cap-r'];

export function modelLoader(software = false) {
  const gltf = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  return {
    async load(level: 0 | 1, progress?: (value: number) => void) {
      const { scene } = await gltf.loadAsync(assetRoot + `supra-lod${level}.glb`, event => {
        if (event.lengthComputable) progress?.(Math.min(.95, event.loaded / event.total));
      });
      return makeVehicle(scene, software);
    },
  };
}

function carbonMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const pattern = ['#56565a', '#27272a'];
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const horizontal = ((x + y) % 4) < 2;
      const shade = context.createLinearGradient(x * 8, y * 8, x * 8 + (horizontal ? 0 : 8), y * 8 + (horizontal ? 8 : 0));
      shade.addColorStop(0, pattern[1]);
      shade.addColorStop(.52, pattern[0]);
      shade.addColorStop(1, pattern[1]);
      context.fillStyle = shade;
      context.fillRect(x * 8, y * 8, 8, 8);
    }
  }
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(12, 12);
  texture.anisotropy = 4;
  return texture;
}

function materialList(mesh: T.Mesh): T.Material[] {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
}

function makeVehicle(root: T.Group, software: boolean) {
  root.name = 'GR Supra A90';
  const nodes = new Map(root.children.map(node => [node.name, node]));
  function component(name: string) {
    const node = nodes.get(name);
    if (!node) throw new Error(`Supra component missing: ${name}`);
    return node;
  }

  const parts: Part[] = [];
  function group(name: string, members: T.Object3D[], pivot: [number, number, number], travel: [number, number, number]) {
    const moving = new T.Group();
    moving.name = name;
    root.add(moving);
    moving.position.set(...pivot);
    moving.updateWorldMatrix(true, false);
    for (const member of members) moving.attach(member);
    parts.push({ object: moving, travel: new T.Vector3(...travel) });
    return moving;
  }

  const doors = ['l', 'r'].map((side, index) => {
    const sign = index === 0 ? 1 : -1;
    const names = new RegExp(`^(door|door-handle|door-window|door-window-trim|door-card|mirror-base|mirror-glass|mirror-signal|mirror-cap)-${side}$`);
    return group(`Door hinge ${side}`, [...nodes.values()].filter(node => names.test(node.name)), [sign * .783, .617, .455], [sign * .56, .47, 0]);
  });
  const hood = group('Hood hinge', ['hood','hood-vent-l','hood-vent-r'].map(component), [0, .871, .495], [0, .68, .47]);
  const hatch = group('Hatch hinge', ['trunk-lid','rear-window','third-brake-light','emblem-rear','emblem-rear-script'].map(component), [0, 1.18, -.97], [0, .71, -.41]);
  const wheels = wheelCorners.map(corner => {
    const rim = component(`wheel-${corner}`);
    const center = new T.Box3().setFromObject(rim).getCenter(new T.Vector3());
    const sign = Math.sign(center.x);
    const hub = group(`Wheel assembly ${corner}`, [rim, ...['tire','rotor','caliper'].map(name => component(`${name}-${corner}`))],
      [center.x, center.y, center.z], [sign * .58, .02, center.z > 0 ? .08 : -.08]);
    const stock: T.Mesh[] = [];
    rim.traverse(node => {
      if (node instanceof T.Mesh && materialList(node).some(material => rimSurfaces.has(material.name))) stock.push(node);
    });
    return { hub, stock, sign, custom: new Map<Wheel,T.Group>() };
  });

  const cabin = group('Cabin', cabinParts.map(component), [0, 0, 0], [0, .34, -.03]);
  group('Powertrain and chassis', [...nodes.values()].filter(node => lowerParts.test(node.name)), [0, 0, 0], [0, -.08, 0]);
  group('Front engine bay', ['engine-bay','engine-cover','strut-brace','hood-hinge-l','hood-hinge-r','intercooler','intercooler-pipe-l','intercooler-pipe-r','radiator','radiator-hose'].map(component), [0, 0, 0], [0, .12, .06]);
  group('Body skin', [...nodes.values()].filter(node => node.parent === root), [0, 0, 0], [0, .76, 0]);
  const closedPositions = new Map(parts.map(({object}) => [object.name, object.position.clone()]));

  const materials = new Map<string, Material>();
  const opaqueWindows: T.MeshPhysicalMaterial[] = [];
  root.traverse(object => {
    if (!(object instanceof T.Mesh)) return;
    const material = materialList(object);
    object.castShadow = material.every(item => !/glass|windowtint/i.test(item.name));
    object.receiveShadow = true;
    for (const item of material) {
      if (!(item instanceof T.MeshStandardMaterial)) continue;
      materials.set(item.name, item);
      if (item.name === 'MV_WindowTint' && item instanceof T.MeshPhysicalMaterial && !opaqueWindows.includes(item)) {
        item.transparent = true;
        item.depthWrite = false;
        item.roughness = .085;
        item.clearcoat = .8;
        opaqueWindows.push(item);
      }
      if (software && item instanceof T.MeshPhysicalMaterial && item.transmission > .25) {
        item.transmission = 0;
        item.transparent = true;
        item.depthWrite = false;
      }
    }
  });

  const carbon = new T.MeshPhysicalMaterial({
    map: carbonMap(), roughness: .33, metalness: .26, clearcoat: .64, clearcoatRoughness: .24,
  });
  carbon.name = 'Configuro carbon weave';
  const exteriorTrim: { mesh: T.Mesh; original: T.Material | T.Material[] }[] = [];
  for (const name of carbonParts) component(name).traverse(node => {
    if (node instanceof T.Mesh) exteriorTrim.push({ mesh: node, original: node.material });
  });

  const cabinTrim = materials.get('MV_BrushedAlu')?.clone() ?? new T.MeshStandardMaterial();
  cabinTrim.name = 'Cabin trim finish';
  for (const name of ['dashboard','interior-trim']) component(name).traverse(node => {
    if (!(node instanceof T.Mesh)) return;
    const updated = materialList(node).map(material => material.name === 'MV_BrushedAlu' ? cabinTrim : material);
    node.material = Array.isArray(node.material) ? updated : updated[0];
  });

  const cabinLight = new T.PointLight('#ffb182', 0, 1.9, 2);
  cabinLight.name = 'Cabin ambient light';
  cabinLight.position.set(.05, .99, -.20);
  cabin.add(cabinLight);
  const upholstery = ['MV_Leather','MV_Alcantara'].flatMap(name => {
    const material = materials.get(name);
    return material ? [{ material, normal: material.normalMap }] : [];
  });
  const repeatRims = new Map<Wheel,T.Group>();
  let configuration: Configuration | undefined;
  let separation = 0;
  const paint = materials.get('mv-body-paint');
  const caliper = materials.get('caliper-red');
  const brightLamps = ['MV_DRLJewel','MV_HalogenLamp'].flatMap(name => {
    const material = materials.get(name);
    return material ? [material] : [];
  });
  const tail = materials.get('MV_TailLED');
  for (const material of brightLamps) material.emissive.set('#d8e9ff');
  tail?.emissive.set('#e60214');

  function apply(next: Configuration) {
    const previous = configuration;
    configuration = next;
    if (paint && (!previous || next.paint !== previous.paint || next.finish !== previous.finish)) {
      const finish = finishes[next.finish];
      paint.color.set(paints[next.paint].color);
      paint.roughness = finish.roughness;
      paint.metalness = finish.metalness;
      if (paint instanceof T.MeshPhysicalMaterial) {
        paint.clearcoat = finish.coat;
        paint.clearcoatRoughness = finish.coatRoughness;
      }
    }
    caliper?.color.set(calipers[next.caliper]);
    for (const window of opaqueWindows) {
      window.color.set(next.tint ? '#435766' : '#75858b');
      window.opacity = next.tint ? .62 : .265;
    }
    if (!previous || next.upholstery !== previous.upholstery || next.seat !== previous.seat) {
      for (const [index, {material, normal}] of upholstery.entries()) {
        const suede = index === 1 && next.seat === 'suede';
        material.color.set(colors[next.upholstery]).multiplyScalar(suede ? .64 : 1);
        material.roughness = suede ? .96 : next.seat === 'nappa' ? .54 : .71;
        material.map = null;
        material.normalMap = suede ? normal : upholstery[0].normal;
        material.normalScale.setScalar(suede ? .67 : .42);
        material.needsUpdate = true;
      }
    }
    if (!previous || previous.carbon !== next.carbon) for (const {mesh, original} of exteriorTrim) {
      mesh.material = next.carbon ? carbon : original;
    }
    if (!previous || previous.trim !== next.trim) {
      cabinTrim.color.set(next.trim === 'aluminium' ? '#b2abad' : '#4d4849');
      cabinTrim.metalness = next.trim === 'aluminium' ? .82 : .3;
      cabinTrim.roughness = next.trim === 'graphite' ? .62 : .32;
      cabinTrim.map = next.trim === 'carbon' ? carbon.map : null;
      cabinTrim.needsUpdate = true;
    }
    if (!previous || previous.wheel !== next.wheel) for (const wheel of wheels) {
      for (const rim of wheel.custom.values()) rim.visible = false;
      for (const stock of wheel.stock) stock.visible = next.wheel === 'y';
      if (next.wheel === 'y') continue;
      if (!wheel.custom.has(next.wheel)) {
        if (!repeatRims.has(next.wheel)) repeatRims.set(next.wheel, makeRim(next.wheel));
        const rim = repeatRims.get(next.wheel)!.clone(true);
        rim.rotation.y = wheel.sign === 1 ? 0 : Math.PI;
        rim.scale.set(.93, 1.07, 1.07);
        wheel.hub.add(rim);
        wheel.custom.set(next.wheel, rim);
      }
      wheel.custom.get(next.wheel)!.visible = true;
    }
    cabinLight.color.set(ambient[next.ambient]);
    cabinLight.intensity = next.ambient === 'off' ? 0 : 1.2;
  }

  function animate(features: Features, dt: number, reduced: boolean) {
    const blend = reduced ? 1 : 1 - Math.exp(-dt * 8);
    separation = T.MathUtils.lerp(separation, features.exploded, blend);
    for (const {object, travel} of parts) object.position.copy(closedPositions.get(object.name)!).addScaledVector(travel, separation);
    doors[0].rotation.y = T.MathUtils.lerp(doors[0].rotation.y, features.left ? -1.06 : 0, blend);
    doors[1].rotation.y = T.MathUtils.lerp(doors[1].rotation.y, features.right ? 1.06 : 0, blend);
    hood.rotation.x = T.MathUtils.lerp(hood.rotation.x, features.bonnet ? -.91 : 0, blend);
    hatch.rotation.x = T.MathUtils.lerp(hatch.rotation.x, features.boot ? .86 : 0, blend);
    for (const lamp of brightLamps) lamp.emissiveIntensity = features.headlights ? 2.5 : 0;
    if (tail) tail.emissiveIntensity = features.taillights ? 3.25 : 0;
  }

  function cloneAssembled() {
    const clone = root.clone(true);
    for (const [name, position] of closedPositions) clone.getObjectByName(name)?.position.copy(position);
    for (const node of [...doors, hood, hatch]) clone.getObjectByName(node.name)?.rotation.set(0, 0, 0);
    clone.getObjectByName(cabinLight.name)?.removeFromParent();
    return clone;
  }

  return { root, apply, animate, cloneAssembled };
}

export type VehicleRig = ReturnType<typeof makeVehicle>;

export function disposeObjects(root: T.Object3D) {
  const materials = new Set<T.Material>();
  const geometries = new Set<T.BufferGeometry>();
  const textures = new Set<T.Texture>();
  root.traverse(object => {
    if (object instanceof T.Mesh) {
      geometries.add(object.geometry);
      for (const material of materialList(object)) materials.add(material);
    }
    if (object instanceof T.Sprite) materials.add(object.material);
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value instanceof T.Texture) textures.add(value);
    material.dispose();
  }
  for (const geometry of geometries) geometry.dispose();
  for (const map of textures) map.dispose();
}
