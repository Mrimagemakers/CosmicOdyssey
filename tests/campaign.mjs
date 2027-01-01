import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import packagedChromium from '@sparticuz/chromium';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await packagedChromium.executablePath(),headless:true,args:[...packagedChromium.args,'--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:640,height:480},deviceScaleFactor:1});
const report={worlds:[],checks:[],errors:[]};page.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message)});page.on('console',m=>{if(m.type()==='error'){report.errors.push(m.text());console.error(m.text())}});
try{
 await page.addInitScript(()=>{localStorage.setItem('cosmic.settings',JSON.stringify({quality:'performance',cinematics:false}));localStorage.setItem('cosmic.unlocked','7');window.__testPad=null;Object.defineProperty(navigator,'getGamepads',{value:()=>[window.__testPad],configurable:true})});
 page.setDefaultTimeout(85000);
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof window.__cosmicStatus==='function');
 const get=()=>page.evaluate(()=>window.__cosmicStatus());
 const connect=async family=>{await page.evaluate(f=>{window.__testPad=f?{id:f==='Xbox'?'Xbox Wireless Controller (045e)':'Sony DualSense Wireless Controller (054c)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))}:null},family);await page.waitForFunction(f=>window.__cosmicStatus().pad===f,family)};
 const press=async(idx,key,condition)=>{await page.evaluate(i=>{window.__testPad.buttons[i]={pressed:true,value:1}},idx);await page.waitForFunction(k=>window.__cosmicStatus().padButtons[k],key);if(condition)await page.waitForFunction(condition);await page.evaluate(i=>{window.__testPad.buttons[i]={pressed:false,value:0}},idx);await page.waitForFunction(k=>!window.__cosmicStatus().padButtons[k],key)};
 await connect('PlayStation');await press(0,'confirm',()=>window.__cosmicStatus().active);
 await page.waitForFunction(()=>window.__cosmicStatus().drawCalls>0&&window.__cosmicStatus().textureLoaded);
 let state=await get();assert.equal(state.encounter.enemies.length,2);assert.ok(state.encounter.hazards.length>=3);assert.ok(state.encounter.covers>=4);assert.equal(state.targets[4].locked,true);report.checks.push('PlayStation launches, actual collision cover, enemies and hazards present; final fragment locked; atlas loaded');
 await page.screenshot({path:'tests/v04-lunar.png'});
 // Focus and pulse through standard controller buttons, no direct game-state mutation.
 await press(5,'focus',()=>window.__cosmicStatus().focusIndex>=0);
 const hp=state.encounter.enemies.reduce((n,e)=>n+e.hp,0);
 await press(7,'restore',()=>window.__cosmicStatus().encounter.enemies.reduce((n,e)=>n+e.hp,0)<4);
 state=await get();assert.ok(state.encounter.enemies.reduce((n,e)=>n+e.hp,0)<hp);report.checks.push('PlayStation focus + trigger damages sentinel');
 await connect(null);await connect('Xbox');await press(9,'menu',()=>document.getElementById('pause').open);await press(0,'confirm',()=>!document.getElementById('pause').open);report.checks.push('Xbox hotplug, pause, resume');
 await connect(null);
 // Mission control test uses seeded unlocks solely to verify all eight maps and encounters independently.
 for(let i=0;i<8;i++){
  if(i>0){await page.evaluate(i=>{document.getElementById('home').click();document.getElementById('missionSelect').click();document.querySelectorAll('#worldList button')[i].click()},i);await page.waitForFunction(i=>window.__cosmicStatus().world===i&&window.__cosmicStatus().active,i)}
  state=await get();assert.equal(state.world,i);assert.ok(state.encounter.enemies.length>=2);assert.ok(state.encounter.hazards.length>=3);assert.equal(state.encounter.relay,false);assert.ok(state.targets[4].locked);report.worlds.push({world:i,enemies:state.encounter.enemies.length,hazards:state.encounter.hazards.length,boss:state.encounter.enemies.some(e=>e.boss)});
  if(i===7)assert.ok(state.encounter.enemies.some(e=>e.boss));
  console.log('PASS mission',i+1,report.worlds.at(-1));
 }
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);assert.ok(await page.locator('#action').isVisible());assert.ok(await page.locator('#focusBtn').isVisible());report.checks.push('Mobile Pulse and Focus controls visible');
 assert.deepEqual(report.errors,[]);fs.writeFileSync('tests/v04-report.json',JSON.stringify(report,null,2));console.log('PASS:',JSON.stringify(report));
}finally{await browser.close()}
