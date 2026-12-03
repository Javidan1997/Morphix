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
async function open(page, path = '#residence') {
  const response = await page.goto(demo + path, { waitUntil: 'networkidle0' });
  if (response) assert([200, 304].includes(response.status()), `${path}: HTTP ${response.status()}`);
  if (path === '#residence') await room(page, 'overview');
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
  page.on('console', message => {
    if (message.type() === 'error' && /WebGL|shader/i.test(message.text())) errors.push(message.text());
  });
  page.on('response', response => {
    if (response.url().startsWith(origin) && response.status() >= 400) errors.push(response.url());
  });
  page.on('request', request => {
    if (/\/cart(?:\/|\.js|$)|\/checkout(?:\/|$)/.test(new URL(request.url()).pathname)) cartRequests.push(request.url());
  });

  const gallery = await page.goto(`${origin}/shopify-templates`, { waitUntil: 'domcontentloaded' });
  assert.equal(gallery.status(), 200);
  await page.waitForSelector('.tpl-card-cta[href="/shopify-templates/maison-08"]');
  assert.equal(await page.$$('.tpl-card-cta[href^="/shopify-templates/"]').then(cards => cards.length), 8);
  await open(page, '');
  assert.equal(await page.$eval('.maison-tower h1', element => element.textContent), 'A residence above the water.');
  await page.waitForSelector('[data-maison-tower][data-live="true"] [data-tower-canvas] canvas', { visible: true, timeout: 40000 });
  await shot(page, 'tower-default-3d');
  await page.click('[data-tower-enable]');
  await page.waitForFunction(() => {
    const canvas = document.querySelector('[data-tower-sea]');
    const pixels = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
    return pixels.some((value, index) => index % 4 === 3 && value > 0);
  });
  assert.equal(await page.$eval('.maison-tower-weather', layer => getComputedStyle(layer, '::before').animationName), 'maison-cloud-drift');
  await shot(page, 'tower-poster-desktop');
  await page.click('[data-tower-select="loft-living"]');
  assert.match(await page.$eval('.maison-tower-enter', link => link.href), /\/residences\/loft-14$/);
  await page.click('.maison-tower-enter');
  await room(page, 'loft-living');
  assert.equal(await page.$eval('.maison-residence-title h1', heading => heading.textContent), 'Loft 14');
  await page.waitForSelector('.is-residence-live [data-residence-canvas] canvas', { visible: true, timeout: 25000 });
  const loftLamp = '[data-residence-product="dome-lamp"]';
  await page.waitForFunction(selector => Boolean(document.querySelector(selector)?.style.left), {}, loftLamp);
  const loftX = await page.$eval(loftLamp, element => element.style.left);
  await page.focus('[data-residence-canvas]');
  await page.keyboard.press('ArrowLeft');
  await page.waitForFunction((selector, x) => document.querySelector(selector).style.left !== x, {}, loftLamp, loftX);
  await shot(page, 'loft-cutaway');
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-residence-orbit][aria-pressed="false"]');
  assert.equal(await page.$('[data-residence-canvas] canvas'), null, 'Returning to still mode releases WebGL');
  await page.$eval('[data-room-frame] img', image => image.decode());
  await shot(page, 'loft-desktop');
  await page.click('.maison-room-next');
  await room(page, 'loft-dining');
  await page.waitForSelector('.is-residence-live [data-residence-canvas] canvas', { visible: true, timeout: 25000 });
  assert.match(new URL(page.url()).pathname, /\/residences\/loft-14\/dining$/);
  await page.click('[data-maison-spot="loft-dining-arc-dining-table"]');
  await page.waitForSelector('.maison-preview[open]');
  assert.match(await page.$eval('#maison-preview-title', title => title.textContent), /Arc Dining Table/);
  await page.keyboard.press('Escape');
  await page.goBack();
  await room(page, 'loft-living');
  await page.click('[data-room-mount] [data-maison-room="tower"]');
  await room(page, 'tower');
  await page.click('[data-tower-select="penthouse-salon"]');
  await page.click('.maison-tower-enter');
  await room(page, 'penthouse-salon');
  await page.waitForSelector('.is-residence-live [data-residence-canvas] canvas', { visible: true, timeout: 25000 });
  await page.waitForSelector('[data-residence-product="cloud-sofa"]:not([hidden])');
  await shot(page, 'penthouse-cutaway');
  await page.click('.maison-room-next');
  await room(page, 'penthouse-loggia');
  await page.waitForSelector('.is-residence-live [data-residence-canvas] canvas', { visible: true, timeout: 25000 });
  await page.waitForSelector('[data-residence-product="olive-lounge-chair"]:not([hidden])');
  await page.click('[data-residence-product="olive-lounge-chair"]');
  await page.waitForSelector('.maison-preview[open]');
  assert.match(await page.$eval('#maison-preview-title', title => title.textContent), /Olive Lounge Chair/);
  await page.keyboard.press('Escape');
  await shot(page, 'penthouse-loggia-cutaway');
  await page.click('[data-room-mount] [data-maison-room="tower"]');
  await room(page, 'tower');
  await page.click('[data-tower-select="overview"]');
  await page.waitForSelector('[data-maison-tower][data-live="true"] [data-tower-canvas] canvas', { visible: true, timeout: 40000 });
  await page.click('[data-tower-enable]');
  await page.click('[data-tower-mode="day"]');
  await page.waitForFunction(() => {
    const photo = document.querySelector('[data-tower-still] picture:last-child img');
    return photo?.complete && photo.currentSrc.includes('-tower-day.webp');
  });
  await page.click('[data-tower-mode="night"]');
  await page.waitForFunction(() => {
    const photo = document.querySelector('[data-tower-still] picture:last-child img');
    return photo?.complete && photo.currentSrc.includes('-tower-night.webp');
  });
  await page.click('[data-tower-enable]');
  await page.waitForSelector('[data-maison-tower][data-live="true"] [data-tower-canvas] canvas', { visible: true, timeout: 40000 });
  await page.waitForSelector('[data-tower-controls]:not([hidden])');
  const towerPin = '[data-tower-marker="overview"]';
  const start = await page.$eval(towerPin, pin => pin.style.top);
  await page.focus('[data-tower-visual]');
  await page.keyboard.press('ArrowUp');
  await page.waitForFunction((selector, y) => document.querySelector(selector).style.top !== y, {}, towerPin, start);
  const initialGap = await page.evaluate(() => ['overview', 'loft-living'].map(id => parseFloat(document.querySelector(`[data-tower-marker="${id}"]`).style.top)).reduce((a,b) => a-b));
  await page.click('[data-tower-zoom="-160"]');
  await page.waitForFunction(before => {
    const pins = ['overview', 'loft-living'].map(id => parseFloat(document.querySelector(`[data-tower-marker="${id}"]`).style.top));
    return pins[0] - pins[1] > before + 1;
  }, {}, initialGap);
  await page.click('[data-tower-reset]');
  await page.waitForFunction((selector, y) => Math.abs(parseFloat(document.querySelector(selector).style.top) - parseFloat(y)) < .09, {}, towerPin, start);
  await shot(page, 'tower-night-3d');
  await page.click('[data-tower-marker]');
  await room(page, 'overview');
  await page.waitForSelector('.maison-model.is-live canvas', { visible: true, timeout: 45000 });
  assert.equal(new URL(page.url()).hash, '#residence');
  await page.click('[data-maison-room="tower"]');
  await room(page, 'tower');
  await page.waitForSelector('[data-maison-tower][data-live="true"] [data-tower-canvas] canvas', { visible: true });
  await page.click('[data-tower-mode="dusk"]');
  await page.click('[data-tower-enable]');
  await open(page, '/collection');
  await open(page);
  assert.equal(await page.$eval('.maison-overview h1', element => element.textContent), 'A home worth exploring.');
  await page.waitForSelector('.maison-model.is-live canvas', { visible: true, timeout: 45000 });
  await shot(page, 'house-desktop');

  await page.hover('[data-room-marker][data-maison-room="dining"]');
  await page.waitForSelector('[data-room-card="dining"]:not([hidden])');
  await page.waitForSelector('.maison-model.is-live canvas', { visible: true, timeout: 20000 });
  const marker = '[data-room-marker][data-maison-room="dining"]';
  await page.waitForFunction(selector => Boolean(document.querySelector(selector).style.left), {}, marker);
  const initialX = await page.$eval(marker, element => element.style.left);
  await page.focus('[data-maison-canvas]');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction((selector, x) => document.querySelector(selector).style.left !== x, {}, marker, initialX);
  const rotatedX = await page.$eval(marker, element => element.style.left);
  await page.click('[data-maison-zoom="-160"]');
  await page.waitForFunction((selector, x) => document.querySelector(selector).style.left !== x, {}, marker, rotatedX);
  await page.click('[data-maison-reset]');
  await page.waitForFunction((selector, x) => document.querySelector(selector).style.left === x, {}, marker, initialX);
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
  await page.waitForSelector('.maison-model.is-live canvas', { visible: true, timeout: 45000 });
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
  await open(page, '');
  await page.waitForSelector('[data-maison-tower][data-live="true"] [data-tower-canvas] canvas', { visible: true, timeout: 45000 });
  const profile = await page.evaluate(() => ({
    poster: document.querySelector('[data-tower-still] img').currentSrc,
    images: performance.getEntriesByType('resource').filter(entry => entry.initiatorType === 'img').reduce((total, entry) => total + entry.encodedBodySize, 0),
    thirdDimension: performance.getEntriesByType('resource').some(entry => /maison-08-(tower\.js|viewer\.js|house\.glb)/.test(entry.name)),
    duration: performance.getEntriesByType('navigation')[0].duration,
  }));
  assert.match(profile.poster, /tower-dusk-mobile\.webp/);
  assert(profile.images > 0 && profile.images < 150 * 1024, JSON.stringify(profile));
  assert.equal(profile.thirdDimension, true);
  await shot(page, 'tower-3d-mobile-default');
  await page.tap('[data-tower-enable]');
  assert.equal(await page.$eval('.maison-tower-weather', layer => getComputedStyle(layer, '::before').animationName), 'none');
  await shot(page, 'tower-poster-mobile');
  await page.tap('[data-tower-select="penthouse-salon"]');
  await page.tap('.maison-tower-enter');
  await room(page, 'penthouse-salon');
  await page.waitForSelector('.is-residence-live [data-residence-canvas] canvas', { visible: true, timeout: 45000 });
  await page.tap('[data-residence-orbit]');
  await page.waitForFunction(() => document.querySelector('[data-room-frame] img').currentSrc.includes('penthouse-salon-portrait.webp'));
  await page.$eval('[data-room-frame] img', image => image.decode());
  await shot(page, 'penthouse-mobile');
  await page.tap('.maison-room-next');
  await room(page, 'penthouse-loggia');
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.tap('[data-room-mount] [data-maison-room="tower"]');
  await room(page, 'tower');
  await page.tap('[data-tower-select="overview"]');
  await page.tap('.maison-tower-enter');
  await room(page, 'overview');
  await page.waitForSelector('.maison-model.is-live canvas', { visible: true, timeout: 45000 });
  await shot(page, 'house-mobile');
  const bedroomTab = '[data-maison-room-tab][data-maison-room="bedroom"]';
  await page.tap(bedroomTab);
  assert.equal(await page.$eval(bedroomTab, card => card.getAttribute('aria-current')), 'true');
  assert.equal(await page.$eval('[data-mobile-enter-label]', label => label.textContent.trim()), 'Enter Bedroom');
  assert.equal(new URL(page.url()).pathname, '/shopify-templates/maison-08');
  await page.tap('.maison-mobile-enter');
  await room(page, 'bedroom');
  await page.waitForFunction(() => {
    const image = document.querySelector('[data-room-frame] img');
    return image?.complete && image.naturalWidth > 0 && /bedroom-portrait\.webp/.test(image.currentSrc);
  });
  await page.$eval('[data-room-frame] img', image => image.decode());
  await shot(page, 'bedroom-mobile');
  await page.click('[data-maison-menu]');
  await page.waitForSelector('.maison-nav a[href$="collection"]', { visible: true });
  await Promise.all([page.waitForNavigation(), page.click('.maison-nav a[href$="collection"]')]);
  assert.equal(await page.$$('.maison-item').then(items => items.length), pieces.length);
  await shot(page, 'collection-mobile');
  for (const path of ['#residence', '/rooms/living', '/rooms/dining', '/rooms/bedroom', '/rooms/terrace', '/collection', '/products/cloud-sofa', '/journal']) {
    await open(page, path);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path);
  }
  await open(page, '/rooms/living');
  assert.match(await page.$eval('[data-room-frame] img', image => image.currentSrc), /living-portrait\.webp/);
  await page.waitForSelector('.maison-room-collection', { visible: true });
  await page.click('[data-maison-spot="living-cloud-sofa"]');
  await page.waitForSelector('.maison-preview[open]');
  assert.equal(await page.$eval('.maison-preview', dialog => Math.round(dialog.getBoundingClientRect().width)), 390);
  await shot(page, 'living-preview-mobile');
  await page.keyboard.press('Escape');
  await page.focus('[data-maison-room="overview"]');
  await page.keyboard.press('Enter');
  await room(page, 'overview');
  await client.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await client.send('Network.emulateNetworkConditions', {
    offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1,
  });
  await page.waitForSelector('.maison-model.is-live canvas', { visible: true, timeout: 25000 });
  const ratio = await page.$eval('.maison-model canvas', canvas => canvas.width / canvas.clientWidth);
  assert(ratio >= 1.9, `Phone canvas density was ${ratio}`);
  const box = await page.$eval('.maison-model', model => model.getBoundingClientRect().toJSON());
  const touchY = Math.round(box.y + box.height * .29);
  const touchX = Math.round(box.x + box.width * .47);
  await page.waitForFunction(selector => Boolean(document.querySelector(selector).style.left), {}, marker);
  const mobileX = await page.$eval(marker, element => element.style.left);
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchStart', touchPoints: [{ x: touchX - 22, y: touchY, id: 1 }, { x: touchX + 22, y: touchY, id: 2 }],
  });
  await client.send('Input.dispatchTouchEvent', {
    type: 'touchMove', touchPoints: [{ x: touchX - 42, y: touchY, id: 1 }, { x: touchX + 42, y: touchY, id: 2 }],
  });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await page.waitForFunction((selector, x) => document.querySelector(selector).style.left !== x, {}, marker, mobileX);
  await page.tap('[data-maison-reset]');
  await shot(page, 'house-3d-mobile');
  await page.setViewport({ width: 320, height: 700, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await open(page, '/rooms/living');
  await page.tap('[data-maison-spot="living-cloud-sofa"]');
  await page.waitForSelector('.maison-preview[open]');
  assert.equal(await page.$eval('.maison-preview', dialog => Math.round(dialog.getBoundingClientRect().width)), 320);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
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
  await open(page, '');
  await page.waitForSelector('[data-maison-tower][data-failed="true"]');
  await page.click('[data-tower-mode="night"]');
  await page.waitForFunction(() => {
    const photo = document.querySelector('[data-tower-still] picture:last-child img');
    return photo?.complete && photo.currentSrc.includes('-tower-night.webp');
  });
  await page.click('.maison-tower-enter');
  await room(page, 'overview');
  await page.waitForSelector('[data-maison-orbit]:disabled');
  assert(await page.$eval('.maison-model img', element => element.complete && element.naturalWidth > 0));
  await chooseRoom(page, 'terrace');
  console.log('Verified static fallback and room navigation with WebGL disabled');
} finally {
  await fallback.close();
}

