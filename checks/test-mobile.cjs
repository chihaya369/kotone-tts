'use strict';
// Chromium simulations only. No device share sheets, clipboard writes or external traffic.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const url='https://demo.invalid/kotone-tts/';
const errors=[];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-gpu']});
 try{
  for(const [width,ua,share] of [[390,'iPhone; CPU iPhone OS 18_0 like Mac OS X',true],[320,'Linux; Android 14; wv',false]]){
   const p=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width,height:810},acceptDownloads:false,
    userAgent:'Mozilla/5.0 ('+ua+') AppleWebKit/605.1.15 Mobile Line/15.0.0'});
   p.setDefaultTimeout(8000);
   p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>{
    if(!r.request().url().startsWith(url)){errors.push(r.request().url());return r.abort()}
    return r.fulfill({path:path.join(__dirname,'../index.html'),contentType:'text/html'});
   });
   await p.addInitScript(support=>{
    window.calls=[];
    const makeURL=URL.createObjectURL.bind(URL),blobs=new Map();
    URL.createObjectURL=file=>{const key=makeURL(file);blobs.set(key,file);return key};
    window.downloadBytes=async a=>Array.from(new Uint8Array(await blobs.get(a.href).arrayBuffer()));
    Object.defineProperties(navigator,{
     clipboard:{value:{writeText:async text=>window.link=text}},
     canShare:{value:({files})=>support&&files.length===1&&files[0].type==='audio/wav'},
     share:{value:async({files:[file]})=>{
      window.calls.push([file.name,file.type,file.size,navigator.userActivation.isActive]);
      if(window.fail)throw new DOMException('mock',window.fail);
      window.bytes=Array.from(new Uint8Array(await file.arrayBuffer()));
     }}
    });
    window.showSaveFilePicker=()=>{window.calls.push('unexpected picker');throw Error()};
   },share);
   const fits=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow at '+width);
   await p.goto(url+'?lang=en&token=private');
   assert(await p.isVisible('#studioView .appHint'));
   await p.click('#aboutVoice');await p.click('#edit');
   await p.fill('#ename','天気');await p.fill('#estory','音声スタジオ');
   await p.evaluate(()=>document.querySelector('#form').requestSubmit());
   await p.click('#language');await p.click('#language');
   for(const sel of ['#profileName','#charName','#catalog b','#now'])assert.equal(await p.textContent(sel),'天気',sel);
   assert.equal(await p.textContent('#story'),'音声スタジオ');
   assert.match(await p.textContent('#left'),/^天気 /);
   await p.click('#pin');assert.match(await p.textContent('#list'),/天気/);
   assert.match(await p.textContent('#msg'),/天気/);
   await p.fill('#nickname','private name');await p.fill('#words','今日は晴れです。');
   await p.click('#shareVoice');
   const link=await p.evaluate(()=>window.link);
   assert.equal(link,url+'?lang=en#voice='+await p.inputValue('#code'));
   await p.click('#makeWav');await p.waitForSelector('#wavNotice audio');
   assert.equal(await p.locator('#wavNotice button').count(),Number(share));
   assert.deepEqual(await p.evaluate(()=>calls),[]);
   await fits();
   const [download]=await Promise.all([p.waitForEvent('download'),p.click('#wavNotice a')]);
   // Inspect the actual link payload. The runner does not save files to the OS.
   const bytes=Buffer.from(await p.locator('#wavNotice a').evaluate(a=>window.downloadBytes(a)));
   assert.match(download.suggestedFilename(),/\.wav$/);assert.equal(bytes.toString('ascii',0,4),'RIFF');
   assert.equal(bytes.toString('ascii',8,12),'WAVE');assert.equal(bytes.readUInt32LE(24),16000);
   assert.equal(bytes.readUInt32LE(40),bytes.length-44);assert.ok(bytes.length>16000);
   await p.locator('#wavNotice audio').evaluate(el=>el.play());
   await p.waitForFunction(()=>document.querySelector('#wavNotice audio').currentTime>0);
   if(share){
    await p.click('#wavNotice button');await p.waitForFunction(()=>window.bytes);
    assert.deepEqual(await p.evaluate(()=>calls),[[download.suggestedFilename(),'audio/wav',bytes.length,true]]);
    assert.deepEqual(Buffer.from(await p.evaluate(()=>window.bytes)),bytes);
    for(const name of ['AbortError','NotAllowedError']){
     await p.evaluate(n=>window.fail=n,name);await p.click('#wavNotice button');
     assert.match(await p.innerText('#wavNotice'),name==='AbortError'?/canceled/:/failed/);
     assert(await p.isVisible('#wavNotice a'));
    }
   }
   for(const [button,ext] of [['json','.json'],['header','.h'],['kit','.zip']]){
    await p.click('#'+button);
    await p.waitForSelector('#voiceNotice a');
    assert((await p.getAttribute('#voiceNotice a','download')).endsWith(ext));
    assert.equal(await p.locator('#voiceNotice button').count(),0);await fits();
   }
   await p.click('#toLab');await p.click('#renderSpeech');await p.click('#benchSave');
   await p.waitForSelector('#benchNotice audio');
   assert.equal(await p.locator('#benchNotice button').count(),Number(share));
   await p.locator('#benchNotice audio').evaluate(el=>el.play());
   await p.waitForFunction(()=>document.querySelector('#benchNotice audio').currentTime>0);
   await p.goto(link);assert.equal(await p.getAttribute('html','lang'),'en');
   await p.evaluate(()=>{window.AudioContext=window.webkitAudioContext=undefined});
   await p.selectOption('#other','1');
   await p.locator('#mix').evaluate(el=>{el.value=40;el.dispatchEvent(new Event('input'))});
   assert.equal(await p.textContent('#now'),'天気 × Koharu');
   await p.click('#by');await p.waitForSelector('#wavNotice audio');
   await p.fill('#words','おはよう。');assert.equal(await p.locator('#wavNotice a').count(),0);
   await p.click('#toLab');await p.click('#renderSpeech');await p.waitForSelector('#benchNotice audio');
   assert.equal(await p.locator('#benchNotice button').count(),Number(share));await fits();
   await p.click('#language');assert.match(await p.innerText('#benchNotice'),/ダウンロード/);
   await p.fill('#benchText','あした');assert.equal(await p.locator('#benchNotice a').count(),0);
   await p.close();
   console.log(width,'px: export, Web Audio fallback, localization and share checks passed');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
