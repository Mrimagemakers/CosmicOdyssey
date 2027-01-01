// Standard Gamepad API mapping: supported by contemporary Xbox, DualShock 4 and DualSense controllers.
// Nonstandard mappings are deliberately not guessed.
export function deviceFamily(id=''){
 const s=id.toLowerCase();
 if(/dualsense|dualshock|playstation|wireless controller|054c|sony/.test(s)&&!/xbox|045e/.test(s))return 'PlayStation';
 if(/xbox|x-box|045e|microsoft/.test(s))return 'Xbox';
 return 'Gamepad';
}
export function radial(x=0,y=0,deadzone=.18){
 x=Number.isFinite(x)?x:0;y=Number.isFinite(y)?y:0;
 const mag=Math.hypot(x,y);
 if(mag<=deadzone)return [0,0];
 const scale=Math.min(1,(mag-deadzone)/(1-deadzone))/mag;
 return [x*scale,y*scale];
}
export const BUTTONS={confirm:0,back:1,reload:2,skills:3,ability:6,focus:5,restore:7,sprint:4,menu:9,sprintStick:10,crouch:11,up:12,down:13,left:14,right:15};
export function readPad(pads,previousIndex=null,deadzone=.18){
 const connected=Array.from(pads||[]).filter(p=>p?.connected!==false&&p&&p.mapping==='standard');
 const p=connected.find(p=>p.index===previousIndex)||connected[0];
 if(!p)return null;
 const [x,z]=radial(p.axes?.[0],p.axes?.[1],deadzone),[lookX,lookY]=radial(p.axes?.[2],p.axes?.[3],deadzone);
 const buttons=Object.fromEntries(Object.entries(BUTTONS).map(([k,i])=>[k,Boolean(p.buttons?.[i]?.pressed||p.buttons?.[i]?.value>.65)]));
 return {index:p.index,id:p.id,family:deviceFamily(p.id),x,z,lookX,lookY,buttons,raw:p};
}
export function edges(curr,prev={}){
 const out={};
 for(const [key,pressed] of Object.entries(curr||{}))out[key]=pressed&&!prev[key];
 return out;
}
