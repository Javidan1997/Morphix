import {
  BoxGeometry, CylinderGeometry, DataTexture, Group, IcosahedronGeometry, LinearFilter,
  LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, RGBAFormat, RepeatWrapping,
  SphereGeometry, SRGBColorSpace, TorusGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Both apartments are real, shared-scale cutaways, not camera-facing image planes.
const palettes = {
  loft: { wall:'#493327', floor:'#725242', wood:'#66422e', stone:'#69382f', seating:'#9c593a', linen:'#aa805d', metal:'#98713e', rug:'#857061', green:'#5b664e' },
  penthouse: { wall:'#cfbca0', floor:'#d2bea1', wood:'#b28d65', stone:'#d8c5a6', seating:'#e4d8c2', linen:'#ddcfb9', metal:'#94754f', rug:'#beae95', green:'#777d60' },
};

function materialTexture(kind) {
  const size = 128, pixels = new Uint8Array(size*size*4);
  let seed = 14640;
  const random = () => ((seed = (Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
    let value = 205 + random()*19;
    if (kind === 'wood') value = 190 + 23*Math.sin(x*.71+Math.sin(y*.038)*.85)+14*Math.sin(x*2.18+Math.sin(y*.08)*.4)+random()*13;
    if (kind === 'marble') {
      const vein = Math.abs(Math.sin((x+y*.58)*.11 + Math.sin(y*.08)*1.7 + Math.sin(x*.16)*.48));
      value = 169 + Math.exp(-vein*15)*76 + 12*Math.sin(y*.16+x*.08)+random()*9;
    }
    if (kind === 'stone') value = 203 + 14*Math.sin(y*.48 + Math.sin(x*.08)*.49)+random()*26 - (random()<.015?48:0);
    if (kind === 'linen') value = 215 + 10*Math.sin(x*Math.PI*.5)*Math.sin(y*Math.PI*.5)+random()*19;
    const i=(y*size+x)*4, c=Math.max(0,Math.min(255,value));
    pixels[i]=pixels[i+1]=pixels[i+2]=c; pixels[i+3]=255;
  }
  const texture = new DataTexture(pixels,size,size,RGBAFormat);
  texture.colorSpace=SRGBColorSpace; texture.wrapS=texture.wrapT=RepeatWrapping;
  texture.magFilter=LinearFilter; texture.minFilter=LinearMipmapLinearFilter; texture.generateMipmaps=true;
  texture.needsUpdate=true; return texture;
}

export function createResidenceModel(id) {
  const family = id.startsWith('loft-') ? 'loft' : id.startsWith('penthouse-') ? 'penthouse' : null;
  if (!family) throw new Error(`Unknown MAISON residence: ${id}`);
  const loft=family==='loft', palette=palettes[family], root=new Group();
  root.name=loft?'Loft 14 · two-room cutaway':'Penthouse 19 · two-room cutaway';
  const geometry={ box:new BoxGeometry(), soft:new RoundedBoxGeometry(1,1,1,3,.125), cylinder:new CylinderGeometry(.5,.5,1,32), taper:new CylinderGeometry(.29,.5,1,20), sphere:new SphereGeometry(.5,18,12), leaf:new IcosahedronGeometry(.5,1), ring:new TorusGeometry(.5,.033,8,56), dome:new SphereGeometry(.5,24,12,0,2*Math.PI,0,Math.PI/2) };
  const textures=Object.fromEntries(['wood','marble','stone','linen'].map(t=>[t,materialTexture(t)]));
  const mat=(color,kind,extra={})=>new MeshStandardMaterial({ color, roughness:.76, ...(kind ? {map:textures[kind],bumpMap:textures[kind],bumpScale:kind==='linen'?.016:.034}:{}), ...extra });
  const m={
    base:mat('#44423e'), floor:mat(palette.floor,loft?'wood':'stone'), wall:mat(palette.wall,loft?'wood':'stone'),
    wood:mat(palette.wood,'wood'), stone:mat(palette.stone,loft?'marble':'stone',{roughness:.43}),
    stoneLight:mat(loft?'#b79b7c':'#ece0ca','stone'), fabric:mat(palette.seating,'linen',{roughness:.94}),
    linen:mat(palette.linen,'linen'), pillow:mat(loft?'#b79169':'#b3a48c','linen'), rug:mat(palette.rug,'linen'),
    bronze:mat(palette.metal,null,{metalness:.64,roughness:.38}), frame:mat(loft?'#38302b':'#8d7d64',null,{metalness:.55,roughness:.39}),
    glass:mat('#95b4c5',null,{transparent:true,opacity:.24,metalness:.35,roughness:.17,depthWrite:false}),
    green:mat(palette.green), bark:mat('#745d41','wood'), black:mat('#242625'), ceramic:mat('#c7af90','stone'),
    white:mat('#e6d9be'), glow:mat('#ffe1a9',null,{emissive:'#ffb65d',emissiveIntensity:1.35}),
    sea:mat('#446273',null,{metalness:.38,roughness:.32}), accent:mat(loft?'#c9a376':'#8c7759'),
  };
  const anchors = {};
  const add=(material,x,y,z,sx,sy,sz,kind='box',turn=0,parent=root)=>{
    const obj=new Mesh(geometry[kind],material); obj.position.set(x,y,z); obj.scale.set(sx,sy,sz);
    obj.rotation.y=turn; obj.castShadow=!material.transparent; obj.receiveShadow=!material.transparent; parent.add(obj); return obj;
  };
  const mark=(room,product,x,y,z)=>{ (anchors[room] ||= {})[product]=new Vector3(x,y,z); };
  function rug(x,z,w,d) {
    add(m.rug,x,.095,z,w,.055,d,'soft');
    for (let i=0;i<4;i++) add(m.accent,x,.13,z-d/2+.12+i*.065,w-.17,.009,.015);
  }
  function vase(x,y,z,scale=1) {
    add(m.ceramic,x,y+.14*scale,z,.31*scale,.33*scale,.31*scale,'taper');
    add(m.black,x,y+.32*scale,z,.13*scale,.035*scale,.13*scale,'cylinder');
    for(let i=0;i<5;i++) {
      const angle=i*2.4;
      const twig=add(m.bark,x+Math.cos(angle)*.066*scale,y+.50*scale,z+Math.sin(angle)*.067*scale,.016*scale,.40*scale,.016*scale,'cylinder');
      twig.rotation.z=Math.cos(angle)*.44; twig.rotation.x=Math.sin(angle)*.44;
      const crown=add(m.green,x+Math.cos(angle)*.15*scale,y+.62*scale+(i%3)*.07*scale,z+Math.sin(angle)*.15*scale,.14*scale,.055*scale,.23*scale,'leaf',angle);
      crown.rotation.z=.3;
    }
  }
  function plant(x,z,height=2.2) {
    add(m.ceramic,x,.26,z,.67,.48,.67,'taper'); add(m.black,x,.49,z,.53,.055,.53,'cylinder');
    add(m.bark,x,height*.46+.28,z,.085,height*.78,.08,'cylinder');
    for (let i=0;i<12;i++) {
      const a=i*2.399, r=.17+(i%4)*.11, y=height*.53+(i%5)*height*.105;
      const branch=add(m.bark,x+Math.cos(a)*r*.5,y-.13,z+Math.sin(a)*r*.5,.035,.67,.035,'cylinder');
      branch.rotation.z=-Math.cos(a)*.72; branch.rotation.x=Math.sin(a)*.72;
      add(m.green,x+Math.cos(a)*r,y+.18,z+Math.sin(a)*r,.46,.41,.32,'leaf',a);
    }
  }
  function couch(x,z,length=3.4,turn=0,material=m.fabric) {
    const group=new Group(); group.position.set(x,0,z); group.rotation.y=turn; root.add(group);
    add(m.wood,0,.16,0,length-.18,.11,.83,'soft',0,group);
    add(material,0,.33,0,length,.36,1.02,'soft',0,group);
    add(material,0,.67,-.39,length-.04,.57,.29,'soft',0,group);
    const count=Math.max(2,Math.round(length/.9));
    for(let i=0;i<count;i++) {
      const px=(i-(count-1)/2)*(length-.18)/count;
      add(material,px,.53,.12,(length-.14)/count-.028,.14,.65,'soft',0,group);
      const pillow=add(i%3===0?m.pillow:m.linen,px,.78,-.19,.55,.36,.14,'soft',0,group); pillow.rotation.x=-.13; pillow.rotation.z=(i%2?.14:-.10);
    }
    for(const side of [-1,1]) add(material,side*(length/2-.11),.60,.04,.24,.46,.97,'soft',0,group);
    return group;
  }
  function coffee(x,z,w=2.1,d=1.16,stone=m.stone) {
    add(stone,x,.20,z,w*.64,.28,d*.68,'cylinder'); add(stone,x,.39,z,w,.16,d,'cylinder');
    vase(x-.18,.48,z+.05,.69);
    add(m.white,x+.47,.49,z+.03,.43,.045,.31,'soft',-.12);
    add(m.accent,x+.47,.535,z+.03,.35,.04,.28,'soft',.08);
  }
  function cloudSofa(x,z) {
    // Seven softly curved, joined modules form the continuous Cloud silhouette.
    for (let i=0;i<7;i++) {
      const t=(i-3)/3, px=x+t*1.9, pz=z+.43*t*t;
      const group=new Group();group.position.set(px,0,pz);group.rotation.y=-Math.atan(t*.46);root.add(group);
      add(m.wood,0,.16,0,.66,.12,.83,'soft',0,group);
      add(m.fabric,0,.34,0,.72,.37,1.03,'soft',0,group);
      add(m.fabric,0,.54,.08,.73,.15,.72,'soft',0,group);
      add(m.fabric,0,.68,-.36,.73,.54,.35,'soft',0,group);
      if(i%2===0){const pillow=add(i===0||i===6?m.pillow:m.linen,0,.79,-.19,.52,.38,.17,'soft',0,group);pillow.rotation.x=-.18;}
      if(i===0||i===6)add(m.fabric,Math.sign(t)*.21,.60,.06,.31,.46,.83,'soft',0,group);
    }
  }
  function oliveLounge(x,z,turn) {
    const group=new Group();group.position.set(x,0,z);group.rotation.y=turn;root.add(group);
    add(m.wood,0,.17,0,.90,.17,1.02,'soft',0,group);
    add(m.linen,0,.39,.06,.83,.24,.84,'soft',0,group);
    const back=add(m.linen,0,.70,-.40,.82,.65,.20,'soft',0,group);back.rotation.x=-.18;
    for(const side of [-1,1]){
      add(m.wood,side*.44,.49,0,.075,.10,1.02,'soft',0,group);
      for(const pos of [-.38,.38])add(m.wood,side*.42,.25,pos,.075,.48,.075,'soft',0,group);
    }
    return group;
  }
  function domeLamp(x,z,y=.77) {
    add(m.bronze,x,y+.02,z,.30,.07,.30,'cylinder');
    add(m.bronze,x,y+.22,z,.075,.43,.075,'cylinder');
    add(m.glow,x,y+.40,z,.47,.08,.47,'cylinder');
    add(m.bronze,x,y+.46,z,.69,.42,.69,'dome');
  }
  function chair(x,z,angle,frame=m.wood) {
    const group=new Group(); group.position.set(x,0,z); group.rotation.y=angle; root.add(group);
    add(m.linen,0,.44,0,.52,.14,.55,'soft',0,group);
    add(m.linen,0,.77,-.23,.53,.42,.13,'soft',0,group);
    for(const side of [-1,1]) for(const back of [-1,1]) add(frame,side*.19,.23,back*.18,.075,.45,.075,'soft',0,group);
  }
  function dining(x,z) {
    rug(x,z,4.6,3.35);
    for(const side of [-1,1]) add(m.wood,x+side*.72,.34,z,.64,.66,.72,'cylinder');
    add(loft?m.wood:m.stone,x,.77,z,2.93,.16,1.34,'cylinder');
    for(const side of [-1,1]) for(const offset of [-.91,0,.91]) chair(x+offset,z+side*1.05,side>0?Math.PI:0);
    vase(x,.87,z,.85);
    for(const side of [-1,1]) for(const offset of [-.85,.85]) add(m.white,x+offset,.87,z+side*.33,.26,.036,.26,'cylinder');
    add(m.bronze,x,2.72,z,.05,.75,.05,'cylinder');
    const halo=add(m.bronze,x,2.40,z,1.36,1.36,.65,'ring'); halo.rotation.x=Math.PI/2;
    const glow=add(m.glow,x,2.382,z,1.29,1.29,.60,'ring'); glow.rotation.x=Math.PI/2;
    mark('loft-dining','arc-dining-table',x,.86,z); mark('loft-dining','halo-pendant',x,2.4,z);
  }

  // Raised foundation, stone perimeter and open front keep the architecture legible at every orbit angle.
  add(m.base,0,-.36,0,14.05,.31,7.85,'soft');
  add(m.stoneLight,0,-.14,0,13.8,.31,7.6,'soft');
  add(m.floor,0,.03,0,13.48,.10,7.30);
  for(let i=0;i<13;i++) add(m.base,-6.23+i*1.03,.086,0,.018,.012,7.18);
  for(let i=0;i<7;i++) add(m.base,0,.086,-3.06+i*1.02,13.40,.012,.018);
  const rear=-3.48;
  if(loft){
    add(m.wall,-3.2,1.52,rear,6.85,2.9,.19);
    for(let i=0;i<25;i++) add(m.wood,-6.45+i*.26,1.48,rear+.15,.055,2.75,.068);
    add(m.stone,-3.19,.74,-2.93,5.30,1.34,.65,'soft');
    add(m.stoneLight,-3.19,1.44,-2.94,5.37,.11,.73,'soft');
    add(m.stone,-3.35,2.08,rear+.14,4.80,.95,.09);
    for(let i=0;i<4;i++) add(m.bronze,-5.63+i*1.52,2.09,rear+.20,.027,.96,.02);
    domeLamp(-4.92,-2.93,1.50); mark('loft-living','dome-lamp',-4.92,2.05,-2.93);
    vase(-1.69,1.50,-2.95,1.0);
    rug(-3.45,.64,5.63,3.85);
    couch(-3.32,-.89,4.5); couch(-5.36,.97,2.78,Math.PI/2); couch(-1.26,.97,2.78,-Math.PI/2);
    coffee(-3.44,.68,2.85,1.38,m.wood);
    add(m.stone,-5.96,.43,2.75,.67,.78,.72,'soft'); domeLamp(-5.96,2.75,.83);
    // Dining room has a different material rhythm and bronze pendant.
    add(m.wall,3.47,1.51,rear,6.06,2.9,.18);
    for(let i=0;i<19;i++) add(m.wood,1.05+i*.28,1.50,rear+.14,.044,2.74,.07);
    add(m.stone,3.64,.59,-2.88,4.2,1.02,.67,'soft'); vase(4.92,1.12,-2.86,1.2);
    dining(3.41,.43);
    plant(6.05,-2.61,2.45);
  } else {
    // The salon flows directly into a colonnaded coastal loggia.
    add(m.wall,-3.8,1.51,rear,5.9,2.9,.20);
    for(const x of [-6.55,-4.8,-3.05,-1.3]) add(m.stoneLight,x,1.52,rear+.20,.32,2.91,.33,'soft');
    add(m.wood,-3.88,.54,-2.98,4.25,.96,.54,'soft');
    add(m.stoneLight,-3.88,1.04,-2.98,4.35,.11,.61,'soft'); vase(-5.11,1.11,-2.98,1.2);
    const art=add(m.accent,-3.5,2.08,rear+.16,2.7,1.04,.05); art.rotation.y=.01;
    add(m.stoneLight,-3.5,2.08,rear+.21,2.45,.87,.025);
    rug(-3.37,.61,5.99,4.65);
    cloudSofa(-3.63,-.73); oliveLounge(-5.72,.87,Math.PI/2);
    mark('penthouse-salon','cloud-sofa',-3.53,.88,-.55);
    coffee(-3.37,.89,2.72,1.38,m.stone);
    add(m.stone,-1.0,.39,-.64,.80,.77,.81,'cylinder'); vase(-1.0,.79,-.64,.67);
    plant(-5.85,-2.28,2.45);
    // Sun-washed outdoor lounge, architectural colonnade and low glass railing.
    add(m.stoneLight,3.4,.10,0,6.30,.04,7.18);
    for (let x=.58;x<6.5;x+=1.03) add(m.base,x,.13,0,.018,.009,7.06);
    for(const x of [.5,3.54,6.55]) {
      add(m.stone,x,1.59,-3.15,.52,2.94,.53,'soft');
      add(m.stone,x,2.99,-.50,.34,.20,5.53,'soft');
    }
    add(m.stone,3.53,3.04,-3.19,6.5,.25,.56,'soft');
    rug(3.55,.58,5.48,4.45);
    couch(3.55,-.77,3.8,0,m.linen);
    oliveLounge(1.69,.71,Math.PI/2);
    oliveLounge(5.45,.71,-Math.PI/2);
    mark('penthouse-loggia','olive-lounge-chair',1.68,.88,.73);
    coffee(3.55,.80,2.50,1.27,m.stone);
    plant(6.05,-2.35,2.58);
    add(m.stoneLight,6.0,.40,2.58,.72,.77,.72,'soft'); vase(6.0,.80,2.58,.7);
  }
  // Subtle glass mullions frame views while leaving the front fully open for exploration.
  for (const side of [-1,1]) {
    for(let i=0;i<4;i++) {
      const z=-2.67+i*1.42;
      add(m.glass,side*6.70,1.44,z,.035,2.67,1.36);
      add(m.frame,side*6.73,1.46,z-.68,.065,2.77,.055);
    }
    add(m.frame,side*6.72,2.84,-.53,.07,.07,5.7);
    add(m.frame,side*6.72,.17,-.53,.075,.07,5.7);
  }
  add(m.glass,0,.53,3.62,13.38,.86,.035);
  add(m.frame,0,1.0,3.62,13.4,.055,.065);
  for(let i=0;i<9;i++) add(m.frame,-6.56+i*1.64,.53,3.62,.047,.92,.04);

  return { root, anchors: anchors[id] || {}, allAnchors: anchors, family };
}
