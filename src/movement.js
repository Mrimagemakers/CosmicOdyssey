// Deterministic suit locomotion, independent of renderer/input devices.
export const GRAVITY=[10.4,15.2,12.6,11.8,14.5,16.0,9.6,13.0];
export const DASH_DURATION=.25, DASH_COOLDOWN=1.35;
export function newMovement(){return {grounded:true,vy:0,jumps:0,crouch:false,dashTime:0,dashCooldown:0,dashX:0,dashZ:0,moving:false,sprinting:false}}
export function jump(m,advanced=true){if(!m.grounded&&(!advanced||m.jumps>=2))return false;m.crouch=false;m.vy=m.grounded?(advanced?6.0:4.15):4.75;m.jumps=m.grounded?1:m.jumps+1;m.grounded=false;return true}
export function toggleCrouch(m){if(!m.grounded||m.dashTime>0)return false;m.crouch=!m.crouch;return true}
export function dash(m,x,z){if(m.dashCooldown>0||m.dashTime>0)return false;const mag=Math.hypot(x,z);if(mag<.01)return false;m.crouch=false;m.dashX=x/mag;m.dashZ=z/mag;m.dashTime=DASH_DURATION;m.dashCooldown=DASH_COOLDOWN;return true}
export function stepMovement(m,pos,input,dt,world){
 dt=Math.max(0,Math.min(.05,dt));if(dt===0)return;
 const gravity=world.gravity??15.2;let nextY=pos.y;
 if(!m.grounded){m.vy-=gravity*dt;nextY+=m.vy*dt}
 m.dashCooldown=Math.max(0,m.dashCooldown-dt);
 let x=input.x,z=input.z;const mag=Math.hypot(x,z);if(mag>1){x/=mag;z/=mag}
 const dashActive=m.dashTime>0;let speed=m.crouch?input.walk*.52:input.sprint?input.run:input.walk;
 m.sprinting=!m.crouch&&input.sprint&&mag>.1&&m.grounded&&!dashActive;
 if(!m.grounded)speed*=.86;
 if(dashActive){x=m.dashX;z=m.dashZ;speed=12.6;m.dashTime=Math.max(0,m.dashTime-dt)}
 m.moving=Math.hypot(x,z)>.05;
 // Substeps prevent high-speed tunneling into solid structures.
 const dx=x*dt*speed,dz=z*dt*speed,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14));
 for(let i=0;i<n;i++){
  const nx=pos.x+dx/n,nz=pos.z+dz/n,feet=Math.max(pos.y,nextY);
  if(world.canMove(nx,pos.z,feet))pos.x=nx;
  if(world.canMove(pos.x,nz,feet))pos.z=nz;
 }
 const floor=world.floor(pos.x,pos.z);
 if(m.grounded){if(pos.y-floor>.42){m.grounded=false;m.jumps=1;m.vy=0}else{pos.y=floor;m.vy=0}}
 else if(nextY<=floor&&m.vy<=0){pos.y=floor;m.vy=0;m.grounded=true;m.jumps=0}
 else pos.y=Math.max(floor,nextY);
}
