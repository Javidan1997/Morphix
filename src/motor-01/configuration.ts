export const paints = {
  obsidian: { label: 'Obsidian black', color: '#16191d', chip: '#1e2329' },
  racing: { label: 'Racing green', color: '#0e503d', chip: '#205941' },
  pearl: { label: 'Pearl white', color: '#dcd9ce', chip: '#ded9ca' },
  silver: { label: 'Metallic silver', color: '#8c959e', chip: '#acb5bc' },
  burgundy: { label: 'Burgundy red', color: '#651a2c', chip: '#722437' },
  copper: { label: 'Copper', color: '#9b4f29', chip: '#bd7041' },
  midnight: { label: 'Midnight blue', color: '#253957', chip: '#2a4268' },
} as const;

export const finishes = {
  metallic: { label: 'Metallic', roughness: .24, metalness: .66, coat: 1, coatRoughness: .075 },
  gloss: { label: 'Gloss', roughness: .26, metalness: .27, coat: 1, coatRoughness: .044 },
  satin: { label: 'Satin', roughness: .44, metalness: .49, coat: .42, coatRoughness: .29 },
  matte: { label: 'Matte', roughness: .73, metalness: .24, coat: .09, coatRoughness: .56 },
} as const;

export const wheels = {
  v: { label: 'V-spoke', note: 'Split five-spoke', tone: '#aab2ba', count: 5, spread: .36, sweep: .035, width: .11 },
  y: { label: 'Y-spoke', note: 'Directional forged', tone: '#555f69', count: 5, spread: .37, sweep: .07, width: .16 },
  turbine: { label: 'Turbine', note: 'Swept aero blades', tone: '#77808a', count: 10, spread: 0, sweep: .31, width: .26 },
  forged: { label: 'Forged performance', note: 'Open motorsport design', tone: '#a99279', count: 7, spread: .22, sweep: -.07, width: .085 },
} as const;
export type Wheel = keyof typeof wheels;

export const calipers = { copper:'#ca753d', red:'#a22226', ivory:'#c6c2ad', graphite:'#35383c' } as const;
export const colors = { cognac:'#9f6037', graphite:'#333437', ivory:'#c3b49e', burgundy:'#673541' } as const;
export const stitching = { copper:'#c18158', ivory:'#e5d2b1', silver:'#aaaeb5', red:'#a73a40', black:'#202226' } as const;
export const ambient = { amber:'#ff945e', ice:'#849dff', rose:'#ec5897', off:'#000000' } as const;
export const environments = {
  signature: { label: 'Signature', title: 'Signature Showroom' },
  riviera: { label: 'Riviera', title: 'Riviera' },
  night: { label: 'Night', title: 'Night Studio' },
} as const;
export type Environment = keyof typeof environments;
export const seatMaterials = { nappa:'Nappa leather', leather:'Full leather', suede:'Suede inserts' } as const;
export const trims = { carbon:'Carbon fiber', aluminium:'Brushed aluminium', graphite:'Satin graphite' } as const;

export interface Configuration {
  paint: keyof typeof paints;
  finish: keyof typeof finishes;
  wheel: Wheel;
  caliper: keyof typeof calipers;
  upholstery: keyof typeof colors;
  seat: keyof typeof seatMaterials;
  stitch: keyof typeof stitching;
  trim: keyof typeof trims;
  ambient: keyof typeof ambient;
  environment: Environment;
  carbon: boolean;
  spoiler: boolean;
  tint: boolean;
}

export const initial: Configuration = {
  paint:'racing', finish:'metallic', wheel:'y', caliper:'copper',
  upholstery:'cognac', seat:'nappa', stitch:'copper', trim:'carbon', ambient:'amber',
  environment:'signature', carbon:true, spoiler:true, tint:false,
};

const keys = {
  paint:paints, finish:finishes, wheel:wheels, caliper:calipers, upholstery:colors,
  seat:seatMaterials, stitch:stitching, trim:trims, ambient, environment:environments,
};
const switches = ['carbon','spoiler','tint'] as const;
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
