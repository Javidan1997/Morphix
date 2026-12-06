import { Pulse, ArrowDownRight, ArrowRight, ArrowUpRight, BellRinging, CalendarBlank, Check, Clock, Cpu, Gauge, Lightning, ListBullets, MagnifyingGlass, Package, Pause, Play, Radio, Stack, Thermometer, Warning, Wrench } from '@phosphor-icons/react';
import { useState } from 'react';
import { byId, equipment, metrics, recentService, zones, type Equipment, type ZoneId } from './catalog';
import { Chart, clock, date, number } from './charts';
import { historyRanges, series, summary, type EventKind, type HistoryRange, type Metric, type Snapshot, type Status, type TwinEvent } from './telemetry';

const icons = { temperature:Thermometer,vibration:Pulse,power:Lightning,health:Gauge,throughput:Package,speed:Gauge };
const names = { info:'Info',warning:'Warning',offline:'Offline',recovery:'Recovery' };
export const statusNames = { normal:'Operational',warning:'Warning',offline:'Offline' };
const kindOptions = Object.keys(names) as EventKind[];
const format = (metric:Metric,value:number) => number(value,metric==='speed'||metric==='throughput'?0:1);

export function StatusTag({status}:{status:Status}) {
  return <span className={`tc-status tc-${status}`}><i/>{statusNames[status]}</span>;
}

export function Kpis({snapshot,onEvents}:{snapshot:Snapshot;onEvents():void}) {
  const totals=summary(snapshot.readings);
  const count=equipment.length;
  const records=[
    { name:'Assets online',value:totals.online,caption:`/ ${count}`,detail:`${number(totals.online/count*100,1)}%`,icon:Stack },
    { name:'Power demand',value:number(totals.power,1),caption:'kW',detail:'Campus total',icon:Lightning },
    { name:'Active alerts',value:totals.warning+totals.offline,caption:'',detail:`${totals.warning} warning · ${totals.offline} offline`,icon:Warning,action:onEvents,warning:totals.warning+totals.offline>0 },
    { name:'Data latency',value:168+(snapshot.tick*17)%36,caption:'ms',detail:'Simulated',icon:Radio },
  ];
  return <div className="tc-kpis">{records.map(({ name,value,caption,detail,icon:Icon,action,warning })=>{
    const inside=<><Icon className="tc-kpi-icon" size={25} weight="duotone"/><div><span className="tc-kpi-label">{name}</span><strong>{value}<small>{caption}</small></strong></div><span className="tc-kpi-detail">{detail}</span></>;
    return action?<button type="button" onClick={action} key={name} className={`tc-kpi tc-panel${warning?' tc-warning':''}`}>{inside}</button>
      :<div key={name} className="tc-kpi tc-panel">{inside}</div>;
  })}</div>;
}

export function TelemetryPanel({snapshot}:{snapshot:Snapshot}) {
  const totals=summary(snapshot.readings);
  return <aside className="tc-panel tc-telemetry" aria-label="Live telemetry">
    <header className="tc-panel-title"><Pulse size={17}/><h2>Live telemetry</h2><span className="tc-stream-dot"/></header>
    {(['temperature','power','throughput'] as const).map(metric=>{
      const Icon=icons[metric];
      return <section className="tc-telemetry-block" key={metric}>
        <div className="tc-measure-title"><Icon size={17}/><h3>{metric==='temperature'?'Avg. temperature':metrics[metric].label}</h3><strong>{format(metric,totals[metric])} <small>{metrics[metric].unit}</small></strong></div>
        <Chart points={series(snapshot,metric,'Live')} metric={metric}/>
      </section>;
    })}
  </aside>;
}

export function EventTimeline({events,onEvents}:{events:TwinEvent[];onEvents():void}) {
  const [filter,setFilter]=useState<'all'|EventKind>('all');
  const [paused,setPaused]=useState<TwinEvent[]|null>(null);
  const visible=(paused ?? events).filter(event=>filter==='all' || event.kind===filter).slice(0,5);
  return <section className="tc-panel tc-timeline">
    <header className="tc-panel-title">
      <ListBullets size={19}/><h2>Event timeline <small>(latest)</small></h2>
      <select value={filter} onChange={event=>setFilter(event.target.value as typeof filter)} aria-label="Timeline event type">
        <option value="all">All events</option>{kindOptions.map(kind=><option key={kind} value={kind}>{names[kind]}</option>)}
      </select>
      <button type="button" className="tc-icon-button" aria-label={paused?'Resume timeline':'Pause timeline'} onClick={()=>setPaused(paused?null:events)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>
      <button type="button" className="tc-icon-button" aria-label="Open all live events" onClick={onEvents}><ArrowUpRight size={15}/></button>
    </header>
    <div className="tc-timeline-row">
      {visible.length ? visible.map((event,index)=><article key={event.id+'-'+index} className={`tc-event tc-event-${event.kind}`}>
        <div><i/><time dateTime={new Date(event.time).toISOString()}>{clock(event.time)}</time><span>{names[event.kind]}</span></div>
        <p>{event.assetId} <b>·</b> {event.message}</p>
      </article>) : <p className="tc-empty">No matching events yet.</p>}
    </div>
  </section>;
}

function useAssets(zone?:ZoneId) {
  const [query,setQuery]=useState('');
  const filtered=equipment.filter(asset=>(!zone||zone===asset.zone) && `${asset.id} ${asset.name} ${zones[asset.zone].name}`.toLowerCase().includes(query.trim().toLowerCase()));
  return {query,setQuery,filtered};
}

export function AssetList({snapshot,onAsset,zone}:{snapshot:Snapshot;onAsset(id:string):void;zone?:ZoneId}) {
  const {query,setQuery,filtered}=useAssets(zone);
  return <div className="tc-assets-list">
    <label className="tc-search"><MagnifyingGlass size={17}/><input type="search" placeholder="Search equipment…" value={query} onChange={event=>setQuery(event.target.value)} aria-label="Search equipment"/></label>
    <div className="tc-asset-rows">
      {filtered.length ? filtered.map(asset=><button type="button" key={asset.id} onClick={()=>onAsset(asset.id)}>
        <Cpu size={19}/><span><strong>{asset.name}</strong><small>{asset.id} · {zones[asset.zone].short}</small></span><StatusTag status={snapshot.readings[asset.id].status}/><ArrowRight size={14}/>
      </button>) : <p className="tc-empty">No equipment matches this search.</p>}
    </div>
  </div>;
}

export function Inspector({snapshot,asset,zone,onAsset,onHistory,onEvents}:{snapshot:Snapshot;asset?:Equipment;zone:ZoneId;onAsset(id:string):void;onHistory():void;onEvents():void}) {
  const [search,setSearch]=useState(false);
  if(!asset || search) return <aside className="tc-panel tc-inspector">
    <header className="tc-panel-title"><Stack size={19}/><h2>Equipment directory</h2>{asset&&<button className="tc-text-button" onClick={()=>setSearch(false)}>Back to asset</button>}</header>
    <AssetList snapshot={snapshot} onAsset={id=>{setSearch(false);onAsset(id);}} zone={search?undefined:zone}/>
  </aside>;
  const reading=snapshot.readings[asset.id];
  const trend=asset.kind==='motor'?'speed':'temperature';
  const recent=snapshot.events.find(event=>event.assetId===asset.id && (event.kind==='warning'||event.kind==='offline'));
  return <aside className="tc-panel tc-inspector">
    <div className="tc-asset-heading"><div className="tc-asset-avatar"><Cpu size={26} weight="duotone"/></div>
      <div><h2>{asset.name} <span>{asset.id}</span></h2><p>{asset.reference}</p></div>
      <button type="button" aria-label="Search all equipment" title="Search assets" className="tc-icon-button" onClick={()=>setSearch(true)}><MagnifyingGlass size={17}/></button>
    </div>
    <div className="tc-inspector-status"><StatusTag status={reading.status}/><span>Updated {clock(snapshot.epoch+snapshot.tick*2000)}</span></div>
    <div className="tc-inspector-section"><h3>Telemetry <small>(real-time)</small></h3>
      <div className="tc-mini-metrics">{(['speed','temperature','vibration','power','health','throughput'] as const).map(metric=>{
        const Icon=icons[metric];
        return <div className="tc-mini-metric" key={metric}><Icon size={18}/><div><span>{metrics[metric].label}</span><strong>{format(metric,reading[metric])} <small>{metrics[metric].unit}</small></strong></div></div>;
      })}</div>
    </div>
    <div className="tc-inspector-section"><h3>{metrics[trend].label} <small>– live trend</small></h3>
      <Chart points={series(snapshot,trend,'Live',asset.id)} metric={trend} color={reading.status==='warning'?'amber':'teal'} labels={['−2 min','−90s','−60s','−30s','Now']}/>
    </div>
    {reading.status!=='normal' && <div className={`tc-anomaly tc-${reading.status}`}><Warning size={18}/><div><strong>{reading.status==='warning'?'Simulated anomaly detected':'Simulated equipment outage'}</strong><p>{recent?.message ?? statusNames[reading.status]}</p></div><button type="button" className="tc-icon-button" onClick={onEvents} aria-label="Open alert in live events"><ArrowUpRight size={15}/></button></div>}
    <div className="tc-inspector-section tc-service-mini">
      <header className="tc-panel-title"><Clock size={17}/><h3>Maintenance history</h3><button className="tc-text-button" onClick={onHistory}>View all</button></header>
      {recentService(asset,snapshot.epoch).map(entry=><div key={entry.id}><Wrench size={15}/><span>{entry.service}</span><time>{date(entry.date)}</time></div>)}
    </div>
  </aside>;
}

export function EventsPage({snapshot,onScenario,onAsset,scenarioDisabled=false}:{snapshot:Snapshot;onScenario(id:string,status:Status|'automatic'):void;onAsset(id:string):void;scenarioDisabled?:boolean}) {
  const [filter,setFilter]=useState<'all'|EventKind>('all');
  const [query,setQuery]=useState('');
  const [id,setId]=useState('CV-204');
  const [paused,setPaused]=useState<TwinEvent[]|null>(null);
  const visible=(paused ?? snapshot.events).filter(event=>(filter==='all'||event.kind===filter) &&
    `${event.assetId} ${event.message} ${byId.get(event.assetId)?.name}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="tc-secondary-grid">
    <section className="tc-panel tc-data-panel">
      <header><div><h2>Event stream</h2><p>Time-stamped equipment changes and operational alerts.</p></div><button className="tc-button" onClick={()=>setPaused(paused?null:snapshot.events)}>{paused?<Play size={16}/>:<Pause size={16}/>} {paused?'Resume feed':'Pause feed'}</button></header>
      <div className="tc-filters"><label className="tc-search"><MagnifyingGlass size={17}/><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search events…" aria-label="Search events"/></label>
        <select value={filter} onChange={event=>setFilter(event.target.value as typeof filter)} aria-label="Filter events by severity"><option value="all">All severities</option>{kindOptions.map(kind=><option key={kind} value={kind}>{names[kind]}</option>)}</select>
      </div>
      <div className="tc-table-wrap"><table><thead><tr><th>Time</th><th>Severity</th><th>Equipment</th><th>Event</th></tr></thead>
        <tbody>{visible.map((event,index)=><tr className={`tc-event-${event.kind}`} key={event.id+'-'+index}><td><time>{clock(event.time)}</time></td><td><span className="tc-event-badge"><i/>{names[event.kind]}</span></td><td><button className="tc-text-button" type="button" onClick={()=>onAsset(event.assetId)}>{event.assetId}</button></td><td>{event.message}</td></tr>)}</tbody>
      </table>{!visible.length && <p className="tc-empty">No events match these filters.</p>}</div>
    </section>
    <aside className="tc-panel tc-data-panel tc-scenario">
      <header><div><h2>Simulation scenarios</h2><p>Set an equipment state to see the campus, alerts and metrics respond.</p></div><BellRinging size={21}/></header>
      <label>Equipment<select disabled={scenarioDisabled} value={id} onChange={event=>setId(event.target.value)}>{equipment.map(asset=><option key={asset.id} value={asset.id}>{asset.id} · {asset.name}</option>)}</select></label>
      <label>Operating state<select disabled={scenarioDisabled} value={snapshot.overrides[id]??'automatic'} onChange={event=>onScenario(id,event.target.value as Status|'automatic')}>
        <option value="automatic">Automatic cycle</option><option value="normal">Operational</option><option value="warning">Warning</option><option value="offline">Offline</option>
      </select></label>
      <div className="tc-scenario-current"><span>Current state</span><StatusTag status={snapshot.readings[id].status}/></div>
      <p className="tc-simulation-note"><Check size={16}/> {scenarioDisabled?'Exit replay to change the simulation.':'Changes apply to the simulation only.'}</p>
    </aside>
  </div>;
}

const axis = { Live:['−2 min','−90s','−60s','−30s','Now'], '15m':['−15 min','−11m','−7m','−4m','Now'], '1h':['−1 hour','−45 min','−30 min','−15 min','Now'], '24h':['−24h','−18h','−12h','−6h','Now'] };

export function AnalyticsPage({snapshot,onAsset}:{snapshot:Snapshot;onAsset(id:string):void}) {
  const [range,setRange]=useState<HistoryRange>('24h');
  const [metric,setMetric]=useState<Metric>('power');
  const [id,setId]=useState('');
  const points=series(snapshot,metric,range,id||undefined);
  const values=points.map(value=>value.value);
  const average=values.reduce((total,v)=>total+v,0)/values.length;
  const change=values.at(-1)!-values[0];
  return <>
    <section className="tc-panel tc-data-panel tc-analytics">
      <header><div><h2>Historical analytics</h2><p>Compare simulated performance across equipment and time ranges.</p></div>
        <div className="tc-range" role="group" aria-label="Analytics period">{(Object.keys(historyRanges) as HistoryRange[]).map(value=><button key={value} type="button" aria-pressed={range===value} onClick={()=>setRange(value)}>{value}</button>)}</div>
      </header>
      <div className="tc-filters">
        <label>Equipment<select value={id} onChange={event=>{setId(event.target.value);if (!event.target.value && metric==='speed')setMetric('power');}}><option value="">All equipment</option>{equipment.map(asset=><option key={asset.id} value={asset.id}>{asset.id} · {asset.name}</option>)}</select></label>
        <label>Metric<select value={metric} onChange={event=>setMetric(event.target.value as Metric)}>{(Object.keys(metrics) as Metric[]).filter(key=>key!=='speed'||id).map(key=><option key={key} value={key}>{metrics[key].label}</option>)}</select></label>
      </div>
      <div className="tc-analytics-stats"><div><span>Latest</span><strong>{format(metric,values.at(-1)!)} <small>{metrics[metric].unit}</small></strong></div>
        <div><span>Period average</span><strong>{format(metric,average)} <small>{metrics[metric].unit}</small></strong></div>
        <div><span>Period change</span><strong>{change<0?<ArrowDownRight size={19}/>:<ArrowUpRight size={19}/>} {format(metric,change)} <small>{metrics[metric].unit}</small></strong></div></div>
      <Chart points={points} metric={metric} labels={axis[range]} large/>
    </section>
    <section className="tc-panel tc-data-panel tc-analytics-assets">
      <header><div><h2>Equipment breakdown</h2><p>Current readings and operating status.</p></div></header>
      <div className="tc-table-wrap"><table><thead><tr><th>Equipment</th><th>Area</th><th>Status</th><th>Temperature</th><th>Power</th><th>Machine health</th></tr></thead>
        <tbody>{equipment.map(asset=>{
          const reading=snapshot.readings[asset.id];
          return <tr key={asset.id}><td><button className="tc-text-button" onClick={()=>onAsset(asset.id)}>{asset.id} · {asset.name}</button></td>
            <td>{zones[asset.zone].short}</td><td><StatusTag status={reading.status}/></td><td>{reading.temperature.toFixed(1)} °C</td><td>{reading.power.toFixed(1)} kW</td><td>{reading.health.toFixed(1)}%</td></tr>;
        })}</tbody>
      </table></div>
    </section>
  </>;
}

export function MaintenancePage({snapshot,initialId,onAsset}:{snapshot:Snapshot;initialId?:string;onAsset(id:string):void}) {
  const [id,setId]=useState(initialId||'');
  const [query,setQuery]=useState('');
  const [expanded,setExpanded]=useState('');
  const entries=equipment.filter(asset=>!id||asset.id===id).flatMap(asset=>recentService(asset,snapshot.epoch))
    .filter(entry=>`${entry.asset.id} ${entry.service} ${entry.technician}`.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b)=>b.date-a.date);
  return <section className="tc-panel tc-data-panel">
    <header><div><h2>Service records</h2><p>Simulated inspections and preventive maintenance.</p></div><Wrench size={21}/></header>
    <div className="tc-filters">
      <label className="tc-search"><MagnifyingGlass size={17}/><input type="search" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search service records…" aria-label="Search service records"/></label>
      <select aria-label="Filter maintenance by equipment" value={id} onChange={event=>setId(event.target.value)}><option value="">All equipment</option>{equipment.map(asset=><option key={asset.id} value={asset.id}>{asset.id} · {asset.name}</option>)}</select>
    </div>
    <div className="tc-service-records">{entries.map(entry=><article key={entry.id}>
      <button className="tc-service-summary" type="button" aria-expanded={expanded===entry.id} onClick={()=>setExpanded(expanded===entry.id?'':entry.id)}>
        <Wrench size={18}/><span><strong>{entry.service}</strong><small>{entry.asset.id} · {entry.asset.name}</small></span><time><CalendarBlank size={15}/>{date(entry.date)}</time><ArrowRight size={15}/>
      </button>
      {expanded===entry.id && <div className="tc-service-detail"><p>{entry.note}</p><p>Technician {entry.technician}</p><button className="tc-text-button" onClick={()=>onAsset(entry.asset.id)}>Inspect equipment <ArrowRight size={14}/></button></div>}
    </article>)}</div>
    {!entries.length && <p className="tc-empty">No service records match these filters.</p>}
  </section>;
}
