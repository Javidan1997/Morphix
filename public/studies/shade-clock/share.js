const DEFAULT=Object.freeze({s:0,slats:'along'});
export function readView(query){
 const q=new URLSearchParams(query);
 const flags=q.getAll('s');
 const maybe=flags.length===1&&/^\d{1,3}$/.test(flags[0])?Number(flags[0]):-1;
 const dirs=q.getAll('slats');
 return {
  s:maybe>=0&&maybe<=200?maybe:DEFAULT.s,
  slats:dirs.length===1&&dirs[0]==='across'?'across':DEFAULT.slats,
 };
}
export function shareURL(location,state){
 const target=new URL(location);
 if(target.protocol!=='https:'&&target.protocol!=='http:')throw new TypeError('Not a web link');
 if(target.username||target.password)throw new TypeError('Credentials cannot be included');
 const s=Number.isInteger(state?.s)&&state.s>=0&&state.s<=200?state.s:0;
 const slats=state?.slats==='across'?'across':'along';
 target.search='';target.hash='';
 target.searchParams.set('s',String(s));target.searchParams.set('slats',slats);
 return target.href;
}
