export const LIMIT_MS=3000;
const SAMPLE_MS=1000;
export const initial=()=>Object.freeze({now:0,last:0,online:true,value:24.8});
export const setStream=(state,online)=>Object.freeze({...state,online:Boolean(online)});
export function step(state,ms){
 if(!Number.isInteger(ms)||ms<0||ms>60000)throw new RangeError('Expected integer elapsed milliseconds from 0 to 60000');
 const now=state.now+ms;
 const crossed=Math.floor(now/SAMPLE_MS)>Math.floor(state.now/SAMPLE_MS);
 const last=(state.online&&crossed)?Math.floor(now/SAMPLE_MS)*SAMPLE_MS:state.last;
 return Object.freeze({...state,now,last});
}
export function view(state){
 const age=state.now-state.last;
 return Object.freeze({age,last:state.last,now:state.now,value:state.value,status:age>=LIMIT_MS?'stale':'fresh',mode:state.online?'streaming':'paused'});
}
