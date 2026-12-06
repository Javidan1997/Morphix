import assert from 'node:assert/strict';
import test from 'node:test';
import { equipment } from '../../src/twincore/catalog.ts';
import { advance, createIncidentReplay, createSimulation, INCIDENT_ASSET, series, setScenario, summary, TICK_MS } from '../../src/twincore/telemetry.ts';

const epoch=Date.UTC(2025,0,28,14,26);

test('the same simulation seed and steps produce identical data and events', () => {
  const run=()=>Array.from({length:92}).reduce<ReturnType<typeof createSimulation>>(
    snapshot=>advance(snapshot),createSimulation(epoch),
  );
  const a=run();
  assert.deepEqual(a,run());
  for(const kind of ['warning','offline','recovery','info']) assert(a.events.some(event=>event.kind===kind));
  assert(a.events.every(event=>(event.time-epoch)%TICK_MS===0));
});

test('scenario controls update readings, events and history in the current tick', () => {
  const start=createSimulation(epoch);
  const active=setScenario(start,'CV-211','offline');
  assert.equal(active.tick,start.tick);
  assert.equal(active.readings['CV-211'].throughput,0);
  assert.equal(active.readings['CV-211'].power,0);
  assert.equal(summary(active.readings).online,equipment.length-1);
  assert.equal(active.events[0].time,epoch);
  assert.equal(active.events[0].kind,'offline');
  assert.equal(series(active,'throughput','24h','CV-211').at(-1)?.value,0);
  assert.equal(advance(active).readings['CV-211'].status,'offline');
  const reset=setScenario(active,'CV-211','automatic');
  assert.equal(reset.readings['CV-211'].status,'normal');
  assert.equal(reset.events[0].kind,'recovery');
  assert.equal(setScenario(reset,'does-not-exist','warning'),reset);
  assert.equal(start.readings['CV-211'].status,'normal');
});

test('warning readings degrade health and charts include simulated historical points', () => {
  const start=createSimulation(epoch);
  const alarm=setScenario(start,'PR-301','warning');
  assert(alarm.readings['PR-301'].vibration>start.readings['PR-301'].vibration);
  assert(alarm.readings['PR-301'].health<start.readings['PR-301'].health);
  assert(alarm.readings['PR-301'].throughput<start.readings['PR-301'].throughput);
  const points=series(alarm,'temperature','24h','PR-301');
  assert.equal(points[0].time,epoch-24*60*60*1000);
  assert.equal(points.at(-1)?.time,epoch);
  assert.equal(points.at(-1)?.value,alarm.readings['PR-301'].temperature);
  assert(points.every(point=>Number.isFinite(point.value)));
});

test('incident replay deterministically isolates baseline, outage and recovery', () => {
  const live=setScenario(createSimulation(epoch), INCIDENT_ASSET, 'offline');
  const unchanged=structuredClone(live);
  const [baseline, outage, recovery]=createIncidentReplay(epoch);
  const at=(snapshot:typeof live)=>snapshot.readings[INCIDENT_ASSET];
  assert.deepEqual(createIncidentReplay(epoch), [baseline, outage, recovery]);
  assert.deepEqual([baseline.tick,outage.tick,recovery.tick], [0,2,4]);
  assert.deepEqual([at(baseline).status,at(outage).status,at(recovery).status], ['normal','offline','normal']);
  assert.equal(at(outage).throughput,0);
  assert.ok(at(baseline).throughput>0&&at(recovery).throughput>0);
  assert.deepEqual(recovery.events.filter(event=>event.assetId===INCIDENT_ASSET).map(event=>event.kind), ['recovery','offline']);
  assert.deepEqual(live, unchanged);
});
