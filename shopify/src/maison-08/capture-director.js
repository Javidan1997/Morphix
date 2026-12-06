// Opt-in, offline-frame capture of the actual MAISON WebGL scene. No network or upload.
// Coordinates are in the tower's existing world units (19 floors, roof ~43m, marina z=43–59).
export const SHOTS = Object.freeze([
  { id: 'waterfront-reveal', label: '01 · Waterfront hero reveal', seconds: 4, mode: 'dusk', fov: 47,
    from: { eye: [-24, 2.4, 55], look: [0, 19, 0] }, to: { eye: [-9, 3.2, 49], look: [0, 20, 0] } },
  { id: 'marina-glide', label: '02 · Yacht club tracking shot', seconds: 4, mode: 'day', fov: 48,
    from: { eye: [27, 5.2, 67], look: [0, 10, 28] }, to: { eye: [14, 6.5, 61], look: [-1, 12, 23] } },
  { id: 'street-rise', label: '03 · Street-level crane reveal', seconds: 4, mode: 'dusk', fov: 50,
    from: { eye: [19, 2.2, 29], look: [0, 12, 0] }, to: { eye: [17, 11, 37], look: [0, 22, 0] } },
  { id: 'facade-slide', label: '04 · Balcony and façade detail', seconds: 3, mode: 'dusk', fov: 42,
    from: { eye: [-12, 28, 19], look: [0, 30, 1] }, to: { eye: [6, 30, 18], look: [0, 31, 1] } },
  { id: 'aerial-orbit', label: '05 · Aerial district flyover', seconds: 4, mode: 'day', fov: 48,
    from: { eye: [54, 55, 68], look: [0, 14, 12] }, to: { eye: [27, 44, 75], look: [0, 18, 10] } },
  { id: 'night-dolly', label: '06 · Nighttime approach', seconds: 4, mode: 'night', fov: 47,
    from: { eye: [12, 8, 76], look: [0, 19, 0] }, to: { eye: [5, 6, 60], look: [0, 20, 0] } },
  { id: 'restaurant-terrace', label: '07 · Waterfront restaurant', seconds: 3, mode: 'dusk', fov: 49,
    from: { eye: [-20.3, 2.6, 42.7], look: [-14.3, 1.42, 37.6] }, to: { eye: [-12.5, 2.65, 43], look: [-14.3, 1.65, 35.9] } },
  { id: 'promenade-life', label: '08 · Pedestrian promenade', seconds: 3, mode: 'day', fov: 50,
    from: { eye: [-9, 2.28, 29.4], look: [-5.4, 1.12, 24.6] }, to: { eye: [-3.5, 2.2, 28.4], look: [-1.2, 1.18, 24.4] } },
  { id: 'vehicle-track', label: '09 · Street traffic tracking', seconds: 3, mode: 'dusk', fov: 48,
    from: { eye: [12.3, 2.12, 25.9], look: [5.6, .85, 18.43] }, to: { eye: [19, 2.24, 25.2], look: [13.8, .91, 18.43] } },
  { id: 'garden-arrival', label: '10 · Landscaped lobby arrival', seconds: 3, mode: 'day', fov: 51,
    from: { eye: [-17, 2.35, 17.1], look: [-11.7, 2.05, 9.8] }, to: { eye: [-9.5, 2.45, 15.9], look: [-11.8, 2.15, 9.6] } },
  { id: 'loft-interior', label: '11 · Loft 14 interior', seconds: 3, mode: 'dusk', fov: 51, scene: 'loft-living',
    from: { eye: [-6, 2.85, 6.5], look: [-3.4, 1.08, -.65] }, to: { eye: [-.85, 2.55, 5.7], look: [-3.55, 1.12, -.75] } },
  { id: 'penthouse-interior', label: '12 · Penthouse 19 salon', seconds: 3, mode: 'day', fov: 51, scene: 'penthouse-salon',
    from: { eye: [-5.8, 2.9, 6.5], look: [-3.3, 1.12, -.7] }, to: { eye: [-.6, 2.6, 5.8], look: [-3.45, 1.08, -.8] } },
]);

export function isCaptureMode(location) {
  return /^\/shopify-templates\/maison-08\/?$/.test(location.pathname)
    && new URLSearchParams(location.search).get('capture') === '1';
}

export function frameCount(shot, fps) {
  if (!SHOTS.includes(shot) || ![24, 30, 60].includes(fps)) throw new Error('Invalid capture shot or frame rate');
  return shot.seconds * fps;
}

const lerp = (a, b, t) => a + (b - a) * t;
const vector = (a, b, t) => t===0?[...a]:t===1?[...b]:a.map((value, index) => lerp(value, b[index], t));
export function poseAt(shot, index, fps) {
  const total = frameCount(shot, fps);
  if (!Number.isInteger(index) || index < 0 || index >= total) throw new RangeError('Invalid capture frame');
  const x = index / (total - 1);
  // Quintic ease-in/out: both velocity and acceleration are zero at each endpoint.
  const t = x * x * x * (x * (x * 6 - 15) + 10);
  return { eye: vector(shot.from.eye, shot.to.eye, t), look: vector(shot.from.look, shot.to.look, t),
    fov: shot.fov, mode: shot.mode, scene: shot.scene || 'tower', time: index / fps };
}

export function makeIvf(chunks, { width, height, fps }) {
  const header = new Uint8Array(32);
  const view = new DataView(header.buffer);
  header.set([68, 75, 73, 70], 0); // DKIF
  view.setUint16(6, 32, true);
  header.set([86, 80, 56, 48], 8); // VP80
  view.setUint16(12, width, true);
  view.setUint16(14, height, true);
  view.setUint32(16, fps, true);
  view.setUint32(20, 1, true);
  view.setUint32(24, chunks.length, true);
  const parts = [header];
  const sorted = [...chunks].sort((a, b) => a.timestamp - b.timestamp);
  for (const [index, chunk] of sorted.entries()) {
    if (Math.round(chunk.timestamp * fps / 1e6) !== index) throw new Error(`Frame ${index} missing or duplicated`);
    const frameHeader = new DataView(new ArrayBuffer(12));
    frameHeader.setUint32(0, chunk.data.byteLength, true);
    frameHeader.setBigUint64(4, BigInt(index), true);
    parts.push(frameHeader.buffer, chunk.data);
  }
  return new Blob(parts, { type: 'video/x-ivf' });
}

export async function exportShot({ adapter, shot, fps = 60, width = 1080, height = 1920, signal, onProgress = () => {},
  Encoder = globalThis.VideoEncoder, Frame = globalThis.VideoFrame, timeoutMs = 600_000, maxBytes = 96 * 1024 * 1024 }) {
  if (!Encoder || !Frame) throw new Error('Use a current desktop Chromium browser with WebCodecs.');
  if (![[1080, 1920], [1920, 1080], [720, 1280], [1280, 720]].some(([w, h]) => w === width && h === height)) throw new Error('Unsupported capture size');
  const total = frameCount(shot, fps);
  const config = { codec: 'vp8', width, height, bitrate: 16_000_000, framerate: fps, latencyMode: 'quality' };
  if (!(await Encoder.isConfigSupported(config)).supported) throw new Error('This browser cannot encode VP8 at the selected resolution; try HD/30 fps.');
  const chunks = [];
  let bytes = 0, failure, encoder, opened = false;
  const started = Date.now();
  function check() {
    if (signal?.aborted) throw signal.reason || new Error('Cancelled');
    if (failure) throw failure;
    if (Date.now() - started > timeoutMs) throw new Error('Capture timed out; try 720p or 30 fps.');
  }
  try {
    check();
    adapter.begin({ width, height });
    opened = true;
    encoder = new Encoder({ output(chunk) {
      if (failure) return;
      bytes += chunk.byteLength;
      if (bytes > maxBytes) { failure = new Error('Capture exceeded memory budget'); return; }
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      chunks.push({ timestamp: chunk.timestamp, data });
    }, error(error) { failure = error; } });
    encoder.configure(config);
    for (let index = 0; index < total; index++) {
      check();
      const canvas = adapter.renderFrame(poseAt(shot, index, fps));
      if (canvas.width !== width || canvas.height !== height) throw new Error('Unexpected rendered frame dimensions');
      const timestamp = Math.round(index * 1e6 / fps);
      const frame = new Frame(canvas, { timestamp, duration: Math.round((index + 1) * 1e6 / fps) - timestamp });
      try { encoder.encode(frame, { keyFrame: index % fps === 0 }); }
      finally { frame.close(); }
      if (encoder.encodeQueueSize >= 8) await encoder.flush();
      if (index % 4 === 0 || index === total - 1) {
        onProgress(index + 1, total);
        await new Promise(resolve => setTimeout(resolve, 0)); // UI stays cancellable, no dependence on display refresh.
      }
    }
    await encoder.flush();
    check();
    if (chunks.length !== total) throw new Error(`Expected ${total} frames, encoded ${chunks.length}`);
    return { blob: makeIvf(chunks, { width, height, fps }), total, fps };
  } finally {
    try { if (encoder && encoder.state !== 'closed') encoder.close(); }
    finally { if (opened) adapter.end(); }
  }
}

export function installCaptureStudio(adapter) {
  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.textContent = 'Capture Studio';
  launcher.style.cssText = 'position:fixed;bottom:20px;right:20px;z-index:10000;padding:12px 18px;background:#181b20;color:white;border:1px solid #a7aab1;border-radius:6px;font:600 14px system-ui;cursor:pointer';
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'border:1px solid #70727a;border-radius:12px;background:#181b20;color:white;padding:24px;width:min(440px,90vw);max-width:90vw;box-sizing:border-box;font:14px/1.5 system-ui';
  // Static UI markup only; no user-provided HTML.
  dialog.innerHTML = '<h2 style="margin:0 0 12px;font-size:22px">MAISON 08 · Capture Studio</h2><p>Real WebGL frames, rendered one at a time. Download a silent VP8/IVF clip for editing.</p><form style="display:grid;gap:12px"><label>Camera path <select name="shot" style="display:block;width:100%;color:#111;background:white"></select></label><label>Resolution <select name="size" style="display:block;width:100%;color:#111;background:white"><option value="1080x1920">Portrait · 1080×1920</option><option value="1920x1080">Landscape · 1920×1080</option><option value="720x1280">Portrait · 720×1280</option><option value="1280x720">Landscape · 1280×720</option></select></label><label>Frame rate <select name="fps" style="display:block;width:100%;color:#111;background:white"><option value="60">60 fps</option><option value="30">30 fps</option><option value="24">24 fps</option></select></label><progress max="1" value="0" style="width:100%"></progress><output role="status" aria-live="polite">Ready</output><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="submit">Render &amp; download</button><button type="button" data-cancel>Close</button></div><a hidden data-download style="color:#a8d4ff">Download rendered clip again</a></form>';
  const form = dialog.querySelector('form');
  const { shot, size, fps } = form.elements;
  for (const preset of SHOTS) shot.add(new Option(preset.label, preset.id));
  const progress = form.querySelector('progress');
  const status = form.querySelector('output');
  const submit = form.querySelector('[type=submit]');
  const cancel = form.querySelector('[data-cancel]');
  const download = form.querySelector('[data-download]');
  let controller, url, destroyed = false;
  launcher.addEventListener('click', () => dialog.showModal());
  cancel.addEventListener('click', () => controller ? controller.abort() : dialog.close());
  dialog.addEventListener('cancel', event => { if (controller) { event.preventDefault(); controller.abort(); } });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (controller || destroyed) return;
    const preset = SHOTS.find(entry => entry.id === shot.value);
    const [width, height] = size.value.split('x').map(Number);
    const rate = Number(fps.value);
    controller = new AbortController();
    for (const element of [shot, size, fps, submit]) element.disabled = true;
    cancel.textContent = 'Cancel render';
    progress.value = 0;
    status.textContent = 'Checking encoder…';
    try {
      const result = await exportShot({ adapter, shot: preset, width, height, fps: rate, signal: controller.signal,
        timeoutMs: width * height >= 2_000_000 || rate === 60 ? 2_100_000 : 600_000,
        onProgress(done, total) { progress.max = total; progress.value = done; status.textContent = `Rendered ${done} / ${total} frames`; } });
      if (destroyed) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(result.blob);
      download.href = url;
      download.download = `MAISON08-${preset.id}-${width}x${height}-${rate}fps.ivf`;
      download.hidden = false;
      download.click();
      status.textContent = `Complete: ${result.total} genuine frames at ${rate} fps. File ready.`;
    } catch (error) {
      status.textContent = controller.signal.aborted ? 'Capture cancelled.' : `Capture failed: ${error.message}`;
    } finally {
      controller = null;
      for (const element of [shot, size, fps, submit]) element.disabled = false;
      cancel.textContent = 'Close';
    }
  });
  document.body.append(launcher, dialog);
  return {
    setVisible(visible) { launcher.hidden = !visible; if (!visible) { controller?.abort(); dialog.close(); } },
    destroy() { destroyed = true; controller?.abort(); if (url) URL.revokeObjectURL(url); dialog.remove(); launcher.remove(); },
  };
}
