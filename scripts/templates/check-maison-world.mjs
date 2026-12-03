import assert from 'node:assert/strict';
import test from 'node:test';
import { Box3, Scene, Vector3 } from 'three';
import { createResidenceModel } from '../../shopify/src/maison-08/residence-models.js';
import { createWaterfrontLife } from '../../shopify/src/maison-08/tower-life.js';

test('each residence is a spatial apartment with its catalog hotspot anchors', () => {
  const expected = {
    'loft-living':['dome-lamp'], 'loft-dining':['arc-dining-table','halo-pendant'],
    'penthouse-salon':['cloud-sofa'], 'penthouse-loggia':['olive-lounge-chair'],
  };
  for (const [id,handles] of Object.entries(expected)) {
    const {root,anchors,allAnchors}=createResidenceModel(id);
    assert.deepEqual(Object.keys(anchors),handles);
    assert.equal(Object.keys(allAnchors).length,2);
    const bounds=new Box3().setFromObject(root), size=bounds.getSize(new Vector3());
    assert.ok(size.x>13&&size.z>7&&size.y>3,`${id} has livable dimensions`);
    for(const point of Object.values(anchors)) assert.ok(bounds.containsPoint(point),`${id} hotspot is inside the model`);
    let meshes=0;root.traverse(node=>{if(node.isMesh) meshes++;});
    assert.ok(meshes>80,`${id} is furnished`);
  }
  assert.throws(()=>createResidenceModel('unknown'),/Unknown MAISON residence/);
});

test('waterfront actors animate deterministically and reduced motion uses a fixed pose', () => {
  const scene=new Scene();const life=createWaterfrontLife(scene,false);
  const actors=scene.children[0].children.filter(child=>/Animated|yacht/.test(child.name));
  assert.equal(actors.length,25);
  life.update({practical:1.35},0); const before=actors.map(child=>child.position.clone());
  life.update({practical:2.30},2); assert.ok(actors.every((child,i)=>child.position.distanceTo(before[i])>.01));
  life.update({practical:.10},0); assert.ok(actors.every((child,i)=>child.position.equals(before[i])));
  for(const actor of actors) assert.ok(actor.position.toArray().every(Number.isFinite));
  const low=new Scene();createWaterfrontLife(low,true);
  assert.ok(low.children[0].children.filter(child=>/Animated|yacht/.test(child.name)).length<actors.length);
});

test('the waterfront district spans both directions and its park rides animate', () => {
  const scene=new Scene();const life=createWaterfrontLife(scene,false);
  life.update({practical:1.4},0);
  const bounds=new Box3().setFromObject(scene);
  assert.ok(bounds.min.x < -116 && bounds.max.x > 116,'extended highway and mainland');
  const connectors=scene.children[0].children.filter(child=>child.name==='Animated mainland connector traffic');
  assert.equal(connectors.length,2);
  const rotor=scene.getObjectByName('Observation wheel rotor');
  const gondola=scene.getObjectByName('Upright observation cabin');
  const car=scene.getObjectByName('Coaster train car 1');
  assert.ok(rotor&&gondola&&car);
  const initial=car.position.clone();
  life.update({practical:2.3},7);
  assert.ok(rotor.rotation.z>.5);
  assert.ok(Math.abs(rotor.rotation.z+gondola.rotation.z)<1e-7,'gondolas stay upright');
  assert.ok(car.position.distanceTo(initial)>1,'train moves on the closed track');
  life.update({practical:1.4},0);
  assert.equal(rotor.rotation.z,0);
  assert.ok(car.position.equals(initial),'reduced motion freezes the rides');
});

test('the yacht club extends the promenade into the sea with animated moored yachts', () => {
  const scene=new Scene();const life=createWaterfrontLife(scene,false);
  life.update({practical:1.35},0);
  const marina=scene.getObjectByName('MAISON Yacht Club');
  assert.ok(marina,'clubhouse and floating pontoons');
  const vessels=marina.children.filter(child=>child.name==='Moored yacht');
  assert.equal(vessels.length,8);
  const bounds=new Box3().setFromObject(marina);
  assert.ok(bounds.min.z<27.5&&bounds.max.z>60,'connected gangway and marina berths');
  const first=vessels[0];const initial=first.position.clone();
  life.update({practical:2.3},3);
  assert.notEqual(first.position.y,initial.y);
  assert.equal(first.position.x,initial.x);assert.equal(first.position.z,initial.z);
  life.update({practical:1.35},0);assert.ok(first.position.equals(initial));
  const mobile=new Scene();createWaterfrontLife(mobile,true);
  assert.equal(mobile.getObjectByName('MAISON Yacht Club').children.filter(child=>child.name==='Moored yacht').length,6);
});
