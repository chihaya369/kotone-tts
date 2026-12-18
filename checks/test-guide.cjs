'use strict';
// Optionally pass the path produced by studio/offline.py to test the bundled guide.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const url=f=>pathToFileURL(path.resolve(__dirname,'..',f)).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-gpu']});
 try{
  const errors=[];
  const context=await browser.newContext({offline:true});
  context.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
  context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
  const p=await context.newPage();
  p.setDefaultTimeout(5000);
  await p.goto(url('docs/guide.html'));
  assert.equal(await p.getAttribute('html','lang'),'ja');
  for(const lang of ['ja','en']){
   await p.goto(url('docs/guide.html')+'?lang='+lang);
   for(const width of [320,390,661,901,1280]){
    await p.setViewportSize({width,height:860});
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),lang+' '+width);
   }
   for(let i=0;i<10;i++){
    await p.selectOption('#toc',String(i));
    await p.locator('#plate').evaluate(img=>img.decode());
    assert.equal(await p.locator('#plate').evaluate(img=>img.naturalWidth),1600);
    const heading=await p.innerText('#story h2');
    assert.equal(/[ぁ-龥]/.test(heading),lang==='ja');
    assert.ok((await p.getAttribute('#studioLink','href')).includes('?lang='+lang));
    if([3,4].includes(i))assert.match(await p.getAttribute('#studioLink','href'),/#voice=K6-/);
    await p.click('#plate');
    assert.equal(await p.locator('dialog[open]').count(),0);
    assert.equal(await p.innerText('#percent'),'100%');
    await p.click('#bigger');
    assert.ok(await p.evaluate(()=>document.querySelector('#sheet').scrollWidth>document.querySelector('#sheet').clientWidth));
    await p.click('#fit');
    assert.equal(await p.innerText('#percent'),'100%');
    if([3,4,8].includes(i)){
     await p.click('#bonus button');await p.waitForFunction(()=>player.currentTime>0);
     await p.click('#stop');
    }
   }
   await p.click('#later');assert.equal(await p.inputValue('#toc'),'0');
  }
  for(const mode of ['main','common']){
   await p.click('#'+mode);
   for(const b of await p.locator('.solo').all()){
    await b.click();await p.waitForFunction(()=>player.currentTime>0);
    assert.ok(await p.innerText('#translation'));await p.click('#stop');
   }
  }
  await p.click('#all');await p.waitForFunction(()=>player.currentTime>0);
  await p.click('#language');assert.equal(await p.getAttribute('html','lang'),'ja');
  assert.equal(await p.evaluate(()=>player.paused),false);
  await p.click('#stop');
  for(const file of ['index.html',...process.argv.slice(2)]){
   const bundled=file!=='index.html';
   for(const lang of ['ja','en']){
    await p.goto(url(file)+'?lang='+lang);
    await p.fill('#words','おはちは！');
    const code=await p.inputValue('#code');
    const github=p.locator('#studioGitHub');
    assert.equal(await github.getAttribute('href'),'https://github.com/chihaya369/kotone-tts'+(lang==='en'?'#english':''));
    for(const width of [320,375,390,490,491,641,860,861,1280]){
     await p.setViewportSize({width,height:850});
     assert.ok(await github.isVisible());
     assert.ok(await github.evaluate(a=>{
      const r=a.getBoundingClientRect();
      return r.right<=innerWidth && r.height>=38 && a.contains(document.elementFromPoint(r.x+5,r.y+15));
     }));
    }
    assert.equal(p.frames()[1].url(),'about:blank');
    for(const selector of ['#bookLink','#papers a[href="#diagrams"]']){
     if(selector!=='#bookLink')await p.click('#toLab');
     await p.click(selector);
     const guide=p.frameLocator('#guideFrame');
     await guide.locator('html[lang="'+lang+'"]').waitFor();
     await guide.locator('#plate').evaluate(img=>img.decode());
     assert.equal(context.pages().length,1);
     assert.equal(await guide.locator('html').getAttribute('lang'),lang);
     assert.equal(p.frames()[1].url().startsWith('blob:'),bundled);
     await guide.locator('#toc').selectOption('3');
     await guide.locator('#plate').evaluate(img=>img.decode());
     await guide.locator('#bigger').click();
     assert.equal(await guide.locator('#percent').innerText(),'125%');
     await guide.locator('.solo').first().click();
     await p.frames()[1].waitForFunction(()=>player.currentTime>0);
     await p.click('#toStudio');
     await p.waitForSelector('#studioView');
     await p.frames()[1].waitForFunction(()=>player.paused);
     assert.equal(await p.inputValue('#words'),'おはちは！');
     assert.equal(await p.inputValue('#code'),code);
     await p.click('#bookLink');
     assert.equal(await guide.locator('#toc').inputValue(),'3');
     assert.equal(await guide.locator('#percent').innerText(),'125%');
     await p.click('#language');
     await guide.locator('html[lang="'+(lang==='en'?'ja':'en')+'"]').waitFor();
     await p.click('#language');
     await guide.locator('html[lang="'+lang+'"]').waitFor();
     await guide.locator('#studioLink').click();
     await p.waitForSelector('#studioView');
     assert.equal(await p.inputValue('#code'),'K6-00DK1-SRGVS-TA6K');
     await p.click('#back');assert.equal(await p.inputValue('#code'),code);
    }
    await p.click('#toLab');
    if(bundled){
     const links=p.locator('#lab [data-offline]');
     assert.equal(await links.count(),10);
     for(const a of await links.all()){
      await a.click();
      const key=await a.getAttribute('data-offline');
      const raw=require('node:fs').readFileSync(key,'utf8').replace(/\r\n/g,'\n');
      const shown=await p.textContent('#offlineDoc pre');
      assert.equal(shown,lang==='en'&&raw.includes('\n## English\n')?raw.slice(raw.indexOf('\n## English\n')+1):raw);
      assert.equal(await p.getAttribute('#offlineDoc a','download'),path.basename(key));
      await p.click('#offlineDoc button');
     }
    }
   }
  }
  assert.deepEqual(errors,[]);
  console.log('Guide OK · 20 diagrams, zoom, all samples, language switch during playback, offline links');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
