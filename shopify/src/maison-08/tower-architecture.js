import {
  BoxGeometry, CanvasTexture, Color, CylinderGeometry, ExtrudeGeometry, Group, IcosahedronGeometry, InstancedMesh,
  MeshStandardMaterial, Object3D, RepeatWrapping, Shape, SRGBColorSpace, Vector3,
} from 'three';
import { createVegetation } from './scene-detail.js';

const floors = 19;
const spacing = 2.05;
const lower = 3.74;
const levels = { overview: 8, 'loft-living': 14, 'penthouse-salon': 19 };
export const residencePoints = Object.fromEntries(Object.entries(levels).map(([id, floor]) => [
  id, new Vector3(.32, lower + (floor-1)*spacing + 1.15, floor > 15 ? 5.28 : 6.10),
]));

function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function surfaceTexture(kind) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const random = seededRandom(kind === 'stone' ? 45 : 97);
  if (kind === 'stone') {
    const image = ctx.createImageData(128, 128);
    for (let y = 0; y < 128; y++) {
      for (let x = 0; x < 128; x++) {
        const k = (y*128+x)*4;
        const value = 227 + Math.sin(y*.29 + Math.sin(x*.04)*.55)*9 + random()*18;
        image.data.set([value, value-3, value-8, 255], k);
      }
    }
    ctx.putImageData(image,0,0);
  } else {
    const gradient = ctx.createLinearGradient(0,0,0,128);
    gradient.addColorStop(0,'#d6e4e8');
    gradient.addColorStop(.45,'#a7bdca');
    gradient.addColorStop(.76,'#6b8497');
    gradient.addColorStop(1,'#a0acb1');
    ctx.fillStyle = gradient;
    ctx.fillRect(0,0,128,128);
    ctx.fillStyle = '#e1edea44';
    ctx.fillRect(11,0,14,128);
    ctx.fillStyle = '#50637c28';
    for (let x = 0; x < 128; x += 9) {
      const size = 10 + random()*18;
      ctx.fillRect(x,113-size,10,size);
    }
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

function balconyGeometry(width, depth) {
  const x = width / 2, z = depth / 2;
  const shape = new Shape();
  shape.moveTo(-x+.34,-z);
  shape.lineTo(x-.91,-z);
  shape.quadraticCurveTo(x,-z,x,-z+.91);
  shape.lineTo(x,z-.49);
  shape.quadraticCurveTo(x,z,x-.49,z);
  shape.lineTo(-x+.34,z);
  shape.quadraticCurveTo(-x,z,-x,z-.34);
  shape.lineTo(-x,-z+.34);
  shape.quadraticCurveTo(-x,-z,-x+.34,-z);
  const geometry = new ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false, curveSegments: 8 });
  geometry.rotateX(-Math.PI/2);
  return geometry;
}

export function createTower(scene) {
  const root = new Group();
  scene.add(root);
  const random = seededRandom(808);
  const stoneMap = surfaceTexture('stone');
  const glassMap = surfaceTexture('glass');
  const material = (color, extra = {}) => new MeshStandardMaterial({ color, roughness: .72, ...extra });
  const shell = material('#f0e5d6', { map: stoneMap, bumpMap: stoneMap, bumpScale: .023 });
  const soffit = material('#82796b', { map: stoneMap });
  const podiumStone = material('#c7bba6', { map: stoneMap });
  const mullion = material('#3a3c39', { roughness: .44, metalness: .54 });
  const bronze = material('#69564c', { roughness: .52, metalness: .52 });
  const metal = material('#686a66', { roughness: .42, metalness: .63 });
  const shadowline = material('#3b3d3f');
  const glazing = material('#425e74', { roughness: .23, metalness: .47, map: glassMap });
  const balustrade = material('#799ea9', { roughness: .29, metalness: .30, transparent: true, opacity: .31, depthWrite: false });
  const lawn = material('#54604b');
  const foliage = material('#5b6b48');
  const distant = material('#506075');
  const seams = material('#a68d68', { roughness: .41, metalness: .32 });
  const waterfront = material('#474d48');
  const distantGlass = material('#526276', { roughness: .46, metalness: .34 });
  const teak = material('#a17e57', { roughness: .76 });
  const outdoorFabric = material('#c7b9a1');
  const ceramic = material('#a79b83');
  const practical = [
    material('#906a46', { emissive: '#ffad60', emissiveIntensity: .65, roughness: .42 }),
    material('#aa8965', { emissive: '#ffa156', emissiveIntensity: .65, roughness: .38 }),
    material('#937465', { emissive: '#ff9252', emissiveIntensity: .65, roughness: .43 }),
  ];
  const lampColors = ['#ad8466','#9d6a42','#88563d'].map(value => new Color(value));
  const trimLight = material('#a67a4a', { emissive: '#ffb96d', emissiveIntensity: .55 });
  const highlights = Object.fromEntries(Object.entries(levels).map(([id, floor]) => [
    floor, { id, material: material('#d3ae6c', { emissive: '#f6bc70', emissiveIntensity: .38 }) },
  ]));
  const box = new BoxGeometry();
  const leaves = new IcosahedronGeometry(1, 1);
  const trunk = new CylinderGeometry(.7, 1, 1, 6);
  const balcony = balconyGeometry(14.1, 11.45);
  const batches = new Map();
  const vegetation=createVegetation(.82);

  function place(surface, x,y,z, width,height,depth, geometry = box, tint = null, turn = 0) {
    const key = surface.id + ':' + geometry.id;
    if (!batches.has(key)) batches.set(key, { surface, geometry, items: [] });
    batches.get(key).items.push({ x,y,z,width,height,depth,tint,turn });
  }
  function tree(x, z, height) {
    const variant=vegetation.variants[Math.floor(random()*vegetation.variants.length)];
    const rotation=random()*Math.PI*2;
    place(vegetation.barkMaterial,x,.15,z,height,height,height,variant.trunk,null,rotation);
    place(vegetation.leafMaterial,x,.15,z,height,height,height,variant.leaf,null,rotation);
  }

  place(shadowline,0,-.40,0,35,.55,35);
  place(podiumStone,0,-.05,1.8,32,.57,30.4);
  place(shell,0,.19,16.8,31.2,.19,.67);
  place(podiumStone,0,.23,0,22.6,.55,17.5);
  place(shadowline,0,1.64,.25,18.1,3.02,14.2);
  place(podiumStone,0,3.41,0,20.0,.36,15.8);
  place(shell,0,3.62,0,20.4,.19,16.1);
  place(soffit,0,3.22,0,20.25,.073,15.95);
  for (let i = 0; i < 16; i++) {
    const x = -8.46 + i*1.13;
    place(practical[i%3],x,1.82,7.42,1.08,2.64,.075);
    place(mullion,x-.56,1.85,7.50,.046,2.77,.13);
    place(mullion,x,1.04,7.49,1.11,.055,.10);
    if (i % 3 === 0) place(podiumStone,x,1.80,7.80,.29,3.13,.34);
  }
  for (const side of [-1,1]) {
    for (let i=0;i<11;i++) {
      const z = -5.75+i*1.19;
      place(i%3===1 ? glazing : practical[i%3],side*9.15,1.84,z,.074,2.64,1.15);
      place(mullion,side*9.23,1.84,z+.57,.13,2.68,.045);
    }
  }
  for (let i = 0; i < 19; i++) {
    const x = -14.1+i*1.56;
    place(soffit,x,.276,13.3,1.46,.045,5.3,box,new Color().setScalar(.85+random()*.24));
    if (i%3===0) {
      place(trimLight,x,.70,15.42,.10,.17,.10);
      place(metal,x,.44,15.42,.10,.45,.10);
      if (Math.abs(x) > 3.5) {
        place(lawn,x,.31,10.52,1.72,.12,2.1);
        tree(x,10.45,1.75+random()*1.15);
      }
    }
  }
  for (const x of [-13.2,13.2,-11.5,11.5]) tree(x,5.7,2.8+random()*.8);
  // Recessed entrance canopy, stair nosings and planters give the tower a readable human scale.
  place(shell,0,3.05,8.62,6.7,.20,2.15);
  place(soffit,0,2.91,8.62,6.58,.09,2.02);
  for(const sign of [-1,1]) {
    place(bronze,sign*2.97,1.63,9.43,.15,2.9,.15);
    place(podiumStone,sign*4.3,.48,8.83,1.48,.46,.91);
    for(let i=0;i<4;i++) place(foliage,sign*4.3-.45+i*.30,.87,8.83,.36,.43,.36,leaves);
  }
  for(let i=0;i<3;i++) place(shell,0,.33+i*.08,10.32-i*.35,5.55,.14,.46);
  for(const x of [-2.1,0,2.1]) place(trimLight,x,2.87,8.84,.13,.038,.13);

  for (let f = 0; f < floors; f++) {
    const y = lower + f*spacing;
    const residence = highlights[f+1];
    const taper = f >= 15 ? 1 - (f-14)*.035 : 1;
    const left = -1 + .10*Math.sin(f*.60);
    place(shell,left*.16,y,0,taper,.185,taper,balcony);
    place(soffit,left*.16,y-.071,0,taper*.992,.077,taper*.992,balcony);
    place(soffit,0,y+.243,0,12.72*taper,.065,9.6*taper);
    const w = 11.50*taper, d = 8.58*taper;
    place(shadowline,0,y+1.14,0,w-.34,1.68,d-.34);
    for (let i = 0; i < 10; i++) {
      const x = (-w/2 + (i+.5)*w/10);
      const bay = random();
      const apartment = residence && i >= 2 && i <= 7;
      const pane = apartment || bay < .32 ? practical[(i+f)%3] : glazing;
      const tint = new Color().setScalar(.78+random()*.40);
      place(pane,x,y+1.13,d/2,.96*w/10,1.60,.064,box,tint);
      const rearPane = apartment || bay > .79 ? practical[(i+f+1)%3] : glazing;
      place(rearPane,x,y+1.13,-d/2,.96*w/10,1.60,.064,box,tint);
      place(mullion,x-w/20,y+1.13,d/2+.048,.038,1.67,.082);
      place(mullion,x-w/20,y+1.13,-d/2-.048,.038,1.67,.082);
      if (i===0 || i===9) place(bronze,x,y+1.11,d/2+.16,.115,1.71,.25);
    }
    for (const sign of [-1,1]) {
      for (let i=0;i<7;i++) {
        const z=-d/2+(i+.5)*d/7;
        const pane = random() < .22 ? practical[(f+i)%3] : glazing;
        place(pane,sign*w/2,y+1.13,z,.067,1.6,d/7*.96);
        place(mullion,sign*(w/2+.043),y+1.13,z-d/14,.087,1.68,.038);
      }
      place(balustrade,sign*6.93*taper,y+.59,0,.052,.73,9.96*taper);
      place(metal,sign*6.95*taper,y+.979,0,.075,.049,9.97*taper);
    }
    for (const sign of [-1, 1]) {
      const edge = sign*5.64*taper;
      place(balustrade,-.18,y+.59,edge,12.9*taper,.72,.047);
      place(metal,-.18,y+.984,edge,12.96*taper,.046,.069);
      for (let i=0;i<8;i++) place(metal,(-6.15+i*1.73)*taper,y+.61,edge,.031,.78,.036);
      for (const x of [-4.2,0,4.2]) place(trimLight,x*taper,y+1.93,sign*4.82*taper,.17,.024,.12);
      if (residence) {
        const reveal = residence.material;
        const floorEdge = sign*5.77*taper;
        place(reveal,.31,y+.17,floorEdge,9.65*taper,.040,.048);
        place(reveal,.31,y+2.08,floorEdge,9.65*taper,.034,.049);
        for (const x of [-4.50,5.12]) place(reveal,x*taper,y+1.12,floorEdge,.041,1.94,.048);
      }
    }
    if (f%3===2) {
      for (const x of [-5.50,5.0]) {
        place(bronze,x*taper,y+.32,5.02*taper,1.20,.34,.57);
        for (let j=0;j<4;j++) place(foliage,x*taper-.42+j*.27,y+.65,5.02*taper,.25,.34+.14*random(),.26,leaves);
      }
    }
    if (f%3===1 || residence) {
      // Furnished balconies, placed inside the balustrades rather than pasted onto the facade.
      for(const side of [-1,1]) {
        const x=(side===-1?-4.7:4.5)*taper, z=(side===-1?4.91:-4.86)*taper;
        place(teak,x,y+.31,z,.77,.18,.64);
        place(outdoorFabric,x,y+.43,z,.71,.12,.56);
        place(outdoorFabric,x,y+.58,z-side*.23,.71,.34,.13);
        place(metal,x-.46,y+.32,z+.21,.035,.30,.035);
        place(metal,x+.46,y+.32,z+.21,.035,.30,.035);
        place(ceramic,x+1.02*taper,y+.36,z,.42,.35,.42,trunk);
        place(foliage,x+1.02*taper,y+.66,z,.57,.48,.57,leaves);
      }
    }
  }
  const top = lower + (floors-1)*spacing;
  for (const x of [-3.55, .85]) {
    place(bronze,x,22.2,4.407,.23,36.4,.24);
    place(seams,x-.106,22.2,4.542,.033,36.4,.041);
  }
  const crownY = top + 2.2;
  place(shell,0,crownY,0,.83,.205,.83,balcony);
  place(shadowline,.17,crownY+.94,-.14,9.30,1.72,6.15);
  for (let i=0;i<8;i++) {
    const x=-3.93+i*1.14;
    place(i%3 ? glazing : practical[1],x,crownY+1.02,3.03,1.08,1.51,.067);
    place(mullion,x-.55,crownY+1.02,3.08,.048,1.67,.085);
  }
  place(shell,.16,crownY+1.95,0,.79,.22,.77,balcony);
  place(trimLight,0,crownY+1.85,3.68,9.94,.045,.038);
  place(lawn,0,crownY+.27,4.0,7.8,.11,.52);
  for (let i=0;i<15;i++) place(foliage,-3.65+i*.51,crownY+.48,4.01,.41,.30+random()*.18,.29,leaves);

  place(waterfront,0,-.40,-97,290,.46,119);
  for (let i=0;i<19;i++) tree(-57+i*6.0,-34,1.65+random()*.9);
  for (const [x,originalZ,w,d,h] of [
    [-50,-26,9,7,13],[-39,-31,10,10,22],[-31,-39,7,8,15],[-22,-50,7,7,13],[-67,-57,11,9,25],
    [24,-56,10,8,11],[35,-49,13,12,20],[47,-41,9,10,19],[53,-67,11,10,29],[65,-34,13,12,16],
    [-79,-36,13,10,19],[77,-49,11,12,25],
  ]) {
    const z=originalZ-10; // Leave a continuous shore road and promenade in front of the city blocks.
    place(distant,x,h/2-.14,z,w,h,d,box,new Color().setScalar(.73+random()*.38));
    place(distantGlass,x,h-.35,z,w*.95,.35,d*.95);
    place(distant,x,h-.24,z-1.2,w*.44,.96,d*.34);
    place(shadowline,x,h+.18,z-1.2,w*.49,.12,d*.39);
    for (let y=1.8;y<h-.6;y+=1.75) {
      for (let j=0;j<5;j++) {
        const xx=x-w*.43+j*w*.215;
        place(random()<.21 ? practical[2] : distantGlass,xx,y,z+d*.501,w*.143,.52,.062);
        if(j%2===0) place(distantGlass,x+w*.502,y,z-d*.40+j*d*.20,.062,.52,d*.143);
      }
    }
  }

  const dummy = new Object3D();
  for (const { surface, geometry, items } of batches.values()) {
    const mesh = new InstancedMesh(geometry, surface, items.length);
    items.forEach(({ x,y,z,width,height,depth,tint,turn }, index) => {
      dummy.position.set(x,y,z);
      dummy.rotation.set(0,turn,0);
      dummy.scale.set(width,height,depth);
      dummy.updateMatrix();
      mesh.setMatrixAt(index,dummy.matrix);
      if (tint) mesh.setColorAt(index,tint);
    });
    mesh.computeBoundingSphere();
    mesh.castShadow = surface !== distant && surface !== distantGlass && surface !== waterfront && !surface.transparent;
    mesh.receiveShadow = !surface.transparent;
    root.add(mesh);
  }

  return {
    update(state, selected) {
      for (const [index, lamp] of practical.entries()) {
        lamp.emissiveIntensity = state.practical * (1 - .19*index);
        lamp.color.copy(glazing.color).lerp(lampColors[index], Math.min(.86, state.practical*.46));
      }
      trimLight.emissiveIntensity = state.practical * .86;
      for (const { id, material } of Object.values(highlights)) {
        material.emissiveIntensity = (id === selected ? .46 : .11) + state.practical*.19;
      }
      glazing.color.set('#6f8ba0').lerp(state.horizon,.25);
    },
  };
}

