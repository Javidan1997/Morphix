import {
  BufferGeometry, Color, CylinderGeometry, DoubleSide, Float32BufferAttribute,
  Group, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, Quaternion,
  SphereGeometry, Vector3,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const up = new Vector3(0,1,0);
function rng(seed) {
  let state=seed>>>0;
  return () => ((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
}

// Shared, original deciduous tree assets. The canopy is thousands of actual
// oriented leaf faces, not spherical green primitives or external textures.
export function createVegetation(quality=1) {
  const barkMaterial=new MeshStandardMaterial({color:0x69513c,roughness:.96});
  const leafMaterial=new MeshStandardMaterial({vertexColors:true,side:DoubleSide,roughness:.83});
  const sizes=[.92,1,.81];
  const variants=sizes.map((spread,index)=>{
    const random=rng(307+index*109), branches=[], positions=[], colors=[];
    const palette=['#344c2b','#496735','#65823f','#819749','#466642'].map(x=>new Color(x));
    function branch(a,b,r0,r1) {
      const delta=b.clone().sub(a), geo=new CylinderGeometry(r1,r0,delta.length(),7,1);
      geo.applyQuaternion(new Quaternion().setFromUnitVectors(up,delta.clone().normalize()));
      geo.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);
      branches.push(geo);
    }
    const base=new Vector3(0,0,0), crown=new Vector3(.014,.67,-.018);
    branch(base,new Vector3(0,.32,0),.033,.022);
    branch(new Vector3(0,.32,0),crown,.022,.006);
    const clusterCount=12;
    for(let j=0;j<clusterCount;j++) {
      const angle=j*2.399963+random()*.28;
      const r=(.15+random()*.13)*spread*(j>8?.65:1);
      const y=.55+(j%5)*.075+random()*.055;
      const point=new Vector3(Math.cos(angle)*r,y,Math.sin(angle)*r);
      const fork=new Vector3(crown.x*.4,.3+(j%5)*.062,crown.z*.4);
      branch(fork,point,.011,.0024);
      const count=Math.round(100*quality);
      for(let k=0;k<count;k++) {
        const phi=random()*Math.PI*2, cosTheta=random()*2-1;
        const radius=Math.cbrt(random()), sinTheta=Math.sqrt(1-cosTheta*cosTheta);
        const center=point.clone().add(new Vector3(Math.cos(phi)*sinTheta*.147*radius*spread,
          cosTheta*.137*radius,Math.sin(phi)*sinTheta*.14*radius*spread));
        const normal=new Vector3(random()-.5,random()-.2,random()-.5).normalize();
        const side=new Vector3(0,1,0).cross(normal);
        if(side.lengthSq()<.001)side.set(1,0,0);else side.normalize();
        const long=new Vector3().crossVectors(normal,side).normalize();
        const len=.022+random()*.026, wid=len*(.38+random()*.25);
        const verts=[center.clone().addScaledVector(long,-len),center.clone().addScaledVector(side,wid),
          center.clone().addScaledVector(long,len),center.clone().addScaledVector(side,-wid)];
        const color=palette[Math.floor(random()*palette.length)].clone().multiplyScalar(.76+random()*.39);
        for(const n of [0,1,2,0,2,3]) {
          const v=verts[n];positions.push(v.x,v.y,v.z);colors.push(color.r,color.g,color.b);
        }
      }
    }
    const leaf=new BufferGeometry();
    leaf.setAttribute('position',new Float32BufferAttribute(positions,3));
    leaf.setAttribute('color',new Float32BufferAttribute(colors,3));
    leaf.computeVertexNormals();leaf.computeBoundingSphere();
    const trunk=mergeGeometries(branches);
    branches.forEach(geometry=>geometry.dispose());
    trunk.computeBoundingSphere();
    return {trunk,leaf};
  });
  return {barkMaterial,leafMaterial,variants};
}

// Vehicle cross sections around a longitudinal axis create curved, tapered
// bodywork and swept glass rather than stacked rounded boxes.
function sculpt(sections,sides=16) {
  const positions=[],indices=[];
  sections.forEach(([z,w,bottom,top])=>{
    for(let j=0;j<sides;j++){
      const a=j*2*Math.PI/sides;
      positions.push(Math.cos(a)*w,(bottom+top)/2+Math.sin(a)*(top-bottom)/2,z);
    }
  });
  for(let k=0;k<sections.length-1;k++)for(let j=0;j<sides;j++){
    const a=k*sides+j,b=k*sides+(j+1)%sides,c=b+sides,d=a+sides;
    indices.push(a,b,d,b,c,d);
  }
  for(let j=1;j<sides-1;j++){
    const n=(sections.length-1)*sides;
    indices.push(0,j+1,j,n,n+j,n+j+1);
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(positions,3));
  g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}

export function createVehicleKit() {
  const body=sculpt([[-2.12,.65,.38,.65],[-1.94,.86,.27,.79],[-1.32,.89,.26,.87],
    [-.54,.9,.26,.87],[.62,.89,.26,.82],[1.38,.85,.29,.76],[1.95,.78,.32,.66],[2.14,.61,.40,.59]]);
  const cabin=sculpt([[-1.36,.63,.74,.91],[-.83,.75,.70,1.23],[-.43,.72,.70,1.42],
    [.36,.69,.70,1.39],[.77,.72,.70,1.17],[1.14,.65,.70,.83]],20);
  const roof=sculpt([[-.76,.60,1.20,1.27],[-.41,.66,1.31,1.43],[.34,.64,1.3,1.40],[.63,.58,1.17,1.25]],16);
  const box=new RoundedBoxGeometry(1,1,1,2,.12),wheel=new CylinderGeometry(.5,.5,1,28);
  const glass=new MeshPhysicalMaterial({color:0x314555,roughness:.11,metalness:.37,clearcoat:1,clearcoatRoughness:.1});
  const rubber=new MeshStandardMaterial({color:0x202123,roughness:.91});
  const rim=new MeshStandardMaterial({color:0x8f9598,metalness:.9,roughness:.25});
  const dark=new MeshStandardMaterial({color:0x25292c,roughness:.56});
  const paint=['#c5c9c9','#365264','#f0e9db','#704139','#222a32','#516058'].map(color=>
    new MeshPhysicalMaterial({color,metalness:.66,roughness:.23,clearcoat:1,clearcoatRoughness:.11}));
  const white=new MeshStandardMaterial({color:0xf5f6f4,emissive:0xe7f3ff,emissiveIntensity:.3});
  const red=new MeshStandardMaterial({color:0x9c2021,emissive:0xff2424,emissiveIntensity:.25});
  const plate=new MeshStandardMaterial({color:0xe0dfd5,roughness:.6});
  function make(index) {
    const group=new Group(), color=paint[index%paint.length], wheels=[];
    const add=(parent,geo,mat,xyz,scale=[1,1,1])=>{
      const o=new Mesh(geo,mat);o.position.set(...xyz);o.scale.set(...scale);o.receiveShadow=true;
      parent.add(o);return o;
    };
    add(group,body,color,[0,0,0]);add(group,cabin,glass,[0,0,0]);add(group,roof,color,[0,0,0]);
    for(const sign of [-1,1]) {
      // Lower rocker, door creases, glass pillars, and mirror housings.
      add(group,box,dark,[sign*.875,.36,0],[.035,.09,2.48]);
      add(group,box,dark,[sign*.89,.59,-.16],[.018,.39,.025]);
      add(group,box,rim,[sign*.895,.73,-.37],[.035,.035,.18]);
      add(group,box,rim,[sign*.895,.73,.65],[.035,.035,.18]);
      add(group,box,dark,[sign*.73,1.12,-.18],[.025,.31,.055]);
      add(group,box,color,[sign*.91,.96,.77],[.21,.14,.28]);
      add(group,box,glass,[sign*1.005,.97,.78],[.025,.10,.19]);
      for(const z of [-1.30,1.27]) {
        const axle=new Group();axle.position.set(sign*.88,.37,z);group.add(axle);
        const tire=add(axle,wheel,rubber,[0,0,0],[.72,.23,.72]);tire.rotation.z=Math.PI/2;
        const hub=add(axle,wheel,rim,[sign*.125,0,0],[.50,.032,.50]);hub.rotation.z=Math.PI/2;
        for(let j=0;j<5;j++){
          const spoke=add(axle,box,dark,[sign*.145,0,0],[.016,.045,.43]);spoke.rotation.x=j*Math.PI*2/5;
        }
        const cap=add(axle,wheel,rim,[sign*.155,0,0],[.15,.035,.15]);cap.rotation.z=Math.PI/2;
        wheels.push(axle);
      }
      add(group,box,white,[sign*.58,.60,2.035],[.48,.095,.10]).rotation.y=sign*.18;
      add(group,box,red,[sign*.58,.62,-2.02],[.50,.10,.10]).rotation.y=-sign*.18;
      add(group,box,dark,[sign*.72,.36,1.99],[.29,.15,.07]);
    }
    add(group,box,dark,[0,.47,2.12],[.89,.22,.065]);
    for(let k=0;k<4;k++)add(group,box,rim,[0,.414+k*.04,2.158],[.84,.012,.018]);
    add(group,box,plate,[0,.41,-2.13],[.31,.14,.025]);
    add(group,box,dark,[0,.36,-2.05],[1.06,.095,.10]);
    if(index%3===1)group.scale.set(1.03,1.12,1.04);
    if(index%3===2)group.scale.set(.98,.91,1.05);
    return {group,wheels};
  }
  return {make,updateLights(state){white.emissiveIntensity=.22+state.practical*1.7;red.emissiveIntensity=.22+state.practical*1.1;}};
}

// Human scale, layered clothing, articulated elbows/knees and varied skin tones.
// Faces are deliberately simple at architectural visualization scale.
export function createPedestrianKit() {
  const rounded=new RoundedBoxGeometry(1,1,1,2,.19),sphere=new SphereGeometry(.5,12,8);
  const m=(color)=>new MeshStandardMaterial({color,roughness:.83});
  const skin=['#c38f70','#8b614c','#e0b999','#a67551'].map(m);
  const hair=['#29231f','#574334','#312b27','#8c7760'].map(m);
  const shirts=['#d8c9b3','#405d66','#6c514b','#b3b8a5','#687383','#c6a78d'].map(m);
  const pants=['#3e4140','#77736b','#404c5a','#a89d87'].map(m);
  const shoes=m('#413b34'),bag=m('#80553b');
  function make(index,seated=false) {
    const group=new Group(), coat=shirts[index%shirts.length], trouser=pants[index%pants.length],
      face=skin[index%skin.length], cap=hair[index%hair.length],limbs=[];
    function add(p,geo,mat,xyz,scale){const o=new Mesh(geo,mat);o.position.set(...xyz);o.scale.set(...scale);o.receiveShadow=true;p.add(o);return o;}
    add(group,rounded,coat,[0,1.19,0],[.43,.48,.25]);
    add(group,rounded,trouser,[0,.92,0],[.35,.23,.24]);
    add(group,sphere,face,[0,1.47,0],[.13,.18,.13]);
    add(group,sphere,face,[0,1.62,0],[.23,.29,.23]);
    add(group,sphere,cap,[0,1.69,-.025],[.236,.18,.24]);
    add(group,sphere,face,[0,1.62,.105],[.06,.065,.045]);
    if(index%5===0)add(group,rounded,bag,[.22,1.02,-.15],[.19,.30,.14]);
    for(const sign of [-1,1]) {
      const hip=new Group();hip.position.set(sign*.11,.91,0);group.add(hip);
      add(hip,rounded,trouser,[0,-.21,0],[.17,.44,.17]);
      const knee=new Group();knee.position.y=-.43;hip.add(knee);
      add(knee,rounded,trouser,[0,-.20,0],[.135,.41,.14]);
      add(knee,rounded,shoes,[0,-.405,.065],[.15,.105,.25]);
      const arm=new Group();arm.position.set(sign*.24,1.38,0);arm.rotation.z=sign*.08;group.add(arm);
      add(arm,rounded,coat,[0,-.15,0],[.13,.30,.14]);
      const elbow=new Group();elbow.position.y=-.28;arm.add(elbow);
      add(elbow,rounded,coat,[0,-.12,0],[.105,.26,.11]);
      add(elbow,sphere,face,[0,-.27,.013],[.10,.14,.10]);
      limbs.push({hip,knee,arm,elbow,sign});
    }
    group.scale.setScalar(.93+(index%5)*.034);
    if(seated){
      for(const limb of limbs){limb.hip.rotation.x=-Math.PI/2;limb.knee.rotation.x=Math.PI/2;limb.arm.rotation.x=-.25;limb.elbow.rotation.x=-.65;}
      group.position.y=-.47;
    }
    return {group,limbs};
  }
  function pose(limbs,phase){
    for(const {hip,knee,arm,elbow,sign} of limbs){
      const p=Math.sin(phase)*sign;
      hip.rotation.x=.34*p;
      knee.rotation.x=Math.max(0,-p)*.37;
      arm.rotation.x=-.25*p;
      elbow.rotation.x=-.15-Math.max(0,p)*.13;
    }
  }
  return {make,pose};
}
