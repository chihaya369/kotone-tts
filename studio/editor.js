const $=id=>document.getElementById(id);
const save=$('save'),stop=$('stop'),state=$('state'),prog=$('progress'),words=$('words'),ctx=$('wave').getContext('2d');
const {original,clean,header}=KotoneRecipe,options=[['pitch','高さ','低い ↔ 高い',-5,5,' 半音'],['res','響き','太い ↔ 細い',-12,12,'%'],['color','明るさ','柔らか ↔ 鮮明',-100,100,''],['speed','速さ','遅い ↔ 速い',75,125,'%'],['expression','抑揚','控えめ ↔ 豊か',35,150,'%']];
let wavBlob=null;
let current=original(),undo=[],favorites=[],key='kotone.tsukumo.voices.1',bufferUrl='',source=null,audioContext=null,token=0,frame=0,stopped=null,playing=false,reading='',last=null,signature=true;
// Render user text as data, even when it exactly matches a translated UI label.
function label(el,render){
 el.setAttribute('data-literal','');
 el.renderLabel=()=>render(document.documentElement.lang==='en',window.kotoneLabel||String);
 el.renderLabel();
}
function profileText(el,c,key){
 el.toggleAttribute('data-literal',!!c.custom);
 el.textContent=c[key];
}
const info=(msg,err=false)=>{const node=$('msg');node.removeAttribute('data-literal');node.renderLabel=null;node.textContent=msg;$('msg').classList.toggle('bad',err)};
const say=(msg,err=false)=>{state.textContent=msg;state.classList.toggle('bad',err)};
const displayName=(c,t)=>c.custom?c.name:t(c.name);
function title(r,t=String){
 const a=displayName(cast[r.base],t),b=displayName(cast[r.other],t);
 return r.name.trim()||(!r.mix?a:r.mix===100?b:a+' × '+b);
}
function voiceInfo(r,added=false){
 info('');
 label($('msg'),(en,t)=>{
  const n=title(r,t);
  $('msg').textContent=en?(added?'Added “'+n+'” to favorites.':'Opened “'+n+'”.'):'「'+n+'」'+(added?'をお気に入りに追加しました。':'を開きました。');
 });
}
function role(c,en,t){
 if(c.isOld)return t(c.role);
 return c.custom?c.object+(en?' spirit':'のつくも神'):t(c.object+'のつくも神');
}
function saveLocal(){
 try{localStorage.setItem(key,JSON.stringify(favorites))}catch{info('このブラウザでは記録できません。声ファイルを保存してください。',true)}
}
try{let a=JSON.parse(localStorage.getItem(key)||'[]');favorites=a.slice(0,24).map(clean)}catch{info('お気に入りを復元できませんでした。声ファイルからも開けます。',true)}
const btn=(name,parent)=>{let b=document.createElement('button');parent.append(b);b.textContent=name;return b};

function character(r){return r.mix<=50?r.base:r.other}
function avatar(r,mouth=0,blink=false){
 const k=character(r);portrait($('face'),cast[k],'happy',mouth,blink);
 if(playing)portrait(cards[k].querySelector('canvas'),cast[k],'happy',mouth,blink);
}
function face(r,action=''){
 avatar(r);label($('now'),(en,t)=>$('now').textContent=title(r,t));
 $('recipeName').textContent=(action||'試聴')+'　·　シード '+r.seed;
}
const cards=cast.map((c,i)=>{
 const b=btn('',$('catalog'));b.className='persona';
 b.innerHTML='<i class="medallion"><canvas width="56" height="56" aria-hidden="true"></canvas></i><span><b></b><small></small></span><em></em>';
 b.style.setProperty('--tint',c.tint);
 b.insertAdjacentHTML('beforeend','<svg class="line tick" aria-hidden="true"><use href="#ok"/></svg><svg class="line air" aria-hidden="true"><use href="#voice"/></svg>');
 const icon=b.querySelector('canvas');portrait(icon,c);
 b.querySelector('b').textContent=c.name;b.querySelector('small').textContent=c.role;
 b.querySelector('em').textContent=c.type;
 b.onclick=()=>{if(i!==current.base)change(original(i));if(reading&&validSeed())play('main')};return b
});
const standard=cast.map(c=>({...c})),customKey='kotone.tsukumo.bio.1';
let oldView=false,overrides={};
function validateChar(item){
 const o={};
 for(let [k,n] of Object.entries({name:14,object:12,story:110,quote:75,line:90})){
  if(typeof item?.[k]!=='string'||item[k].length>n||!item[k].trim())throw Error('すべての欄を入力してください。');
  o[k]=item[k].trim()
 }
 o.line=o.line.normalize('NFKC').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/!/g,'！').replace(/\?/g,'？').replace(/,/g,'、').replace(/\./g,'。');
 if(o.line.length>90||!/^[ぁ-ゖー、。！？ ]+$/.test(o.line))throw Error('読みはかなと句読点で入力してください。');
 kotoneParts(o.line);return o
}
try{let p=JSON.parse(localStorage.getItem(customKey)||'{}');for(let i=0;i<cast.length;i++)if(p[i])overrides[i]=validateChar(p[i])}catch{}
function loadCast(){
 cast.forEach((c,i)=>{
  let def=standard[i];
  Object.assign(c,def,oldView?{...def.legacy,object:'元の設定',quote:def.legacy.line,story:def.legacy.role}:overrides[i]||{});
  c.isOld=oldView;
  c.custom=!oldView&&!!overrides[i];
  const b=cards[i];
  label(b,(en,t)=>{
   const n=displayName(c,t),desc=role(c,en,t);
   b.querySelector('b').textContent=n;b.querySelector('small').textContent=desc;
   b.querySelector('em').textContent=t(c.type);
   b.title=[n,desc,t(c.type)].join(en?' · ':'　');
   b.setAttribute('aria-label',en?'Play '+b.title:b.title+'を聴く');
  });
  portrait(b.querySelector('canvas'),c)
 });
 $('old').textContent=oldView?'つくも神に戻す':'以前のキャラに切り替える';
 $('old').setAttribute('aria-pressed',String(oldView));
 $('edit').hidden=oldView; $('form').hidden=true;
}
function highlights(index){
 const caption=$('followName');
 caption.hidden=index<0||!signature;
 label(caption,(en,t)=>caption.textContent=caption.hidden?'':displayName(cast[index],t)+'　「'+cast[index].quote+'」');
 cards.forEach((b,k)=>{
  b.classList.toggle('singing',k===index);
  portrait(b.querySelector('canvas'),cast[k]);
 });
 if(index>=0){$('reading').textContent='読み　'+(signature?cast[index].line:kotonePreview(reading))}
 else if(reading)$('reading').textContent='読み　'+reading;
}
function describe(){
 const c=cast[current.base];
 profileText($('profileName'),c,'name');portrait($('profilePic'),c);
 label($('object'),(en,t)=>$('object').textContent=c.isOld?t('元の設定'):role(c,en,t));
 profileText($('charName'),c,'name');$('who').textContent=c.type;profileText($('story'),c,'story');
 $('quote').textContent='「'+c.quote+'」';$('form').hidden=true
}
$('old').onclick=()=>{cancel();oldView=!oldView;loadCast();list();update()};
$('aboutVoice').onclick=()=>{
 const panel=$('voiceMore');panel.hidden=!panel.hidden;
 $('aboutVoice').setAttribute('aria-expanded',String(!panel.hidden));
 if(panel.hidden)$('form').hidden=true;
};
for(const [control,target] of [['guide','tips'],['terms','about']]){
 $(control).onclick=()=>{
  const panel=$(target);panel.open=true;panel.querySelector('summary').focus({preventScroll:true});panel.scrollIntoView({block:'start'});
 };
}
$('demo').onclick=()=>{example(2);play('main')};
const items=['name','object','story','quote','line'];
function fillBio(c){for(let k of items)$('e'+k).value=c[k]}
$('edit').onclick=()=>{
 if(!$('form').hidden){$('form').hidden=true;return}
 cancel();fillBio(cast[current.base]);$('form').hidden=false;$('formMsg').textContent='立ち絵と声はそのままです。';$('ename').focus();
};
$('discard').onclick=()=>{$('form').hidden=true};
$('restore').onclick=()=>{fillBio(standard[current.base]);$('formMsg').textContent='初期値を読み込みました。保存すると反映されます。'};
$('form').onsubmit=e=>{
 e.preventDefault();if(oldView)return;
 try{
 const c=validateChar(Object.fromEntries(items.map(k=>[k,$('e'+k).value])));
 cancel();let api=kotoneAPI(),u=new Uint16Array(api.memory.buffer,api.sentence(),120);
 for(let j=0;j<c.line.length;j++)u[j]=c.line.charCodeAt(j);
 if(!api.prepare(c.line.length))throw Error('読みをかなで確認してください。');
 overrides[current.base]=c;loadCast();list();update();
 try{localStorage.setItem(customKey,JSON.stringify(overrides));say('この端末に設定を保存しました。')}
 catch{say('設定はこの画面でのみ有効です。',true)}
 }catch(err){$('formMsg').textContent=err.message}
};

const examples=[words.value,'おはちは！ ちはやさん！','','さうな、そろそろいいかんじだよ！','おはよう。今日は晴れ、気温は13度です。','いらっしゃい。ここわ、ふるどうぐや。おみせがしまるとね、ろくにんのつくもがみが、めをさますんだよ。いちばんの、ねぼすけわ、だれだとおもう？じつわね、みんなをおこす、すずのりんなんだ。ほら、きょうも、きゅうすのかげで、すやすやねむってるよ。'];
const chips=Array.from($('examples').children).slice(0,examples.length);
let manual=false,draft='';
function example(i){
 if(manual && words.value.trim())draft=words.value;
 manual=false;signature=i===2;
 words.value=signature?cast[current.base].quote:examples[i];edited();
}
chips.forEach((b,i)=>b.onclick=()=>example(i));
$('resumeDraft').onclick=()=>{
 if(!draft)return;
 const previous=draft;
 draft=manual?words.value:'';
 words.value=previous;manual=true;signature=false;edited();words.focus();
};
function paintRange(el){el.style.setProperty('--pos',(el.value-el.min)*100/(el.max-el.min)+'%')}
function values(){
 for(const [k,name,desc,min,max,u] of options){
  $(k).value=current[k];paintRange($(k));$(k+'Out').textContent=(min<0&&current[k]>0?'+':'')+current[k]+u;
 }
 $('mix').value=current.mix;paintRange($('mix'));
 $('left').toggleAttribute('data-literal',cast[current.base].custom);
 $('right').toggleAttribute('data-literal',cast[current.other].custom);
 $('left').textContent=cast[current.base].name+' '+(100-current.mix)+'%';
 $('right').textContent=cast[current.other].name+' '+current.mix+'%';
 $('back').disabled=!undo.length;
}
for(const [k,name,desc,min,max] of options){
 const row=document.createElement('label');row.htmlFor=k;
 row.innerHTML='<span><b>'+name+'</b><small>'+desc+'</small></span><input id="'+k+'" type="range" min="'+min+'" max="'+max+'" aria-label="'+name+'"><output id="'+k+'Out" for="'+k+'"></output>';
 $('sliders').append(row);
}
function remember(){
 const snap=JSON.stringify(current);if(snap!==JSON.stringify(undo.at(-1)))undo.push({...current});
 if(undo.length>40)undo.shift();$('back').disabled=false;
}
for(let k of ['mix',...options.map(o=>o[0])]){
 let held=false;
 $(k).oninput=()=>{if(!held)remember();held=true;current[k]=+$(k).value;values();edited()};
 $(k).onchange=()=>{held=false};$(k).onblur=()=>{held=false}
}
$('other').onchange=()=>{remember();current.other=+$('other').value;if(!current.mix)current.mix=35;values();edited()};
function update(){
 describe();
 cards.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===current.base)));
 $('other').replaceChildren();
 cast.forEach((c,i)=>{if(i!==current.base){const opt=new Option(c.name,i);opt.toggleAttribute('data-literal',c.custom);$('other').add(opt)}});
 $('other').value=current.other;$('seed').value=current.seed;$('nickname').value=current.name;
 if(signature)words.value=cast[current.base].quote;
 values();edited();
}
function change(next){const safe=clean(next);if(JSON.stringify(safe)!==JSON.stringify(current))remember();current=safe;update()}
$('back').onclick=()=>{if(undo.length){current=undo.pop();update()}};
$('reset').onclick=()=>change(original(current.base));
$('seed').onfocus=()=>{$('seed').select()};
let seedEdited=false;
$('seed').oninput=()=>{const s=$('seed').value.normalize('NFKC').trim();
 if(/^\d{1,4}$/.test(s)&&+s>0){if(!seedEdited)remember();seedEdited=true;current.seed=+s}edited()};
$('seed').onblur=()=>{seedEdited=false};
$('seed').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('by').click()};
$('nickname').oninput=()=>{clearSaveMessage('voiceNotice');current.name=$('nickname').value.replace(/[\x00-\x1f\u007f]/g,'');if(!playing)face(current)};
function validSeed(){const v=$('seed').value.trim().normalize('NFKC');return /^\d{1,4}$/.test(v)&&+v>0}
function edited(){
 cancel();clearFile();last=null;wave();reading='';face(current);
 let error='';
 try{
  const s=signature?cast[current.base].line:toYomi(words.value);
  const pieces=kotoneParts(s);reading=s;$('reading').textContent='読み　'+s;
  $('count').textContent=words.value.length.toLocaleString('ja-JP')+' / 2,000字'+(pieces.length>1?' ・ '+pieces.length+'区間':'');
 }catch(e){error=e.message;$('count').textContent='2,000字まで';$('reading').textContent=e.message}
 $('resumeDraft').hidden=!draft.trim()||words.value===draft;
 refreshDock();$('reading').scrollTop=0;$('reading').classList.toggle('bad',!reading);
 chips.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===2?signature:!signature&&examples[i]===words.value)));
 const invalid=!validSeed();$('seed').setAttribute('aria-invalid',String(invalid));
 $('makeWav').disabled=$('by').disabled=$('compare').disabled=!reading||invalid;
 $('pin').disabled=$('json').disabled=$('header').disabled=$('kit').disabled=$('copyCode').disabled=$('shareVoice').disabled=$('cppShow').disabled=invalid;
 clearSaveMessage('voiceNotice');
 $('linkFallback').hidden=true;$('linkFallback').value='';
 $('code').value=invalid?'':KotoneRecipe.encode(current);$('code').setAttribute('aria-invalid','false');
 $('cppText').hidden=true;$('cppText').value='';
 $('all').disabled=$('draw').disabled=$('random').disabled=!reading||invalid;
 say(invalid?'シードは1〜9999で指定してください。':error?'読みを確認してください。':reading.length>60?'比較とガチャは冒頭のみ。全文は「この声を聴く」で。':'再生できます',invalid||!!error);
 previewWave();
}
words.oninput=()=>{signature=false;manual=true;edited()};
// Render a silent preview only for short readings. Every edit or playback cancels stale work.
let previewTimer;
function previewWave(){
 const id=token;
 if(!reading||reading.length>60||!validSeed())return;
 previewTimer=setTimeout(async()=>{
  if(token!==id||playing)return;
  try{
   const samples=await synthesize(0,reading,current.seed,clean(current));
   if(token===id&&!playing)wave(samples);
  }catch{} // Validation and playback show their own feedback.
 },190);
}
function wave(pcm,frac=0){
 ctx.clearRect(0,0,900,76);let n=150;
 for(let j=0;j<n;j++){
  let h=0;
  if(pcm){const len=pcm.length/n;for(let k=Math.floor(len*j);k<len*(j+1);k+=Math.max(1,Math.floor(len/350)))h=Math.max(h,Math.abs(pcm[k]||0))}
  let a=pcm?Math.min(37,Math.max(2,Math.sqrt(h/30200)*36)):2;
  ctx.fillStyle=pcm?(j/n<frac?'#c52a20':'#bc9347'):'#d4c4a5';if(pcm||j%3===0)ctx.fillRect(j*6,38-a,pcm?4:6,2*a);
 }
}
const allButton=$('all'),allLabel=allButton.innerHTML;
function stopControl(on,sequence=false){
 $('stopTop').hidden=!on||sequence;
 on=on&&sequence;
 if(on===allButton.classList.contains('is-playing'))return;
 allButton.classList.toggle('is-playing',on);
 allButton.innerHTML=on?'<span class="square" aria-hidden="true"></span>再生を停止':allLabel;
}
const onSmall=matchMedia('(max-width:780px)');
const playHolder=document.querySelector('.playHolder');
function dock(){
 const box=playHolder.getBoundingClientRect();
 const mobile=onSmall.matches&&(box.bottom<0 || box.bottom>innerHeight);
 document.querySelector('.play').classList.toggle('docked',mobile);
 const mode=mobile&&playing?'stop':'play';
 if($('by').dataset.mode===mode)return;
 $('by').dataset.mode=mode;
 $('by').innerHTML=mobile&&playing?'<span class="square"></span>停止':'<svg><use href="#tri"/></svg>この声を聴く';
}
let dockFrame=0;
function refreshDock(){
 if(!dockFrame)dockFrame=requestAnimationFrame(()=>{dockFrame=0;dock()});
}
addEventListener('scroll',refreshDock,{passive:true});
if(window.ResizeObserver)new ResizeObserver(refreshDock).observe($('listen'));
addEventListener('resize',dock);
function cancel(keepPreview=false){
 clearTimeout(previewTimer);highlights(-1);++token;cancelVoice();cancelAnimationFrame(frame);playing=false;
 if(keepPreview!==true)$('wavNotice').querySelector('audio')?.pause();
 if(source){source.onended=null;source.stop();source.disconnect();source=null}
 if(stopped)stopped();stopped=null;stopControl(false);stop.disabled=true;prog.value=0;face(current);dock()
}
function halt(){cancel();say('停止しました');wave(last)}
stop.onclick=$('stopTop').onclick=halt;
async function play(mode){
 if(!reading||!validSeed())return;
 cancel();clearFile();last=null;wave();const id=token, r=clean(current);
 const arr=mode==='all'?cast.map((_,k)=>original(k)):mode==='compare'?[original(r.base),r]:[r];
 const requestedPlayback=mode==='main';
 const baseReading=mode==='main'||mode==='export'?reading:kotonePreview(reading),short=baseReading!==reading;
 playing=true;stopControl(true,mode==='all');stop.disabled=false;dock();
 try{
  if(mode!=='export'){
   audioContext=await resumeAudio(audioContext);if(id!==token)return;
   if(!audioContext){
    if(mode!=='main')throw Error('再生できません。「WAV保存」から音声を作成できます。');
    mode='export';
   }
  }
  for(let j=0;j<arr.length;j++){
   let x=arr[j],what=mode==='all'?(j+1)+' / '+cast.length:mode==='compare'?(j?'いまの声':'元の声'):'試聴';
   const s=signature&&mode==='all'?cast[x.base].line:baseReading;
   const label=what+(short&&!(mode==='all'&&signature)?'・冒頭':'');face(x,label);
   if(mode==='all') highlights(x.base);say(label+'　合成中');prog.value=0;
   const pcm=await synthesize(0,s,x.seed,x,(a,b,t)=>{if(id===token&&b>1){prog.value=t;say(label+'　合成中 '+a+'/'+b)}});
   if(id!==token)return;
   if(mode==='main'||mode==='export'){prepareFile(pcm,'Voice-'+x.seed);last=pcm}
   if(mode==='export'){
    playing=false;stopControl(false);stop.disabled=true;prog.value=0;wave(pcm);face(current);dock();
    say('WAV作成完了　'+(pcm.length/16000).toFixed(2)+' 秒');
    await exportFile(wavBlob,save.download,'WAV音声','wavNotice',requestedPlayback);
    return;
   }
   if(mode!=='all')cards[character(x)].classList.add('singing');
   const audio=audioContext.createBuffer(1,pcm.length,16000),ch=audio.getChannelData(0);
   for(let k=0;k<pcm.length;k++)ch[k]=pcm[k]/32768;
   source=audioContext.createBufferSource();source.buffer=audio;source.connect(audioContext.destination);
   const start=audioContext.currentTime;let lastT=-1;say(label+'　再生中');
   await new Promise(resolve=>{
    stopped=resolve;
    source.onended=()=>{if(id!==token)return;cancelAnimationFrame(frame);source.disconnect();source=null;wave(pcm,1);avatar(x);cards[character(x)].classList.remove('singing');prog.value=1;resolve()};
    source.start();
    const loop=()=>{
     if(id!==token)return;let t=audioContext.currentTime-start;
     if(t-lastT>.05){lastT=t;const z=Math.min(1,t/audio.duration);
      prog.value=z;wave(pcm,z);
      let sum=0;const k=t*16000|0;for(let a=k;a<Math.min(pcm.length,k+590);a+=2)sum+=Math.abs(pcm[a]);
      avatar(x,Math.min(4,Math.floor(sum/120000)),t%3.3>3.19);
     }frame=requestAnimationFrame(loop)
    };loop();
   });if(id!==token)return;stopped=null;
   if(j+1<arr.length){await new Promise(resolve=>setTimeout(resolve,220));if(id!==token)return}
  }
  highlights(-1);playing=false;stopControl(false);stop.disabled=true;face(current);dock();
  say(mode==='main'?'再生完了　'+(last.length/16000).toFixed(2)+' 秒':(short?'冒頭の':'')+'試聴が終わりました。');
 }catch(e){if(id===token){cancel();say(/[ぁ-龯]/.test(e.message)?e.message:'ファイルを保存してChromeまたはEdgeで開いてください。',true)}}
}
$('by').onclick=()=>playing&&document.querySelector('.play').classList.contains('docked')?halt():play('main');
$('all').onclick=()=>allButton.classList.contains('is-playing')?halt():play('all');$('compare').onclick=()=>play('compare');
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
function roll(full){
 let r={...current};r.seed=(current.seed+rnd(1,9998)-1)%9999+1;
 if(full){r.other=(r.base+rnd(1,cast.length-1))%cast.length;r.mix=rnd(10,76);r.pitch=rnd(-3,3);r.res=rnd(-10,10);r.speed=rnd(82,116);r.color=rnd(-85,80);r.expression=rnd(63,138)}
 change(r);play('lot')
}
$('draw').onclick=()=>roll(false);$('random').onclick=()=>roll(true);
function list(){
 const root=$('list');root.replaceChildren();
 for(const r of favorites){
  const div=document.createElement('div');root.append(div);
  const b=btn('',div),del=btn('×',div);
  label(div,(en,t)=>{
   const n=title(r,t)+' · '+r.seed;b.title=b.textContent=n;
   del.setAttribute('aria-label',en?'Remove '+n+' from favorites':n+'をお気に入りから外す');
  });
  b.onclick=()=>{change(r);voiceInfo(r);play('lot')};
  del.onclick=()=>{favorites=favorites.filter(x=>x!==r);list();info('お気に入りから外しました。');saveLocal()};
 }
}
$('pin').onclick=()=>{
 const r=clean(current);
 if(favorites.some(x=>JSON.stringify(x)===JSON.stringify(r))){info('同じ設定を保存済みです。');return}
 if(favorites.length>=24){info('お気に入りは24件までです。ファイルにも保存できます。',true);return}
 favorites.unshift(r);list();voiceInfo(r,true);saveLocal();
};
// Keep user activation intact for the native picker. No downloads after cancellation.
// WebViews can block a download even when the download attribute exists.
const inApp=/Line\/|FBAN|FBAV|Instagram|; wv\)|Twitter/i.test(navigator.userAgent);
const touchUI=()=>inApp||navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches;
if(inApp)for(const hint of document.querySelectorAll('.appHint'))hint.hidden=false;
async function resumeAudio(context){
 let timer;
 try{
  if(!context||context.state==='closed')context=new (window.AudioContext||window.webkitAudioContext)();
  await Promise.race([context.resume(),new Promise(resolve=>{timer=setTimeout(resolve,1800)})]);
  if(context.state==='running')return context;
 }catch{}finally{clearTimeout(timer)}
 try{context?.close().catch(()=>{})}catch{}
 return null;
}
const saveNotes={};
function shareable(blob,name){
 try{
  if(!window.isSecureContext||!navigator.share||!navigator.canShare)return;
  const files=[new File([blob],name,{type:blob.type})];
  if(navigator.canShare({files}))return files;
 }catch{} // A browser may reject an individual extension or MIME type.
}
function offerFile(blob,name,id,note,manual,attempt){
 const el=$(id),actions=document.createElement('div'),status=document.createElement('div');
 actions.className='actions';
 const files=shareable(blob,name);
 if(files){
  const share=btn('共有・保存',actions);
  share.onclick=async()=>{
   if(share.disabled)return;
   share.disabled=true;status.textContent='';
   try{
    // The tap must directly trigger the system sheet, even after long synthesis.
    await navigator.share({files});
   }catch(e){
    status.textContent=e?.name==='AbortError'?'共有をキャンセルしました。':'共有できませんでした。ダウンロードをお試しください。';
   }finally{share.disabled=false}
  };
 }
 const a=document.createElement('a');
 a.href=note.url=URL.createObjectURL(blob);a.download=name;
 a.textContent=manual?'ダウンロード':attempt?'もう一度ダウンロード':'別の方法でダウンロード';
 actions.append(a);el.append(actions,status);
 if(manual){
  if(blob.type==='audio/wav'){
   const audio=document.createElement('audio');audio.controls=true;audio.preload='metadata';audio.src=a.href;
   audio.onplay=()=>{
    if(id==='wavNotice'&&playing)cancel(true);
    if(id==='benchNotice')window.dispatchEvent(new Event('kotone:preview'));
   };
   el.append(audio);
  }
  const help=document.createElement('div');help.className='help';
  help.textContent='保存できないときは、入力文を控えてSafariかChromeで開き直してください。';
  el.append(help);
  el.scrollIntoView({block:'nearest'});
 }else if(attempt)a.click();
}

function clearSaveMessage(id){
 const note=saveNotes[id];
 if(note?.url){
  $(id).querySelector('audio')?.pause();
  const url=note.url;setTimeout(()=>URL.revokeObjectURL(url),60000);
 }
 delete saveNotes[id];$(id).replaceChildren();
}
function nativePicker(){return window.isSecureContext&&typeof window.showSaveFilePicker==='function'}
async function exportFile(blob,name,description,id,preview=false){
 if(saveNotes[id]?.busy)return;
 clearSaveMessage(id);
 const el=$(id),note=saveNotes[id]={busy:true};
 const message=s=>{if(note===saveNotes[id])el.textContent=s};
 const fallback=(attempt)=>{
  if(note!==saveNotes[id])return;
  const manual=preview||touchUI();
  if(!manual)message(attempt?'ダウンロード一覧をご確認ください。':'保存できませんでした。');
  try{
   offerFile(blob,name,id,note,manual,attempt)
  }catch{message('ファイルを作成できませんでした。ブラウザの保存設定をご確認ください。')}
 };
 let stream;
 try{
  if(preview||touchUI()||!nativePicker()){fallback(true);return}
  const ext=name.slice(name.lastIndexOf('.'));
  const handle=await window.showSaveFilePicker({suggestedName:name,
    types:[{description:window.kotoneLabel(description),accept:{[blob.type]:[ext]}}]});
  stream=await handle.createWritable();
  await stream.write(blob);
  await stream.close();
  message(description+'を保存しました。');
 }catch(err){
  if(stream)try{await stream.abort()}catch{}
  if(!stream&&err?.name==='AbortError')message('保存をキャンセルしました。');
  else fallback(false);
 }finally{note.busy=false}
}
window.kotoneFiles={resumeAudio,clearSaveMessage,exportFile,touchUI};
$('makeWav').onclick=()=>{if(!saveNotes.wavNotice?.busy)play('export')};
save.onclick=e=>{
 if(e.defaultPrevented||!wavBlob||(!touchUI()&&!nativePicker())||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();exportFile(wavBlob,save.download,'WAV音声','wavNotice');
};
$('json').onclick=()=>{
 const r=clean(current),name=title(r).replace(/[\\/:*?"<>|\x00-\x1f]/g,'_');
 const file=new Blob([JSON.stringify(r,null,2)+'\n'],{type:'application/json'});
 info('声ファイルには名前と声の設定が入ります。入力文は含まれません。');
 exportFile(file,'Kotone-'+name+'-'+r.seed+'.json','声の設定','voiceNotice')
};
$('kit').onclick=async()=>{
 if(!validSeed()||saveNotes.voiceNotice?.busy)return;
 cancel();
 try{
  const file=await window.kotoneKit(header(current));
  info('ZIPを展開したら README.md を開いてください。名前と入力文は含みません。');
  await exportFile(file,'Kotone-Voice-Kit.zip','モデル一式','voiceNotice');
 }catch{
  info('モデル一式を作成できませんでした。声ファイルを保存してから再度お試しください。',true);
 }
};
$('header').onclick=()=>{
 cancel();
 const file=new Blob([header(current)],{type:'text/plain'});
 info('汎用 C++ 版の cpp/KotoneVoice.h と差し替えて再ビルドします。初めての方は「モデル一式を保存（ZIP）」が便利です。');
 exportFile(file,'KotoneVoice.h','M5用ヘッダー','voiceNotice')
};
$('code').onfocus=()=>$('code').select();
$('code').oninput=()=>{$('code').setAttribute('aria-invalid','false')};
$('code').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter')$('useCode').click()};
$('copyCode').onclick=async()=>{
 const box=$('code');box.focus();box.select();
 try{await navigator.clipboard.writeText(box.value);info('声コードをコピーしました。名前や文章は入りません。')}
 catch{box.focus();box.select();info('コードを選択しました。コピーして共有できます。')}
};
$('useCode').onclick=()=>{
 try{const x=KotoneRecipe.decode($('code').value);change(x);info('声コードを適用しました。');if(reading)play('lot')}
 catch{$('code').setAttribute('aria-invalid','true');info('声コードを確認してください。K6から始まるコードを貼り付けます。',true)}
};
$('cppShow').onclick=()=>{
 cancel();const box=$('cppText');box.value=header(current);box.hidden=false;box.focus();box.select();say('M5用コードを表示しました。');
};
$('open').onclick=()=>$('file').click();
$('file').onchange=async e=>{
 let f=e.target.files[0];e.target.value='';if(!f)return;
 try{
  if(f.size>8192)throw Error();
  const x=clean(JSON.parse((await f.text()).replace(/^\uFEFF/,'')));
  change(x);voiceInfo(x);
 }catch{info('読み込めません。6人版で保存した声ファイル（JSON）を選んでください。',true)}
};
document.addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Escape'&&playing)halt();if(e.target===words&&(e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();$('by').click()}});
window.addEventListener('pagehide',e=>{cancel();if(!e.persisted)clearFile()});
loadCast();list();update();


// Only a validated voice recipe is shared. Never expose a local path, query, name or text.
// The single-file edition carries the same guide as the hosted edition.
const embeddedGuide=$('embeddedGuide');
if(embeddedGuide){
 $('bookLink').hidden=false;
 let link='';
 for(const guide of document.querySelectorAll('a[href="docs/guide.html"]')){
  guide.target='_blank';
  guide.rel='noopener noreferrer';
  guide.addEventListener('click',()=>{
   if(!link)link=URL.createObjectURL(new Blob([Uint8Array.from(atob(embeddedGuide.textContent),c=>c.charCodeAt(0))],{type:'text/html;charset=utf-8'}));
   guide.href=link+'#lang='+document.documentElement.lang;
  });
 }
}else if(location.protocol==='file:' && location.pathname.endsWith('/index.html')){
 $('bookLink').hidden=false;
}
if(location.protocol==='https:' || (location.protocol==='http:' && ['localhost','127.0.0.1'].includes(location.hostname))){
 $('linkTools').hidden=false;
 $('bookLink').hidden=false;
 $('shareVoice').onclick=async()=>{
  if(!validSeed())return;
  const link=location.origin+location.pathname+(document.documentElement.lang==='en'?'?lang=en':'')+'#voice='+KotoneRecipe.encode(current);
  try{
   await navigator.clipboard.writeText(link);
   info('この声のリンクをコピーしました。名前や入力文は入りません。');
  }catch{
   const box=$('linkFallback');box.value=link;box.hidden=false;box.focus();box.select();
   info('リンクを選択しました。コピーして共有できます。');
  }
 };
}
function openSharedVoice(){
 if(!location.hash.startsWith('#voice='))return;
 try{
  if(location.hash.length>48)throw Error();
  const x=KotoneRecipe.decode(location.hash.slice(7));
  change(x);say('共有された声です。「この声を聴く」を押してください。');
 }catch{say('リンクの声コードを確認してください。')}
}
window.addEventListener('hashchange',openSharedVoice);
window.addEventListener('kotone:leave',cancel);
openSharedVoice();
