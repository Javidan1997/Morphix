import * as T from 'three';
import { wheels, type Wheel } from '../configuration';

type Point = [number,number];
const polar = (angle: number, radius: number): Point => [Math.cos(angle)*radius,Math.sin(angle)*radius];

function profiles(name: Wheel) {
  const spec = wheels[name];
  const output: Point[][] = [];
  for (let i=0; i<spec.count; i++) {
    const direction = Math.PI*2*i/spec.count;
    const origins = spec.spread ? [-1,1] : [1];
    for (const side of origins) {
      const end=direction+spec.sweep+side*spec.spread/2;
      const start=direction-side*spec.width*.14;
      output.push([
        polar(start-spec.width*.54,.040), polar(end-spec.width*.30,.155),
        polar(end-spec.width*.40,.218), polar(end+spec.width*.57,.231),
        polar(end+spec.width*.60,.199), polar(start+spec.width*.73,.087), polar(start+spec.width*.72,.040),
      ]);
    }
  }
  return output;
}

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
  for(const points of profiles(name)) {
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

export function wheelArtwork(name:Wheel) {
  const canvas=document.createElement('canvas');
  canvas.width=180;canvas.height=180;
  const ctx=canvas.getContext('2d')!;
  ctx.translate(90,90);
  function ring(radius:number,inner:string,outer:string,stroke?:string) {
    const surface=ctx.createRadialGradient(-23,-40,5,0,0,radius);
    surface.addColorStop(0,inner);surface.addColorStop(1,outer);
    ctx.fillStyle=surface;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
    if(stroke){ctx.lineWidth=1.2;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  ring(84,'#414448','#14161a','#55585b');
  ring(76,'#9d9fa0','#2a2c2e','#8c9395');
  ring(70,'#4e5154','#0d1114','#a2a6a6');
  ring(58,'#9b9b97','#33383c','#6d7276');
  for(let i=0;i<30;i++) {
    const a=i*Math.PI/15;
    ctx.fillStyle='#191d20';ctx.beginPath();ctx.arc(50*Math.cos(a),50*Math.sin(a),1.65,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle='#a85d32';ctx.fillRect(43,-18,14,36);
  for(const list of profiles(name)) {
    const shade=ctx.createLinearGradient(-38,-50,35,55);
    shade.addColorStop(0,'#ebeaeb');shade.addColorStop(.38,wheels[name].tone);shade.addColorStop(1,'#282f36');
    ctx.fillStyle=shade;ctx.beginPath();
    list.forEach(([x,y],i)=>i?ctx.lineTo(x*295,y*295):ctx.moveTo(x*295,y*295));
    ctx.closePath();ctx.fill();
  }
  ring(16,'#55595a','#21252b','#8c9293');
  for(let i=0;i<5;i++) {
    const a=i*Math.PI*.4;
    ctx.fillStyle='#b5b6b4';ctx.beginPath();ctx.arc(10*Math.sin(a),10*Math.cos(a),2.1,0,Math.PI*2);ctx.fill();
  }
  return canvas.toDataURL();
}
