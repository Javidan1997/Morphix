export const paints = {
  red: { label: 'Ignition red', color: '#ad1524', chip: '#cc2634' },
  obsidian: { label: 'Obsidian black', color: '#16191d', chip: '#1e2329' },
  racing: { label: 'Racing green', color: '#0e503d', chip: '#205941' },
  pearl: { label: 'Pearl white', color: '#dcd9ce', chip: '#ded9ca' },
  silver: { label: 'Metallic silver', color: '#8c959e', chip: '#acb5bc' },
  burgundy: { label: 'Burgundy red', color: '#651a2c', chip: '#722437' },
  copper: { label: 'Copper', color: '#9b4f29', chip: '#bd7041' },
  midnight: { label: 'Midnight blue', color: '#253957', chip: '#2a4268' },
} as const;

export const finishes = {
  metallic: { label: 'Metallic', roughness: .25, metalness: .47, coat: .9, coatRoughness: .083, pearl: 0 },
  gloss: { label: 'Gloss', roughness: .24, metalness: .09, coat: .76, coatRoughness: .094, pearl: 0 },
  pearl: { label: 'Pearlescent', roughness: .26, metalness: .29, coat: .9, coatRoughness: .087, pearl: .24 },
  satin: { label: 'Satin', roughness: .44, metalness: .36, coat: .42, coatRoughness: .29, pearl: 0 },
  matte: { label: 'Matte', roughness: .73, metalness: .18, coat: .09, coatRoughness: .56, pearl: 0 },
} as const;

export const wheels = {
  v: { label: 'V-spoke', note: 'Split five-spoke', tone: '#aab2ba', count: 5, spread: .36, sweep: .035, width: .11 },
  y: { label: 'Factory forged', note: 'Original wheel', tone: '#777a80', count: 5, spread: .37, sweep: .07, width: .16 },
  turbine: { label: 'Turbine', note: 'Swept aero blades', tone: '#77808a', count: 10, spread: 0, sweep: .31, width: .26 },
  forged: { label: 'Forged performance', note: 'Open motorsport design', tone: '#a99279', count: 7, spread: .22, sweep: -.07, width: .085 },
} as const;
export type Wheel = keyof typeof wheels;

export const calipers = { copper:'#ca753d', red:'#a22226', ivory:'#c6c2ad', graphite:'#35383c' } as const;
export const colors = { cognac:'#9f6037', graphite:'#333437', ivory:'#c3b49e', burgundy:'#673541' } as const;
export const ambient = { amber:'#ff945e', ice:'#849dff', rose:'#ec5897', off:'#000000' } as const;
export const environments = {
  signature: { label: 'Signature', title: 'Signature Showroom' },
  riviera: { label: 'Riviera', title: 'Riviera' },
  night: { label: 'Night', title: 'Night Studio' },
} as const;
export type Environment = keyof typeof environments;
export const seatMaterials = { nappa:'Nappa leather', leather:'Full leather', suede:'Suede inserts' } as const;
export const trims = { carbon:'Carbon fiber', aluminium:'Brushed aluminium', graphite:'Satin graphite' } as const;
export const aeroStyles = { factory:'Factory', lip:'Carbon ducktail', wing:'GT wing' } as const;
export const rimFinishes = {
  factory:{ label:'Original', color:'#85868a' },
  silver:{ label:'Machined silver', color:'#adb7c4' },
  graphite:{ label:'Satin graphite', color:'#494c56' },
  bronze:{ label:'Dark bronze', color:'#96704d' },
} as const;
export const seatInserts = { match:'Match upholstery', cognac:'Cognac insert', graphite:'Graphite insert', ivory:'Ivory insert', burgundy:'Burgundy insert' } as const;
export const steeringTrims = { leather:'Leather', suede:'Suede' } as const;
export const displays = { road:'Road', track:'Track', off:'Off' } as const;

export const ranges = {
  rideHeight:{ min:-30, max:10, step:5 },
  frontOffset:{ min:0, max:12, step:3 },
  rearOffset:{ min:0, max:12, step:3 },
  tintLevel:{ min:25, max:75, step:5 },
  ambientLevel:{ min:0, max:100, step:5 },
} as const;
export type RangeField = keyof typeof ranges;

export interface Configuration {
  paint: keyof typeof paints;
  finish: keyof typeof finishes;
  aero: keyof typeof aeroStyles;
  wheel: Wheel;
  rimFinish: keyof typeof rimFinishes;
  caliper: keyof typeof calipers;
  upholstery: keyof typeof colors;
  seat: keyof typeof seatMaterials;
  inserts: keyof typeof seatInserts;
  steering: keyof typeof steeringTrims;
  display: keyof typeof displays;
  trim: keyof typeof trims;
  ambient: keyof typeof ambient;
  environment: Environment;
  carbon: boolean;
  tint: boolean;
  tintLevel: number;
  rideHeight: number;
  frontOffset: number;
  rearOffset: number;
  ambientLevel: number;
}

export const initial: Configuration = {
  paint:'red', finish:'gloss', aero:'factory', wheel:'y', rimFinish:'factory', caliper:'red',
  upholstery:'graphite', seat:'suede', inserts:'match', steering:'leather', display:'road', trim:'aluminium', ambient:'off',
  environment:'night', carbon:false, tint:false, tintLevel:60, rideHeight:0, frontOffset:0, rearOffset:0, ambientLevel:60,
};

const keys = {
  paint:paints, finish:finishes, aero:aeroStyles, wheel:wheels, rimFinish:rimFinishes, caliper:calipers, upholstery:colors,
  seat:seatMaterials, inserts:seatInserts, steering:steeringTrims, display:displays, trim:trims, ambient, environment:environments,
};
const switches = ['carbon','tint'] as const;
export const storageId = 'configuro.motor01.build.v1';

export function normalize(value: unknown): Configuration {
  const result = { ...initial };
  if (!value || typeof value !== 'object') return result;
  const data = value as Record<string, unknown>;
  for (const key of Object.keys(keys) as (keyof typeof keys)[]) {
    const option = data[key];
    if (typeof option === 'string' && Object.hasOwn(keys[key],option)) Object.assign(result,{ [key]:option });
  }
  for (const key of switches) {
    const option = data[key];
    if (typeof option === 'boolean') result[key] = option;
  }
  for (const key of Object.keys(ranges) as RangeField[]) {
    const value = data[key];
    if (typeof value !== 'number' || !Number.isFinite(value)) continue;
    const { min, max, step } = ranges[key];
    result[key] = Math.min(max, Math.max(min, Math.round(value / step) * step));
  }
  return result;
}

export function parseBuild(search: string, saved: string | null): Configuration {
  const value = new URLSearchParams(search).get('build') ?? saved;
  try { return normalize(value ? JSON.parse(value) : null); }
  catch { return { ...initial }; }
}

export function shareBuild(location: string, setup: Configuration) {
  const url = new URL(location);
  url.searchParams.set('build', JSON.stringify(setup));
  return url.href;
}

export type Tab = 'showroom' | 'exterior' | 'wheels' | 'interior' | 'engineering' | 'summary';
export type View = 'showroom' | 'front' | 'side' | 'rear' | 'wheel' | 'driver' | 'passenger' | 'dash' | 'exploded';
export const cabinViews: readonly View[] = ['driver','passenger','dash'];

export type Features = { left:boolean; right:boolean; bonnet:boolean; boot:boolean; headlights:boolean; taillights:boolean; exploded:number; turntable:boolean };
export const defaultFeatures: Features = { left:false,right:false,bonnet:false,boot:false,headlights:true,taillights:true,exploded:0,turntable:false };
