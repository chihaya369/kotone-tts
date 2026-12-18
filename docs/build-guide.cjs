'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f));
const json=f=>JSON.parse(read(f));
const labels=[
 ['はじめに','小さな道具に、六人の声を。','ことねは、かなから日本語の音声を作ります。まずは鈴の「りん」を選んで、どんな声か聴いてみましょう。'],
 ['つくも神','六つの道具、六つの声。','古道具屋の店じまいのあと、六つの道具が目を覚まします。「決め台詞」を聴いたら、「おかえり」で同じ一文を比べてみてください。'],
 ['試し読み','好きな言葉を読ませる','スタジオで声を選び、言葉を入れて「この声を聴く」を押します。思った読み方にならないときは、発音どおりのかなを試してください。'],
 ['声づくり','二人を混ぜたら、どんな声？','りんにこはるを45％混ぜ、高さや速さを調整した「しずかなこ」。三つの声で同じ一文を聴き比べられます。'],
 ['保存と共有','友達に声を贈る','音声を渡すならWAV、声の設定を渡すなら声コード。スタジオのコード欄に下のコードを貼って「適用」すると、「しずかなこ」の設定を再現できます。'],
 ['M5で試聴','二つのボタンで聴き比べ','M5StickS3の試聴版は、正面のAで再生・停止、側面のBで次の声へ。AとBの同時長押しで、ここでも聴ける共通文と決め台詞を切り替えます。'],
 ['組み込み','自作の声を組み込む','「モデル一式を保存（ZIP）」で、自分で作った声と共通モデル、合成エンジンをまとめて持ち出せます。展開したら README.md を開いてください。'],
 ['容量の内訳','声が増えても、軽く。','6人で共通の重みを使い、一人分のデータは約2.7 KB。合成エンジンと6人分で約57.9 KBです。画面やドライバーは別に必要です。'],
 ['合成の仕組み','「今日は晴れです。」が声になるまで','りんが読む「きょうわはれです。」は、無音を含めて1.464秒。8ミリ秒分の波形を183回つなげると、この一言が生まれます。'],
 ['学習の記録','見本の声から、六人へ。','Irodori-TTSで見本の音声を作り、33人・313発話を使って小さな音響モデルを学習しました。マイコン上ではことね自身が声を作ります。']
];
function wav(buf){
 assert.equal(buf.toString('ascii',0,4),'RIFF');
 assert.equal(buf.toString('ascii',8,16),'WAVEfmt ');
 assert.equal(buf.readUInt16LE(20),1);
 assert.equal(buf.readUInt16LE(22),1);
 assert.equal(buf.readUInt32LE(24),16000);
 assert.equal(buf.readUInt16LE(34),16);
 assert.equal(buf.toString('ascii',36,40),'data');
 assert.equal(buf.readUInt32LE(40)+44,buf.length);
 return buf;
}
// Render the example with the same offline WASM and seed used in ENGINE.md.
function weatherSample(){
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'kotone-guide-'));
 const file=path.join(tmp,'hare.wav');
 try {
  require('node:child_process').execFileSync(process.execPath,[
   path.join(root,'cli/kotone.cjs'),'--voice','1','--seed','4609',
   '--text','今日は晴れです。','--out',file
  ]);
  const buf=fs.readFileSync(file);
  assert.equal(buf.length,44+23424*2);
  return buf;
 } finally {
  if(fs.existsSync(file))fs.unlinkSync(file);
  fs.rmdirSync(tmp);
 }
}
function data() {
 const {common,result}=json('m5stickS3/expected.json'), lines=json('checks/lines.json');
 assert.equal(lines.length,6);assert.equal(result.length,6);
 const items=lines.map((row,i)=>{
  assert.equal(row.name,result[i].name);
  return {name:row.name,line:row.line,object:result[i].object};
 });
 const tracks={};
 for(const [name,fn,space] of [['main','Tsukumo',3200],['common','Common',4000]]){
  const buf=wav(read('samples/Kotone-Nano-'+fn+'.wav'));
  let offset=0;
  const parts=result.map((row,i)=>{
   if(name==='main')assert.equal(offset,Math.round(lines[i].sec*16000));
   const {samples,nonzero}=row[name];
   const start=offset;
   offset+=samples;
   let nz=0;
   for(let k=start;k<offset;k++)if(buf.readInt16LE(44+k*2))nz++;
   assert.equal(nonzero,nz);
   if(i<result.length-1){
    assert(buf.subarray(44+offset*2,44+(offset+space)*2).every(v=>v===0));
    offset+=space;
   }
   return {start,samples};
  });
  assert.equal(44+offset*2,buf.length);
  tracks[name]={src:buf.toString('base64'),parts};
 }
 tracks.mix={src:wav(read('checks/mix.wav')).toString('base64')};
 tracks.hare={src:wav(weatherSample()).toString('base64')};
 return {items,tracks,labels,common};
}
function paths(folder='docs/images'){
 const dir=path.resolve(root,folder);
 const files=fs.readdirSync(dir).filter(n=>/^(?:0[1-9]|10)-.+\.png$/i.test(n)).sort();
 assert.equal(files.length,10);
 return files.map((n,i)=>{assert.equal(+n.slice(0,2),i+1);return fs.readFileSync(path.join(dir,n))});
}
function build(images=paths()){
 const context=data();
 const english=json('docs/guide-en.json');
 english.images=paths('docs/images/en').map(b=>'data:image/png;base64,'+b.toString('base64'));
 assert.equal(english.labels.length,context.labels.length);
 assert.equal(english.lines.length,context.items.length);
 const logo=read('studio/brand/Kotone.svg').toString('utf8').trim();
 const favicon=read('studio/brand/Suzu-Small.svg').toString('base64');
 context.images=images.map(b=>'data:image/png;base64,'+b.toString('base64'));
 return `<!DOCTYPE html>
<html lang="ja"><head>
<meta charset="utf-8">
<!--
${read('LICENSE').toString('utf8').trim()}
-->
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; media-src blob:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,${favicon}">
<title>Kotone-TTS｜声でめくる図解帖</title>
<style>
:root{--red:#c52a20;--ink:#181613;--gold:#ae853c;--hair:#ae853c65;--serif:"Noto Serif JP","Yu Mincho","Hiragino Mincho ProN",serif}
*{box-sizing:border-box}html{color:var(--ink);background:white;border-top:4px solid var(--red);font-family:"Noto Sans JP","Yu Gothic Medium",YuGothic,"Hiragino Sans",sans-serif}
body,h1,h2,p,figure{margin:0}body{padding:0 clamp(16px,3vw,54px);margin:auto;max-width:1680px}
button,select{font:inherit;color:inherit;background:white;cursor:pointer;border:none;padding:0;margin:0;border-radius:0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:42px;line-height:1.35;font-weight:600;font-size:14px;white-space:nowrap}
button[disabled]{opacity:.35;cursor:default}button:focus-visible,select:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
button:hover:not([disabled]),.select:hover select{color:var(--red)}
svg{height:18px;width:18px;vertical-align:middle;flex-shrink:0}
header,footer,.brand,.pager,.row,.select,.head,.line{display:flex;align-items:center}
header,footer,.row,.head{justify-content:space-between}
header{min-height:88px;gap:12px}
.brand{gap:12px;flex-shrink:0}.brand svg{width:164px;height:auto}
h1{margin-left:6px;border-left:1px solid var(--hair);padding:4px 0 4px 17px;font:700 18px var(--serif);letter-spacing:.08em}
.pager{gap:16px}.select{position:relative}
.select select{font-size:15px;border-bottom:1px solid var(--gold);font-weight:600;appearance:none;-webkit-appearance:none;height:42px;padding:0 32px 0 6px;width:186px}
.select svg{pointer-events:none;position:absolute;right:6px;color:var(--gold)}
#ind{font:italic 16px Georgia,serif;color:var(--ink);font-variant-numeric:tabular-nums}
#ind b{color:var(--red);font-size:23px;font-weight:normal}
#prev,#next{width:50px;border:1px solid var(--hair)}#next{border:1px solid var(--red);background:var(--red);color:white}
#prev:hover:not([disabled]),#next:hover:not([disabled]){border-color:var(--ink);color:white;background:var(--ink)}
main{display:grid;grid-template-columns:minmax(0,1fr) clamp(315px,25.5vw,402px);gap:clamp(22px,2.4vw,40px);align-items:start}
#sheet{display:block;border:1px solid var(--hair);width:100%;aspect-ratio:8/5;overflow:hidden;touch-action:auto}
#sheet.expanded{overflow:auto;cursor:grab}
#sheet.expanded+figcaption .note{display:inline;color:var(--red);letter-spacing:0}
#sheet.dragging{cursor:grabbing;user-select:none}
#sheet:focus-visible{outline:2px solid var(--red);outline-offset:2px}
#plate{display:block;width:100%;height:auto;max-width:none;user-select:none}
figcaption{margin:8px 0 0;gap:6px}
.note{font-size:12px;font-weight:500;color:#645c53}
.scale{display:flex;align-items:center;gap:4px}
.scale button{min-width:40px;min-height:38px;border:1px solid var(--hair);border-radius:6px;font-size:19px}
.scale button:hover:not(:disabled){background:#fff7f3;border-color:var(--red)}
.scale #fit{font-size:13px;padding-inline:10px;margin-left:4px}
#percent{font:600 13px/1.4 system-ui;text-align:center;min-width:49px;font-variant-numeric:tabular-nums}
#returnBar{display:flex;gap:20px;align-items:center;border-bottom:1px solid var(--hair);font-size:13px;font-weight:600;min-height:42px}
#returnBar a{color:var(--ink);text-decoration:none;padding-block:10px}
#returnBar a:first-child{color:var(--red)}
#returnBar a:last-child{margin-left:auto}
#returnBar a:hover{text-decoration:underline}
html.embedded{border-top:0}
.embedded #returnBar,.embedded #language{display:none}
.embedded body{display:flow-root;max-width:1260px}
@media(max-width:500px){.note{display:none}figcaption.row{justify-content:center;margin-block:6px;flex-wrap:wrap}
#sheet.expanded+figcaption .note{font-size:11px}#returnBar{gap:10px;font-size:12px}}
aside{border-top:2px solid var(--ink);padding-top:11px}
h2{font:700 22px var(--serif);letter-spacing:.06em}.head{margin-bottom:9px}#all{font-size:13px;color:var(--red);min-height:34px}#all:hover{color:var(--ink)}
#modes{display:flex;align-items:center;border:1px solid var(--ink);margin-bottom:12px}
#modes button{flex:1;font-size:14px;min-height:38px;font-weight:500}#modes [aria-pressed=true]{color:white;background:var(--ink)}
#voices{display:grid;grid-template-columns:1fr 1fr;gap:6px 10px}
.solo{border-bottom:1px solid var(--hair);display:flex;justify-content:space-between;padding:6px;min-width:0;gap:5px;min-height:67px}
.solo img{width:clamp(38px,3.65vw,56px);height:auto;image-rendering:pixelated}.solo span{text-align:left;flex:1;line-height:1.5;font-size:15px}
.solo small{display:block;font-size:11px;font-weight:500;opacity:.82}.solo svg{height:15px;width:15px;color:var(--red)}
.solo.on,.solo.on:hover{background:var(--red);color:white;border-color:var(--red)}.solo.on svg{color:white}
#quote{font:700 18px/1.72 var(--serif);min-height:3.44em;overflow-wrap:anywhere;margin-top:6px;line-break:strict}
#speaker{color:var(--red);font-size:13px;font-weight:700}
#elapsed{font:14px Georgia,serif;font-variant-numeric:tabular-nums}
.meter{height:3px;margin-top:12px;background:var(--hair);overflow:hidden}
#progress{width:100%;height:100%;transform:scaleX(0);transform-origin:left;background:var(--red)}
#now{margin-top:20px;display:flex;flex-direction:column}#stop{align-self:flex-end;font-size:13px;min-height:38px}
#bonus{margin-top:14px;gap:10px;display:flex;flex-direction:column}#bonus:empty{display:none}
#bonus button{border:1px solid var(--red);color:var(--red);min-height:44px;font-size:14px}
#bonus button:hover,#bonus .on{color:white;background:var(--red)}#bonus svg{height:15px}
#story{max-width:54em;font-size:15px;line-height:1.9;text-wrap:pretty}
#story h2{margin:8px 0 4px;font-size:21px}#story p{line-break:strict}
code{font:600 16px/1.8 Consolas,monospace;display:inline-block;user-select:all;letter-spacing:.035em;color:var(--red)}
footer{border-top:1px solid var(--hair);margin:22px 0;padding-top:10px;font-size:12px;gap:6px;line-height:1.6}
#later{color:var(--red);font-weight:600}#later:hover{color:var(--ink)}
@media(max-width:1050px){h1{font-size:16px}.pager{gap:10px}header{min-height:80px}main{grid-template-columns:minmax(0,1fr) 290px;gap:20px}#voices{gap:4px 8px}.solo{padding:5px;gap:5px;min-height:61px}.solo span{font-size:14px}.solo img{width:37px}}
@media(max-width:900px){
body{max-width:805px}main{display:flex;flex-direction:column;gap:0}#article{display:contents}figure,aside,#story{width:100%}figure{order:0}aside{order:1}#story{order:2}
#voices{grid-template-columns:repeat(3,1fr)}.solo{padding:5px 8px}.solo img{width:44px}
#now{margin-top:14px}#quote{min-height:1.72em;font-size:17px}
h1{display:none}.brand svg{width:148px}
#story{border-top:1px solid var(--hair);margin-top:5px;padding-top:4px}#story p{font-size:14px}
figcaption{margin:2px 0 6px}}
@media(max-width:660px){
header{display:block;padding:13px 0;min-height:auto}
.brand{gap:8px}.brand svg{width:clamp(108px,35vw,140px)}
h1{display:block;font-size:16px;margin-left:5px;padding-left:13px}.pager{margin-top:10px;gap:9px}
.select{flex:1;min-width:0}.select select{width:100%;font-size:15px;padding-right:21px}
.select svg{right:2px}#prev,#next{width:44px;min-height:40px}
#ind{font-size:14px}#ind b{font-size:19px}.head{margin:0 0 5px}h2,#story h2{font-size:18px}
aside{padding-top:7px}#modes{margin-bottom:5px}#modes button{min-height:40px}
#voices{gap:3px 9px}.solo{flex-direction:column;position:relative;gap:1px;min-height:73px;padding:3px}.solo img{width:43px}
.solo small{display:none}.solo span{font-size:14px}.solo svg{position:absolute;right:3px;top:7px;width:11px}
#bonus{margin-top:10px}#now{margin-top:13px}#quote{font-size:16px}.meter{margin-top:10px}footer{margin:16px 0;align-items:start;flex-direction:column-reverse}#later{width:100%;border:1px solid var(--hair)}}
@media(max-width:370px){body{padding:0 10px}.pager{gap:6px}#ind{display:none}.solo img{width:37px}}
#language{min-height:34px;border:1px solid var(--hair);border-radius:20px;padding:4px 13px;font-size:13px;color:var(--red)}
#language:hover{border-color:var(--red);background:#fff7f3}
#translation{font-size:15px;line-height:1.45;margin-top:4px;color:#574e43}
html[lang=en] h1,html[lang=en] h2{letter-spacing:0}
html[lang=en] #story p{line-height:1.6}
html[lang=en] #quote{min-height:0;font-size:16px}
html[lang=en] .solo span{font-size:14px}
html[lang=en] .select select{width:200px}
html[lang=en] #modes button{font-size:13px}
html[lang=en] .solo small{letter-spacing:0}
@media(max-width:1060px){.brand{gap:8px}.brand svg{width:126px}.pager{gap:9px}}
@media(max-width:760px){.brand svg{width:104px}.pager{gap:6px}#language{padding-inline:9px}#prev,#next{width:40px}}
@media(max-width:660px){.brand{justify-content:space-between}.brand h1{margin:0 auto 0 2px;padding-left:10px;letter-spacing:0;font-size:14px}.brand svg{width:clamp(94px,29vw,135px)}html[lang=en] .select select{width:100%}#story h2{line-height:1.35}}
@media(max-width:370px){.brand h1{font-size:12px;padding-left:5px}.brand{gap:5px}#language{font-size:12px;padding:3px 8px}}
</style>
</head>
<body>
<div id="returnBar"><a id="returnStudio" href="../index.html">← 音声スタジオ</a><a id="returnLab" href="../index.html#lab">研究・電子工作</a><a href="https://github.com/chihaya369/kotone-tts" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>
<header><div class="brand">${logo}<h1>声でめくる図解帖</h1><button id="language" lang="en">English</button></div>
<nav class="pager" aria-label="ページを選ぶ"><label class="select"><select id="toc" aria-label="目次"></select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 9 7 7 7-7" fill="none" stroke="currentColor" stroke-width="2"/></svg></label><span id="ind"></span><button id="prev" aria-label="前のページ"></button><button id="next" aria-label="次のページ"></button></nav>
</header>
<main>
<div id="article">
<figure><div id="sheet" role="region" aria-label="図解" tabindex="0"><img id="plate" alt="" width="1600" height="1000" draggable="false"></div>
<figcaption class="row"><span class="note">Kotone　音声付き図解</span>
<div class="scale"><button id="smaller" aria-label="縮小" aria-controls="sheet">−</button><output id="percent">100%</output><button id="bigger" aria-label="拡大" aria-controls="sheet">＋</button><button id="fit" aria-controls="sheet">全体表示</button></div>
</figcaption></figure>
<section id="story" aria-live="polite"><h2></h2><p></p><code></code></section>
</div>
<aside aria-label="音声の試聴">
<div class="head"><h2>六人の声を聴く</h2><button id="all"></button></div>
<div id="modes" role="group" aria-label="台詞を選ぶ"><button id="main" aria-pressed="true">決め台詞</button><button id="common" aria-pressed="false">おかえり</button></div>
<div id="voices"></div>
<div id="bonus"></div>
<div id="now"><div class="row"><span id="speaker" role="status"></span><span id="elapsed"></span></div>
<p id="quote" lang="ja"></p><p id="translation" lang="en" hidden></p><div class="meter"><div id="progress"></div></div>
<button id="stop" disabled>停止</button></div>
</aside></main>
<footer><a id="studioLink" hidden href="../" style="color:var(--red);font-weight:650">スタジオで声を作る ↗</a><span id="credits">Kotone-TTS　制作・ちはや<br>試聴用の音声は、ことねで合成しました。</span><button id="later"></button></footer>
<script>
'use strict';
const {items,tracks,labels,images,common}=${JSON.stringify(context).replaceAll("<","\\u003c")};
const english=${JSON.stringify(english).replaceAll("<","\\u003c")};
let en=false,shown='main';
const $=id=>document.getElementById(id);
const two=n=>('0'+n).slice(-2);
const svg=(d,stroke=false)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'" '+(stroke?'fill="none" stroke="currentColor" stroke-width="2"':'fill="currentColor"')+'/></svg>';
const right=svg('M3 12h18m-8-8 8 8-8 8',true),play=svg('M5 3L21 12 5 21z'),square=svg('M5 5h14v14H5z');
$('prev').innerHTML=svg('M21 12H3m8-8-8 8 8 8',true);
$('next').innerHTML=right;
$('all').innerHTML=play+(en?'Play all':'全員を順に');
$('stop').innerHTML=square+'停止';
const urls={};
function source(type,index){
 const key=type+index;
 if(urls[key])return urls[key];
 const tr=tracks[type];
 if(!tr.raw)tr.raw=Uint8Array.from(atob(tr.src),c=>c.charCodeAt(0));
 let pieces=[tr.raw];
 if(index>=0){
  const {start,samples}=tr.parts[index], header=tr.raw.slice(0,44),v=new DataView(header.buffer);
  v.setUint32(4,36+samples*2,true);v.setUint32(40,samples*2,true);
  pieces=[header,tr.raw.subarray(44+start*2,44+(start+samples)*2)];
 }
 return urls[key]=URL.createObjectURL(new Blob(pieces,{type:'audio/wav'}));
}
let current=0,mode='main',active=null,selected=0,raf=0;
const player=new Audio();
function display(type,i){
 shown=type;
 $('speaker').textContent=en?(type==='mix'?'Shizukanako':english.names[type==='hare'?0:i]):
    type==='mix'?'しずかなこ':type==='hare'?'りん':items[i].name;
 $('translation').hidden=!en;
 $('translation').textContent=type==='main'?english.lines[i]:type==='hare'?english.hare:english.common;
 $('quote').textContent=type==='main'?items[i].line:type==='hare'?'今日は晴れです。':common;
}
// Reuse the Studio character art without depending on external images.
${read('studio/portraits.js').toString('utf8').trim()}
const solos=items.map((s,i)=>{
 const b=document.createElement('button');b.className='solo';b.innerHTML='<img alt=""><span><small></small></span>'+play;
 const face=document.createElement('canvas');face.width=face.height=56;charm(face,i);
 b.querySelector('img').src=face.toDataURL();b.querySelector('span').prepend(s.name);b.querySelector('small').textContent=s.object;
 b.onclick=()=>playTrack(mode,i);$('voices').append(b);return b;
});
function clearActive(){
 cancelAnimationFrame(raf);active=null;
 for(const b of solos)b.classList.remove('on');
 $('all').innerHTML=play+(en?'Play all':'全員を順に');$('stop').disabled=true;
 for(const b of $('bonus').children){b.classList.remove('on');b.innerHTML=play+b.dataset.text}
}
function stop(){
 player.pause();clearActive();
 $('progress').style.transform='scaleX(0)';$('elapsed').textContent='';
}
function stamp(t){return Math.floor(t/60)+':'+two(Math.floor(t%60))}
function tick(){
 if(!active)return;
 if(isFinite(player.duration)){
  const t=player.currentTime;
  $('elapsed').textContent=stamp(t)+' / '+stamp(Math.round(player.duration));
  $('progress').style.transform='scaleX('+t/player.duration+')';
  const {type,index}=active;
  if(index===-1&&tracks[type].parts){
   const i=tracks[type].parts.reduce((n,p,k)=>p.start<=t*16000?k:n,0);
   if(selected!==i){solos[selected].classList.remove('on');selected=i;solos[i].classList.add('on');display(type,i)}
  }
 }
 raf=requestAnimationFrame(tick);
}
function playTrack(type,index){
 if(active&&active.type===type&&active.index===index){stop();return}
 stop();
 const target=active={type,index};
 const isSet=Boolean(tracks[type].parts);
 if(isSet){
  if(index===-1)$('all').innerHTML=square+(en?'Stop all':'全員を停止');
  selected=Math.max(0,index);
  solos[selected].classList.add('on');
 }else{
  const b=$('bonus').firstElementChild;b.classList.add('on');b.innerHTML=square+b.dataset.text;
 }
 display(type,selected);
 $('stop').disabled=false;
 player.src=source(type,index);
 player.play().then(()=>{if(active===target)tick()}).catch(()=>{if(active===target){stop();$('speaker').textContent=en?'Playback failed. Reopen the guide in your browser.':'再生できません。ブラウザで開き直してください。'}});
}
$('stop').onclick=stop;
player.onended=()=>{if(!player.ended)return;clearActive();$('progress').style.transform='scaleX(1)';$('elapsed').textContent=en?'Finished':'再生終了'};
$('all').onclick=()=>playTrack(mode,-1);
function choose(type){
 stop();mode=type;
 for(const name of ['main','common'])$(name).setAttribute('aria-pressed',String(type===name));
 display(mode,selected);
}
for(const name of ['main','common'])$(name).onclick=()=>choose(name);
const originalCredits=$('credits').innerHTML;
function language(lang){
 en=lang==='en';
 document.documentElement.lang=en?'en':'ja';
 document.title=en?'Kotone-TTS | Illustrated audio guide':'Kotone-TTS｜声でめくる図解帖';
 $('language').textContent=en?'日本語':'English';
 $('language').lang=en?'ja':'en';
 for(const [selector,ja,eng] of [
  ['h1','声でめくる図解帖','Audio guide'],
  ['.head h2','六人の声を聴く','Six voices'],['#main','決め台詞','Signature lines'],['#common','おかえり','Welcome'],
  ['#fit','全体表示','Fit'],['#returnStudio','← 音声スタジオ','← Studio'],['#returnLab','研究・電子工作','Research & Hardware']
 ])document.querySelector(selector).textContent=en?eng:ja;
 for(const [selector,ja,eng] of [
  ['nav','ページを選ぶ','Choose a page'],['#toc','目次','Contents'],['#prev','前のページ','Previous page'],
  ['#next','次のページ','Next page'],['#sheet','図解','Diagram'],['aside','音声の試聴','Japanese audio samples'],
  ['#modes','台詞を選ぶ','Choose a script'],
  ['#smaller','縮小','Zoom out'],['#bigger','拡大','Zoom in']
 ])document.querySelector(selector).setAttribute('aria-label',en?eng:ja);
 $('credits').innerHTML=en?'Kotone-TTS by Chihaya<br>All samples synthesized with Kotone.':originalCredits;
 $('returnBar').lastElementChild.hash=en?'english':'';
 $('stop').innerHTML=square+(en?'Stop':'停止');
 const playingAll=active&&active.index===-1&&tracks[active.type].parts;
 $('all').innerHTML=playingAll?square+(en?'Stop all':'全員を停止'):play+(en?'Play all':'全員を順に');
 if(['再生終了','Finished'].includes($('elapsed').textContent))$('elapsed').textContent=en?'Finished':'再生終了';
 solos.forEach((b,i)=>{
  const span=b.querySelector('span');
  span.firstChild.textContent=en?english.names[i]:items[i].name;
  span.querySelector('small').textContent=en?english.objects[i]:items[i].object;
 });
 $('toc').replaceChildren();
 (en?english.labels:labels).forEach(([s],i)=>$('toc').add(new Option(two(i+1)+'　'+s,i)));
 page(current,true);
 note();
 display(shown,selected);
}
$('language').onclick=()=>{
 const lang=en?'ja':'en';
 language(lang);
 try{localStorage.setItem('kotone.language',lang)}catch{}
 try{
  const url=new URL(location.href);
  if(url.protocol!=='blob:'){url.searchParams.set('lang',lang);history.replaceState(history.state,'',url)}
 }catch{}
};
function page(i,keepPlayback=false){
 if(i<0||i>=labels.length)return;
 current=i;
 const studio=(location.protocol==='file:'?'../index.html':'../')+(en?'?lang=en':'?lang=ja');
 $('returnStudio').href=studio;
 $('returnLab').href=studio+'#lab';
 const example=i===3||i===4;
 $('studioLink').href=studio+(example?'#voice=K6-00DK1-SRGVS-TA6K':'');
 $('studioLink').textContent=example?(en?'Try Shizukanako in Studio →':'スタジオで「しずかなこ」を試す →'):(en?'Open Studio →':'スタジオで声を作る →');
 const pages=en?english.labels:labels;
 const [tag,title,desc]=pages[i];
 $('plate').src=(en?english.images:images)[i];$('plate').alt=title+'　'+desc;
 $('ind').innerHTML='<b>'+two(i+1)+'</b> / '+labels.length;
 $('toc').value=i;
 $('prev').disabled=i===0;$('next').disabled=i===labels.length-1;
 $('later').innerHTML=(i===pages.length-1?(en?'Back to start':'最初へ戻る'):(en?'Next · ':'次へ　')+pages[i+1][0])+right;
 $('story').querySelector('h2').textContent=title;
 $('story').querySelector('p').textContent=desc;
 $('story').querySelector('code').textContent=i===4?'K6-00DK1-SRGVS-TA6K':'';
 $('bonus').replaceChildren();
 if(i===3||i===4||i===8){
  const b=document.createElement('button');b.dataset.text=en?(i===8?'Play “It’s sunny today”':'Play Shizukanako'):(i===8?'「今日は晴れです。」を聴く':'「しずかなこ」を聴く');
  const on=keepPlayback&&active&&active.type===(i===8?'hare':'mix');
  b.classList.toggle('on',Boolean(on));b.innerHTML=(on?square:play)+b.dataset.text;
  b.onclick=()=>playTrack(i===8?'hare':'mix',-1);$('bonus').append(b);
 }
 if(keepPlayback)return;
 selected=0;choose([2,3,4].includes(i)?'common':'main');
 resize(0);
 window.scrollTo(0,0);

}
$('next').onclick=()=>page(current+1);$('prev').onclick=()=>page(current-1);
$('later').onclick=()=>{
 page((current+1)%labels.length);
 if(embedded)parent.postMessage({type:'kotone-guide-top'},'*');
};
$('toc').onchange=()=>page(+$('toc').value);
const embedded=window.parent!==window;
const sheet=$('sheet'),steps=[100,125,150,200,250,300,400,500];
let step=0,drag=null;
function note(){
 const touch=matchMedia('(pointer:coarse)').matches;
 document.querySelector('.note').textContent=step?(en?(touch?'Swipe to pan':'Drag to pan'):(touch?'なぞって移動':'ドラッグで移動')):(en?'Kotone · Illustrated guide':'Kotone　音声付き図解');
}
function resize(index){
 const old=steps[step],w=sheet.clientWidth,h=sheet.clientHeight;
 const x=sheet.scrollLeft+w/2,y=sheet.scrollTop+h/2;
 step=Math.min(steps.length-1,Math.max(0,index));
 const zoom=steps[step];note();
 sheet.classList.toggle('expanded',step>0);
 $('plate').style.width=zoom+'%';
 $('percent').textContent=zoom+'%';
 $('bigger').disabled=step===steps.length-1;
 $('smaller').disabled=$('fit').disabled=step===0;
 sheet.scrollLeft=step?x*zoom/old-sheet.clientWidth/2:0;
 sheet.scrollTop=step?y*zoom/old-sheet.clientHeight/2:0;
}
$('fit').onclick=()=>resize(0);
$('bigger').onclick=()=>resize(step+1);
$('smaller').onclick=()=>resize(step-1);
// Touch uses the built-in scrolling area. Mouse users can drag the enlarged diagram.
sheet.onpointerdown=e=>{
 if(!step||e.pointerType!=='mouse'||e.button!==0||e.target!==$('plate'))return;
 drag={id:e.pointerId,x:e.clientX+sheet.scrollLeft,y:e.clientY+sheet.scrollTop};
 sheet.setPointerCapture(e.pointerId);sheet.classList.add('dragging');
};
sheet.onpointermove=e=>{
 if(!drag||e.pointerId!==drag.id)return;
 sheet.scrollLeft=drag.x-e.clientX;sheet.scrollTop=drag.y-e.clientY;
};
sheet.onlostpointercapture=()=>{drag=null;sheet.classList.remove('dragging')};
window.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='SELECT')return;
 if(e.key==='Escape'){if(step)resize(0);else stop();return}
 if(step&&e.target===sheet)return;
 if(e.key==='ArrowRight')page(current+1);
 if(e.key==='ArrowLeft')page(current-1);
};
if(embedded){
 document.documentElement.classList.add('embedded');
 const reportSize=()=>parent.postMessage({type:'kotone-size',height:document.body.getBoundingClientRect().height},'*');
 new ResizeObserver(reportSize).observe(document.body);
 window.addEventListener('message',e=>{
  if(e.source!==parent||e.data?.type!=='kotone-state')return;
  if(!e.data.visible)stop();
  if((e.data.lang==='en')!==en)language(e.data.lang);
  reportSize();
 });
 $('studioLink').onclick=e=>{
  e.preventDefault();
  parent.postMessage({type:'kotone-studio',example:current===3||current===4},'*');
 };
}
if(embedded||/^https?:$/.test(location.protocol)||location.protocol==='file:'&&location.pathname.endsWith('/docs/guide.html'))$('studioLink').hidden=false;
let lang=new URLSearchParams(location.search).get('lang');
if(location.protocol==='blob:')lang=new URLSearchParams(location.hash.slice(1)).get('lang');
if(!['ja','en'].includes(lang))try{lang=localStorage.getItem('kotone.language')}catch{}
language(lang);
resize(0);
</script>
</body></html>`;
}
module.exports={build,paths,weatherSample};
if(require.main===module){
 const out=path.join(__dirname,'guide.html');
 fs.writeFileSync(out,build());
 console.log('docs/guide.html',fs.statSync(out).size,'bytes');
}
