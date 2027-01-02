import assert from 'node:assert/strict';
import fs from 'node:fs';
for(const [name,maxTriangles,maxBytes,nodes] of [['spectrum-planets.glb',15000,800000,['SpectrumPlanet0','SpectrumPlanet1','SpectrumPlanet2']],['verdantia-falls.glb',30000,2000000,['Landscape','Landscape.005','defaultMaterial.267']]]){
 const b=fs.readFileSync('public/models/'+name);assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
 const jsonLen=b.readUInt32LE(12),j=JSON.parse(b.toString('utf8',20,20+jsonLen));assert.equal(j.asset.version,'2.0');assert.ok(b.length<=maxBytes);assert.ok(j.buffers.every(v=>!v.uri));assert.ok((j.images||[]).every(v=>v.bufferView!==undefined&&!v.uri));assert.ok(nodes.every(n=>j.nodes.some(x=>x.name===n)));
 let tris=0;for(const m of j.meshes)for(const p of m.primitives){assert.equal(p.mode??4,4);tris+=j.accessors[p.indices].count/3;assert.ok(p.attributes.POSITION!==undefined);assert.ok(p.attributes.NORMAL!==undefined)}
 assert.ok(tris<=maxTriangles, name+' triangle budget');console.log('PASS',name,tris+' triangles',b.length+' bytes');
}
