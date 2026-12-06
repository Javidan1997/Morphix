import { byId, equipment, type Equipment, type metrics } from './catalog.ts';

export const TICK_MS = 2000;
export type Status = 'normal' | 'warning' | 'offline';
export type Metric = keyof typeof metrics;
export type Reading = Record<Metric, number> & { status: Status };
type Readings = Record<string, Reading>;
type Overrides = Partial<Record<string, Status>>;
export type EventKind = 'info' | 'warning' | 'offline' | 'recovery';
export interface TwinEvent { id: string; time: number; kind: EventKind; assetId: string; message: string }
export interface Snapshot {
  epoch: number;
  tick: number;
  readings: Readings;
  overrides: Overrides;
  history: { tick: number; readings: Readings }[];
  events: TwinEvent[];
}

const statusPhase = (tick: number, offset: number) => ((tick + offset) % 90 + 90) % 90;
const round = (value: number, places = 10) => Math.round(value * places) / places;

function scenario(asset: Equipment, tick: number): Status {
  const phase = statusPhase(tick, 0);
  if (asset.id === 'CV-204' && (phase < 7 || phase > 85)) return 'warning';
  if (asset.id === 'PR-301' && phase >= 19 && phase < 28) return 'warning';
  if (asset.id === 'PM-016' && phase >= 34 && phase < 42) return 'offline';
  return 'normal';
}

export function readingFor(asset: Equipment, tick: number, override?: Status): Reading {
  const index = equipment.indexOf(asset);
  const seed = index * 2.33;
  const noise = (Math.imul(tick+1, 1971625757) ^ Math.imul(index+1, 849213991)) >>> 0;
  const jitter = ((noise >>> 16) / 65535 - .5) * .22;
  const wave = Math.sin(tick * .23 + seed) * .61 + Math.sin(tick * .061 + seed) * .29 + jitter;
  const status = override ?? scenario(asset, tick);
  const warning = status === 'warning';
  const running = status !== 'offline';
  return {
    status,
    temperature: round(running ? asset.temperature + wave * 2.8 + (warning ? 6.4 : 0) : 24 + 1.8 * wave),
    vibration: running ? round(asset.vibration + wave * .5 + (warning ? 1.75 : 0)) : 0,
    power: running ? round(asset.power * (1 + wave * .06 + (warning ? .08 : 0))) : 0,
    health: round(running ? (warning ? 76 : 97) + wave * 1.9 : 0),
    throughput: running ? Math.round(asset.throughput * (1 + wave * .06) * (warning ? .81 : 1)) : 0,
    speed: running ? Math.round((asset.kind === 'motor' ? 1480 : 900) + wave * 41 - (warning ? 65 : 0)) : 0,
  };
}

function frame(tick: number, overrides: Overrides = {}): Readings {
  return Object.fromEntries(equipment.map(asset => [asset.id, readingFor(asset, tick, overrides[asset.id])]));
}

function eventFor(epoch: number, tick: number, asset: Equipment, kind: EventKind, message: string): TwinEvent {
  return { id: `${tick}-${asset.id}-${kind}`, time: epoch + tick*TICK_MS, kind, assetId: asset.id, message };
}

export function createSimulation(epoch = Date.now()): Snapshot {
  const historic = [
    ['CV-204', 'warning', 'Vibration above the simulated threshold', -2],
    ['SB-002', 'info', 'Distribution load stabilized', -91],
    ['RB-101', 'info', 'Assembly cycle within target', -254],
    ['HV-012', 'info', 'Coolant setpoint verified', -420],
    ['FK-017', 'recovery', 'Dispatch lanes available', -554],
  ] as const;
  const readings = frame(0);
  return {
    epoch, tick: 0, readings, overrides: {}, history: [{ tick: 0, readings }],
    events: historic.map(([id, kind, message, tick]) => eventFor(epoch,tick,byId.get(id)!,kind,message)),
  };
}

function update(previous: Snapshot, tick: number, overrides: Overrides): Snapshot {
  const readings = frame(tick, overrides);
  const events: TwinEvent[] = [];
  for (const asset of equipment) {
    const reading = readings[asset.id];
    if (reading.status === previous.readings[asset.id].status) continue;
    const status = reading.status;
    const message = status === 'offline' ? 'Equipment offline in simulation'
      : status === 'warning' ? `Vibration above threshold · ${reading.vibration.toFixed(1)} mm/s`
      : 'Nominal operating conditions restored';
    events.push(eventFor(previous.epoch,tick,asset,status === 'normal' ? 'recovery' : status,message));
  }
  if (tick !== previous.tick && tick % 5 === 0 && !events.length) {
    const asset = equipment[Math.floor(tick / 5) % equipment.length];
    events.push(eventFor(previous.epoch,tick,asset,'info',`Telemetry sampled · ${readings[asset.id].power.toFixed(1)} kW`));
  }
  const history = tick === previous.tick ? previous.history.slice(0, -1) : previous.history.slice(-1199);
  return { ...previous, tick, readings, overrides, history: [...history, { tick, readings }], events: [...events, ...previous.events].slice(0,160) };
}

export function advance(previous: Snapshot): Snapshot {
  return update(previous, previous.tick + 1, previous.overrides);
}

export function setScenario(previous: Snapshot, id: string, status: Status | 'automatic'): Snapshot {
  if (!byId.has(id)) return previous;
  const overrides = { ...previous.overrides };
  if (status === 'automatic') delete overrides[id];
  else overrides[id] = status;
  return update(previous, previous.tick, overrides);
}

export const INCIDENT_ASSET = 'CV-211';
export const INCIDENT_STAGE_MS = 4000;
export const incidentStages = [
  { title: '01 · Baseline', description: 'CV-211 is running. Note the throughput before the outage.' },
  { title: '02 · Outage', description: 'CV-211 stops. Its throughput drops to zero and the outage is logged.' },
  { title: '03 · Recovery', description: 'CV-211 restarts. Throughput returns and the recovery is logged.' },
] as const;

/** An isolated simulation; never modifies the dashboard's pre-existing snapshot. */
export function createIncidentReplay(epoch: number): readonly Snapshot[] {
  const baseline = setScenario(createSimulation(epoch), INCIDENT_ASSET, 'normal');
  const outage = setScenario(advance(advance(baseline)), INCIDENT_ASSET, 'offline');
  const recovery = setScenario(advance(advance(outage)), INCIDENT_ASSET, 'normal');
  return [baseline, outage, recovery];
}

export function summary(readings: Readings) {
  const values = Object.values(readings);
  return {
    online: values.filter(reading => reading.status !== 'offline').length,
    warning: values.filter(reading => reading.status === 'warning').length,
    offline: values.filter(reading => reading.status === 'offline').length,
    temperature: round(values.reduce((total, reading) => total + reading.temperature, 0) / values.length),
    vibration: round(values.reduce((total, reading) => total + reading.vibration, 0) / values.length),
    power: round(values.reduce((total, reading) => total + reading.power, 0)),
    health: round(values.reduce((total, reading) => total + reading.health, 0) / values.length),
    throughput: values.reduce((total, reading) => total + reading.throughput, 0),
  };
}

export const historyRanges = { 'Live': 60, '15m': 450, '1h': 1800, '24h': 43200 } as const;
export type HistoryRange = keyof typeof historyRanges;

export function series(snapshot: Snapshot, metric: Metric, range: HistoryRange, assetId?: string) {
  const archived = new Map(snapshot.history.map(sample => [sample.tick, sample.readings]));
  const extent = historyRanges[range];
  return Array.from({ length: 61 }, (_, i) => {
    const tick = snapshot.tick - Math.round(extent * (60-i)/60);
    const values = archived.get(tick) ?? frame(tick);
    return { time: snapshot.epoch + tick*TICK_MS, value: assetId ? values[assetId][metric] : metric === 'speed' ? 0 : summary(values)[metric] };
  });
}
