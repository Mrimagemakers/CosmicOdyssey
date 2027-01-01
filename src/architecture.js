import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
// Original high-frequency panel finish. Native 1K/2K raster generation, not an enlarged photograph.
const finishes=new Map();
function finish(quality){
 const size=quality==='performance'?1024:2048;if(finishes.has(size))return finishes.get(size);
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d'),s=size/1024;ctx.scale(s,s);
 ctx.fillStyle='#aaaeb0';ctx.fillRect(0,0,1024,1024);
 let seed=11423;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 for(let i=0;i<18000;i++){const a=r()*.11;ctx.fillStyle=r()<.5?'rgba(26,41,47,'+a+')':'rgba(255,255,248,'+a+')';ctx.fillRect(r()*1024,r()*1024,1+r()*17,1+r()*2)}
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){const x=col*256,y=row*256;ctx.strokeStyle='#697276';ctx.lineWidth=3;ctx.strokeRect(x+1,y+1,254,254);ctx.strokeStyle='#c5c9c8';ctx.lineWidth=2;ctx.strokeRect(x+5,y+5,246,246);
 for(const dx of [11,245])for(const dy of [11,245]){ctx.fillStyle='#545f64';ctx.beginPath();ctx.arc(x+dx,y+dy,3.2,0,Math.PI*2);ctx.fill();ctx.fillStyle='#d0d3cf';ctx.fillRect(x+dx-2,y+dy-1,4,1)}
 for(let i=0;i<17;i++){ctx.strokeStyle='rgba(60,67,68,'+(r()*.13)+')';ctx.beginPath();const a=x+r()*255,b=y+r()*255;ctx.moveTo(a,b);ctx.lineTo(a+r()*35,b-r()*4);ctx.stroke()}}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;finishes.set(size,texture);return texture;
}
const m=(color,metalness,roughness,emissive=0)=>new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:emissive?1.6:0});
function batches(parent,quality,colors){
 const tex=finish(quality),materials={shell:m(colors.shell,.58,.48),dark:m(0x24323d,.71,.43),trim:m(colors.trim,.78,.36),glass:new THREE.MeshPhysicalMaterial({color:0x163a4b,metalness:.48,roughness:.15,clearcoat:1}),light:m(colors.light,.35,.28,colors.light)};
 materials.shell.map=tex;materials.shell.bumpMap=tex;materials.shell.bumpScale=.055;materials.dark.bumpMap=tex;materials.dark.bumpScale=.025;
 const groups=new Map(),object=new THREE.Object3D();
 function add(kind,mat,x,y,z,w,h,d,rx=0,ry=0,rz=0){const key=kind+'|'+mat;if(!groups.has(key))groups.set(key,[]);object.position.set(x,y,z);object.rotation.set(rx,ry,rz);object.scale.set(w,h,d);object.updateMatrix();groups.get(key).push(object.matrix.clone())}
 function flush(){for(const [key,transforms] of groups){const [kind,mat]=key.split('|');const geo=kind==='tube'?new THREE.CylinderGeometry(.5,.5,1,quality==='performance'?12:20):kind==='cone'?new THREE.CylinderGeometry(.12,.5,1,10):kind==='ring'?new THREE.TorusGeometry(.45,.055,8,36):kind==='bevel'?new RoundedBoxGeometry(1,1,1,2,.04):new THREE.BoxGeometry(1,1,1);const mesh=new THREE.InstancedMesh(geo,materials[mat],transforms.length);transforms.forEach((t,i)=>mesh.setMatrixAt(i,t));mesh.castShadow=mat!=='light'&&quality!=='performance';mesh.receiveShadow=true;mesh.computeBoundingSphere();parent.add(mesh)}}
 return {add,flush};
}
export function buildHabitat(parent,quality,w,d,index){
 const palette=index===3?{shell:0xc5a18a,trim:0xb18143,light:0xffad56}:index===6?{shell:0x9eb5c3,trim:0x627c93,light:0x70dfff}:{shell:0xe2e0d3,trim:0x7d9cab,light:0x69e4ff};
 const {add:a,flush}=batches(parent,quality,palette);
 // Raised base, structural frame, modular facade, raised roof plant and airlock.
 a('bevel','dark',0,.22,0,w,.44,d);a('bevel','shell',0,2.32,0,w*.91,4.15,d*.88);
 a('bevel','trim',0,4.51,0,w,.32,d);a('bevel','dark',0,4.79,0,w*.90,.22,d*.9);
 for(const side of [-1,1]){
  a('box','dark',side*w*.455,2.25,0,.13,4.12,d*.91);
  for(let row=0;row<2;row++)for(let i=0;i<Math.floor(d/1.15);i++){const z=-d*.38+i*1.1;a('bevel','shell',side*w*.49,1.05+row*1.86,z,.20,1.64,.98);a('box','trim',side*(w*.49+.13),1.05+row*1.86,z,.045,.07,.82)}
  for(const z of [-d*.43,d*.43])a('bevel','trim',side*w*.45,2.46,z,.30,4.32,.34);
 }
 for(const side of [-1,1]){
  const z=side*d*.46;
  a('box','dark',0,3.0,z,w*.86,1.22,.10);
  const bays=Math.max(4,Math.floor(w/1.18));
  for(let i=0;i<bays;i++){const x=(i-(bays-1)/2)*w*.83/bays;a('bevel','glass',x,3.10,z+side*.075,w*.75/bays,1.02,.13);a('box','trim',x,3.68,z+side*.16,w*.69/bays,.055,.10);a('box','shell',x,1.12,z+side*.07,w*.70/bays,1.38,.16);a('box','dark',x,1.36,z+side*.16,w*.56/bays,.046,.05)}
  a('box','light',0,4.20,z+side*.09,w*.84,.045,.08);
  a('bevel','dark',0,1.09,z+side*.16,1.47,2.25,.20);a('bevel','trim',0,1.17,z+side*.27,1.20,2.05,.13);a('box','dark',0,1.14,z+side*.35,.035,1.9,.025);a('box','light',.43,1.32,z+side*.40,.09,.23,.05);
  a('box','dark',0,.12,z+side*.31,1.74,.20,.58);
 }
 // Air exchangers, pipe manifolds, antennas and hazard markers.
 for(const side of [-1,1]){
  a('bevel','dark',side*w*.27,5.12,0,w*.27,.62,d*.48);
  for(let k=0;k<6;k++)a('box','trim',side*w*.27,5.47,(k-2.5)*d*.075,w*.22,.045,.06);
  a('tube','trim',side*w*.38,4.96,d*.28,.18,1.5,.18,Math.PI/2);
  a('box','light',side*w*.46,4.77,d*.40,.18,.13,.18);
  for(let i=0;i<3;i++)a('box','trim',side*w*.47,.48,-d*.25+i*d*.25,.12,.25,.48);
 }
 a('tube','dark',w*.32,5.7,-d*.28,.13,1.8,.13);a('tube','light',w*.32,6.66,-d*.28,.09,.18,.09);
 flush();
}
// Additional landmarks are deliberately off the central combat lane. Their footprints
// are registered for movement collision and objective placement.
export function enrichWorld(parent,index,quality,height,blockers){
 const palettes=[{shell:0xc9cad0,trim:0x8797a6,light:0x72d5ff},{shell:0x74a598,trim:0x355b51,light:0x72ffbe},{shell:0x9a86b4,trim:0xb78d5f,light:0xc58aff},{shell:0xa78c77,trim:0x765448,light:0xffaa62},{shell:0x9bc5df,trim:0x64819d,light:0x80eaff},{shell:0xc3ab74,trim:0xa17a3d,light:0xffd184},{shell:0x9cb1c7,trim:0x65768d,light:0x75dcff},{shell:0x665d78,trim:0x826da3,light:0xc890ff}];
 const p=palettes[index];
 for(const side of [-1,1]){
  const x=side*(index===1?27:23),z=index===5?-8:-34;
  if(blockers.some(o=>Math.hypot(o.x-x,o.z-z)<o.r+4.4))continue;
  const g=new THREE.Group();g.position.set(x,height(x,z),z);parent.add(g);g.rotation.y=side*.25;blockers.push({x,z,r:3.5});
  const {add:a,flush}=batches(g,quality,p);
  if([0,3,6].includes(index)){
   a('bevel','dark',0,.22,0,6,.44,5);for(const dx of [-1.6,1.6]){a('tube','shell',dx,2.25,0,2.7,4.0,2.7);a('cone','trim',dx,4.48,0,2.7,.65,2.7);for(const y of [1,2.8,4.1])a('tube','dark',dx,y,0,2.78,.13,2.78);a('box','light',dx,2.1,1.36,.13,1.3,.06)}a('tube','trim',0,3.1,0,.35,3.5,.35,0,0,Math.PI/2);a('bevel','dark',0,1.0,2.25,1.3,1.5,.65);
  }else if([1,4].includes(index)){
   a('bevel','dark',0,.20,0,6,.4,6);a('tube','shell',0,.75,0,5.6,.8,5.6);a('tube','glass',0,2.45,0,5.0,2.7,5.0);a('cone','trim',0,4.15,0,5.2,1.5,5.2);for(let i=0;i<10;i++){const t=i*Math.PI/5;a('box','trim',Math.sin(t)*2.45,2.4,Math.cos(t)*2.45,.13,2.75,.13,0,t,0)}a('tube','light',0,3.77,0,5.08,.07,5.08);a('bevel','dark',0,1.2,2.65,1.1,2.2,.45);
  }else{
   a('bevel','dark',0,.25,0,6,.5,6);a('bevel','shell',0,.75,0,5.2,.55,5.2);
   for(const dx of [-1.9,1.9]){a('bevel','shell',dx,2.8,0,1.4,4.5,1.4);a('bevel','trim',dx,5.15,0,1.8,.45,1.9);a('box','light',dx,3.1,.72,.14,3.1,.06);for(const y of [1.1,2.3,3.5,4.7])a('box','dark',dx,y,.72,1.45,.075,.075)}
   a('bevel','trim',0,5.55,0,5.2,.65,1.5);a('ring','light',0,3.55,0,3.1,3.1,.32);a('cone','shell',0,6.1,0,1.8,1.1,1.8);
  }
  flush();
 }
}
