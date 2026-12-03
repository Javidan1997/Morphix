import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const base=process.env.BASE || 'http://localhost:3000';
const route='/templates/motor-01/';
const evidence=process.env.EVIDENCE_DIR;
if(evidence)await mkdir(evidence,{recursive:true});
const launch=flags=>puppeteer.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox','--disable-dev-shm-usage',...flags]});
const browser=await launch(['--enable-unsafe-swiftshader','--use-angle=swiftshader']);
const snap=(page,name)=>evidence?page.screenshot({path:join(evidence,name+'.png'),captureBeyondViewport:false}):Promise.resolve();
const readButton=(page,label)=>page.locator(`::-p-xpath(//button[normalize-space(.)=${JSON.stringify(label)}])`);
const switchInput=(page,label)=>page.locator(`::-p-xpath(//label[contains(@class,'motor-switch-row') and normalize-space(span/text())=${JSON.stringify(label)}]/input)`);
async function enter(page,url=base+route) {
  const result=await page.goto(url,{waitUntil:'domcontentloaded'});
  assert.equal(result.status(),200);
  await page.waitForFunction(()=>document.querySelector('.motor-stage canvas')&&!document.querySelector('.motor-loading'),{timeout:95000});
  assert.equal(await page.$('.motor-fallback'),null);
}
async function navigate(page,name){
  await page.click(`nav a[href="#${name}"]`);
  await page.waitForSelector(`.motor-app[data-tab="${name}"]`);
}
async function press(page,label) {
  const selector=`button[aria-label="${label}"]`;
  await page.locator(selector).click();
  await page.waitForSelector(`${selector}[aria-pressed="true"]`);
}

try{
  const page=await browser.newPage();
  const errors=[];
  const assets=new Set();
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',response=>{
    if(response.ok())assets.add(response.url());
    if(response.status()>=400&&response.url().startsWith(base))errors.push(response.url());
  });
  await page.setViewport({width:1440,height:900,deviceScaleFactor:1});
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await enter(page);
  assert.match(await page.title(),/MOTOR 01/);
  assert.match(await page.$eval('h1',heading=>heading.innerText),/Toyota\s+GR Supra/);
  assert(assets.has(base+'/motor-01-assets/supra-lod1.glb'));
  assert(await page.$eval('canvas',canvas=>canvas.width*canvas.height<750000));
  await snap(page,'motor-showroom');
  await readButton(page,'Start configuring').click();
  await page.waitForSelector('[data-tab="exterior"]');
  for(const label of ['Obsidian black','Pearl white','Metallic silver','Burgundy red','Copper','Midnight blue','Racing green','Ignition red'])await press(page,label);
  for(const name of ['Gloss','Satin','Matte','Metallic']){
    await readButton(page,name).click();
    assert.equal(await page.$$eval('.motor-choices button[aria-pressed="true"]',buttons=>buttons[0].textContent.trim()),name);
  }
  for(const label of ['Carbon fiber trim','Privacy glass','Headlights','Taillights']) {
    await switchInput(page,label).click();
  }
  await page.click('[aria-label="Signature Showroom"]');
  await page.waitForSelector('[data-environment="signature"]');
  await page.click('[aria-label="Night Studio"]');
  await page.waitForSelector('[data-environment="night"]');
  await snap(page,'motor-night');
  await press(page,'360-degree presentation');
  await page.click('[aria-label="360-degree presentation"]');
  await page.click('[aria-label="Fullscreen"]');
  await page.waitForSelector('[aria-label="Exit fullscreen"]');
  await page.click('[aria-label="Exit fullscreen"]');
  await page.waitForFunction(()=>!document.fullscreenElement&&!document.querySelector('.motor-stage.is-expanded'));
  await page.click('[aria-label="Riviera"]');
  await page.waitForSelector('[data-environment="riviera"]');
  await snap(page,'motor-riviera');

  await navigate(page,'wheels');
  const wheels=await page.$$('.motor-wheels button');
  assert.equal(wheels.length,4);
  for(const button of wheels){
    await button.click();
    assert.equal(await button.evaluate(item=>item.getAttribute('aria-pressed')),'true');
  }
  await press(page,'Red');
  await snap(page,'motor-wheels');

  await navigate(page,'interior');
  for(const color of ['Graphite','Ivory','Burgundy','Cognac'])await press(page,color);
  await readButton(page,'Suede inserts').click();
  await readButton(page,'Brushed aluminium').click();
  await press(page,'Ice');
  for(const name of ['Driver','Dash','Passenger'])await readButton(page,name).click();
  await snap(page,'motor-interior');

  await navigate(page,'engineering');
  const slider=await page.$('input[aria-label="Exploded view separation"]');
  await slider.focus();
  await page.keyboard.press('End');
  await page.waitForSelector('.motor-exploded-key');
  assert.equal(await slider.evaluate(input=>input.value),'100');
  for(const label of ['Left door','Right door','Front bonnet','Rear compartment']) {
    await switchInput(page,label).click();
  }
  await snap(page,'motor-exploded');
  await page.keyboard.press('Home');
  await navigate(page,'summary');
  await readButton(page,'Save configuration').click();
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('configuro.motor01.build.v1')));
  assert.equal(saved.wheel,'forged');
  assert.equal(saved.upholstery,'cognac');
  assert.equal(saved.trim,'aluminium');
  assert.equal(saved.tint,true);
  assert.equal(saved.environment,'riviera');
  await readButton(page,'Share configuration').click();
  await page.waitForFunction(()=>/copied|Select the link/.test(document.querySelector('.motor-toast').textContent));
  const shareLink=await page.$eval('.motor-share-fallback input',input=>input.value).catch(()=>null);
  const target=shareLink ?? base+route+'?build='+encodeURIComponent(JSON.stringify(saved))+'#summary';
  await enter(page,target);
  assert.match(await page.$eval('.motor-panel-scroll',summary=>summary.textContent),/Forged performance/);
  await page.click('[aria-label="Explore in VR"]');
  await page.waitForSelector('.motor-dialog[open]');
  assert.match(await page.$eval('.motor-dialog',dialog=>dialog.textContent),/WebXR-compatible headset/);
  await page.keyboard.press('Escape');
  await readButton(page,'Reset configuration').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('configuro.motor01.build.v1')),null);
  assert.equal(new URL(page.url()).searchParams.has('build'),false);
  assert.deepEqual(errors,[]);

  const mobile=await browser.newPage();
  await mobile.setViewport({width:390,height:844,deviceScaleFactor:2,isMobile:true,hasTouch:true});
  await mobile.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await mobile.evaluateOnNewDocument(()=>{
    window.requestedXR=0;
    Object.defineProperty(navigator,'xr',{configurable:true,value:{
      isSessionSupported:async mode=>mode==='immersive-ar',
      requestSession:async()=>{window.requestedXR++;throw new DOMException('Test: unavailable');},
    }});
  });
  await enter(mobile);
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await snap(mobile,'motor-mobile');
  await mobile.tap('[aria-label="View in AR"]');
  await mobile.waitForSelector('.motor-dialog[open]');
  assert.equal(await mobile.evaluate(()=>window.requestedXR),0);
  await readButton(mobile,'Start AR with this build').click();
  await mobile.waitForFunction(()=>window.requestedXR===1);
  assert(await mobile.$eval('.motor-ar-overlay',overlay=>overlay.hidden));
  await navigate(mobile,'exterior');
  const viewerHeight=await mobile.$eval('.motor-stage',stage=>stage.clientHeight);
  await mobile.tap('[aria-label="Collapse configuration"]');
  assert(await mobile.$('.motor-panel.is-collapsed'));
  assert(await mobile.$eval('.motor-stage',stage=>stage.clientHeight)>viewerHeight);
  await mobile.tap('[aria-label="Expand configuration"]');
  await mobile.tap('[aria-label="Copper"]');
  assert.equal(await mobile.$eval('[aria-label="Copper"]',button=>button.getAttribute('aria-pressed')),'true');
  assert(await mobile.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
}finally{await browser.close();}

const fallback=await launch(['--disable-webgl']);
try{
  const page=await fallback.newPage();
  await page.goto(base+route,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('.motor-fallback');
  await navigate(page,'summary');
  assert.match(await page.$eval('h1',heading=>heading.textContent),/Your configuration/);
}finally{await fallback.close();}
console.log('Verified actual WebGL loading, configurations, presets, environments, exploded view, sharing, AR/VR gating, mobile and fallback.');
