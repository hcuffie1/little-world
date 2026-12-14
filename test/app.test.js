import test from 'node:test';
import assert from 'node:assert/strict';
// Exercise real app handlers with controlled browser APIs and deferred permissions.
const deferred=()=>{let resolve,reject;const promise=new Promise((r,j)=>{resolve=r;reject=j;});return {promise,resolve,reject};};
const context=new Proxy({}, {get:()=>()=>{}});
class Element {
 constructor(id=''){this.id=id;this.value=({age:'8',gestWeeks:'40',gestDays:'0',compare:'35'})[id]||'';this.checked=false;this.hidden=false;this.style={};this.events={};this.classList={toggle(){},contains(){return false;}};}
 getContext(){return context;} getBoundingClientRect(){return {width:400,height:300};}
 addEventListener(k,fn){(this.events[k]??=[]).push(fn);} setAttribute(){} appendChild(){} after(){} click(){return this.onclick?.();} reportValidity(){return true;}
}
const elements=new Map();const events={};const windowEvents={};
globalThis.document={hidden:false,getElementById:id=>{if(!elements.has(id))elements.set(id,new Element(id));return elements.get(id);},createElement:()=>new Element(),querySelectorAll:()=>[],querySelector:()=>new Element(),addEventListener:(k,fn)=>(events[k]??=[]).push(fn),body:new Element()};
globalThis.window={isSecureContext:true,addEventListener:(k,fn)=>(windowEvents[k]??=[]).push(fn)};window.self=window.top=window;
globalThis.localStorage={getItem:()=>null,removeItem(){},setItem(){}};
globalThis.requestAnimationFrame=()=>1;globalThis.cancelAnimationFrame=()=>{};
let permission,play;
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{mediaDevices:{getUserMedia:()=>permission.promise}}});
const el=id=>document.getElementById(id);el('video').play=()=>play.promise;
await import('../dist/app.js');
function fakeStream(){const t={stopped:0,stop(){this.stopped++;},addEventListener(){}};return {t,getTracks:()=>[t]};}
async function flush(){await Promise.resolve();await Promise.resolve();await Promise.resolve();}
async function begin(){permission=deferred();play=deferred();document.hidden=false;el('camera').click();await flush();}
test('Stop while permission is pending releases a late stream',async()=>{
 await begin();assert.equal(el('stop').hidden,false);el('stop').click();const s=fakeStream();permission.resolve(s);await flush();assert.equal(s.t.stopped,1);assert.equal(el('video').srcObject,null);
});
test('hiding page invalidates pending permission',async()=>{
 await begin();document.hidden=true;for(const fn of events.visibilitychange)fn();const s=fakeStream();permission.resolve(s);await flush();assert.equal(s.t.stopped,1);assert.equal(el('video').srcObject,null);document.hidden=false;
});
test('Stop during play prevents stale activation',async()=>{
 await begin();const s=fakeStream();permission.resolve(s);await flush();el('stop').click();play.resolve();await flush();assert.ok(s.t.stopped>=1);assert.equal(el('video').srcObject,null);assert.equal(el('camera').textContent,'Open camera');
});
test('late failure cannot tear down a newer camera',async()=>{
 await begin();const old=permission;el('stop').click();await begin();const s=fakeStream();permission.resolve(s);await flush();play.resolve();await flush();old.reject(new Error('old request'));await flush();assert.equal(el('video').srcObject,s);assert.equal(s.t.stopped,0);el('stop').click();
});
test('choosing a photo cancels pending camera; pagehide clears media',async()=>{
 await begin();el('upload').click();const s=fakeStream();permission.resolve(s);await flush();assert.equal(s.t.stopped,1);for(const fn of windowEvents.pagehide)fn();assert.equal(el('video').srcObject,null);assert.equal(el('sourceLabel').textContent,'Explore a sample scene');
});
let lastImage, revoked=[];
globalThis.Image=class {constructor(){lastImage=this;this.naturalWidth=100;this.naturalHeight=100;}set src(v){this._src=v;}get src(){return this._src;}};
URL.createObjectURL=()=> 'blob:test';URL.revokeObjectURL=url=>revoked.push(url);
function pngFile(){const b=new Uint8Array(33);b.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]);const v=new DataView(b.buffer);v.setUint32(16,100);v.setUint32(20,100);return {size:b.length,arrayBuffer:async()=>b.buffer};}
test('photo success downscales into memory and Clear photo resets it',async()=>{
 el('file').files=[pngFile()];await el('file').onchange();const img=lastImage;img.onload();assert.equal(el('sourceLabel').textContent,'Your photo · on device');assert.equal(img.src,'');assert.ok(revoked.includes('blob:test'));el('clearPhoto').click();assert.equal(el('sourceLabel').textContent,'Explore a sample scene');assert.equal(el('clearPhoto').hidden,true);
});
test('photo cancellation clears decoder callbacks and revokes URL',async()=>{
 el('file').files=[pngFile()];await el('file').onchange();const img=lastImage;const before=revoked.length;el('clearPhoto').click();assert.equal(img.onload,null);assert.equal(img.onerror,null);assert.equal(img.src,'');assert.equal(revoked.length,before+1);
});
test('oversized file is rejected without reading bytes',async()=>{
 let read=false;el('file').files=[{size:13*1024*1024,arrayBuffer(){read=true;}}];await el('file').onchange();assert.equal(read,false);assert.match(el('status').textContent,/12 MB/);
});
test('Forget removes persistent key and clears profile fields',()=>{
 let removed;localStorage.removeItem=k=>removed=k;el('birthDate').value='2025-01-01';el('forgetProfile').click();assert.equal(removed,'little-world.profile.v1');assert.equal(el('birthDate').value,'');assert.equal(el('corrected').checked,false);
});
