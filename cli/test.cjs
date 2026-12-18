'use strict';

// End-to-end offline tests. Only an isolated temporary folder inside cli is used.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const script = path.join(__dirname, 'kotone.cjs');
const tmp = fs.mkdtempSync(path.join(__dirname, '検証 用-'));
const read = file => fs.readFileSync(path.join(tmp, file));
const fixture = file => fs.readFileSync(path.join(root, file));
let count = 0;
function run(args, ok = true, input) {
  const r = spawnSync(process.execPath, [script, ...args], {
    cwd:tmp, encoding:'utf8', windowsHide:true, timeout:30000, input
  });
  if (r.error) throw r.error;
  assert.equal(r.status, ok ? 0 : 1, r.stderr || r.stdout || JSON.stringify(args));
  if (!ok) {
    assert.match(r.stderr, /^ことね　/);
    assert(!fs.existsSync(path.join(tmp, 'bad.wav')));
  }
  count++;
  return r.stdout;
}

try {
  const line = 'おかえり。きょうも、おつかれさま！';
  const json = path.join(root,'checks','mix.json');
  const rows = JSON.parse(fixture('checks/recipe.json')).time;
  assert.equal(rows.length,6);
  const common = fixture('samples/Kotone-Nano-Common.wav');
  assert.match(run(['--help']), /ことね[\s\S]+English[\s\S]+--voice[\s\S]+--out/);
  for (const [id, t, secs] of rows) {
    const file = '音声 ' + id + '.wav';
    run(['--voice',String(id + 1),'--text',line,'--out',file]);
    const bytes = read(file);
    const start = 44 + 2 * Math.round(t * 16000);
    const size = 2 * Math.round(secs * 16000);
    assert.equal(bytes.length, 44 + size);
    assert.equal(bytes.toString('ascii', 0, 4),'RIFF');
    assert.equal(bytes.readUInt32LE(4), size + 36);
    assert.equal(bytes.readUInt16LE(22), 1);
    assert.equal(bytes.readUInt32LE(24), 16000);
    assert.equal(bytes.readUInt16LE(34), 16);
    assert.equal(bytes.readUInt32LE(40), size);
    assert(bytes.subarray(44).equals(common.subarray(start,start + size)), 'Studio PCM mismatch ' + id);
  }
  const mix = run(['--json',json,'--text',line,'--out','mix.wav']);
  assert(read('mix.wav').equals(fixture('checks/mix.wav')), 'Studio custom WAV mismatch');
  const code = /K6-[A-Z0-9-]+/.exec(mix)[0];
  run(['--code',code,'--file','-','--out','mix2.wav'],true,line+'\r\n');
  assert(read('mix.wav').equals(read('mix2.wav')));
  run(['--code',code,'--seed','9999','--text',line,'--out','mix3.wav']);
  assert(!read('mix.wav').equals(read('mix3.wav')));
  run(['--text',line,'--out','mix.wav'],false);
  assert(read('mix.wav').equals(fixture('checks/mix.wav')), 'file was overwritten');
  const long = (line + '\n').repeat(12).trim();
  fs.writeFileSync(path.join(tmp,'本文 1.txt'),'\ufeff'+long+'\n');
  run(['--file','本文 1.txt','--out','long.wav']);
  run(['--text',long,'--out','long2.wav']);
  assert(read('long.wav').equals(read('long2.wav')));
  assert(read('long.wav').length > 9 * read('音声 0.wav').length);
  for (const option of [
    ['--voice','0'],['--voice','7'],['--voice','1.5'],['--seed','0'],['--seed','10000'],
    ['--code',code+'X'],['--json',json,'--voice','3'],['--seed','1','--seed','2'],
    ['--unknown','x'],['--file','-'],['--json','missing.json'],['--json','mix.wav']
  ]) run(['--text',line,'--out','bad.wav',...option],false);
  for (const text of ['あ'.repeat(2001), '🤖','    ','25:61'])
    run(['--text',text,'--out','bad.wav'],false);
  run(['--file','-','--out','bad.wav'],false,Buffer.from([0xff,0xff]));
  run(['--text',line,'--out','oops.json'],false);
  assert(!fs.existsSync(path.join(tmp,'oops.json')));
  run(['--text',line],false);
  console.log('合格　' + count + ' 回の起動テスト。標準6人のPCMと自作の声のWAVが見本に一致しました。');
} finally {
  // Do not follow or delete arbitrary user paths.
  for (const file of fs.readdirSync(tmp)) fs.unlinkSync(path.join(tmp,file));
  fs.rmdirSync(tmp);
}
