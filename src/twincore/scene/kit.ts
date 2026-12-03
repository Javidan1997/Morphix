import * as T from 'three';
import type { Coordinates } from '../catalog';
import type { Reading } from '../telemetry';

export const box = new T.BoxGeometry();
export const cylinder = new T.CylinderGeometry(.5, .5, 1, 16);
export const crown = new T.IcosahedronGeometry(.62, 1);
export const distantCrown = new T.IcosahedronGeometry(.62);
export const paletteStatus = { normal: '#58efc4', warning: '#ffc268', offline: '#ff7182' };
export const signalColor = (reading?: Reading) => paletteStatus[reading?.status ?? 'normal'];

export function randomGenerator(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function grain(kind: 'tarmac' | 'concrete' | 'corrugated' | 'terrain') {
  const side = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = side;
  const context = canvas.getContext('2d')!;
  const image = context.createImageData(side,side);
  const random = randomGenerator(291);
  for (let y = 0; y < side; y++) {
    for (let x = 0; x < side; x++) {
      const level = kind === 'corrugated' ? 220 + Math.cos(x * Math.PI / 4) * 22 : 217;
      const detail = kind === 'terrain' ? 34*Math.sin(y/17+x/14)*Math.cos(x/12)+17*Math.sin(y/6)*Math.sin(x/6) : 8*Math.sin(y/11)*Math.sin(x/17);
      const value = level + 29 * (random() - .5) + detail;
      image.data.set([value,value,value,255], (y*side+x)*4);
    }
  }
  context.putImageData(image,0,0);
  const texture = new T.CanvasTexture(canvas);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function makePalette() {
  const concrete = grain('concrete');
  const tarmac = grain('tarmac');
  const siding = grain('corrugated');
  const terrain = grain('terrain');
  terrain.wrapS = terrain.wrapT = T.RepeatWrapping;
  terrain.repeat.set(4,4);
  const matte = (color: T.ColorRepresentation, extra: T.MeshStandardMaterialParameters = {}) =>
    new T.MeshStandardMaterial({ color, roughness: .83, ...extra });
  return {
    ground: matte('#3b5130', { map:terrain }), grass: matte('#586b40', { map:terrain }), grassLight: matte('#61723c'), soil: matte('#584e38'),
    road: matte('#414c56', { map: tarmac }), pavement: matte('#858e91', { map: concrete }),
    curb: matte('#aab0a8'), paint: matte('#c7d3d2'), marking: matte('#e8b343'),
    wall: matte('#919ca2', { map: siding, bumpMap:siding, bumpScale:.045 }), lightWall: matte('#b0bac0', { map: siding }),
    slab: matte('#9ca6a5', { map: concrete }), polished: matte('#5c666a', { map: concrete, roughness:.42 }),
    roof: matte('#637180', { map: concrete }), roofDark: matte('#50616e', { map: concrete }),
    shadow: matte('#283641'), window: matte('#31566e', { metalness: .55, roughness: .26 }),
    glass: matte('#638b9f', { metalness:.22, roughness:.24, transparent:true, opacity:.28, depthWrite:false }),
    frame: matte('#324652', { metalness:.45, roughness:.5 }), steel: matte('#7e8d96', { metalness:.52, roughness:.47 }),
    warm: matte('#c6934e', { emissive:'#ffac43', emissiveIntensity:.44 }),
    solar: matte('#284f88', { metalness:.52, roughness:.27 }), solarLine: matte('#6188ac', {metalness:.42}),
    bark: matte('#504837'), leaf: matte('#4c6732'), darkLeaf: matte('#2f4426'), lightLeaf: matte('#657b3a'),
    orange: matte('#e4a928', { roughness:.45 }), safety: matte('#f1b52e'),
    paintBlue: matte('#316d8b'), paper: matte('#b38b5e'), tape: matte('#d7ba85'), white: matte('#dbe0dd'),
    rubber: matte('#26333c'), core: matte('#385e69'), cyan: matte('#4de2db', { emissive:'#30ccc7', emissiveIntensity:.48 }),
    water: matte('#366c6e', { metalness:.5, roughness:.24 }), fence: matte('#697981', { metalness:.5, roughness:.5 }),
  };
}

export type Palette = ReturnType<typeof makePalette>;
interface Form { position: Coordinates; size: Coordinates; rotation: Coordinates; tint?: T.ColorRepresentation }
export class Kit {
  private forms = new Map<T.Material, Map<T.BufferGeometry, Form[]>>();

  shape(material: T.Material, position: Coordinates, size: Coordinates, geometry: T.BufferGeometry = box, rotation: Coordinates = [0,0,0], tint?: T.ColorRepresentation) {
    let meshes = this.forms.get(material);
    if (!meshes) this.forms.set(material, meshes = new Map());
    let instances = meshes.get(geometry);
    if (!instances) meshes.set(geometry, instances = []);
    instances.push({ position, size, rotation, tint });
  }

  rect(m: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, yaw = 0, tint?: T.ColorRepresentation) {
    this.shape(m,[x,y,z],[w,h,d],box,[0,yaw,0],tint);
  }

  tube(m: T.Material, x: number, y: number, z: number, r: number, h: number, tilt = 0) {
    this.shape(m,[x,y,z],[r*2,h,r*2],cylinder,[0,0,tilt]);
  }

  bake(root = new T.Group(), castsShadow = true) {
    const dummy = new T.Object3D();
    const color = new T.Color();
    for (const [material, geometries] of this.forms) {
      for (const [geometry, values] of geometries) {
        const mesh = new T.InstancedMesh(geometry,material,values.length);
        values.forEach((form,i) => {
          dummy.position.set(...form.position);
          dummy.scale.set(...form.size);
          dummy.rotation.set(...form.rotation);
          dummy.updateMatrix();
          mesh.setMatrixAt(i,dummy.matrix);
          if (form.tint !== undefined) mesh.setColorAt(i,color.set(form.tint));
        });
        mesh.castShadow = castsShadow && !material.transparent;
        mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        root.add(mesh);
      }
    }
    return root;
  }
}

export function part(root: T.Object3D, material: T.Material, position: Coordinates, size: Coordinates, geometry: T.BufferGeometry = box) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(...position);
  mesh.scale.set(...size);
  mesh.receiveShadow = true;
  root.add(mesh);
  return mesh;
}

export function sign(root: T.Group, value: string, position: Coordinates, width: number, height: number, color = '#e4e9e7') {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 64;
  const context = canvas.getContext('2d')!;
  context.font = '700 35px monospace';
  context.fillStyle = color;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(value,160,32,300);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const label = new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({ map, transparent:true, depthWrite:false }));
  label.position.set(...position);
  root.add(label);
}

export interface Motion { run(dt: number, reading?: Reading): void; asset?: string }
export interface Hit { id: string; object: T.Object3D; position: T.Vector3; size: T.Vector3 }
export interface World { group: T.Group; motion: Motion[]; hits: Hit[]; lights?: Map<string, T.MeshStandardMaterial> }

export function hit(id: string, position: Coordinates, size: Coordinates): Hit {
  const object = new T.Mesh(box, new T.MeshBasicMaterial({ visible:false }));
  object.position.set(...position);
  object.scale.set(...size);
  object.updateMatrixWorld(true);
  return { id, object, position: object.position.clone(), size: object.scale.clone() };
}

export function disposeTree(root: T.Object3D) {
  const geometries = new Set<T.BufferGeometry>();
  const materials = new Set<T.Material>();
  const maps = new Set<T.Texture>();
  root.traverse(object => {
    if (object instanceof T.InstancedMesh) object.dispose();
    if (object instanceof T.Mesh) {
      geometries.add(object.geometry);
      for (const material of [object.material].flat()) materials.add(material);
    }
  });
  for (const material of materials) {
    for (const value of Object.values(material)) if (value instanceof T.Texture) maps.add(value);
    material.dispose();
  }
  for (const geometry of geometries) if (geometry !== box && geometry !== cylinder && geometry !== crown && geometry !== distantCrown) geometry.dispose();
  for (const map of maps) map.dispose();
}

export function isRunning(reading?: Reading) { return reading?.status !== 'offline'; }
