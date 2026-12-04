import { Check, CaretDown, ArrowRight, Cube, CornersOut, CornersIn, ArrowsClockwise, ArrowCounterClockwise, Minus, Plus, SteeringWheel, Car, Sun, Waves, Moon, Stack, Headlights, ShareNetwork, FloppyDisk, VirtualReality, Target, X } from '@phosphor-icons/react';
import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { aeroStyles, ambient, calipers, colors, displays, environments, finishes, paints, ranges, rimFinishes, seatInserts, seatMaterials, steeringTrims, trims, wheels, type Configuration, type Features, type RangeField, type Tab, type View, type Wheel } from './configuration';
import { wheelArtwork } from './wheel-artwork';

export const tabs: readonly {id:Tab;label:string}[]=[
  {id:'showroom',label:'Showroom'}, {id:'exterior',label:'Exterior'}, {id:'wheels',label:'Wheels'},
  {id:'interior',label:'Cockpit'}, {id:'engineering',label:'Engineering'}, {id:'summary',label:'Summary'},
];
const titleCase=(value:string)=>value.charAt(0).toUpperCase()+value.slice(1);

export function Field({title,value,children}:{title:string;value?:string;children:ReactNode}) {
  return <fieldset className="motor-field">
    <legend>{title}{value&&<span>{value}</span>}</legend>
    {children}
  </fieldset>;
}

export function Choices<T extends string>({items,value,onChange}:{items:Record<T,string>;value:T;onChange(value:T):void}) {
  return <div className="motor-choices">{(Object.keys(items) as T[]).map(id=><button type="button" key={id} aria-pressed={value===id} onClick={()=>onChange(id)}>{items[id]}</button>)}</div>;
}

export function Chips<T extends string>({items,labels,value,onChange,type='round'}:{
  items:Record<T,string>;labels?:Record<T,string>;value:T;onChange(value:T):void;type?:'round'|'paint'|'swatch';
}) {
  return <div className={`motor-chips motor-chips-${type}`}>{(Object.keys(items) as T[]).map(key=>{
    const label=labels?.[key]||titleCase(key);
    return <button type="button" key={key} aria-pressed={key===value} aria-label={label} title={label} onClick={()=>onChange(key)}>
      <span className="motor-chip-sample" style={{'--chip':items[key]} as CSSProperties}>{key===value&&<Check size={15} weight="bold"/>}</span>
      {type!=='round'&&<span>{label}</span>}
    </button>;
  })}</div>;
}

export function Toggle({label,detail,enabled,onChange}:{label:string;detail?:string;enabled:boolean;onChange(value:boolean):void}) {
  return <label className="motor-switch-row"><span>{label}{detail&&<small>{detail}</small>}</span><input type="checkbox" checked={enabled} onChange={event=>onChange(event.target.checked)}/><i aria-hidden="true"/></label>;
}

const paintLabels=Object.fromEntries(Object.entries(paints).map(([id,item])=>[id,item.label])) as Record<keyof typeof paints,string>;
const paintColors=Object.fromEntries(Object.entries(paints).map(([id,item])=>[id,item.chip])) as Record<keyof typeof paints,string>;
const finishLabels=Object.fromEntries(Object.entries(finishes).map(([id,item])=>[id,item.label])) as Record<keyof typeof finishes,string>;
const rimLabels=Object.fromEntries(Object.entries(rimFinishes).map(([id,item])=>[id,item.label])) as Record<keyof typeof rimFinishes,string>;
const rimColors=Object.fromEntries(Object.entries(rimFinishes).map(([id,item])=>[id,item.color])) as Record<keyof typeof rimFinishes,string>;

function millimetres(value: number) {
  return value < 0 ? `−${Math.abs(value)} mm` : `${value > 0 ? '+' : ''}${value} mm`;
}

function TuningRange({ setting, label, value, change }: {
  setting: RangeField; label: string; value: number; change(value: number): void;
}) {
  const limits = ranges[setting];
  const formatted = setting === 'ambientLevel' || setting === 'tintLevel' ? `${value}%` : millimetres(value);
  return <label className="motor-tuning-range">
    <span>{label}<output>{formatted}</output></span>
    <input type="range" {...limits} value={value} aria-label={label} aria-valuetext={formatted} onChange={event=>change(event.target.valueAsNumber)}/>
  </label>;
}

export function LoadPanel({title, detail, progress, cover=false}: {
  title:string; detail:string; progress?:number | null; cover?:boolean;
}) {
  const amount = typeof progress === 'number' && progress > 0 ? Math.round(progress * 100) : undefined;
  return <div className={`motor-loading${cover ? ' motor-loading-cover' : ''}`} role="status" aria-live="polite">
    <div className="motor-loader" data-indeterminate={amount === undefined}>
      <span className="motor-loader-gauge" aria-hidden="true"><i/></span>
      <div className="motor-loader-copy">
        {cover && <span className="motor-loader-brand">MOTOR <b>01</b></span>}
        <strong>{title}</strong>
        <span>{detail}</span>
        <div className="motor-loader-line" aria-hidden="true"><i style={amount === undefined ? undefined : {width:`${amount}%`}}/></div>
        {amount !== undefined && <span className="motor-loader-percentage" aria-hidden="true">{amount}%</span>}
      </div>
    </div>
  </div>;
}

type Edit=<K extends keyof Configuration>(key:K,value:Configuration[K])=>void;
interface PanelProps {
  tab:Exclude<Tab,'showroom'>;
  config:Configuration;
  edit:Edit;
  features:Features;
  setFeature:<K extends keyof Features>(key:K,value:Features[K])=>void;
  view:View;
  onView(view:View):void;
  go(tab:Tab):void;
  graphics:'auto'|'quality'|'performance';
  setGraphics(value:'auto'|'quality'|'performance'):void;
  save():void;
  share():void;
  reset():void;
  collapsed:boolean;
  setCollapsed():void;
}

function WheelChoices({selection,change}:{selection:Wheel;change(value:Wheel):void}) {
  const images=useMemo(()=>Object.fromEntries((Object.keys(wheels) as Wheel[]).map(id=>[id,wheelArtwork(id)])),[]);
  return <div className="motor-wheels">{(Object.keys(wheels) as Wheel[]).map(id=><button type="button" key={id} aria-pressed={id===selection} onClick={()=>change(id)}>
    <span><img src={images[id]} alt="" width="90" height="90"/>{id===selection&&<Check size={13} weight="bold"/>}</span>
    <strong>{wheels[id].label}</strong><small>{wheels[id].note}</small>
  </button>)}</div>;
}

export function Panel({tab,config,edit,features,setFeature,view,onView,go,graphics,setGraphics,save,share,reset,collapsed,setCollapsed}:PanelProps) {
  const names={exterior:'Exterior',wheels:'Wheels',interior:'Cockpit',engineering:'Engineering',summary:'Your configuration'};
  const next: {to:Tab; label:string} | null = tab === 'exterior' ? {to:'wheels', label:'Tune wheels'} : tab === 'wheels' ? {to:'interior', label:'Tune cockpit'} :
    tab === 'interior' || tab === 'engineering' ? {to:'summary', label:'Review build'} : null;
  return <aside className={`motor-panel${collapsed?' is-collapsed':''}`} aria-label={names[tab]}>
    <header className="motor-panel-header">
      <div><p>GR Supra A90</p><h1>{names[tab]}</h1></div>
      <button className="motor-icon motor-collapse" type="button" aria-label={collapsed?'Expand configuration':'Collapse configuration'} aria-expanded={!collapsed} onClick={setCollapsed}><CaretDown size={18}/></button>
    </header>
    <div className="motor-panel-scroll" key={tab}>
      {tab==='exterior'&&<>
        <Field title="Paint" value={paints[config.paint].label}><Chips type="paint" items={paintColors} labels={paintLabels} value={config.paint} onChange={value=>edit('paint',value)}/></Field>
        <Field title="Finish"><Choices items={finishLabels} value={config.finish} onChange={value=>edit('finish',value)}/></Field>
        <Field title="Exterior trim">
          <Toggle label="Carbon fiber trim" detail="Splitter, sills and diffuser" enabled={config.carbon} onChange={value=>edit('carbon',value)}/>
          <Toggle label="Privacy glass" enabled={config.tint} onChange={value=>edit('tint',value)}/>
          {config.tint && <TuningRange setting="tintLevel" label="Side and rear tint" value={config.tintLevel} change={value=>edit('tintLevel', value)}/>}
        </Field>
        <Field title="Rear aero" value={aeroStyles[config.aero]}><Choices items={aeroStyles} value={config.aero} onChange={value=>{edit('aero',value);onView('rear');}}/></Field>
        <Field title="Lighting">
          <Toggle label="Headlights" enabled={features.headlights} onChange={value=>setFeature('headlights',value)}/>
          <Toggle label="Taillights" enabled={features.taillights} onChange={value=>setFeature('taillights',value)}/>
        </Field>
      </>}
      {tab==='wheels'&&<>
        <Field title="Wheel design" value={wheels[config.wheel].label}><WheelChoices selection={config.wheel} change={value=>edit('wheel',value)}/></Field>
        <Field title="Rim finish" value={rimLabels[config.rimFinish]}><Chips items={rimColors} labels={rimLabels} value={config.rimFinish} onChange={value=>edit('rimFinish',value)}/></Field>
        <Field title="Brake calipers" value={titleCase(config.caliper)}><Chips items={calipers} value={config.caliper} onChange={value=>edit('caliper',value)}/></Field>
        <Field title="Stance">
          <TuningRange setting="rideHeight" label="Ride height" value={config.rideHeight} change={value=>edit('rideHeight',value)}/>
          <TuningRange setting="frontOffset" label="Front offset per side" value={config.frontOffset} change={value=>edit('frontOffset',value)}/>
          <TuningRange setting="rearOffset" label="Rear offset per side" value={config.rearOffset} change={value=>edit('rearOffset',value)}/>
        </Field>
        <Field title="Camera"><Choices<'wheel'|'showroom'> items={{wheel:'Wheel detail',showroom:'Whole vehicle'}} value={view==='wheel'?'wheel':'showroom'} onChange={onView}/></Field>
      </>}
      {tab==='interior'&&<>
        <Field title="Upholstery" value={titleCase(config.upholstery)}><Chips type="swatch" items={colors} value={config.upholstery} onChange={value=>edit('upholstery',value)}/></Field>
        <Field title="Seat material"><Choices items={seatMaterials} value={config.seat} onChange={value=>edit('seat',value)}/></Field>
        <Field title="Seat inserts"><Choices items={seatInserts} value={config.inserts} onChange={value=>edit('inserts',value)}/></Field>
        <Field title="Steering wheel grip"><Choices items={steeringTrims} value={config.steering} onChange={value=>edit('steering',value)}/></Field>
        <Field title="Cabin trim"><Choices items={trims} value={config.trim} onChange={value=>edit('trim',value)}/></Field>
        <Field title="Infotainment"><Choices items={displays} value={config.display} onChange={value=>edit('display',value)}/></Field>
        <Field title="Ambient lighting" value={titleCase(config.ambient)}>
          <Chips items={ambient} value={config.ambient} onChange={value=>edit('ambient',value)}/>
          {config.ambient !== 'off' && <TuningRange setting="ambientLevel" label="Cabin brightness" value={config.ambientLevel} change={value=>edit('ambientLevel',value)}/>}
        </Field>
      </>}
      {tab==='engineering'&&<>
        <Field title="Exploded view" value={features.exploded?`${Math.round(features.exploded*100)}%`:'Assembled'}>
          <label className="motor-range"><Stack size={18}/><input type="range" min="0" max="100" value={Math.round(features.exploded*100)} onChange={event=>{setFeature('exploded',Number(event.target.value)/100);if(view!=='exploded')onView('exploded');}} aria-label="Exploded view separation"/><Cube size={18}/></label>
          <p>Separate the body, cabin, wheels and underbody with the slider.</p>
        </Field>
        <Field title="Opening panels">
          <Toggle label="Left door" enabled={features.left} onChange={value=>setFeature('left',value)}/>
          <Toggle label="Right door" enabled={features.right} onChange={value=>setFeature('right',value)}/>
          <Toggle label="Front bonnet" enabled={features.bonnet} onChange={value=>setFeature('bonnet',value)}/>
          <Toggle label="Rear compartment" enabled={features.boot} onChange={value=>setFeature('boot',value)}/>
        </Field>
        <Field title="Vehicle dimensions">
          <dl className="motor-data"><div><dt>Layout</dt><dd>Front-engine, rear-wheel drive</dd></div><div><dt>Length</dt><dd>4.38 m</dd></div><div><dt>Width</dt><dd>1.85 m</dd></div><div><dt>Wheelbase</dt><dd>2.47 m</dd></div></dl>
        </Field>
        <Field title="Graphics quality"><Choices items={{auto:'Adaptive',performance:'Performance',quality:'High'}} value={graphics} onChange={setGraphics}/></Field>
      </>}
      {tab==='summary'&&<>
        <Field title="Exterior"><dl className="motor-data"><div><dt>Paint</dt><dd>{paints[config.paint].label}</dd></div><div><dt>Finish</dt><dd>{finishes[config.finish].label}</dd></div><div><dt>Rear aero</dt><dd>{aeroStyles[config.aero]}</dd></div><div><dt>Carbon fiber</dt><dd>{config.carbon?'Selected':'Standard trim'}</dd></div><div><dt>Glass</dt><dd>{config.tint?`${config.tintLevel}% tint`:'Standard'}</dd></div></dl></Field>
        <Field title="Wheels and stance"><dl className="motor-data"><div><dt>Wheels</dt><dd>{wheels[config.wheel].label}</dd></div><div><dt>Rim finish</dt><dd>{rimLabels[config.rimFinish]}</dd></div><div><dt>Calipers</dt><dd>{titleCase(config.caliper)}</dd></div><div><dt>Ride height</dt><dd>{millimetres(config.rideHeight)}</dd></div><div><dt>Front / rear offset</dt><dd>{millimetres(config.frontOffset)} / {millimetres(config.rearOffset)}</dd></div></dl></Field>
        <Field title="Cockpit"><dl className="motor-data"><div><dt>Upholstery</dt><dd>{titleCase(config.upholstery)}</dd></div><div><dt>Seat material</dt><dd>{seatMaterials[config.seat]}</dd></div><div><dt>Seat inserts</dt><dd>{seatInserts[config.inserts]}</dd></div><div><dt>Steering grip</dt><dd>{steeringTrims[config.steering]}</dd></div><div><dt>Trim</dt><dd>{trims[config.trim]}</dd></div><div><dt>Display</dt><dd>{displays[config.display]}</dd></div><div><dt>Ambient lighting</dt><dd>{config.ambient==='off'?'Off':`${titleCase(config.ambient)} · ${config.ambientLevel}%`}</dd></div></dl></Field>
        <div className="motor-summary-actions">
          <button type="button" className="motor-primary" onClick={save}><FloppyDisk size={17}/>Save configuration</button>
          <button type="button" className="motor-secondary" onClick={share}><ShareNetwork size={17}/>Share configuration</button>
          <button type="button" className="motor-text" onClick={reset}><ArrowCounterClockwise size={15}/>Reset configuration</button>
        </div>
      </>}
    </div>
    {next && <div className="motor-panel-footer"><button className="motor-primary motor-next" onClick={()=>go(next.to)}>{next.label}<ArrowRight size={18}/></button></div>}
  </aside>;
}

export function GarageDock({tab,config,edit,features,setFeature,fullscreen,expand,view,onView,zoom,openXR}:{
  tab:Tab;config:Configuration;edit:Edit;features:Features;setFeature:PanelProps['setFeature'];
  fullscreen:boolean;expand():void;view:View;onView(view:View):void;zoom(amount:number):void;openXR(mode:'ar'|'vr'):void;
}){
  const environmentIcons={signature:Sun,riviera:Waves,night:Moon};
  const cabin = tab==='interior';
  return <div className="motor-dock">
    <div className="motor-env" role="group" aria-label="Environments">{(Object.keys(environments) as (keyof typeof environments)[]).map(id=>{
      const Icon=environmentIcons[id];return <button type="button" key={id} aria-pressed={config.environment===id} aria-label={environments[id].title} onClick={()=>edit('environment',id)}><Icon size={16}/><span>{environments[id].label}</span></button>;
    })}</div>
    <div className="motor-view-controls" role="group" aria-label="Camera controls">
      {cabin?<>
        <button type="button" aria-pressed={view==='driver'} onClick={()=>onView('driver')}><SteeringWheel size={17}/> Driver</button>
        <button type="button" aria-pressed={view==='passenger'} onClick={()=>onView('passenger')}>Passenger</button>
        <button type="button" aria-pressed={view==='dash'} onClick={()=>onView('dash')}>Dash</button>
        <button type="button" aria-label="Exterior camera" title="Exterior camera" onClick={()=>onView('showroom')}><Car size={18}/></button>
      </>:<>
        <button type="button" className="motor-icon" aria-label="Zoom out" title="Zoom out" onClick={()=>zoom(1.17)}><Minus size={17}/></button>
        <button type="button" aria-label="360-degree presentation" aria-pressed={features.turntable} onClick={()=>setFeature('turntable',!features.turntable)}><ArrowsClockwise size={17}/><span>360°</span></button>
        <button type="button" className="motor-icon" aria-label="Zoom in" title="Zoom in" onClick={()=>zoom(.855)}><Plus size={17}/></button>
        <button type="button" className="motor-icon" aria-label="Reset camera" title="Reset camera" onClick={()=>onView(tab==='wheels'?'wheel':'showroom')}><ArrowCounterClockwise size={16}/></button>
      </>}
    </div>
    <div className="motor-xr-tools">
      <button type="button" aria-label="View in AR" onClick={()=>openXR('ar')}><Target size={17}/><span>View in AR</span></button>
      <button type="button" aria-label="Explore in VR" onClick={()=>openXR('vr')}><VirtualReality size={18}/><span>Explore in VR</span></button>
      <button type="button" className="motor-icon" aria-label={fullscreen?'Exit fullscreen':'Fullscreen'} onClick={expand}>{fullscreen?<CornersIn size={18}/>:<CornersOut size={18}/>}</button>
    </div>
  </div>;
}

export function CameraAngles({view,onView,features,toggleLights}:{view:View;onView(view:View):void;features:Features;toggleLights():void}){
  return <div className="motor-angles" role="group" aria-label="Exterior camera angles">
    {(['front','side','rear'] as const).map(angle=><button type="button" key={angle} aria-pressed={view===angle} onClick={()=>onView(angle)}>{titleCase(angle)}</button>)}
    <button type="button" aria-label="Headlights" title="Headlights" aria-pressed={features.headlights} onClick={toggleLights}><Headlights size={17}/></button>
  </div>;
}

export function CloseButton({onClick}:{onClick():void}) {
  return <button type="button" className="motor-icon" aria-label="Close" onClick={onClick}><X size={22}/></button>;
}
