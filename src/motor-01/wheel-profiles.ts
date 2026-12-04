import { wheels, type Wheel } from './configuration';

type Point = [number,number];
const polar = (angle: number, radius: number): Point => [Math.cos(angle)*radius,Math.sin(angle)*radius];

export function wheelProfiles(name: Wheel) {
  const spec = wheels[name];
  const output: Point[][] = [];
  for (let i=0; i<spec.count; i++) {
    const direction = Math.PI*2*i/spec.count;
    const origins = spec.spread ? [-1,1] : [1];
    for (const side of origins) {
      const end=direction+spec.sweep+side*spec.spread/2;
      const start=direction-side*spec.width*.14;
      output.push([
        polar(start-spec.width*.54,.040), polar(end-spec.width*.30,.155),
        polar(end-spec.width*.40,.218), polar(end+spec.width*.57,.231),
        polar(end+spec.width*.60,.199), polar(start+spec.width*.73,.087), polar(start+spec.width*.72,.040),
      ]);
    }
  }
  return output;
}
