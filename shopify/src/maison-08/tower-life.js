import {
  BoxGeometry, CylinderGeometry, Group, IcosahedronGeometry, InstancedMesh, Mesh, MeshStandardMaterial,
  PlaneGeometry, SphereGeometry, MathUtils, CatmullRomCurve3, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { createParkAttractions } from './park-attractions.js';
import { createMarinaDistrict } from './marina-district.js';

// A deliberately small, asset-free waterfront diorama. Every actor shares geometry and materials.
export function createWaterfrontLife(scene, modest = false) {
  const root = new Group();
  root.name = 'MAISON waterfront · public realm';
  scene.add(root);
  const box = new BoxGeometry();
  const round = new RoundedBoxGeometry(1, 1, 1, 1, .14);
  const cylinder = new CylinderGeometry(.5, .5, 1, 10);
  const sphere = new SphereGeometry(.5, 8, 6);
  const leaf = new IcosahedronGeometry(.5, 0);
  const plane = new PlaneGeometry(1, 1);
  const mat = (color, extra = {}) => new MeshStandardMaterial({ color, roughness: .75, ...extra });
  const stone = mat('#a89a84');
  const warmStone = mat('#c7b79d');
  const asphalt = mat('#4b5151', { roughness: .96 });
  const sand = mat('#b5a493');
  const roadMark = mat('#e0d7c6');
  const metal = mat('#4c4944', { metalness: .55, roughness: .42 });
  const wood = mat('#806247');
  const soil = mat('#535745');
  const land = mat('#747f71');
  const grass = mat('#637b51');
  const pathStone = mat('#b7a98e');
  const flower = mat('#9b6651');
  const palms = mat('#617452');
  const foliage = mat('#52633d');
  const bark = mat('#756347');
  const lamp = mat('#efcd96', { emissive: '#ffba68', emissiveIntensity: .5 });
  const headlights = mat('#e7f3ed', { emissive: '#f1ead5', emissiveIntensity: .35 });
  const taillights = mat('#8b3727', { emissive: '#ff462f', emissiveIntensity: .24 });
  const tires = mat('#202323');
  const carGlass = mat('#3b5367', { roughness: .18, metalness: .6 });
  const chrome = mat('#9b9c96', { metalness: .86, roughness: .29 });
  const white = mat('#d9d5c9', { roughness: .33 });
  const skin = [mat('#b68b71'), mat('#84533d'), mat('#d5ad86')];
  const clothes = ['#8b8778','#536466','#9d5743','#595251','#c9b49b','#5c6f84'].map(value => mat(value));
  const trousers = [mat('#2c3537'), mat('#675f52'), mat('#918a77')];
  const cars = ['#b6b8b2','#465a62','#ddd3c4','#784e42','#343e43'].map(color => mat(color, { metalness: .54, roughness: .33 }));
  const actors = [], walkers = [], boats = [];

  function mesh(parent, material, xyz, size, geometry = box, turn = 0) {
    const object = new Mesh(geometry, material);
    object.position.set(...xyz); object.scale.set(...size); object.rotation.y = turn;
    object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  const place = (material, xyz, size, geometry, turn) => mesh(root, material, xyz, size, geometry, turn);
  const coastWidth=232, halfCoast=coastWidth/2, coastZ=20.05, mainlandZ=-28.4;
  const connectors=[-98,-21,21,98];
  // A continuous destination district, with a narrow harbour channel and four bridges to the mainland.
  place(land,[0,-.39,-.2],[coastWidth,.56,33.6]);
  place(land,[0,-.38,-61.5],[270,.55,75]);
  place(stone, [0,-.28,20.4], [coastWidth,.52,13.6]);
  place(warmStone, [0,.035,25.4], [coastWidth,.13,3.8]);
  place(stone, [0,-.055,27.3], [coastWidth,.48,.32]);
  place(asphalt, [0,.02,coastZ], [coastWidth,.14,6.7]);
  place(warmStone, [0,.13,23.50], [coastWidth,.20,.22]);
  let cursor=-halfCoast;
  for (const access of [...connectors,halfCoast+3.8]) {
    const end=Math.min(halfCoast,access-3.8),length=end-cursor;
    if(length>0){place(sand,[(cursor+end)/2,.11,15.65],[length,.15,1.45]);place(warmStone,[(cursor+end)/2,.13,16.65],[length,.20,.22]);}
    cursor=access+3.8;
  }
  place(asphalt,[0,.035,mainlandZ],[244,.17,6.7]);
  for(const x of connectors){
    place(stone,[x,-.25,-4.3],[8.1,.52,50.2]);
    place(asphalt,[x,.033,-4.3],[6.55,.15,50.2]);
    for(const side of [-1,1]){
      place(warmStone,[x+side*3.68,.13,-4.3],[.76,.18,49.5]);
      place(metal,[x+side*3.97,.85,-20.3],[.075,.09,10.2]);
      for(let z=-25.1;z<=-15.5;z+=2.4)place(metal,[x+side*3.97,.47,z],[.065,.9,.065]);
    }
    for(let z=-26;z<16;z+=5.2)place(roadMark,[x,.115,z],[.055,.017,2.2]);
    for(let j=0;j<8;j++)place(roadMark,[x-2.2+j*.62,.116,16.9],[.27,.018,1.23]);
  }
  for (let x = -111; x <= 111; x += 5.6) {
    place(roadMark, [x,.101,20.05], [2.45,.018,.055]);
    place(roadMark,[x,.125,mainlandZ],[2.45,.018,.055]);
  }
  for (const end of [-16, 16]) {
    for (let i = 0; i < 9; i++) place(roadMark, [end-1.2+i*.30,.101,20.05], [.16,.015,5.65]);
  }
  // Low coastal balustrade, regularly spaced lamps and benches, with landscaping outside the lobby.
  for(const sign of [-1,1]){
    const length=(coastWidth-10.5)/2,center=sign*(halfCoast+5.25)/2;
    place(metal,[center,1.00,27.02],[length,.075,.075]);place(metal,[center,.52,27.02],[length,.046,.046]);
  }
  for (let x = -114; x <= 114; x += 4.25) if(Math.abs(x)>5.4)place(metal, [x,.54,27.02], [.065,1,.065]);
  for (let x = -110; x <= 110; x += 11) {
    place(metal,[x,1.62,23.75],[.10,3.08,.10],cylinder);
    place(metal,[x,3.19,23.52],[.08,.07,.55]);
    place(lamp,[x,3.12,23.28],[.42,.13,.27],round);
    place(wood,[x+2.1,.62,26.05],[1.85,.12,.38],round);
    place(wood,[x+2.1,.92,26.24],[1.85,.40,.13],round);
    for (const side of [-1,1]) place(metal,[x+2.1+side*.69,.31,26.05],[.065,.53,.28]);
  }
  // Designed green spaces flank the tower: a circular wheel plaza and a winding coaster park.
  place(grass,[-42,.04,-.4],[34,.25,29],round);
  place(grass,[46,.04,-.4],[42,.25,29],round);
  place(pathStone,[-36,.19,1.5],[15.5,.12,13.2],cylinder);
  place(pathStone,[-42,.18,12.1],[34,.10,2.1],round);
  place(pathStone,[46,.18,12.1],[42,.10,2.1],round);
  place(pathStone,[-36,.18,8.6],[2.5,.1,7],round);
  place(pathStone,[28,.18,5.6],[2.5,.1,13],round);
  place(pathStone,[-42,.18,-12.9],[34,.1,1.5],round);
  place(pathStone,[46,.18,-12.9],[42,.1,1.5],round);
  function parkTree(x,z,height=3.6) {
    place(bark,[x,height*.45+.12,z],[.19,height*.86,.19],cylinder);
    for(let i=0;i<4;i++){
      const angle=i*2.399;
      place(foliage,[x+Math.cos(angle)*height*.16,height*(.75+i*.10),z+Math.sin(angle)*height*.16],[height*.60,height*.48,height*.54],leaf);
    }
  }
  for(const [x,z,h] of [[-55,-10.9,4.2],[-46,-10.3,3.7],[-37,-11.2,4.4],[-28,-10.5,3.4],[-56,8.2,3.7],[-46,9.6,3.1],[-28,9.4,4], [28,-11.1,3.2],[40,-11.6,3.7],[54,-11.2,4.1],[64,-9.8,3.7],[29,9.9,3.6],[43,10.9,3.1],[62,9.9,4.1]])parkTree(x,z,h);
  for(const x of [-55,-46,-28,28,42,57,65]){
    place(metal,[x,1.31,13.0],[.07,2.4,.07],cylinder);
    place(lamp,[x,2.51,13.0],[.20,.22,.20],sphere);
    place(wood,[x,.56,11.0],[1.65,.12,.4],round);
    place(metal,[x-.57,.32,11.0],[.08,.37,.34]);place(metal,[x+.57,.32,11.0],[.08,.37,.34]);
    place(soil,[x,.26,9.72],[1.42,.20,.59],round);
    for(let i=0;i<5;i++)place(flower,[x-.50+i*.24,.42,9.72],[.16,.18,.20],leaf);
  }
  // Pavilion / ticket kiosk and low ornamental garden at the wheel entrance.
  place(warmStone,[-52,.96,2.0],[4.5,1.8,3.2],round);
  place(carGlass,[-52,1.25,3.62],[3.25,1.03,.06]);
  place(wood,[-52,1.94,2],[4.85,.22,3.63],round);
  place(lamp,[-52,1.82,3.64],[3.52,.07,.06]);
  place(warmStone,[-46,.20,-2.7],[4.6,.25,4.6],cylinder);
  place(carGlass,[-46,.34,-2.7],[4.15,.07,4.15],cylinder);
  place(warmStone,[-46,.65,-2.7],[.45,.65,.45],cylinder);
  // Palm silhouettes read clearly from the tower-scale camera, even on a small screen.
  for (const [x,z,h] of [[-63,13.2,4.1],[-31,13.5,4.6],[-12,15.0,4], [12,15.0,4.1],[35,13.5,4.7],[70,13.2,4.3],[-90,13.2,4.3],[90,13.2,4.4]]) {
    place(soil,[x,.20,z],[1.9,.28,1.9],round);
    place(bark,[x,h*.5+.18,z],[.23,h,.23],cylinder);
    for (let i = 0; i < 7; i++) {
      const angle = i*Math.PI*2/7;
      const frond = place(palms,[x+Math.sin(angle)*.65,h+.16,z+Math.cos(angle)*.65],[.48,.19,1.72],leaf,angle);
      frond.rotation.x = -.38;
    }
    place(foliage,[x,h+.3,z],[.74,.43,.74],leaf);
  }

  // Static street furniture costs one draw per material/geometry, not one per prop.
  const batches = new Map();
  for (const object of [...root.children]) {
    const key = `${object.geometry.id}:${object.material.id}`;
    if (!batches.has(key)) batches.set(key, []);
    object.updateMatrix();
    batches.get(key).push(object);
    root.remove(object);
  }
  for (const objects of batches.values()) {
    const batch = new InstancedMesh(objects[0].geometry, objects[0].material, objects.length);
    objects.forEach((object,i) => batch.setMatrixAt(i,object.matrix));
    batch.receiveShadow = true;
    batch.computeBoundingSphere();
    root.add(batch);
  }

  const attractions=createParkAttractions(root,modest);
  const marina=createMarinaDistrict(root,modest);
  function routeFor(side) {
    const inner=side*21,outer=side*98,z=coastZ+side*1.62,back=mainlandZ-side*1.55;
    const corners=[[inner,0,z-2.3],[inner,0,back+2.3],[inner+side*2.3,0,back],[outer-side*2.3,0,back],[outer,0,back+2.3],[outer,0,z-2.3],[outer-side*2.3,0,z],[inner+side*2.3,0,z]];
    return new CatmullRomCurve3(corners.map(point=>new Vector3(...point)),true,'catmullrom',.04);
  }
  function createCar(index, lane, route=null) {
    const group = new Group(); root.add(group); group.name = route?'Animated mainland connector traffic':'Animated coastal traffic';
    const body = cars[index % cars.length];
    mesh(group,body,[0,.56,0],[1.70,.66,3.48],round);
    mesh(group,carGlass,[0,.96,-.14],[1.38,.51,1.78],round);
    mesh(group,body,[0,1.19,-.18],[1.27,.13,1.12],round);
    mesh(group,body,[0,.85,.87],[1.51,.19,1.38],round);
    for (const sign of [-1,1]) {
      for (const z of [-1.05,1.05]) {
        const wheel = mesh(group,tires,[sign*.79,.31,z],[.65,.18,.65],cylinder);
        wheel.rotation.z = Math.PI/2;
        const hub = mesh(group,chrome,[sign*.88,.31,z],[.35,.05,.35],cylinder);
        hub.rotation.z = Math.PI/2;
      }
      mesh(group,headlights,[sign*.60,.56,1.726],[.46,.13,.056],round);
      mesh(group,taillights,[sign*.61,.57,-1.73],[.43,.13,.06],round);
    }
    mesh(group,metal,[0,.39,1.744],[.73,.16,.05],round);
    group.rotation.y = lane > 0 ? Math.PI/2 : -Math.PI/2;
    actors.push({ group, lane, route, phase: 111+index*23.7 + (lane > 0 ? 5.5 : 0), speed: 2.8 + index%3*.33 });
  }
  const carCount=modest?6:10;
  for (let i=0;i<carCount;i++) createCar(i,i%2 ? -1 : 1);
  for(const [index,sign] of [-1,1].entries())createCar(carCount+index,sign,routeFor(sign));

  function createWalker(index) {
    const group = new Group(); root.add(group); group.name = 'Animated promenade pedestrian';
    const coat = clothes[index%clothes.length], pants = trousers[index%trousers.length];
    const height = 1.48 + (index%4)*.07;
    mesh(group,coat,[0,.64*height,0],[.38,.49,.24],round);
    mesh(group,skin[index%skin.length],[0,.92*height,0],[.23,.25,.23],sphere);
    mesh(group,pants,[0,height*.43,0],[.30,.19,.21],round);
    const limbs=[];
    for (const sign of [-1,1]) {
      const leg=new Group(); leg.position.set(sign*.10,height*.44,0); group.add(leg);
      mesh(leg,pants,[0,-.31,0],[.13,.59,.14],round);
      mesh(leg,tires,[0,-.61,.06],[.14,.12,.29],round);
      const arm=new Group(); arm.position.set(sign*.22,height*.75,0); group.add(arm);
      mesh(arm,coat,[0,-.22,0],[.12,.42,.13],round);
      mesh(arm,skin[index%skin.length],[0,-.45,0],[.10,.12,.10],sphere);
      limbs.push({ leg, arm, sign });
    }
    const direction = index%2 ? 1 : -1;
    group.rotation.y = direction*Math.PI/2;
    const park=index%4===0;
    walkers.push({group,limbs,direction,phase:95+index*14.9,speed:.62+(index%3)*.14,z:park?12.15:index%3===0 ? 15.5 : 24.5+(index%2)*.61,center:park?(index%8===0?-42:46):0,length:park?28:228});
  }
  for (let i=0;i<(modest?5:11);i++) createWalker(i);

  function createBoat(index) {
    const group = new Group(); root.add(group); group.name = 'Slow moving motor yacht';
    mesh(group,white,[0,.33,0],[2.45,.70,6.3],round);
    mesh(group,wood,[0,.75,.12],[1.95,.095,5.1],round);
    mesh(group,white,[0,1.04,-.55],[1.76,.57,2.16],round);
    mesh(group,carGlass,[0,1.41,-.32],[1.58,.45,1.64],round);
    mesh(group,white,[0,1.68,-.36],[1.72,.12,1.72],round);
    mesh(group,metal,[0,2.12,-.44],[.045,.81,.045],cylinder);
    mesh(group,lamp,[0,2.55,-.44],[.14,.13,.14],sphere);
    const wakeMaterial=mat('#c9d4d6',{transparent:true,opacity:.16,depthWrite:false});
    for(const sign of [-1,1]) {
      const wake=mesh(group,wakeMaterial,[sign*.77,-.13,-5.7],[.28,5.2,1],plane);
      wake.rotation.set(-Math.PI/2,0,sign*.18);
    }
    group.rotation.y = index%2 ? -Math.PI/2 : Math.PI/2;
    boats.push({group, direction:index%2 ? -1 : 1, phase:101+index*5, z:68+index*12});
  }
  for(let i=0;i<(modest?1:2);i++) createBoat(i);

  return {
    update(state,elapsed) {
      lamp.emissiveIntensity = Math.max(.10,state.practical*1.24);
      headlights.emissiveIntensity = .13 + state.practical*1.3;
      taillights.emissiveIntensity = .18 + state.practical*.85;
      for (const {group,lane,phase,speed,route} of actors) {
        if(route){const t=MathUtils.euclideanModulo(phase/232+elapsed*speed/route.getLength(),1);group.position.copy(route.getPointAt(t));group.position.y=.10;const tangent=route.getTangentAt(t);group.rotation.y=Math.atan2(tangent.x,tangent.z);}
        else group.position.set(lane*(MathUtils.euclideanModulo(elapsed*speed+phase,coastWidth)-halfCoast),.10,coastZ-lane*1.62);
      }
      for (const {group,limbs,direction,phase,speed,z,center,length} of walkers) {
        group.position.set(center+direction*(MathUtils.euclideanModulo(elapsed*speed+phase,length)-length/2),.19+Math.abs(Math.sin(elapsed*5.5+phase))*.026,z);
        for (const {leg,arm,sign} of limbs) {
          leg.rotation.x=Math.sin(elapsed*5.5+phase)*.30*sign;
          arm.rotation.x=-leg.rotation.x*.75;
        }
      }
      for (const {group,direction,phase,z} of boats) {
        group.position.set(direction*(MathUtils.euclideanModulo(elapsed*.88+phase,157)-78.5),-.52+Math.sin(elapsed*.95+phase)*.045,z);
        group.rotation.z=Math.sin(elapsed*.72+phase)*.024;
      }
      attractions.update(state,elapsed);
      marina.update(state,elapsed);
    },
  };
}
