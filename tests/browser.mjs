// Uses existing local Playwright for development only; not needed to play or package.
import assert from 'node:assert/strict';
import { readFileSync, mkdirSync, statSync } from 'node:fs';
import { spawn } from 'node:child_process';
const { chromium }=await import(process.env.PLAYWRIGHT_MODULE || '/home/hatch/workspace/tools/render/node_modules/playwright/index.mjs');
const server=spawn(process.execPath,['serve.ts'],{stdio:['ignore','pipe','inherit']});
await new Promise((resolve,reject)=>{ server.stdout.once('data',resolve); server.once('error',reject); server.once('exit',code=>reject(new Error(`Server exited ${code}`))); });
let browser;
try {
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH || '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  const errors=[],external=[];
  page.on('pageerror',error=>errors.push(String(error)));
  await page.route('**/*',route=>{
    if(!route.request().url().startsWith('http://127.0.0.1:8080/')) { external.push(route.request().url()); return route.abort(); }
    return route.continue();
  });
  page.on('response',response=>{ if(response.status()>=400) errors.push(`${response.status()} ${response.url()}`); });
  mkdirSync('screenshots',{recursive:true});
  for(const shot of JSON.parse(readFileSync('shots.json','utf8'))) {
    await page.goto(`http://127.0.0.1:8080/${shot.query}`);
    await page.waitForSelector('canvas[data-ready="true"]');
    await page.screenshot({path:`screenshots/${shot.name}`,type:'jpeg',quality:88});
    const size=statSync(`screenshots/${shot.name}`).size;
    assert(size<=262144); console.log(`${shot.name}: ${size} bytes, 1280 × 720`);
  }
  await page.goto('http://127.0.0.1:8080/');
  await page.waitForSelector('canvas[data-mode="title"]');
  await page.keyboard.press('Enter');
  await page.waitForSelector('canvas[data-mode="playing"]');
  await page.keyboard.press('p'); await page.waitForSelector('canvas[data-mode="paused"]');
  await page.keyboard.press('p'); await page.waitForSelector('canvas[data-mode="playing"]');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await page.waitForSelector('canvas[data-mode="paused"]');
  await page.goto('http://127.0.0.1:8080/?shot=play&seed=1');
  await page.waitForSelector('canvas[data-ready="true"]');
  await page.keyboard.type('ON');
  // Keyboard input in the real scene must catch its half-typed MOON.
  const metrics=await page.evaluate(async()=>{
    const { newRound, advanceRound }=await import('./src/falling.js');
    const { createWord }=await import('./src/words.js');
    const { connectKeyboard }=await import('./src/input.js');
    const state=newRound(1); state.words=[createWord('MOON',300,250,'normal',1)];
    connectKeyboard(()=>state,()=>{},()=>{});
    for(const key of 'MOON') window.dispatchEvent(new KeyboardEvent('keydown',{key}));
    const caught=state.caught;
    state.words=[createWord('STAR',300,530,'normal',2)]; state.lives=1;
    advanceRound(state,0.1);
    return {caught,mode:state.mode,lives:state.lives};
  });
  assert.deepEqual(metrics,{caught:1,mode:'over',lives:0});
  await page.goto('http://127.0.0.1:8080/?shot=end&seed=1');
  await page.waitForSelector('canvas[data-mode="over"]');
  await page.keyboard.press('Enter'); await page.waitForSelector('canvas[data-mode="playing"]');
  await page.goto('http://127.0.0.1:8080/'); await page.waitForSelector('canvas[data-ready="true"]');
  await page.mouse.click(300,560); await page.waitForSelector('canvas[data-mode="playing"]');
  assert.deepEqual(errors,[]); assert.deepEqual(external,[]);
  console.log('PASS browser: four real captures, keyboard, pause/resume, blur pause, replay, mouse start, no external requests or load errors.');
} finally { await browser?.close(); server.kill(); }
