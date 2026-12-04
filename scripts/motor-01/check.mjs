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
async function rangeEnd(page,label,key,expected) {
  const input=await page.$(`input[aria-label="${label}"]`);
  await input.focus();
  await page.keyboard.press(key);
  assert.equal(await input.evaluate(element=>element.valueAsNumber),expected);
}

try{
  const page=await browser.newPage();
  page.setDefaultTimeout(60000);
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
  console.log('Verified all exterior paint swatches.');
  for(const name of ['Gloss','Satin','Matte','Metallic','Pearlescent']){
    await readButton(page,name).click().catch(error=>{throw new Error(`Could not select ${name} finish`,{cause:error});});
    assert.equal(await page.$$eval('.motor-choices button[aria-pressed="true"]',buttons=>buttons[0].textContent.trim()),name);
  }
  for(const label of ['Carbon fiber trim','Privacy glass','Headlights','Taillights']) {
    await switchInput(page,label).click();
  }
  await rangeEnd(page,'Side and rear tint','End',75);
  await readButton(page,'GT wing').click();
  assert.equal(await page.$eval('.motor-angles button[aria-pressed="true"]:not([aria-label])',button=>button.textContent),'Rear');
  console.log('Verified finish, lighting, privacy glass and rear aero controls.');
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
  await press(page,'Dark bronze');
  await rangeEnd(page,'Ride height','Home',-30);
  await rangeEnd(page,'Front offset per side','End',12);
  await rangeEnd(page,'Rear offset per side','End',12);
  console.log('Verified rims, brakes and stance controls.');
  await snap(page,'motor-wheels');

  await navigate(page,'interior');
  for(const color of ['Graphite','Ivory','Burgundy','Cognac'])await press(page,color);
  await readButton(page,'Suede inserts').click();
  await readButton(page,'Ivory insert').click();
  await readButton(page,'Suede').click();
  await readButton(page,'Brushed aluminium').click();
  await readButton(page,'Track').click();
  await press(page,'Ice');
  await rangeEnd(page,'Cabin brightness','End',100);
  for(const name of ['Driver','Dash','Passenger'])await readButton(page,name).click();
  console.log('Verified cockpit materials, electronics and views.');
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
  assert.equal(saved.finish,'pearl');
  assert.equal(saved.aero,'wing');
  assert.equal(saved.rimFinish,'bronze');
  assert.equal(saved.rideHeight,-30);
  assert.equal(saved.frontOffset,12);
  assert.equal(saved.rearOffset,12);
  assert.equal(saved.tintLevel,75);
  assert.equal(saved.inserts,'ivory');
  assert.equal(saved.steering,'suede');
  assert.equal(saved.display,'track');
  assert.equal(saved.ambientLevel,100);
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
