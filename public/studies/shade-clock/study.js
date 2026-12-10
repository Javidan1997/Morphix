const RAD=Math.PI/180;
export const roof=Object.freeze({height:2.65, half:1.5, barWidth:.15, bars:Object.freeze([-1.31,-.98,-.65,-.32,.01,.34,.67,1,1.33])});
export const settings=[
 {name:'Low side light',altitude:27,bearing:-43},
 {name:'High light',altitude:66,bearing:0},
 {name:'Low cross light',altitude:32,bearing:52},
];
export function shadowShift(altitude,bearing,height=roof.height){
 if(!Number.isFinite(altitude)||altitude<=0||altitude>90||!Number.isFinite(bearing)||!Number.isFinite(height)||height<0)throw new RangeError('Invalid sample ray');
 const length=altitude===90?0:height/Math.tan(altitude*RAD);
 return {x:-Math.sin(bearing*RAD)*length, y:-Math.cos(bearing*RAD)*length};
}
const transformed=(x,y,across)=>across?[-y,x]:[x,y];
export function projectedBars(altitude,bearing,across=false){
 const shift=shadowShift(altitude,bearing);
 const {barWidth,half,bars}=roof;
 return bars.map(x=>[[-barWidth/2,-half],[barWidth/2,-half],[barWidth/2,half],[-barWidth/2,half]].map(([dx,dy])=>{
  const [u,v]=transformed(x+dx,dy,across);
  return {x:u+shift.x,y:v+shift.y};
 }));
}
export function sampleInShade(x,y,altitude,bearing,across=false){
 if(!Number.isFinite(x)||!Number.isFinite(y))throw new RangeError('Invalid floor sample');
 const v=shadowShift(altitude,bearing);
 const u=x-v.x,w=y-v.y;
 const [p,q]=across?[w,-u]:[u,w];
 if(Math.abs(p)>roof.half||Math.abs(q)>roof.half)return false;
 return roof.bars.some(c=>Math.abs(c-p)<=roof.barWidth/2+1e-7);
}
export function changingLight(t){
 if(!Number.isFinite(t)||t<0||t>2)throw new RangeError('Sample 0–2');
 if(t===2)return settings[2];
 const n=Math.floor(t),w=t-n;
 const a=settings[n],b=settings[n+1];
 return {name:w===0?a.name:'Between sample angles',altitude:a.altitude+(b.altitude-a.altitude)*w,bearing:a.bearing+(b.bearing-a.bearing)*w};
}
