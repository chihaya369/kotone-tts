'use strict';
// Node.js only. No playback, file writes, or network access.
// node checks/test-wasm.cjs studio/kotone.wasm [../../kit/web/kotone.wasm]
const fs = require('node:fs');
const assert = require('node:assert/strict');
const sha = x => require('node:crypto').createHash('sha256').update(x).digest('hex');
const load = path => {
  const bytes = fs.readFileSync(path);
  const api = new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports;
  return {api, hash: sha(bytes)};
};
const {api, hash} = load(process.argv[2] || 'studio/kotone.wasm');
const old = process.argv[3] ? load(process.argv[3]) : null;
const map = [0,12,13,19,24,17], defaults = [], profiles = [], seeds = [1,4609,9999];
const totals = {wasm: hash, reference: old?.hash ?? null, renders:0, exactPCM:0, identicalReplays:0,
  changes:0, rejects:0, ignoredSeeds:0, clipped:0, peak:0, minimumTailMs: Infinity};
const byteCount = 2696, seed = seeds[1];
const lines = ['おかえり。きょうも、おつかれさま！', 'おはちわ！ちはやさん！',
  'ごごから、やまのてっぺんにいく？', 'サウナ、ソロソロイイカンジダヨ！', 'あいうえお'.repeat(24)];
const dataAt = (a, p) => {
  assert(p>0 && p%4===0 && p+byteCount<=a.memory.buffer.byteLength, 'bad profile offset');
  return new Uint8Array(a.memory.buffer,p,byteCount);
};
function write(a,s) {
  assert(s.length<=120);
  new Uint16Array(a.memory.buffer,a.sentence(),s.length).set(
    Uint16Array.from({length:s.length}, (_,j)=>s.charCodeAt(j)));
}
function render(a, s, key=seed, bytes=false) {
  write(a,s);
  a.seed(key);
  const blocks = a.prepare(s.length);
  assert(blocks>0 && blocks<25000, 'invalid frame count for '+s);
  const pcm = new Int16Array(blocks*128);
  for (let j=0;j<blocks;j++) {
    const offset = a.feed();
    assert(offset!==0, 'early EOF');
    pcm.set(new Int16Array(a.memory.buffer,offset,128),128*j);
  }
  assert.equal(a.feed(),0,'extra block');
  assert.equal(a.feed(),0,'second EOF read');
  if (a===api) {
    totals.renders++;
    let peak=0, tail=0;
    for (const n of pcm) {
      if (n===32767 || n===-32768) totals.clipped++;
      peak=Math.max(peak,Math.abs(n));
      tail=n===0?tail+1:0;
    }
    assert(peak>1000,'silent or near-silent output');
    assert(tail>=1280,'truncated end of phrase');
    totals.peak=Math.max(totals.peak,peak);
    totals.minimumTailMs=Math.min(totals.minimumTailMs,tail/16);
  }
  return bytes ? Buffer.from(pcm.buffer) : sha(pcm);
}
function replay(digest,s,key) {
  assert.equal(render(api,s,key),digest,'non-repeatable output');
  totals.identicalReplays++;
}
for (let i=0;i<map.length;i++) {
  assert.equal(api.voice(i),1);
  profiles.push(dataAt(api,api.profile(i)).slice());
  if (old) assert.equal(old.api.voice(map[i]),1);
  const varied = [];
  for (const s of lines) {
    for (const key of seeds) {
      const actual=render(api,s,key,true);
      if (s===lines[0]) {
        varied.push(sha(actual));
        if (key===seed) defaults.push(sha(actual));
      }
      if (old) {
        const expected=render(old.api,s,key,true);
        assert(actual.equals(expected),'PCM mismatch for voice '+i+' and seed '+key+' and '+s);
        totals.exactPCM++;
      }
    }
  }
  assert.equal(new Set(varied).size,seeds.length,'seed had no effect');
  replay(varied[0],lines[0],1);
  replay(varied[2],lines[0],9999);
  replay(defaults[i],lines[0],seed);
}
assert.equal(new Set(defaults).size,map.length);
assert.equal(new Set(profiles.map(sha)).size,map.length);
for (const n of [6,7,8,9,21,32,65535,-1]) {
  assert.equal(api.voice(n),0);
  assert.equal(api.profile(n),0,'invalid ID returned a profile pointer');
  totals.rejects++;
  replay(defaults[map.length-1],lines[0],seed);
}
for (const n of [0,10000,65535,-1]) {
  replay(defaults[map.length-1],lines[0],n);
  totals.ignoredSeeds++;
}
for (const arg of [-1,0,121,65535,' 、。！？','漢字','ーあ','あX','っ']) {
  write(api,typeof arg==='string'?arg:lines[0]);
  assert.equal(api.prepare(typeof arg==='string'?arg.length:arg),0,'invalid argument accepted '+arg);
  assert.equal(api.feed(),0,'stale samples after invalid argument');
  totals.rejects++;
  replay(defaults[map.length-1],lines[0],seed);
}
function edit(i,fields={}) {
  assert.equal(api.voice(0),1);
  const ptr=api.draft();
  dataAt(api,ptr).set(profiles[i]);
  const d = new Float32Array(api.memory.buffer,ptr,byteCount/4);
  for (const [j,v] of Object.entries(fields)) d[Number(j)]=v;
  return render(api,lines[0]);
}
for (let i=0;i<map.length;i++) {
  const f = new Float32Array(profiles[i].buffer);
  assert.equal(api.voice(i),1);
  assert.equal(sha(dataAt(api,api.draft())),sha(profiles[i]),'draft did not copy selected voice');
  assert.equal(f[671],1);
  assert.equal(f[672],0);
  assert.equal(f[673],Math.fround(i===0 ? 0 : .36));
  assert.equal(edit(i), defaults[i], 'unaltered profile changed output');
  const seen=new Set([defaults[i]]);
  for (const params of [{640:f[640]*1.06}, {641:f[641]*.55}, {642:f[642]*1.15}, {643:f[643]*.85},
      {671:.88}, {671:1.12}, {672:-1}, {672:1},
      {640:245,641:.65,642:1.1,671:1.04,672:.5}]) {
    const digest=edit(i,params);
    assert(!seen.has(digest), 'inactive or duplicate control '+JSON.stringify(params));
    seen.add(digest);
    totals.changes++;
  }
  assert.equal(edit(i,{671:1.04,672:.5}),edit(i,{671:1.04,672:.5}),'draft not repeatable');
  if (f[673]>0) {
    assert.notEqual(edit(i,{673:0}),defaults[i], 'curve weight had no effect');
    totals.changes++;
  }
  assert.equal(api.voice(i),1);
  replay(defaults[i],lines[0],seed);
}
for (let i=0;i<map.length;i++) assert.equal(sha(dataAt(api,api.profile(i))),sha(profiles[i]),'preset mutated');
assert.equal(totals.clipped,0); if(old)assert.equal(totals.exactPCM,map.length*lines.length*seeds.length);
console.log(JSON.stringify({...totals,common:lines[0],referenceIds:map,seeds,phrases:lines,presetHashes:defaults,pass:true},null,2));
