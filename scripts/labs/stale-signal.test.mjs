import {test} from 'node:test';import assert from 'node:assert/strict';
import {initial,step,setStream,view} from '../../labs/stale-signal/clock.mjs';
test('constant reading can stay fresh as samples arrive',()=>{
 const a=view(step(initial(),2400)); assert.equal(a.value,24.8); assert.equal(a.last,2000); assert.equal(a.age,400); assert.equal(a.status,'fresh');
});
test('paused stream ages while the displayed value does not change',()=>{
 const a=step(setStream(step(initial(),1200),false),2799);
 assert.equal(view(a).age,2999);assert.equal(view(a).status,'fresh');assert.equal(view(step(a,1)).status,'stale');assert.equal(view(a).value,24.8);
});
test('a resumed stream does not rewrite history ahead of a real sample',()=>{
 const a=step(setStream(step(initial(),1000),false),3260);assert.equal(view(a).status,'stale');
 const b=step(setStream(a,true),20);assert.equal(view(b).last,1000);assert.equal(view(b).status,'stale');
 const c=step(b,720);assert.equal(view(c).last,5000);assert.equal(view(c).status,'fresh');assert.equal(view(c).value,24.8);
});
test('clamps the permitted stepping interface and keeps state immutable',()=>{assert.throws(()=>step(initial(),-1),RangeError);assert.throws(()=>step(initial(),3.2),RangeError);assert.equal(Object.isFrozen(step(initial(),1)),true)});
