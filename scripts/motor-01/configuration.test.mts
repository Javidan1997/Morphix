import assert from 'node:assert/strict';
import test from 'node:test';
import { initial, normalize, parseBuild, shareBuild } from '../../src/motor-01/configuration.ts';

test('shared builds restore every option and preserve the current section', () => {
  const config={...initial,paint:'midnight',finish:'satin',wheel:'forged',caliper:'ivory',upholstery:'burgundy',
    seat:'suede',stitch:'silver',trim:'aluminium',ambient:'ice',environment:'riviera',carbon:false,spoiler:false,tint:true} as const;
  const url=new URL(shareBuild('https://configuro.studio/templates/motor-01/?from=gallery#summary',config));
  assert.equal(url.searchParams.get('from'),'gallery');
  assert.equal(url.hash,'#summary');
  assert.deepEqual(parseBuild(url.search,JSON.stringify(initial)),config);
});

test('invalid and unexpected fields revert individually to the default options', () => {
  const data=JSON.parse('{"paint":"constructor","wheel":"v","spoiler":false,"tint":"true","__proto__":{"paint":"copper"}}');
  assert.deepEqual(normalize(data),{...initial,wheel:'v',spoiler:false});
  assert.equal(Object.getPrototypeOf(normalize(data)),Object.prototype);
  assert.deepEqual(parseBuild('?build=bad',null),initial);
});

test('stored configurations load when the URL does not specify a build', () => {
  const saved={...initial,paint:'pearl',environment:'night'};
  assert.deepEqual(parseBuild('',JSON.stringify(saved)),saved);
  assert.deepEqual(parseBuild('',null),initial);
});
