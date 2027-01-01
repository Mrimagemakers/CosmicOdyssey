import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {missions,guardsCleared,fragmentLock,disableSentinel,activateRelay,takeDamage,recover,hazardPhase} from './encounter.js';
const V=new THREE.Vector3(),D=new THREE.Vector3();
const color=(c,metalness=.65,roughness=.34,emissive=0,emissiveIntensity=0)=>new THREE.MeshStandardMaterial({color:c,metalness,roughness,emissive,emissiveIntensity});
function mesh(parent,g,m,x=0,y=0,z=0,shadow=false){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=shadow;parent.add(o);return o}
function box(parent,w,h,d,m,x=0,y=0,z=0,shadow=false){return mesh(parent,new THREE.BoxGeometry(w,h,d),m,x,y,z,shadow)}
function ring(parent,r,t,m,y=0){const o=mesh(parent,new THREE.TorusGeometry(r,t,8,40),m,0,y,0);o.rotation.x=-Math.PI/2;return o}
export function createEncounterScene({parent,height,index,state,quality,blockers,valid,player,onChange,onNotice,onDamage,onRecover,modifyDamage=n=>n,playerHitHeight=()=>1.05}){
 const p=missions[index],root=new THREE.Group();parent.add(root);const enemies=[],hazards=[],covers=[],bolts=[];let time=0,immune=1.8,hitFlash=0;
 const shell=color(0x637885,.82,.31),dark=color(0x152330,.77,.36),trim=color(0xb4b9b0,.7,.34),glow=color(p.color,.35,.24,p.color,2.4),cyan=color(0x3bc7d3,.4,.25,0x3bc7d3,2.3),danger=color(0xff5934,.3,.32,0xff5934,1.9);
 const sharedAnchor=new THREE.SphereGeometry(1,12,8),invisible=new THREE.MeshBasicMaterial({visible:false});
 // Functional cover: staggered barriers leave clear paths around either side.
 const coverData=[[0,-4,2.35],[-5.8,-10.4,2.2],[6.3,-13,2.4],[0,-19,2.5]];
 for(const [x,z,w] of coverData){
  const g=new THREE.Group();g.position.set(x,height(x,z),z);root.add(g);
  box(g,w,.22,1.05,dark,0,.11,0,true);
  const panel=mesh(g,new RoundedBoxGeometry(w,.95,.7,2,.09),shell,0,.69,0,true);covers.push(panel);
  for(const sx of [-1,1]){box(g,.18,1.12,.86,trim,sx*(w/2-.10),.64,0,true);box(g,.13,.12,.74,danger,sx*(w/2-.18),1.18,0);}
  box(g,w*.63,.06,.74,glow,0,1.16,0);box(g,w*.83,.075,.055,dark,0,.53,.38);
  blockers.push({x,z,r:w*.58,cover:true});
 }
 // Different environmental hazards use a readable warning, then active damage window.
 const pos=[[-2.7,-8.6],[3.0,-12.5],[-7.6,-16.4],[7.8,-19.2],[0,-23.4]];
 const count=index<2?3:index<5?4:5;
 for(let i=0;i<count;i++){
  const [x,z]=pos[i],r=1.45+(index>4?.3:0),g=new THREE.Group();g.position.set(x,height(x,z)+.04,z);root.add(g);
  const padmat=new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:.10,depthWrite:false,side:THREE.DoubleSide});
  const ground=mesh(g,new THREE.CircleGeometry(r,40),padmat);ground.rotation.x=-Math.PI/2;
  const outer=ring(g,r,.035,glow,.05),inner=ring(g,r*.70,.024,glow,.06);
  const core=mesh(g,new THREE.CylinderGeometry(.44,.62,.18,10),dark,0,.09,0);
  const pipe=mesh(g,new THREE.CylinderGeometry(.24,.37,.12,10),glow,0,.25,0);
  const flaremat=new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const flare=mesh(g,new THREE.CylinderGeometry(.23,r*.8,.95,8,1,true),flaremat,0,.5,0);
  const effects=new THREE.Group();g.add(effects);const effectMat=new THREE.MeshBasicMaterial({color:p.color,transparent:true,opacity:.75,depthWrite:false});
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5;let geo=[1,6].includes(index)?new THREE.SphereGeometry(.12,8,6):new THREE.ConeGeometry(.09,.60,5),v=mesh(effects,geo,effectMat,Math.cos(a)*r*.60,.45,Math.sin(a)*r*.60);if(index===7)v.rotation.z=.5}
  effects.visible=false;hazards.push({x,z,r,g,ground,outer,inner,flare,effects,phase:'off',offset:i*1.57});
 }
 // Hovering mechanized guardians: segmented shell, rotating stabilizers, paired emitters, bright sensor core.
 const spawn=[[-4,-5],[4,-7],[-8,-13],[8,-15]];
 for(let i=0;i<p.count;i++){
  const [x,z]=spawn[i],boss=index===7&&i===p.count-1,role=boss?'warden':i%3===1?'skirmisher':i%3===2?'bulwark':'sentry',max=p.hp+(boss?4:role==='bulwark'?2:0),g=new THREE.Group();g.position.set(x,height(x,z)+2,z);root.add(g);const scale=boss?1.75:index>3?1.14:1;g.scale.setScalar(scale*(role==='bulwark'?1.22:role==='skirmisher'?.84:1));
  const core=mesh(g,new THREE.SphereGeometry(.57,24,14),dark,0,0,0,true);
  const armor=mesh(g,new THREE.SphereGeometry(.63,24,12,0,Math.PI*2,0,Math.PI*.43),shell,0,.04,0,true);
  const cap=mesh(g,new THREE.SphereGeometry(.43,20,10),trim,0,.1,0,true);cap.scale.set(1,.76,1);
  const eye=mesh(g,new THREE.SphereGeometry(.24,18,12),glow,0,0,.54);eye.scale.set(1,.66,.36);
  ring(g,.71,.046,trim,-.08);const rotor=ring(g,.82,.046,glow,-.2);
  for(const side of [-1,1]){
   mesh(g,new RoundedBoxGeometry(.30,.3,.7,2,.07),shell,side*.78,.01,.03,true);
   mesh(g,new THREE.CylinderGeometry(.19,.27,.27,12),dark,side*.78,-.20,.04);
   mesh(g,new THREE.CylinderGeometry(.13,.16,.07,12),glow,side*.78,-.36,.04);
   box(g,.09,.045,.32,cyan,side*.93,.12,.06);
  }
  // Distinct silhouettes: forest fins, crystal horns, mining armor, cryo spines,
  // solar halo, interceptor wings and multi-ring Void boss.
  if(index===1){for(let k=0;k<3;k++){const fin=mesh(g,new THREE.ConeGeometry(.23,.66,6),glow,Math.cos(k*2.094)*.56,.48,Math.sin(k*2.094)*.56);fin.rotation.z=(k-1)*.5}}
  else if(index===2||index===4){for(let k=0;k<4;k++){const a=k*Math.PI/2,spike=mesh(g,new THREE.CylinderGeometry(.025,.19,.64,5),index===2?glow:trim,Math.cos(a)*.48,.48,Math.sin(a)*.48);spike.rotation.z=Math.cos(a)*.55;spike.rotation.x=Math.sin(a)*.55}}
  else if(index===3){for(const side of [-1,1]){const plate=mesh(g,new RoundedBoxGeometry(.52,.25,.77,2,.05),trim,side*.58,.25,.04);plate.rotation.z=side*-.25;box(g,.15,.065,.32,danger,side*.58,.39,.06)}}
  else if(index===5){const halo=ring(g,1.0,.032,glow,.31);halo.rotation.x=Math.PI/3;ring(g,.63,.03,glow,.42)}
  else if(index===6){for(const side of [-1,1]){const wing=mesh(g,new THREE.BoxGeometry(.65,.095,.64),shell,side*1.05,0,-.12);wing.rotation.y=side*.28;box(g,.43,.055,.07,cyan,side*1.05,.07,.16)}}
  else if(index===7){for(let k=0;k<(boss?3:2);k++){const orb=ring(g,.92+k*.16,.027,glow,.0);orb.rotation.set(k*.9+.5,k*.6,.3)}if(boss){mesh(g,new THREE.OctahedronGeometry(.48),glow,0,.73,0)}}
  const aim=mesh(g,sharedAnchor,invisible,0,0,0);aim.scale.setScalar(.97);const bar=new THREE.Group();bar.position.set(0,.99,0);g.add(bar);
  const barBg=box(bar,1.05,.075,.035,dark),barFill=box(bar,1.03,.055,.045,glow);
  const e={id:i,name:boss?'VOID WARDEN · BOSS':p.enemy+' · '+role,role,max,hp:max,baseX:x,baseZ:z,g,aim,rotor,eye,bar,barFill,cooldown:1.3+i*.85,warning:0,flash:0,boss,alive:!state.defeated.includes(i)};
  aim.userData.combat=e;g.visible=e.alive;enemies.push(e);
 }
 // Mission relay is physical, not a menu; all guards must be down before it activates.
 const rx=0,rz=-17.1,relayG=new THREE.Group();relayG.position.set(rx,height(rx,rz),rz);root.add(relayG);
 mesh(relayG,new THREE.CylinderGeometry(.76,.88,.24,12),dark,0,.12,0,true);
 mesh(relayG,new RoundedBoxGeometry(.64,1.2,.55,3,.08),shell,0,.8,0,true);
 const relayLamp=mesh(relayG,new THREE.IcosahedronGeometry(.30,1),state.relay?cyan:danger,0,1.52,0);
 ring(relayG,.55,.035,trim,.28);
 const relayAim=mesh(relayG,sharedAnchor,invisible,0,1,0);relayAim.scale.set(.65,1.05,.65);relayAim.userData.relay=true;
 const relay={g:relayG,aim:relayAim,name:p.relay};
 // Pooled projectiles, no object allocation during battle.
 const boltGeo=new THREE.SphereGeometry(.105,10,8);
 for(let i=0;i<18;i++){const b=mesh(root,boltGeo,danger);b.visible=false;bolts.push({mesh:b,v:new THREE.Vector3(),life:0,damage:0})}
 function updateRelay(){relayLamp.material=state.relay?cyan:guardsCleared(state)?glow:danger}
 function fire(e){
  const b=bolts.find(b=>b.life<=0);if(!b)return;
  b.mesh.position.copy(e.g.position);b.mesh.visible=true;D.set(player.x,player.y+playerHitHeight(),player.z).sub(b.mesh.position).normalize();b.v.copy(D).multiplyScalar(e.boss?9:7.5);b.life=4;b.damage=p.damage+(e.boss?5:0);
 }
 function damage(n,label){if(immune>0)return;n=modifyDamage(n);if(n<=0)return;immune=.85;hitFlash=.3;const down=takeDamage(state,n);if(down){recover(state);player.set(0,height(0,3),3);immune=4;for(const b of bolts){b.life=0;b.mesh.visible=false}onRecover();onNotice('Checkpoint restored · shield recharged')}else{onDamage();onNotice(label+' · shield −'+n)}onChange()}
 function hit(e,amount=1){
  if(!e?.alive)return; e.hp=Math.max(0,e.hp-amount);e.flash=.2;e.barFill.scale.x=e.hp/e.max;e.barFill.position.x=-(1-e.hp/e.max)*.515;
  if(e.hp<=0){e.alive=false;e.g.visible=false;disableSentinel(state,e.id);updateRelay();onNotice(e.boss?'Void Warden disabled':p.enemy+' disabled');onChange()}
  else onNotice(e.name+' · '+e.hp+' hits remaining');
 }
 function activate(){if(activateRelay(state)){updateRelay();onChange();onNotice('Relay online · final fragment unlocked')}else if(state.relay)onNotice('Relay already online');else onNotice('Disable all sentinels to activate the relay')}
 function tick(dt){
  time+=dt;immune=Math.max(0,immune-dt);hitFlash=Math.max(0,hitFlash-dt);
  for(const e of enemies){if(!e.alive)continue;const g=e.g,dx=player.x-g.position.x,dz=player.z-g.position.z,dist=Math.hypot(dx,dz),angle=time*.65+e.id*1.8;
   let tx=e.baseX+Math.sin(angle)*1.8,tz=e.baseZ+Math.cos(angle)*1.6;
   if(dist<22&&dist>(e.role==='skirmisher'?3.8:7)){tx=player.x+Math.sin(angle)*(e.role==='skirmisher'?5:3);tz=player.z+Math.cos(angle)*3}if(e.role==='sentry'&&dist<5){tx=g.position.x-dx;tz=g.position.z-dz}
   D.set(tx-g.position.x,0,tz-g.position.z);if(D.length()>.1){D.normalize().multiplyScalar(p.speed*dt*(e.boss?.75:e.role==='skirmisher'?1.55:e.role==='bulwark'?.62:1));const x=g.position.x+D.x,z=g.position.z+D.z;if(valid(x,z)){g.position.x=x;g.position.z=z}}
   g.position.y=height(g.position.x,g.position.z)+1.85+Math.sin(time*3+e.id)*.15+(e.boss?.45:0);
   g.rotation.y=Math.atan2(dx,dz);e.rotor.rotation.z+=dt*2.4;e.bar.rotation.y=0;
   e.flash=Math.max(0,e.flash-dt);e.eye.scale.setScalar(e.flash>0?1.4:1);e.cooldown-=dt;
   if(dist<19&&e.cooldown<.65&&e.cooldown>0)e.eye.scale.setScalar(1.25+Math.sin(time*25)*.2);
   if(e.cooldown<=0){if(dist<19)fire(e);e.cooldown=p.rate+(e.boss?(e.hp<=e.max/2?-1.7:-.7):e.role==='skirmisher'?-.7:e.role==='bulwark'?.55:0)+e.id*.13}
  }
  for(const b of bolts){if(b.life<=0)continue;b.life-=dt;b.mesh.position.addScaledVector(b.v,dt);V.set(player.x,player.y+playerHitHeight(),player.z);if(b.mesh.position.distanceToSquared(V)<.62){damage(b.damage,'Sentinel hit');b.life=0}
   if(blockers.some(c=>c.cover&&Math.hypot(b.mesh.position.x-c.x,b.mesh.position.z-c.z)<c.r*.92&&b.mesh.position.y<height(c.x,c.z)+1.35))b.life=0;
   if(b.life<=0)b.mesh.visible=false;
  }
  for(const h of hazards){h.phase=hazardPhase(time,p.period,h.offset);const warning=h.phase==='warning',active=h.phase==='active';h.ground.material.opacity=active?.65:warning?.30+.18*Math.sin(time*18):.09;h.flare.material.opacity=active?.24:warning?.07:0;h.effects.visible=active;h.effects.rotation.y=time*.5;h.effects.position.y=.18*Math.sin(time*4);h.inner.rotation.z+=dt*.65;h.outer.scale.setScalar(active?1+.025*Math.sin(time*20):1);if(active&&player.y-height(player.x,player.z)<.70&&Math.hypot(player.x-h.x,player.z-h.z)<h.r)damage(p.damage,p.hazard)}
  relayLamp.rotation.y+=dt*.9;updateRelay();
 }
 const anchorList=()=>[...enemies.filter(e=>e.alive).map(e=>e.aim),...(!state.relay?[relayAim]:[])];
 const candidates=()=>[...enemies.filter(e=>e.alive).map(e=>({obj:e.aim,name:e.name,type:'enemy',hp:e.hp})),...(guardsCleared(state)&&!state.relay?[{obj:relayAim,name:p.relay,type:'relay'}]:[])];
 const status=()=>({enemies:enemies.map(e=>({id:e.id,hp:e.hp,max:e.max,alive:e.alive,x:e.g.position.x,z:e.g.position.z,boss:e.boss,role:e.role})),hazards:hazards.map(h=>({x:h.x,z:h.z,r:h.r,phase:h.phase})),covers:coverData.length,relay:state.relay,relayPosition:{x:rx,z:rz},shots:bolts.filter(b=>b.life>0).length});
 function applyIndustrial(t){shell.map=t;shell.bumpMap=t;shell.bumpScale=.025;shell.color.set(0xb4c1c6);shell.needsUpdate=true;dark.bumpMap=t;dark.bumpScale=.02;dark.needsUpdate=true;trim.bumpMap=t;trim.bumpScale=.018;trim.needsUpdate=true}
 function shockwave(pos,radius,amount){for(const e of enemies)if(e.alive&&Math.hypot(pos.x-e.g.position.x,pos.z-e.g.position.z)<=radius)hit(e,amount)}
 return {tick,hit,shockwave,activate,anchors:anchorList,candidates,covers,relay,status,root,applyIndustrial};
}
