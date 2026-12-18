const assert=require('node:assert/strict'),path=require('node:path');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
(async()=>{
 const app=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--disable-gpu']});
 try{
 const page=await app.newPage({viewport:{width:1260,height:865}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
 await page.fill('#words','明日は東京駅へ行きます。');
 assert.match(await page.innerText('#reading'),/あしたわとうきょうえきえいきます/);
 await page.click('#toLab');await page.waitForSelector('#lab');
 for(const [word,kana] of [['音声合成の実験を始めます。','おんせいごうせいのじっけんをはじめます。'],['電子工作で日本語を話す時計を作ります。','でんしこうさくでにほんごをはなすとけいをつくります。'],['日本橋《にっぽんばし》で会いましょう。','にっぽんばしであいましょう。'],['名古屋市の気温は25度です。','なごやしのきおんわにじゅうごどです。'],['｜五月雨《さみだれ》','さみだれ']]){
  await page.fill('#benchText',word);assert.equal(await page.innerText('#pronounce'),'読み　'+kana);
 }
 await page.fill('#benchText','現在の温度は23度、湿度は50%です。');
 for(const w of [1260,760,390,320]){
  await page.setViewportSize({width:w,height:865});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'overflow '+w);
  if(process.env.LAB_PREVIEW&&[1260,390].includes(w))await page.screenshot({path:path.resolve(__dirname,'../../../lab'+w+'.png')});
 }
 for(let i=0;i<6;i++){
  await page.selectOption('#benchVoice',{index:i});await page.click('#renderSpeech');
  await page.waitForSelector('#benchSave',{timeout:6000});assert.match(await page.innerText('#elapsed'),/ms/);
  await page.click('#renderSpeech');
 }
 await page.click('#toStudio');await page.waitForSelector('#studioView');
 assert.equal(await page.inputValue('#words'),'明日は東京駅へ行きます。');
 const code=await page.inputValue('#code');
 await page.click('#language');
 assert.equal(await page.getAttribute('html','lang'),'en');
 assert.equal(await page.inputValue('#words'),'明日は東京駅へ行きます。');
 assert.equal(await page.inputValue('#code'),code);
 assert.match(await page.innerText('#reading'),/^Reading　あしたわ/);
 assert.doesNotMatch(await page.innerText('#catalog'),/[ぁ-龥]/);
 assert.match(await page.innerText('#by'),/Play voice/);
 await page.click('#toLab');
 await page.click('#renderSpeech');
 await page.waitForSelector('#benchSave',{timeout:6000});
 assert.match(await page.innerText('#elapsed'),/real time/);
 await page.click('#language');
 assert.match(await page.innerText('#elapsed'),/実時間/);
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href+'?lang=en#lab');
 assert.match(await page.innerText('#labtitle + h2'),/Japanese voice/);
 await page.click('#language');
 assert.match(await page.innerText('#labtitle + h2'),/日本語/);
 assert.deepEqual(errors,[]);console.log('Lab OK: 6 voices, kanji, ruby, WAV, measurements, 4 widths, return to draft');
 }finally{await app.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
