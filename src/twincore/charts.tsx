import { useId, useState } from 'react';
import type { Metric } from './telemetry';
import { metrics } from './catalog';

export const number = (value:number,digits=0) => new Intl.NumberFormat('en-US',{ maximumFractionDigits:digits, minimumFractionDigits:digits }).format(value);
export const clock = (time:number) => new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(time);
export const date = (time:number) => new Intl.DateTimeFormat('en-GB',{month:'short',day:'numeric',year:'numeric'}).format(time);

interface ChartProps {
  points: {time:number;value:number}[];
  metric:Metric;
  labels?:string[];
  color?:'teal'|'amber';
  large?:boolean;
}

export function Chart({points,metric,labels,color='teal',large=false}:ChartProps) {
  const id=useId();
  const [focus,setFocus]=useState<number|null>(null);
  const values=points.map(item=>item.value);
  const min=Math.min(...values);
  const max=Math.max(...values);
  const margin=Math.max((max-min)*.23,Math.abs(max)*.021,.14);
  const start=Math.max(0,min-margin);
  const end=max+margin;
  const w=400,h=large?176:92,left=43,right=8,bottom=h-13,top=8;
  const x=(index:number)=>left+index*(w-left-right)/(points.length-1);
  const y=(value:number)=>bottom-(value-start)*(bottom-top)/(end-start);
  const line=values.map((value,i)=>`${i===0?'M':'L'}${x(i).toFixed(2)} ${y(value).toFixed(2)}`).join(' ');
  const fill=`${line}L${x(values.length-1)} ${bottom}H${left}Z`;
  const active=focus===null?null:points[focus];
  const ticks=Array.from({length:4},(_,i)=>start+(end-start)*i/3);
  return <div className={`tc-chart ${large?'tc-chart-large':''} tc-chart-${color}`} onPointerLeave={()=>setFocus(null)}>
    <div className="tc-chart-plot">
      <div className="tc-chart-y" aria-hidden="true">{ticks.map(value=><span key={value} style={{ top: `${y(value)/h*100}%` }}>{number(value,max>99?0:1)}</span>)}</div>
      <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" role="img" aria-label={`${metrics[metric].label} time series, current ${values.at(-1)} ${metrics[metric].unit}`}
      onPointerMove={event=>{
        const rect=event.currentTarget.getBoundingClientRect();
        setFocus(Math.max(0,Math.min(values.length-1,Math.round(((event.clientX-rect.left)*w/rect.width-left)*(values.length-1)/(w-left-right)))));
      }}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor="currentColor" stopOpacity=".23"/><stop offset="1" stopColor="currentColor" stopOpacity=".016"/></linearGradient></defs>
      {ticks.map(value=><path key={value} className="tc-chart-grid" d={`M${left} ${y(value)}H${w-right}`}/>)}
      {[0,1,2,3,4].map(i=><path key={i} className="tc-chart-grid" d={`M${left+i*(w-left-right)/4} ${top}V${bottom}`}/>)}
      <path d={fill} fill={`url(#${id})`}/>
      <path className="tc-chart-line" d={line}/>
      <circle cx={x(values.length-1)} cy={y(values.at(-1)!)} r="3" fill="currentColor"/>
      {focus!==null && <g><path className="tc-chart-cross" d={`M${x(focus)} ${top}V${bottom}`}/><circle cx={x(focus)} cy={y(values[focus])} r="3.8" fill="currentColor"/></g>}
      </svg>
    </div>
    {active && <output className="tc-chart-tooltip">{clock(active.time)} · {number(active.value,1)} {metrics[metric].unit}</output>}
    {labels && <div className="tc-chart-labels">{labels.map(label=><span key={label}>{label}</span>)}</div>}
  </div>;
}
