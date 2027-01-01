import assert from 'node:assert/strict';
import {GRAVITY,newMovement,jump,toggleCrouch,dash,stepMovement} from '../src/movement.js';
const flat={gravity:15.2,floor:()=>0,canMove:()=>true},neutral={x:0,z:0,walk:4.8,run:7.6,sprint:false};
const step=(m,p,w=flat,input=neutral,n=1)=>{for(let i=0;i<n;i++)stepMovement(m,p,input,.02,w)};
for(const gravity of GRAVITY){const m=newMovement(),p={x:0,y:0,z:0};assert.ok(jump(m));step(m,p,{...flat,gravity},neutral,12);assert.ok(p.y>.7);assert.ok(jump(m));assert.equal(m.jumps,2);assert.equal(jump(m),false);step(m,p,{...flat,gravity},neutral,300);assert.ok(m.grounded);assert.equal(p.y,0);assert.ok(jump(m))}
const m=newMovement(),p={x:0,y:0,z:0};assert.ok(toggleCrouch(m));step(m,p,flat,{...neutral,x:1},50);assert.ok(p.x>2&&p.x<3);assert.ok(jump(m));assert.equal(m.crouch,false);
const a=newMovement(),b={x:0,y:0,z:0};assert.ok(dash(a,1,0));assert.equal(dash(a,1,0),false);step(a,b,{...flat,canMove:x=>x<1},neutral,20);assert.ok(b.x<1);assert.ok(a.dashCooldown>0);step(a,b,flat,neutral,80);assert.ok(dash(a,0,1));
const c=newMovement(),q={x:0,y:0,z:0},cover={gravity:10.4,floor:x=>x>1&&x<2?1.2:0,canMove:(x,z,y)=>!(x>1&&x<2&&y<1.145)};step(c,q,cover,{...neutral,x:1},25);assert.ok(q.x<=1);assert.ok(jump(c));step(c,q,cover,neutral,16);step(c,q,cover,{...neutral,x:1},20);assert.ok(q.x>2);step(c,q,cover,neutral,200);assert.ok(c.grounded);assert.equal(q.y,0);
const walk=newMovement(),run=newMovement(),wp={x:0,y:0,z:0},rp={x:0,y:0,z:0};step(walk,wp,flat,{...neutral,z:-1},50);step(run,rp,flat,{...neutral,z:-1,sprint:true},50);assert.ok(Math.abs(rp.z)>Math.abs(wp.z)*1.45);assert.ok(run.sprinting);
const vr=newMovement();assert.ok(jump(vr,false));assert.equal(jump(vr,false),false);
console.log('PASS: eight gravity profiles, double jump, landing, crouch, dash cooldown, swept collision, low-cover traversal and single VR jump');
