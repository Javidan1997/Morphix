import { Pulse, ArrowUpRight, Bell, ChartBar, Cube, GridFour, Question, Stack, Wrench, X } from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { byId, campusPins, zones, type ZoneId } from './catalog';
import { clock, date } from './charts';
import { AnalyticsPage, EventTimeline, EventsPage, Inspector, Kpis, MaintenancePage, TelemetryPanel } from './panels';
import { advance, createIncidentReplay, createSimulation, INCIDENT_ASSET, INCIDENT_STAGE_MS, incidentStages, setScenario, TICK_MS, type Snapshot } from './telemetry';
import { Viewport } from './Viewport';

const nav = [
  { id:'overview',title:'Overview',heading:'Facility overview',icon:GridFour,description:'Northport · Smart manufacturing & logistics campus' },
  { id:'assets',title:'Assets',heading:'Asset inspection',icon:Cube,description:'Explore buildings and inspect individual equipment.' },
  { id:'events',title:'Live events',heading:'Live event monitoring',icon:Pulse,description:'Equipment status, anomalies and recent production updates.' },
  { id:'analytics',title:'Analytics',heading:'Historical analytics',icon:ChartBar,description:'Compare equipment performance over time.' },
  { id:'maintenance',title:'Maintenance',heading:'Maintenance history',icon:Wrench,description:'Explore scheduled maintenance and past equipment service.' },
] as const;
type Page=typeof nav[number]['id'];
type Replay = { snapshots: readonly Snapshot[]; stage: number; playing: boolean; returnHash: string };

function route(){
  const [name,detail]=location.hash.replace(/^#/,'').split('/');
  const page=nav.some(item=>item.id===name)?name as Page:'overview';
  const asset=byId.get(detail);
  const zone=asset?.zone ?? (Object.hasOwn(zones,detail)?detail as ZoneId:'warehouse');
  return {page,zone,asset};
}

export function TwinCore(){
  const [state,setState]=useState(route);
  const [liveSnapshot,setLiveSnapshot]=useState(createSimulation);
  const [replay,setReplay]=useState<Replay|null>(null);
  const replayPrimary=useRef<HTMLButtonElement>(null);
  const launchReplay=useRef<HTMLButtonElement>(null);
  const moveFocus=useRef(false);
  const snapshot=replay?.snapshots[replay.stage] ?? liveSnapshot;
  const dialog=useRef<HTMLDialogElement>(null);
  const {page,asset,zone}=state;
  const config=nav.find(item=>item.id===page)!;
  const now=snapshot.epoch+snapshot.tick*TICK_MS;
  const alerts=Object.values(snapshot.readings).filter(reading=>reading.status!=='normal').length;

  useEffect(()=>{
    const interval=window.setInterval(()=>setLiveSnapshot(advance),TICK_MS);
    const read=()=>setState(route());
    window.addEventListener('hashchange',read);
    return ()=>{window.clearInterval(interval);window.removeEventListener('hashchange',read);};
  },[]);
  useEffect(()=>{
    document.title=`TWINCORE — ${config.heading} | Configuro`;
  },[config.heading]);

  useEffect(()=>{
    if(!replay?.playing) return;
    const timer=window.setTimeout(()=>{
      setReplay(current=>current?.playing ? advanceReplay(current,true) : current);
    }, INCIDENT_STAGE_MS);
    return ()=>window.clearTimeout(timer);
  },[replay]);
  useEffect(()=>{
    if(!moveFocus.current) return;
    const control=replay ? replayPrimary.current : launchReplay.current;
    if(control){control.focus({preventScroll:true});moveFocus.current=false;}
  },[Boolean(replay),page]);

  function advanceReplay(current:Replay,playing:boolean):Replay {
    const stage=Math.min(current.stage+1,incidentStages.length-1);
    return {...current,stage,playing:playing&&stage<incidentStages.length-1};
  }
  function startReplay(){
    moveFocus.current=true;
    setReplay({snapshots:createIncidentReplay(Date.now()),stage:0,playing:true,returnHash:location.hash});
    go('assets',INCIDENT_ASSET);
  }
  function exitReplay(){
    if(!replay) return;
    moveFocus.current=replay.returnHash==='' || replay.returnHash==='#overview';
    location.hash=replay.returnHash;
    setReplay(null);
  }

  function go(next:Page,detail?:string) {
    location.hash=detail?`${next}/${detail}`:next;
  }
  function inspect(id:string){go('assets',id);}
  function pick(id:string) {
    const pin=campusPins.find(item=>item.id===id);
    if(page==='overview' && pin) inspect(pin.asset??pin.zone);
    else if(byId.has(id)) inspect(id);
  }

  return <div className="tc-app">
    <a className="tc-skip" href="#tc-main" onClick={event=>{event.preventDefault();document.getElementById('tc-main')?.focus();}}>Skip to main content</a>
    <header className="tc-header">
      <a className="tc-brand" href="#overview" aria-label="TWINCORE overview"><span className="tc-brand-mark"><Stack size={29} weight="duotone"/></span>TWINCORE</a>
      <div className="tc-header-context"><span>Industrial Digital Twin</span><b>·</b><span>Smart Manufacturing & Logistics Campus</span></div>
      <span className={`tc-live${replay?' tc-live-replay':''}`}><i/> {replay?'REPLAY':'LIVE'} <b>·</b> SIMULATED DATA</span>
      <time className="tc-header-time" dateTime={new Date(now).toISOString()}>{date(now)} <strong>{clock(now)}</strong></time>
      <div className="tc-header-actions">
        <button className="tc-icon-button tc-notification" type="button" aria-label={`Live events, ${alerts} active alerts`} onClick={()=>go('events')}><Bell size={20}/>{alerts>0&&<i/>}</button>
        <button className="tc-icon-button" type="button" aria-label="Help and camera shortcuts" onClick={()=>dialog.current?.showModal()}><Question size={21}/></button>
      </div>
    </header>
    <div className="tc-shell">
      <nav className="tc-nav" aria-label="Digital twin pages">
        <div className="tc-nav-links">{nav.map(({id,title,icon:Icon})=><a key={id} href={id==='assets'?'#assets/CV-204':`#${id}`} aria-current={page===id?'page':undefined}><Icon size={19} weight={page===id?'duotone':'regular'}/><span>{title}</span></a>)}</div>
        <a className="tc-return" href="/shopify-templates"><ArrowUpRight size={15}/><span>Configuro<br/><small>Template gallery</small></span></a>
      </nav>
      <main id="tc-main" tabIndex={-1} className={`tc-main tc-page-${page}`}>
        <div className="tc-page-heading">
          <div>{page==='assets'&&<div className="tc-breadcrumb"><a href="#overview">Overview</a><span>›</span><span>Assets</span><span>›</span><span>{zones[zone].short}</span>{asset&&<><span>›</span><span>{asset.id}</span></>}</div>}
          <h1>{page==='assets'?(asset?`${asset.id} — ${asset.name}`:zones[zone].name):config.heading}</h1>
          <p>{page==='assets'?zones[zone].detail:config.description}</p></div>
          {page==='overview'&&<span className="tc-site-id"><i/> Site NP–01</span>}
        </div>
        {replay ? <section className="tc-panel tc-replay" aria-label="Simulated incident replay">
          <div><span className="tc-replay-kicker">CV-211 · SIMULATED INCIDENT REPLAY</span>
            <div aria-live="polite" aria-atomic="true">
              <h2>{incidentStages[replay.stage].title}</h2><p>{incidentStages[replay.stage].description}</p>
            </div>
          </div>
          <div className="tc-replay-controls">
            <button className="tc-button" ref={replayPrimary} type="button" onClick={()=>setReplay(current=>current ? current.stage===incidentStages.length-1
              ? {...current,stage:0,playing:true} : {...current,playing:!current.playing} : current)}>
              {replay.stage===incidentStages.length-1?'Play again':replay.playing?'Pause':'Resume'}
            </button>
            <button className="tc-button" type="button" disabled={replay.stage===incidentStages.length-1} onClick={()=>setReplay(current=>current ? advanceReplay(current,false):current)}>Next stage</button>
            <button className="tc-button" type="button" onClick={exitReplay}>Exit replay</button>
          </div>
        </section> : page==='overview'&&<section className="tc-panel tc-replay" aria-label="Incident replay preview">
          <div><span className="tc-replay-kicker">GUIDED DEMO · SIMULATED</span><h2>What happens when a conveyor stops?</h2>
            <p>Watch CV-211 go offline and recover. See the equipment, telemetry and event log update together.</p></div>
          <button className="tc-button tc-replay-launch" ref={launchReplay} type="button" onClick={startReplay}>Start incident replay</button>
        </section>}
        {(page==='overview'||page==='assets') ? <div className="tc-live-workspace">
          {page==='overview'&&<Kpis snapshot={snapshot} onEvents={()=>go('events')}/>}
          <div className="tc-workspace-grid">
            <Viewport view={page==='overview'?'campus':zone} selected={asset?.id} snapshot={snapshot} onPick={pick}
              onView={view=>view==='campus'?go('overview'):inspect(view)}/>
            {page==='overview'?<TelemetryPanel snapshot={snapshot}/>:<Inspector snapshot={snapshot} asset={asset} zone={zone} onAsset={inspect}
              onHistory={()=>go('maintenance',asset?.id)} onEvents={()=>go('events')}/>}
          </div>
          <EventTimeline events={snapshot.events} onEvents={()=>go('events')}/>
        </div> : page==='events'?<EventsPage snapshot={snapshot} onAsset={inspect} scenarioDisabled={Boolean(replay)} onScenario={(id,status)=>{if(!replay)setLiveSnapshot(previous=>setScenario(previous,id,status));}}/>
          : page==='analytics'?<AnalyticsPage snapshot={snapshot} onAsset={inspect}/>
          : <MaintenancePage snapshot={snapshot} initialId={asset?.id} onAsset={inspect} key={asset?.id??'all'}/>}
      </main>
    </div>
    <dialog ref={dialog} className="tc-help" aria-labelledby="tc-help-title">
      <header><div><h2 id="tc-help-title">Explore TWINCORE</h2><p>Industrial digital twin · Simulated facility</p></div><form method="dialog"><button className="tc-icon-button" aria-label="Close help"><X size={20}/></button></form></header>
      <dl><div><dt>Orbit</dt><dd>Drag, or use the arrow keys with the scene focused.</dd></div><div><dt>Pan</dt><dd>Choose Pan camera, right-drag or move two fingers.</dd></div><div><dt>Zoom</dt><dd>Scroll, pinch, or use + and −.</dd></div><div><dt>Reset</dt><dd>Press Home or select Isometric in Camera presets.</dd></div><div><dt>Inspect</dt><dd>Select a building or equipment label, or use the Assets directory.</dd></div></dl>
      <p>All equipment, events and readings are simulated locally in your browser.</p>
    </dialog>
  </div>;
}
