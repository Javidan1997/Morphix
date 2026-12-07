import {initial,setStream,step,view} from './clock.mjs';
const el=id=>document.getElementById(id);
let s=initial(),oldStatus,previous=performance.now();
const stamp=ms=>`T + ${(Math.floor(ms/100)/10).toFixed(1)} s`;
function update(){
 const v=view(s);
 el('monitor').dataset.state=v.status;el('status').dataset.state=v.status;
 if(v.status!==oldStatus){el('status').value=v.status.toUpperCase();oldStatus=v.status;}
 el('reading').value=v.value.toFixed(1)+' °C';el('age').value=(Math.floor(v.age/100)/10).toFixed(1)+' s';el('last').value=stamp(v.last);el('now').value=stamp(v.now);
 el('explain').textContent=v.status==='stale'?'No new sample in at least 3 seconds. Keep the old value labeled.':v.mode==='paused'?'Delivery paused. The clock is still moving.':'Samples arrive even when the value repeats.';
 el('toggle').setAttribute('aria-pressed',v.mode==='paused');
 el('toggle').textContent=v.mode==='paused'?'Resume sample delivery':'Pause sample delivery';
}
el('toggle').onclick=()=>{s=setStream(s,!s.online);update()};
function advance(ms){s=step(s,ms);update();return view(s)}
setInterval(()=>{const next=performance.now();advance(Math.min(60000,Math.max(0,Math.round(next-previous))));previous=next;},100);
update();
