import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import packagedChromium from '@sparticuz/chromium';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await packagedChromium.executablePath(),headless:true,args:[...packagedChromium.args,'--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:960,height:640},deviceScaleFactor:1});
const report={worlds:[],controllerChecks:[],errors:[]};page.on('pageerror',e=>{console.error('PAGE ERROR',e.message);report.errors.push(e.message)});page.on('console',m=>{if(m.type()==='error'){console.error(m.text());report.errors.push(m.text())}});
await page.addInitScript(()=>{localStorage.setItem('cosmic.settings',JSON.stringify({quality:'performance'}));window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>[window.__testPad],configurable:true})});
page.setDefaultTimeout(18000);
await page.goto(process.env.TEST_URL||'http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});
await page.waitForFunction(()=>typeof window.__cosmicStatus==='function');
const get=()=>page.evaluate(()=>window.__cosmicStatus());
const connect=async family=>{await page.evaluate(f=>{window.__testPad=f?{id:f==='Xbox'?'Xbox Wireless Controller (045e)':'Sony DualSense Wireless Controller (054c)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}:null},family);await page.waitForFunction(f=>window.__cosmicStatus().pad===f,family)};
const keyName={0:"confirm",1:"back",5:"focus",7:"restore",9:"menu"};
async function press(idx,condition,arg){await page.evaluate(i=>{window.__testPad.buttons[i]={pressed:true,value:1}},idx);if(condition)await page.waitForFunction(condition,arg);else await page.waitForTimeout(400);await page.evaluate(i=>{window.__testPad.buttons[i]={pressed:false,value:0}},idx);await page.waitForFunction(k=>!window.__cosmicStatus().padButtons[k],keyName[idx])}
await connect('PlayStation');assert.equal((await get()).pad,'PlayStation');
await page.waitForFunction(()=>document.activeElement?.id==='launch');await press(0,()=>window.__cosmicStatus().active);report.controllerChecks.push('PlayStation Cross launches immediately without video dependency');
await page.waitForTimeout(400);await press(7,()=>window.__cosmicStatus().found===1);report.controllerChecks.push('PlayStation R2 restores aimed crystal');
await connect(null);await connect('Xbox');report.controllerChecks.push('Xbox controller hot-plug detected');
await press(9,()=>document.getElementById('pause').open);report.controllerChecks.push('Xbox Menu pauses');
await press(0,()=>!document.getElementById('pause').open);report.controllerChecks.push('Xbox A resumes');
const before=(await get()).position;await page.evaluate(()=>{window.__testPad.axes[1]=-1});await page.waitForFunction(p=>Math.hypot(window.__cosmicStatus().position.x-p.x,window.__cosmicStatus().position.z-p.z)>.15,before);await page.evaluate(()=>{window.__testPad.axes[1]=0});report.controllerChecks.push('Xbox left stick moves'); 
await press(5,()=>window.__cosmicStatus().focusIndex>=0);const n=(await get()).found;await press(0,n=>window.__cosmicStatus().found===n+1,n);report.controllerChecks.push('Xbox RB focuses and A restores');console.log('Controller checks passed:',report.controllerChecks);
await connect(null);await page.screenshot({path:'tests/v03-lunar.png'});
for(let level=0;level<8;level++){
 let state=await get();assert.equal(state.world,level);assert.equal(state.worldCount,8);
 for(let tries=0;tries<20&&state.found<5;tries++){
  const prior=state.found;
  await page.keyboard.press('KeyF');await page.keyboard.press('KeyE');
  await page.waitForTimeout(100);state=await get();
  if(state.found===prior){const p=state.targets.find(t=>!t.found&&t.x>15&&t.x<945&&t.y>125&&t.y<520&&t.z<1);if(p)await page.mouse.click(p.x,p.y);await page.waitForTimeout(100);state=await get()}
 }

 assert.equal(state.found,5,'world '+level+' restoration');await page.waitForSelector('#complete[open]');report.worlds.push({world:level,restored:state.found});console.log('Restored world',level+1,'of 8');if(level===7)await page.screenshot({path:'tests/v03-final.png'});await page.click('#next');await page.evaluate(()=>{if(document.getElementById('cinematic').open)document.getElementById('skipVideo').click()});
}
assert.equal((await get()).active,false);assert.equal((await get()).unlocked,7);
await page.click('#missionSelect');assert.equal(await page.locator('#worldList button:not(:disabled)').count(),8);await page.click('#closeMissions');report.controllerChecks.push('All 8 campaign missions unlock and can be revisited');
await page.setViewportSize({width:390,height:844});await page.screenshot({path:'tests/v03-mobile-title.png'});await page.click('#watchStory');await page.waitForSelector('#cinematic[open]');await page.evaluate(()=>document.getElementById('skipVideo').click());await page.click('#launch');await page.waitForTimeout(350);assert.equal(await page.locator('#movePad').isVisible(),true);assert.equal(await page.locator('#focusBtn').isVisible(),true);await page.screenshot({path:'tests/v03-mobile.png'});report.mobile='390 × 844 responsive movement and Focus/Restore controls visible';
await browser.close();assert.deepEqual(report.errors,[]);fs.writeFileSync('tests/v03-report.json',JSON.stringify(report,null,2));console.log('PASS:',JSON.stringify(report));
