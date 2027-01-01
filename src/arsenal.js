// Original PenGame expedition equipment. All equipment is earned in-game.
export const WEAPONS=[
 {id:'ion',name:'Ion Carbine',tier:'Standard',xp:0,mag:12,delay:.26,reload:1.25,damage:1,range:0,color:0x94ffff,desc:'Reliable medium-range pulse emitter.'},
 {id:'fracture',name:'Fracture Lance',tier:'Refined',xp:300,mag:5,delay:.62,reload:1.65,damage:2,range:10,color:0xffc26e,desc:'High-impact long-range beam; slower charge cycle.'},
 {id:'cascade',name:'Cascade Repeater',tier:'Rare',xp:800,mag:24,delay:.115,reload:1.8,damage:1,range:-4,color:0x71ffa8,desc:'Fast, sustained fire for close-range encounters.'},
 {id:'helix',name:'Helix Disruptor',tier:'Legendary',xp:1800,mag:4,delay:.85,reload:2.1,damage:3,range:6,color:0xe6a7ff,desc:'Concentrated spectrum energy for armored targets.'}
];
export const MODULES=[
 {id:'flare',name:'Chromatic Flare',xp:0,desc:'Release a 13 m shockwave, damaging nearby sentinels.'},
 {id:'shell',name:'Aegis Bloom',xp:500,desc:'Restore 60 shield and reduce incoming damage for 12 seconds.'},
 {id:'stasis',name:'Temporal Lattice',xp:1000,desc:'Slow hostile activity for 12 seconds and double pulse damage for 8 seconds.'}
];
export const weaponFor=(a)=>WEAPONS.find(w=>w.id===a.weapon)||WEAPONS[0];
export const moduleFor=(a)=>MODULES.find(w=>w.id===a.module)||MODULES[0];
export function readLoadout(raw,xp){return {weapon:WEAPONS.find(w=>w.id===raw?.weapon&&xp>=w.xp)?.id||WEAPONS[0].id,module:MODULES.find(m=>m.id===raw?.module&&xp>=m.xp)?.id||MODULES[0].id}}
export function equip(a,kind,id,xp){const item=(kind==='weapon'?WEAPONS:kind==='module'?MODULES:[]).find(w=>w.id===id);if(!item||xp<item.xp)return false;a[kind]=id;return true}
export function newCombat(a,saved={}){const w=weaponFor(a);return {ammo:w.mag,cooldown:0,reloading:0,charge:Math.max(0,Math.min(100,Number(saved.charge)||0)),shots:0}}
export function beginReload(b,w){if(b.reloading>0||b.ammo>=w.mag)return false;b.reloading=w.reload;return true}
export function fireWeapon(b,w){if(b.reloading>0||b.cooldown>0)return false;if(b.ammo<=0){beginReload(b,w);return false}b.ammo--;b.cooldown=w.delay;b.shots++;return true}
export function tickCombat(b,w,dt){b.cooldown=Math.max(0,b.cooldown-dt);if(b.reloading>0){b.reloading=Math.max(0,b.reloading-dt);if(b.reloading===0){b.ammo=w.mag;return true}}return false}
export function gainCharge(b,n){b.charge=Math.max(0,Math.min(100,b.charge+n))}
export function spendCharge(b){if(b.charge<100)return false;b.charge=0;return true}
export function awardList(xp){return [...WEAPONS,...MODULES].filter(i=>i.xp>0&&xp>=i.xp)}
