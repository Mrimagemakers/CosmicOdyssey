import {chromium} from 'playwright-core';
import assert from 'node:assert/strict';
import packagedChromium from '@sparticuz/chromium';
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||await packagedChromium.executablePath(),headless:true,args:[...packagedChromium.args,'--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:640,height:480},deviceScaleFactor:1});const report={worlds:[],errors:[]};
page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())});
try{
 await page.addInitScript(()=>{localStorage.setItem('cosmic.settings',JSON.stringify({quality:'performance',cinematics:false}));localStorage.setItem('cosmic.unlocked','7')});page.setDefaultTimeout(90000);
 await page.goto(process.env.TEST_URL||'http://127.0.0.1:4173',{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof window.__cosmicStatus==='function');
 for(let i=0;i<8;i++){
  await page.evaluate(i=>{if(i===0)document.getElementById('launch').click();else{document.getElementById('home').click();document.getElementById('missionSelect').click();document.querySelectorAll('#worldList button')[i].click()}},i);
  await page.waitForFunction(i=>{const s=window.__cosmicStatus();return s.active&&s.world===i&&s.uploadedAssets.planet==='ready'&&(i!==1||s.uploadedAssets.waterfall==='ready')&&s.drawCalls>0},i);
  const s=await page.evaluate(()=>window.__cosmicStatus());assert.equal(s.targets.length,5);assert.equal(s.pickups.length,4);report.worlds.push({world:i,assets:s.uploadedAssets,triangles:s.triangles,crystals:s.targets.length});console.log('PASS world',i,s.uploadedAssets);
  if(i<2)await page.screenshot({path:'tests/v08-world-'+i+'.png'});
 }
 assert.deepEqual(report.errors,[]);fs.writeFileSync('tests/v08-assets-report.json',JSON.stringify(report,null,2));console.log('PASS: all worlds loaded their planet; Verdantia loaded its waterfall; no browser errors');
}finally{await browser.close()}
