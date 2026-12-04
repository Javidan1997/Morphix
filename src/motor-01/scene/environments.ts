import * as T from 'three';
import { baseStage, box, cyl, grain, line, olive, seeded, type SetPiece } from './architecture';
import type { Environment } from '../configuration';

function night(reflections:boolean, modest:boolean) {
  const set=baseStage('night',reflections,modest);
  const {group}=set;
  const surface=grain('concrete',3);
  const walls=new T.MeshStandardMaterial({color:'#303741',map:surface,bumpMap:surface,bumpScale:.012,roughness:.71});
  const black=new T.MeshStandardMaterial({color:'#10151c',metalness:.28,roughness:.51});
  const copper=new T.MeshBasicMaterial({color:new T.Color('#dfb38f').multiplyScalar(1.42)});
  const white=new T.MeshBasicMaterial({color:new T.Color('#e3efff').multiplyScalar(1.75)});
  box(group,walls,0,2.45,-6.5,19.2,5.42,.41);
  box(group,walls,-9.45,2.45,0,.43,5.42,13.4);
  box(group,walls,9.45,2.45,0,.43,5.42,13.4);
  box(group,walls,0,5.17,0,19,.84,13.4);
  for(let i=-5;i<=5;i++) {
    box(group,black,i*1.58,2.57,-6.254,.019,5.2,.04);
    if(i%3===0) {
      box(group,black,i*1.58+.09,2.2,-6.20,.24,4.1,.22);
      box(group,copper,i*1.58+.04,2.2,-6.077,.014,3.92,.014);
    }
  }
  box(group,copper,0,.04,-6.245,19,.024,.06);
  box(group,copper,-9.20,.04,-.12,.04,.027,13.0);
  box(group,copper,9.20,.04,-.12,.04,.027,13.0);
  for(const x of [-3.6,0,3.6]) {
    box(group,black,x,4.27,0,.76,.14,5.7);
    box(group,white,x,4.191,0,.27,.025,5.52);
  }
  const rim = new T.Mesh(new T.TorusGeometry(3.02,.024,8,96),copper);
  rim.rotation.x=-Math.PI/2;rim.position.y=4.32;group.add(rim);
  return set;
}

function sea() {
  const material=new T.ShaderMaterial({
    uniforms:{ seconds:{value:0} },
    vertexShader:`varying vec3 vWorld; void main(){vec4 p=modelMatrix*vec4(position,1.);vWorld=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader:`
      uniform float seconds;varying vec3 vWorld;
      void main() {
        vec2 p=vWorld.xz;
        vec3 eye=normalize(cameraPosition-vWorld);
        float lines=sin(p.x*1.71+p.y*.12+seconds*.82)+sin(p.x*.41-p.y*.62+seconds*1.22)+sin(p.x*2.12+p.y*.37-seconds*.39);
        float ripples=sin(p.x*8.1 + p.y*5.87 + lines*.55+seconds*1.98);
        float ripple=clamp(lines*.142+.5,0.,1.);
        float reflection=pow(max(0.,1.-abs((p.x+26.+p.y*.19)*.036)),6.);
        float glint=pow(max(0.,ripples*.5+.5),11.)*ripple*reflection;
        float horizon=pow(1.-abs(eye.y),2.3);
        vec3 water=mix(vec3(.043,.112,.147),vec3(.245,.237,.266),horizon);
        water=mix(water,vec3(.68,.36,.175), reflection*horizon*.44);
        water+=vec3(1.,.58,.27)*glint*.58;
        water+=ripple*.025;
        gl_FragColor=vec4(water,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const surface=new T.Mesh(new T.PlaneGeometry(300,300),material);
  surface.rotation.x=-Math.PI/2;surface.position.set(0,-3.35,-111);
  return {surface,material};
}

function yacht(group:T.Group,x:number,z:number,s:number) {
  const vessel=new T.Group();vessel.position.set(x,-3.24,z);vessel.scale.setScalar(s);vessel.rotation.y=.9;group.add(vessel);
  const coat=new T.MeshStandardMaterial({color:'#fbede0',roughness:.36});
  const window=new T.MeshStandardMaterial({color:'#172d3d',roughness:.33,metalness:.34});
  const hull=new T.Shape();
  hull.moveTo(-.42,-1.36);hull.quadraticCurveTo(-.60,.40,0,1.78);hull.quadraticCurveTo(.6,.40,.42,-1.36);hull.closePath();
  const boat=new T.Mesh(new T.ExtrudeGeometry(hull,{depth:.24,bevelEnabled:true,bevelSize:.13,bevelThickness:.07,bevelSegments:2}),coat);
  boat.rotation.x=Math.PI/2;boat.position.y=.22;vessel.add(boat);
  box(vessel,coat,0,.32,.07,.70,.25,.99);
  box(vessel,window,0,.33,.59,.52,.17,.032);
  box(vessel,coat,0,.51,.025,.68,.063,.88);
  cyl(vessel,coat,0,.661,.04,.021,.29);
  return vessel;
}

function riviera(reflections:boolean,modest:boolean) {
  const set=baseStage('riviera',reflections,modest);
  const {group}=set;
  const stone=grain('stone',4), wood=grain('timber',2);
  const limestone=new T.MeshStandardMaterial({color:'#ba9e7f',roughness:.69,map:stone,bumpMap:stone,bumpScale:.06});
  const tint=new T.MeshStandardMaterial({color:'#776447',roughness:.68,map:stone});
  const timber=new T.MeshStandardMaterial({color:'#624634',roughness:.53,map:wood,bumpMap:wood,bumpScale:.031});
  const trim=new T.MeshStandardMaterial({color:'#303238',roughness:.42,metalness:.53});
  const glass=new T.MeshPhysicalMaterial({color:'#a2b2bc',roughness:.09,metalness:.25,transparent:true,opacity:.22,depthWrite:false});
  const beam=new T.MeshBasicMaterial({color:new T.Color('#ffbf78').multiplyScalar(1.9)});
  box(group,limestone,0,-.45,-15.2,29,.42,9.4);
  box(group,limestone,0,-.83,-19.8,29,1.04,.54);
  for(let i=0;i<3;i++)box(group,tint,0,-.36-i*.15,-18.98-i*.38,10.8,.21,.68);
  box(group,limestone,.2,.095,-7.18,22.3,.52,.51);
  box(group,limestone,.2,.379,-7.18,22.3,.095,.65);
  for(let i=-6;i<=6;i++){
    const x=i*1.65;
    box(group,trim,x,.72,-7.18,.055,.76,.055);
    box(group,glass,x+.80,.706,-7.19,1.59,.55,.029);
  }
  box(group,trim,.21,1.02,-7.18,22.1,.052,.086);
  for(let i=-5;i<=5;i++)box(group,beam,i*1.74,-.069,-6.9,.32,.031,.16);
  if(!modest){
    for(const x of [-4.8,4.8]){
      const light=new T.PointLight('#ffa74f',2.5,3.5,2);
      light.position.set(x,.15,-6.88);group.add(light);
    }
  }
  box(group,limestone,-7.8,2.48,-2.93,3.17,4.74,7.38);
  box(group,limestone,-6.46,4.5,-2.94,7.16,.475,7.62);
  box(group,timber,-6.46,4.23,-2.94,6.88,.108,7.45);
  box(group,limestone,-5.72,.083,-2.99,6.22,.38,7.24);
  for(const z of [-6.2,-4.8,-3.36,-1.92,-.48,.96]){
    box(group,trim,-4.55,2.15,z,.064,4.1,.064);
    box(group,glass,-4.55,2.15,z+.685,.027,4.08,1.34);
  }
  for(const x of [-6.4,-3.0]){
    box(group,limestone,x,2.17,-6.46,.33,4.42,.48);
    box(group,beam,x,4.165,-5.58,.062,.016,1.61);
  }
  for(const [x,z,height,seed] of [[-8,-8,4.55,11],[-5.5,-8.52,3.63,15],[2.5,-8.26,3.54,19],[7.48,-8.48,4.91,21],[9.21,-8.57,3.71,23]] as const) {
    cyl(group,tint,x,-.19,z,.4,.86);
    olive(group,x,.24,z,height,seed,true);
  }
  cyl(group,tint,-5.18,.31,.24,.63,1.0);
  olive(group,-5.18,.81,.24,2.98,7944);
  const ocean=sea();group.add(ocean.surface);
  const cliffs=new T.MeshStandardMaterial({color:'#796359',map:stone,roughness:.97,flatShading:true});
  const random=seeded(812);
  for(let i=0;i<17;i++){
    const rock=new T.Mesh(new T.IcosahedronGeometry(1,1),cliffs);
    rock.position.set(-49+i*3.3,-1.08+i*.22,-37-i*3.6);
    rock.scale.set(8+random()*8,3+random()*9,9+random()*11);
    rock.rotation.set(random(),random(),random());group.add(rock);
  }
  const boats=[yacht(group,14,-48,1.2),yacht(group,26,-75,1.8),yacht(group,-8,-41,.88)];
  set.tick=(seconds)=>{
    ocean.material.uniforms.seconds.value=seconds;
    boats.forEach((boat,i)=>{boat.position.y=-3.22+Math.sin(seconds*.95+i)*.036;boat.rotation.z=Math.sin(seconds*.58+i)*.026;});
  };
  return set;
}

export function makeAlternative(id:Exclude<Environment,'signature'>,reflections:boolean,modest:boolean):SetPiece {
  return id==='night'?night(reflections,modest):riviera(reflections,modest);
}
