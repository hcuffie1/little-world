import test from 'node:test';
import assert from 'node:assert/strict';
import { inspectImage, validateDimensions, MAX_FILE_BYTES, createMediaSession, stopTracks } from '../dist/media.js';
function png(w,h) { const b=new Uint8Array(33); b.set([137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82]); const v=new DataView(b.buffer);v.setUint32(16,w);v.setUint32(20,h);return b; }
test('PNG dimensions are checked before decode',()=>{
 assert.equal(inspectImage(png(4000,3000)).type,'image/png');
 for(const [w,h] of [[0,20],[8193,1],[8000,8000]]) assert.throws(()=>inspectImage(png(w,h)));
});
test('JPEG dimensions and truncated segments are checked',()=>{
 const b=new Uint8Array(32);b.set([255,216,255,192,0,17,8,0,100,0,200]);
 assert.deepEqual(inspectImage(b),{type:'image/jpeg',width:200,height:100});
 b[4]=255;assert.throws(()=>inspectImage(b));
});
test('unsupported formats, malformed headers and byte limits fail closed',()=>{
 for(const b of [new TextEncoder().encode('<svg onload="alert(1)"></svg>'),new Uint8Array(0),new Uint8Array(MAX_FILE_BYTES+1)]) assert.throws(()=>inspectImage(b));
 const b=png(1,1);b[12]=0;assert.throws(()=>inspectImage(b));
 assert.throws(()=>validateDimensions(Infinity,2));
});
test('cancellation invalidates old operations and runs cleanup once',()=>{
 const s=createMediaSession();let cleaned=0;
 const a=s.cancel();s.cleanup(()=>cleaned++);
 const b=s.cancel();assert.equal(s.current(a),false);assert.equal(s.current(b),true);assert.equal(cleaned,1);
 s.cancel();assert.equal(cleaned,1);
});
test('all acquired tracks are released',()=>{let stopped=0;stopTracks({getTracks:()=>[{stop:()=>stopped++},{stop:()=>stopped++}]});assert.equal(stopped,2);stopTracks(null);});
