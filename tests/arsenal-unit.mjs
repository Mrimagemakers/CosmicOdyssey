import assert from 'node:assert/strict';
import {readLoadout,equip,weaponFor,moduleFor,newCombat,fireWeapon,tickCombat,beginReload,gainCharge,spendCharge,awardList} from '../src/arsenal.js';
const a=readLoadout({weapon:'helix',module:'stasis'},0);assert.equal(a.weapon,'ion');assert.equal(a.module,'flare');
assert.equal(equip(a,'weapon','fracture',299),false);assert.equal(equip(a,'weapon','fracture',300),true);
assert.equal(weaponFor(a).damage,2);assert.equal(equip(a,'module','shell',500),true);assert.equal(moduleFor(a).id,'shell');
const b=newCombat(a,{charge:35});assert.equal(b.ammo,5);assert.equal(fireWeapon(b,weaponFor(a)),true);assert.equal(b.ammo,4);assert.equal(fireWeapon(b,weaponFor(a)),false);tickCombat(b,weaponFor(a),1);assert.equal(fireWeapon(b,weaponFor(a)),true);assert.ok(beginReload(b,weaponFor(a)));assert.equal(fireWeapon(b,weaponFor(a)),false);assert.equal(tickCombat(b,weaponFor(a),2),true);assert.equal(b.ammo,5);
gainCharge(b,100);assert.equal(b.charge,100);assert.ok(spendCharge(b));assert.equal(b.charge,0);assert.equal(spendCharge(b),false);
assert.equal(awardList(1800).length,5);assert.deepEqual(readLoadout(a,500),a);
console.log('PASS: equipment gates, weapon stats, firing cadence, ammo/reload, ability charge and loadout migration');
