import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { campusPins, equipment, zones, type ZoneId } from '../catalog';
import type { Snapshot } from '../telemetry';
import { createCampus } from './campus';
import { Fleet } from './fleet';
import { disposeTree, makePalette, signalColor, type World } from './kit';

export type CameraPreset = 'isometric' | 'plan' | 'street';
export type View = ZoneId | 'campus';
type Options = {
  onPick(id: string): void;
  onProject(positions: Map<string, {x:number;y:number;visible:boolean}>): void;
  onLoading(loading: boolean): void;
  onError(): void;
  onReady(): void;
};

export function mountViewer(host: HTMLElement, options:Options) {
  const renderer = new T.WebGLRenderer({ antialias:true,powerPreference:'high-performance' });
  const canvas = renderer.domElement;
  const context=renderer.getContext();
  const rendererInfo=context.getExtension('WEBGL_debug_renderer_info');
  const software=Boolean(rendererInfo && /swiftshader|llvmpipe|software/i.test(context.getParameter(rendererInfo.UNMASKED_RENDERER_WEBGL)));
  const scene = new T.Scene();
  scene.background=new T.Color('#263944');
  scene.fog=new T.Fog('#263944',173,374);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.12;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;
  const lowPower=software || matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 6)<5;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sky=new T.HemisphereLight('#b8d6ff','#62645b',1.34);
  const sun=new T.DirectionalLight('#ffe1b5',3.1);
  sun.castShadow=true;
  const shadowSize=software?768:lowPower?1024:2048;
  sun.shadow.mapSize.set(shadowSize,shadowSize);
  sun.shadow.camera.near=.5;
  sun.shadow.camera.far=340;
  sun.shadow.bias=-.00038;
  sun.shadow.normalBias=.21;
  sun.shadow.intensity=.81;
  scene.add(sky,sun,sun.target);
  const fill=new T.DirectionalLight('#829bdb',.68);
  fill.position.set(25,36,-70);
  scene.add(fill);
  let environment:T.WebGLRenderTarget|undefined;
  if(!software) {
    const room=new RoomEnvironment();
    const pmrem=new T.PMREMGenerator(renderer);
    environment=pmrem.fromScene(room,.045,.1,80,{size:32});
    scene.environment=environment.texture;
    scene.environmentIntensity=.33;
    pmrem.dispose();
    room.dispose();
  }

  const camera=new T.PerspectiveCamera(38,1,.25,560);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;
  controls.dampingFactor=.106;
  controls.rotateSpeed=.67;
  controls.zoomSpeed=.81;
  controls.panSpeed=.74;
  controls.maxPolarAngle=Math.PI*.485;
  controls.minPolarAngle=.035;
  controls.minDistance=39;
  controls.maxDistance=295;
  controls.zoomToCursor=true;
  controls.keyPanSpeed=10;
  canvas.setAttribute('aria-hidden','true');
  host.append(canvas);

  let destroyed=false;
  let inView=true;
  let frame=0;
  let lastDraw=0;
  let view:View='campus';
  let requested:View='campus';
  let selection:string|undefined;
  let snapshot:Snapshot|undefined;
  let serial=0;
  let campus:World;
  let active:World;
  let loadingError=false;
  let flight: {time:number; duration:number; startEye:T.Vector3; startTarget:T.Vector3; eye:T.Vector3; target:T.Vector3; midpoint?:()=>void} | undefined;
  const palette=makePalette();
  const fleet=new Fleet(schedule);
  const interiors=new Map<ZoneId,World>();
  const ray=new T.Raycaster();
  const mouse=new T.Vector2();
  const temp=new T.Vector3();
  const highlight=new T.Box3Helper(new T.Box3(),new T.Color('#4de5cf'));
  highlight.visible=false;
  scene.add(highlight);

  function cameraPose(next:View,preset:CameraPreset, entering=false) {
    const target = next==='campus' ? new T.Vector3(-1,2,2) : new T.Vector3(...zones[next].center).add(new T.Vector3(0,1.4,0));
    const compact=host.clientWidth<650;
    const factor=compact ? (host.clientWidth/Math.max(1,host.clientHeight)<1 ? 1.65 : 1.18) : 1;
    const exterior=next==='campus';
    const small=next==='utilities'?.8:1;
    const offset = exterior
      ? preset==='plan' ? new T.Vector3(0,203,20)
        : preset==='street' ? new T.Vector3(107,45,157) : new T.Vector3(72,75,113)
      : preset==='plan' ? new T.Vector3(0,51,5)
        : preset==='street' ? new T.Vector3(24,12,34)
        : new T.Vector3(23,25,31);
    if (!exterior) offset.multiplyScalar(small);
    if (entering && next!=='campus') offset.multiplyScalar(.96);
    offset.multiplyScalar(factor);
    return { eye:target.clone().add(offset),target };
  }

  function lightFor(next: View) {
    const center=next==='campus' ? new T.Vector3(0,2,0) : new T.Vector3(...zones[next].center);
    const bounds=next==='campus'?92:27;
    sun.position.copy(center).add(new T.Vector3(-71,80,49));
    sun.target.position.copy(center);
    sun.shadow.camera.left=-bounds;
    sun.shadow.camera.right=bounds;
    sun.shadow.camera.top=bounds;
    sun.shadow.camera.bottom=-bounds;
    sun.shadow.camera.updateProjectionMatrix();
    scene.background=new T.Color(next==='campus'?'#263944':'#1c2834');
    sky.intensity=(next==='campus'?1.34:1.43)+(software?.24:0);
    renderer.shadowMap.needsUpdate=true;
  }

  function pointHighlight() {
    const object = selection && active.hits.find(entry=>entry.id===selection);
    highlight.visible=Boolean(object);
    if (!object) return;
    temp.copy(object.size).multiplyScalar(.54);
    highlight.box.min.copy(object.position).sub(temp);
    highlight.box.max.copy(object.position).add(temp);
    (highlight.material as T.LineBasicMaterial).color.set(signalColor(snapshot?.readings[object.id]));
  }

  function applyTelemetry() {
    for(const [id,material] of active.lights || []) {
      const color=signalColor(snapshot?.readings[id]);
      material.color.set(color);
      material.emissive.set(color);
    }
    pointHighlight();
  }

  function fly(pose:ReturnType<typeof cameraPose>,midpoint?:()=>void) {
    if(reduced.matches){
      midpoint?.();
      camera.position.copy(pose.eye);
      controls.target.copy(pose.target);
      controls.update();
      schedule();
      return;
    }
    controls.enabled=false;
    flight={time:performance.now(),duration:midpoint?960:610,startEye:camera.position.clone(),startTarget:controls.target.clone(),...pose,midpoint};
    schedule();
  }

  function activate(next:View, world:World) {
    if (world!==active) {
      scene.remove(active.group);
      active=world;
      scene.add(world.group);
    }
    view=next;
    controls.minDistance=next==='campus'?43:9;
    controls.maxDistance=next==='campus'?375:119;
    lightFor(next);
    applyTelemetry();
  }

  async function setView(next:View,id?:string) {
    selection=id;
    applyTelemetry();
    if (next===requested && (next===view || optionsLoading)) { schedule(); return; }
    const interrupted=Boolean(flight);
    if (interrupted && next!==requested) {
      flight=undefined;
      controls.enabled=true;
    }
    const token=++serial;
    requested=next;
    const cached=next==='campus'?campus:interiors.get(next);
    if(!cached){
      optionsLoading=true;
      options.onLoading(true);
    }
    let world=cached;
    try {
      if(!world && next!=='campus') {
        const {createInterior}=await import('./interiors');
        if (destroyed || token!==serial) return;
        world=createInterior(next,palette,fleet);
        interiors.set(next,world);
      }
      if (!world || destroyed || token!==serial) return;
      optionsLoading=false;
      options.onLoading(false);
      if (view===next) {
        if(interrupted) fly(cameraPose(next,'isometric'));
        else schedule();
        return;
      }
      const ready=world;
      fly(cameraPose(next,'isometric',true),()=>activate(next,ready));
    } catch {
      if (token!==serial || destroyed) return;
      requested=view;
      optionsLoading=false;
      options.onLoading(false);
      options.onError();
    }
  }
  let optionsLoading=false;

  const projected=new Map<string,{x:number;y:number;visible:boolean}>();
  function project() {
    projected.clear();
    if(!flight){
      const points = view==='campus' ? campusPins.map(pin=>[pin.id,pin.position] as const)
        : equipment.filter(asset=>asset.zone===view).map(asset=>{
          const [x,y,z]=asset.position;
          const [cx,,cz]=zones[asset.zone].center;
          return [asset.id,[x+cx,y+.63,z+cz]] as const;
        });
      for(const [id,coords] of points) {
        temp.set(...coords).project(camera);
        projected.set(id,{x:(temp.x+1)*50,y:(1-temp.y)*50,visible:Math.abs(temp.x)<.91 && Math.abs(temp.y)<.88 && temp.z<1});
      }
    }
    options.onProject(projected);
  }

  function draw(now:number) {
    frame=0;
    if(destroyed || !inView || document.hidden || loadingError) return;
    const minFrame=software?56:lowPower?40:29;
    if(!reduced.matches && now-lastDraw<minFrame){schedule();return;}
    const dt=reduced.matches ? 0:Math.min(.12,(now-lastDraw)/1000);
    lastDraw=now;
    if(flight) {
      const t=Math.min(1,(now-flight.time)/flight.duration);
      const ease=t*t*(3-2*t);
      if(t>.53 && flight.midpoint) {
        flight.midpoint();
        flight.midpoint=undefined;
      }
      camera.position.lerpVectors(flight.startEye,flight.eye,ease);
      controls.target.lerpVectors(flight.startTarget,flight.target,ease);
      camera.lookAt(controls.target);
      if(t>=1){flight=undefined;controls.enabled=true;controls.update();}
    } else controls.update();
    for (const actor of active.motion) actor.run(dt,actor.asset?snapshot?.readings[actor.asset]:undefined);
    renderer.render(scene,camera);
    project();
    if(!reduced.matches || flight) schedule();
  }
  function schedule() {
    if(!frame && !destroyed && inView && !document.hidden && !loadingError) frame=requestAnimationFrame(draw);
  }
  function resize(){
    const {clientWidth:w,clientHeight:h}=host;
    if(!w || !h) return;
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    const budget=software?440_000:lowPower?700_000:1_480_000;
    renderer.setPixelRatio(Math.min(devicePixelRatio,lowPower?1.5:1.85,Math.sqrt(budget/(w*h))));
    renderer.setSize(w,h,false);
    schedule();
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(host);
  const intersection=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule();});
  intersection.observe(host);
  controls.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',schedule);
  let down:{x:number;y:number;id:number}|undefined;
  function pointerDown(event:PointerEvent) {
    down=event.isPrimary && event.button===0 ? {x:event.clientX,y:event.clientY,id:event.pointerId} : undefined;
  }
  function pointerUp(event:PointerEvent){
    if(!down || down.id!==event.pointerId || Math.hypot(event.clientX-down.x,event.clientY-down.y)>6 || flight) return;
    const rect=canvas.getBoundingClientRect();
    mouse.set((event.clientX-rect.left)/rect.width*2-1,1-(event.clientY-rect.top)/rect.height*2);
    ray.setFromCamera(mouse,camera);
    const intersection=ray.intersectObjects(active.hits.map(entry=>entry.object),false)[0];
    const target=intersection && active.hits.find(entry=>entry.object===intersection.object);
    if(target) options.onPick(target.id);
  }
  function contextLost(event:Event) {event.preventDefault(); loadingError=true; options.onError();}
  canvas.addEventListener('pointerdown',pointerDown);
  canvas.addEventListener('pointerup',pointerUp);
  canvas.addEventListener('webglcontextlost',contextLost);

  campus=createCampus(palette,fleet);
  active=campus;
  scene.add(campus.group);
  lightFor(view);
  const start=cameraPose(view,'isometric');
  camera.position.copy(start.eye);
  controls.target.copy(start.target);
  controls.update();
  resize();
  options.onReady();

  return {
    setView,
    update(next:Snapshot) {snapshot=next;applyTelemetry();schedule();},
    pan(enabled:boolean) {
      controls.mouseButtons.LEFT=enabled?T.MOUSE.PAN:T.MOUSE.ROTATE;
      controls.touches.ONE=enabled?T.TOUCH.PAN:T.TOUCH.ROTATE;
      canvas.classList.toggle('is-panning',enabled);
    },
    preset(preset:CameraPreset) { if(view===requested) fly(cameraPose(view,preset)); },
    focusAsset(id:string) {
      if(view!==requested || view==='campus') return;
      const asset=active.hits.find(entry=>entry.id===id);
      if(!asset) return;
      const target=asset.position.clone();
      const span=Math.max(asset.size.x,asset.size.y,asset.size.z);
      const compact=host.clientWidth<580;
      const distance=T.MathUtils.clamp(span*(compact?4.8:3.7),10,36);
      const eye=new T.Vector3(.53,.42,.75).setLength(distance).add(target);
      fly({eye,target});
    },
    zoom(multiplier:number) {
      if(flight) return;
      const current=camera.position.distanceTo(controls.target);
      const distance=T.MathUtils.clamp(current*multiplier,controls.minDistance,controls.maxDistance);
      camera.position.sub(controls.target).setLength(distance).add(controls.target);
      controls.update();
      schedule();
    },
    move(key:string) {
      if(flight) return;
      const orbit=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if(key==='ArrowLeft') orbit.theta-=.16;
      if(key==='ArrowRight') orbit.theta+=.16;
      if(key==='ArrowUp') orbit.phi-=.12;
      if(key==='ArrowDown') orbit.phi+=.12;
      orbit.phi=T.MathUtils.clamp(orbit.phi,.04,1.51);
      camera.position.setFromSpherical(orbit).add(controls.target);
      controls.update();
      schedule();
    },
    destroy() {
      destroyed=true;
      ++serial;
      fleet.destroy();
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersection.disconnect();
      canvas.removeEventListener('pointerdown',pointerDown);
      canvas.removeEventListener('pointerup',pointerUp);
      canvas.removeEventListener('webglcontextlost',contextLost);
      document.removeEventListener('visibilitychange',schedule);
      reduced.removeEventListener('change',schedule);
      controls.dispose();
      const resources=new T.Group();
      resources.add(campus.group,highlight,...[...interiors.values()].map(world=>world.group));
      for(const world of [campus,...interiors.values()]) for(const entry of world.hits) resources.add(entry.object);
      disposeTree(resources);
      sun.shadow.dispose();
      environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
