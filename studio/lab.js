(()=>{
'use strict';
const el=id=>document.getElementById(id), lab=el('lab'), studio=el('studioView');
const input=el('benchText'), voice=el('benchVoice'), run=el('renderSpeech'),save=el('benchSave');
const {resumeAudio,clearSaveMessage,exportFile,touchUI}=window.kotoneFiles;
const status=el('elapsed'),canvas=el('signal'),ctx=canvas.getContext('2d');
let audio,player,reading='',generation=0,busy=false,uri='';
function graph(pcm){
 const w=canvas.width,h=canvas.height;
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#31544c';
 for(let i=0;i<w;i+=47)ctx.fillRect(i,0,1,h);
 for(let j=5;j<h;j+=20)ctx.fillRect(0,j,w,1);
 ctx.fillStyle='#80e4c3';ctx.fillRect(0,h/2,w,1);
 if(!pcm)return;
 for(let x=0;x<w;x+=2){
  let min=0,max=0;
  for(let j=Math.floor(x*pcm.length/w);j<Math.floor((x+2)*pcm.length/w);j++){
   min=Math.min(min,pcm[j]);max=Math.max(max,pcm[j]);
  }
  ctx.fillRect(x,h/2-max*h/65536,2,Math.max(1,(max-min)*h/65536));
 }
}
function stop(keepPreview=false){
 if(!keepPreview)el('benchNotice').querySelector('audio')?.pause();
 generation++;
 clearTimeout(timer);if(busy||!lab.hidden)cancelVoice();
 if(player){player.onended=null;player.stop();player.disconnect();player=null}
 busy=false;run.textContent='▶　合成して聴く';
}
let timer;
function preview(){
 clearTimeout(timer);
 if(!reading||reading.length>60||lab.hidden||busy||player)return;
 const token=generation;
 timer=setTimeout(async()=>{
  if(token!==generation||lab.hidden||busy||player)return;
  const recipe=KotoneRecipe.original(voice.selectedIndex);
  try{
   const data=await synthesize(0,reading,recipe.seed,recipe);
   if(token===generation&&!lab.hidden&&!busy&&!player){graph(data);el('duration').textContent=(data.length/16000).toFixed(3)+' s'}
  }catch{} // Playback reports a failure separately.
 },180)
}
function update(){
 stop();clearSaveMessage('benchNotice');graph();if(uri)URL.revokeObjectURL(uri);uri='';save.onclick=null;save.hidden=true;save.removeAttribute('href');
 el('duration').textContent='MONO';status.textContent='ブラウザでの合成時間を測ります';
 try{reading=toYomi(input.value);kotoneParts(reading);el('pronounce').textContent='読み　'+reading;run.disabled=false;preview()}
 catch(e){reading='';el('pronounce').textContent=e.message;run.disabled=true}
}
function wav(pcm){
 const buffer=new ArrayBuffer(44+pcm.byteLength),v=new DataView(buffer);
 for(const [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let k=0;k<s.length;k++)v.setUint8(i+k,s.charCodeAt(k));
 for(const [i,n] of [[4,36+pcm.byteLength],[16,16],[24,16000],[28,32000],[40,pcm.byteLength]])v.setUint32(i,n,true);
 for(const [i,n] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,n,true);
 for(let i=0;i<pcm.length;i++)v.setInt16(44+2*i,pcm[i],true);
 return new Blob([buffer],{type:'audio/wav'});
}
run.onclick=async()=>{
 if(busy||player){stop();status.textContent='停止しました';return}
 const token=++generation;busy=true;run.textContent='■　停止';
 try{
  clearSaveMessage('benchNotice');
  audio=await resumeAudio(audio);if(token!==generation)return;
  status.textContent='合成中…';
  const recipe=KotoneRecipe.original(voice.selectedIndex),start=performance.now();
  const data=await synthesize(0,reading,recipe.seed,recipe);
  if(token!==generation)return;
  const ms=performance.now()-start,seconds=data.length/16000;
  graph(data);el('duration').textContent=seconds.toFixed(3)+' s';
  status.textContent='この端末　'+ms.toFixed(1)+' ms　/　実時間の '+(seconds*1000/Math.max(ms,.01)).toFixed(1)+' 倍';
  if(uri)URL.revokeObjectURL(uri);
  const file=wav(data);
  uri=URL.createObjectURL(file);save.href=uri;save.download='Kotone-'+(voice.selectedIndex+1)+'.wav';save.hidden=false;
  const offer=()=>exportFile(file,save.download,'WAV音声','benchNotice',true);
  save.onclick=e=>{if(touchUI()||!audio){e.preventDefault();offer()}};
  if(!audio){stop();offer();return}
  const buf=audio.createBuffer(1,data.length,16000),samples=buf.getChannelData(0);
  for(let k=0;k<data.length;k++)samples[k]=data[k]/32768;
  player=audio.createBufferSource();player.buffer=buf;player.connect(audio.destination);
  player.onended=()=>{if(token===generation)stop()};busy=false;player.start();
 }catch(e){if(token===generation){stop();status.textContent=e.message}}
};
window.addEventListener('kotone:preview',()=>stop(true));
input.oninput=voice.onchange=update;
const guide=el('diagrams'), frame=el('guideFrame');
let guideURL='';
function sendGuideState(){
 if(!guideURL)return;
 frame.contentWindow.postMessage({type:'kotone-state',lang:document.documentElement.lang,visible:!guide.hidden},'*');
}
function loadGuide(){
 if(guideURL)return;
 const bundle=el('embeddedGuide');
 const initialLang=new URLSearchParams(location.search).get('lang');
 const lang=['en','ja'].includes(initialLang)?initialLang:document.documentElement.lang;
 if(bundle){
  const bytes=Uint8Array.from(atob(bundle.textContent),c=>c.charCodeAt(0));
  guideURL=URL.createObjectURL(new Blob([bytes],{type:'text/html;charset=utf-8'}))+'#lang='+lang;
 }else guideURL='docs/guide.html?lang='+lang;
 // Keep one browser history entry for the tab change, even in the offline edition.
 frame.contentWindow.location.replace(guideURL);
}
window.addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||!guideURL||!e.data)return;
 const {type,height,example}=e.data;
 if(type==='kotone-size'&&Number.isFinite(height)&&height>0&&height<=10000){
  frame.style.height=Math.ceil(height)+'px';
 }
 if(guide.hidden)return;
 if(type==='kotone-guide-top')window.scrollTo(0,0);
 if(type==='kotone-studio')location.hash=example===true?'voice=K6-00DK1-SRGVS-TA6K':'top';
});
frame.addEventListener('load',sendGuideState);
window.addEventListener('kotone:language',sendGuideState);
function route(){
 const hash=location.hash;
 const active=['#lab','#metrics','#startLab','#papers'].includes(hash);
 const readingGuide=hash==='#diagrams'&&!el('bookLink').hidden;
 const inStudio=!active&&!readingGuide;
 if(!studio.hidden&&!inStudio)window.dispatchEvent(new Event('kotone:leave'));
 if(!lab.hidden&&!active)stop();
 lab.hidden=!active;studio.hidden=!inStudio;guide.hidden=!readingGuide;
 if(active&&save.hidden)preview();
 for(const [id,visible] of [['toStudio',inStudio],['toLab',active],['bookLink',readingGuide]]){
  if(visible)el(id).setAttribute('aria-current','page');
  else el(id).removeAttribute('aria-current');
 }
 if(readingGuide)loadGuide();
 sendGuideState();
 if(active&&hash!=='#lab')el(hash.slice(1)).scrollIntoView();
 else if(readingGuide||hash==='#lab'||hash==='#top'||hash.startsWith('#voice=')||!hash)window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);update();route();
})();
