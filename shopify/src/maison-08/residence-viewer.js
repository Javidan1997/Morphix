import {
  ACESFilmicToneMapping, DirectionalLight, HemisphereLight, MathUtils, OrthographicCamera,
  PCFShadowMap, PMREMGenerator, PointLight, Scene, Spherical, Vector3, WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createResidenceModel } from './residence-models.js';

export function createResidenceViewer(host, room, { onMarkers, onFailure, reduced }) {
  const compact = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const renderer = new WebGLRenderer({ antialias:true, alpha:true, powerPreference:'high-performance' });
  renderer.setClearColor(0,0);
  renderer.toneMapping = ACESFilmicToneMapping;
  const {root,anchors,family} = createResidenceModel(room);
  const loft = family === 'loft', loggia = room.endsWith('loggia');
  renderer.toneMappingExposure = loft ? 1.18 : 1.21;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true;
  const scene = new Scene();
  const studio = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  let environment;
  try {
    environment = pmrem.fromScene(studio,.04,.1,60,{size:compact?32:64});
  } catch(error) {
    renderer.dispose(); renderer.forceContextLoss(); throw error;
  } finally { studio.dispose(); pmrem.dispose(); }
  scene.environment=environment.texture; scene.environmentIntensity=loft?.35:.62;
  const fill = new HemisphereLight(loft?0xb8c6db:0xf1e9de,loft?0x563b31:0xb39b7b,loft?1.10:1.45);
  const sun = new DirectionalLight(loft?0xffce9a:loggia?0xffbf80:0xfff0d4,loft?2.05:loggia?3.02:3.45);
  sun.position.set(-5,9,9); sun.castShadow=true;
  sun.shadow.mapSize.setScalar(compact?768:1536);
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:8,bottom:-8,near:.25,far:32});
  sun.shadow.camera.updateProjectionMatrix(); sun.shadow.normalBias=.023; sun.shadow.bias=-.0002;
  const edge = new DirectionalLight(loft?0x8da8c7:0xd6e9f5,loft?.65:.82);
  edge.position.set(7,5,-5);
  scene.add(root,fill,sun,edge);
  if(loft){
    for(const [x,y,z,intensity] of [[-4.92,2.2,-2.93,7],[-1.6,2.55,.0,9],[3.4,2.45,.43,12]]){
      const light=new PointLight(0xffb16b,intensity,5,2); light.position.set(x,y,z); scene.add(light);
    }
  }
  const camera=new OrthographicCamera(-12,12,6,-6,.1,90);
  const home = new Spherical(23,.93,room.endsWith('dining')||loggia?.42:-.38);
  const orbit=home.clone(), goal=home.clone();
  const target = new Vector3(0,.62,0);
  const project=new Vector3();
  let width=0,height=0,frame=0,last=0,zoom=1,goalZoom=1,destroyed=false;
  const canvas=renderer.domElement; canvas.setAttribute('aria-hidden','true'); host.append(canvas);

  function render(now){
    frame=0;
    if(destroyed||!width||!height||document.hidden)return;
    const dt=last?Math.min(.1,(now-last)/1000):.016;last=now;
    const snap=reduced();
    orbit.theta=snap?goal.theta:MathUtils.damp(orbit.theta,goal.theta,13,dt);
    orbit.phi=snap?goal.phi:MathUtils.damp(orbit.phi,goal.phi,13,dt);
    zoom=snap?goalZoom:MathUtils.damp(zoom,goalZoom,13,dt);
    camera.position.setFromSpherical(orbit).add(target); camera.lookAt(target);
    camera.zoom=zoom; camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    onMarkers(Object.fromEntries(Object.entries(anchors).map(([key,point])=>{
      project.copy(point).project(camera);
      return [key,{x:(project.x+1)*50,y:(1-project.y)*50,visible:Math.abs(project.x)<.90&&Math.abs(project.y)<.88&&Math.abs(project.z)<1}];
    })));
    if(Math.abs(orbit.theta-goal.theta)>.0004||Math.abs(orbit.phi-goal.phi)>.0004||Math.abs(zoom-goalZoom)>.001)schedule();
  }
  function schedule(){if(!frame&&!destroyed&&!document.hidden)frame=requestAnimationFrame(render);}
  function resize(){
    if(!host.clientWidth||!host.clientHeight||destroyed)return;
    width=host.clientWidth;height=host.clientHeight;
    const aspect=width/height,pixelBudget=compact?1_150_000:2_600_000;
    renderer.setPixelRatio(Math.min(devicePixelRatio,compact?1.55:2,Math.sqrt(pixelBudget/(width*height))));
    renderer.setSize(width,height,false);
    const half=Math.max(8.85,aspect*4.75);
    const shift=aspect>1.2?Math.min(1.25,half*.095):0;
    camera.left=-half-shift;camera.right=half-shift;
    camera.top=half/aspect;camera.bottom=-camera.top;camera.updateProjectionMatrix();
    last=0;schedule();
  }
  const observer=new ResizeObserver(resize);observer.observe(host);
  const lost=event=>{event.preventDefault();onFailure();};
  canvas.addEventListener('webglcontextlost',lost);document.addEventListener('visibilitychange',schedule);
  resize();
  return {
    rotate(dx,dy){goal.theta-=dx*.006;goal.phi=MathUtils.clamp(goal.phi-dy*.0045,.51,1.35);schedule();},
    zoom(delta){goalZoom=MathUtils.clamp(goalZoom*Math.exp(-delta*.00115),.73,1.7);schedule();},
    reset(){goal.copy(home);goalZoom=1;schedule();},
    redraw:resize,
    destroy(){
      if(destroyed)return;destroyed=true;cancelAnimationFrame(frame);observer.disconnect();
      document.removeEventListener('visibilitychange',schedule);canvas.removeEventListener('webglcontextlost',lost);
      const geometries=new Set(),materials=new Set(),textures=new Set();
      root.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)materials.add(object.material);});
      for(const surface of materials){for(const value of Object.values(surface))if(value?.isTexture)textures.add(value);surface.dispose();}
      for(const geometry of geometries)geometry.dispose();for(const texture of textures)texture.dispose();
      sun.shadow.map?.dispose();environment.dispose();canvas.remove();renderer.dispose();renderer.forceContextLoss();
    },
  };
}
