// Optimized, user-authorized asset derivatives; original source files are not served.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const loader=new GLTFLoader(),cache=new Map();
function load(name){if(!cache.has(name)){const url=new URL('./models/'+name,document.baseURI);const promise=loader.loadAsync(url.href).then(g=>g.scene).catch(e=>{cache.delete(name);throw e});cache.set(name,promise)}return cache.get(name)}
function instance(node){const result=node.clone(true);result.traverse(o=>{if(o.isMesh){o.geometry=o.geometry.clone();o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.castShadow=false;o.receiveShadow=false}});return result}
const planetSelection=[0,0,1,2,0,1,2,1];
const hues=[0x8cc7f0,0xb3ffd2,0xcb9bff,0xffb489,0x8bd4ff,0xffd1a0,0x96a4ff,0xb7a1f5];
export function addWorldAssets(parent,index,fallback,isCurrent,quality,rockTexture){
 const state={planet:'loading',waterfall:index===1?'loading':'not-applicable',flow:null,mist:null,rocks:[],rockTexture,textured:false,cleanup:[]};parent.userData.uploadedAssets=state;
 load('spectrum-planets.glb').then(src=>{
  if(!isCurrent())return;const node=src.getObjectByName('SpectrumPlanet'+planetSelection[index]);if(!node)throw Error('Planet variant missing');
  const globe=instance(node);globe.position.copy(fallback.position);globe.rotation.set(.12,index*.71,.24);globe.scale.setScalar(21);
  globe.traverse(o=>{if(o.isMesh){const mats=Array.isArray(o.material)?o.material:[o.material];for(const m of mats){m.fog=false;m.color.set(0xffffff);m.emissive.set(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=.30;m.roughness=.94}}});
  const atmosphere=new THREE.Mesh(new THREE.SphereGeometry(21.7,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,transparent:true,depthWrite:false,uniforms:{tint:{value:new THREE.Color(hues[index])}},vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 tint;varying vec3 n;varying vec3 v;void main(){float rim=pow(1.-abs(dot(normalize(n),normalize(v))),3.0);gl_FragColor=vec4(tint,rim*.45);}'}));atmosphere.position.copy(globe.position);parent.add(globe,atmosphere);fallback.visible=false;state.planet='ready';
 }).catch(e=>{if(isCurrent()){state.planet='fallback';console.warn('Planet asset fallback',e.message)}});
 if(index!==1)return state;
 load('verdantia-falls.glb').then(src=>{
  if(!isCurrent())return;
  const landmark=instance(src);landmark.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(landmark),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3()),scale=77/Math.max(size.x,size.z);
  // A rendered landmark beyond the playable radius, preventing interference with objectives.
  const holder=new THREE.Group();holder.name='Ancient Verdantia Falls';holder.position.set(-12,-1,-99);holder.rotation.y=-Math.PI/2;holder.scale.setScalar(scale);landmark.position.set(-center.x,-bounds.min.y,-center.z);holder.add(landmark);parent.add(holder);holder.updateMatrixWorld(true);
  // The source FBX lacks its external images. Add newly authored flowing surface shading.
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=256;const ctx=canvas.getContext('2d');ctx.fillStyle='#4ea3ac';ctx.fillRect(0,0,128,256);let seed=1927;const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};for(let k=0;k<100;k++){const x=r()*128,y=r()*256;ctx.fillStyle='rgba(210,252,250,'+(r()*.42)+')';ctx.fillRect(x,y,1+r()*3,12+r()*90)}const flow=new THREE.CanvasTexture(canvas);flow.colorSpace=THREE.SRGBColorSpace;flow.wrapS=flow.wrapT=THREE.RepeatWrapping;flow.repeat.set(1,2);state.flow=flow;state.cleanup.push(flow);
  const falls=[];
  landmark.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])if(/Water - (waterfall|pool)/i.test(m.name)){m.map=flow;m.color.set(0xb2e6ed);m.emissive.set(0x65a8b7);m.emissiveIntensity=.32;m.roughness=.3;m.needsUpdate=true;falls.push(o)}else{state.rocks.push(m)}});
  if(falls.length){const b=new THREE.Box3();for(const f of falls)b.expandByObject(f);const p=new Float32Array((quality==='performance'?44:100)*3);for(let i=0;i<p.length;i+=3){p[i]=b.min.x+r()*(b.max.x-b.min.x);p[i+1]=b.min.y+r()*1.8;p[i+2]=b.min.z+r()*(b.max.z-b.min.z)}const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.BufferAttribute(p,3));const mist=new THREE.Points(geom,new THREE.PointsMaterial({color:0xbbeee2,size:.3,transparent:true,opacity:.38,depthWrite:false}));parent.add(mist);state.mist=mist}
  state.waterfall='ready';
 }).catch(e=>{if(isCurrent()){state.waterfall='fallback';console.warn('Waterfall asset fallback',e.message)}});
 return state;
}
export function tickWorldAssets(parent,dt){const state=parent?.userData.uploadedAssets;if(state&&!state.textured&&state.rocks.length){const t=state.rockTexture?.();if(t){for(const m of state.rocks){m.map=t;m.bumpMap=t;m.bumpScale=.12;m.color.multiplyScalar(1.45);m.needsUpdate=true}state.textured=true}}if(state?.flow)state.flow.offset.y=(state.flow.offset.y-dt*.3)%1;if(state?.mist)state.mist.material.opacity=.30+.09*Math.sin(performance.now()*.002)}
export function cleanWorldAssets(parent){for(const t of parent?.userData.uploadedAssets?.cleanup||[])t.dispose()}
