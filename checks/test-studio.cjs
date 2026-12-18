'use strict';
// Optional browser tests: node checks/test-studio.cjs [path/to/standalone.html]
// Isolated, muted Chrome. No external requests, downloads, native dialogs or OS clipboard.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');
const file=process.argv[2]?path.resolve(process.argv[2]):path.join(root,'index.html');
const digest=x=>crypto.createHash('sha256').update(x).digest('hex');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const inlined=(str,token)=>JSON.parse(str.split(token)[1].split(/\r?\n/)[0].replace(/;\s*$/,''));
const ref=inlined(read('docs/guide.html'),'const {items,tracks,labels,images,common}=');
const voices=inlined(read('studio/index.tpl'),'const cast=');
const expected=[];
for(let i=0;i<6;i++) for(const k of ['main','common']){
 const tr=ref.tracks[k],part=tr.parts[i];
 expected.push(digest(Buffer.from(tr.src,'base64').subarray(44+part.start*2,44+(part.start+part.samples)*2)));
}
for (const k of ['mix','hare']) expected.push(digest(Buffer.from(ref.tracks[k].src,'base64').subarray(44)));
const errors=[];
async function mocked(context) {
 await context.addInitScript(()=>{
   window.__qa={files:{},text:'',plays:0};
   const qa=window.__qa;
   Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>qa.text=text}});
   Object.defineProperty(window,'showSaveFilePicker',{configurable:true,value:async options=>({
     createWritable:async()=>({async write(blob){
       const b=new Uint8Array(await blob.arrayBuffer()),v=new DataView(b.buffer);
       const key=options.suggestedName.split('.').pop();
       const bytes=key==='wav'?b.slice(44):b;
       qa.files[key]={
         name:options.suggestedName,size:b.length,
         header:String.fromCharCode(...b.slice(0,4)),
         hash:[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join(''),
         rate:key==='wav'?v.getUint32(24,true):null,
         text:key==='wav'?null:await blob.text()
       };
     },close:async()=>{},abort:async()=>{}})
   })});
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...args){qa.plays++;return start.apply(this,args)};
 });
}
function monitor(page){
 page.setDefaultTimeout(4800);
 page.on('pageerror',err=>errors.push(String(err)));
 page.on('dialog',async d=>{errors.push('dialog '+d.message());await d.dismiss()});
 page.on('download',async d=>{errors.push('download '+d.suggestedFilename());await d.cancel()});
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250))});
}
async function voiceCheck(p){
 const hashes=await p.evaluate(async({voices,common,mix})=>{
   let out=[];
   async function test(text,r){
     const pcm=await synthesize(0,text,r.seed,r);
     out.push([...new Uint8Array(await crypto.subtle.digest('SHA-256',pcm))].map(x=>x.toString(16).padStart(2,'0')).join(''));
   }
   for(let i=0;i<6;i++){
     const r=KotoneRecipe.original(i);
     await test(voices[i].line,r);
     await test(common,r);
   }
   await test(common,mix);
   await test(toYomi('今日は晴れです。'),KotoneRecipe.original(0));return out;
 },{voices,common:ref.common,mix:JSON.parse(read('checks/mix.json'))});
 assert.deepEqual(hashes,expected,'14 Guide clips must match the live synthesis engine');
 console.log('14/14 guide references: identical PCM');
}
async function show(p,selector){
 let el=typeof selector==='string'?p.locator(selector):selector;
 if(!await el.isVisible()){
   const ids=await el.evaluate(e=>{let ids=[];for(let x=e;x;x=x.parentElement){if(x.tagName==='DETAILS'&&x.id&&!x.open)ids.push('details#'+x.id+' > summary');if(x.id)ids.push('[aria-controls="'+x.id+'"]')}return ids.reverse()});
   for(const css of ids){
    if(await el.isVisible())break;
    const btn=p.locator(css).first();
    if(await btn.isVisible()&&await btn.getAttribute('aria-expanded')!=='true'&&await btn.getAttribute('aria-selected')!=='true')await btn.click();
   }
 }
 return el;
}
async function test(browser){
 const c=await browser.newContext({offline:true,acceptDownloads:false,viewport:{width:1400,height:930}});
 await mocked(c);
 const src='https://kotone.invalid/app/index.html';
 await c.route('**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.origin+u.pathname===src)return route.fulfill({body:fs.readFileSync(file),contentType:'text/html; charset=utf-8'});
   if(!['data:','blob:','file:'].includes(u.protocol))errors.push('Unexpected request '+u.origin+u.pathname);
   if(u.protocol==='file:')return route.continue();
   return route.abort();
 });
 const p=await c.newPage();monitor(p);
 const val=s=>p.inputValue(s), click=async s=>(await show(p,s)).click(), fill=async(s,t)=>(await show(p,s)).fill(t);
 const pressEsc=async()=>{await p.keyboard.press('Escape');await p.waitForFunction(()=>document.getElementById('stop').disabled)};
 const plays=()=>p.evaluate(()=>__qa.plays);
 const started=async n=>p.waitForFunction(before=>__qa.plays>before,n);
 const hear=async s=>{let n=await plays();await click(s);await started(n)};
 const ex=async(s,ext)=>{
   await p.evaluate(k=>delete __qa.files[k],ext);await click(s);
   await p.waitForFunction(k=>!!__qa.files[k],ext);
   return p.evaluate(k=>__qa.files[k],ext);
 };
 const current=()=>p.locator('#catalog [aria-pressed=true]').first();
 await p.goto(pathToFileURL(file).href);
 assert.deepEqual(errors,[]);
 await p.waitForSelector('#catalog [aria-pressed=true]');
 await voiceCheck(p);
 const direct=await ex('#makeWav','wav');
 assert.equal(direct.hash,expected[0]);
 assert.equal(await plays(),0,'WAV export should stay silent');
 assert.equal(await val('#words'),voices[0].quote);
 console.log('Silent WAV export and displayed text OK');
 assert.equal(await p.locator('#catalog [aria-pressed]').count(),6);
 assert.match(await current().innerText(),/りん/);
 assert.equal(await p.isVisible('#shareVoice'),false);
 const buttons=p.locator('#catalog [aria-pressed]');
 for(let i=0;i<6;i++){
   await hear(buttons.nth(i));
   assert((await current().innerText()).includes(voices[i].name));
   await pressEsc();
 }
 await hear(buttons.first());await pressEsc();
 await click(p.locator('#examples button').nth(2));
 await hear('#by');
 const wav=await ex('#save','wav');
 assert.equal(wav.header,'RIFF');assert.equal(wav.rate,16000);assert.equal(wav.hash,expected[0]);
 await pressEsc();
 await p.evaluate(()=>{window.__qaOK=window.showSaveFilePicker;Object.defineProperty(window,'showSaveFilePicker',{configurable:true,value:async()=>{throw new DOMException('Cancelled','AbortError')}})});
 await click('#save');
 assert((await p.textContent('#wavNotice')).includes('キャンセル'));
 await p.evaluate(()=>Object.defineProperty(window,'showSaveFilePicker',{configurable:true,value:window.__qaOK}));
 const start=await plays();
 await hear('#all');
 await p.waitForFunction(n=>window.__qa.plays>=n+2,start,{timeout:8500});
 await click('#all');
 assert(await p.isDisabled('#stop'));
 console.log('6 voices, WAV identity, sequential listen, stop');
 const text='きょうも、いっしょにあそぼうよ！';
 await fill('#words',text);
 assert(!await p.isVisible('#save'));
 await click(p.locator('#examples button').nth(4));await click('#resumeDraft');
 assert.equal(await val('#words'),text);
 let n=await plays();await p.locator('#words').press('Control+Enter');await started(n);await pressEsc();
 await fill('#words','');assert(await p.isDisabled('#by'));await fill('#words',text);
 await fill('#seed','0');assert(await p.isDisabled('#by'));assert(await p.isDisabled('#kit'));
 await fill('#seed','512');assert(!await p.isDisabled('#by'));
 await (await show(p,'#other')).selectOption('3');
 assert.equal(await val('#mix'),'35');
 for(const [key,v] of Object.entries({mix:46,speed:91,expression:105,pitch:2,res:3,color:-15})){
  await (await show(p,'#'+key)).evaluate((el,x)=>{
    el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
  },v);
 }
 const code=await val('#code');assert.match(code,/^K6-/);
 await hear('#compare');await pressEsc();
 await hear('#draw');assert.notEqual(await val('#seed'),'512');await pressEsc();await click('#back');
 assert.equal(await val('#code'),code);
 await hear('#random');await pressEsc();
 assert.notEqual(await val('#code'),code);await click('#back');assert.equal(await val('#code'),code);
 console.log('draft restore, shortcuts, empty text, seed validation, sliders, compare, random, undo');
 await fill('#nickname','テスト声');await click('#pin');await click('#pin');
 assert.equal(await p.locator('#list > div').count(),1);
 const json=await ex('#json','json');
 assert.equal(JSON.parse(json.text).mix,46);assert.equal(JSON.parse(json.text).name,'テスト声');assert(!json.text.includes(text));
 const h=await ex('#header','h');
 assert(h.text.includes('KOTONE_SEED=512u')&&!h.text.includes('テスト声'));
 const kit=await ex('#kit','zip');assert(kit.header.startsWith('PK'));assert(kit.text.includes(h.text));assert(kit.text.includes('KotoneNano.cpp'));
 await click('#reset');assert.equal(await val('#mix'),'0');
 await fill('#code','xx');await click('#useCode');assert.equal(await p.getAttribute('#code','aria-invalid'),'true');
 await fill('#code',code);await hear('#useCode');assert.equal(await val('#seed'),'512');await pressEsc();
 await click('#reset');
 await p.setInputFiles('#file',{name:'saved.json',mimeType:'application/json',buffer:Buffer.from(json.text)});
 await p.waitForFunction(c=>document.getElementById('code').value===c,code);
 assert.equal(await val('#nickname'),'テスト声');
 await click('#copyCode');assert.equal(await p.evaluate(()=>__qa.text),code);
 console.log('JSON import/export, M5 header, ZIP kit, favorites and voice code');
 await click('#aboutVoice');await click('#edit');await fill('#ename','りんちゃん');
 await click(p.locator('#form button').filter({hasText:'保存'}).first());
 await p.reload();await p.waitForSelector('#catalog [aria-pressed=true]');
 assert((await current().innerText()).includes('りんちゃん'));
 await click('#aboutVoice');await click('#old');assert((await current().innerText()).includes('こまち'));
 await click('#old');assert((await current().innerText()).includes('りんちゃん'));
 await hear(p.locator('#list button').first());await pressEsc();assert.equal(await val('#code'),code);
 await p.setInputFiles('#file',{name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...JSON.parse(json.text),mix:101}))});
 await p.waitForFunction(()=>document.getElementById('msg').classList.contains('bad'));
 assert.equal(await val('#code'),code);
 await click('#guide');assert(await p.locator('#tips').evaluate(e=>e.open));
 await click('#terms');assert(await p.locator('#about').evaluate(e=>e.open));
 await click('#cppShow');assert((await val('#cppText')).includes('KOTONE_SEED=512u'));
 console.log('profile persistence, legacy identities, saved voice, guide and terms');
 const web=await c.newPage();monitor(web);
 await web.goto(src+'?from=qa#voice='+code);
 await web.waitForSelector('#catalog [aria-pressed=true]');
 assert.equal(await web.inputValue('#code'),code);
 await (await show(web,'#shareVoice')).click();assert.equal(await web.evaluate(()=>__qa.text),src+'#voice='+code);
 await web.evaluate(()=>{location.hash='voice=BAD'});
 await web.waitForFunction(()=>document.getElementById('state').textContent.includes('確認'));
 assert.equal(await web.inputValue('#code'),code);
 await web.close();
 console.log('offline mocked HTTPS voice link, no name, text or query in URL');
 for(const width of [320,375,430,768,980,1152,1440]){
   await p.setViewportSize({width,height:860});await p.reload();
   await p.waitForSelector('#catalog [aria-pressed=true]');
   const result=await p.evaluate(()=>({width:innerWidth,layout:document.documentElement.scrollWidth,labels:[...document.querySelectorAll('button,input[type=button],nav a')].filter(b=>b.clientWidth&&b.scrollWidth>b.clientWidth+3).map(b=>b.id||b.textContent.trim())}));
   assert(result.layout<=width,JSON.stringify(result));
   if(result.labels.length)console.log('check labels',width,result.labels);
   if(width===375){
     await hear('#by');await pressEsc();await hear('#random');await pressEsc();
     await fill('#words','あいうえお。'.repeat(60));await hear('#by');await pressEsc();
   }
 }
 assert.deepEqual(errors,[]);console.log('mobile playback, long text and 7 widths OK. No errors or external requests.');
 await c.close();
}
(async()=>{const browser=await chromium.launch({headless:true,channel:'chrome',args:['--mute-audio','--disable-background-networking','--disable-gpu']});try{await test(browser)}finally{await browser.close()}})().catch(e=>{console.error(e,errors);process.exitCode=1});
