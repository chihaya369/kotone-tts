// Localize the UI only. Keep synthesis input, profile edits and exported recipes intact.
(()=>{
'use strict';
const english=%english%;
const button=document.getElementById('language');
const roots=['portals','studioView','lab','diagrams'].map(id=>document.getElementById(id));
const storageKey='kotone.language';
const originalTitle=document.title;
const attrs=['title','aria-label','placeholder'];
const sources=new WeakMap();
const word=s=>Object.hasOwn(english,s)?english[s]:s;
const names=s=>s.split(' × ').map(word).join(' × ');
function translate(s){
 if(Object.hasOwn(english,s))return english[s];
 if(s.startsWith('読み　'))return 'Reading　'+s.slice(3);
 if(s.startsWith('この端末　'))return s.replace('この端末　','On this device　').replace('実時間の ','').replace(' 倍','× real time');
 if(s.includes('/ 2,000字'))return s.replace('字',' characters').replace('区間',' segments');
 if(s.endsWith(' 半音'))return s.replace(' 半音',' st');
 if(s.endsWith('を保存しました。'))return word(s.slice(0,-8))+' saved.';
 if(s.endsWith('をお気に入りから外す'))return 'Remove '+s.split('をお気に入りから外す')[0]+' from favorites';
 if(s.endsWith('のつくも神'))return s.slice(0,-5)+' spirit';
 if(s.startsWith('「')){
  if(s.includes('」の読みがわかりません'))return 'Unknown reading for “'+s.slice(1,s.indexOf('」の読み'))+'”. Try kana or add a reading like 地名《ちめい》.';
  return s.replace(/^「(.+)」(?:の設定)?を開きました。$/,(_,n)=>'Opened “'+names(n)+'”.')
          .replace(/^「(.+)」をお気に入りに追加しました。$/,(_,n)=>'Added “'+names(n)+'” to favorites.');
 }
 if(s.includes('　「'))return s.replace(/^(.+?)　「/,(_,n)=>word(n)+'　「');
 if(s.split('　').length===3&&/(女の子|女性|男性|男の子)/.test(s)){
  const play=s.endsWith('を聴く');
  return (play?'Play ':'')+s.replace(/を聴く$/,'').split('　').map(translate).join(' · ');
 }
 if(/^(試聴|元の声|いまの声|\d+ \/ \d+|再生完了|WAV作成完了)/.test(s))
  return s.replace('試聴','Preview').replace('元の声','Original').replace('いまの声','Edited')
   .replace('・冒頭',' (start)').replace('　·　シード',' · Seed').replace('　合成中',' · Synthesizing')
   .replace('　再生中',' · Playing').replace('再生完了','Finished').replace('WAV作成完了','WAV ready').replace(' 秒',' s');
 return s.replace(/^(.+?)( \d+%| · \d+)?$/,(_,n,suffix)=>names(n)+(suffix||''));
}
// Each label keeps its own source so repeated switches also restore dynamic messages.
function localize(node,key,value,write){
 const record=sources.get(node)||{};
 const old=record[key];
 if(old&&old.en===value){
  if(!active)write(old.ja);
  return;
 }
 if(!active||!/[ぁ-龥]/.test(value))return;
 const en=value.replace(/\S(?:[\s\S]*\S)?/,translate);
 if(en!==value){
  record[key]={ja:value,en};
  sources.set(node,record);
  write(en);
 }
}
function visit(node){
 if(node.nodeType===3){
  localize(node,'text',node.data,v=>node.data=v);
  return;
 }
 if(node.nodeType!==1||node.matches('svg,script,style,pre,noscript,#language,[data-literal]'))return;
 attributes(node);
 if(node.matches('textarea,#quote'))return;
 for(const child of node.childNodes)visit(child);
}
function attributes(el){
 for(const attr of attrs)if(el.hasAttribute(attr))
  localize(el,attr,el.getAttribute(attr),v=>el.setAttribute(attr,v));
}
// The editor and benchmark replace their status text during playback.
const observer=new MutationObserver(records=>{
 for(const r of records){
  if(r.target.closest('[data-literal],textarea,#quote,svg'))continue;
  if(r.type==='attributes')attributes(r.target);
  else for(const node of r.addedNodes)visit(node);
 }
});
let active=false;
const compact=matchMedia('(max-width:490px)');
function portalLabels(){
 const labels=active?['Studio','Research & Hardware','Audio guide']:['音声スタジオ','研究・電子工作','音声付き図解'];
 const short=active?['Studio','Research','Guide']:['スタジオ','研究・工作','図解'];
 ['toStudio','toLab','bookLink'].forEach((id,i)=>{
  const a=document.getElementById(id);
  a.setAttribute('aria-label',labels[i]);
  a.lastChild.data=(compact.matches?short:labels)[i];
 });
}
compact.addEventListener('change',portalLabels);
window.kotoneLabel=s=>active?word(s):s;
function setLanguage(lang){
 observer.disconnect();
 active=lang==='en';
 document.documentElement.lang=active?'en':'ja';
 document.title=window.kotoneLabel(originalTitle);
 for(const a of document.querySelectorAll('a[href^="https://github.com/chihaya369/kotone-tts"]'))
  a.hash=active?'english':'';
 for(const a of document.querySelectorAll('#papers a[href$=".md"],#papers a[data-doc]')){
  a.dataset.doc ||= a.getAttribute('href');
  const doc=a.dataset.doc;
  a.href=/^https?:$/.test(location.protocol)?'https://github.com/chihaya369/kotone-tts/blob/main/'+doc+(active?'#english':''):doc;
 }
 portalLabels();
 window.dispatchEvent(new Event('kotone:language'));
 button.lang=active?'ja':'en';
 button.textContent=active?'日本語':'English';
 for(const node of document.querySelectorAll('[data-literal]'))node.renderLabel?.();
 for(const root of roots){
  visit(root);
  if(active)observer.observe(root,{subtree:true,childList:true,attributeFilter:attrs});
 }
}
button.onclick=()=>{
 const lang=active?'ja':'en';
 setLanguage(lang);
 try{localStorage.setItem(storageKey,lang)}catch{}
 try{
  const url=new URL(location.href);
  url.searchParams.set('lang',lang);
  history.replaceState(history.state,'',url);
 }catch{} // Some browsers restrict history changes for local files.
};
let lang=new URLSearchParams(location.search).get('lang');
if(lang!=='ja'&&lang!=='en')try{lang=localStorage.getItem(storageKey)}catch{}
setLanguage(lang);
if(location.hash==='#about'){
 const about=document.getElementById('about');
 about.open=true;
 about.scrollIntoView();
}
})();
