// Source layouts for the ten guide images and four square promotional graphics.
// Run from the project root. See GALLERY.md for tooling and review instructions.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),sharp=require('sharp');
const dir=path.join(__dirname,'..');
const square=process.argv.includes('--square');
const en=!square&&process.argv.includes('--en');
const translations=en?require('./figures-en.json'):{};
function caption(text){
  if(!en||!/[ぁ-龥]/.test(text))return text;
  if(translations[text])return translations[text];
  if(['今日は晴れです。','きょう<em>わ</em>はれです。'].includes(text))return text;
  throw Error('Missing English figure label: '+text);
}
const width=square?1200:1600, height=square?1200:1000;
const dst=path.join(dir,'build','art',square?'square':en?'images-en':'images');
fs.mkdirSync(dst,{recursive:true});
const html=fs.readFileSync(path.join(dir,'index.html'),'utf8');
const cast=JSON.parse(html.split('const cast=')[1].split('];')[0]+']');
const input={};
let pics=[];

// Render the checked-in Studio as a web app, in a separate offline browser.
async function capture(browser) {
  const ctx=await browser.newContext({viewport:{width:1200,height:980},offline:true,deviceScaleFactor:2});
  await ctx.route('https://demo.invalid/**',route=>route.fulfill({contentType:'text/html; charset=utf-8',body:html}));
  const p=await ctx.newPage();
  const url='https://demo.invalid/kotone-tts/'+(en?'?lang=en':'');
  await p.goto(url);
  await p.evaluate(()=>document.fonts.ready);
  pics=await p.locator('.persona canvas').evaluateAll(list=>list.map(c=>c.toDataURL()));
  if(pics.length!==6)throw Error('Expected six portraits');
  if(square){await ctx.close();return}
  const cap=async (selector,name)=>{input[name]=await p.locator(selector).screenshot({animations:'disabled'})};
  await p.locator('#examples button').first().click();
  await p.locator('#by').click();
  await p.locator('#save').waitFor();
  await p.waitForTimeout(960);
  await cap('.listen','listen');
  await p.goto(url+'#voice=K6-00DK1-SRGVS-TA6K');
  await p.reload();
  await p.locator('#nickname').fill(en?'Shizukanako':'しずかなこ');
  await p.locator('#nickname').blur();
  await cap('.tune','tune');
  await cap('.files','files');
  await ctx.close();
}

const red='#c52a20',black='#181613',gold='#ae853c',soft='#d6c49d';
const png=x=>'data:image/png;base64,'+x.toString('base64');
const css=`*{box-sizing:border-box}body{margin:0;color:${black};background:white;font:500 30px/1.55 "Noto Sans JP","Yu Gothic",sans-serif;font-feature-settings:'palt' 0;-webkit-font-smoothing:antialiased}
main{position:relative;overflow:hidden;width:${width}px;height:${height}px;background:white}
div,svg,img{position:absolute}div{white-space:nowrap}img{display:block}
b,strong{font-weight:750}em{font-style:normal;color:${red};font-weight:740}
.mn{font-family:"Noto Serif JP","Yu Mincho",serif;font-weight:730;letter-spacing:.05em}
.latin{font-family:Georgia,"Noto Serif JP",serif;font-weight:400} .mono{font-family:Consolas,monospace}
.inline{display:inline-block;vertical-align:middle} .chip{padding:2px 13px 5px;border-radius:5px;background:${black};color:white;font-weight:630}
`;
let screens=[];
const pos=(x,y,style='')=>`left:${x}px;top:${y}px;${style}`;
const box=(x,y,w,h,col,style='')=>`<div style="${pos(x,y,style)};width:${w}px;height:${h}px;background:${col}"></div>`;
const t=(x,y,z,s,style='',c='')=>`<div class="txt ${c}" style="${pos(x,y)}font-size:${z}px;${style}">${caption(s)}</div>`;
const m=(x,y,z,s,style='')=>t(x,y,z,s,style,'mn');
const mid=(x,y,w,z,s,style='',c='')=>t(x,y,z,s,`width:${w}px;text-align:center;${style}`,c);
const rule=(x,y,w,c=soft,h=1.6)=>box(x,y,w,h,c);
const svg=(x,y,w,h,d)=>`<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="${pos(x,y)}" xmlns="http://www.w3.org/2000/svg">${d}</svg>`;
const ico=(n,x,y,z,style='')=>`<img alt="${cast[n].name}" style="${pos(x,y)}width:${z}px;height:${z}px;image-rendering:pixelated;${style}" src="${pics[n]}">`;
const shot=(f,x,y,w,style='')=>`<img style="${pos(x,y)}width:${w}px;${style}" src="${png(input[f])}">`;
const dia=(x,y,w=11,c=gold)=>box(x-w/2,y-w/2,w,w,c,'transform:rotate(45deg)');
const cir=(x,y,d,c,st='')=>box(x,y,d,d,c,'border-radius:50%;'+st);
const repeat=(n,cb)=>Array.from({length:n},(_,i)=>cb(i)).join('');
// Keep the bell and lettering together, including when rendering offline.
const logoSrc='data:image/svg+xml;base64,'+fs.readFileSync(path.join(dir,'studio/brand/Kotone-TTS.svg')).toString('base64');
const logo=(x=74,y=47)=>`<img class="wordmark" alt="Kotone-TTS" src="${logoSrc}" style="${pos(x-4,y-6)}width:392px;height:auto">`;
const header=(i,part,heading,size=62)=>logo()+t(761,47,28,part,'width:760px;text-align:right;letter-spacing:.085em;font-weight:600;color:'+red)+rule(74,125,1452,gold)+dia(1524,126,11)+m(72,147,en&&i===2?56:size,heading);
const foot=(i,note='')=>rule(74,899,1452,gold)+dia(74,900)+t(77,923,25,note,'font-weight:520')+t(1345,914,34,`<em style="font-weight:500">${('0'+i).slice(-2)}</em>　/　10`,'text-align:right;width:177px;letter-spacing:.05em','latin');
const num=(x,y,n,d=58,col=red)=>cir(x,y,d,col)+mid(x,y+d*.047,d,d*.56,n,'color:white','latin');
const item=(x,y,n,h,a,z=29)=>num(x,y+6,n)+t(x+80,y-1,39,h,'font-weight:740')+t(x+81,y+72,z,a,'line-height:1.6');
const arow=(x,y,w=84,c=gold)=>svg(x,y-15,w+2,31,`<path d="M0 15H${w}m-17 -13 17 13 -17 13" stroke="${c}" fill="none" stroke-width="3"/>`);
const tag=(x,y,s,col=red)=>t(x,y,27,s,`font-weight:690;letter-spacing:.08em;color:${col}`);
const ring=(x,y,d,s=gold)=>cir(x,y,d,'transparent','border:2px solid '+s+';')+dia(x+d/2,y,10,s);
const spirit=(i,x,y,d=174)=>ring(x,y,d,soft)+ico(i,x+d*.066,y+d*.066,d*.868);
const device=(x,y,w,i=0,side=true)=>{
const h=w*1.985;return (side?box(x+w*.975,y+h*.315,w*.07,h*.13,gold,'border-radius:9px'): '')+box(x,y,w,h,black,'border-radius:'+w*.15+'px')+box(x+w*.035,y+w*.035,w*.93,h-w*.07,'none','border:2px solid #ffffff47;border-radius:'+w*.122+'px')+shot('screen'+i,x+w*.17,y+w*.18,w*.66,'image-rendering:pixelated;border-radius:3px')+box(x+w*.255,y+w*1.565,w*.49,w*.105,red,'border-radius:90px;border:1px solid #ffffff36')};
const signal=(x,y,w,h,c=red,bars=196)=>{
let buf=require('./build-guide.cjs').weatherSample();let start=buf.indexOf('data')+8;let count=buf.readUInt32LE(start-4)/2;let maks=0;let arr=Array.from({length:bars},(_,i)=>{let a=0;for(let j=Math.floor(i*count/bars);j<Math.floor((i+1)*count/bars);j++)a=Math.max(a,Math.abs(buf.readInt16LE(start+j*2)));maks=Math.max(a,maks);return a});
return svg(x,y,w,h,repeat(bars,i=>{const v=Math.max(1.3,arr[i]/maks*(h/2-3));return `<path d="M${(i+.5)*w/bars} ${h/2-v}v${2*v}" stroke="${c}" stroke-width="${.68*w/bars}" />`}))};
const section=(id,slug,content)=>screens.push({id,slug,content});
function guidePages(){

section(1,'kotone',
 logo()+t(868,45,30,'マイコンで動く日本語音声合成','width:654px;text-align:right;letter-spacing:.07em;color:'+red+';font-weight:660')+rule(74,125,1452,gold)+dia(1524,126)+
 cir(1036,201,466,red)+ring(1013,178,512,soft)+dia(1485,261,19)+dia(1054,595,15)+
 m(68,160,82,'小さな道具に、')+m(68,285,95,'<span style="color:'+red+'">六人の声</span>を。')+
 t(78,469,35,'好きな言葉をかなで入力すると、<br>マイコンがその場でしゃべります。','line-height:1.68;font-weight:550')+
 device(1130,161,284)+
 t(80,607,29,'合成エンジン ＋ 6人分の声','font-weight:650')+
 t(71,749,37,'約','color:'+red+';font-weight:700')+t(124,651,147,'57.9','letter-spacing:-.01em;color:'+red,'latin')+t(431,716,67,'KB','font-weight:740;color:'+red)+
 box(634,669,2,124,soft)+t(681,667,35,'ESP32-S3','font-weight:720')+t(681,735,30,'16 kHz・オフライン','font-weight:610')+
 repeat(6,i=>ico(i,1033+i*83,753,80))+
 foot(1,'容量は ESP32-S3 用の合成部分を計測。画面やドライバーなどは別です。'));
section(2,'voices',header(2,'声の図鑑','六人のつくも神、どの声が好き？')+
rule(800,275,1.5,soft,550)+repeat(2,i=>rule(74,448+i*199,693)+rule(835,448+i*199,691))+
repeat(6,i=>{let x=i>=3?844:76, y=265+i%3*199, c=cast[i];let q=['おはちは！　あれれ？<br>また二度寝するの？','おかえりやす。<br>まあ、お茶でもどうどす？','しーっ。眠るまで、<br>そばにいるね。','よし、いくぞ！<br>せーの、どん！','鍵は閉めたぞ。<br>安心して、寝ろ。','もう一回！<br>次は、ぼくが勝つからね！'][i];
return spirit(i,x,y+8,154)+m(x+192,y-6,42,c.name)+t(x+(en?389:370),y+12,25,c.object+'・'+['女の子','京ことば','ささやき','男性','男性','男の子'][i],'color:'+red+';font-weight:660')+t(x+194,y+65,30,q,'line-height:1.56')})+
foot(2,'「決め台詞」では一人ずつ違う文を、「おかえり」では全員が同じ文を読みます。'));
section(3,'studio',header(3,'ブラウザで試す','最初のひとことを、聴いてみよう。')+
rule(75,272,761,black,3)+shot('listen',75,287,745)+
item(894,265,'1','声を選ぶ','画面上部の「りん」を選びます。<br>まずは「おかえり」で試しましょう。',28)+
rule(898,444,628)+item(894,466,'2','言葉を入力して再生','「読ませる言葉」に好きな文を入れ、<br>赤い「この声を聴く」を押します。',28)+
rule(898,644,628)+item(894,670,'3','音声を保存','「WAV保存」で音声を保存できます。<br>再生する前に押しても大丈夫です。',28)+
foot(3,'ZIP を展開し、index.html を Chrome で開けば、ネットに接続せずに使えます。'));
section(4,'mix',header(4,'声をつくる','りんに、こはるを少し混ぜる。')+
spirit(0,95,270,136)+spirit(1,496,270,136)+m(259,300,48,'りん')+m(en?646:649,300,en?39:46,'こはる')+t(390,293,52,'＋','color:'+gold)+
box(84,434,396,16,red)+box(480,434,324,16,black)+t(84,460,30,'りん　55%','font-weight:700;color:'+red)+t(479,460,30,'こはる　45%','width:325px;text-align:right;font-weight:700')+
tag(86,541,'作例　しずかなこ')+t(82,615,30,'りんを選んで「混ぜる声」をこはるに。<br>右の数値に合わせると再現できます。','line-height:1.62')+
rule(84,747,720)+t(82,777,28,'<b>声ガチャ</b>　　　声質と話し方を変える<br><b>抑揚ガチャ</b>　　シードだけを変える','line-height:1.66')+
shot('tune',825,255,690)+
foot(4,'作例の声コード　K6-00DK1-SRGVS-TA6K　　「マイボイス」に貼り付けて「適用」でも再現できます。'));
section(5,'save',header(5,'保存と共有','声の設定と、話した音の残し方。')+
shot('files',126,242,1348)+
repeat(3,i=>{let x=75+i*494;return rule(x,630,465,[red,black,gold][i],5)+tag(x,654,['音声を渡す','声の設定を渡す','名前を付けて残す'][i],black)+t(x-2,702,42,['WAV保存','声コード','声ファイルを保存'][i],'font-weight:720;color:'+red)+t(x,780,27,['「WAV保存」を押すと、<br>台詞を音声ファイルに。','受け取った人は貼り付けて<br>「適用」。名前や台詞は含みません。','設定と名前を JSON に保存。<br>「ファイルを開く」で復元。'][i],'line-height:1.62')})+
foot(5,'ウェブ版の「この声のリンクをコピー」でも、声の設定だけを共有できます。'));

const lineLabel=(x,y,code,action,desc,detail)=>{
const w=code==='A＋B'?130:75;
return box(x,y+2,w,53,code==='A'?red:black,'border-radius:7px')+mid(x,y,w,33,code,'font-weight:730;color:white')+t(x+w+23,y+6,28,action,'font-weight:580')+t(x+355,y-2,34,desc,'font-weight:700')+(detail?t(x+320,y+62,27,detail):'')};
section(6,'m5',header(6,'M5StickS3　六声試聴版','ボタンふたつで、六人を聴き比べ。')+
 ring(104,323,409,soft)+device(166,270,276)+
 rule(305,717,182,red,3)+num(466,690,'A',58,red)+rule(442,477,45,black,3)+num(466,449,'B',58,black)+
 mid(75,837,455,24,'画面見本とボタンの位置（模式図）')+
 t(606,269,31,'「声の確認中」が「決め台詞」に変わったら準備完了。','font-weight:600')+
 rule(606,346,920,black,3)+lineLabel(606,376,'A','正面を押す','再生 ／ 停止')+rule(606,455,920)+lineLabel(606,482,'B','側面を押す','次の人の声で再生')+rule(606,561,920)+lineLabel(606,588,'B','長押し','前の人の声で再生')+rule(606,667,920)+lineLabel(606,692,'A','長押し','音量を 中 → 大 → 小 に切り替え')+rule(606,768,920)+lineLabel(606,798,'A＋B','同時長押し','共通文と決め台詞を切り替え')+
 foot(6,'長押しは約0.65秒。試聴版では6人×2文の12通りを、毎回M5本体で合成します。'));
const step=(i,x,y,w,top,bottom)=>num(x,y,i,52)+t(x+72,y-3,34,top,'font-weight:710')+t(x+1,y+79,27,bottom,'line-height:1.7')+rule(x,y+186,w);
section(7,'cpp',header(7,'電子工作に組み込む','自分で作った声を、マイコンへ。')+
 t(76,253,32,'1人分の声、共通モデル、合成エンジンをまとめて保存できます。','font-weight:570')+
 box(76,344,364,94,black,'border-radius:9px')+mid(76,369,364,28,'モデル一式を保存（ZIP）','font-weight:650;color:white')+arow(460,391,84)+
 t(581,357,39,'ZIP を展開','font-weight:700')+arow(896,391,71)+
 t(989,360,38,'C++17','font-weight:730')+arow(1156,391,104)+
 svg(1292,343,124,98,`<path d="M5 32H31L61 8V90L31 66H5Z" fill="${black}"/><path d="M75 29Q94 49 75 69 M90 15Q125 49 90 83" stroke="${red}" fill="none" stroke-width="6" stroke-linecap="round"/>`)+ico(0,1418,333,113)+
 rule(74,489,1452,black,3)+
 step(1,78,513,668,'声を決めて保存','スタジオで「モデル一式を保存（ZIP）」を押し、<br>Kotone-Voice-Kit.zip を保存します。')+
 step(2,828,513,693,'ZIP を展開する','README.md に手順があります。声のデータは<br>cpp/KotoneVoice.h に入っています。')+
 num(78,722,3,52)+t(150,717,34,'声 ID は 0 でビルド','font-weight:710')+t(79,787,27,'cpp/KotoneNano.cpp を一緒にビルド。<br>PC では example/say.cpp で試せます。','line-height:1.55')+
 num(828,722,4,52)+t(900,717,34,'基板の音声出力につなぐ','font-weight:710')+t(829,787,27,'発音どおりのかなを渡し、出力をスピーカーへ。<br>基板用のプログラムをビルドして書き込みます。','line-height:1.55')+
 foot(7,'「M5用に保存」は声データだけが必要なときに。どちらも本体への自動転送はありません。'));
const f=[27040,16176,14677],bw=1450/57893;
section(8,'size',header(8,'容量の内訳','六人分でも、小さく収まる理由。')+
 t(77,315,35,'約','color:'+red+';font-weight:700')+t(131,225,136,'57.9','color:'+red,'latin')+t(444,286,62,'KB','font-weight:700;color:'+red)+
 t(712,285,34,'音色の予測に使う重みは、六人で共有。<br>一人分の声のデータは <em>約2.7 KB</em> です。','line-height:1.6')+
 box(75,459,f[0]*bw,79,red)+repeat(6,i=>box(75+(27040+i*2696)*bw,459,2696*bw,79,gold,'border-left:3px solid white'))+box(75+43216*bw,459,14677*bw,79,black,'border-left:3px solid white')+
 mid(75,473,f[0]*bw,31,'共通の重み','color:white;font-weight:700')+repeat(6,i=>ico(i,75+(27040+i*2696)*bw+4,465,60))+mid(75+43216*bw,473,14677*bw,31,'プログラムなど','color:white;font-weight:680')+
 repeat(3,i=>{let x=[75,610,1115][i];return box(x,604,22,22,[red,gold,black][i])+t(x+39,589,33,['共通の重み','六人分のデータ','プログラムなど'][i],'font-weight:720')+t(x,644,57,['27,040','16,176','14,677'][i],'','latin')+t(x+205,677,29,'バイト')+t(x,749,28,['4つの行列を8ビットで保存。<br>全員で同じものを使います。','2,696 バイト × 6人。<br>音色の調整や話し方を記録。','発音や波形を作る処理と<br>合成に使う表など。'][i],'line-height:1.65')})+
 foot(8,'ESP32-S3 の合成部分は 57,893 バイト（1 KB＝1,000 バイト）。画面やドライバーは別です。'));

section(9,'wave',header(9,'合成のしくみ','「今日は晴れです。」が声になるまで',58)+
 tag(77,279,'入力文')+m(76,333,48,'今日は晴れです。')+arow(528,373,92)+tag(695,279,'発音どおりのかな')+m(689,333,48,'きょう<em>わ</em>はれです。')+spirit(0,1347,254,157)+
 rule(75,453,1450,black,3)+
 repeat(3,i=>{let x=[75,600,1100][i];return num(x,491,i+1,51)+t(x+70,487,35,['読みと抑揚','音色を予測','波形を合成'][i],'font-weight:730')+t(x,565,28,['かなを音に分け、規則に沿って<br>長さや高さを決めます。','小さなニューラルネットが<br>8ミリ秒ごとに予測します。','倍音に息や摩擦の成分を足し、<br>音の波を作ります。'][i],'line-height:1.63')+(i===2?'':arow(x+377,514,69))})+
 signal(76,677,1448,130,red,340)+
 rule(75,821,1450,soft,2)+tag(76,835,'りんの合成波形',black)+t(444,832,30,'128 サンプル × 183 回 ＝ 23,424 サンプル','font-weight:550')+
 t(1210,826,33,'音声 <em>1.464 秒</em>','text-align:right;width:310px')+
 foot(9,'ブラウザと CLI には簡易辞書があります。C++ 版にはかなで入力します。出力は 16 kHz・16ビット・モノラル。'));
section(10,'training',header(10,'開発の記録','こまちの声から始まった、ことね。')+
 spirit(0,117,293,228)+t(400,279,30,'始まりは、ゲームのために作った「天狗のこまち」の声。<br>好きな台詞の調子を、別の言葉でも出せるように、<br>声の高さ、長さ、音色を分けて試しました。','line-height:1.8')+
 tag(400,468,'今の「りん」は、この声を受け継いでいます。')+
 rule(75,570,1450,black,3)+
 repeat(3,i=>{let x=[75,571,1080][i];return t(x,584,74,['313','110,846','6'][i],'color:'+red,'latin')+t(x+[151,293,65][i],628,32,['発話','フレーム','人の声'][i],'font-weight:710')+
 t(x,719,28,['Irodori-TTS で見本を作成。<br>こまちの89件と、ほかの32人の<br>各7件を学習に使いました。','音声と発音の位置を合わせ、<br>8ミリ秒ごとの特徴を使って<br>小さなモデルを学習しました。','33人を耳で聴き比べ、<br>ささやきや話し方の違いが<br>わかる6人を選びました。'][i],'line-height:1.7')+(i==2?'':arow(x+(i===1?429:354),650,i===1?55:78))})+
 foot(10,'マイコンでは、学習した小さなモデルと合成プログラムが動きます。Irodori-TTS は見本の作成に使いました。'));

}

function socialPages(){

const xh=(j,s)=>logo(65,56)+t(704,59,32,s,`width:430px;text-align:right;color:${red};font-weight:660;letter-spacing:.05em`)+rule(65,139,1068,gold,2)+dia(1133,140);
const xf=(j,label)=>rule(65,1051,1068,gold,2)+dia(65,1052)+t(65,1081,30,label,'font-weight:560')+t(923,1063,48,'<span style="color:'+red+'">0'+j+'</span> / 04','width:210px;text-align:right;letter-spacing:.05em','latin');
section(1,'kotone',xh(1,'日本語の音声合成')+
m(55,175,86,'小さな道具に、')+m(55,300,91,'<span style="color:'+red+'">六人の声</span>を。')+
cir(731,266,407,red)+ring(715,250,439,soft)+dia(1112,234,18)+dia(736,683,16)+device(802,206,262)+
t(68,505,43,'好きな言葉を、マイコンが<br>その場でしゃべります。','line-height:1.65;font-weight:575')+t(71,673,35,'合成エンジン ＋ 6人分の声','font-weight:670')+
t(67,857,40,'約','font-weight:680;color:'+red)+t(127,732,189,'57.9','color:'+red,'latin')+t(514,846,79,'KB','color:'+red+';font-weight:750')+
repeat(6,i=>ico(i,751+i%3*129,763+Math.floor(i/3)*128,120))+
xf(1,'ESP32-S3 用の合成部分を計測。画面やドライバーは別です。'));
section(2,'voices',xh(2,'つくも神の声図鑑')+m(62,166,68,'どの子の声で、聴きたい？')+
repeat(6,i=>{const x=61+i%3*360,y=307+Math.floor(i/3)*372;return spirit(i,x+74,y,209)+mid(x,y+209,358,48,cast[i].name,'','mn')+mid(x,y+286,358,30,[ '鈴のいたずらっ子','京ことばの急須','ささやく行灯','祭りの豆太鼓','無口な鍵の番人','負けず嫌いなこま'][i],'font-weight:660;color:'+red)})+
xf(2,'「おかえり」を選んで、同じひとことで6人を聴き比べ。'));
section(3,'mix',xh(3,'ブラウザで声づくり')+m(61,176,70,'ふたつの声を、混ぜてみる。')+
spirit(0,171,339,238)+spirit(1,791,339,238)+mid(428,374,344,92,'＋','color:'+gold,'mn')+
mid(70,579,435,48,'りん　55%','font-weight:730;color:'+red)+mid(694,579,435,48,'こはる　45%','font-weight:730')+
box(81,695,571,28,red)+box(652,695,467,28,black)+cir(629,684,50,'white','border:6px solid '+red)+
mid(40,767,1120,38,'高さや速さ、抑揚を調整して「しずかなこ」に。','font-weight:580')+
mid(42,861,1116,32,'この声を試せるコード','font-weight:625;color:'+red)+mid(42,905,1116,59,'K6-00DK1-SRGVS-TA6K','font-weight:650;letter-spacing:.035em','mono')+
xf(3,'「マイボイス」に声コードを貼り付けて「適用」を押すだけ。'));
const length=1062/57893;
section(4,'inside',xh(4,'軽さのひみつ')+m(60,173,73,'六人で、ひとつのモデル。')+
t(68,339,41,'一人ずつ持つのは、声の個性を決めるデータ。<br>音色を予測する重みは、みんなで使います。','line-height:1.63')+
t(66,562,31,'約','color:'+red+';font-weight:660')+t(112,489,99,'2.7','color:'+red,'latin')+t(281,547,45,'KB × 6人','color:'+red+';font-weight:720')+
repeat(6,i=>ico(i,617+i*87,532,83))+
box(68,684,27040*length,63,red)+repeat(6,i=>box(68+(27040+i*2696)*length,684,2696*length,63,gold,'border-left:3px solid white'))+box(68+43216*length,684,14677*length,63,black,'border-left:3px solid white')+
repeat(3,i=>{let x=[68,448,809][i];return box(x,813,26,26,[red,gold,black][i])+t(x+39,798,35,['共通の重み','六人の声','合成処理など'][i],'font-weight:690')+t(x-2,864,64,['27.0','16.2','14.7'][i],'','latin')+t(x+165,889,35,'KB','font-weight:650')})+
xf(4,'合計 約57.9 KB（1 KB＝1,000 バイト）。各値は四捨五入。'));

}
async function render() {
  input.screen0=await sharp(path.join(dir,'m5stickS3/preview.png'))
    .extract({left:8,top:8,width:270,height:480}).png().toBuffer();
  const b=await chromium.launch({
    channel:'chrome',headless:true,args:['--disable-gpu','--disable-background-networking','--mute-audio']
  });
  try {
    await capture(b);
    if(square)socialPages();
    else guidePages();
    const p=await b.newPage({viewport:{width,height},offline:true});
    for(const {id,content,slug} of screens){
      const name=String(id).padStart(2,'0')+'-'+slug+'.png';
      await p.setContent('<!doctype html><html lang="'+(en?'en':'ja')+'"><meta charset="utf-8"><style>'+css+(en?'.mn{font-family:Georgia,serif;letter-spacing:0}.txt{font-family:Arial,sans-serif}.txt.mn,.txt.latin{font-family:Georgia,serif}':'')+'</style><body><main>'+content+'</main></body></html>');
      await p.evaluate(()=>document.fonts.ready);
      await p.locator('.wordmark').evaluate(img=>img.decode());
      const issues=await p.evaluate(()=>{
        const nodes=[...document.querySelectorAll('.txt')], errors=[];
        const rects=nodes.map(n=>{
          const r=document.createRange();
          r.selectNodeContents(n);
          return r.getBoundingClientRect();
        });
        rects.forEach((r,i)=>{
          if(r.right>innerWidth-30||r.left<30||r.bottom>innerHeight-10)errors.push(nodes[i].innerText);
          rects.slice(i+1).forEach((v,j)=>{
            const dx=Math.min(r.right,v.right)-Math.max(r.left,v.left);
            const dy=Math.min(r.bottom,v.bottom)-Math.max(r.top,v.top);
            if(dx>3&&dy>3)errors.push([nodes[i].innerText,nodes[i+j+1].innerText]);
          });
        });
        return errors;
      });
      if(issues.length)console.warn('Check the text layout:',issues);
      await sharp(await p.screenshot({type:'png'})).png({compressionLevel:9,palette:en,colours:128,dither:0}).toFile(path.join(dst,name));
      console.log(name);
    }
  } finally {await b.close()}
}
render().catch(e=>{console.error(e);process.exitCode=1});
