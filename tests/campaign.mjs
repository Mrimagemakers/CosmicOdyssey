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
 await page.screenshot({path:'tests/v06-lunar.png'});
 // Focus and pulse through standard controller buttons, no direct game-state mutation.
 await press(5,'focus',()=>window.__cosmicStatus().focusIndex>=0);
 const hp=state.encounter.enemies.reduce((n,e)=>n+e.hp,0);
 await press(7,'restore',()=>window.__cosmicStatus().encounter.enemies.reduce((n,e)=>n+e.hp,0)<4);
 state=await get();assert.ok(state.encounter.enemies.reduce((n,e)=>n+e.hp,0)<hp);assert.ok(state.combat.ammo<12);assert.ok(state.combat.charge>0);report.checks.push('PlayStation focus + trigger damages sentinel, consumes ammo and charges spectrum module');await press(2,'reload',()=>window.__cosmicStatus().combat.reloading>0);await page.waitForFunction(()=>window.__cosmicStatus().combat.ammo===12);report.checks.push('PlayStation Square recharges weapon');
 await connect(null);await connect('Xbox');await press(9,'menu',()=>document.getElementById('pause').open);await press(0,'confirm',()=>!document.getElementById('pause').open);report.checks.push('Xbox hotplug, pause, resume');
 await connect(null);
 // Verify skill dialog and map on the live game; fresh profile cannot buy ranks.
 await page.evaluate(()=>document.getElementById('openSkills').click());assert.ok(await page.locator('#skills').isVisible());assert.equal(await page.locator('#skillList button:disabled').count(),4);await page.evaluate(()=>document.getElementById('closeSkills').click());report.checks.push('Skill menu, rank gating and navigation HUD available');
 // Mission control test uses seeded unlocks solely to verify all eight maps and encounters independently.
 for(let i=0;i<8;i++){
  if(i>0){await page.evaluate(i=>{document.getElementById('home').click();document.getElementById('missionSelect').click();document.querySelectorAll('#worldList button')[i].click()},i);await page.waitForFunction(i=>window.__cosmicStatus().world===i&&window.__cosmicStatus().active,i)}
  state=await get();assert.equal(state.world,i);assert.ok(state.encounter.enemies.length>=2);assert.ok(state.encounter.hazards.length>=3);assert.equal(state.encounter.relay,false);assert.ok(state.targets[4].locked);assert.equal(state.pickups.length,4);assert.ok(state.encounter.enemies.every(e=>['sentry','skirmisher','bulwark','warden'].includes(e.role)));const xs=state.targets.map(t=>t.worldX),zs=state.targets.map(t=>t.worldZ);assert.ok(Math.max(...xs)-Math.min(...xs)>40);assert.ok(Math.max(...zs)-Math.min(...zs)>30);for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)assert.ok(Math.hypot(xs[a]-xs[b],zs[a]-zs[b])>=8);report.worlds.push({world:i,enemies:state.encounter.enemies.length,hazards:state.encounter.hazards.length,boss:state.encounter.enemies.some(e=>e.boss),crystals:state.targets.map(t=>[t.worldX,t.worldZ]),pickups:state.pickups.length});
  if(i===7)assert.ok(state.encounter.enemies.some(e=>e.boss));
  console.log('PASS mission',i+1,report.worlds.at(-1));
 }
 await page.setViewportSize({width:390,height:844});await page.waitForTimeout(300);assert.ok(await page.locator('#action').isVisible());assert.ok(await page.locator('#focusBtn').isVisible());report.checks.push('Mobile Pulse, Focus, minimap and skills visible');assert.ok(await page.locator('#minimap').isVisible());assert.ok(await page.locator('#openSkills').isVisible());
 // Load an old campaign checkpoint through the normal Continue path, then spend a point.
 await page.evaluate(()=>{localStorage.setItem('cosmic.progress',JSON.stringify({world:0,found:[0,1,2,3],challenge:{defeated:[0,1],relay:true,charge:100}}))});await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof window.__cosmicStatus==='function');await page.evaluate(()=>document.getElementById('continue').click());await page.waitForFunction(()=>window.__cosmicStatus().profile.points>=1);await page.evaluate(()=>document.getElementById('openSkills').click());await page.evaluate(()=>document.querySelector('#skillList button').click());state=await get();assert.equal(state.profile.skills.pulse,1);assert.equal(state.profile.points,0);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cosmic.skills.v1')).skills.pulse),1);report.checks.push('Legacy checkpoint awards XP and upgrade persists');await page.evaluate(()=>document.getElementById('closeSkills').click());await page.evaluate(()=>document.getElementById('openArsenal').click());assert.ok(await page.locator('#gearList button').count()===7);await page.getByRole('button',{name:/Fracture Lance/}).click();await page.getByRole('button',{name:/Aegis Bloom/}).click();state=await get();assert.equal(state.loadout.weapon,'fracture');assert.equal(state.loadout.module,'shell');await page.evaluate(()=>document.getElementById('closeArsenal').click());await page.evaluate(()=>document.getElementById('abilityBtn').click());state=await get();assert.equal(state.combat.charge,0);assert.ok(state.encounter.effects.barrier>0);assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cosmic.loadout.v1')).weapon),'fracture');report.checks.push('XP-gated weapon and ability equip; charged Aegis Bloom activates and loadout persists');
 assert.deepEqual(report.errors,[]);fs.writeFileSync('tests/v06-report.json',JSON.stringify(report,null,2));console.log('PASS:',JSON.stringify(report));
}finally{await browser.close()}
