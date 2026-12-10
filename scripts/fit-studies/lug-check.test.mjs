import test from 'node:test';
import assert from 'node:assert/strict';
import {measure,scale} from '../../public/fit-studies/lug-check/geometry.mjs';
test('both case bodies have width 40 including neither crown nor guides',()=>{for(const key of ['short','long']){const m=measure(key);assert.equal(m.xMax-m.xMin,40);assert.deepEqual([m.xMin,m.xMax],[-20,20]);}});
test('endpoints yield 45 and 51 and the same center',()=>{for(const [key,span] of [['short',45],['long',51]]){const m=measure(key);assert.equal(m.yMax-m.yMin,span);assert.equal(m.yMax+m.yMin,0);}});
test('projected length delta in the 9:16 shot is 72px',()=>{assert.equal((measure('long').span-measure('short').span)*scale,72);});
test('invalid option cannot fall through to an invented size',()=>{assert.throws(()=>measure('constructor'),RangeError);});

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
test('downloadable print guides match reviewed 1:1 documents', () => {
  const root = new URL('../../public/fit-studies/lug-check/', import.meta.url);
  const layout = readFileSync(new URL('index.html', root), 'utf8');
  for (const [file, expected] of [
    ['Lug_Check_Print_Guide_A4.pdf', 'e4c1914c849a55e0572dc5cc3a4ba82ef7733a4739cf0e484969155a969e2961'],
    ['Lug_Check_Print_Guide_US_Letter.pdf', '9e7984d6f0973b0294bb743a0fc5c48f93d1f464838308395073c947468ace0a'],
  ]) {
    const data = readFileSync(new URL(file, root));
    assert.equal(data.subarray(0, 5).toString(), '%PDF-');
    assert.equal(createHash('sha256').update(data).digest('hex'), expected);
    assert.ok(layout.includes('href="./' + file + '" download'));
  }
});
