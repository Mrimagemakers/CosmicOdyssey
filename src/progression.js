// Original campaign progression. XP is granted once for each unique mission achievement.
export const XP_STEP=500;
export const SKILLS=[
 {id:'pulse',name:'Pulse Mastery',desc:'Each rank adds one point of sentinel damage.',max:3},
 {id:'armor',name:'Adaptive Armor',desc:'Each rank reduces incoming damage by 12%.',max:3},
 {id:'scanner',name:'Spectrum Scanner',desc:'Each rank adds 4 m pulse range and 2 m crystal range.',max:3},
 {id:'mobility',name:'Suit Mobility',desc:'Each rank increases flat-screen movement speed by 10%.',max:3}
];
export const POWERUPS=[
 {id:'shield',name:'Shield Cell',color:0x5ce8c8,description:'Restore 45% suit shield',duration:0},
 {id:'overcharge',name:'Pulse Overcharge',color:0xffc66c,description:'Double pulse damage for 20 seconds',duration:20},
 {id:'barrier',name:'Prism Barrier',color:0x72baff,description:'Reduce incoming damage by 65% for 20 seconds',duration:20},
 {id:'stasis',name:'Time Prism',color:0xb88bff,description:'Slow sentinels, projectiles and hazards for 18 seconds',duration:18}
];
export function readProfile(raw={}){
 raw=raw&&typeof raw==='object'?raw:{};
 const earned=raw.earned&&typeof raw.earned==='object'&&!Array.isArray(raw.earned)?Object.fromEntries(Object.entries(raw.earned).filter(([k,v])=>/^\d:[a-z]+:\d+$/.test(k)&&Number.isFinite(v)&&v>0&&v<=250)):{};
 const xp=Object.values(earned).reduce((a,b)=>a+b,0),rank=1+Math.floor(xp/XP_STEP),skills={};let spent=0;
 for(const s of SKILLS){skills[s.id]=Math.max(0,Math.min(s.max,Math.floor(Number(raw.skills?.[s.id])||0),rank-1-spent));spent+=skills[s.id]}
 return {earned,xp,skills};
}
export function level(p){return 1+Math.floor(p.xp/XP_STEP)}
export function points(p){return Math.max(0,level(p)-1-Object.values(p.skills).reduce((a,b)=>a+b,0))}
export function award(p,key,xp){if(!/^\d:[a-z]+:\d+$/.test(key)||p.earned[key]||!Number.isFinite(xp)||xp<=0||xp>250)return false;p.earned[key]=xp;p.xp+=xp;return true}
export function upgrade(p,id){const s=SKILLS.find(s=>s.id===id);if(!s||points(p)<=0||p.skills[id]>=s.max)return false;p.skills[id]++;return true}
export function pulseDamage(p,e){return (1+p.skills.pulse)*(e.effects.overcharge>0?2:1)}
export function damageTaken(p,e,n){return Math.max(0,Math.round(n*(1-.12*p.skills.armor)*(e.effects.barrier>0?.35:1)))}
export function pulseRange(p){return 24+4*p.skills.scanner}
export function crystalRange(p){return 7+2*p.skills.scanner}
export function movementMultiplier(p){return 1+.1*p.skills.mobility}
export function timeMultiplier(e){return e.effects.stasis>0?.43:1}
export function readPowers(saved={}){return {collected:[...new Set((Array.isArray(saved.collected)?saved.collected:[]).filter(id=>POWERUPS.some(p=>p.id===id)))],effects:Object.fromEntries(POWERUPS.filter(p=>p.duration).map(p=>[p.id,Math.max(0,Math.min(p.duration,Number(saved.effects?.[p.id])||0))]))}}
export function collect(e,id){
 const p=POWERUPS.find(p=>p.id===id);if(!p||e.collected.includes(id))return false;
 e.collected.push(id);if(id==='shield')e.shield=Math.min(100,e.shield+45);else e.effects[id]=p.duration;
 return true;
}
export function tickPowers(e,dt){let expired=false;for(const p of POWERUPS){if(!p.duration)continue;const prev=e.effects[p.id];e.effects[p.id]=Math.max(0,prev-dt);if(prev>0&&e.effects[p.id]===0)expired=true}return expired}
// 5 fragments occupy different sectors on each of the eight maps. Four pickups form
// alternate routes. Candidate relocation checks static collision and nearby objectives.
export const WORLD_SITES=[
 [[-14,-7],[18,12],[-30,-24],[36,-18],[4,40]],
 [[11,18],[-19,-7],[29,-24],[-33,19],[0,-43]],
 [[-18,13],[16,-12],[-33,-23],[34,25],[5,-43]],
 [[14,-10],[-17,18],[34,-25],[-36,-16],[0,42]],
 [[-15,13],[18,-13],[-35,2],[29,30],[8,-43]],
 [[19,7],[-15,-15],[33,-27],[-33,22],[-4,43]],
 [[-15,-11],[18,9],[-32,25],[33,-24],[3,-43]],
 [[13,16],[-17,-13],[32,19],[-30,-26],[0,45]]
];
export function planSites(index,isClear,reserved=[]){
 const used=reserved.map(r=>({x:r.x,z:r.z,r:r.r??2})), sites=[];
 const pickupBases=[[-8,22],[5,9],[20,-30],[-23,20]];
 const anchors=[...WORLD_SITES[index],...pickupBases.map(([x,z],i)=>{const a=index*.29+i*.12;return [x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a)]})];
 function safe(x,z,gap){return Math.hypot(x,z)<52&&isClear(x,z)&&used.every(p=>Math.hypot(x-p.x,z-p.z)>=p.r+gap)}
 for(let i=0;i<anchors.length;i++){
  const [ax,az]=anchors[i],gap=i<5?3:1.7;let best=null;
  for(let r=0;r<=24&&!best;r+=2){const n=r===0?1:24;for(let j=0;j<n;j++){const a=j*2*Math.PI/n;const x=Math.round((ax+r*Math.cos(a))*10)/10,z=Math.round((az+r*Math.sin(a))*10)/10;if(safe(x,z,gap)){best={x,z};break}}}
  if(!best){for(let z=-48;z<=48&&!best;z+=3)for(let x=-48;x<=48;x+=3)if(safe(x,z,gap)){best={x,z};break}}
  if(!best)throw Error('No accessible placement for expedition objective');
  used.push({...best,r:i<5?5:2});sites.push(best);
 }
 return {fragments:sites.slice(0,5),pickups:sites.slice(5)};
}
