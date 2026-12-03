import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, InstancedMesh, MathUtils,
  Mesh, MeshStandardMaterial, Object3D, SphereGeometry, TorusGeometry, TubeGeometry, Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// The rides are physical 3D landmarks, sharing the same day/dusk/night lighting as the tower.
export function createParkAttractions(parent, modest = false) {
  const root = new Group(); root.name = 'MAISON waterfront park attractions'; parent.add(root);
  const box = new BoxGeometry(), round = new RoundedBoxGeometry(1,1,1,2,.11);
  const cylinder = new CylinderGeometry(.5,.5,1,10), sphere = new SphereGeometry(.5,10,8);
  const mat = (color,extra={}) => new MeshStandardMaterial({ color,roughness:.63,...extra });
  const white=mat('#e3dac7',{metalness:.36,roughness:.43});
  const bronze=mat('#84654b',{metalness:.57,roughness:.39});
  const steel=mat('#657278',{metalness:.58,roughness:.40});
  const rail=mat('#c88c61',{metalness:.45,roughness:.42});
  const glass=mat('#41596a',{metalness:.45,roughness:.22});
  const dark=mat('#282d2f');
  const ivory=mat('#e8dbc0');
  const cabin=mat('#b28d62',{metalness:.35,roughness:.42});
  const train=mat('#965640',{metalness:.38,roughness:.39});
  const lights=mat('#e4c49b',{emissive:'#ffbd73',emissiveIntensity:.35,roughness:.38});
  const trackLights=mat('#d3b08a',{emissive:'#ff8d4d',emissiveIntensity:.22});
  const up=new Vector3(0,1,0);
  function mesh(group,material,xyz,size,geometry=box) {
    const object=new Mesh(geometry,material);object.position.set(...xyz);object.scale.set(...size);
    object.receiveShadow=true;group.add(object);return object;
  }
  function beam(group,material,a,b,width=.12) {
    const start=new Vector3(...a),end=new Vector3(...b),direction=end.clone().sub(start);
    const object=mesh(group,material,start.clone().add(end).multiplyScalar(.5).toArray(),[width,direction.length(),width],cylinder);
    object.quaternion.setFromUnitVectors(up,direction.normalize());return object;
  }

  const wheelPark = new Group(); wheelPark.name='Observation wheel'; wheelPark.position.set(-36,.20,1.5); root.add(wheelPark);
  const radius=6.8, hubY=8.05, cabinCount=modest?10:14;
  mesh(wheelPark,white,[0,.12,0],[9.8,.24,5.4],round);
  mesh(wheelPark,bronze,[0,.28,0],[9.3,.12,5.0],round);
  for(const x of [-4.45,4.45])for(const z of [-2.0,2.0])beam(wheelPark,white,[x,.38,z],[0,hubY,z>0?.62:-.62],.34);
  beam(wheelPark,steel,[0,hubY,-1.15],[0,hubY,1.15],.82);
  mesh(wheelPark,bronze,[0,hubY,0],[1.32,1.18,1.12],round);
  const rotor=new Group();rotor.name='Observation wheel rotor';rotor.position.y=hubY;wheelPark.add(rotor);
  const rimGeometry=new TorusGeometry(radius,.105,8,modest?70:108);
  const rimAccent=new TorusGeometry(radius-.21,.037,6,modest?64:96);
  for(const z of [-.30,.30]) mesh(rotor,white,[0,0,z],[1,1,1],rimGeometry);
  for(const z of [-.38,.38]) mesh(rotor,lights,[0,0,z],[1,1,1],rimAccent);
  const gondolas=[];
  for(let i=0;i<cabinCount;i++) {
    const angle=i*Math.PI*2/cabinCount,x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
    for(const side of [-1,1])beam(rotor,white,[0,0,side*.27],[x,y,side*.27],.076);
    beam(rotor,bronze,[x,y,-.34],[x,y,.34],.08);
    const gondola=new Group();gondola.name='Upright observation cabin';gondola.position.set(x,y,0);rotor.add(gondola);
    mesh(gondola,bronze,[0,-.19,0],[.08,.38,.08],cylinder);
    mesh(gondola,cabin,[0,-.61,0],[1.11,.67,.89],round);
    mesh(gondola,glass,[0,-.51,0],[1.02,.44,.82],round);
    mesh(gondola,ivory,[0,-.29,0],[1.12,.13,.90],round);
    mesh(gondola,lights,[0,-.87,0],[.92,.075,.13],round);
    gondolas.push(gondola);
  }
  // Closed coastal coaster: a steeper first drop, banked bends and a lower return hill.
  const ride = new Group();ride.name='Roller coaster';ride.position.set(44,.18,-1.2);root.add(ride);
  const points=[[-16,1.3,7],[-12,2.7,9],[-7,5.7,9],[0,8.5,8],[7,6.8,7],[13,2.2,5],[16,1.5,1],[14,2.5,-4],[8,4.3,-8],[2,5.6,-9],[-5,3.8,-8],[-11,1.6,-6],[-15,2.5,-3],[-17,2.0,1]];
  const path=new CatmullRomCurve3(points.map(point=>new Vector3(...point)),true,'catmullrom',.38);
  const tangent=new Vector3(),side=new Vector3();
  function trackPoint(t,offset=0) {
    const point=path.getPointAt(MathUtils.euclideanModulo(t,1));
    path.getTangentAt(MathUtils.euclideanModulo(t,1),tangent);
    side.crossVectors(up,tangent).normalize();return point.addScaledVector(side,offset);
  }
  const segments=modest?96:150;
  for(const offset of [-.40,.40]){
    const railPath=new CatmullRomCurve3(Array.from({length:segments},(_,i)=>trackPoint(i/segments,offset)),true,'catmullrom',.42);
    mesh(ride,rail,[0,0,0],[1,1,1],new TubeGeometry(railPath,segments,.065,6,true));
  }
  mesh(ride,steel,[0,0,0],[1,1,1],new TubeGeometry(path,segments,.095,6,true));
  const ties=modest?60:92,tieMesh=new InstancedMesh(box,white,ties),dummy=new Object3D();
  for(let i=0;i<ties;i++){
    const t=i/ties,point=trackPoint(t);path.getTangentAt(t,tangent);
    dummy.position.copy(point);dummy.scale.set(.97,.075,.14);dummy.quaternion.setFromUnitVectors(new Vector3(0,0,1),tangent);dummy.updateMatrix();tieMesh.setMatrixAt(i,dummy.matrix);
    if(i%(modest?4:4)===0){
      const height=Math.max(.2,point.y-.25);beam(ride,steel,[point.x,.06,point.z],[point.x,height,point.z],.18);
      if(height>3.1)for(const sign of [-1,1])beam(ride,steel,[point.x+side.x*sign*.72,.06,point.z+side.z*sign*.72],[point.x,height,point.z],.10);
    }
  }
  tieMesh.computeBoundingSphere();ride.add(tieMesh);
  // Low boarding station and canopy, connected to the park's walking paths.
  mesh(ride,ivory,[-14.9,.17,7.2],[5.8,.34,3.15],round);
  mesh(ride,bronze,[-14.9,2.67,7.2],[5.9,.20,3.2],round);
  for(const x of [-17.5,-12.3])for(const z of [5.8,8.6])beam(ride,white,[x,.30,z],[x,2.61,z],.17);
  const carriages=[];
  for(let i=0;i<(modest?3:4);i++){
    const car=new Group();car.name=`Coaster train car ${i+1}`;ride.add(car);
    mesh(car,train,[0,.23,0],[.83,.34,1.09],round);
    mesh(car,ivory,[0,.43,-.23],[.69,.24,.23],round);
    mesh(car,dark,[0,.39,.09],[.63,.16,.36],round);
    mesh(car,bronze,[0,.55,.29],[.61,.07,.07],round);
    for(const sign of [-1,1])for(const z of [-.30,.30]){
      const wheel=mesh(car,dark,[sign*.39,.09,z],[.25,.13,.25],cylinder);wheel.rotation.z=Math.PI/2;
    }
    if(i===0)mesh(car,trackLights,[0,.30,.55],[.54,.10,.055],round);
    carriages.push(car);
  }
  // Batch the repeated static structure (spokes and coaster supports) into a few draws.
  for(const group of [wheelPark,rotor,ride]){
    const batches=new Map();
    for(const object of group.children){
      if(!object.isMesh||object.isInstancedMesh)continue;
      const key=`${object.geometry.id}:${object.material.id}`;
      if(!batches.has(key))batches.set(key,[]);batches.get(key).push(object);
    }
    for(const items of batches.values()){
      if(items.length<2)continue;
      const instances=new InstancedMesh(items[0].geometry,items[0].material,items.length);
      for(const [i,object] of items.entries()){object.updateMatrix();instances.setMatrixAt(i,object.matrix);group.remove(object);}
      instances.computeBoundingSphere();instances.receiveShadow=true;group.add(instances);
    }
  }
  return {
    update(state,elapsed){
      lights.emissiveIntensity=.16+state.practical*1.45;
      trackLights.emissiveIntensity=.20+state.practical*1.22;
      rotor.rotation.z=elapsed*.105;
      for(const gondola of gondolas)gondola.rotation.z=-rotor.rotation.z;
      for(const [i,car] of carriages.entries()){
        const t=MathUtils.euclideanModulo(.18+elapsed*.026-i*.0125,1);
        car.position.copy(path.getPointAt(t));car.position.y+=.10;
        path.getTangentAt(t,tangent);car.lookAt(car.position.clone().add(tangent));
      }
    },
  };
}
