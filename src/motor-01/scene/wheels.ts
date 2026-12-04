import * as T from 'three';
import { wheels, type Wheel } from '../configuration';

import { wheelProfiles } from '../wheel-profiles';

export function makeRim(name: Wheel) {
  const group = new T.Group();
  group.name = `Rim_${name}`;
  const tone = new T.MeshPhysicalMaterial({ color:wheels[name].tone,metalness:.87,roughness:.25,clearcoat:.7,clearcoatRoughness:.29 });
  const barrel = new T.Mesh(new T.LatheGeometry([
    new T.Vector2(.222,.067),new T.Vector2(.235,.08),new T.Vector2(.242,.133),new T.Vector2(.241,.155),
    new T.Vector2(.231,.16),new T.Vector2(.221,.145),new T.Vector2(.216,.108),
  ],72),tone);
  barrel.rotation.z=-Math.PI/2;
  group.add(barrel);
  for(const points of wheelProfiles(name)) {
    const shape = new T.Shape();
    shape.moveTo(...points[0]);
    for (const [x,y] of points.slice(1)) shape.lineTo(x,y);
    shape.closePath();
    const mesh = new T.Mesh(new T.ExtrudeGeometry(shape,{
      depth:.024, bevelEnabled:true, bevelThickness:.004, bevelSize:.004, bevelSegments:2, curveSegments:5,
    }),tone);
    mesh.rotation.y=Math.PI/2;
    mesh.position.x=.101;
    group.add(mesh);
  }
  return group;
}
