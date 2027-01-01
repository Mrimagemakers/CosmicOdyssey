import assert from 'node:assert/strict';
import {readProfile,level,points,award,upgrade,collect,tickPowers,pulseDamage,damageTaken,pulseRange,crystalRange,movementMultiplier,timeMultiplier,planSites,POWERUPS} from '../src/progression.js';
import {makeEncounter,snapshot} from '../src/encounter.js';
const p=readProfile();assert.equal(level(p),1);assert.equal(points(p),0);assert.equal(upgrade(p,'armor'),false);
for(let i=0;i<5;i++)assert.equal(award(p,'0:fragment:'+i,100),true);
assert.equal(award(p,'0:fragment:0',100),false);assert.equal(level(p),2);assert.equal(points(p),1);assert.equal(upgrade(p,'pulse'),true);assert.equal(points(p),0);assert.equal(upgrade(p,'pulse'),false);
const e=makeEncounter(0);assert.equal(pulseDamage(p,e),2);e.shield=30;assert.equal(collect(e,'shield'),true);assert.equal(e.shield,75);assert.equal(collect(e,'shield'),false);assert.equal(collect(e,'overcharge'),true);assert.equal(pulseDamage(p,e),4);assert.equal(tickPowers(e,20),true);assert.equal(pulseDamage(p,e),2);
assert.equal(collect(e,'barrier'),true);assert.equal(damageTaken(p,e,20),7);assert.equal(collect(e,'stasis'),true);assert.equal(timeMultiplier(e),.43);
const restored=makeEncounter(0,[],snapshot(e));assert.equal(restored.collected.length,4);assert.equal(restored.effects.barrier,20);assert.equal(restored.effects.stasis,18);
assert.equal(readProfile(p).skills.pulse,1);assert.equal(readProfile(p).xp,500);
for(let i=0;i<8;i++){const reserved=[{x:0,z:3,r:4},{x:0,z:-17,r:3}],clear=(x,z)=>Math.hypot(x+14,z+7)>3;
 const s=planSites(i,clear,reserved);assert.equal(s.fragments.length,5);assert.equal(s.pickups.length,POWERUPS.length);for(const o of [...s.fragments,...s.pickups]){assert.ok(Math.hypot(o.x,o.z)<52);assert.ok(clear(o.x,o.z))}
 const x=s.fragments.map(o=>o.x),z=s.fragments.map(o=>o.z);assert.ok(Math.max(...x)-Math.min(...x)>45);assert.ok(Math.max(...z)-Math.min(...z)>35);
 for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)assert.ok(Math.hypot(x[a]-x[b],z[a]-z[b])>=8);
 }
console.log('PASS: 8 distributed layouts, XP deduplication, skill points, effects, timers, safe placement, persistence');
