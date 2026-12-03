import * as T from 'three';
import type { Reflector } from 'three/addons/objects/Reflector.js';
import type { VehicleRig } from './vehicle';

export interface XRCommands {
  place():void;
  rotate():void;
  reset():void;
  exit():Promise<void>;
}

interface Settings {
  mode:'ar'|'vr';
  session:XRSession;
  scene:T.Scene;
  camera:T.PerspectiveCamera;
  rig:T.Group;
  renderer:T.WebGLRenderer;
  vehicle:VehicleRig;
  turntable:T.Group;
  architecture:T.Group;
  reflectors:Reflector[];
  status(value:string):void;
  animate(time:number):void;
  onExit():void;
  onPaint():void;
  onLeather():void;
}

function menuButton(label:string,width:number) {
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=106;
  const context=canvas.getContext('2d')!;
  context.fillStyle='#201b18';context.fillRect(0,0,512,106);
  context.strokeStyle='#b77d57';context.lineWidth=3;context.strokeRect(3,3,506,100);
  context.font='500 40px system-ui';context.fillStyle='#fff0df';context.textAlign='center';context.textBaseline='middle';
  context.fillText(label,256,53);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return new T.Mesh(new T.PlaneGeometry(width,width*106/512),new T.MeshBasicMaterial({map,side:T.DoubleSide}));
}

export async function mountXR(settings:Settings):Promise<XRCommands> {
  const {mode,session,scene,camera,rig,renderer,vehicle,turntable,architecture,reflectors}=settings;
  const isAR=mode==='ar';
  const inputs:T.XRTargetRaySpace[]=[];
  const listeners:(()=>void)[]=[];
  const basket=new T.Group();
  const panel=new T.Group();
  const actions=new Map<T.Object3D,()=>void>();
  const cursor=new T.Mesh(new T.RingGeometry(.115,.129,48),new T.MeshBasicMaterial({color:'#ffe0b8',side:T.DoubleSide}));
  cursor.rotation.x=-Math.PI/2;
  const surface=new T.Group();surface.matrixAutoUpdate=false;surface.visible=false;surface.add(cursor);
  const placement=vehicle.cloneAssembled();
  let hitTest:XRHitTestSource|undefined;
  let positioned=false;
  let ended=false;
  let visiblePose:T.Vector3|undefined;
  const ray=new T.Raycaster();
  const down=new T.Plane(new T.Vector3(0,1,0),0);
  const point=new T.Vector3();

  function place() {
    if(!isAR||!surface.visible)return;
    placement.position.setFromMatrixPosition(surface.matrix);
    placement.visible=true;
    positioned=true;
    settings.status('Vehicle placed. Move it, rotate it, or walk around it.');
  }
  function rotate(){if(positioned)placement.rotation.y+=Math.PI/12;}
  function reset(){
    positioned=false;placement.visible=false;placement.rotation.y=0;
    settings.status('Move your device to find a level surface.');
  }
  async function exit() { if(!ended)await session.end().catch(()=>cleanup()); }
  function cleanup() {
    if(ended)return;
    ended=true;
    hitTest?.cancel();
    renderer.setAnimationLoop(null);
    renderer.xr.enabled=false;
    scene.remove(basket);
    for(const clean of listeners)clean();
    inputs.forEach(input=>rig.remove(input));
    for(const button of actions.keys()){
      if(button instanceof T.Mesh){button.geometry.dispose();button.material.map?.dispose();button.material.dispose();}
    }
    cursor.geometry.dispose();cursor.material.dispose();
    architecture.visible=true;
    for(const object of reflectors)object.visible=true;
    vehicle.root.visible=true;
    renderer.setClearAlpha(1);
    settings.onExit();
  }
  session.addEventListener('end',cleanup,{once:true});

  function sit(side:number) {
    const eye = new T.Vector3(side*.423,1.04,-.454);
    rig.rotation.y=Math.PI;
    if(visiblePose)eye.sub(visiblePose.clone().applyAxisAngle(new T.Vector3(0,1,0),Math.PI));
    rig.position.copy(eye);
    panel.position.set(side>0?-.33:.37,.842,.64);
    panel.rotation.y=Math.PI;
    panel.scale.setScalar(.46);
  }

  function select(controller:T.XRTargetRaySpace) {
    if(isAR){place();return;}
    ray.ray.origin.setFromMatrixPosition(controller.matrixWorld);
    ray.ray.direction.set(0,0,-1).transformDirection(controller.matrixWorld);
    const button = ray.intersectObjects([...actions.keys()],false)[0];
    if(button){actions.get(button.object)?.();return;}
    if(ray.ray.intersectPlane(down,point) && point.lengthSq()<65 && (Math.abs(point.x)>1.64||Math.abs(point.z)>2.78)) {
      const offset=visiblePose?new T.Vector3(visiblePose.x,0,visiblePose.z):new T.Vector3();
      offset.applyAxisAngle(new T.Vector3(0,1,0),rig.rotation.y);
      rig.position.copy(point).sub(offset);
      panel.position.set(-1.22,1.47,1.72);
      panel.rotation.y=0;panel.scale.setScalar(1);
    }
  }

  try {
    renderer.xr.enabled=true;
    renderer.xr.setReferenceSpaceType(isAR?'local':'local-floor');
    camera.position.set(0,0,0);camera.quaternion.identity();camera.clearViewOffset();
    rig.position.set(isAR?0:-2.3,0,isAR?0:4.5);
    rig.rotation.set(0,0,0);
    turntable.rotation.y=0;
    reflectors.forEach(reflector=>{reflector.visible=false;});
    scene.add(basket);
    if(isAR) {
      architecture.visible=false;
      scene.background=null;
      renderer.setClearAlpha(0);
      placement.visible=false;
      basket.add(surface,placement);
    } else {
      const entries=[
        ['Next paint',settings.onPaint],['Next upholstery',settings.onLeather],['Driver seat',()=>sit(-1)],
        ['Passenger seat',()=>sit(1)],['Exit VR',()=>void exit()],
      ] as const;
      entries.forEach(([label,action],i)=>{
        const button=menuButton(label,.67);
        button.position.y=-i*.157;
        panel.add(button);
        actions.set(button,action);
      });
      panel.position.set(-1.22,1.63,1.72);
      basket.add(panel);
    }
    for(let index=0;index<2;index++) {
      const controller=renderer.xr.getController(index);
      rig.add(controller);inputs.push(controller);
      const activate=()=>select(controller);
      controller.addEventListener('select',activate);
      listeners.push(()=>controller.removeEventListener('select',activate));
      if(!isAR){
        const geometry=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-4)]);
        const laser=new T.Line(geometry,new T.LineBasicMaterial({color:'#e7ab80',transparent:true,opacity:.60}));
        controller.add(laser);
        listeners.push(()=>{controller.remove(laser);geometry.dispose();laser.material.dispose();});
      }
    }
    await renderer.xr.setSession(session);
    if(ended)throw new Error('XR session ended before setup');
    if(isAR){
      const viewer=await session.requestReferenceSpace('viewer');
      if(!session.requestHitTestSource)throw new Error('AR hit test unavailable');
      hitTest=await session.requestHitTestSource({space:viewer});
      settings.status('Move your device to find a level surface.');
    } else settings.status('Point at a control or the showroom floor and press the trigger.');
    renderer.setAnimationLoop((time, frame)=>{
      const reference=renderer.xr.getReferenceSpace();
      if(frame&&reference){
        const pose=frame.getViewerPose(reference);
        if(pose)visiblePose=new T.Vector3(pose.transform.position.x,pose.transform.position.y,pose.transform.position.z);
        if(hitTest) {
          const hit=frame.getHitTestResults(hitTest)[0]?.getPose(reference);
          surface.visible=Boolean(hit);
          if(hit)surface.matrix.fromArray(hit.transform.matrix);
        }
      }
      settings.animate(time);
      renderer.render(scene,camera);
    });
    return {place,rotate,reset,exit};
  } catch(error) {
    cleanup();
    throw error;
  }
}

export type Capabilities={ar:boolean;vr:boolean;quickLook:boolean;sceneViewer:boolean};
export async function detectXR():Promise<Capabilities> {
  const link=document.createElement('a');
  const quickLook=link.relList.supports('ar');
  const sceneViewer=/Android/i.test(navigator.userAgent);
  const xr=navigator.xr;
  if(!xr)return {ar:false,vr:false,quickLook,sceneViewer};
  const [ar,vr]=await Promise.all([
    xr.isSessionSupported('immersive-ar').catch(()=>false),xr.isSessionSupported('immersive-vr').catch(()=>false),
  ]);
  return {ar,vr,quickLook,sceneViewer};
}

export function sceneViewerUrl(origin:string) {
  const source=new URL('/motor-01-assets/supra-stock.glb',origin).href;
  const fallback=new URL('/templates/motor-01/',origin).href;
  return `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(source)}&mode=ar_preferred&resizable=false&title=MOTOR%2001#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(fallback)};end;`;
}
