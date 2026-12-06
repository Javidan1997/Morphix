import {
  BoxGeometry, ConeGeometry, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry,
  InstancedMesh, Mesh, MeshStandardMaterial, Shape, SphereGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createVegetation, createPedestrianKit } from './scene-detail.js';

// Retail villages, landscaped squares and the yacht club are built on the same world scale as the tower.
export function createMarinaDistrict(parent, modest=false) {
  const root=new Group();root.name='MAISON marina and waterfront village';parent.add(root);
  const box=new BoxGeometry(),round=new RoundedBoxGeometry(1,1,1,2,.10),cylinder=new CylinderGeometry(.5,.5,1,14),leaf=new IcosahedronGeometry(.5,1),sphere=new SphereGeometry(.5,8,6),umbrella=new ConeGeometry(.5,1,12);
  const material=(color,extra={})=>new MeshStandardMaterial({color,roughness:.72,...extra});
  const stone=material('#bdb29b'),limestone=material('#e6d9bf'),wood=material('#a47d53'),darkwood=material('#725341'),sand=material('#d2bfa0'),roof=material('#796e62'),bronze=material('#655d4e',{metalness:.52,roughness:.43}),metal=material('#727c7d',{metalness:.56,roughness:.37}),glass=material('#4a6678',{metalness:.50,roughness:.21}),waterglass=material('#7996a1',{metalness:.48,roughness:.22,transparent:true,opacity:.47,depthWrite:false});
  const warm=material('#c5a17a',{emissive:'#ffad60',emissiveIntensity:.45}),lamp=material('#f3d6a4',{emissive:'#ffbc71',emissiveIntensity:.65}),deck=material('#9e876c'),grass=material('#667c52'),soil=material('#5e6550'),bark=material('#786244'),foliage=material('#52694a'),pale=material('#e8e2d1'),red=material('#965b46'),navy=material('#2b4558');
  function mesh(group,mat,x,y,z,w,h,d,geometry=box,turn=0){const o=new Mesh(geometry,mat);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=turn;o.receiveShadow=true;group.add(o);return o;}
  const put=(...args)=>mesh(root,...args);
  const vegetation=createVegetation(modest?.63:1),people=createPedestrianKit();
  const diners=[];
  function tree(x,z,height=3.2){
    const variant=vegetation.variants[Math.abs(Math.round(x+z*7))%vegetation.variants.length];
    const turn=x*.11+z*.37;
    put(vegetation.barkMaterial,x,.15,z,height,height,height,variant.trunk,turn);
    put(vegetation.leafMaterial,x,.15,z,height,height,height,variant.leaf,turn);
  }
  function streetLamp(x,z,base=.19){put(bronze,x,base+1.1,z,.085,2.2,.085,cylinder);put(lamp,x,base+2.27,z,.22,.20,.22,sphere);}
  function planter(x,z,w=2.2,d=1.2){put(stone,x,.27,z,w,.26,d,round);put(soil,x,.42,z,w-.15,.07,d-.15,round);for(let i=0;i<3;i++)put(foliage,x-w*.28+i*w*.28,.62,z,.45,.40,.42,leaf);}
  function table(x,z,base=.2,color=pale){
    put(bronze,x,base+.35,z,.065,.7,.065,cylinder);
    put(wood,x,base+.70,z,.56,.055,.56,cylinder);
    put(color,x,base+.76,z,1.04,.085,1.04,cylinder);
    for(const side of [-1,1]){
      put(wood,x+side*.71,base+.39,z,.43,.09,.46,round);
      put(wood,x+side*.91,base+.65,z,.065,.48,.43,round);
      for(const leg of [-1,1])for(const depth of [-1,1])put(bronze,x+side*.71+leg*.15,base+.18,z+depth*.15,.035,.36,.035,cylinder);
      // Plates, glassware and linen make the restaurant legs/tabletop read at human scale.
      put(pale,x+side*.28,base+.814,z,.24,.026,.24,cylinder);
      put(waterglass,x+side*.24,base+.89,z-.22,.075,.13,.075,cylinder);
      put(sand,x+side*.22,base+.808,z+.23,.16,.023,.22,round);
      if(Math.abs(x)<21&&z>30&&(!modest||side===1)){
        const index=diners.length+12;
        const {group,limbs}=people.make(index,true);
        group.position.set(x+side*.71,base-.44,z);
        group.rotation.y=-side*Math.PI/2;
        group.name='Seated restaurant guest';root.add(group);
        diners.push({group,limbs,phase:index*1.73});
      }
    }
    put(bronze,x,base+1.18,z,.055,2.3,.055,cylinder);
    put(color,x,base+2.20,z,2.05,.47,2.05,umbrella);
    // Thin ribs underneath the canopy.
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      put(bronze,x+Math.sin(a)*.43,base+2.08,z+Math.cos(a)*.43,.018,.025,.82,box,a);
    }
  }
  // Boutique hotel: stepped limestone facade with real balcony geometry and ground-floor shopfronts.
  function hotel(x,z,w,d,floors){const ground=.16,step=2.02,h=floors*step;put(stone,x,ground+h*.5,z,w,h,d);put(limestone,x,ground+.27,z,w+.55,.52,d+.50);for(let f=0;f<floors;f++){const y=ground+f*step;put(limestone,x,y+step-.10,z,w+.48,.18,d+.48);for(let j=0;j<Math.floor(w/1.5);j++){const xx=x-w*.5+.76+j*1.5;const pane=(f+j)%4===0?warm:glass;put(pane,xx,y+1.02,z+d*.501,1.12,1.40,.055);put(bronze,xx-.60,y+1.02,z+d*.506,.046,1.45,.09);if(f>0&&j%2===0){put(stone,xx,y+.24,z+d*.5+.48,2.01,.18,.93);put(waterglass,xx,y+.60,z+d*.5+.87,1.93,.57,.038);put(bronze,xx,y+.91,z+d*.5+.88,1.96,.05,.05);}}for(const side of [-1,1])for(let j=0;j<Math.floor(d/1.65);j++){put((f+j)%3===0?warm:glass,x+side*w*.502,y+1.05,z-d*.40+j*1.6,.05,1.38,1.22);}}
    put(roof,x,ground+h+.06,z,w+.38,.24,d+.38);put(wood,x,ground+h+.35,z,w*.63,.33,d*.43);put(stone,x,ground+h+.70,z,w*.53,.35,d*.35);for(const side of [-1,1])put(stone,x+side*(w*.5-.3),ground+h+.22,z,.14,.43,d+.2);
    put(wood,x,ground+1.96,z+d*.5+.71,w+.3,.16,1.47);for(let i=0;i<4;i++)put(bronze,x-w*.43+i*w*.285,ground+.98,z+d*.5+.95,.085,1.95,.085,cylinder);
  }
  function bistro(x,z,w=7.2,d=5.0,accent=wood){put(stone,x,1.26,z,w,2.18,d,round);put(glass,x,1.30,z+d*.502,w-.62,1.88,.055);put(limestone,x,2.46,z,w+.63,.25,d+.53,round);put(accent,x,2.27,z+d*.5+.72,w+.1,.20,1.56);for(let i=0;i<4;i++){const xx=x-w*.42+i*w*.28;put(bronze,xx,1.30,z+d*.5+.04,.055,1.98,.08);put(lamp,xx,2.11,z+d*.5+.72,.13,.12,.13,sphere);}put(warm,x,1.13,z+d*.5-.02,w-.85,.53,.055);put(stone,x,.24,z+d*.5+1.25,w+.55,.17,2.4);}
  // Both long-distance road ends are now real destinations rather than unfinished grass strips.
  for(const sign of [-1,1]){
    const xc=sign*81;
    put(sand,xc,.055,-.15,32,.23,28.6,round);
    put(grass,sign*71,.18,4.5,10.7,.13,13.3,round);
    put(stone,xc,.20,12.8,32,.13,2.45,round);
    put(grass,sign*109,.06,-.4,12.7,.23,27.5,round);
    hotel(sign*85,-7.5,16.1,11.1,sign<0?4:5);
    bistro(sign*87,6.0,7.65,5.5,sign<0?red:navy);
    bistro(sign*76,8.1,7.0,4.4,wood);
    for(const x of [sign*73,sign*83,sign*93])streetLamp(x,12.7);
    for(const x of [sign*70,sign*91]){planter(x,11.3);tree(x,3.3,3.8);}
    for(const z of [-11,-4,4,11])tree(sign*109,z,3.6+(z%3)*.1);
    put(stone,sign*109,.21,3,8.2,.15,7.4,round);
    put(waterglass,sign*109,.31,3,4.3,.07,4.3,cylinder);
    put(stone,sign*109,.60,3,.45,.57,.45,cylinder);
    table(sign*91,10.2,.24,sign<0?pale:sand);
  }
  // Waterfront clubhouse and its public entry promenade, directly opposite the tower lobby.
  const marina=new Group();marina.name='MAISON Yacht Club';root.add(marina);
  const m=(...args)=>mesh(marina,...args);
  m(stone,0,-.18,35.2,43,.54,14.2,round);
  m(deck,0,.14,35.2,42.4,.14,13.65,round);
  m(stone,0,.04,28.6,10.2,.30,4.8,round);m(deck,0,.23,28.6,9.7,.11,4.7,round);
  // A slender two-storey glass clubhouse with a rooftop restaurant and warm interior lighting.
  m(stone,0,.46,35.0,16.8,.54,8.2,round);
  m(warm,0,1.63,35.0,15.5,1.99,7.0);m(glass,0,2.12,38.51,15.65,2.64,.055);
  m(glass,0,2.12,31.49,15.65,2.64,.055);m(glass,-7.8,2.12,35,.055,2.64,7.0);m(glass,7.8,2.12,35,.055,2.64,7.0);
  for(const face of [-1,1])for(let i=0;i<=10;i++)m(bronze,-7.8+i*1.56,2.10,35+face*3.56,.055,2.77,.12);
  for(const side of [-1,1])for(let i=0;i<=4;i++)m(bronze,side*7.85,2.10,31.5+i*1.75,.12,2.77,.05);
  m(limestone,0,3.48,35,17.25,.26,8.50,round);m(wood,0,3.69,35,15.8,.14,7.3,round);
  m(warm,0,4.60,34.0,9.9,1.61,4.5);m(glass,0,4.62,36.25,10.0,1.61,.06);
  m(limestone,0,5.47,34,11.2,.20,5.30,round);
  for(const side of [-1,1])for(let i=0;i<5;i++)m(bronze,side*7.87,4.08,31.61+i*1.7,.055,.86,.055);
  for(const side of [-1,1])m(waterglass,side*7.85,4.09,35,.04,.78,7.53);
  m(waterglass,0,4.08,38.79,15.75,.77,.04);m(bronze,0,4.51,38.82,15.9,.045,.05);
  for(const x of [-5.4,5.4]){m(wood,x,3.98,37.52,1.74,.36,.74,round);m(lamp,x,4.29,37.52,.16,.16,.16,sphere);}
  // Two waterside restaurant terraces with shaded seating.
  for(const x of [-14.3,14.3]){
    m(stone,x,.34,34.2,9.6,.23,8.7,round);m(darkwood,x,2.89,33.4,9.65,.19,5.1,round);
    for(const sx of [-1,1])for(const sz of [-1,1])m(bronze,x+sx*4.45,1.58,33.4+sz*2.2,.14,2.55,.14,cylinder);
    for(let i=0;i<7;i++)m(wood,x-4.2+i*1.4,3.02,33.4,.14,.14,5.23);
    m(warm,x,1.45,31.2,7.8,1.72,.16);m(glass,x,1.45,31.29,7.8,1.70,.045);
    m(lamp,x,2.71,35.58,8.7,.07,.07);
    for(const xx of [x-2.45,x+2.45])for(const zz of [35.2,38.2])table(xx,zz,.45,xx<0?sand:pale);
    planter(x-3.8,40.2,1.45,.64);planter(x+3.8,40.2,1.45,.64);
  }
  // Floating finger pontoons, warm runway lights and polished steel mooring posts.
  m(deck,0,-.13,42.35,42,.24,2.2,round);
  for(const x of [-18,-6,6,18]){
    m(deck,x,-.16,51.1,1.85,.28,18.0,round);
    for(let z=43.3;z<=58.8;z+=3.4){m(darkwood,x,-.008,z,1.76,.035,.065);m(metal,x-.80,.07,z,.10,.26,.10,cylinder);m(lamp,x+.79,.06,z,.13,.15,.13,sphere);}
    m(stone,x,-.16,60.0,2.45,.28,1.9,round);
  }
  for(let x=-19.5;x<=19.5;x+=3.0)m(darkwood,x,.226,40.95,.045,.025,2.55);
  for(const x of [-20.3,20.3]){m(bronze,x,.82,35.3,.07,.085,13.15);for(let z=29.4;z<=41.3;z+=2.4)m(bronze,x,.50,z,.065,.72,.065);}
  const hullShape=new Shape();hullShape.moveTo(-.45,.45);hullShape.lineTo(.45,.45);hullShape.quadraticCurveTo(.57,.15,.36,-.22);hullShape.quadraticCurveTo(.18,-.43,0,-.56);hullShape.quadraticCurveTo(-.18,-.43,-.36,-.22);hullShape.quadraticCurveTo(-.57,.15,-.45,.45);
  const hull=new ExtrudeGeometry(hullShape,{depth:.44,bevelEnabled:true,bevelThickness:.045,bevelSize:.045,bevelSegments:2,curveSegments:8});hull.rotateX(-Math.PI/2);
  const boats=[];
  const berths=[[-11.6,46.6,.84],[-.2,47.3,1.08],[11.7,46.9,.94],[-11.5,55.3,1.06],[.4,55.8,.84],[11.8,55.5,1.14],[-22.0,47.5,1.18],[22.0,47.6,1.25]];
  for(const [i,[x,z,scale]] of berths.entries()){
    if(modest&&i>=6)break;
    const boat=new Group();boat.name='Moored yacht';boat.position.set(x,-.61,z);boat.scale.setScalar(scale);if(i%2)boat.rotation.y=Math.PI;marina.add(boat);
    const q=(...args)=>mesh(boat,...args);q(navy,0,0,0,2.8,1.25,7.1,hull);q(pale,0,.36,0,2.79,.56,7.05,hull);q(deck,0,.64,0,2.28,.12,6.40,hull);
    q(pale,0,.94,-.63,2.25,.57,3.12,round);q(glass,0,1.34,-.43,2.14,.55,2.80,round);q(pale,0,1.67,-.48,2.29,.15,2.91,round);
    q(deck,0,1.79,-.86,1.70,.12,1.72,round);q(pale,0,1.93,-1.10,1.45,.31,.56,round);q(metal,0,2.20,-.83,.055,.72,.055,cylinder);q(lamp,0,2.61,-.83,.13,.14,.13,sphere);
    for(const side of [-1,1]){q(metal,side*1.04,.95,1.12,.055,.055,1.93);for(let k=0;k<3;k++)q(metal,side*1.04,.80,.28+k*.82,.04,.29,.04);q(navy,side*1.37,.40,-.65,.041,.15,2.19);}
    q(pale,0,.86,2.05,1.66,.33,1.47,round);q(lamp,0,.75,3.36,.13,.08,.10,sphere);
    boats.push({boat,phase:i*1.73});
  }
  // The district shares static furniture and surface instances to keep the larger world inexpensive.
  for(const group of [root,marina,...boats.map(({boat})=>boat)]){
    const batches=new Map();for(const obj of group.children){if(!obj.isMesh||obj.isInstancedMesh)continue;const key=`${obj.geometry.id}:${obj.material.id}`;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(obj);}
    for(const items of batches.values()){if(items.length<2)continue;const batch=new InstancedMesh(items[0].geometry,items[0].material,items.length);for(const [i,obj] of items.entries()){obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);group.remove(obj);}batch.computeBoundingSphere();batch.receiveShadow=true;group.add(batch);}
  }
  return {update(state,elapsed){warm.emissiveIntensity=.12+state.practical*.94;lamp.emissiveIntensity=.20+state.practical*1.30;for(const {boat,phase} of boats){boat.position.y=-.61+Math.sin(elapsed*.72+phase)*.035;boat.rotation.z=Math.sin(elapsed*.61+phase)*.014;}
    for(const {limbs,phase} of diners)for(const {arm,elbow,sign} of limbs){arm.rotation.x=-.28+Math.sin(elapsed*.87+phase)*.05*sign;elbow.rotation.x=-.58+Math.sin(elapsed*1.2+phase)*.09;}}};
}
