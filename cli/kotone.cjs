#!/usr/bin/env node
'use strict';

// The same local frontend, voice profiles and WASM as the offline studio.
// No subprocesses or network access. User input is passed strictly as data.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { endianness } = require('node:os');
const { TextDecoder } = require('node:util');
const { atob } = require('node:buffer');
const { performance } = require('node:perf_hooks');

const HELP = `ことね ｜ 6人の声で文章を読み、WAVに保存します

  node cli/kotone.cjs --text "おはちは！" --out hello.wav
  node cli/kotone.cjs --voice 3 --seed 1234 --file "お話.txt" --out sayo.wav
  node cli/kotone.cjs --json checks/mix.json --text "おかえり。" --out mix.wav

本文は --text か --file のどちらか1つ。UTF-8の標準入力は --file - で読みます。
声は --voice 1〜6、--code K6の声コード、--json 声ファイルのうち1つ。
  1 りん（既定）  2 こはる  3 さよ  4 いぶき  5 しぐれ  6 くるり
--seed 1〜9999 でシードを指定。省略時は声設定の値、標準の6人は4609です。
--out には新しい .wav ファイル名を指定。既存のファイルは保護します。

English · Kotone reads Japanese text in six voices and saves a WAV file.

  node cli/kotone.cjs --voice 2 --text "おかえり。" --out welcome.wav
  node cli/kotone.cjs --file story.txt --seed 1234 --out story.wav

Use either --text or --file. Use --file - to read UTF-8 from standard input.
Choose one of --voice 1–6, --code K6-… or --json followed by a voice file.
  1 Rin (default)  2 Koharu  3 Sayo  4 Ibuki  5 Shigure  6 Kururi
Optional --seed 1–9999 overrides the preset seed (4609 for built-in voices).
Use --out with a new .wav filename. Existing files are never overwritten.`;

function options(args) {
  const opt = Object.create(null);
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i], value = args[i + 1];
    if (!/^--(text|file|voice|code|json|seed|out)$/.test(flag))
      throw Error('不明なオプションです。--help で使い方を確認してください。');
    const key = flag.slice(2);
    if (key in opt) throw Error(flag + ' が重複しています。');
    if (!value || value.startsWith('--')) throw Error(flag + ' の値が必要です。');
    opt[key] = value;
  }
  if (('text' in opt) === ('file' in opt)) throw Error('--text か --file のどちらか1つを指定してください。');
  if (['voice','code','json'].filter(k => k in opt).length > 1)
    throw Error('--voice、--code、--json は同時に指定できません。');
  if (opt.voice && !/^[1-6]$/.test(opt.voice)) throw Error('--voice は1〜6で指定してください。');
  if (opt.seed && (!/^\d{1,4}$/.test(opt.seed) || +opt.seed < 1)) throw Error('--seed は1〜9999で指定してください。');
  if (!opt.out || !/^.+\.wav$/i.test(path.basename(opt.out)) ||
      (process.platform === 'win32' && (opt.out.replace(/^[A-Za-z]:/, '').includes(':') ||
       /^(?:con|prn|aux|nul|com\d|lpt\d)\./i.test(path.basename(opt.out)))))
    throw Error('--out に新しい .wav ファイル名を指定してください。');
  if (fs.existsSync(opt.out)) throw Error('保存先がすでに存在します。ほかのファイル名を指定してください。');
  return opt;
}

function engine() {
  const source = name => fs.readFileSync(path.join(__dirname, '..', 'studio', name));
  const context = vm.createContext({window: {}, atob, performance, setTimeout});
  const js = source('engine.js').toString('utf8').replace('%wasm%', source('kotone.wasm').toString('base64'));
  vm.runInContext(source('lexicon.js').toString('utf8'), context, {filename:'lexicon.js'});
  vm.runInContext(js, context, {filename:'engine.js'});
  vm.runInContext(source('recipe.js').toString('utf8'), context, {filename:'recipe.js'});
  return context.window;
}

async function readText(file, stdin = false) {
  const limit = 65536;
  if (!stdin && !fs.statSync(file).isFile()) throw Error('入力には通常のファイルを指定してください。');
  const chunks = [];
  let size = 0;
  for await (const chunk of (stdin ? process.stdin : fs.createReadStream(file))) {
    size += chunk.length;
    if (size > limit) throw Error('入力ファイルは64 KiB以内にしてください。');
    chunks.push(chunk);
  }
  try { return new TextDecoder('utf-8', {fatal:true}).decode(Buffer.concat(chunks)); }
  catch { throw Error('入力ファイルをUTF-8で保存してください。'); }
}

function wav(samples) {
  const n = samples.byteLength, bytes = Buffer.alloc(44 + n);
  bytes.write('RIFF', 0); bytes.writeUInt32LE(n + 36, 4);
  bytes.write('WAVEfmt ', 8); bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20); bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(16000, 24); bytes.writeUInt32LE(32000, 28);
  bytes.writeUInt16LE(2, 32); bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36); bytes.writeUInt32LE(n, 40);
  Buffer.from(samples.buffer, samples.byteOffset, n).copy(bytes, 44);
  if (endianness() === 'BE') bytes.subarray(44).swap16();
  return bytes;
}

async function main(args) {
  if (!args.length || (args.length === 1 && ['-h','--help'].includes(args[0]))) {
    console.log(HELP);
    return;
  }
  const opt = options(args);
  const e = engine(), profiles = e.KotoneRecipe;
  let profile;
  if (opt.code) profile = profiles.decode(opt.code);
  else if (opt.json) {
    const data = await readText(opt.json);
    let parsed;
    try { parsed = JSON.parse(data); } catch { throw Error('声ファイルのJSONを確認してください。'); }
    profile = profiles.clean(parsed);
  } else profile = profiles.original(Number(opt.voice || 1) - 1);
  if (opt.seed) profile.seed = Number(opt.seed);
  // Ignore the final newline inserted by a text editor or shell pipeline.
  const text = opt.text ?? (await readText(opt.file, opt.file === '-')).replace(/(?:\r\n|\r|\n)$/, '');
  const reading = e.toYomi(text);
  const samples = await e.synthesize(0, reading, profile.seed, profile);
  fs.writeFileSync(opt.out, wav(samples), {flag:'wx'});
  console.log('保存完了　' + opt.out + '　' + (samples.length / 16000).toFixed(3) + ' 秒');
  console.log('声コード　' + profiles.encode(profile) + '　シード ' + profile.seed);
}

main(process.argv.slice(2)).catch(err => {
  const messages = {EEXIST:'保存先がすでに存在します。ほかのファイル名を指定してください。',
    ENOENT:'入力ファイル、保存先フォルダー、キット内の studio フォルダーを確認してください。',
    ENOTDIR:'フォルダーの指定を確認してください。', EPERM:'ファイルへのアクセス権限を確認してください。',
    EACCES:'ファイルへのアクセス権限を確認してください。', ENOSPC:'保存先の空き容量を確認してください。'};
  console.error('ことね　' + (messages[err.code] || err.message));
  process.exitCode = 1;
});
