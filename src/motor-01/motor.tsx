import { ArrowLeft, ArrowRight, ArrowCounterClockwise, BoundingBox, Check, CirclesFour, Crosshair, SteeringWheel, Target, VirtualReality } from '@phosphor-icons/react';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { CameraAngles, CloseButton, GarageDock, LoadPanel, Panel, tabs } from './components';
import { colors, defaultFeatures, environments, initial, paints, parseBuild, shareBuild, storageId, type Configuration, type Environment, type Features, type Tab, type View } from './configuration';
import type { Graphics, Viewer } from './scene/viewer';
import type { Capabilities } from './scene/xr';

const labels:Record<Tab,View>={showroom:'showroom',exterior:'showroom',wheels:'wheel',interior:'passenger',engineering:'exploded',summary:'showroom'};
const emptyCapabilities:Capabilities={ar:false,vr:false,quickLook:false,sceneViewer:false};

function readTab():Tab {
  const key=location.hash.slice(1);
  return tabs.find(tab=>tab.id===key)?.id ?? 'showroom';
}
function readConfiguration() {
  let stored:string|null=null;
  try{stored=localStorage.getItem(storageId);}catch{}
  return {
    config:parseBuild(location.search,stored),
    restored:Boolean(new URLSearchParams(location.search).get('build')??stored),
  };
}
function nextKey<T extends string>(values:Record<T,unknown>,current:T):T {
  const keys=Object.keys(values) as T[];
  return keys[(keys.indexOf(current)+1)%keys.length];
}
let toastTime=0;

export function Motor() {
  const [startup]=useState(readConfiguration);
  const [config,setConfig]=useState(startup.config);
  const [features,setFeatures]=useState<Features>(defaultFeatures);
  const [tab,setTab]=useState<Tab>(readTab);
  const [view,setView]=useState<View>(()=>labels[readTab()]);
  const [graphics,setGraphics]=useState<Graphics>('auto');
  const [collapsed,setCollapsed]=useState(false);
  const [progress,setProgress]=useState(0);
  const [loadingStage,setLoadingStage]=useState<Environment|null>(null);
  const [loadingDetail,setLoadingDetail]=useState(false);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [renderedEnvironment,setRenderedEnvironment]=useState<Configuration['environment']>(()=>config.environment);
  const [retry,setRetry]=useState(0);
  const [toast,setToast]=useState('');
  const [share,setShare]=useState('');
  const [expanded,setExpanded]=useState(false);
  const [full,setFull]=useState(false);
  const [capabilities,setCapabilities]=useState(emptyCapabilities);
  const [xrMode,setXRMode]=useState<'ar'|'vr'|null>(null);
  const [xrPanel,setXRPanel]=useState<'ar'|'vr'>('ar');
  const [xrMessage,setXRMessage]=useState('');
  const [nativeUrl,setNativeUrl]=useState('');
  const [nativeBusy,setNativeBusy]=useState(false);
  const [nativeError,setNativeError]=useState(false);
  const [sceneViewerLink,setSceneViewerLink]=useState('');
  const host=useRef<HTMLDivElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const overlay=useRef<HTMLDivElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);
  const viewer=useRef<Viewer>(null);
  const wantsFullscreen=useRef(false);
  const last=useRef({config,features,tab,view,graphics,nativeUrl,xrMode});
  last.current={config,features,tab,view,graphics,nativeUrl,xrMode};

  const notify=useCallback((message:string)=>{
    clearTimeout(toastTime);
    setToast(message);
    toastTime=window.setTimeout(()=>setToast(''),3200);
  },[]);

  useEffect(()=>{
    const canvas=host.current;
    if(!canvas)return;
    let mounted=true;
    import('./scene/viewer').then(({createViewer})=>{
      if(!mounted)return;
      const state=last.current;
      viewer.current=createViewer(canvas,state.config,{
        progress:setProgress,
        ready(){setReady(true);setFailed(false);},
        error(error){if(mounted){setFailed(true);setReady(false);}console.warn('MOTOR 01 showroom',error);},
        stage:setRenderedEnvironment,
        stageLoading:setLoadingStage,
        detailLoading:setLoadingDetail,
        xr:setXRMode,
        xrStatus(message){setXRMessage(message);if(!last.current.xrMode)notify(message);},
        selectPaint(){setConfig(current=>({...current,paint:nextKey(paints,current.paint)}));},
        selectLeather(){setConfig(current=>({...current,upholstery:nextKey(colors,current.upholstery)}));},
      });
      viewer.current.features(state.features);
      if(state.tab!=='showroom')viewer.current.view(state.view,false);
      if(state.graphics!=='auto')viewer.current.quality(state.graphics);
    }).catch(error=>{if(mounted){setFailed(true);setReady(false);}console.warn('MOTOR 01 unavailable',error);});
    return ()=>{mounted=false;viewer.current?.destroy();viewer.current=null;};
  },[retry,notify]);
  useEffect(()=>{viewer.current?.configure(config);},[config]);
  useEffect(()=>{viewer.current?.features(features);},[features]);
  useEffect(()=>{viewer.current?.view(view,tab==='showroom');},[view,tab]);
  useEffect(()=>{viewer.current?.quality(graphics);},[graphics]);

  useEffect(()=>{
    let active=true;
    import('./scene/xr').then(async module=>{
      const supported=await module.detectXR();
      if(active){setCapabilities(supported);setSceneViewerLink(module.sceneViewerUrl(location.origin));}
    }).catch(()=>{});
    const read=()=>{
      const next=readTab();
      if(next===last.current.tab)return;
      setTab(next);setView(labels[next]);setCollapsed(false);
      setFeatures(state=>({...state,turntable:false,exploded:0}));
    };
    const sync=()=>{
      const active=document.fullscreenElement===stage.current;
      setFull(active);
      if(active)setExpanded(false);
      else wantsFullscreen.current=false;
    };
    const escape=(event:globalThis.KeyboardEvent)=>{if(event.key==='Escape'){wantsFullscreen.current=false;setExpanded(false);}};
    window.addEventListener('hashchange',read);
    document.addEventListener('fullscreenchange',sync);
    document.addEventListener('keydown',escape);
    return ()=>{
      active=false;clearTimeout(toastTime);
      window.removeEventListener('hashchange',read);
      document.removeEventListener('fullscreenchange',sync);
      document.removeEventListener('keydown',escape);
      if(last.current.nativeUrl)URL.revokeObjectURL(last.current.nativeUrl);
    };
  },[]);

  function edit<K extends keyof Configuration>(key:K,value:Configuration[K]) {
    setConfig(current=>({...current,[key]:value}));
    if(nativeUrl){URL.revokeObjectURL(nativeUrl);setNativeUrl('');}
    setNativeError(false);
  }
  function setFeature<K extends keyof Features>(key:K,value:Features[K]) {
    setFeatures(current=>({...current,[key]:value}));
  }
  function go(next:Tab) {
    if(next===tab)return;
    setTab(next);setView(labels[next]);setCollapsed(false);
    setFeatures(current=>({...current,turntable:false,exploded:0}));
    location.hash=next==='showroom'?'':next;
  }
  function camera(next:View) {
    if(next===view)viewer.current?.view(next,tab==='showroom');
    else setView(next);
    if(features.turntable)setFeature('turntable',false);
  }
  function keys(event:KeyboardEvent<HTMLDivElement>){
    if(event.target!==event.currentTarget)return;
    const key=event.key;
    if(key.startsWith('Arrow'))viewer.current?.orbit(key);
    else if(key==='+'||key==='=')viewer.current?.zoom(.86);
    else if(key==='-')viewer.current?.zoom(1.17);
    else if(key==='Home')camera(labels[tab]);
    else return;
    event.preventDefault();
  }
  async function fullscreen() {
    const element=stage.current;
    if(!element)return;
    if(expanded||document.fullscreenElement===element){
      wantsFullscreen.current=false;setExpanded(false);
      if(document.fullscreenElement===element)await document.exitFullscreen().catch(()=>{});
      return;
    }
    wantsFullscreen.current=true;setExpanded(true);
    if(!document.fullscreenEnabled||!element.requestFullscreen)return;
    try{
      await element.requestFullscreen();
      if(!wantsFullscreen.current&&document.fullscreenElement===element)await document.exitFullscreen();
    }catch{}
  }
  function save(){
    try {localStorage.setItem(storageId,JSON.stringify(config));notify('Configuration saved on this device.');}
    catch {notify('Storage is unavailable. Use Share configuration to keep this build.');}
  }
  async function copy(){
    const url=shareBuild(location.href,config);
    try{await navigator.clipboard.writeText(url);notify('Configuration link copied.');}
    catch{setShare(url);notify('Select the link to copy your configuration.');}
  }
  function reset(){
    setConfig({...initial});setFeatures({...defaultFeatures});setView(labels[tab]);setShare('');
    if(nativeUrl){URL.revokeObjectURL(nativeUrl);setNativeUrl('');}
    try{localStorage.removeItem(storageId);}catch{}
    const url=new URL(location.href);
    if(url.searchParams.has('build')){
      url.searchParams.delete('build');
      history.replaceState(history.state,'',url);
    }
    notify('Original configuration restored.');
  }
  function openXR(mode:'ar'|'vr') {
    setXRPanel(mode);setNativeError(false);dialog.current?.showModal();
  }
  const xrReady=ready&&!failed&&!loadingStage&&!loadingDetail;
  function startXR(mode:'ar'|'vr') {
    if(!overlay.current||!viewer.current||!xrReady)return;
    if(mode==='ar'&&!capabilities.ar||mode==='vr'&&!capabilities.vr)return;
    dialog.current?.close();
    void viewer.current.beginXR(mode,overlay.current);
  }
  async function prepareNative(){
    const garage=viewer.current;
    if(!garage||!xrReady||nativeBusy)return;
    const selected=last.current.config;
    setNativeBusy(true);
    try{
      const asset=await garage.nativeAsset('usdz');
      if(selected!==last.current.config)return;
      if(last.current.nativeUrl)URL.revokeObjectURL(last.current.nativeUrl);
      setNativeUrl(URL.createObjectURL(asset));
    }catch{setNativeError(true);}
    finally{setNativeBusy(false);}
  }

  return <div className={`motor-app${tab==='showroom'?' is-landing':''}`} data-tab={tab} data-environment={renderedEnvironment}>
    <header className="motor-header">
      <a className="motor-wordmark" href="#showroom" aria-label="MOTOR 01 showroom" onClick={event=>{event.preventDefault();go('showroom');}}>MOTOR <span>01</span></a>
      <nav aria-label="Configurator sections">{tabs.map(item=><a href={item.id==='showroom'?'#showroom':`#${item.id}`} key={item.id}
        aria-current={tab===item.id?'page':undefined} onClick={event=>{event.preventDefault();go(item.id);}}>{item.label}</a>)}</nav>
      <a className="motor-back" href="/shopify-templates" title="Configuro template gallery" aria-label="Back to the Configuro template gallery"><ArrowLeft size={15}/><span>Configuro</span></a>
    </header>
    <main className={`motor-layout${collapsed?' motor-layout-collapsed':''}`}>
      <section className={`motor-stage${expanded?' is-expanded':''}${failed?' is-failed':''}`} aria-label="MOTOR 01 interactive showroom" ref={stage}>
        <div className="motor-canvas" ref={host} tabIndex={failed?-1:0} role="group" aria-label="3D vehicle. Use arrow keys to orbit, plus and minus to zoom, Home to reset." aria-busy={!failed&&(!ready||Boolean(loadingStage)||loadingDetail)} onKeyDown={keys}/>
        <div className="motor-vignette" aria-hidden="true"/>
        {!ready&&!failed&&<LoadPanel cover
          title={startup.restored?'Restoring your build':'Preparing the Supra'}
          detail={progress>=.95?(loadingStage?`Lighting ${environments[loadingStage].title}`:'Applying materials and tuning'):progress>0?'Downloading vehicle geometry':'Starting the 3D showroom'}
          progress={progress>0&&progress<.95?progress:null}/>}
        {ready&&!failed&&loadingStage&&<LoadPanel title={environments[loadingStage].title} detail="Preparing the set and lighting"/>}
        {ready&&!failed&&!loadingStage&&loadingDetail&&<LoadPanel title="Updating render quality" detail="Preparing vehicle geometry"/>}
        {failed&&<div className="motor-fallback" role="status"><span>WebGL is unavailable on this device.</span><button type="button" className="motor-secondary" onClick={()=>{setProgress(0);setFailed(false);setRetry(value=>value+1);}}>Retry 3D</button></div>}
        {tab==='showroom'&&<div className="motor-intro">
          <p className="motor-model-series">A90 Series</p>
          <h1>Toyota<br/><strong>GR Supra</strong></h1>
          <p className="motor-tagline">Engineered to be yours.</p>
          <div className="motor-intro-actions">
            <button className="motor-primary" type="button" onClick={()=>go('exterior')}>Start configuring <ArrowRight size={18}/></button>
            <button className="motor-text" type="button" onClick={()=>go('interior')}><SteeringWheel size={19}/> Explore cockpit</button>
          </div>
        </div>}
        {tab!=='showroom'&&tab!=='interior'&&ready&&<CameraAngles view={view} onView={camera} features={features} toggleLights={()=>setFeature('headlights',!features.headlights)}/>}
        {tab==='engineering'&&features.exploded>0&&<div className="motor-exploded-key"><BoundingBox size={16}/>Assembly view <strong>{Math.round(features.exploded*100)}%</strong></div>}
        <GarageDock tab={tab} config={config} edit={edit} features={features} setFeature={setFeature} fullscreen={full||expanded}
          expand={()=>void fullscreen()} view={view} onView={camera} zoom={value=>viewer.current?.zoom(value)} openXR={openXR}/>
      </section>
      {tab!=='showroom'&&<Panel tab={tab} config={config} edit={edit} features={features} setFeature={setFeature} view={view}
        onView={camera} go={go} graphics={graphics} setGraphics={setGraphics} save={save} share={()=>void copy()} reset={reset}
        collapsed={collapsed} setCollapsed={()=>setCollapsed(!collapsed)}/>}
    </main>
    <footer className="motor-credits">
      <span>Independent Configuro demo</span>
      <span>Supra model by <a href="https://sketchfab.com/3d-models/30528ef37af844919074498f979b9515">lbrtwlk</a>, adapted by <a href="https://modvision3d.com/legal/credits">ModVision</a> and Configuro · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span>
    </footer>
    <div className="motor-toast" role="status" aria-live="polite">{toast&&<><Check size={16}/>{toast}</>}</div>
    {share&&<div className="motor-share-fallback"><label>Configuration link<input value={share} readOnly onFocus={event=>event.target.select()}/></label><CloseButton onClick={()=>setShare('')}/></div>}
    <dialog ref={dialog} className="motor-dialog" aria-labelledby="motor-xr-title">
      <div className="motor-dialog-top"><h2 id="motor-xr-title">{xrPanel==='ar'?'View in your space':'Explore in VR'}</h2><CloseButton onClick={()=>dialog.current?.close()}/></div>
      {xrPanel==='ar'?<>
        <p>Place a full-scale MOTOR 01 on a level surface. Walk around it and adjust its position.</p>
        {capabilities.ar&&<button type="button" className="motor-primary" disabled={!xrReady} onClick={()=>startXR('ar')}><Target size={18}/> Start AR with this build</button>}
        {capabilities.quickLook&&(!nativeUrl?
          nativeBusy?<LoadPanel title="Exporting your build" detail="Preparing Apple Quick Look"/>:
          <button type="button" className="motor-secondary" disabled={!xrReady} onClick={()=>void prepareNative()}>Prepare Apple Quick Look</button>:
          <a href={nativeUrl} rel="ar" className="motor-secondary motor-quicklook" aria-label="Open configured vehicle in Quick Look"><img src="/shopify-templates/covers/motor-01-800.webp" alt="Open configured vehicle in Quick Look" width="36" height="27"/></a>)}
        {nativeError&&<p>Quick Look couldn’t prepare this build. Try again after the interactive vehicle loads.</p>}
        {capabilities.sceneViewer&&<><a className="motor-secondary" href={sceneViewerLink}>Open standard build in Scene Viewer</a><small>Scene Viewer opens the red Supra with factory wheels. Your custom build stays in this tab.</small></>}
        {!capabilities.ar&&!capabilities.quickLook&&!capabilities.sceneViewer&&<p>AR placement is available on compatible phones and tablets. You can keep exploring the interactive showroom on this device.</p>}
      </>:<>
        <p>Walk around the platform, teleport across the showroom, or sit in the driver or passenger seat. Point your controller at the floating controls to change materials.</p>
        {capabilities.vr?<button type="button" className="motor-primary" disabled={!xrReady} onClick={()=>startXR('vr')}><VirtualReality size={19}/> Enter VR showroom</button>:
          <p>Connect a WebXR-compatible headset and open the showroom in its browser to enter VR.</p>}
      </>}
      <button type="button" className="motor-text" onClick={()=>dialog.current?.close()}>Return to showroom</button>
    </dialog>
    <div ref={overlay} className="motor-ar-overlay" hidden={xrMode!=='ar'}>
      <span className="motor-wordmark">MOTOR <span>01</span></span>
      <div><p role="status">{xrMessage}</p>
        <div className="motor-ar-controls"><button className="motor-secondary" onClick={()=>viewer.current?.xrAction('rotate')}><ArrowsClockwiseIcon/> Rotate</button><button className="motor-secondary" onClick={()=>viewer.current?.xrAction('reset')}><ArrowCounterClockwise size={17}/> Reset</button></div>
        <button className="motor-primary" onClick={()=>viewer.current?.xrAction('place')}>Place or move vehicle <Crosshair size={17}/></button>
        <button className="motor-text" onClick={()=>viewer.current?.xrAction('exit')}>Exit AR</button>
      </div>
    </div>
  </div>;
}

function ArrowsClockwiseIcon(){return <CirclesFour size={17}/>;}
