export const variants = Object.freeze({
  short: Object.freeze({label:'Short lugs', span:45}),
  long: Object.freeze({label:'Long lugs', span:51})
});
export const diameter = 40;
export const scale = 12;
export function measure(key) {
  if (!Object.hasOwn(variants,key)) throw new RangeError('Unknown case');
  const {label,span}=variants[key];
  return {label,span,width:diameter,xMin:-diameter/2,xMax:diameter/2,yMin:-span/2,yMax:span/2,extension:(span-diameter)/2};
}
