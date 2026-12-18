// All numeric parameters are bounded before use. No user-supplied C++ or audio.
(function (root) {
'use strict';
const ranges={base:[0,5],other:[0,5],mix:[0,100],pitch:[-5,5],res:[-12,12],color:[-100,100],speed:[75,125],expression:[35,150],seed:[1,9999]};
function clean(x){
 if(!x||typeof x!=='object'||x.format!=='KotoneNano-Tsukumo/1'||typeof x.name!=='string'||x.name.length>32||/[\x00-\x1f\u007f]/.test(x.name))throw Error('Kotone Nano 6人版の声ファイルを選んでください。');
 const r={format:x.format,name:x.name.trim()};
 for(const [k,[min,max]] of Object.entries(ranges)){
  if(!Number.isInteger(x[k])||x[k]<min||x[k]>max)throw Error('声の設定値が範囲外です。');
  r[k]=x[k];
 }
 if(r.base===r.other)throw Error('混ぜる声を変えてください。');return r;
}
const original=(base=0,seed=4609)=>clean({format:'KotoneNano-Tsukumo/1',base,other:base===0?1:0,mix:0,pitch:0,res:0,color:0,speed:100,expression:100,seed,name:''});
function view(api,p){
 if(!p)throw Error('声データがありません。');
 let b=api.memory.buffer;
 return {coeff:new Float32Array(b,p,644),contour:new Uint8Array(b,p+2576,78),timing:new Uint8Array(b,p+2654,30),tint:new Float32Array(b,p+2684,3)};
}
function applyRecipe(api,input){
 const x=clean(input), t=x.mix*.01, l=1-t;
 const a=view(api,api.profile(x.base)),b=view(api,api.profile(x.other));
 api.voice(x.base);
 const dst=view(api,api.draft());
 // Interpolate parameters of the shared network, not pre-rendered waveforms.
 for(let i=0;i<644;i++)dst.coeff[i]=l*a.coeff[i]+t*b.coeff[i];
 const weighted=(left,right)=>t===0?left:t===1?right:Math.exp(l*Math.log(left)+t*Math.log(right));
 dst.coeff[640]=Math.min(510,Math.max(91,weighted(a.coeff[640],b.coeff[640])*2**(x.pitch/12)));
 dst.coeff[641]=Math.min(1.52,dst.coeff[641]*x.expression/100);
 dst.coeff[642]=dst.coeff[642]*100/x.speed;
 const ad=l*a.tint[2],bd=t*b.tint[2],total=ad+bd;
 for(let i=0;i<78;i++)dst.contour[i]=total===0?0:Math.round((ad*a.contour[i]+bd*b.contour[i])/total);
 for(let i=0;i<30;i++)dst.timing[i]=Math.round(l*a.timing[i]+t*b.timing[i]);
 dst.tint.set([1+x.res*.01,x.color*.01,total]);
 api.seed(x.seed);return dst;
}
function header(input){
 const r=clean(input),api=root.kotoneAPI(),d=applyRecipe(api,r);
 const decimal=x=>x.toExponential(9)+'f',array=(v,fn=String)=>{
  let s='{\n';for(let j=0;j<v.length;j+=8)s+='  '+Array.from(v.subarray(j,j+8),fn).join(', ')+',\n';return s+'}';
 };
 const list=[];
 for(let j=0;j<640;j+=80)list.push(array(d.coeff.subarray(j,j+80),decimal));
 list.push(...Array.from(d.coeff.subarray(640),decimal),array(d.contour),array(d.timing),...Array.from(d.tint,decimal));
 return '#pragma once\n// SPDX-License-Identifier: MIT\n/*\nMIT License\n\nCopyright (c) 2026 chihaya369 and Kotone-TTS contributors\n\nPermission is hereby granted, free of charge, to any person obtaining a copy\nof this software and associated documentation files (the "Software"), to deal\nin the Software without restriction, including without limitation the rights\nto use, copy, modify, merge, publish, distribute, sublicense, and/or sell\ncopies of the Software, and to permit persons to whom the Software is\nfurnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all\ncopies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR\nIMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,\nFITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE\nAUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER\nLIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,\nOUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE\nSOFTWARE.\n*/\n// Kotone Nano Tsukumo 1, single profile. Replace cpp/KotoneVoice.h then rebuild all.\n#define KOTONE_OVERRIDE 1\nconstexpr unsigned KOTONE_SEED='+r.seed+'u;\nconstexpr unsigned KOTONE_VOICE=0u;\ntemplate<class Speaker> constexpr Speaker kotoneCustomVoice(){\n return Speaker{\n'+list.join(',\n')+'\n };\n}\n';
}
// Fixed-width, versioned mixed-radix encoding. No free text is stored.
const alphabet='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
function check(s){
 let c=0;
 for(const a of s)c=(c*33+alphabet.indexOf(a)+1)%1021;
 return alphabet[c>>5]+alphabet[c&31]
}
const fields=Object.keys(ranges);
function encode(input){
 const r=clean(input);let n=0n;
 for(const k of fields){const [min,max]=ranges[k];n=n*BigInt(max-min+1)+BigInt(r[k]-min)}
 let s='';
 for(let i=0;i<12;i++){s=alphabet[Number(n%32n)]+s;n/=32n}
 if(n!==0n)throw Error('コードを作成できません。');
 return 'K6-'+(s+check(s)).match(/.{1,5}/g).join('-')
}
function decode(text){
 const str=String(text).normalize('NFKC').toUpperCase().replace(/[\sー−‐–—-]/g,'').replace(/O/g,'0').replace(/[IL]/g,'1');
 const s=str.slice(2,14);
 if(!str.startsWith('K6')||str.length!==16||Array.from(s).some(c=>!alphabet.includes(c))||check(s)!==str.slice(14))throw Error('声コードを確認してください。');
 let n=0n;for(const c of s)n=n*32n+BigInt(alphabet.indexOf(c));
 const r=original();
 for(const k of fields.slice().reverse()){const [min,max]=ranges[k],q=BigInt(max-min+1);r[k]=Number(n%q)+min;n/=q}
 if(n!==0n)throw Error('声コードの形式が違います。');return clean(r)
}
Object.assign(root,{applyRecipe,KotoneRecipe:{clean,original,header,encode,decode}});
})(window);
