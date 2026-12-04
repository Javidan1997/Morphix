import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import type { Environment } from '../configuration';

const cube=new T.BoxGeometry();
const round=new T.CylinderGeometry(1,1,1,96);

export function seeded(seed:number) {
  return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}

export function grain(kind:'concrete'|'stone'|'timber', repeat=1) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=256;
  const context=canvas.getContext('2d')!;
  const image=context.createImageData(256,256);
  const random=seeded(8054);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++) {
    const coarse=Math.sin(x/20+y/37)*Math.sin(y/13-x/29);
    const wood=Math.sin(x*.47+Math.sin(y*.051)*.55)+Math.cos(x*.21+y*.04);
    const texture=kind==='timber'?wood*13:coarse*(kind==='stone'?22:12);
    const tone=215+texture+(random()-.5)*29;
    image.data.set([tone,tone,tone,255],(y*256+x)*4);
  }
  context.putImageData(image,0,0);
  const texture=new T.CanvasTexture(canvas);
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.repeat.set(repeat,repeat);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=6;
  return texture;
}

export function box(root:T.Object3D,material:T.Material,x:number,y:number,z:number,w:number,h:number,d:number) {
  const model=new T.Mesh(cube,material);
  model.position.set(x,y,z);model.scale.set(w,h,d);model.receiveShadow=true;
  root.add(model);return model;
}
export function cyl(root:T.Object3D,material:T.Material,x:number,y:number,z:number,r:number,h:number) {
  const model=new T.Mesh(round,material);
  model.position.set(x,y,z);model.scale.set(r,h,r);model.receiveShadow=true;
  root.add(model);return model;
}
export function line(root:T.Object3D,material:T.Material,a:T.Vector3,b:T.Vector3,radius:number) {
  const piece=new T.Mesh(new T.CylinderGeometry(radius*.62,radius,a.distanceTo(b),7),material);
  piece.position.copy(a).add(b).multiplyScalar(.5);
  piece.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());
  root.add(piece);
  return piece;
}

export function olive(root:T.Object3D,x:number,y:number,z:number,size:number,seed:number,cypress=false) {
  const group=new T.Group();group.position.set(x,y,z);root.add(group);
  const bark=new T.MeshStandardMaterial({color:cypress?'#444031':'#554637',roughness:.94});
  const leaf=new T.MeshStandardMaterial({color:cypress?'#2e452e':'#4a5133',roughness:.89});
  const light=new T.MeshStandardMaterial({color:cypress?'#3e5331':'#676a3d',roughness:.84});
  const random=seeded(seed);
  line(group,bark,new T.Vector3(0,0,0),new T.Vector3(-.065,size*.85,.05),size*.045);
  const shape=new T.IcosahedronGeometry(1,1);
  const meshes=[new T.InstancedMesh(shape,leaf,cypress?31:52),new T.InstancedMesh(shape,light,cypress?15:28)];
  const proxy=new T.Object3D();
  for(const item of meshes) {
    for(let i=0;i<item.count;i++) {
      const t=random(),angle=random()*Math.PI*2;
      const width=cypress?.14+Math.sin(t*Math.PI)*.20:.27+random()*.61;
      proxy.position.set(Math.cos(angle)*width*size*.48,size*(cypress?.17+t*.83:.54+t*.39),Math.sin(angle)*width*size*.43);
      const radius=size*(cypress?.045+random()*.08:.06+random()*.103);
      proxy.scale.set(radius*(.72+random()*.52),radius*(cypress?1.82:.67+random()*.49),radius);
      proxy.rotation.set(random(),angle,random());
      proxy.updateMatrix();
      item.setMatrixAt(i,proxy.matrix);
      if(!cypress&&i%13===0)line(group,bark,new T.Vector3(0,size*.47,0),proxy.position.clone(),size*.012);
    }
    item.castShadow=true;item.receiveShadow=true;item.computeBoundingSphere();group.add(item);
  }
}

function reflection(radius:number,height:number,color:string,strength:number,modest:boolean) {
  const reflect=new Reflector(new T.CircleGeometry(radius,96),{color,textureWidth:modest?384:896,textureHeight:modest?320:640,multisample:0,clipBias:.002});
  reflect.rotation.x=-Math.PI/2;
  reflect.position.y=height;
  const m=reflect.material as T.ShaderMaterial;
  m.transparent=true;m.depthWrite=false;
  m.fragmentShader=m.fragmentShader.replace('gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',`gl_FragColor = vec4( blendOverlay( base.rgb, color ), ${strength.toFixed(2)} );`);
  m.fragmentShader=m.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
    vec2 p = vUv.xy / vUv.w;
    vec4 base = texture2D(tDiffuse,p) * .34;
    base += texture2D(tDiffuse, p + vec2(.0025,.003))*.165;
    base += texture2D(tDiffuse, p - vec2(.0025,.003))*.165;
    base += texture2D(tDiffuse, p + vec2(.004,-.0025))*.165;
    base += texture2D(tDiffuse, p - vec2(.004,-.0025))*.165;
  `);
  return reflect;
}

export interface SetPiece {
  group:T.Group;
  turntable:T.Group;
  reflectors:Reflector[];
  tick?(seconds:number):void;
}

export function baseStage(id:Environment,reflections:boolean,modest:boolean):SetPiece {
  const group=new T.Group();group.name=id;
  const turntable=new T.Group();group.add(turntable);
  const concrete=grain(id==='riviera'?'stone':'concrete',5);
  const floor=new T.MeshStandardMaterial({color:id==='night'?'#24292f':id==='riviera'?'#8c7863':'#53453b',map:concrete,bumpMap:concrete,bumpScale:id==='night'?.009:.026,roughness:id==='night'?.51:.46,metalness:.17});
  const stageStone=new T.MeshStandardMaterial({color:id==='night'?'#35393f':id==='riviera'?'#827261':'#4d4036',map:concrete,bumpMap:concrete,bumpScale:.012,roughness:id==='night'?.46:.37,metalness:.12});
  const satin=new T.MeshStandardMaterial({color:'#302b28',metalness:.64,roughness:.4});
  const copper=new T.MeshBasicMaterial({color:new T.Color(id==='night'?'#dfb38f':'#ffbd79').multiplyScalar(1.42)});
  box(group,floor,0,-.37,0,36,.34,34);
  cyl(turntable,satin,0,-.139,0,3.53,.21);
  cyl(turntable,stageStone,0,-.031,0,3.49,.06);
  const ring=new T.Mesh(new T.TorusGeometry(3.535,.0085,8,144),copper);
  ring.rotation.x=-Math.PI/2;ring.position.y=-.144;turntable.add(ring);
  const segment=new T.MeshBasicMaterial({color:'#e3b998',transparent:true,opacity:.4});
  for(let i=0;i<12;i++) {
    const a=i*Math.PI/6;
    const tick=box(turntable,segment,Math.cos(a)*3.414,.001,Math.sin(a)*3.414,.031,.002,.108);
    tick.rotation.y=-a+Math.PI/2;
  }
  const lines=new T.MeshBasicMaterial({color:id==='riviera'?'#504235':'#312b26',transparent:true,opacity:.31});
  for(let i=-8;i<=8;i++) {
    box(group,lines,0,-.198,i*1.75,32,.004,.014);
    box(group,lines,i*1.75,-.197,0,.014,.004,32);
  }
  const mirrors:Reflector[]=[];
  if(reflections) {
    const stage=reflection(3.48,.001,id==='night'?'#565e68':'#65564d',id==='night'?.39:.27,modest);
    group.add(stage);mirrors.push(stage);
  }
  return {group,turntable,reflectors:mirrors};
}

export function signatureStage(reflections:boolean,modest:boolean) {
  const result=baseStage('signature',reflections,modest);
  const {group}=result;
  const stone=grain('concrete',2);
  const timberTexture=grain('timber');
  const plaster=new T.MeshStandardMaterial({color:'#898078',map:stone,bumpMap:stone,bumpScale:.02,roughness:.71});
  const stoneTrim=new T.MeshStandardMaterial({color:'#b3a69a',map:stone,roughness:.57});
  const dark=new T.MeshStandardMaterial({color:'#262628',roughness:.47,metalness:.62});
  const timber=new T.MeshStandardMaterial({color:'#654331',map:timberTexture,bumpMap:timberTexture,bumpScale:.011,roughness:.59});
  const light=new T.MeshBasicMaterial({color:new T.Color('#ffd1a0').multiplyScalar(1.54)});
  const pane=new T.MeshPhysicalMaterial({color:'#c0ceda',roughness:.18,metalness:.24,transparent:true,opacity:.11,depthWrite:false});
  box(group,plaster,-6.8,2.28,-6.35,5.5,4.89,1.0);
  box(group,plaster,-9.45,2.28,0,1.02,4.89,12.2);
  box(group,plaster,0,4.91,-2.0,20.4,.64,11.8);
  box(group,stoneTrim,-6.7,0,-5.8,5.32,.19,.26);
  box(group,timber,-4.0,2.26,-6.02,.74,4.57,.45);
  for(let x=-4.3;x<=-3.66;x+=.094)box(group,timber,x,2.27,-5.76,.055,4.54,.11);
  for(const y of [.10,4.59])box(group,dark,4.01,y,-6.13,15.5,.13,.10);
  for(let x=-3.55;x<=11.6;x+=1.7){
    box(group,dark,x,2.35,-6.13,.066,4.63,.13);
    box(group,pane,x+.825,2.34,-6.17,1.64,4.5,.02);
  }
  for(let z=-5.1;z<5.3;z+=1.7)box(group,dark,11.58,2.36,z,.11,4.65,.06);
  box(group,dark,11.58,.11,-.37,.13,.1,10.2);
  box(group,dark,11.58,4.61,-.37,.13,.1,10.2);
  box(group,light,-6.7,4.565,-5.82,5.1,.027,.045);
  box(group,light,-8.9,.18,-2.4,.038,.028,6.6);
  box(group,light,5.7,4.58,-5.89,11.1,.042,.042);
  for(const x of [-2.8,2.8]) {
    box(group,dark,x,4.37,-.05,.11,.32,6.75);
    box(group,light,x,4.197,-.05,.094,.024,6.54);
  }
  const bowl=new T.MeshStandardMaterial({color:'#726758',roughness:.75,map:stone});
  cyl(group,bowl,-5.38,.215,-4.07,.49,.76);
  const soil=new T.MeshStandardMaterial({color:'#3b3328',roughness:.95});
  cyl(group,soil,-5.38,.611,-4.07,.464,.018);
  olive(group,-5.38,.61,-4.07,2.63,4760);
  const wool=new T.MeshStandardMaterial({color:'#827363',roughness:.91});
  box(group,wool,-6.65,.18,-2.64,2.85,.48,.95);
  box(group,wool,-6.65,.54,-2.97,2.85,.45,.28);
  const loungeLight=new T.PointLight('#ffaf76',12,8,2);
  loungeLight.position.set(-5.9,3.65,-5.38);group.add(loungeLight);
  return result;
}

export function contactShadow(root:T.Group) {
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=128;
  const context=canvas.getContext('2d')!;
  context.save();context.scale(2,1);
  const radial=context.createRadialGradient(64,64,3,64,64,64);
  radial.addColorStop(0,'rgba(5,3,2,.91)');radial.addColorStop(.53,'rgba(10,8,6,.65)');radial.addColorStop(1,'rgba(12,10,7,0)');
  context.fillStyle=radial;context.fillRect(0,0,128,128);context.restore();
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
  const patch=new T.Mesh(new T.PlaneGeometry(3.08,5.36),material);
  patch.rotation.x=-Math.PI/2;patch.position.y=.009;patch.renderOrder=2;root.add(patch);
  const tireShadows=new T.PlaneGeometry(.66,.49);
  const tireMaterial=material.clone();
  tireMaterial.opacity=.48;
  const tires=[[-.765,1.22],[.765,1.22],[-.779,-1.267],[.779,-1.267]].map(([x,z])=>{
    const tire=new T.Mesh(tireShadows,tireMaterial);
    tire.rotation.x=-Math.PI/2;tire.position.set(x,.011,z);tire.renderOrder=2;
    root.add(tire);
    return {tire,x,z};
  });
  return (frontOffset:number,rearOffset:number)=>{
    for (const {tire,x,z} of tires) tire.position.x=x+Math.sign(x)*(z>0?frontOffset:rearOffset)*.001;
  };
}
