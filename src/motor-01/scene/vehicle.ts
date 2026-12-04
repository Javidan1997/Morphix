import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ambient, calipers, colors, finishes, paints, rimFinishes, wheels as wheelStyles, type Configuration, type Features, type Wheel } from '../configuration';
import { displayMap, paintFlakes, supraAero, trimUvs, upholsteryMap } from './supra-details';
import { makeRim } from './wheels';

export const assetRoot = '/motor-01-assets/';
type Material = T.MeshStandardMaterial | T.MeshPhysicalMaterial;
type Part = { object: T.Group; travel: T.Vector3; base: T.Vector3; setup: T.Vector3; assembled: T.Vector3; wheel?: 'front' | 'rear' };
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
  function group(name: string, members: T.Object3D[], pivot: [number, number, number], travel: [number, number, number], wheel?: Part['wheel']) {
    const moving = new T.Group();
    moving.name = name;
    root.add(moving);
    moving.position.set(...pivot);
    moving.updateWorldMatrix(true, false);
    for (const member of members) moving.attach(member);
    parts.push({
      object: moving, travel: new T.Vector3(...travel), wheel,
      base: moving.position.clone(), setup: moving.position.clone(), assembled: moving.position.clone(),
    });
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
      [center.x, center.y, center.z], [sign * .58, .02, center.z > 0 ? .08 : -.08], corner.startsWith('f') ? 'front' : 'rear');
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

  const replaceMaterials = (member: string, accepts: (name: string) => boolean, replacement: T.Material, uv = false) => {
    component(member).traverse(node => {
      if (!(node instanceof T.Mesh) || !materialList(node).some(item => accepts(item.name))) return;
      const updated = materialList(node).map(item => accepts(item.name) ? replacement : item);
      node.material = Array.isArray(node.material) ? updated : updated[0];
      if (uv) trimUvs(node);
    });
  };
  const frontGlass = opaqueWindows[0].clone();
  frontGlass.name = 'Front windscreen';
  frontGlass.color.set('#aebcc3');
  frontGlass.opacity = .19;
  replaceMaterials('windshield', name => name === 'MV_WindowTint', frontGlass);

  const carbon = new T.MeshPhysicalMaterial({
    map: carbonMap(), roughness: .33, metalness: .26, clearcoat: .64, clearcoatRoughness: .24,
  });
  carbon.name = 'Configuro carbon weave';
  const exteriorTrim: { mesh: T.Mesh; original: T.Material | T.Material[] }[] = [];
  for (const name of carbonParts) component(name).traverse(node => {
    if (!(node instanceof T.Mesh)) return;
    trimUvs(node);
    exteriorTrim.push({ mesh: node, original: node.material });
  });

  const cabinTrim = new T.MeshPhysicalMaterial({clearcoat:.38,clearcoatRoughness:.24});
  cabinTrim.name = 'Cabin trim finish';
  replaceMaterials('dashboard', name => name === 'MV_DarkMetal', cabinTrim, true);
  const originalLeather = materials.get('MV_Leather')!;
  const originalSuede = materials.get('MV_Alcantara')!;
  const insert = originalSuede.clone();
  insert.name = 'Seat insert';
  for (const seat of ['seat-l','seat-r']) replaceMaterials(seat, name => name === 'MV_Alcantara', insert);
  const steering = originalLeather.clone();
  steering.name = 'Steering wheel grip';
  replaceMaterials('steering-wheel', name => name === 'MV_Leather' || name === 'MV_Alcantara', steering);

  const monitors = new Set<T.MeshStandardMaterial>();
  component('dashboard').traverse(mesh => {
    if (!(mesh instanceof T.Mesh)) return;
    if (!materialList(mesh).some(item => item.name === 'MV_Monitor')) return;
    const screen = new T.MeshStandardMaterial({color:'#141722',roughness:.33,metalness:.12});
    screen.name = 'Infotainment screen';
    const screenMaterials = materialList(mesh).map(item => item.name === 'MV_Monitor' ? screen : item);
    mesh.material = Array.isArray(mesh.material) ? screenMaterials : screenMaterials[0];
    const attr = mesh.geometry.getAttribute('position');
    const uv = new Float32Array(attr.count * 2);
    const point = new T.Vector3();
    mesh.updateWorldMatrix(true, false);
    for (let index = 0; index < attr.count; index++) {
      point.fromBufferAttribute(attr, index).applyMatrix4(mesh.matrixWorld);
      uv[index * 2] = T.MathUtils.clamp((.143 - point.x) / .281, 0, 1);
      uv[index * 2 + 1] = T.MathUtils.clamp((point.y - .797) / .169, 0, 1);
    }
    mesh.geometry.setAttribute('uv', new T.BufferAttribute(uv, 2));
    monitors.add(screen);
  });
  const screens = { road: displayMap('road'), track: displayMap('track'), off: null };

  const aero = supraAero(carbon);
  root.add(aero.lip, aero.wing);
  hatch.attach(aero.lip);
  hatch.attach(aero.wing);

  const cabinLight = new T.Group();
  cabinLight.name = 'Cabin ambient lights';
  const ambientTubes = new T.MeshBasicMaterial({color:'#ffb182'});
  for (const side of [-1, 1]) {
    const footwell = new T.PointLight('#ffb182', 0, .78, 2);
    footwell.position.set(side * .46, .46, .27);
    cabinLight.add(footwell);
  }
  const cabinStrip = new T.Mesh(new T.BoxGeometry(.48, .005, .008), ambientTubes);
  cabinStrip.position.set(.25, .662, .236);
  cabinLight.add(cabinStrip);
  cabin.add(cabinLight);
  const leatherNormal = originalLeather.normalMap;
  const suedeNormal = originalSuede.normalMap;
  const leatherMap = upholsteryMap(originalLeather.map, false);
  const suedeMap = upholsteryMap(originalSuede.map, true);
  const repeatRims = new Map<Wheel,T.Group>();
  let configuration: Configuration | undefined;
  let separation = 0;
  const paint = materials.get('mv-body-paint');
  if (paint) {
    root.traverse(object => {
      if (object instanceof T.Mesh && materialList(object).includes(paint)) trimUvs(object);
    });
    paint.normalMap = paintFlakes();
  }
  const wheelMaterials = [...rimSurfaces].flatMap(name => {
    const material = materials.get(name);
    return material ? [{ material, color: material.color.clone(), metalness: material.metalness, roughness: material.roughness }] : [];
  });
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
      paint.normalScale.setScalar(next.finish === 'metallic' || next.finish === 'pearl' ? .16 : 0);
      if (paint instanceof T.MeshPhysicalMaterial) {
        paint.clearcoat = finish.coat;
        paint.clearcoatRoughness = finish.coatRoughness;
        if (paint.iridescence !== finish.pearl && (paint.iridescence === 0 || finish.pearl === 0)) paint.needsUpdate = true;
        paint.iridescence = finish.pearl;
        paint.iridescenceIOR = 1.36;
        paint.iridescenceThicknessRange = [130, 275];
      }
    }
    caliper?.color.set(calipers[next.caliper]);
    for (const window of opaqueWindows) {
      window.color.set(next.tint ? '#435766' : '#75858b');
      window.opacity = next.tint ? next.tintLevel / 100 : .235;
    }
    if (!previous || next.upholstery !== previous.upholstery || next.seat !== previous.seat || next.inserts !== previous.inserts || next.steering !== previous.steering) {
      const install = (material: Material, color: string, suede: boolean, plush = false) => {
        material.color.set(color);
        material.roughness = suede ? .96 : plush ? .62 : .71;
        material.map = suede ? suedeMap : leatherMap;
        material.normalMap = suede ? suedeNormal : leatherNormal;
        material.normalScale.setScalar(suede ? .76 : .74);
        material.needsUpdate = true;
      };
      const upholstery = colors[next.upholstery];
      install(originalLeather, upholstery, false, next.seat === 'nappa');
      install(originalSuede, upholstery, true);
      install(insert, next.inserts === 'match' ? upholstery : colors[next.inserts], next.seat === 'suede', next.seat === 'nappa');
      install(steering, '#333337', next.steering === 'suede');
    }
    if (!previous || previous.carbon !== next.carbon) for (const {mesh, original} of exteriorTrim) {
      mesh.material = next.carbon ? carbon : original;
    }
    if (!previous || previous.trim !== next.trim) {
      cabinTrim.color.set(next.trim === 'aluminium' ? '#aba8ab' : next.trim === 'carbon' ? '#d0cdce' : '#39383f');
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
    if (!previous || next.wheel !== previous.wheel || next.rimFinish !== previous.rimFinish) {
      const customFinish = next.rimFinish !== 'factory' ? rimFinishes[next.rimFinish] : null;
      for (const {material, color, metalness, roughness} of wheelMaterials) {
        material.color.copy(color);
        if (customFinish) material.color.set(customFinish.color).multiplyScalar(material.name === 'MV_RimBlack' ? .64 : 1);
        material.metalness = customFinish ? .76 : metalness;
        material.roughness = customFinish ? (next.rimFinish === 'silver' ? .21 : .37) : roughness;
      }
      repeatRims.get(next.wheel)?.traverse(node => {
        if (!(node instanceof T.Mesh)) return;
        const material = materialList(node)[0] as T.MeshStandardMaterial;
        material.color.set(customFinish?.color ?? wheelStyles[next.wheel].tone);
        material.roughness = next.rimFinish === 'silver' ? .21 : .33;
      });
    }
    if (!previous || next.display !== previous.display) for (const screen of monitors) {
      screen.emissiveMap = screens[next.display];
      screen.emissive.set(next.display === 'off' ? '#000000' : '#ffffff');
      screen.emissiveIntensity = next.display === 'off' ? 0 : .97;
      screen.needsUpdate = true;
    }
    aero.lip.visible = next.aero === 'lip';
    aero.wing.visible = next.aero === 'wing';
    for (const part of parts) {
      part.setup.copy(part.base);
      if (part.wheel) part.setup.x += Math.sign(part.base.x) * (part.wheel === 'front' ? next.frontOffset : next.rearOffset) * .001;
      else part.setup.y += next.rideHeight * .001;
    }
    const cabinIntensity = next.ambient === 'off' ? 0 : next.ambientLevel / 100;
    cabinStrip.visible = cabinIntensity > 0;
    ambientTubes.color.set(ambient[next.ambient]).multiplyScalar(.48 + cabinIntensity);
    for (const light of cabinLight.children) if (light instanceof T.PointLight) {
      light.color.set(ambient[next.ambient]);
      light.intensity = cabinIntensity * .84;
    }
  }

  function animate(features: Features, dt: number, reduced: boolean) {
    const blend = reduced ? 1 : 1 - Math.exp(-dt * 8);
    separation = T.MathUtils.lerp(separation, features.exploded, blend);
    for (const {object, travel, assembled, setup} of parts) {
      assembled.lerp(setup, blend);
      object.position.copy(assembled).addScaledVector(travel, separation);
    }
    doors[0].rotation.y = T.MathUtils.lerp(doors[0].rotation.y, features.left ? -1.06 : 0, blend);
    doors[1].rotation.y = T.MathUtils.lerp(doors[1].rotation.y, features.right ? 1.06 : 0, blend);
    hood.rotation.x = T.MathUtils.lerp(hood.rotation.x, features.bonnet ? -.91 : 0, blend);
    hatch.rotation.x = T.MathUtils.lerp(hatch.rotation.x, features.boot ? .86 : 0, blend);
    for (const lamp of brightLamps) lamp.emissiveIntensity = features.headlights ? 2.5 : 0;
    if (tail) tail.emissiveIntensity = features.taillights ? 3.25 : 0;
  }

  function cloneAssembled() {
    const clone = root.clone(true);
    for (const {object, setup} of parts) clone.getObjectByName(object.name)?.position.copy(setup);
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
