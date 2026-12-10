import {roof,projectedBars,changingLight,sampleInShade,shadowShift} from './study.js';
import {readView,shareURL} from './share.js';
const $=s=>document.querySelector(s);
const keys=Array.from(document.querySelectorAll('[data-light]'));
const choices=Array.from(document.querySelectorAll('[data-orientation]'));
const slider=$('#sweep');const svg='http://www.w3.org/2000/svg';
const share=$('[data-copy]'), manual=$('.share-text'), copyStatus=$('#copy-status');
let viewVersion=0;
const seat={x:.01,y:-.6};
const initial=readView(location.search);
slider.value=String(initial.s);
let across=initial.slats==='across';
function pos(x,y){return [285+42*x,200-42*y]}
function part(tag,attr){const p=document.createElementNS(svg,tag);for(const [k,v] of Object.entries(attr))p.setAttribute(k,v);return p}
function poly(ps){return ps.map(q=>pos(q.x,q.y).join(',')).join(' ')}
let [sx,sy]=pos(seat.x,seat.y);
$('#chair-place').setAttribute('transform',`translate(${sx} ${sy})`);
$('#point-label').setAttribute('x',sx+26);$('#point-label').setAttribute('y',sy+5);
function update(){
 viewVersion++;manual.hidden=true;copyStatus.textContent='';
 const l=changingLight(+slider.value/100);
 const shaded=sampleInShade(seat.x,seat.y,l.altitude,l.bearing,across);
 const m=shaded?'Sample point in shadow':'Direct light at sample point';
 const r=$('#result');if(r.value!==m)r.value=m;r.dataset.shadow=String(shaded);
 $('#angles').textContent=`${l.altitude.toFixed(0)}° elevation / ${l.bearing.toFixed(0)}° bearing`;
 slider.setAttribute('aria-valuetext',l.name+', '+l.altitude.toFixed(0)+' degrees elevation, '+l.bearing.toFixed(0)+' degrees bearing');
 keys.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.light===+slider.value)));
 choices.forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.orientation==='across')===across)));
 const clear=projectedBars(90,0,across);
 const [px,py]=pos(-roof.half,roof.half);const n=roof.half*84;
 $('#rooftop').replaceChildren(part('rect',{x:px,y:py,width:n,height:n,rx:1,'stroke-dasharray':'5 4'}),...clear.map(a=>part('polygon',{points:poly(a),'stroke-width':'.8',opacity:'.54'})));
 $('#shadows').replaceChildren(...projectedBars(l.altitude,l.bearing,across).map(a=>part('polygon',{points:poly(a)})));
 const shift=shadowShift(l.altitude,l.bearing);let [gx,gy]=pos(shift.x,shift.y);
 $('#beam-guide').replaceChildren(part('line',{x1:285,y1:200,x2:gx,y2:gy,stroke:'#8b4b29','stroke-dasharray':'3 5','stroke-width':2}),part('circle',{cx:gx,cy:gy,r:4,fill:'#8b4b29'}));
}
slider.addEventListener('input',update);
keys.forEach(b=>b.addEventListener('click',()=>{slider.value=b.dataset.light;update()}));
choices.forEach(b=>b.addEventListener('click',()=>{across=b.dataset.orientation==='across';update()}));
update();
share.hidden=false;
share.addEventListener('click',async()=>{
 const version=viewVersion;
 const link=shareURL(location.href, {s:Number(slider.value),slats:across?'across':'along'});
 manual.hidden=true;
 try{
  if(!navigator.clipboard?.writeText)throw new Error('Manual copy needed');
  await navigator.clipboard.writeText(link);
  if(version!==viewVersion)return;
  copyStatus.textContent='View link copied.';
 }catch{
  if(version!==viewVersion)return;
  manual.value=link;manual.hidden=false;manual.focus();manual.select();
  copyStatus.textContent='Select and copy this view link.';
 }
});
