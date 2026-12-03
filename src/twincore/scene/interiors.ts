import * as T from 'three';
import { equipment, zones, type Coordinates, type ZoneId } from '../catalog';
import type { Fleet } from './fleet';
import { box, cylinder, hit, isRunning, Kit, part, randomGenerator, sign, type Palette, type World } from './kit';

function cabinet(kit:Kit, p:Palette, x:number,z:number,width=1.25,height=2.62,depth=.82) {
  kit.rect(p.steel,x,height/2,z,width,height,depth);
  kit.rect(p.lightWall,x,height/2,z+depth/2-.014,width*.91,height*.92,.08);
  kit.rect(p.frame,x,height*.72,z+depth/2+.04,width*.62,.43,.07);
  kit.rect(p.cyan,x,height*.72,z+depth/2+.083,width*.41,.26,.023);
  kit.rect(p.marking,x-width*.23,height*.37,z+depth/2+.063,.13,.16,.04);
  for(let i=0;i<5;i++) kit.rect(p.frame,x,height*.21+i*.108,z+depth/2+.042,width*.67,.022,.021);
}

function barrier(kit:Kit,p:Palette,x:number,z:number,bays:number) {
  for(let i=0;i<=bays;i++) {
    const xx=x+i*2.9;
    kit.rect(p.safety,xx,1.01,z,.15,2.03,.15);
    if(i===bays) continue;
    for(const y of [.36,1.9]) kit.rect(p.frame,xx+1.45,y,z,2.88,.061,.063);
    for(let j=1;j<14;j++) kit.rect(p.fence,xx+j*.207,1.14,z,.023,1.51,.027);
    for(let j=1;j<8;j++) kit.rect(p.fence,xx+1.45,.37+j*.19,z,2.74,.023,.021);
  }
}

function motor(group:T.Group,p:Palette,x:number,y:number,z:number) {
  const base = part(group,p.core,[x,y,z],[.83,1.58,.83],cylinder);
  base.rotation.z=Math.PI/2;
  for(let i=0;i<10;i++) {
    const rim=part(group,p.steel,[x-.52+i*.117,y,z],[.86,.045,.86],cylinder);
    rim.rotation.z=Math.PI/2;
  }
  const cap=part(group,p.frame,[x+.82,y,z],[.88,.16,.88],cylinder);
  cap.rotation.z=Math.PI/2;
  part(group,p.core,[x-.12,y+.43,z],[.52,.24,.41]);
  part(group,p.steel,[x,y-.43,z],[1.63,.13,.77]);
}

function belt(kit:Kit, layout:World, p:Palette, length:number,z:number,asset:string, parcels=true) {
  const root=layout.group;
  const width=1.92;
  for(const side of [-1,1]) {
    kit.rect(p.steel,0,1.1,z+width*.51*side,length,.19,.12);
    for(let x=-length/2+.35;x<length/2;x+=2.65) {
      kit.rect(p.frame,x,.52,z+width*.47*side,.14,1.04,.15);
      kit.rect(p.steel,x,.1,z+width*.47*side,.37,.14,.33);
    }
  }
  for(let x=-length/2+.22;x<length/2;x+=.23) {
    kit.shape(x%1.3>.7?p.lightWall:p.steel,[x,1.23,z],[.176,width,.176],cylinder,[Math.PI/2,0,0]);
  }
  const rotating=Array.from({length:5},(_,i) => {
    const roller = part(root,p.frame,[length/2-.22-i*.235,1.248,z],[.18,width,.18],cylinder);
    roller.rotation.x=Math.PI/2;
    part(roller,p.tape,[.47,0,0],[.06,.98,.14]);
    return roller;
  });
  const boxes = Array.from({ length:6 },(_,i) => {
    const crate = new T.Group();
    const w=.76+(i%3)*.12;
    const h=.52+(i%3)*.07;
    part(crate,parcels ? p.paper : p.core,[0,h/2,0],[w,h,.82]);
    part(crate,parcels ? p.tape : p.steel,[.04,h+.007,0],[.11,.014,.82]);
    part(crate,p.white,[.15,h*.61,.413],[.26,.16,.017]);
    root.add(crate);
    return crate;
  });
  let progress=0;
  layout.motion.push({asset,run(dt,reading) {
    if(isRunning(reading)) progress=(progress+dt*(reading?.status==='warning'?.74:1.28))%length;
    boxes.forEach((crate,i)=>crate.position.set(-length/2+(i*length/boxes.length+progress)%length,1.32,z));
    if (isRunning(reading)) for(const roller of rotating) roller.rotateY(dt*7);
  }});
}

function roboticArm(layout:World,p:Palette,x:number,z:number,id:string,offset:number) {
  const base = new T.Group();
  base.position.set(x,.22,z);
  layout.group.add(base);
  part(base,p.frame,[0,.27,0],[2.03,.54,2.02]);
  part(base,p.steel,[0,.61,0],[1.58,.34,1.58],cylinder);
  const turret = new T.Group();
  turret.position.y=.72;
  base.add(turret);
  part(turret,p.orange,[0,.32,0],[1.21,.65,1.21],cylinder);
  part(turret,p.orange,[0,.75,0],[.72,.66,1.02]);
  const shoulder=new T.Group();
  shoulder.position.y=1.05;
  turret.add(shoulder);
  const bearing = part(shoulder,p.frame,[0,0,0],[.91,1.18,.91],cylinder);
  bearing.rotation.x=Math.PI/2;
  part(shoulder,p.orange,[0,.99,0],[.62,2.17,.61]);
  part(shoulder,p.frame,[.18,.9,.35],[.24,1.55,.085]);
  const elbow=new T.Group();
  elbow.position.y=2.06;
  shoulder.add(elbow);
  const joint = part(elbow,p.orange,[0,0,0],[.79,.88,.79],cylinder);
  joint.rotation.x=Math.PI/2;
  part(elbow,p.orange,[0,1.02,0],[.46,2.03,.48]);
  part(elbow,p.frame,[.13,1.22,.27],[.12,1.43,.065]);
  const wrist=new T.Group();
  wrist.position.y=2.05;
  elbow.add(wrist);
  part(wrist,p.steel,[0,.22,0],[.48,.6,.49]);
  for(const side of [-1,1]) part(wrist,p.frame,[side*.17,.57,0],[.09,.31,.29]);
  let phase=offset;
  layout.motion.push({asset:id,run(dt,reading) {
    const operating = isRunning(reading);
    if(operating) phase+=dt*(reading?.status==='warning'?.71:1.16);
    turret.rotation.y=-.25+Math.sin(phase)*.67;
    shoulder.rotation.z=.54+Math.sin(phase+.54)*.30;
    elbow.rotation.z=1.04+Math.sin(phase*1.02+.92)*.49;
    wrist.rotation.z=.18+Math.cos(phase+.6)*.42;
  }});
}

function fan(layout:World,p:Palette,x:number,y:number,z:number,id:string,vertical=false) {
  const root=new T.Group();
  root.position.set(x,y,z);
  if(vertical) root.rotation.x=Math.PI/2;
  layout.group.add(root);
  part(root,p.frame,[0,-.11,0],[2.13,.22,2.13],cylinder);
  const rotor=new T.Group();
  root.add(rotor);
  for(let i=0;i<5;i++){
    const angle=i*Math.PI*2/5;
    const blade=part(rotor,p.steel,[Math.sin(angle)*.59,.055,Math.cos(angle)*.59],[.26,.089,.78]);
    blade.rotation.set(.09,angle,.23);
  }
  part(rotor,p.lightWall,[0,.118,0],[.42,.28,.42],cylinder);
  layout.motion.push({asset:id,run(dt,reading) { if(isRunning(reading)) rotor.rotation.y+=dt*(reading?.status==='warning'?6:12); }});
}

function warehouse(layout:World, kit:Kit,p:Palette,fleet:Fleet) {
  const random=randomGenerator(6429);
  for(const z of [-8.9,-5.4]) for(const side of [-1,1]) {
    for(let section=0;section<6;section++){
      const x=side*(2.2+section*3.12);
      for(const edge of [-1,1]) for(const front of [-1,1])
        kit.rect(p.paintBlue,x+edge*1.51,2.98,z+front*.93,.105,5.94,.125);
      for(let level=0;level<4;level++) {
        const y=.4+level*1.46;
        kit.rect(p.steel,x,y,z,3.05,.11,1.94);
        for(const edge of [-1,1]) kit.rect(p.orange,x,y,z+edge*.98,3.1,.135,.105);
        for(let i=0;i<3;i++) if(random()>.12){
          const h=.48+random()*.68;
          const xx=x-.9+i*.94;
          kit.rect(p.paper,xx,y+.062+h/2,z,.81,h,1.14,0,random()>.52?'#cfb79a':'#c7a27b');
          kit.rect(p.tape,xx,y+.07+h,z,.11,.016,1.14);
          kit.rect(p.white,xx+.12,y+h*.62,z+.576,.18,.12,.025);
        }
      }
    }
  }
  belt(kit,layout,p,24,2,'CV-211');
  belt(kit,layout,p,16,-1,'CV-204');
  motor(layout.group,p,-7.4,1.15,3.4);
  cabinet(kit,p,-13,2.3);
  cabinet(kit,p,12,-2.7);
  barrier(kit,p,-14,-3.28,10);
  barrier(kit,p,-4.5,4.95,6);
  for(const side of [-1,1]) kit.rect(p.paintBlue,9,1.63,2+side*1.08,.22,3.26,.22);
  kit.rect(p.steel,9,3.18,2,.35,.34,2.4);
  kit.rect(p.cyan,9,3.0,2,.12,.059,1.27);
  roboticArm(layout,p,-1,-1.85,'CV-211',2.3);
  const lift=fleet.vehicle('ElectricForklift',p);
  lift.position.set(-9,.12,8);
  layout.group.add(lift);
  let cycle=.6;
  layout.motion.push({asset:'FK-017',run(dt,reading){
    if(isRunning(reading)) cycle+=dt*.41;
    lift.position.x=-9+Math.sin(cycle)*3.85;
    lift.rotation.y=Math.cos(cycle)>0?Math.PI/2:-Math.PI/2;
  }});
  sign(layout.group,'A-03  /  SORTATION',[0,4.4,-10.51],10,.83);
}

function assembly(layout:World,kit:Kit,p:Palette) {
  belt(kit,layout,p,28,2.6,'RB-101',false);
  roboticArm(layout,p,-8,-1.5,'RB-101',0);
  roboticArm(layout,p,2,-1.5,'RB-102',2.1);
  for(const x of [-13,-3,7]) cabinet(kit,p,x,-4.9,1.4,2.74,1);
  barrier(kit,p,-15,-5.8,10);
  barrier(kit,p,-14,5.4,10);
  for(const side of [-1,1]) kit.rect(p.paintBlue,12+side*1.47,2.28,0,.63,4.56,2.43);
  kit.rect(p.frame,12,4.34,0,3.88,.6,2.53);
  kit.rect(p.steel,12,.75,0,3.67,.40,2.46);
  kit.rect(p.orange,12,.42,0,3.82,.75,2.46);
  const head=part(layout.group,p.steel,[12,2.7,0],[2.46,.55,1.79]);
  part(head,p.frame,[0,-.72,0],[.63,.53,.67]);
  let cycle=0;
  layout.motion.push({asset:'PR-301',run(dt,reading) {
    if(isRunning(reading)) cycle+=dt*(reading?.status==='warning'?.88:1.58);
    head.position.y=2.76-Math.pow(Math.max(0,Math.sin(cycle)),2)*1.49;
  }});
  kit.rect(p.lightWall,10,1.25,-7.3,2.56,2.5,1.24);
  fan(layout,p,10,1.33,-6.61,'AH-032',true);
  sign(layout.group,'B-01  /  ROBOTIC ASSEMBLY',[0,4.4,-10.51],12,.83);
}

function utilities(layout:World,kit:Kit,p:Palette) {
  for (const x of [-7.6,-4.35]) {
    kit.rect(p.core,x,1.14,0,3.0,2.27,3.4);
    kit.rect(p.steel,x,2.4,0,3.12,.27,3.56);
    for(let j=0;j<9;j++) kit.rect(p.frame,x-1.3+j*.325,1.2,1.81,.115,1.88,.29);
    for(let j=0;j<3;j++) {
      const xx=x-.83+j*.83;
      kit.tube(p.steel,xx,2.93,-.31,.123,1);
      for(let rib=0;rib<5;rib++) kit.tube(p.frame,xx,2.52+rib*.165,-.31,.2,.064);
    }
  }
  kit.rect(p.lightWall,1,1.03,2.0,4.56,2.05,3.21);
  for(const x of [-.19,2.19]) fan(layout,p,x,2.22,2.0,'HV-012');
  for(let i=0;i<13;i++) kit.rect(p.frame,-1.05+i*.34,1.155,3.64,.086,1.08,.069);
  for(const x of [6.9,8.74,10.56]) cabinet(kit,p,x,-3.39,1.49,2.76,.99);
  kit.rect(p.slab,7,.32,4,4.12,.64,2.4);
  motor(layout.group,p,7,1.03,4);
  for(const side of [-1,1]) {
    kit.tube(p.paintBlue,7+side*1.66,1.18,4,.22,1.95);
    kit.tube(p.steel,7+side*1.66,1.31,2.15,.22,3.7,0);
    const pipe=part(layout.group,p.paintBlue,[7+side*1.66,2.12,2.49],[.43,3.03,.43],cylinder);
    pipe.rotation.x=Math.PI/2;
  }
  barrier(kit,p,-12,4.44,4);
  sign(layout.group,'S2  /  ENERGY & UTILITIES',[0,4.2,-7.13],10,.81);
}

export function createInterior(zone:ZoneId,p:Palette,fleet:Fleet):World {
  const root=new T.Group();
  const content=new T.Group();
  const layout:World={group:content,hits:[],motion:[],lights:new Map()};
  root.add(content);
  content.position.set(...zones[zone].center);
  const kit=new Kit();
  const width=zone==='utilities'?29:36;
  const depth=zone==='utilities'?18:23;
  const rear=-depth/2;
  kit.rect(p.frame,0,-.38,0,width+.75,.82,depth+.75);
  kit.rect(p.polished,0,.025,0,width,.12,depth);
  kit.rect(p.wall,0,3.25,rear,width,6.6,.75);
  kit.rect(p.shadow,0,6.51,rear+.22,width+.12,.28,.52);
  for(let i=0;i<11;i++) {
    const x=-width*.474+i*width*.094;
    kit.rect(p.steel,x,3.35,rear+.44,.18,6.61,.33);
    kit.rect(p.frame,x+.02,5.48,rear+.35,.16,.22,.39);
    kit.rect(p.warm,x+.61,5.5,rear+.536,1.22,.16,.084);
  }
  for(const x of [-width/2+.41,width/2-.41]) {
    kit.rect(p.marking,x,.102,0,.14,.02,depth-1.1);
    kit.rect(p.roofDark,x,.094,0,.61,.014,depth-1.1);
  }
  for(const z of [-depth*.41,depth*.43]) {
    kit.rect(p.marking,0,.119,z,width-3,.025,.125);
    for(let i=0;i<12;i++) kit.rect(p.paint,-width*.44+i*width*.079,.108,z-.25,.71,.018,.11);
  }
  if(zone==='warehouse') warehouse(layout,kit,p,fleet);
  else if(zone==='assembly') assembly(layout,kit,p);
  else utilities(layout,kit,p);
  kit.bake(content);
  for(const asset of equipment.filter(item=>item.zone===zone)) {
    const [x,y,z]=asset.position;
    const [cx,,cz]=zones[zone].center;
    const led=new T.MeshStandardMaterial({color:'#58efc4',emissive:'#58efc4',emissiveIntensity:1.1});
    part(content,led,[x,y+.28,z],[.18,.22,.18],cylinder);
    layout.lights!.set(asset.id,led);
    const size:Coordinates=asset.kind==='conveyor'?[8,.8,2.2]:asset.kind==='robot'?[2.35,4,2.3]:[2.4,2.8,2.1];
    layout.hits.push(hit(asset.id,[x+cx,y*.73,z+cz],size));
  }
  return {...layout,group:root};
}
