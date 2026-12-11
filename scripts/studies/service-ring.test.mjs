import test from 'node:test';import assert from 'node:assert/strict';import {init,next,pose} from '../../public/studies/service-ring/state.js';
test('a launch never starts opened',()=>assert.deepEqual(pose(init.step),{body:0,cartridge:0,collar:0}));
test('layers cannot be revealed in assembled view',()=>assert.deepEqual(next(init,'explode'),init));
test('release and explode produce separate positions',()=>{const s=next(init,'release');const t=next(s,'explode');assert.equal(s.step,'released');assert.equal(t.step,'exploded');assert.ok(pose(t.step).collar>pose(t.step).cartridge)});
test('the outside body never moves',()=>{for(const s of ['assembled','released','exploded'])assert.equal(pose(s).body,0)});
test('reset restores complete assembly and correct focus',()=>assert.deepEqual(next(next(next(init,'release'),'explode'),'reset'),init));
test('unknown input and out-of-range poses are rejected',()=>{assert.throws(()=>next(init,'load'));assert.throws(()=>pose('exploded',1.2))});

const {parseView, shareView} = await import('../../public/studies/service-ring/state.js');
test('shared assembly and part states round-trip without tracking or fragments', () => {
 const location='https://configuro.studio/studies/service-ring/index.html?old=secret#fragment';
 const wanted={step:'exploded',focus:'collar'};
 const link=shareView(location,wanted);
 assert.equal(link,'https://configuro.studio/studies/service-ring/index.html?view=exploded&part=collar');
 assert.deepEqual(parseView(link),wanted);
});
test('unrecognized state values restore independent safe defaults', () => {
 assert.deepEqual(parseView('https://example.com/?view=other&part=constructor'), init);
 assert.deepEqual(parseView('https://example.com/?view=released&part=bad'),{step:'released',focus:'cartridge'});
 assert.throws(()=>shareView('https://example.com/',{step:'assembled',focus:'constructor'}));
 assert.throws(()=>next(init,'constructor'));
});
