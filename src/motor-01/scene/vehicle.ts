import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { ambient, calipers, colors, finishes, paints, stitching, type Configuration, type Features, type Wheel } from '../configuration';
import { makeRim } from './wheels';

export const assetRoot = '/motor-01-assets/';
const interiorNames = new Set(['interior','leather','leather_quilted','suede','screen','brushed_metal','light_amber']);
const rimNames = ['wheel_FL','wheel_FR','wheel_RL','wheel_RR'] as const;

function texture(size:number, paint:(context:CanvasRenderingContext2D)=>void) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  paint(canvas.getContext('2d')!);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return map;
}

function leatherMap(color:string, thread:string, quilt:boolean) {
  const map=texture(256,context=>{
    context.fillStyle=color;
    context.fillRect(0,0,256,256);
    let seed=13;
    for(let i=0;i<9500;i++) {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const x=seed&255,y=(seed>>>13)&255;
      context.fillStyle=(i%3)?'rgba(25,19,16,.16)':'rgba(255,232,198,.10)';
      context.fillRect(x,y,1+(i%2),1);
    }
    if(quilt) {
      context.setLineDash([2,2.7]);
      context.strokeStyle=thread;
      context.globalAlpha=.78;
      context.lineWidth=1.05;
      for(let i=-4;i<9;i++) {
        context.beginPath();context.moveTo(i*47,0);context.lineTo(i*47+96,256);context.stroke();
        context.beginPath();context.moveTo(i*47,0);context.lineTo(i*47-96,256);context.stroke();
      }
    }
  });
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.repeat.set(quilt?1:2,quilt?1:2);
  return map;
}

function dashboardGraph() {
  return texture(512,context=>{
    context.fillStyle='#141618';context.fillRect(0,0,512,512);
    const highlight=context.createLinearGradient(0,0,512,512);
    highlight.addColorStop(0,'#241b18');highlight.addColorStop(1,'#080b0d');
    context.fillStyle=highlight;context.fillRect(19,28,474,456);
    context.lineWidth=4;context.strokeStyle='#b97e54';
    context.beginPath();context.arc(256,259,147,Math.PI*.72,Math.PI*2.28);context.stroke();
    for(let i=0;i<=20;i++) {
      const a=Math.PI*(.72+i*1.56/20);
      context.strokeStyle=i>16?'#d66f55':'#7f7064';
      context.beginPath();context.moveTo(256+Math.cos(a)*133,259+Math.sin(a)*133);context.lineTo(256+Math.cos(a)*145,259+Math.sin(a)*145);context.stroke();
    }
    context.textAlign='center';context.fillStyle='#eddfce';context.font='600 88px system-ui';context.fillText('0',256,271);
    context.font='20px system-ui';context.fillText('km/h',256,306);
    context.font='22px system-ui';context.fillText('P',256,367);context.fillText('MOTOR 01',256,95);
    context.fillStyle='#dba47c';context.font='18px system-ui';context.fillText('24 °C',412,280);
  });
}

function halo() {
  return texture(128,context=>{
    const gradient=context.createRadialGradient(64,64,0,64,64,63);
    gradient.addColorStop(0,'rgba(255,255,255,.76)');
    gradient.addColorStop(.24,'rgba(255,255,255,.25)');
    gradient.addColorStop(1,'rgba(255,255,255,0)');
    context.fillStyle=gradient;context.fillRect(0,0,128,128);
  });
}

type NamedMaterial = T.MeshStandardMaterial | T.MeshPhysicalMaterial;
type Part = { object:T.Object3D; base:T.Vector3; offset:T.Vector3 };
type GarageWheel = { original:T.Mesh[]; host:T.Object3D; customs:Partial<Record<Wheel,T.Object3D>> };
const materialList=(mesh:T.Mesh): T.Material[]=>Array.isArray(mesh.material)?mesh.material:[mesh.material];

function find(root:T.Object3D,name:string) {
  const object=root.getObjectByName(name);
  if(!object) throw new Error(`Tevy component missing: ${name}`);
  return object;
}

export function modelLoader(renderer:T.WebGLRenderer,software=false) {
  const ktx=new KTX2Loader().setWorkerLimit(2).setTranscoderPath(assetRoot+'basis/').detectSupport(renderer);
  const gltf=new GLTFLoader().setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
  return {
    async load(level:0|1,progress?:(value:number)=>void) {
      const model=await gltf.loadAsync(assetRoot+`tevy-lod${level}.glb`,event=>{
        if(event.lengthComputable) progress?.(Math.min(.95,event.loaded/event.total));
      });
      return makeVehicle(model.scene,software);
    },
    dispose:()=>ktx.dispose(),
  };
}

export function makeVehicle(root:T.Group,software=false) {
  root.name='Motor01';
  const source=find(root,'supercar');
  const body=find(root,'body');
  const interior=new T.Group();
  interior.name='Cabin';
  const lower=new T.Group();
  lower.name='Underbody';
  source.add(interior,lower);
  root.updateMatrixWorld(true);
  for(const object of [...body.children]) {
    if(!(object instanceof T.Mesh)) continue;
    const name=materialList(object)[0].name;
    if(interiorNames.has(name)) interior.attach(object);
    if(name==='underbody') lower.attach(object);
  }
  interior.attach(find(root,'steering_wheel'));
  const materials=new Map<string,Set<NamedMaterial>>();
  let cabinCarbon:NamedMaterial|undefined;
  const headMeshes:T.Mesh[]=[];
  const tailMeshes:T.Mesh[]=[];
  const lenses:NamedMaterial[]=[];
  root.traverse(object=>{
    if(!(object instanceof T.Mesh)) return;
    object.castShadow=true;object.receiveShadow=true;
    const was=materialList(object);
    const ancestry=[object.parent?.name,object.parent?.parent?.name,object.parent?.parent?.parent?.name];
    const updated=was.map(raw=>{
      if(!(raw instanceof T.MeshStandardMaterial)) return raw;
      let material:NamedMaterial=raw;
      if(raw.name==='carbon' && ancestry.includes('steering_wheel')) {
        cabinCarbon ||= raw.clone();cabinCarbon.name='cabin_carbon';material=cabinCarbon;
      }
      const name=material.name;
      if(name==='tire') material.roughness=.92;
      if(name==='glass'||name==='glass_clear'||name.startsWith('lens_')) {
        object.castShadow=false;
        if(material instanceof T.MeshPhysicalMaterial) {
          material.thickness=name.startsWith('lens_')?.005:.018;
          if(software){
            material.transmission=0;
            material.transparent=true;
            material.opacity=name.startsWith('lens_') ? .23 : .43;
            material.depthWrite=false;
          }
          if(name==='glass'||name==='glass_clear') lenses.push(material);
        }
      }
      if(name==='light_drl'||name==='light_front') headMeshes.push(object);
      if(name==='light_rear') tailMeshes.push(object);
      let list=materials.get(name);
      if(!list)materials.set(name,list=new Set());
      list.add(material);
      return material;
    });
    object.material=Array.isArray(object.material)?updated:updated[0];
  });
  const doors=[find(root,'door_L'),find(root,'door_R')];
  const bonnet=find(root,'bonnet'),boot=find(root,'boot'),wing=find(root,'wing');
  const steer=[find(root,'steer_FL'),find(root,'steer_FR')];
  const wheelRigs:GarageWheel[]=rimNames.map(name=>{
    const host=find(root,name);
    const original:T.Mesh[]=[];
    host.traverse(object=>{if(object instanceof T.Mesh && materialList(object).some(item=>item.name==='rim_paint'))original.push(object);});
    return {original,host,customs:{}};
  });
  const patterns=new Map<Wheel,T.Group>();
  const variations= new Map<string,T.Texture>();
  const carbonOriginal=new Map<NamedMaterial,{map:T.Texture|null;normal:T.Texture|null}>();
  for(const name of ['carbon','cabin_carbon']) for(const m of materials.get(name)??[]) carbonOriginal.set(m,{map:m.map,normal:m.normalMap});
  const glow=halo();
  const sprites:T.Sprite[]=[];
  const lightGroup=new T.Group();
  lightGroup.name='LightHalos';
  source.add(lightGroup);
  root.updateMatrixWorld(true);
  for(const [list,color,size] of [[headMeshes,'#e2efff',.27],[tailMeshes,'#ff223f',.32]] as const) {
    for(const side of [-1,1]) {
      const average=new T.Vector3();let total=0;
      const point=new T.Vector3();
      for(const mesh of list) {
        const positions=mesh.geometry.attributes.position;
        for(let i=0;i<positions.count;i++) {
          point.fromBufferAttribute(positions,i).applyMatrix4(mesh.matrixWorld);
          if(Math.sign(point.x)!==side)continue;
          average.add(point);total++;
        }
      }
      if(!total)continue;
      average.multiplyScalar(1/total);
      const light=new T.Sprite(new T.SpriteMaterial({map:glow,color,opacity:.29,blending:T.AdditiveBlending,depthWrite:false}));
      light.position.copy(source.worldToLocal(average));light.position.z+=list===headMeshes?.033:-.035;
      light.scale.set(size,size*.74,1);
      lightGroup.add(light);sprites.push(light);
    }
  }

  const cabinLight=new T.PointLight('#ff945e',.40,1.9,2);
  cabinLight.name='Cabin ambient light';
  cabinLight.position.set(0,.92,.10);
  interior.add(cabinLight);
  const contourMat=new T.MeshBasicMaterial({color:'#ff945e',toneMapped:false});
  for(const side of [-1,1]) {
    const spline=new T.CatmullRomCurve3([
      new T.Vector3(.10*side,.690,.50),new T.Vector3(.30*side,.805,.64),
      new T.Vector3(.53*side,.783,.63),new T.Vector3(.67*side,.748,.55),
    ]);
    const contour=new T.Mesh(new T.TubeGeometry(spline,16,.0019,4),contourMat);
    interior.add(contour);
  }
  const graph=dashboardGraph();
  const screen=new T.Mesh(new T.PlaneGeometry(.233,.122),new T.MeshBasicMaterial({map:graph,toneMapped:false,color:'#bcb2a7'}));
  screen.name='Motor01InstrumentPanel';
  screen.position.set(.365,.848,.312);
  screen.rotation.y=Math.PI;
  screen.rotation.x=-.18;
  interior.add(screen);

  const parts:Part[]=[];
  const add=(object:T.Object3D,x:number,y:number,z:number)=>parts.push({object,base:object.position.clone(),offset:new T.Vector3(x,y,z)});
  add(body,0,.77,0);add(interior,0,.35,-.03);add(lower,0,-.11,0);
  add(find(root,'details'),0,.77,0);add(find(root,'glass'),0,.77,0);
  add(bonnet,0,.74,.55);add(boot,0,.81,-.43);add(wing,0,.92,-.47);
  add(doors[0],.53,.61,.04);add(doors[1],-.53,.61,.04);
  add(steer[0],.61,-.025,.07);add(steer[1],-.61,-.025,.07);
  add(wheelRigs[2].host,.60,-.025,-.08);add(wheelRigs[3].host,-.60,-.025,-.08);
  add(find(root,'caliper_RL'),.60,-.025,-.08);add(find(root,'caliper_RR'),-.60,-.025,-.08);
  add(lightGroup,0,.77,0);
  let config:Configuration|undefined;
  let explosion=0;
  let lift=1;
  const use=(name:string,change:(material:NamedMaterial)=>void)=>materials.get(name)?.forEach(change);

  function apply(next:Configuration) {
    const previous=config;
    config=next;
    if(!previous||next.paint!==previous.paint||next.finish!==previous.finish) {
      const finish=finishes[next.finish];
      use('paint',material=>{
        material.color.set(paints[next.paint].color);
        material.roughness=finish.roughness;material.metalness=finish.metalness;
        material.normalScale.setScalar(next.finish==='metallic'?.24:.105);
        if(material instanceof T.MeshPhysicalMaterial){material.clearcoat=finish.coat;material.clearcoatRoughness=finish.coatRoughness;}
      });
    }
    if(!previous||next.caliper!==previous.caliper)use('caliper',m=>m.color.set(calipers[next.caliper]));
    if(!previous||next.tint!==previous.tint)for(const m of lenses) {
      m.color.set(next.tint?'#62747c':'#9baea9');
      if(m instanceof T.MeshPhysicalMaterial) {
        m.transmission=software ? 0 : next.tint ? .75 : .96;
        if(software)m.opacity=next.tint ? .61 : .37;
        m.roughness=next.tint ? .098 : .056;
        m.ior=1.38;
      }
    }
    if(!previous||next.upholstery!==previous.upholstery||next.seat!==previous.seat||next.stitch!==previous.stitch) {
      for(const [name,quilt] of [['leather',false],['leather_quilted',true],['suede',false]] as const) {
        const key=[next.upholstery,next.stitch,next.seat,quilt].join(':');
        let map=variations.get(key);
        if(!map){
          if(variations.size>10){const entry=variations.entries().next().value;if(entry){entry[1].dispose();variations.delete(entry[0]);}}
          map=leatherMap(colors[next.upholstery],stitching[next.stitch],quilt);variations.set(key,map);
        }
        use(name,m=>{
          m.map=map!;
          m.color.setScalar(name==='suede'?.48:1);
          m.roughness=next.seat==='suede'&&quilt?.94:next.seat==='nappa'?.52:.65;
          m.normalScale.setScalar(next.seat==='suede'&&quilt?.34:.59);
          m.needsUpdate=true;
        });
      }
    }
    if(!previous||next.carbon!==previous.carbon||next.trim!==previous.trim)for(const [material,original] of carbonOriginal) {
      const cabin=material.name==='cabin_carbon';
      const carbon=cabin?next.trim==='carbon':next.carbon;
      material.map=carbon?original.map:null;
      material.normalMap=carbon?original.normal:null;
      material.color.set(carbon?'#cccccc':cabin&&next.trim==='aluminium'?'#94989b':'#282a2c');
      material.metalness=carbon?.18:cabin&&next.trim==='aluminium'?.87:.31;
      material.roughness=carbon?.31:.43;
      material.needsUpdate=true;
    }
    if(!previous||next.wheel!==previous.wheel) {
      for(const wheel of wheelRigs) {
        for(const rim of Object.values(wheel.customs))rim.visible=false;
        for(const mesh of wheel.original)mesh.visible=next.wheel==='y';
        if(next.wheel==='y')continue;
        let rim=wheel.customs[next.wheel];
        if(!rim) {
          if(!patterns.has(next.wheel))patterns.set(next.wheel,makeRim(next.wheel));
          rim=patterns.get(next.wheel)!.clone(true);wheel.customs[next.wheel]=rim;wheel.host.add(rim);
        }
        rim.visible=true;
      }
    }
    cabinLight.color.set(ambient[next.ambient]);
    cabinLight.intensity=next.ambient==='off'?0:.37;
    contourMat.color.set(ambient[next.ambient]);
    contourMat.visible=next.ambient!=='off';
  }

  function animate(features:Features,dt:number,reduced:boolean) {
    const blend=reduced?1:1-Math.exp(-dt*8);
    explosion=T.MathUtils.lerp(explosion,features.exploded,blend);
    for(const part of parts)part.object.position.copy(part.base).addScaledVector(part.offset,explosion);
    doors[0].rotation.y=T.MathUtils.lerp(doors[0].rotation.y,-1.07*Number(features.left),blend);
    doors[1].rotation.y=T.MathUtils.lerp(doors[1].rotation.y,1.07*Number(features.right),blend);
    bonnet.rotation.x=T.MathUtils.lerp(bonnet.rotation.x,.64*Number(features.bonnet),blend);
    boot.rotation.x=T.MathUtils.lerp(boot.rotation.x,.66*Number(features.boot),blend);
    lift=T.MathUtils.lerp(lift,Number(config?.spoiler??true),blend);
    wing.visible=lift>.015;
    wing.position.y+=.14*lift;
    wing.rotation.x=-.13*lift;
    use('light_drl',m=>m.emissiveIntensity=features.headlights?4.15:0);
    use('light_front',m=>m.emissiveIntensity=features.headlights?6.25:0);
    use('light_rear',m=>m.emissiveIntensity=features.taillights?5.4:0);
    for(const [index,sprite] of sprites.entries())sprite.visible=index<2?features.headlights:features.taillights;
  }

  function cloneAssembled() {
    const clone=root.clone(true);
    const partTransforms=parts.map(part=>({ ...part,name:part.object.name }));
    for(const part of partTransforms)clone.getObjectByName(part.name)?.position.copy(part.base);
    for(const node of [...doors,bonnet,boot])clone.getObjectByName(node.name)?.rotation.set(0,0,0);
    const copyWing=clone.getObjectByName('wing');
    if(copyWing){
      copyWing.visible=config?.spoiler??true;
      copyWing.position.y+=copyWing.visible ? .14 : 0;
      copyWing.rotation.x=copyWing.visible ? -.13 : 0;
    }
    for(const name of ['LightHalos','Cabin ambient light'])clone.getObjectByName(name)?.removeFromParent();
    return clone;
  }

  return {root,apply,animate,cloneAssembled,environmentLight: cabinLight};
}

export type VehicleRig=ReturnType<typeof makeVehicle>;

export function disposeObjects(root:T.Object3D) {
  const materials=new Set<T.Material>(), geometries=new Set<T.BufferGeometry>(), textures=new Set<T.Texture>();
  root.traverse(object=>{
    if(object instanceof T.Mesh){geometries.add(object.geometry);for(const m of materialList(object))materials.add(m);}
    if(object instanceof T.Sprite)materials.add(object.material);
  });
  for(const material of materials) {
    for(const v of Object.values(material))if(v instanceof T.Texture)textures.add(v);
    material.dispose();
  }
  for(const geometry of geometries)geometry.dispose();
  for(const map of textures)map.dispose();
}
