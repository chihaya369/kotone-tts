function blend(base,target,f){
 let a=parseInt(base.slice(1),16),b=parseInt(target.slice(1),16);
 return '#'+[16,8,0].map(s=>Math.round((a>>s&255)*(1-f)+(b>>s&255)*f).toString(16).padStart(2,'0')).join('')
}
const hairs='352439 4e2c31 d57a44 453362 f1b352 745253 8b99bd a66439 42485f f8d373 3b2537 b3694c 28213a c2b6f1 454463 923349 b7473d c67a3b 89aace c8d6e6 37345a 493140 d0c4bf b64532 252545 882e5e d9ced0 bbc7d0 a3bace f6d688 402d64 c1dbe1 fff6e2'.split(' ');
function legacyPortrait(el,x,mood='happy',open=0,blink=false){
 const c=el.getContext('2d'),i=x.id,has=(...a)=>a.includes(i),a='#'+x.col.replace('#',''),hair='#'+hairs[i-1],edge='#1e1832',skin=has(24,28)?'#e8a97f':has(29)?'#d9eff8':has(33)?hair:'#ffdfbf',shadow=blend(hair,edge,.38),light=blend(hair,'#fff6e7',.32),coat=blend(a,'#ffffff',.22),gold='#ffc353',white='#fff6e6';
 c.clearRect(0,0,56,56);
 const b=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)},pair=(x,y,w,h,f)=>{b(x,y,w,h,f);b(56-x-w,y,w,h,f)},
 box=(x,y,w,h,f)=>{b(x+2,y,w-4,h,f);b(x,y+2,w,h-4,f);b(x+1,y+1,w-2,h-2,f)},
 ring=(x,y,w,h,f)=>{box(x,y,w,h,edge);box(x+1,y+1,w-2,h-2,f)},
 flower=(x,y,f)=>{b(x-1,y-3,3,7,f);b(x-3,y-1,7,3,f);b(x-1,y-1,3,3,gold)};
 box(10,51,36,4,'#0d0d2977');
 if(!has(33)){
 if(has(1,2,5,6,7,9,10,12,13,14,16,17,26,31))ring(8,19,40,29,shadow);
 pair(17,47,9,6,edge);pair(18,49,7,2,shadow);
 ring(15,34,26,16,a);pair(16,39,5,9,coat);pair(14,42,5,5,edge);pair(15,43,4,3,skin);
 b(22,37,12,4,white);b(24,41,8,2,white);b(26,43,4,3,gold);
 if(has(1,5,11,13)){b(17,40,22,7,white);b(17,45,22,3,a);b(24,44,8,3,gold)}
 if(has(15,22,23)){b(26,41,4,7,edge);pair(23,41,4,3,gold)}
 if(has(31,16)){b(18,42,20,6,edge);pair(19,40,4,4,gold);b(26,41,4,4,'#f5504d')}
 if(has(2,17,26,27)){for(let m of (has(2)?[3,41]:[36])){ring(m,9,12,15,hair);box(m+2,11,6,3,light)}}
 if(has(5,7)){for(let j=0;j<15;j++){pair(8+(j>>2),2+j,3+j,1,edge);if(j>2)pair(10+(j>>2),2+j,j-1,1,j>7?'#ee9388':hair)}}
 if(has(18)){pair(5,11,10,18,edge);pair(6,12,8,16,shadow)}
 ring(10,11,36,25,shadow);ring(14,8,28,16,hair);box(11,13,34,18,hair);box(13,19,30,19,edge);b(16,37,24,2,edge);b(19,39,18,1,edge);
 box(14,20,28,17,skin);b(17,36,22,2,skin);b(20,38,16,1,skin);
 pair(11,23,4,7,shadow);
 if(!has(28)){b(14,17,28,4,hair);b(15,19,4,5,hair);b(37,19,4,4,hair);
 if(has(9,15,20,21,22,23,26,27,31)){for(let k=0;k<5;k++)b(21+k*2,19+k,12-k*2,1,hair)}
 else if(has(4,7,13,16,25))b(16,20,24,3,hair);
 else {b(20,18,6,5,hair);b(28,18,7,4,hair);b(31,21,3,3,hair)}
 b(15,15,4,2,light);b(19,13,5,2,light);b(37,15,3,2,light)
 }else{box(17,10,22,17,skin)}
 if(has(1,13,26)){flower(40,17,'#e54156');flower(43,12,'#fff6e6');b(42,21,1,7,gold)}
 if(has(31)){for(let j=0;j<12;j++){let dx=7+(j*j/20|0);pair(dx,3+j,3+Math.min(j,5),1,edge);if(j>1)pair(dx+1,3+j,1+Math.min(j,5),1,has(31)?gold:'#fa658a')}}
 if(has(2)){
 ring(21,2,14,9,edge);b(22,6,12,3,'#c02817');b(26,5,4,5,gold);
 pair(8,18,3,18,white);pair(7,23,5,5,a);pair(7,32,5,5,a);
 pair(8,15,4,4,gold);b(18,43,20,4,white);b(22,42,12,2,gold);
 }
 if(has(6,8)){for(let j=0;j<5;j++){let v=6+Math.abs(j-2)*2;ring(10+j*7,v,9,9,white)}b(12,13,32,3,white);b(13,16,30,1,shadow)}
 if(has(10,16,31)){b(21,6,3,6,gold);b(26,4,4,7,gold);b(32,6,3,6,gold);b(21,9,14,4,gold);b(27,9,2,3,'#ed5256')}
 if(has(14)){box(9,5,31,9,a);b(7,9,7,8,a);box(10,11,34,4,white);box(5,15,7,6,white)}
 if(has(18,24,25,29,32)){b(10,14,36,4,a);b(11,16,34,1,coat);if(has(25,29)){b(22,13,12,6,white);b(26,14,4,4,a)}}
 if(has(21,29)){pair(7,20,6,11,edge);pair(8,21,4,9,coat);pair(9,21,2,6,'#86f9fa')}
 if(has(30)){box(17,1,22,5,gold);box(20,2,16,2,'#615289');pair(8,35,6,7,white)}
 if(has(32)){pair(15,12,10,7,edge);pair(16,13,8,5,'#4bc8cb');pair(17,13,3,2,white)}
 }else{ring(6,16,44,33,hair);box(12,13,32,11,hair);box(20,10,16,8,white);flower(37,14,'#f696ad')}
 const eye=blend(a,edge,.45),joy=mood==='cheerful',closed=blink||joy||mood==='sleepy',worry=mood==='worried';
 if(has(31,24,16)||worry||mood==='proud'){pair(17,worry?24:23,4,1,edge);pair(21,worry?23:24,3,1,edge)}
 if(closed){pair(18,joy?27:29,6,1,edge);if(joy){pair(17,28,1,2,edge);pair(24,28,1,2,edge)}}
 else{let y=mood==='cool'?28:26;pair(18,y,5,32-y,edge);pair(19,y+2,3,31-y,eye);pair(19,y,2,2,'#fff');if(mood==='surprised')pair(17,25,7,1,edge)}
 pair(15,32,mood==='shy'?9:5,mood==='shy'?3:2,mood==='shy'?'#f37987':'#efab99');
 if(has(4,15,22,27,28)){pair(15,25,11,1,edge);pair(15,26,1,6,edge);pair(25,26,1,6,edge);pair(16,32,9,1,edge);b(26,27,4,1,edge)}
 if(has(23,28)){pair(20,33,7,2,shadow);pair(21,34,5,2,light)}
 if(has(25)){b(14,32,28,5,edge);b(17,37,22,2,edge)}
 if(open>0){b(25,33,6,open+1,edge);b(26,34,4,open,'#bb4f67');b(26,33+open,4,1,'#ff927d')}
 else if(mood==='surprised')b(27,33,2,3,edge);
 else {b(26,worry?34:35,4,1,edge);if(mood!=='cool')pair(25,worry?35:34,1,1,edge)}
}

// Pixel mascots drawn on the 56 x 56 speech canvas.
function charm(el,index,mood='happy',open=0,blink=false){
 const ctx=el.getContext('2d'),i=(index|0)>=0&&(index|0)<6?index|0:0;
 const [hair,low,glint,coat,deep,gem]=[
 ['#643446','#402337','#985162','#ef4639','#aa263a','#ffb236'],
 ['#68413c','#462c38','#a36b54','#4a9875','#26645c','#f5b848'],
 ['#474473','#282747','#827cb3','#8275bb','#4e428a','#ffc75b'],
 ['#993931','#5a222d','#e76a35','#f06123','#b63128','#ffead4'],
 ['#204252','#152a3b','#386d79','#28696d','#123346','#ffc359'],
 ['#9e552f','#5f3231','#dd8944','#e9a538','#b95526','#30a38b']
 ][i];
 const E='#301e32',W='#fff6df',G='#ffbf42',Y='#fff696',R='#e83e37',S=i===3?'#f6bb88':'#ffdfbc',B='#f99d88';
 ctx.clearRect(0,0,56,56);
 function b(x,y,w,h,c){if(w>0&&h>0){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}}
 function mirror(x,y,w,h,c){b(x,y,w,h,c);b(56-x-w,y,w,h,c)}
 function box(x,y,w,h,c,r=2){
   b(x,y+r,w,h-r*2,c);
   for(let k=0;k<r;k++){let j=r-k;b(x+j,y+k,w-2*j,1,c);b(x+j,y+h-k-1,w-2*j,1,c)}
 }
 function cap(x,y,w,h,c,r=2){box(x,y,w,h,E,r);box(x+1,y+1,w-2,h-2,c,Math.max(1,r-1))}
 function gleam(x,y,c){b(x,y-3,1,7,c);b(x-2,y,5,1,c);b(x-1,y-1,3,3,c)}
 function flower(x,y,c){b(x-1,y-4,3,9,c);b(x-4,y-1,9,3,c);b(x-3,y-3,2,2,c);b(x+2,y-3,2,2,c);b(x-3,y+2,2,2,c);b(x+2,y+2,2,2,c);b(x-1,y-1,3,3,G)}
 // Hair and silhouette
 box(9,51,38,4,'#35173924');
 if(i<=2){
  if(i===0){
   for(let x of [3,39]){cap(x,13,14,14,low,4);box(x+2,14,10,9,hair,3);b(x+4,15,5,2,glint);cap(x+2,22,10,9,coat);b(x+3,27,8,2,G)}
   mirror(7,29,6,10,low);mirror(7,33,3,8,hair)
  }else{
   cap(8,18,40,i===2?32:26,low,6);mirror(10,28,6,i===2?19:11,hair);mirror(11,34,2,4,glint);
   if(i===1){cap(6,12,14,13,hair,4);box(9,14,7,2,glint,1)}
   else{mirror(5,35,4,10,hair);mirror(3,41,4,4,low);mirror(6,45,6,2,glint)}
  }
 }else if(i===4){cap(38,14,12,15,low,4);box(39,16,8,6,hair,2);cap(41,25,7,5,G);b(43,30,6,9,low);b(47,34,4,8,hair)}
 else if(i===3){mirror(5,17,9,3,low);mirror(7,20,7,5,hair);mirror(5,28,7,4,low)}
 // Small kimono
 mirror(18,48,8,6,E);mirror(19,50,6,2,W);
 cap(16,36,24,16,deep,3);b(18,38,20,10,coat);
 mirror(19,47,2,4,coat);mirror(23,48,1,3,coat);
 for(let m=0;m<5;m++)mirror(20+m,39+m,5,2,W);
 b(17,45,22,4,E);b(18,45,20,3,gem);b(26,45,4,3,deep);
 mirror(12,38,8,12,E);mirror(13,39,6,9,coat);mirror(13,46,6,2,gem);mirror(12,40,6,5,E);mirror(13,41,4,3,S);
 if(i===2)gleam(36,46,Y);
 if(i===3){mirror(19,39,3,10,E);mirror(20,40,1,7,W);mirror(13,47,6,1,E)}
 // Head
 cap(9,10,38,29,low,6);box(11,10,34,25,hair,6);box(15,8,26,9,hair,4);
 mirror(9,27,5,7,E);mirror(10,28,4,5,S);
 box(12,18,32,22,E,5);box(13,19,30,20,S,5);b(18,38,20,2,E);b(21,38,14,1,S);
 mirror(12,20,3,11,hair);mirror(13,29,2,3,low);
 const bangs=[
 [8,7,4,6,5,4,3,5,5,4,7,8],
 [9,7,6,6,5,4,3,2,4,6,7,9],
 [9,7,7,7,6,7,7,7,7,6,7,9],
 [7,4,5,2,2,5,4,3,2,5,4,7],
 [9,7,4,2,4,5,6,7,9,7,7,9],
 [7,5,3,4,7,5,3,4,6,7,3,7]
 ][i];
 bangs.forEach((v,j)=>{b(10+3*j,16,3,v+1,low);b(10+3*j,15,3,v+1,hair)});
 mirror(12,16,5,2,glint);mirror(16,14,3,2,glint);
 // Expressions
 const shy=mood==='shy',closed=blink||mood==='sleepy'||mood==='cheerful';
 mirror(15,32,shy?7:5,2,B);mirror(16,32,1,1,'#ffcf9f');
 if(i===3||i===4||mood==='proud'){mirror(16,23,5,1,low);mirror(20,24,3,1,low)}
 if(closed){mirror(17,29,7,2,E);if(!blink)mirror(18,28,5,1,E)}
 else{
  let y=i===4?27:i===2?26:25;
  mirror(17,y,7,2,E);mirror(18,y+1,5,31-y,E);mirror(19,y+2,3,31-y,i===2?G:glint);
  mirror(18,y+1,2,2,W);mirror(21,30,1,1,W);
  if(i<3)mirror(16,y,2,1,E);
  if(i===2)mirror(15,25,3,1,low);
 }
 let o=Math.max(0,Math.min(4,open|0));
 if(o){b(25,33,6,o+1,E);b(26,34,4,o,'#b83b4d');b(26,33+o,4,1,'#ff8f84')}
 else if(i===4||mood==='cool')b(26,35,4,1,E);
 else if(mood==='surprised')box(26,33,4,4,E,1);
 else {mirror(25,34,1,1,E);b(26,35,4,1,E)}
 // Six tiny heirlooms
 if(i===0){
  cap(15,4,10,9,R);cap(31,4,10,9,R);mirror(17,6,5,2,'#ff9972');
  cap(25,0,6,5,G);b(27,2,2,2,E);
  cap(20,3,16,15,'#bb5a22',5);box(21,4,14,11,G,4);b(23,6,4,3,Y);
  b(20,10,16,3,E);b(20,10,16,1,Y);b(27,12,2,5,E);mirror(23,13,3,2,E);mirror(26,14,1,1,E);
  mirror(8,27,2,9,W);mirror(7,34,4,4,R);mirror(7,33,4,2,G);gleam(3,10,'#ec962d')
 }else if(i===1){
  cap(9,5,13,9,deep);b(10,6,10,3,coat);b(8,6,3,7,E);b(9,7,2,5,coat);
  b(35,8,7,7,E);b(40,5,5,8,E);b(41,4,6,4,E);b(42,5,4,2,coat);b(41,7,3,5,coat);b(37,9,5,4,coat);
  cap(18,5,20,12,deep,4);box(19,6,17,8,coat,3);cap(19,4,18,4,'#9ac476',1);cap(25,1,6,4,G,1);
  b(21,9,2,3,'#bee797');b(21,15,14,1,G);flower(40,19,'#fdebd4');b(39,23,2,5,G);
  b(46,1,2,2,W);b(48,3,2,3,W);b(47,6,2,2,W)
 }else if(i===2){
  cap(25,0,6,5,G);cap(20,3,16,15,'#e98b3e',2);b(23,5,10,10,'#ffe589');b(26,8,4,7,'#fffbc6');b(27,6,2,2,W);
  b(19,3,18,2,E);b(19,16,18,2,E);mirror(22,5,1,11,deep);mirror(24,5,1,11,'#c56c43');
  b(27,17,2,3,G);b(26,19,4,2,R);gleam(9,10,G);gleam(46,16,Y);gleam(49,36,G);
  mirror(12,33,2,5,G);mirror(11,37,4,3,Y)
 }else if(i===3){
  for(let j=0;j<9;j++){mirror(12+j,2+j,4,3,E);mirror(13+j,2+j,2,2,'#ffdf91')}
  cap(19,1,18,15,deep,4);b(20,7,16,6,R);mirror(21,8,2,5,G);mirror(25,10,1,4,E);
  cap(18,1,20,9,'#ffe6a1',3);b(22,2,12,1,W);b(22,7,12,1,'#cb7739');b(20,14,16,2,E);
  mirror(7,13,5,6,W);b(10,16,36,5,E);b(10,16,36,4,W);
  for(let j=0;j<8;j++)b(12+4*j,17,2,2,R);
  cap(25,15,6,6,R,2);b(46,10,5,9,W);b(49,8,4,6,R);b(49,18,5,3,R)
 }else if(i===4){
  cap(12,2,15,14,G,4);box(15,5,9,8,E,2);box(16,6,7,6,'#83bab0',2);
  b(24,7,21,5,E);b(25,8,19,3,G);b(26,8,17,1,Y);
  cap(35,2,5,7,G,1);cap(41,1,5,9,G,1);b(36,7,8,3,G);
  b(15,3,8,1,Y);b(13,6,1,5,Y);
  cap(17,14,5,5,G,1);b(19,19,1,5,G);b(18,21,3,2,Y);gleam(49,6,G)
 }else{
  cap(25,0,6,9,'#f49e33',1);b(26,1,2,6,Y);
  cap(15,5,26,8,gem,3);box(16,6,24,4,'#f8c44e',2);b(19,7,18,2,R);b(25,6,6,2,'#fded99');
  for(let y=0;y<8;y++){let x=16+y;b(x,11+y,56-2*x,1,E);b(x+2,11+y,52-2*x,1,[gem,gem,W,R,R,G,G,'#93512f'][y])}
  b(26,18,4,3,E);b(27,18,2,2,G);mirror(9,22,4,4,gem);mirror(9,22,4,1,W);gleam(47,11,G);
  mirror(12,37,5,3,gem);mirror(12,37,3,1,W)
 }
}

function portrait(el,c,...args){
 if(c.isOld)legacyPortrait(el,c,...args);else charm(el,c.index,...args)
}
