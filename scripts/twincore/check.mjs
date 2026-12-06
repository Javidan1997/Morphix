import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const origin = process.env.BASE || 'http://localhost:5173';
const url = `${origin}/twincore/`;
const evidence = process.env.EVIDENCE_DIR;
if (evidence) await mkdir(evidence,{ recursive:true });
const chrome = process.env.CHROMIUM_PATH || '/usr/bin/chromium';
const launch = args => puppeteer.launch({ executablePath:chrome, args:['--no-sandbox','--disable-dev-shm-usage',...args] });
const browser = await launch(['--enable-unsafe-swiftshader','--use-angle=swiftshader']);
const time = 45000;
const pin = id => `[data-pin="${id}"]`;
const shot = (page,name) => evidence ? page.screenshot({path:join(evidence,`${name}.png`)}) : Promise.resolve();
const viewPin = (page,id) => page.waitForSelector(pin(id),{visible:true,timeout:time});
async function button(page,label) {
  await page.waitForFunction(text=>[...document.querySelectorAll('.tc-replay button')].some(node=>node.textContent.trim()===text&&!node.disabled),{timeout:time},label);
  await page.evaluate(text=>[...document.querySelectorAll('.tc-replay button')].find(node=>node.textContent.trim()===text).click(),label);
}
async function replayStage(page,name) {
  await page.waitForFunction(value=>document.querySelector('.tc-replay h2')?.textContent.includes(value),{timeout:time},name);
}


function observe(page,errors) {
  page.on('pageerror', error=>errors.push(error.message));
  page.on('response', response=>{if(response.status()>=400 && response.url().startsWith(origin))errors.push(response.url());});
}

try {
  const page=await browser.newPage();
  const errors=[];
  const assets=[];
  observe(page,errors);
  page.on('response',response=>{if(response.ok()&&response.url().includes('/twincore-assets/'))assets.push(response.url());});
  await page.setViewport({width:1440,height:900,deviceScaleFactor:1});
  const gallery=await page.goto(`${origin}/shopify-templates`,{waitUntil:'domcontentloaded'});
  assert.equal(gallery.status(),200);
  await page.waitForSelector('.tpl-card-cta[href="/twincore/"]');
  const filterIndex=await page.$eval('.work-filter button', buttons=>buttons.findIndex(button=>button.textContent.trim()==='Industrial digital twin'));
  assert(filterIndex>=0,'Industrial digital twin filter must exist');
  const filter=(await page.$('.work-filter button'))[filterIndex];
  await filter.click();
  await page.waitForFunction(()=>document.querySelectorAll('.tpl-card').length===1);
  assert.equal(await page.$eval('.tpl-card-title',title=>title.textContent),'TWINCORE');
  await page.click('.tpl-card-cta[href="/twincore/"]');
  await viewPin(page,'warehouse');
  assert.match(await page.title(),/Facility overview/);
  assert.match(await page.$eval('.tc-live',value=>value.textContent),/SIMULATED DATA/);
  await page.waitForSelector('canvas',{visible:true,timeout:time});
  assert((await page.$eval('canvas',canvas=>canvas.width*canvas.height))>200_000);
  await page.waitForFunction(()=>['fleet.glb','visitor-car.glb'].every(file=>performance.getEntriesByType('resource').some(entry=>entry.name.endsWith(file))),{timeout:time});
  assert(assets.some(asset=>asset.endsWith('fleet.glb')));
  assert(assets.some(asset=>asset.endsWith('visitor-car.glb')));
  const originalTime=await page.$eval('.tc-header-time',element=>element.dateTime);
  await page.waitForFunction(value=>document.querySelector('.tc-header-time').dateTime!==value,{},originalTime);
  await shot(page,'twincore-campus');
  await page.click('[aria-label="Camera presets"]');
  await page.click('.tc-popover button:nth-child(2)');
  const current=await page.$eval(pin('warehouse'),element=>element.style.transform);
  await page.waitForFunction((selector,before)=>document.querySelector(selector)?.style.transform!==before,{timeout:time},pin('warehouse'),current);
  await page.click('[aria-label="Camera presets"]');
  await page.click('.tc-popover button:first-child');
  await viewPin(page,'warehouse');
  await page.click('[aria-label="Pan camera"]');
  assert.equal(await page.$eval('[aria-label="Pan camera"]',button=>button.getAttribute('aria-pressed')),'true');
  await page.click('[aria-label="Orbit camera"]');
  await page.click('[aria-label="Enter fullscreen"]');
  await page.waitForSelector('[aria-label="Exit fullscreen"]');
  await page.click('[aria-label="Exit fullscreen"]');
  await viewPin(page,'warehouse');
  await page.click(pin('warehouse'));
  await viewPin(page,'CV-204');
  assert.match(page.url(),/#assets\/warehouse$/);
  await page.click(pin('CV-204'));
  await page.waitForSelector('.tc-asset-heading');
  assert.match(await page.$eval('h1',heading=>heading.textContent),/CV-204/);
  await shot(page,'twincore-warehouse');
  const wideMotor=await page.$eval(pin('CV-204'),element=>element.style.transform);
  await page.click('[aria-label="Camera presets"]');
  await page.click('.tc-popover button:last-child');
  await page.waitForFunction((selector,before)=>{
    const marker=document.querySelector(selector);
    return marker?.style.visibility==='visible' && marker.style.transform!==before;
  },{timeout:time},pin('CV-204'),wideMotor);
  await shot(page,'twincore-equipment-close-up');
  await page.click('[aria-label="Search all equipment"]');
  await page.type('[aria-label="Search equipment"]','Hydraulic');
  await page.waitForFunction(()=>document.querySelectorAll('.tc-asset-rows button').length===1);
  await page.click('.tc-asset-rows button');
  await viewPin(page,'PR-301');
  assert.match(await page.$eval('h1',heading=>heading.textContent),/Hydraulic press/);
  await shot(page,'twincore-assembly');
  await page.click('.tc-view-name');
  await page.click('.tc-popover button:last-child');
  await viewPin(page,'SB-002');
  await page.click(pin('HV-012'));
  await page.waitForFunction(()=>document.querySelector('h1').textContent.includes('Cooling plant'));
  await shot(page,'twincore-utilities');

  await page.click('.tc-nav-links a[href="#events"]');
  await page.waitForSelector('.tc-scenario');
  await page.select('.tc-scenario label:first-of-type select','CV-211');
  await page.select('.tc-scenario label:nth-of-type(2) select','offline');
  await page.waitForSelector('.tc-scenario-current .tc-offline');
  assert.match(await page.$eval('tbody tr:first-child',row=>row.textContent),/CV-211.*offline/i);
  await page.click('tbody tr:first-child .tc-text-button');
  await viewPin(page,'CV-211');
  await page.waitForSelector('.tc-viewport [data-pin="CV-211"].tc-offline');
  assert.match(await page.$eval('.tc-anomaly',alert=>alert.textContent),/Simulated equipment outage/);
  await page.click('.tc-nav-links a[href="#analytics"]');
  await page.waitForSelector('.tc-chart-large');
  await page.click('.tc-range button:nth-child(2)');
  assert.equal(await page.$eval('.tc-range button:nth-child(2)',button=>button.getAttribute('aria-pressed')),'true');
  await page.select('.tc-analytics .tc-filters label:nth-child(1) select','CV-211');
  await page.select('.tc-analytics .tc-filters label:nth-child(2) select','throughput');
  await page.waitForFunction(()=>document.querySelector('.tc-chart-large svg').getAttribute('aria-label').includes('current 0'));
  await shot(page,'twincore-analytics');
  await page.click('.tc-nav-links a[href="#maintenance"]');
  await page.waitForSelector('.tc-service-records');
  await page.select('[aria-label="Filter maintenance by equipment"]','CV-204');
  await page.click('.tc-service-summary');
  await page.waitForSelector('.tc-service-detail');
  assert.match(await page.$eval('.tc-service-summary',button=>button.textContent),/CV-204/);
  await page.click('.tc-service-detail button');
  await viewPin(page,'CV-204');

  await page.click('.tc-nav-links a[href="#overview"]');
  await button(page,'Start incident replay');
  await button(page,'Pause');
  await replayStage(page,'Baseline');
  assert.match(await page.$eval('.tc-live',label=>label.textContent),/REPLAY.*SIMULATED/);
  await viewPin(page,'CV-211');
  await button(page,'Next stage');
  await replayStage(page,'Outage');
  await page.waitForSelector('[data-pin="CV-211"].tc-offline');
  assert.match(await page.$eval('.tc-inspector',panel=>panel.textContent),/Throughput0 units\/h/);
  await page.click('.tc-nav-links a[href="#events"]');
  await page.waitForSelector('.tc-scenario label:nth-of-type(2) select:disabled');
  const replayRows=()=>page.$$eval('tbody tr',rows=>rows.map(row=>row.textContent));
  assert.ok((await replayRows()).some(row=>/CV-211.*offline/i.test(row)));
  await button(page,'Next stage');
  await replayStage(page,'Recovery');
  assert.ok((await replayRows()).some(row=>/CV-211.*restored/i.test(row)));
  await button(page,'Play again');
  await button(page,'Pause');
  await replayStage(page,'Baseline');
  await button(page,'Exit replay');
  await page.waitForSelector('.tc-page-overview .tc-replay-launch');
  assert.doesNotMatch(await page.$eval('.tc-live',label=>label.textContent),/REPLAY/);
  // The pre-existing offline override applied above has not been overwritten by replay.
  await page.click('.tc-nav-links a[href="#events"]');
  await page.waitForSelector('.tc-scenario label:first-of-type select');
  await page.select('.tc-scenario label:first-of-type select','CV-211');
  await page.waitForFunction(()=>document.querySelector('.tc-scenario label:nth-of-type(2) select').value==='offline',{timeout:time});

  assert.deepEqual(errors,[]);

  const mobile=await browser.newPage();
  const mobileErrors=[];
  observe(mobile,mobileErrors);
  await mobile.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await mobile.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await mobile.goto(url,{waitUntil:'domcontentloaded'});
  await viewPin(mobile,'warehouse');
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert(await mobile.$eval('[data-pin="loading"]',element=>element.classList.contains('tc-pin-left')));
  await shot(mobile,'twincore-mobile');
  await mobile.tap(pin('warehouse'));
  await viewPin(mobile,'CV-204');
  await mobile.tap(pin('CV-204'));
  await mobile.waitForFunction(()=>document.querySelector('h1').textContent.includes('CV-204'));
  assert.match(await mobile.$eval('h1',heading=>heading.textContent),/CV-204/);
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await mobile.tap('.tc-nav-links a[href="#overview"]');
  await button(mobile,'Start incident replay');
  await button(mobile,'Pause');
  await replayStage(mobile,'Baseline');
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await button(mobile,'Next stage');
  await replayStage(mobile,'Outage');
  await button(mobile,'Exit replay');
  await mobile.waitForSelector('.tc-page-overview .tc-replay-launch');
  assert.deepEqual(mobileErrors,[]);
} finally { await browser.close(); }

const fallback=await launch(['--disable-webgl']);
try {
  const page=await fallback.newPage();
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('.tc-scene-state')?.textContent.includes('WebGL unavailable'));
  await page.click('.tc-nav-links a[href="#assets/CV-204"]');
  await page.waitForSelector('.tc-asset-heading');
  assert.match(await page.$eval('.tc-asset-heading',heading=>heading.textContent),/CV-204/);
} finally { await fallback.close(); }
console.log('Verified gallery, 3D campus, camera presets and fullscreen, all three interiors, asset search, scenario synchronization, analytics, maintenance, mobile and WebGL fallback.');
