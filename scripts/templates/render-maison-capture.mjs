// Runs against the locally built Morphix storefront, not a third-party website.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { execFileSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { SHOTS, frameCount } from '../../shopify/src/maison-08/capture-director.js';

const base = new URL(process.env.BASE || 'http://127.0.0.1:5173');
assert(['127.0.0.1', 'localhost', '[::1]'].includes(base.hostname), 'BASE must point to the local demo');
const size = process.env.CAPTURE_SIZE || '720x1280';
const fps = Number(process.env.CAPTURE_FPS || '24');
const requested = (process.env.CAPTURE_SHOTS || 'waterfront-reveal').split(',');
assert(['720x1280', '1280x720', '1080x1920', '1920x1080'].includes(size), 'Invalid resolution');
assert([24, 30, 60].includes(fps), 'Invalid frame rate');
assert(requested.length > 0 && requested.length <= SHOTS.length, 'Select at least one defined shot');
const shots = requested.map(id => {
  const shot = SHOTS.find(value => value.id === id);
  assert(shot, `Unknown shot: ${id}`);
  return shot;
});
const [width, height] = size.split('x').map(Number);
const out = resolve(process.env.CAPTURE_OUT || 'capture-output');
await mkdir(out, { recursive: true });
const renderTimeout = width * height >= 2_000_000 || fps === 60 ? 2_160_000 : 660_000;
const browser = await puppeteer.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--use-angle=swiftshader'],
  protocolTimeout: renderTimeout,
});

function command(executable, args, options = {}) {
  return execFileSync(executable, args, { encoding: 'utf8', timeout: 180_000, maxBuffer: 8 * 1024 * 1024, ...options });
}

const results = [];
try {
  for (const shot of shots) {
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error' && /WebGL|shader|capture/i.test(message.text())) errors.push(message.text());
    });
    try {
      await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
      const response = await page.goto(new URL('/shopify-templates/maison-08?capture=1', base).href, { waitUntil: 'domcontentloaded', timeout: 60_000 });
      assert(response?.ok(), `Demo HTTP ${response?.status()}`);
      await page.waitForSelector('[data-maison-tower][data-live="true"] [data-tower-canvas] canvas', { visible: true, timeout: 90_000 });
      await page.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent === 'Capture Studio'), { timeout: 90_000 });
      await page.evaluate(() => [...document.querySelectorAll('button')].find(button => button.textContent === 'Capture Studio').click());
      await page.waitForSelector('dialog[open] select[name=shot]');
      await page.select('dialog select[name=shot]', shot.id);
      await page.select('dialog select[name=size]', size);
      await page.select('dialog select[name=fps]', String(fps));
      console.log(`Rendering ${shot.id}: ${frameCount(shot, fps)} frames, ${size}, ${fps} fps`);
      await page.click('dialog button[type=submit]');
      await page.waitForFunction(() => /^(Complete:|Capture failed:|Capture cancelled)/.test(document.querySelector('dialog output')?.textContent || ''), { timeout: renderTimeout, polling: 500 });
      const status = await page.$eval('dialog output', element => element.textContent);
      assert(status.startsWith('Complete:'), status);
      // The Capture Studio exposes its already-rendered local Blob via its download link.
      const encoded = await page.$eval('dialog a[data-download]', async link => {
        const blob = await (await fetch(link.href)).blob();
        if (blob.size > 96 * 1024 * 1024) throw new Error('Capture output exceeds memory bound');
        return await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      });
      const stem = `MAISON08-${shot.id}-${size}-${fps}fps`;
      const raw = join(out, `${stem}.ivf`);
      const mp4 = join(out, `${stem}.mp4`);
      await writeFile(raw, Buffer.from(encoded, 'base64'));
      command('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', raw, '-c:v', 'libx264', '-crf', '17', '-preset', 'fast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4]);
      const info = JSON.parse(command('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_frames,duration', '-of', 'json', mp4])).streams[0];
      assert.equal(info.width, width);
      assert.equal(info.height, height);
      assert.equal(info.r_frame_rate, `${fps}/1`);
      assert.equal(Number(info.nb_read_frames), frameCount(shot, fps));
      const frameHashes = command('ffmpeg', ['-v', 'error', '-i', mp4, '-f', 'framemd5', '-']).split('\n').filter(line => /^\d/.test(line)).map(line => line.split(',').at(-1).trim());
      assert(new Set(frameHashes).size >= frameCount(shot, fps) * .5, 'Too few distinct rendered frames');
      command('ffmpeg', ['-v', 'error', '-y', '-i', mp4, '-vf', `fps=1,scale=360:-2,tile=${shot.seconds}x1`, '-frames:v', '1', join(out, `${stem}-contact.jpg`)]);
      assert.equal(errors.length, 0, errors.join('\n'));
      results.push({ shot: shot.id, ...info, uniqueFrameHashes: new Set(frameHashes).size, source: `${stem}.ivf`, video: `${stem}.mp4` });
      console.log(`Verified ${stem}: ${info.nb_read_frames} encoded frames, ${new Set(frameHashes).size} distinct hashes`);
    } catch (error) {
      await page.screenshot({ path: join(out, `${shot.id}-failure.png`) }).catch(() => {});
      await writeFile(join(out, `${shot.id}-errors.txt`), `${error.stack}\n${errors.join('\n')}`);
      throw error;
    } finally {
      await page.close();
    }
  }
} finally {
  await browser.close();
  await writeFile(join(out, 'capture-manifest.json'), JSON.stringify({ results }, null, 2) + '\n');
}
