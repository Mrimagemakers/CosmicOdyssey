import assert from 'node:assert/strict';
import {missions,makeEncounter,guardsCleared,fragmentLock,disableSentinel,activateRelay,restoreFragment,takeDamage,recover,snapshot,hazardPhase} from '../src/encounter.js';
for(let i=0;i<8;i++){
 const p=missions[i],e=makeEncounter(i);
 assert.equal(e.shield,100);assert.equal(fragmentLock(e,0),'');assert.match(fragmentLock(e,2),/sentinels/);assert.equal(activateRelay(e),false);
 for(let n=0;n<p.count;n++){assert.equal(disableSentinel(e,n),true);assert.equal(disableSentinel(e,n),false)}
 assert.equal(guardsCleared(e),true);assert.equal(fragmentLock(e,2),'');assert.match(fragmentLock(e,4),/relay/);
 assert.equal(activateRelay(e),true);assert.equal(fragmentLock(e,4),'');assert.equal(activateRelay(e),false);
 assert.equal(takeDamage(e,30),false);restoreFragment(e);assert.equal(e.shield,88);assert.equal(takeDamage(e,100),true);recover(e);
 assert.equal(e.shield,100);assert.equal(e.restarts,1);const reload=makeEncounter(i,[0,1],snapshot(e));assert.equal(guardsCleared(reload),true);assert.equal(reload.relay,true);
 assert.equal(hazardPhase(0,p.period),'off');assert.equal(hazardPhase(p.period*.7,p.period),'warning');assert.equal(hazardPhase(p.period*.9,p.period),'active');
 const legacy=makeEncounter(i,[0,1,2,3,4]);assert.equal(guardsCleared(legacy),true);assert.equal(legacy.relay,true);
}
console.log('PASS: 8 mission profiles, guard/relay locks, damage, restoration, checkpoint recovery, persistence, warning phases and legacy saves');
