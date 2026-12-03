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
  assert.equal(actors.length,20);
  life.update({practical:1.35},0); const before=actors.map(child=>child.position.clone());
  life.update({practical:2.30},2); assert.ok(actors.every((child,i)=>child.position.distanceTo(before[i])>.01));
  life.update({practical:.10},0); assert.ok(actors.every((child,i)=>child.position.equals(before[i])));
  for(const actor of actors) assert.ok(actor.position.toArray().every(Number.isFinite));
  const low=new Scene();createWaterfrontLife(low,true);
  assert.ok(low.children[0].children.filter(child=>/Animated|yacht/.test(child.name)).length<actors.length);
});
