import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import puppeteer from 'puppeteer-core';

const origin=process.env.BASE || 'http://localhost:3000';
const browser=await puppeteer.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
  const page=await browser.newPage();
  page.on('pageerror',error=>console.error(error));
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await page.setViewport({width:640,height:450,deviceScaleFactor:1,isMobile:true,hasTouch:true});
  await page.goto(origin+'/robots.txt',{waitUntil:'domcontentloaded'});
  const files=await page.evaluate(async()=>{
    const [{createViewer},{initial}]=await Promise.all([import('/src/motor-01/scene/viewer.ts'),import('/src/motor-01/configuration.ts')]);
    const host=document.createElement('div');
    host.style.cssText='width:560px;height:395px';
    document.body.replaceChildren(host);
    let viewer;
    await new Promise((resolve,reject)=>{
      viewer=createViewer(host,initial,{
        ready:resolve,error:reject,stage(){},progress(){},xr(){},xrStatus(){},selectPaint(){},selectLeather(){},
      });
    });
    try{
      const encode=async blob=>new Promise(resolve=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(String(reader.result).split(',')[1]);
        reader.readAsDataURL(blob);
      });
      const glb=await viewer.nativeAsset('glb');
      const usdz=await viewer.nativeAsset('usdz');
      return {glb:await encode(glb),usdz:await encode(usdz)};
    }finally{viewer.destroy();}
  });
  const directory=await mkdtemp(join(tmpdir(),'motor-01-export-'));
  const quickLook=join(directory,'check.usdz');
  await writeFile('public/motor-01-assets/supra-stock.glb',Buffer.from(files.glb,'base64'));
  await writeFile(quickLook,Buffer.from(files.usdz,'base64'));
  console.log('Exported the stock GLB. Quick Look validation archive:',quickLook);
} finally {await browser.close();}
