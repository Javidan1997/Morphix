import test from 'node:test';
import assert from 'node:assert/strict';
import { SHOTS, isCaptureMode, poseAt, frameCount, makeIvf, exportShot } from '../../shopify/src/maison-08/capture-director.js';

test('capture UI is opt-in to the public MAISON demo only', () => {
  assert.equal(isCaptureMode(new URL('https://configuro.studio/shopify-templates/maison-08?capture=1')), true);
  assert.equal(isCaptureMode(new URL('https://configuro.studio/shopify-templates/maison-08')), false);
  assert.equal(isCaptureMode(new URL('https://configuro.studio/shopify-templates/maison-08/products/chair?capture=1')), false);
});

test('all presets have exact endpoints, stable animation timestamps, and finite above-water paths', () => {
  for (const shot of SHOTS) {
    const fps = 60;
    const total = frameCount(shot, fps);
    assert.equal(total, shot.seconds * 60);
    assert.deepEqual(poseAt(shot, 0, fps).eye, shot.from.eye);
    assert.deepEqual(poseAt(shot, total - 1, fps).eye, shot.to.eye);
    assert.deepEqual(poseAt(shot, total - 1, fps).look, shot.to.look);
    for (let i = 0; i < total; i++) {
      const pose = poseAt(shot, i, fps);
      assert.ok([...pose.eye, ...pose.look].every(Number.isFinite));
      assert.ok(pose.eye[1] > 1.65);
      assert.equal(pose.time, i / fps);
    }
    const near = poseAt(shot, 1, fps).eye;
    const mid = poseAt(shot, Math.floor(total / 2), fps).eye;
    assert.ok(Math.hypot(...near.map((n, i) => n - shot.from.eye[i])) < Math.hypot(...mid.map((n, i) => n - shot.from.eye[i])) / 100);
  }
  assert.throws(() => poseAt(SHOTS[0], -1, 60), /frame/);
});

test('IVF validates frame order and declares exact frame count and frame rate', async () => {
  const chunks = [0, 1].map(index => ({ timestamp: Math.round(index * 1e6 / 60), data: new Uint8Array([index]) }));
  const blob = makeIvf(chunks.reverse(), { width: 1080, height: 1920, fps: 60 });
  const view = new DataView(await blob.arrayBuffer());
  assert.equal(view.getUint16(12, true), 1080);
  assert.equal(view.getUint16(14, true), 1920);
  assert.equal(view.getUint32(16, true), 60);
  assert.equal(view.getUint32(24, true), 2);
  assert.throws(() => makeIvf([chunks[0], chunks[0]], { width: 1080, height: 1920, fps: 60 }), /missing or duplicated/);
});

function fixture() {
  const state = { begins: 0, ends: 0, rendered: 0, closed: 0 };
  class Frame {
    constructor(canvas, { timestamp }) { this.timestamp = timestamp; }
    close() { state.closed++; }
  }
  class Encoder {
    static async isConfigSupported() { return { supported: true }; }
    constructor({ output }) { this.output = output; this.state = 'configured'; this.encodeQueueSize = 0; }
    configure() {}
    encode(frame) { this.output({ timestamp: frame.timestamp, byteLength: 1, copyTo(data) { data[0] = 1; } }); }
    async flush() {}
    close() { this.state = 'closed'; }
  }
  const adapter = {
    begin() { state.begins++; },
    renderFrame() { state.rendered++; return { width: 1080, height: 1920 }; },
    end() { state.ends++; },
  };
  return { state, adapter, Frame, Encoder };
}

test('export emits all 240 actual renderer calls, closes frames and restores live viewer', async () => {
  const { state, ...deps } = fixture();
  const result = await exportShot({ ...deps, shot: SHOTS[0], fps: 60 });
  assert.equal(result.total, 240);
  assert.deepEqual(state, { begins: 1, ends: 1, rendered: 240, closed: 240 });
});

test('cancelling or a rendering error restores the live viewer', async () => {
  const controller = new AbortController();
  const { state, ...deps } = fixture();
  await assert.rejects(exportShot({ ...deps, shot: SHOTS[0], signal: controller.signal, onProgress: () => controller.abort() }), /abort/i);
  assert.equal(state.ends, 1);
  deps.adapter.renderFrame = () => { throw new Error('GPU lost'); };
  await assert.rejects(exportShot({ ...deps, shot: SHOTS[0] }), /GPU lost/);
  assert.equal(state.ends, 2);
});
