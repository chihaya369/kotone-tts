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
function route(){
 const active=['#lab','#metrics','#startLab','#papers'].includes(location.hash);
 if(active!==!lab.hidden){
  if(active)window.dispatchEvent(new Event('kotone:leave'));else stop();
 }
 lab.hidden=!active;studio.hidden=active;
 if(active&&save.hidden)preview();
 el(active?'toLab':'toStudio').setAttribute('aria-current','page');
 el(active?'toStudio':'toLab').removeAttribute('aria-current');
 if(location.hash==='#lab'||location.hash==='#top')window.scrollTo(0,0);
 else if(active)el(location.hash.slice(1)).scrollIntoView();
}
window.addEventListener('hashchange',route);update();route();
})();
