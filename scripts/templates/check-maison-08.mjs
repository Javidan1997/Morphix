import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';
import { maisonRoutes } from '../../shopify/demo/maison-08.mjs';
import { pieces } from '../../shopify/src/maison-08/catalog.js';

const origin = process.env.BASE || 'http://localhost:5173';
const demo = `${origin}/shopify-templates/maison-08`;
const evidence = process.env.EVIDENCE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });

async function launch(extra = []) {
  return puppeteer.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', ...extra],
  });
}
async function open(page, path = '') {
  const response = await page.goto(demo + path, { waitUntil: 'networkidle0' });
  assert([200, 304].includes(response.status()), `${path}: HTTP ${response.status()}`);
}
async function shot(page, name) {
  if (evidence) await page.screenshot({ path: join(evidence, name + '.png') });
}
async function room(page, key) {
  await page.waitForSelector(`[data-maison-house][data-room="${key}"]`);
}
async function chooseRoom(page, key) {
  await page.click(`[data-room-marker][data-maison-room="${key}"]`);
  await room(page, key);
}

const browser = await launch(['--use-angle=swiftshader']);
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
  const errors = [];
  const cartRequests = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('response', response => {
    if (response.url().startsWith(origin) && response.status() >= 400) errors.push(response.url());
  });
  page.on('request', request => {
    if (/\/cart(?:\/|\.js|$)|\/checkout(?:\/|$)/.test(new URL(request.url()).pathname)) cartRequests.push(request.url());
  });

  const gallery = await page.goto(`${origin}/shopify-templates`, { waitUntil: 'domcontentloaded' });
  assert.equal(gallery.status(), 200);
  await page.waitForSelector('.tpl-card-cta[href="/shopify-templates/maison-08"]');
  assert.equal(await page.$$('.tpl-card').then(cards => cards.length), 8);
  await open(page);
  assert.equal(await page.$eval('h1', element => element.textContent), 'A home worth exploring.');
  assert.equal(await page.evaluate(() => performance.getEntriesByType('resource').some(entry => /maison-08-(viewer\.js|house\.glb)/.test(entry.name))), false);
  await shot(page, 'house-desktop');

  await page.hover('[data-room-marker][data-maison-room="dining"]');
  await page.waitForSelector('[data-room-card="dining"]:not([hidden])');
  await page.click('[data-maison-orbit]');
  await page.waitForSelector('.maison-model.is-live canvas', { visible: true, timeout: 20000 });
  const marker = '[data-room-marker][data-maison-room="dining"]';
  const initialX = await page.$eval(marker, element => element.style.left);
  await page.focus('[data-maison-canvas]');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction((selector, x) => document.querySelector(selector).style.left !== x, {}, marker, initialX);
  await shot(page, 'house-3d');
  await chooseRoom(page, 'dining');
  await page.waitForFunction(() => /\/rooms\/dining$/.test(location.pathname));
  assert.match(await page.title(), /Dining room/);
  await page.click('[data-maison-spot="dining-arc-dining-table"]');
  await page.waitForSelector('.maison-preview[open]');
  await page.click('.maison-preview input[data-finish="Natural oak"]');
  await page.waitForFunction(() => document.querySelector('[data-maison-finish]').textContent === 'Natural oak');
  await shot(page, 'dining-preview');
  await page.click('.maison-preview button[type="submit"]');
  await page.waitForSelector('#CartDrawer[open]');
  assert.match(await page.$eval('[data-cart-lines]', element => element.textContent), /The Arc Dining Table\s*Natural oak/);
  await page.click('[data-demo-checkout]');
  await page.waitForSelector('[data-demo-checkout-msg]:not([hidden])');
  assert.deepEqual(cartRequests, []);
  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  await page.click('[data-room-mount] [data-maison-room="bedroom"]');
  await room(page, 'bedroom');
  await page.goBack();
  await room(page, 'dining');
  await page.click('[data-maison-room="overview"]');
  await room(page, 'overview');
  await page.click('[data-maison-orbit]');
  await page.waitForSelector('.maison-model:not(.is-live)');

  for (const path of maisonRoutes) {
    await open(page, path.slice('maison-08'.length));
    const links = await page.$$eval('a[href]', nodes => nodes.map(node => node.getAttribute('href')));
    assert(!links.some(link => /^\/(collections|blogs|pages)\//.test(link)), path);
  }

  await open(page, '/products/cloud-sofa');
  await page.click('.maison-bag-button');
  await page.waitForSelector('#CartDrawer[open]');
  assert.match(await page.$eval('[data-cart-lines]', element => element.textContent), /The Arc Dining Table/);
  await page.click('[data-line-qty="2"]');
  assert.match(await page.$eval('[data-cart-total]', element => element.textContent), /3,780/);
  await page.keyboard.press('Escape');
  await page.click('[data-maison-photo]:last-child');
  assert.match(await page.$eval('[data-maison-variant-image]', element => element.src), /living\.webp/);
  await page.click('[data-maison-quantity="1"]');
  await page.click('[data-maison-product] button[type="submit"]');
  await page.waitForSelector('#CartDrawer[open]');
  assert.match(await page.$eval('[data-cart-lines]', element => element.textContent), /The Cloud Sofa/);
  assert.equal(await page.$eval('[data-cart-count-badge]', element => element.textContent), '4');
  await page.click('.cfg-cart__line:last-child [data-line-qty="1"]');
  await page.waitForSelector('.cfg-cart__line:last-child [data-line-qty="0"]');
  await page.click('.cfg-cart__line:last-child [data-line-qty="0"]');
  assert.equal(await page.$eval('[data-cart-count-badge]', element => element.textContent), '2');
  await page.keyboard.press('Escape');

  await page.setCacheEnabled(false);
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  const client = await page.createCDPSession();
  await client.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await client.send('Network.emulateNetworkConditions', {
    offline: false, latency: 100, downloadThroughput: 180000, uploadThroughput: 75000,
  });
  await open(page);
  const profile = await page.evaluate(() => ({
    poster: document.querySelector('.maison-model img').currentSrc,
    images: performance.getEntriesByType('resource').filter(entry => entry.initiatorType === 'img').reduce((total, entry) => total + entry.encodedBodySize, 0),
    thirdDimension: performance.getEntriesByType('resource').some(entry => /maison-08-(viewer\.js|house\.glb)/.test(entry.name)),
    duration: performance.getEntriesByType('navigation')[0].duration,
  }));
  assert.match(profile.poster, /house-small\.webp/);
  assert(profile.images > 0 && profile.images < 150 * 1024, JSON.stringify(profile));
  assert.equal(profile.thirdDimension, false);
  await shot(page, 'house-mobile');
  await page.click('[data-maison-menu]');
  await page.waitForSelector('.maison-nav a[href$="collection"]', { visible: true });
  await Promise.all([page.waitForNavigation(), page.click('.maison-nav a[href$="collection"]')]);
  assert.equal(await page.$$('.maison-item').then(items => items.length), pieces.length);
  await shot(page, 'collection-mobile');
  for (const path of ['', '/rooms/living', '/rooms/dining', '/rooms/bedroom', '/rooms/terrace', '/collection', '/products/cloud-sofa', '/journal']) {
    await open(page, path);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
  }
  await open(page, '/rooms/living');
  await page.click('[data-maison-spot="living-cloud-sofa"]');
  await page.waitForSelector('.maison-preview[open]');
  assert.equal(await page.$eval('.maison-preview', dialog => Math.round(dialog.getBoundingClientRect().width)), 390);
  await shot(page, 'living-preview-mobile');
  await page.keyboard.press('Escape');
  await page.focus('[data-maison-room="overview"]');
  await page.keyboard.press('Enter');
  await room(page, 'overview');
  assert.deepEqual(errors, []);
  console.log(`Verified ${maisonRoutes.length + 1} storefront routes, 3D, mobile performance, navigation, product forms and demo bag`);
  console.log('Throttled mobile first load:', profile);
} finally {
  await browser.close();
}

const fallback = await launch(['--disable-webgl']);
try {
  const page = await fallback.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  await open(page);
  await page.click('[data-maison-orbit]');
  await page.waitForSelector('[data-maison-orbit]:disabled');
  assert(await page.$eval('.maison-model img', element => element.complete && element.naturalWidth > 0));
  await chooseRoom(page, 'terrace');
  console.log('Verified static fallback and room navigation with WebGL disabled');
} finally {
  await fallback.close();
}
