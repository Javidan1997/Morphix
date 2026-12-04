import assert from 'node:assert/strict';
import test from 'node:test';
import { initial, normalize, parseBuild, shareBuild } from '../../src/motor-01/configuration.ts';

test('shared builds restore every option and preserve the current section', () => {
  const config={...initial,paint:'midnight',finish:'satin',wheel:'forged',caliper:'ivory',upholstery:'burgundy',
    seat:'suede',trim:'aluminium',ambient:'ice',environment:'riviera',carbon:false,tint:true,
    aero:'wing',rimFinish:'bronze',inserts:'ivory',steering:'suede',display:'track',
    rideHeight:-20,frontOffset:6,rearOffset:12,tintLevel:45,ambientLevel:85} as const;
  const url=new URL(shareBuild('https://configuro.studio/templates/motor-01/?from=gallery#summary',config));
  assert.equal(url.searchParams.get('from'),'gallery');
  assert.equal(url.hash,'#summary');
  assert.deepEqual(parseBuild(url.search,JSON.stringify(initial)),config);
});

test('invalid and unexpected fields revert individually to the default options', () => {
  const data=JSON.parse('{"paint":"constructor","wheel":"v","spoiler":false,"tint":"true","__proto__":{"paint":"copper"}}');
  assert.deepEqual(normalize(data),{...initial,wheel:'v'});
  assert.equal(Object.getPrototypeOf(normalize(data)),Object.prototype);
  assert.deepEqual(parseBuild('?build=bad',null),initial);
});

test('stored configurations load when the URL does not specify a build', () => {
  const saved={paint:'pearl',environment:'night'};
  assert.deepEqual(parseBuild('',JSON.stringify(saved)),{...initial,...saved});
  assert.deepEqual(parseBuild('',null),initial);
});

test('tuning values are clamped and snapped to supported increments', () => {
  assert.deepEqual(normalize({rideHeight:-99,frontOffset:7.7,rearOffset:22,tintLevel:1,ambientLevel:'55'}),{
    ...initial,rideHeight:-30,frontOffset:9,rearOffset:12,tintLevel:25,
  });
});
