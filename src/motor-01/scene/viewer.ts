import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { cabinViews, defaultFeatures, type Configuration, type Environment, type Features, type View } from '../configuration';
import { contactShadow, signatureStage, type SetPiece } from './architecture';
import { assetRoot, disposeObjects, modelLoader, type VehicleRig } from './vehicle';
import type { XRCommands } from './xr';

export type Graphics = 'auto' | 'quality' | 'performance';
export type CaptureFormat = 'glb' | 'usdz';

interface Callbacks {
  progress(value:number):void;
  ready():void;
  error(error:unknown):void;
  stage(id:Environment):void;
  stageLoading?(id:Environment|null):void;
  detailLoading?(active:boolean):void;
  xr(mode:'ar'|'vr'|null):void;
  xrStatus(message:string):void;
  selectPaint():void;
  selectLeather():void;
}

const poses:Record<View,{ eye:[number,number,number]; target:[number,number,number] }> = {
  showroom:{eye:[-4.3,1.57,4.9],target:[0,.55,.03]},
  front:{eye:[-1.6,1.40,6.97],target:[0,.55,.08]},
  side:{eye:[-7.4,1.54,.06],target:[0,.55,0]},
  rear:{eye:[-4.7,1.62,-5.92],target:[0,.59,-.24]},
  wheel:{eye:[-2.35,.66,2.48],target:[-.84,.335,1.223]},
  driver:{eye:[-.423,1.04,-.454],target:[-.38,.83,.633]},
  passenger:{eye:[.512,1.037,-.434],target:[-.15,.74,.24]},
  dash:{eye:[.035,.979,-.414],target:[-.08,.779,.515]},
  exploded:{eye:[-6.33,2.83,7.35],target:[0,.98,.14]},
};

export function createViewer(host:HTMLElement,initial:Configuration,callbacks:Callbacks) {
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'});
  const canvas=renderer.domElement;
  const gl=renderer.getContext();
  const info=gl.getExtension('WEBGL_debug_renderer_info');
  const software=Boolean(info && /swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const coarse=matchMedia('(pointer: coarse)').matches;
  const modest=software||coarse;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMappingExposure=1.18;
  renderer.shadowMap.enabled=!software;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.transmissionResolutionScale=modest?.4:.62;
  renderer.setClearColor('#181615',1);
  canvas.setAttribute('aria-hidden','true');host.append(canvas);

  RectAreaLightUniformsLib.init();
  const scene=new T.Scene();
  scene.background=new T.Color('#322b27');
  const fill=new T.HemisphereLight('#dae5ff','#6b4d39',1.23);
  const sun=new T.DirectionalLight('#ffd2a0',2.78);
  sun.position.set(-6.8,7.9,-3.4);sun.target.position.set(0,0,.3);
  sun.castShadow=true;
  sun.shadow.mapSize.set(modest?768:2048,modest?768:2048);
  sun.shadow.camera.left=-5.2;sun.shadow.camera.right=5.2;
  sun.shadow.camera.top=5.2;sun.shadow.camera.bottom=-5.2;
  sun.shadow.camera.far=22;sun.shadow.normalBias=.012;sun.shadow.bias=-.00027;
  sun.shadow.intensity=.74;sun.shadow.radius=3;
  const soft=new T.RectAreaLight('#fff1d9',8.5,2.8,5.6);
  soft.position.set(-3.1,4.45,1.9);soft.lookAt(0,.41,.2);
  const edge=new T.RectAreaLight('#bcccff',4.5,2.2,5.7);
  edge.position.set(3.5,3.9,-2.7);edge.lookAt(0,.16,0);
  const grille=new T.RectAreaLight('#ffe1c5',4.35,3.7,1.15);
  grille.position.set(-.35,2.61,5.4);grille.lookAt(0,.53,1.9);
  scene.add(fill,sun,sun.target,soft,edge,grille);

  const rig=new T.Group();scene.add(rig);
  const camera=new T.PerspectiveCamera(33,1,.025,460);
  rig.add(camera);
  const controls=new OrbitControls(camera,canvas);
  controls.enableDamping=true;controls.dampingFactor=.104;
  controls.rotateSpeed=.68;controls.zoomSpeed=.86;controls.panSpeed=.69;
  controls.maxPolarAngle=Math.PI*.487;controls.minPolarAngle=.085;
  controls.minDistance=3.2;controls.maxDistance=16.4;
  controls.zoomToCursor=true;
  const car=new T.Group();
  const placeShadows=contactShadow(car);
  const models=modelLoader(modest);
  const sets=new Map<Environment,SetPiece>();
  const hdrs=new Map<Environment,Promise<T.DataTexture>>();
  const backgrounds=new Map<Environment,Promise<T.Texture>>();
  let stage=signatureStage(!software,modest);
  sets.set('signature',stage);
  scene.add(stage.group);stage.turntable.add(car);
  let current:Environment='signature';
  let requested:Environment='signature';
  let stagePending=false;
  let firstFrame=false;
  let vehicle:VehicleRig|undefined;
  let options=initial;
  let features={...defaultFeatures};
  let view:View='showroom';
  let landing=true;
  let frame=0,w=0,h=0,last=0;
  let updateUntil=0;
  let shadowAt=0;
  let destroyed=false,inViewport=true;
  let blocked=false;
  let serial=0;
  let graphics:Graphics='auto';
  let composer:EffectComposer|undefined;
  let graphicsLoading=false;
  let loadedLevel:0|1|undefined;
  let loadingLevel:0|1|undefined;
  let upgradeTimer=0;
  let xr:XRCommands|undefined;
  let xrPending=false;
  let cameraMove:{start:number;duration:number;fromEye:T.Vector3;fromTarget:T.Vector3;eye:T.Vector3;target:T.Vector3;fov:number;fromFov:number;shift:number;fromShift:number}|undefined;
  let viewShift=0;

  function hdr(id:Environment) {
    let pending=hdrs.get(id);
    if(!pending) {
      pending=new HDRLoader().loadAsync(assetRoot+id+'.hdr').then(texture=>{
        texture.mapping=T.EquirectangularReflectionMapping;
        if(destroyed)texture.dispose();
        return texture;
      }).catch(error=>{
        hdrs.delete(id);
        throw error;
      });
      hdrs.set(id,pending);
    }
    return pending;
  }

  function panorama(id:Environment) {
    let pending=backgrounds.get(id);
    if(!pending) {
      pending=new T.TextureLoader().loadAsync(assetRoot+id+'-panorama.webp').then(texture=>{
        texture.mapping=T.EquirectangularReflectionMapping;
        texture.colorSpace=T.SRGBColorSpace;
        if(destroyed)texture.dispose();
        return texture;
      }).catch(error=>{
        backgrounds.delete(id);
        throw error;
      });
      backgrounds.set(id,pending);
    }
    return pending;
  }

  function light(id:Environment) {
    const dark=id==='night',coast=id==='riviera';
    scene.background=new T.Color(dark?'#0c1017':coast?'#686052':'#7d726a');
    scene.environmentIntensity=dark ? .54 : coast ? .84 : .67;
    scene.backgroundIntensity=coast ? .9 : .80;
    scene.backgroundRotation.set(0,dark?1.58:coast?.58:-.63,0);
    scene.environmentRotation.copy(scene.backgroundRotation);
    renderer.toneMappingExposure=dark ? 1.03 : coast ? 1.02 : 1.015;
    sun.position.set(coast?-7.2:-6.55,coast?5.65:8.25,coast?-5.32:-3.18);
    sun.color.set(coast?'#ffc28c':'#ffc79c');sun.intensity=dark ? .51 : coast ? 2.6 : 1.94;
    fill.intensity=dark ? .46 : .89;
    soft.width=dark ? .92 : 2.8;
    soft.height=dark ? 4.8 : 5.6;
    soft.position.set(dark?-4.15:-3.1,4.45,dark?-.15:1.9);
    soft.lookAt(0,.41,.2);
    soft.color.set(dark?'#e8efff':'#fff1d9');
    soft.intensity=dark ? 4.8 : coast ? 3.5 : 5.2;
    edge.color.set(dark?'#f8dbca':'#bcccff');
    edge.intensity=dark ? 4.65 : 3.25;
    grille.intensity=dark ? 1.24 : 2.9;
    renderer.shadowMap.needsUpdate=true;
  }

  async function changeStage(id:Environment,first=false) {
    if(requested===id&&!first)return;
    requested=id;
    const token=++serial;
    stagePending=true;
    callbacks.stageLoading?.(id);
    try {
      const [environment,background,alternatives]=await Promise.all([
        hdr(id).catch(()=>null),
        id==='night' ? null : panorama(id).catch(()=>null),
        id==='signature'||sets.has(id) ? null : import('./environments'),
      ]);
      if(destroyed||token!==serial)return;
      const set=sets.get(id)??(alternatives&&id!=='signature' ? alternatives.makeAlternative(id,!software,modest) : null);
      if(!set)throw new Error('Stage unavailable');
      if(set!==stage){
        sets.set(id,set);
        car.rotation.y+=stage.turntable.rotation.y;
        scene.remove(stage.group);
        stage=set;stage.turntable.rotation.y=0;
        scene.add(stage.group);stage.turntable.add(car);
      }
      current=id;
      light(id);
      if(environment)scene.environment=environment;
      if(background)scene.background=background;
      callbacks.stage(id);
      setReflectionVisibility();
    } catch {
      if(!destroyed&&token===serial){requested=current;callbacks.stage(current);}
    } finally {
      if(!destroyed&&token===serial){
        stagePending=false;
        callbacks.stageLoading?.(null);
        schedule();
      }
    }
  }

  function setReflectionVisibility(){
    for(const reflect of stage.reflectors)reflect.visible=!xr && graphics!=='performance';
  }
  function applyOptions(next:Configuration) {
    options=next;
    vehicle?.apply(next);
    placeShadows(next.frontOffset, next.rearOffset);
    void changeStage(next.environment);
    kick();
  }

  function projection(){
    if(!w||!h)return;
    camera.aspect=w/h;
    const offset=Math.round(w*viewShift);
    const lower=landing&&w<680 ? Math.round(h*.043) : 0;
    if(offset||lower)camera.setViewOffset(w,h,-offset,-lower,w,h);
    else if(camera.view?.enabled)camera.clearViewOffset();
    camera.updateProjectionMatrix();
  }

  function setDolly(next:View,isLanding:boolean,now=false) {
    view=next;landing=isLanding;
    const cabin=cabinViews.includes(next),wheel=next==='wheel';
    const pose=poses[next];
    const eye=new T.Vector3(...pose.eye);
    const target=new T.Vector3(...pose.target);
    const narrow=w<680||coarse;
    const fov= cabin?(narrow?66:60):wheel?34:narrow?43:34;
    if(!cabin&&!wheel){
      const aspect=w/Math.max(1,h);
      const factor= aspect<1.18?T.MathUtils.lerp(isLanding?1.52:1.36,1.02,T.MathUtils.clamp((aspect-.69)/.49,0,1)):1.0;
      eye.sub(target).multiplyScalar(factor).add(target);
    }
    const shift=isLanding&&!narrow ? .137 : 0;
    const yaw=car.rotation.y+stage.turntable.rotation.y;
    if(next!=='showroom'&&next!=='exploded'&&Math.abs(yaw)>.0001) {
      eye.applyAxisAngle(axis,yaw);target.applyAxisAngle(axis,yaw);
    }
    controls.enablePan=!cabin;
    controls.minDistance=cabin?.26:wheel?1.02:3.1;
    controls.maxDistance=cabin?1.54:wheel?5.3:16.5;
    controls.maxPolarAngle=cabin?Math.PI*.63:Math.PI*.487;
    if(now||reduced.matches) {
      camera.position.copy(eye);controls.target.copy(target);
      camera.fov=fov;viewShift=shift;camera.lookAt(target);projection();
      controls.enabled=true;controls.update();schedule();return;
    }
    controls.enabled=false;
    cameraMove={start:performance.now(),duration:cabin?950:770,fromEye:camera.position.clone(),fromTarget:controls.target.clone(),eye,target,fov,fromFov:camera.fov,shift,fromShift:viewShift};
    schedule();
  }
  const axis=new T.Vector3(0,1,0);

  function resize(){
    if(destroyed||xr)return;
    const oldWidth=w;
    w=host.clientWidth;h=host.clientHeight;
    if(!w||!h)return;
    const high=graphics==='quality'||(graphics==='auto'&&!modest);
    const budget=software?(high?660_000:445_000):high?2_350_000:1_030_000;
    const ratio=Math.min(devicePixelRatio,high?2.2:1.65,Math.sqrt(budget/(w*h)));
    renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
    composer?.setPixelRatio(ratio);composer?.setSize(w,h);
    if(!oldWidth||(oldWidth<680)!==(w<680))setDolly(view,landing,true);
    else projection();
    schedule();
  }

  function kick(duration=950) {
    updateUntil=reduced.matches?0:performance.now()+duration;
    renderer.shadowMap.needsUpdate=true;
    schedule();
  }
  function schedule() {
    if(!frame&&!destroyed&&!blocked&&!xr&&inViewport&&!document.hidden)frame=requestAnimationFrame(draw);
  }
  function draw(now:number) {
    frame=0;
    if(destroyed||blocked||xr||!w||document.hidden||!inViewport)return;
    const water=current==='riviera'&&!reduced.matches;
    const running=Boolean(cameraMove)||features.turntable||water||now<updateUntil;
    const ceiling=software?46:modest?30:0;
    if(ceiling&&now-last<ceiling&&running){schedule();return;}
    const dt=Math.min(.10,(now-last)/1000);
    last=now;
    if(cameraMove) {
      const t=T.MathUtils.clamp((now-cameraMove.start)/cameraMove.duration,0,1);
      const ease=t*t*(3-2*t);
      camera.position.lerpVectors(cameraMove.fromEye,cameraMove.eye,ease);
      controls.target.lerpVectors(cameraMove.fromTarget,cameraMove.target,ease);
      camera.lookAt(controls.target);
      camera.fov=T.MathUtils.lerp(cameraMove.fromFov,cameraMove.fov,ease);
      viewShift=T.MathUtils.lerp(cameraMove.fromShift,cameraMove.shift,ease);
      projection();
      if(t>=1){cameraMove=undefined;controls.enabled=true;controls.update();}
    } else controls.update();
    if(features.turntable&&!cabinViews.includes(view))stage.turntable.rotation.y+=dt*.33;
    if(running && (features.turntable || now<updateUntil) && now-shadowAt>(modest?115:62)){
      renderer.shadowMap.needsUpdate=true;shadowAt=now;
    }
    vehicle?.animate(features,dt,reduced.matches);
    stage.tick?.(water?now/1000:0);
    if(composer && graphics!=='performance')composer.render();
    else renderer.render(scene,camera);
    if(vehicle&&!stagePending&&!firstFrame){
      firstFrame=true;
      callbacks.ready();
    }
    if(running)schedule();
  }

  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(host);
  const intersection=new IntersectionObserver(([entry])=>{inViewport=entry.isIntersecting;schedule();});
  intersection.observe(host);
  const reportLoss=(event:Event)=>{event.preventDefault();blocked=true;callbacks.error(new Error('WebGL context lost'));};
  canvas.addEventListener('webglcontextlost',reportLoss);
  controls.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',schedule);
  reduced.addEventListener('change',schedule);

  async function bloom(){
    if(composer||graphicsLoading||software)return;
    graphicsLoading=true;
    try{
      const [{EffectComposer},{RenderPass},{UnrealBloomPass},{OutputPass}]=await Promise.all([
        import('three/addons/postprocessing/EffectComposer.js'),import('three/addons/postprocessing/RenderPass.js'),
        import('three/addons/postprocessing/UnrealBloomPass.js'),import('three/addons/postprocessing/OutputPass.js'),
      ]);
      if(destroyed)return;
      composer=new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene,camera));
      composer.addPass(new UnrealBloomPass(new T.Vector2(w,h),.24,.29,1.47));
      composer.addPass(new OutputPass());
      resize();
    } finally {graphicsLoading=false;}
  }

  function loadVehicle(level:0|1,visible=false){
    if(loadedLevel===level||loadingLevel!==undefined)return;
    loadingLevel=level;
    const first=!vehicle;
    if(!first&&visible)callbacks.detailLoading?.(true);
    void models.load(level,first?callbacks.progress:undefined).then(model=>{
      if(destroyed){disposeObjects(model.root);return;}
      if(xr){disposeObjects(model.root);return;}
      if(vehicle){vehicle.root.removeFromParent();disposeObjects(vehicle.root);}
      vehicle=model;car.add(model.root);
      loadedLevel=level;
      model.apply(options);model.animate(features,1,true);
      if(first)callbacks.progress(1);
      if(first&&landing&&!reduced.matches){
        camera.position.multiplyScalar(1.12);camera.position.x+=.47;
        setDolly('showroom',true);
      }
      if(!modest)void bloom().catch(()=>{});
      kick();
    }).catch(error=>{if(!destroyed&&!vehicle)callbacks.error(error);}).finally(()=>{
      loadingLevel=undefined;
      if(!destroyed&&visible)callbacks.detailLoading?.(false);
      if(!destroyed&&loadedLevel===level&&desiredLevel()!==level) {
        upgradeTimer=window.setTimeout(()=>loadVehicle(desiredLevel(),graphics!=='auto'),1100);
      }
    });
  }
  const desiredLevel=():0|1=>graphics==='quality'||(graphics==='auto'&&!modest)?0:1;
  function start(){
    light('signature');
    resize();
    placeShadows(options.frontOffset,options.rearOffset);
    void changeStage(options.environment,true);
    loadVehicle(1);
  }
  start();

  async function beginXR(mode:'ar'|'vr',overlay:HTMLElement) {
    if(!vehicle||xr||xrPending||!navigator.xr)return;
    xrPending=true;
    let lastFrame=performance.now();
    const preventPlacement=(event:Event)=>event.preventDefault();
    if(mode==='ar')overlay.addEventListener('beforexrselect',preventPlacement);
    let session:XRSession|undefined;
    try {
      session=await navigator.xr.requestSession(mode==='ar'?'immersive-ar':'immersive-vr',mode==='ar'
        ? {requiredFeatures:['hit-test'],optionalFeatures:['local-floor','dom-overlay'],domOverlay:{root:overlay}}
        : {requiredFeatures:['local-floor'],optionalFeatures:['bounded-floor']});
      if(destroyed){await session.end();return;}
      const { mountXR }=await import('./xr');
      if(destroyed){await session.end();return;}
      const savedBackground=scene.background;
      const baseEye=camera.position.clone(),baseTarget=controls.target.clone();
      const savedCamera=camera.quaternion.clone();
      const savedYaw=stage.turntable.rotation.y;
      cancelAnimationFrame(frame);frame=0;cameraMove=undefined;
      controls.enabled=false;
      const selected=vehicle;
      xr=await mountXR({
        mode,session,scene,camera,rig,renderer,
        vehicle:selected,turntable:stage.turntable,architecture:stage.group,
        reflectors: stage.reflectors, status:callbacks.xrStatus,
        onPaint:callbacks.selectPaint,onLeather:callbacks.selectLeather,
        onExit() {
          overlay.removeEventListener('beforexrselect',preventPlacement);
          xr=undefined;
          stage.turntable.rotation.y=savedYaw;
          scene.background=savedBackground;
          camera.position.copy(baseEye);camera.quaternion.copy(savedCamera);
          rig.position.set(0,0,0);rig.rotation.set(0,0,0);
          controls.target.copy(baseTarget);controls.enabled=true;controls.update();
          projection();setReflectionVisibility();callbacks.xr(null);
          if(!destroyed){resize();kick();}
        },
        animate(now){
          const delta=Math.max(0,Math.min(.05,(now-lastFrame)/1000));
          lastFrame=now;
          selected.animate({...defaultFeatures,headlights:features.headlights,taillights:features.taillights},delta,true);
        },
      });
      callbacks.xr(mode);
    } catch {
      overlay.removeEventListener('beforexrselect',preventPlacement);
      if(session)await session.end().catch(()=>{});
      if(!destroyed)callbacks.xrStatus(mode==='ar'?'AR could not start on this device.':'VR could not start on this device.');
    } finally {xrPending=false;}
  }

  return {
    configure: applyOptions,
    features(next:Features) {features=next;kick();},
    view(next:View,intro=false) {setDolly(next,intro);},
    orbit(key:string) {
      if(cameraMove||xr)return;
      const orb=new T.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
      if(key==='ArrowLeft')orb.theta-=.19;
      if(key==='ArrowRight')orb.theta+=.19;
      if(key==='ArrowUp')orb.phi-=.11;
      if(key==='ArrowDown')orb.phi+=.11;
      orb.phi=T.MathUtils.clamp(orb.phi,controls.minPolarAngle,controls.maxPolarAngle);
      camera.position.setFromSpherical(orb).add(controls.target);
      controls.update();kick(130);
    },
    zoom(amount:number) {
      if(cameraMove||xr)return;
      const offset=camera.position.clone().sub(controls.target);
      offset.setLength(T.MathUtils.clamp(offset.length()*amount,controls.minDistance,controls.maxDistance));
      camera.position.copy(controls.target).add(offset);controls.update();kick(140);
    },
    quality(next:Graphics){
      graphics=next;setReflectionVisibility();
      loadVehicle(desiredLevel(),next!=='auto');
      if(next==='quality')void bloom().catch(()=>{});
      resize();
    },
    async nativeAsset(format:CaptureFormat) {
      if(!vehicle)throw new Error('Vehicle still loading');
      const {exportVehicle}=await import('./native-export');
      return exportVehicle(vehicle.cloneAssembled(),format,renderer);
    },
    beginXR,
    xrAction(action:'place'|'rotate'|'reset'|'exit'){xr?.[action]();},
    destroy() {
      destroyed=true;++serial;cancelAnimationFrame(frame);clearTimeout(upgradeTimer);
      resizeObserver.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',schedule);
      reduced.removeEventListener('change',schedule);canvas.removeEventListener('webglcontextlost',reportLoss);
      const release=()=>{
        controls.dispose();sun.shadow.dispose();
        for(const set of sets.values())set.reflectors.forEach(reflect=>reflect.dispose());
        const worlds=new T.Group();for(const set of sets.values())worlds.add(set.group);
        disposeObjects(worlds);
        for(const promise of hdrs.values())void promise.then(texture=>texture.dispose()).catch(()=>{});
        for(const promise of backgrounds.values())void promise.then(texture=>texture.dispose()).catch(()=>{});
        if(composer){for(const pass of composer.passes)pass.dispose();composer.dispose();}
        renderer.dispose();renderer.forceContextLoss();canvas.remove();
      };
      if(xr)void xr.exit().finally(release);
      else release();
    },
  };
}
export type Viewer=ReturnType<typeof createViewer>;
