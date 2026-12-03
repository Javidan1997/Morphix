import * as T from 'three';
import { campusPins, zones } from '../catalog';
import { crown, distantCrown, hit, Kit, randomGenerator, sign, type Palette, type World } from './kit';
import type { Fleet } from './fleet';

function parkingCar(kit: Kit, p: Palette, x: number, z: number, tint: string, yaw = 0) {
  kit.rect(p.white,x,.57,z,1.91,.57,3.76,yaw,tint);
  kit.rect(p.window,x,.99,z-.23,1.55,.46,2.02,yaw);
  for (const side of [-1,1]) for (const end of [-1,1]) {
    kit.rect(p.rubber,x+side*.82,.33,z+end*1.11,.29,.58,.66);
  }
  kit.rect(p.steel,x,.49,z+1.89,1.54,.15,.07);
}

function solarField(kit: Kit, p: Palette, x: number, y: number, z: number, columns: number, rows: number) {
  for (let row=0; row<rows; row++) for (let col=0; col<columns; col++) {
    const xx = x+col*3.15;
    const zz = z+row*2.43;
    kit.rect(p.frame,xx,y-.24,zz,2.68,.32,1.8);
    kit.shape(p.solar,[xx,y,zz],[2.96,.105,2.11],undefined,[-.18,0,0]);
    for (let grid=1; grid<5; grid++) kit.shape(p.solarLine,[xx-1.49+grid*.59,y+.056,zz],[.019,.014,2.07],undefined,[-.18,0,0]);
    kit.rect(p.solarLine,xx,y+.06,zz,2.96,.021,.024);
  }
}

export function createCampus(p:Palette, fleet:Fleet): World {
  const group = new T.Group();
  const ground = new Kit();
  const built = new Kit();
  const trees = new Kit();
  const random = randomGenerator(82034);
  const motion: World['motion'] = [];
  ground.rect(p.ground,0,-1.12,0,470,1.5,420);
  ground.rect(p.slab,0,-.36,0,148,.62,111);
  ground.rect(p.grass,-1,-.01,-.6,145,.13,108);
  ground.rect(p.soil,-63,.06,0,5,.13,105);
  ground.rect(p.road,1,.04,26.4,137,.17,17);
  ground.rect(p.road,-55,.06,-4,10,.15,57);
  ground.rect(p.road,56,.06,-4,8.5,.15,66);
  ground.rect(p.road,0,.06,-39,128,.15,8.4);
  ground.rect(p.road,4,.067,52,177,.17,12.3);
  ground.rect(p.road,24,.06,40,13.5,.16,25);
  ground.rect(p.road,-19,.09,39.7,39,.17,13.3);
  ground.rect(p.pavement,-30,.084,19.5,49,.18,10.6);
  ground.rect(p.pavement,22,.086,9.2,54,.16,5);
  ground.rect(p.pavement,42,.075,19,26,.18,13);
  for (const z of [17.87,35.06,45.8,58.28]) ground.rect(p.curb,1,.19,z,139,.19,.26);
  for (let x=-83;x<85;x+=6) ground.rect(p.paint,x,.17,52,2.95,.014,.15);
  for (let x=-65;x<65;x+=5.5) ground.rect(p.marking,x,.144,27.1,2.25,.014,.13);
  for (let i=0;i<9;i++) {
    ground.rect(p.paint,20.1+i*.85,.166,47.15,.46,.018,2.6);
    ground.rect(p.paint,20.1+i*.85,.166,35.8,.46,.018,2.0);
  }
  for (const end of [-1,1]) {
    for(let i=0;i<13;i++) {
      const x=-37+i*2.91;
      ground.rect(p.paint,x,.196,39.2+end*3.21,.085,.014,4.8);
      if (i<12 && random()>.24) {
        if (end === 1 && i === 9) {
          const visitor = fleet.vehicle('VisitorCar',p);
          visitor.position.set(x+1.4,.17,42.5);
          visitor.rotation.y = Math.PI;
          group.add(visitor);
        } else parkingCar(built,p,x+1.4,39.2+end*3.29,['#c9d7d7','#647382','#9aaba9','#466d7d','#b6c6c2'][Math.floor(random()*5)]);
      }
    }
  }
  ground.rect(p.curb,-19,.21,39.25,39,.29,.72);
  ground.rect(p.grassLight,-19,.39,39.25,38,.11,.54);

  // Warehouse envelope, dock canopy and glazing.
  const [wx,,wz] = zones.warehouse.center;
  built.rect(p.wall,wx,5.87,wz,44,11.1,31);
  built.rect(p.roof,wx,11.64,wz,44.8,.52,31.8);
  built.rect(p.roofDark,wx,11.99,wz,42.5,.20,29.8);
  for (let i=0;i<14;i++) built.rect(p.roof,wx-20+i*3.09,12.11,wz, .041,.036,29.65);
  for (const side of [-1,1]) {
    built.rect(p.lightWall,wx+side*22.25,12.04,wz,.42,.61,32);
    built.rect(p.lightWall,wx,12.04,wz+side*15.9,44.5,.61,.42);
    for (let i=0;i<12;i++) {
      const z=wz-14+i*2.55;
      built.rect(p.window,wx+side*22.05,7.53,z,.13,1.16,1.94);
      built.rect(p.steel,wx+side*22.09,7.53,z+.61,.16,1.16,.045);
    }
  }
  for (let i=0;i<6;i++) {
    const x=wx-17.2+i*6.7;
    built.rect(p.frame,x,2.18,wz+15.57,4.12,4.18,.27);
    built.rect(p.shadow,x,2.15,wz+15.74,3.56,3.77,.19);
    built.rect(p.steel,x,2.16,wz+15.86,2.76,3.24,.08);
    for(let rib=0;rib<13;rib++) built.rect(p.frame,x,.69+rib*.24,wz+15.92,2.7,.035,.04);
    built.rect(p.warm,x-2.33,4.68,wz+15.77,.25,.27,.16);
    built.rect(p.marking,x+2.45,.211,wz+20.5,.12,.016,8);
    built.rect(p.marking,x-2.45,.211,wz+20.5,.12,.016,8);
    sign(group,`0${i+1}`,[x,5.38,wz+15.64],2,.58,'#263341');
  }
  built.rect(p.frame,wx,7.97,wz+15.63,41,.17,.16);
  built.rect(p.window,wx,7.08,wz+15.61,40,1.5,.13);
  for(let i=0;i<21;i++) built.rect(p.steel,wx-19.9+i*1.98,7.07,wz+15.70,.07,1.48,.1);
  sign(group,'W H - 0 1   /   W A R E H O U S E',[wx,9.63,wz+15.62],20,1.18,'#25313e');
  solarField(built,p,wx-16.4,12.44,wz-11.2,10,3);
  for (let i=0;i<7;i++) {
    built.rect(p.lightWall,wx-17+i*5.65,12.07,wz+6.2,2.9,.23,2.16);
    built.rect(p.window,wx-17+i*5.65,12.217,wz+6.2,2.52,.12,1.79);
  }

  // Assembly Hall facade with a visible illuminated production floor.
  const [ax,,az] = zones.assembly.center;
  built.rect(p.polished,ax,.42,az,48,.62,33);
  built.rect(p.wall,ax,6.9,az-16.3,48,13.4,.54);
  for(const edge of [-1,1]) built.rect(p.wall,ax+edge*23.7,6.8,az,.56,13.23,32.6);
  built.rect(p.roof,ax,13.78,az,49,.65,34.1);
  for (let i=0;i<16;i++) built.rect(p.roofDark,ax-23.28+i*3.1,14.12,az,.045,.033,33.5);
  built.rect(p.lightWall,ax,12.45,az+16.68,48.1,2.58,.59);
  built.rect(p.steel,ax,11.21,az+17.0,47.6,.12,.23);
  for(let i=0;i<=13;i++) {
    const x=ax-23.5+i*3.61;
    built.rect(p.frame,x,5.55,az+16.71,.18,10.69,.28);
    built.rect(p.steel,x,5.55,az+16.89,.065,10.69,.075);
    if(i<13) built.rect(p.glass,x+1.80,5.55,az+16.71,3.51,10.57,.06);
  }
  for(const y of [1.1,4.15,7.7,10.85]) built.rect(p.frame,ax,y,az+16.79,48,.12,.18);
  for(let i=0;i<8;i++) {
    const x=ax-19+i*5.3;
    built.rect(p.frame,x,.74,az+10.1,4.3,.75,3.3);
    built.rect(p.orange,x-.68,2.05,az+10.4,1.14,2.65,.85);
    built.shape(p.orange,[x+.37,3.25,az+10.4],[2.36,.55,.73],undefined,[0,0,-.44]);
    built.rect(p.warm,x,8.62,az+13,4.65,.13,.24);
  }
  sign(group,'M F - 0 2   /   A S S E M B L Y',[ax,12.54,az+17.01],24,1.3,'#26343e');
  for(let i=0;i<5;i++) {
    const x=ax-17+i*8.0;
    built.rect(p.lightWall,x,14.61,az-9.3,4.68,1.11,3.6);
    built.rect(p.frame,x,14.65,az-7.46,3.9,.79,.12);
    built.rect(p.steel,x,15.22,az-9.3,4.7,.14,3.7);
    for(let j=0;j<9;j++) built.rect(p.steel,x-1.64+j*.41,14.66,az-7.35,.06,.68,.03);
    for(const v of [-1,1]) built.tube(p.frame,x+v,15.32,az-9.3,.69,.09);
  }
  for(let i=0;i<9;i++) {
    const x=ax-20+i*4.9;
    built.rect(p.roofDark,x,14.22,az+7,2.3,.30,3.15);
    built.rect(p.window,x,14.38,az+7,1.95,.11,2.7);
  }

  built.rect(p.wall,-2.9,3.25,2.1,9.5,6.1,18.3);
  built.rect(p.roof,-2.9,6.47,2.1,10.0,.35,18.7);
  built.rect(p.window,-2.9,3.41,11.32,7.5,2.36,.09);
  built.rect(p.slab,45,.45,19,22,.45,14);
  for(const x of [39,45,51]) {
    built.rect(p.core,x,1.85,20,3.5,2.6,3.6);
    built.rect(p.steel,x,3.27,20,3.8,.24,3.9);
    for(let i=0;i<8;i++) built.rect(p.frame,x-1.57+i*.44,1.8,21.86,.12,2.15,.4);
    for(let i=0;i<3;i++) built.tube(p.steel,x-.94+i*.94,3.76,19.8,.2,.98);
  }
  solarField(built,p,35,1.28,11.7,6,1);

  // Site fencing, paths, gatehouse, and native landscaping.
  for(const z of [-44.2,45.3]) for(let x=-67;x<=69;x+=3.0) {
    if(z>0 && x>=16 && x<=31) continue;
    built.rect(p.fence,x,.86,z,.085,1.58,.085);
    built.rect(p.frame,x+.45,1.55,z,2.97,.042,.055);
    built.rect(p.frame,x+.45,.46,z,2.97,.042,.055);
    for(let j=0;j<6;j++) built.rect(p.fence,x-.82+j*.48,.95,z,.023,1.04,.027);
  }
  for(const x of [-67.5,69.3]) for(let z=-44;z<=45;z+=3) {
    built.rect(p.fence,x,.86,z,.085,1.58,.085);
    built.rect(p.frame,x,1.55,z,.055,.042,2.95);
    built.rect(p.frame,x,.46,z,.055,.042,2.95);
  }
  built.rect(p.lightWall,14.95,1.85,43.8,6.8,3.45,4.7);
  built.rect(p.roof,15.3,3.68,43.8,8.7,.33,5.15);
  built.rect(p.window,15.0,2.21,46.18,5.12,1.45,.085);
  built.rect(p.warm,15.0,2.21,46.225,3.18,1.08,.04);
  built.rect(p.warm,23,.91,45.23,7.15,.1,.15);
  built.rect(p.safety,18.82,.62,45.20,.35,1.16,.35);
  ground.rect(p.water,-59,.09,42.2,13,.18,11.7);

  const tree = (x:number,z:number,s:number,dense=true) => {
    trees.tube(p.bark,x,s*.51,z,s*.08,s*.91);
    for(let i=0;i<(dense?8:4);i++) {
      const angle=i*2.39+random()*.85;
      const spread=s*(i ? .08+random()*.17 : .025);
      const taper=1-i*.052;
      trees.shape([p.leaf,p.darkLeaf,p.lightLeaf][i%3],
        [x+Math.cos(angle)*spread,s*(.64+i*.077),z+Math.sin(angle)*spread],
        [s*taper*.56,s*taper*.61,s*taper*.53],dense?crown:distantCrown,[0,angle,.45*(random()-.5)]);
    }
  };
  for (let z=-49;z>=-106;z-=6.3) for(let x=-107;x<=99;x+=6) {
    if(random()>.14) tree(x+random()*5,z+random()*5,3.8+random()*6.4,z>-63);
  }
  for(const x of [-69,-77,-85,-95,68,76,86,95]) for(let z=-41;z<49;z+=6.8) {
    if(random()>.16) tree(x+random()*3,z+random()*4,3.6+random()*5.7);
  }
  for(let z=62;z<83;z+=6.6) for(let x=-94;x<94;x+=6.5) {
    if(random()>.17) tree(x+random()*4,z+random()*5,2.8+random()*4.7,z<68);
  }
  for(const z of [32.9,44,64]) for(let x=-58;x<65;x+=6.3) {
    if(x>8 && x<32 && z<50) continue;
    tree(x+random()*1.1,z,2.1+random()*2.8);
  }
  for(let i=0;i<23;i++) {
    const x=-64+i*5.65;
    built.tube(p.steel,x,2.2,33.13,.06,4.28);
    built.rect(p.frame,x,4.42,32.82,.14,.13,.65);
    built.rect(p.warm,x,4.34,32.64,.21,.07,.39);
  }

  ground.bake(group,false);
  built.bake(group);
  trees.bake(group);
  for(const x of [-40,-26,-12]) {
    const truck = fleet.vehicle('LogisticsTruck',p);
    truck.scale.setScalar(.91);
    truck.position.set(x,.17,24.1);
    truck.rotation.y = 0;
    group.add(truck);
  }
  const path = new T.CatmullRomCurve3([
    [-87,52],[-57,52],[-22,52],[11,52],[22,48],[27,42],[28,32],[32,27],[52,27],[59,19],[59,-30],[65,-42],[84,-42],[94,-29],[96,21],[83,48],[39,55],[-35,56],[-76,56],
  ].map(([x,z]) => new T.Vector3(x,.16,z)),true,'centripetal');
  const tangent = new T.Vector3();
  const truck = fleet.vehicle('LogisticsTruck',p);
  truck.scale.setScalar(.92);
  group.add(truck);
  let travel=.081;
  motion.push({ run(dt) {
    travel=(travel+dt*.011)%1;
    path.getPointAt(travel,truck.position);
    path.getTangentAt(travel,tangent);
    truck.rotation.y=Math.atan2(tangent.x,tangent.z);
  } });
  const lift = fleet.vehicle('ElectricForklift',p);
  group.add(lift);
  let shunt=0;
  motion.push({ run(dt) {
    shunt=(shunt+dt*.095)%(Math.PI*2);
    lift.position.set(-39+Math.sin(shunt)*8,.19,31.5);
    lift.rotation.y=Math.cos(shunt)>0 ? Math.PI/2 : -Math.PI/2;
  } });
  const hits = [
    hit('warehouse',[wx,6.1,wz],[44.5,12.3,31.5]), hit('assembly',[ax,7,az],[48.5,14,33.4]),
    hit('utilities',[44,2.5,19],[23,5,15]), ...campusPins.filter(pin => pin.asset).map(pin => hit(pin.id,pin.position,[4,3,4])),
  ];
  return { group, hits, motion };
}
