'use strict';
// Verify the browser ZIP against the repository, then run the standalone build.
// Node 18+ and C++17. No network, npm modules, Python or external unzip command.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {inflateRawSync} = require('node:zlib');
const {execFileSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file));
const sources = [
  'LICENSE', 'cpp/KotoneNano.h', 'cpp/KotoneNano.cpp', 'cpp/KotoneLong.h',
  'cpp/KotoneShared.inc', 'example/say.cpp'
];

function unpack(zip) {
  const files = new Map();
  const u16 = i => zip.readUInt16LE(i), u32 = i => zip.readUInt32LE(i);
  const end = zip.length - 22;
  assert.equal(u32(end), 0x06054b50);
  let dir = u32(end + 16);
  assert.equal(dir + u32(end + 12), end);
  const count = u16(end + 10);
  assert.equal(count, u16(end + 8));
  for (let i = 0; i < count; i++) {
    assert.equal(u32(dir), 0x02014b50);
    const file = zip.toString('ascii', dir + 46, dir + 46 + u16(dir + 28));
    const local = u32(dir + 42);
    assert.equal(u32(local), 0x04034b50);
    assert.equal(zip.toString('ascii', local + 30, local + 30 + u16(local + 26)), file);
    const off = local + 30 + u16(local + 26) + u16(local + 28);
    const payload = zip.subarray(off, off + u32(dir + 20));
    const method = u16(dir + 10);
    assert.equal(method, u16(local + 8));
    assert([0, 8].includes(method));
    const bytes = method ? inflateRawSync(payload) : payload;
    assert.equal(bytes.length, u32(dir + 24));
    let crc = -1;
    for (const b of bytes) {
      crc ^= b;
      for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (-(crc & 1) & 0xedb88320);
    }
    assert.equal(~crc >>> 0, u32(dir + 16));
    assert.equal(~crc >>> 0, u32(local + 14));
    assert(!files.has(file));
    files.set(file, bytes);
    dir += 46 + u16(dir + 28) + u16(dir + 30) + u16(dir + 32);
  }
  assert.equal(dir, end);
  return files;
}

async function test() {
  const page = read('index.html').toString('utf8');
  const script = page.match(/\/\/ BEGIN Kotone single-voice kit([\s\S]+?)\/\/ END Kotone single-voice kit/);
  assert(script, 'Missing embedded kit. Rebuild the Studio.');
  const api = new WebAssembly.Instance(new WebAssembly.Module(read('studio/kotone.wasm'))).exports;
  const window = {kotoneAPI: () => api};
  const ctx = vm.createContext({window, atob, Blob, TextEncoder});
  vm.runInContext(read('studio/recipe.js').toString('utf8'), ctx);
  vm.runInContext(script[1], ctx);
  const recipe = JSON.parse(read('checks/mix.json'));
  const header = window.KotoneRecipe.header(recipe);
  const generate = async h => {
    const blob = await window.kotoneKit(h);
    assert.equal(blob.type, 'application/zip');
    return Buffer.from(await blob.arrayBuffer());
  };
  const zip = await generate(header);
  assert.deepEqual(zip, await generate(header));
  await assert.rejects(generate(''));
  const files = unpack(zip);
  assert.deepEqual([...files.keys()].sort(), [...sources, 'README.md', 'cpp/KotoneVoice.h'].sort());
  for (const file of sources) assert.deepEqual(files.get(file), read(file));
  assert.equal(files.get('cpp/KotoneVoice.h').toString(), header);
  assert(!header.includes(recipe.name));
  assert.match(files.get('README.md').toString(), /C\+\+17/);

  const work = fs.mkdtempSync(path.join(root, '.kotone-test-'));
  try {
    for (const [file, bytes] of files) {
      fs.mkdirSync(path.dirname(path.join(work, file)), {recursive:true});
      fs.writeFileSync(path.join(work, file), bytes);
    }
    const win = process.platform === 'win32';
    const say = path.join(work, win ? 'say.exe' : 'say');
    execFileSync(process.env.CXX || 'c++', [
      '-std=c++17', '-O2', '-ffp-contract=off', ...(win ? ['-static'] : []),
      'example/say.cpp', 'cpp/KotoneNano.cpp', '-o', say
    ], {cwd:work});
    execFileSync(say, [], {cwd:work});
    const audio = fs.readFileSync(path.join(work, 'sample.wav'));
    const expected = read('checks/mix.wav');
    assert.equal(audio.length, expected.length);
    assert.equal(audio.readUInt32LE(24), 16000);
    // The Studio applies one loudness adjustment to the entire utterance.
    // Compare waveform shape independently of that gain.
    let aa = 0, ab = 0, bb = 0;
    for (let i = 44; i < audio.length; i += 2) {
      const a = audio.readInt16LE(i), b = expected.readInt16LE(i);
      aa += a * a;
      ab += a * b;
      bb += b * b;
    }
    assert(ab / Math.sqrt(aa * bb) > 0.999, 'Exported voice differs from Studio');
    console.log('PASS: offline ZIP, 8 files, single-voice C++ build,', (audio.length-44)/2, 'samples');
  } finally {
    if (path.dirname(work) === root && path.basename(work).startsWith('.kotone-test-')) {
      fs.rmSync(work, {recursive:true, force:true});
    }
  }
}
test().catch(err => { console.error(err); process.exitCode = 1; });
