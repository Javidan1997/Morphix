import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { cylinder, part, type Palette } from './kit';

type ModelName = 'LogisticsTruck' | 'ElectricForklift' | 'VisitorCar';
export class Fleet {
  private active = true;
  private loaded = new Map<string, Promise<T.Group>>();
  constructor(private refresh: () => void) {}

  private load(file: string) {
    let pending = this.loaded.get(file);
    if (!pending) {
      pending = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
        .loadAsync(`/twincore-assets/${file}.glb`).then(asset => asset.scene);
      this.loaded.set(file,pending);
    }
    return pending;
  }

  vehicle(name: ModelName, p: Palette) {
    const root = new T.Group();
    const proxy = new T.Group();
    root.add(proxy);
    const truck = name === 'LogisticsTruck';
    const car = name === 'VisitorCar';
    if (truck) {
      part(proxy,p.white,[0,2.28,-1.45],[2.65,2.72,7.6]);
      part(proxy,p.paintBlue,[0,1.65,3.6],[2.43,2.25,2.65]);
      part(proxy,p.window,[0,2.15,4.94],[2.01,.61,.04]);
    } else if (car) {
      part(proxy,p.white,[0,.59,0],[1.92,.51,3.9]);
      part(proxy,p.window,[0,.95,-.23],[1.54,.39,2.0]);
    } else {
      part(proxy,p.orange,[0,.67,-.15],[1.42,.73,2.27]);
      for (const x of [-.57,.57]) part(proxy,p.frame,[x,1.55,.96],[.12,2.45,.15]);
      part(proxy,p.frame,[0,2.37,-.27],[1.45,.14,1.64]);
    }
    const radius = truck ? .54 : .32;
    for (const x of [-1,1]) for (const z of (truck ? [-4.32,-3.2,3.6] : car ? [-1.14,1.13] : [-.7,.7])) {
      const tire = part(proxy,p.rubber,[x*(truck ? 1.16 : car ? .83 : .67),radius,z],[radius*2,.33,radius*2],cylinder);
      tire.rotation.z = Math.PI/2;
    }
    this.load(car ? 'visitor-car' : 'fleet').then(asset => {
      if (!this.active) return;
      const model = asset.getObjectByName(name);
      if (!model) return;
      const instance = model.clone(true);
      instance.traverse(object => {
        if (object instanceof T.Mesh) object.receiveShadow = true;
      });
      root.remove(proxy);
      root.add(instance);
      this.refresh();
    }).catch(() => { /* The original geometric proxy stays interactive. */ });
    return root;
  }

  destroy() { this.active = false; }
}
