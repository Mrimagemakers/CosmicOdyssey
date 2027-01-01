import {chromium} from 'playwright-core';
import packagedChromium from '@sparticuz/chromium';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:await packagedChromium.executablePath(),headless:true,args:[...packagedChromium.args,'--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({viewport:{width:800,height:500}});page.setDefaultTimeout(60000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
 await page.addInitScript(()=>{localStorage.setItem('cosmic.settings',JSON.stringify({quality:'performance'}));localStorage.setItem('cosmic.unlocked','7')});
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4173');await page.waitForFunction(()=>window.__cosmicReady);
 await page.click('#launch');await page.waitForFunction(()=>window.__cosmicStatus().active&&window.__cosmicStatus().drawCalls>0);console.log('PASS: launch direct, rendered Lunar Outpost');await page.screenshot({path:'tests/v03-visual-0.png'});
 await page.evaluate(()=>document.getElementById('home').click());await page.evaluate(()=>document.getElementById('watchStory').click());await page.waitForFunction(()=>document.getElementById('cinematic').open);await page.waitForFunction(()=>Number.isFinite(document.getElementById('cinematicVideo').duration));const duration=await page.$eval('#cinematicVideo',v=>v.duration);assert.ok(duration>=13);console.log('PASS: opening video duration',duration);await page.evaluate(()=>document.getElementById('skipVideo').click());
 for(let i=1;i<8;i++){await page.evaluate(i=>{document.getElementById('missionSelect').click();document.querySelectorAll('#worldList button')[i].click()},i);await page.waitForFunction(i=>window.__cosmicStatus().active&&window.__cosmicStatus().world===i,i);await page.waitForTimeout(300);await page.screenshot({path:'tests/v03-visual-'+i+'.png'});console.log('PASS: render world',i+1);await page.evaluate(()=>document.getElementById('home').click())}
 assert.deepEqual(errors,[]);console.log('PASS: all eight worlds loaded, no page/console errors');
}finally{await browser.close()}
