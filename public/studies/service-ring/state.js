export const steps=['assembled','released','exploded'];
export const parts={
 body:{title:'Fixed body',copy:'The dark outer body stays in place in every view.'},
 collar:{title:'Retaining collar',copy:'The retaining collar moves first, while the housing stays in place.'},
 cartridge:{title:'Optics cartridge',copy:'The optics cartridge is shown as a separate, replaceable module.'}
};
export const init={step:'assembled',focus:'cartridge'};
export function next(state,action){
 if(!steps.includes(state.step))throw new Error('Unknown view');
 if(action==='reset')return {...init};
 if(action==='release')return {...state,step:'released'};
 if(action==='explode')return state.step==='assembled'?state:{...state,step:'exploded'};
 if(Object.hasOwn(parts,action))return {...state,focus:action};
 throw new Error('Unknown action');
}
export function pose(step,u=1){
 if(!steps.includes(step)||!Number.isFinite(u)||u<0||u>1)throw new RangeError('Invalid pose');
 const e=u*u*(3-2*u);
 return {body:0,cartridge:step==='exploded'?160*e:0,collar:step==='exploded'?274*e:step==='released'?35*e:0};
}

// Only the demo's public state crosses a link. Drop all unrelated query keys and fragments.
export function parseView(url) {
 const p = new URL(url).searchParams;
 const view = p.get('view');
 const part = p.get('part');
 return {
  step: steps.includes(view) ? view : init.step,
  focus: Object.hasOwn(parts, part) ? part : init.focus,
 };
}
export function shareView(url, state) {
 if (!steps.includes(state.step) || !Object.hasOwn(parts, state.focus)) throw new Error('Unknown view or part');
 const clean = new URL(url);
 clean.search = '';
 clean.hash = '';
 clean.searchParams.set('view', state.step);
 clean.searchParams.set('part', state.focus);
 return clean.href;
}
