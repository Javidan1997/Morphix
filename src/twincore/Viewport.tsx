import { ArrowsOut, ArrowsIn, ArrowsOutCardinal, Cube, CaretDown, Crosshair, GlobeHemisphereWest, Minus, Plus, Stack, Cursor, WarningCircle } from '@phosphor-icons/react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { byId, campusPins, equipment, zones, type ZoneId } from './catalog';
import type { Snapshot } from './telemetry';
import type { CameraPreset, View, mountViewer } from './scene/viewer';

interface Props {
  view: View;
  selected?: string;
  snapshot: Snapshot;
  onPick(id: string): void;
  onView(view: View): void;
}

const presets: { id: CameraPreset; label: string }[] = [
  { id:'isometric',label:'Isometric' }, { id:'plan',label:'Top-down' }, { id:'street',label:'Eye level' },
];
export function Viewport(props:Props) {
  const { view, selected, snapshot, onPick, onView }=props;
  const stage=useRef<HTMLDivElement>(null);
  const host=useRef<HTMLDivElement>(null);
  const pins=useRef(new Map<string,HTMLButtonElement>());
  const wantsFullscreen=useRef(false);
  const viewer=useRef<ReturnType<typeof mountViewer>>(null);
  const latest=useRef(props);
  latest.current=props;
  const [ready,setReady]=useState(false);
  const [loading,setLoading]=useState(true);
  const [failed,setFailed]=useState(false);
  const [pan,setPan]=useState(false);
  const [labels,setLabels]=useState(true);
  const [full,setFull]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const [menu,setMenu]=useState<'facility'|'camera'|null>(null);
  const pinList=view==='campus' ? campusPins.map(pin=>({id:pin.id,label:pin.label,asset:pin.asset}))
    : equipment.filter(asset=>asset.zone===view).map(asset=>({id:asset.id,label:asset.id,asset:asset.id}));

  useEffect(()=>{
    let active=true;
    const element=host.current;
    if (!element) return;
    import('./scene/viewer').then(({mountViewer})=>{
      if(!active) return;
      viewer.current=mountViewer(element,{
        onReady(){setReady(true);setLoading(false);},
        onError(){setFailed(true);setLoading(false);},
        onPick(id){latest.current.onPick(id);},
        onLoading:setLoading,
        onProject(positions){
          for(const [id,pin] of pins.current) {
            const point=positions.get(id);
            pin.style.visibility=point?.visible?'visible':'hidden';
            if(point?.visible) {
              const compact=element.clientWidth<550;
              pin.classList.toggle('tc-pin-left',point.x>(compact?73:84) || (compact&&id==='loading'&&point.x>19));
              pin.style.transform=`translate3d(${point.x*element.clientWidth/100}px,${point.y*element.clientHeight/100}px,0)`;
            }
          }
        },
      });
      viewer.current.update(latest.current.snapshot);
      viewer.current.setView(latest.current.view,latest.current.selected);
    }).catch(()=>{if(active){setFailed(true);setLoading(false);}});
    return ()=>{active=false;viewer.current?.destroy();viewer.current=null;};
  },[]);

  useEffect(()=>{void viewer.current?.setView(view,selected);},[view,selected]);
  useEffect(()=>{viewer.current?.update(snapshot);},[snapshot]);
  useEffect(()=>{
    function sync(){
      const native=document.fullscreenElement===stage.current;
      setFull(native);
      if(native) setExpanded(false);
      else wantsFullscreen.current=false;
    }
    document.addEventListener('fullscreenchange',sync);
    return ()=>document.removeEventListener('fullscreenchange',sync);
  },[]);
  useEffect(()=>{
    if(!expanded) return;
    const dismiss=(event:globalThis.KeyboardEvent)=>{
      if(event.key==='Escape'){wantsFullscreen.current=false;setExpanded(false);}
    };
    document.addEventListener('keydown',dismiss);
    return ()=>document.removeEventListener('keydown',dismiss);
  },[expanded]);

  async function fullscreen(){
    const element=stage.current;
    if(!element) return;
    if(expanded || document.fullscreenElement===element) {
      wantsFullscreen.current=false;
      setExpanded(false);
      if(document.fullscreenElement===element) await document.exitFullscreen().catch(()=>{});
      return;
    }
    wantsFullscreen.current=true;
    setExpanded(true);
    try {
      if(!document.fullscreenEnabled || !element.requestFullscreen) return;
      await element.requestFullscreen();
      if(!wantsFullscreen.current && document.fullscreenElement===element) await document.exitFullscreen();
    } catch { /* Expanded view also works when the browser disables native fullscreen. */ }
  }

  function keys(event:KeyboardEvent<HTMLDivElement>){
    if(event.target!==event.currentTarget) return;
    if(event.key.startsWith('Arrow')) viewer.current?.move(event.key);
    else if(event.key==='+' || event.key==='=') viewer.current?.zoom(.84);
    else if(event.key==='-') viewer.current?.zoom(1.19);
    else if(event.key==='Home') viewer.current?.preset('isometric');
    else return;
    event.preventDefault();
  }

  return <section className={`tc-viewport${expanded?' is-expanded':''}`} ref={stage} aria-label="Interactive digital twin">
    <div ref={host} className="tc-canvas" tabIndex={failed?-1:0} onKeyDown={keys} role="group" aria-label="3D scene. Arrow keys orbit, plus and minus zoom, Home resets." />
    {!ready && !failed && <div className="tc-scene-state" role="status"><span className="tc-spinner"/><strong>Loading the digital twin</strong><span>Preparing campus geometry</span></div>}
    {failed && <div className="tc-scene-state" role="status"><WarningCircle size={29}/><strong>WebGL unavailable</strong><span>Use the asset list and live telemetry to explore the simulated facility.</span></div>}
    {ready && loading && <div className="tc-loading-strip" role="status"><span className="tc-spinner"/> Loading interior geometry</div>}
    <div className="tc-scene-top">
      <div className="tc-scene-menu">
        <button type="button" className="tc-view-name" aria-expanded={menu==='facility'} onClick={()=>setMenu(menu==='facility'?null:'facility')}>
          <Cube size={17}/><span>{view==='campus'?'Campus Digital Twin':zones[view].short}</span><CaretDown size={12}/>
        </button>
        {menu==='facility' && <div className="tc-popover">
          <button type="button" onClick={()=>{onView('campus');setMenu(null);}}>Campus overview</button>
          {(Object.keys(zones) as ZoneId[]).map(id=><button type="button" key={id} onClick={()=>{onView(id);setMenu(null);}}>{zones[id].name}</button>)}
        </div>}
      </div>
      <div className="tc-scene-tools" aria-label="Camera controls" role="group">
        <button type="button" className={!pan?'active':''} aria-label="Orbit camera" aria-pressed={!pan} title="Orbit" onClick={()=>{setPan(false);viewer.current?.pan(false);}} disabled={failed}><Cursor size={17}/></button>
        <button type="button" className={pan?'active':''} aria-label="Pan camera" aria-pressed={pan} title="Pan" onClick={()=>{setPan(true);viewer.current?.pan(true);}} disabled={failed}><ArrowsOutCardinal size={17}/></button>
        <div className="tc-scene-menu">
          <button type="button" aria-label="Camera presets" aria-expanded={menu==='camera'} title="Camera presets" disabled={failed} onClick={()=>setMenu(menu==='camera'?null:'camera')}><Crosshair size={18}/></button>
          {menu==='camera' && <div className="tc-popover tc-popover-right">
            {presets.map(preset=><button type="button" key={preset.id} onClick={()=>{viewer.current?.preset(preset.id);setMenu(null);}}>{preset.label}</button>)}
            {selected && <button type="button" onClick={()=>{viewer.current?.focusAsset(selected);setMenu(null);}}>Equipment close-up</button>}
          </div>}
        </div>
        <button type="button" aria-label="Toggle scene labels" aria-pressed={labels} title="Scene labels" onClick={()=>setLabels(!labels)} disabled={failed}><Stack size={17}/></button>
        <button type="button" aria-label={full||expanded?'Exit fullscreen':'Enter fullscreen'} title={full||expanded?'Exit fullscreen':'Fullscreen'} onClick={fullscreen}>{full||expanded?<ArrowsIn size={17}/>:<ArrowsOut size={17}/>}</button>
      </div>
    </div>
    {ready && !failed && labels && <div className="tc-pins" aria-label="Scene labels">
      {pinList.map(pin=>{
        const state=pin.asset?snapshot.readings[pin.asset]?.status:'normal';
        return <button type="button" key={pin.id} ref={element=>{if(element)pins.current.set(pin.id,element);else pins.current.delete(pin.id);}}
          className={`tc-pin tc-${state}${selected===pin.id?' is-selected':''}`} data-pin={pin.id}
          aria-label={byId.has(pin.id)?`Inspect ${byId.get(pin.id)!.name} ${pin.id}`:`Open ${pin.label}`} onClick={()=>onPick(pin.id)}>
          <i/><span>{pin.label}{state!=='normal' && <small>{state==='warning'?'Warning':'Offline'}</small>}</span>
        </button>;
      })}
    </div>}
    <div className="tc-scene-bottom">
      <div className="tc-map-caption"><GlobeHemisphereWest size={15}/><span>{view==='campus'?'Northport industrial campus':zones[view].code}</span></div>
      <div className="tc-zoom">
        <button type="button" aria-label="Zoom out" onClick={()=>viewer.current?.zoom(1.18)} disabled={failed}><Minus size={17}/></button>
        <button type="button" aria-label="Zoom in" onClick={()=>viewer.current?.zoom(.85)} disabled={failed}><Plus size={17}/></button>
      </div>
    </div>
  </section>;
}
