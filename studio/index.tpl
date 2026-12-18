<!doctype html>
<html lang="ja"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline' 'wasm-unsafe-eval'; img-src data:; media-src blob: data:">
<title>Kotone-TTS ｜ 日本語音声合成スタジオ</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,%favicon%">
<meta name="description" content="小さな道具に宿る6人のつくも神。声を混ぜ、響きや話し方を調整して、自分のキャラクターの声に。オフラインで動く日本語音声合成スタジオ。">
<style>%style%
%labcss%
%langcss%</style></head><body id="top">
%lab%
<div id="studioView">
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="tri" viewBox="0 0 20 20"><path d="M5 2.8v14.4L17 10z" fill="currentColor"/></symbol>
<symbol id="die" viewBox="0 0 20 20"><rect x="2" y="2" width="16" height="16" rx="4" stroke="currentColor" stroke-width="1.7" fill="none"/><g fill="currentColor"><circle cx="6.3" cy="6.3" r="1.3"/><circle cx="13.7" cy="6.3" r="1.3"/><circle cx="10" cy="10" r="1.3"/><circle cx="6.3" cy="13.7" r="1.3"/><circle cx="13.7" cy="13.7" r="1.3"/></g></symbol>
<symbol id="down" viewBox="0 0 20 20"><path d="M10 2v11m-5-5 5 5 5-5M3 13v4h14v-4" stroke="currentColor" stroke-width="1.75" fill="none" stroke-linecap="round" stroke-linejoin="round"/></symbol>
<symbol id="ear" viewBox="0 0 24 24"><path d="M3 14v-2a9 9 0 0 1 18 0v2M3 14a2 2 0 0 1 2-2h2v9H5a2 2 0 0 1-2-2zM21 14a2 2 0 0 0-2-2h-2v9h2a2 2 0 0 0 2-2z"/></symbol>
<symbol id="pen" viewBox="0 0 24 24"><path d="M19 13v7H4V5h7M15.5 6.5l3 3M9 16l1-4 8.5-8.5a2.1 2.1 0 0 1 3 3L13 15z"/></symbol>
<symbol id="book" viewBox="0 0 24 24"><path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/></symbol>
<symbol id="star" viewBox="0 0 24 24"><path d="M12 3l3 6 6.5 1-4.8 4.7 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.5 10 9 9z"/></symbol>
<symbol id="return" viewBox="0 0 24 24"><path d="M9 4 3 10l6 6M4 10h9q7 0 7 8"/></symbol>
<symbol id="compareIcon" viewBox="0 0 24 24"><path d="M3 8h17l-4-4M21 16H4l4 4"/></symbol>

<symbol id="voice" viewBox="0 0 24 24"><path d="M3 10v4m4.5-8v12M12 3v18m4.5-13v8M21 10v4"/></symbol>
<symbol id="faders" viewBox="0 0 24 24"><path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="9" cy="18" r="2"/></symbol>
<symbol id="msgIcon" viewBox="0 0 24 24"><path d="M9 18H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5l-5 4zM7.5 9h9m-9 4H13"/></symbol>
<symbol id="infoIcon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/></symbol>
<symbol id="fileIn" viewBox="0 0 24 24"><path d="M3 19V5h7l2 3h8v3M3 19h16l3-8H6z"/></symbol>
<symbol id="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
<symbol id="ok" viewBox="0 0 24 24"><path d="m5 13 4 4L19 7" stroke-width="2.8"/></symbol>
</defs></svg>
<a class="skip" href="#listen">読み上げに進む</a>
<noscript>JavaScript と WebAssembly が使えるブラウザで開いてください。</noscript>
<header><div class="bound">
 <h1><a href="#top" aria-label="Kotone ホーム">%mark%</a></h1>
 <span class="subtitle">日本語音声合成スタジオ</span>
 <nav aria-label="サイト内メニュー">
  <a href="#voices"><svg class="line"><use href="#star"/></svg>マイボイス</a>
  <a id="bookLink" aria-label="音声付き図解" href="docs/guide.html" target="_blank" rel="noopener noreferrer" hidden>音声付き図解 <span aria-hidden="true">↗</span></a>
  <button id="guide" aria-controls="tips"><svg class="line"><use href="#book"/></svg>使い方</button>
  <button id="terms" aria-controls="about" aria-label="Kotone について"><svg class="line"><use href="#infoIcon"/></svg><span>Kotone について</span></button>
 </nav>
</div></header>
<main>
<div class="landscape">
 <div class="scenery" aria-hidden="true">%scenery%</div>
 <div class="bound">
  <div class="caption" lang="en"><i></i>KOTONE TTS <span></span> NANO STUDIO</div>
  <h2>小さな道具に、<em>六人の声。</em></h2>
  <p><span class="tagline">ブラウザで声を作って、マイコンへ。<br class="tablet"></span>ESP32-S3<span class="detailText"> 向けの合成エンジンと6人の声で</span><span class="shortText"> 用の合成エンジン<br>と6人の声で</span> <strong>約57.9 KB</strong></p>
 </div>
</div>
<div class="bound">
<section class="voices" aria-labelledby="chooseTitle">
 <div class="row topline"><h2 id="chooseTitle"><svg class="line"><use href="#voice"/></svg>声を選ぶ</h2>
 <div class="tools"><button id="stopTop" class="lite" hidden aria-label="再生を停止"><span class="square"></span>停止</button><button id="all"><svg class="line"><use href="#ear"/></svg>6人を聴き比べる</button></div></div>
 <div class="cards" id="catalog"></div>
</section>
<div class="layout">
<section class="listen panel" id="listen" aria-labelledby="sayTitle">
 <div class="row sectionHead"><h2 id="sayTitle"><svg class="line"><use href="#msgIcon"/></svg>読ませる言葉</h2>
 <button id="aboutVoice" class="lite" aria-expanded="false" aria-controls="voiceMore"><span id="profileName"></span>のプロフィール<svg class="line"><use href="#chev"/></svg></button></div>
 <div hidden id="voiceMore">
 <div id="bio">
 <div class="character">
 <canvas id="profilePic" width="56" height="56" aria-hidden="true"></canvas>
 <div><div class="infotext"><strong id="charName"></strong><span id="object"></span><span id="who"></span></div><p id="story"></p></div>
 </div>
  <div class="signature"><small>決め台詞</small><p id="quote"></p><button id="demo" aria-label="決め台詞を聴く"><svg><use href="#tri"/></svg>聴く</button></div>
  <div class="row bioActions"><button id="old" class="lite" aria-pressed="false">以前のキャラに切り替える</button><button class="lite" id="edit"><svg class="line"><use href="#pen"/></svg>設定を編集</button></div>
 <form id="form" hidden>
 <div class="fields"><label>名前<input id="ename" maxlength="14" required></label>
 <label>宿る道具<input id="eobject" maxlength="12" required></label></div>
 <label>キャラクター設定<textarea id="estory" rows="2" maxlength="110" required></textarea></label>
 <label>決め台詞の表示<input id="equote" maxlength="75" required></label>
 <label>決め台詞の読み（発音どおりのかな）<input id="eline" maxlength="90" required></label>
 <div class="row"><button type="button" id="restore" class="lite">この子を初期設定に戻す</button><div class="tools"><button type="button" id="discard">閉じる</button><button class="primary">この端末に保存</button></div></div>
 <small id="formMsg" role="status"></small></form>
</div>

 </div>
 <div class="inputArea">
 <div class="appHint" hidden>アプリ内で音が出ない、または保存できない場合は、入力文をコピーしてからメニューでSafariかChromeを開いてください。</div>
 <textarea maxlength="2000" aria-label="読ませる言葉" rows="2" id="words" spellcheck="false" aria-describedby="reading" placeholder="漢字・かな交じりの文章を入力">おかえり。きょうも、おつかれさま！</textarea>
 <div class="countRow"><small id="count">2,000字まで</small></div></div>
<div class="examples" id="examples"><button>おかえり</button><button>おはちは</button><button>決め台詞</button><button>サウナ</button><button>天気</button><button>おはなし</button><button id="resumeDraft" hidden>入力文に戻す</button></div>
<div class="reading" id="reading"></div>
<small class="rubyhelp">読みの指定　日本橋《にっぽんばし》　／　範囲を指定する場合は ｜五月雨《さみだれ》</small>
<div hidden id="followName" role="status"></div>

<div id="dock">
 <div class="row audience">
 <div class="display"><canvas id="face" width="56" height="56" aria-hidden="true"></canvas><div><strong id="now"></strong><small id="recipeName"></small></div></div>
 <div id="wavebox"><canvas id="wave" width="900" height="76" aria-hidden="true"></canvas><progress id="progress" max="1" value="0" aria-label="進み具合"></progress></div>
 <button id="stop" disabled><span class="square"></span>停止</button></div>
 <div class="playHolder"><div class="play">
 <button class="primary" id="by"><svg><use href="#tri"/></svg>この声を聴く</button>
 <button id="compare" title="元の声と調整後の声を順に再生します"><svg class="line"><use href="#compareIcon"/></svg>元の声と比較</button>
 </div></div>
 <div class="row status"><span id="state" role="status">再生できます</span>
 <button id="makeWav" class="lite" title="再生せずにWAVを作成して保存"><svg><use href="#down"/></svg>WAV保存</button>
 <a id="save" hidden download><svg><use href="#down"/></svg>WAV保存</a></div>
 <div class="saveNotice" id="wavNotice" role="status"></div>
</div>
</section>
<section class="tune panel" aria-labelledby="tuneTitle"><div class="row sectionHead"><h2 id="tuneTitle"><svg class="line"><use href="#faders"/></svg>声をつくる</h2><div class="tools"><button id="back" class="lite" disabled><svg class="line"><use href="#return"/></svg>一つ戻す</button><button id="reset" class="lite">初期化</button></div></div>
<div class="mixbox"><div class="row"><label for="other">混ぜる声</label><select id="other"></select></div>

<div class="mixlabel"><span id="left"></span><input type="range" min="0" max="100" aria-label="もう一人の声を混ぜる割合" id="mix"><span id="right"></span></div></div>
<div class="sliders" id="sliders"></div>
<div class="lot"><button class="dice" id="random"><svg><use href="#die"/></svg>声ガチャ</button><button id="draw"><svg><use href="#die"/></svg>抑揚ガチャ</button><label>シード<input id="seed" type="text" inputmode="numeric" aria-label="シード 1から9999" maxlength="4" value="4609" autocomplete="off"></label></div>
<small id="rollinfo">声ガチャで声質と話し方を、抑揚ガチャでシードだけを変えます。</small>
</section>

<section class="files panel" id="voices" aria-labelledby="myTitle"><div class="row sectionHead"><h2 id="myTitle"><svg class="line"><use href="#star"/></svg>マイボイス</h2><button id="open" class="lite"><svg class="line"><use href="#fileIn"/></svg>ファイルを開く</button><input id="file" type="file" accept=".json,application/json" hidden></div>
<div class="saveGrid"><div class="saveSide"><div class="row namebox"><input aria-label="作った声の名前" id="nickname" maxlength="32" placeholder="声に名前をつける" autocomplete="off"><button id="pin"><svg class="line"><use href="#star"/></svg>お気に入りへ</button></div>
<div id="list"></div>
</div><div class="shareSide"><div class="row share"><label for="code">声コード</label><input id="code" type="text" maxlength="36" spellcheck="false" autocomplete="off" aria-label="声コード" placeholder="声コードを貼り付け"><button id="copyCode">コピー</button><button id="useCode">適用</button></div>
<div id="linkTools" hidden><button class="lite" id="shareVoice">この声のリンクをコピー</button><input id="linkFallback" aria-label="共有用リンク" hidden readonly></div>
</div></div><div class="pair"><button id="json"><svg><use href="#down"/></svg>声ファイルを保存</button><button id="header"><svg><use href="#down"/></svg>M5用に保存</button><button id="kit"><svg><use href="#down"/></svg>モデル一式を保存（ZIP）</button></div>
<small class="formats">声ファイルは再編集用の JSON、M5用は声データ単体（.h）。ZIP には1人分の声、共通モデル、合成エンジン、C++ の使用例が入ります。</small>
<div class="saveNotice" id="voiceNotice" role="status"></div>
<small id="msg" role="status">声コードをコピーして友達と共有できます。受け取ったら貼り付けて「適用」。</small>
</section></div>
<details id="tips"><summary>使い方と組み込みのヒント</summary>
<p>6人のつくも神は、店じまいした古道具屋で目を覚まします。「プロフィール」から名前や決め台詞を変えたり、以前のキャラクターに切り替えたりできます。編集した設定はこのブラウザに保存されます。</p>
<p>6人のうち1人を選ぶとすぐに試聴できます。音を鳴らさずに音声を保存するには、言葉を入力して「WAV保存」を押します。別の声も使うときは「混ぜる声」と割合を決めます。「高さ」は音程、「響き」は声の太さ、「明るさ」は高音域の強さを変えます。2人の声の特徴を混ぜて、ひとつの声にします。外部のモデルや録音の取り込みには対応していません。声を切り替えると調整値はリセットされます。「一つ戻す」で直前の声に戻せます。</p>
<p>「天気」では数字や漢字の簡易変換を、「おはなし」では長めの台詞を試せます。「元の声と比較」は同じ文を、もとの声と調整後の声の順で再生します。「6人を聴き比べる」は通常、同じ文章を順に読みます。「決め台詞」選択時は一人ずつ別の台詞を読みます。比較とガチャは読みが60字を超えるときは冒頭のみです。「この声を聴く」は全文を再生します。</p>
<p>短い文は、読みを入力すると再生前にも波形を確認できます。入力と変換後の読みはそれぞれ2,000字までです。長文は自動で区切ります。漢字の読みは端末内の辞書で推定します。名前や読みが違うときは「日本橋《にっぽんばし》」のように指定できます。シードは1〜9999です。Ctrl または ⌘ と Enter で再生、Esc で停止できます。</p>
<p>声コードは名前・文章を含まない設定です。声を編集すると自動で更新されます。受け取ったコードを枠に貼り付けて「適用」を押すと、その設定で試聴できます。</p>
<p>例文や決め台詞に切り替えたときは「入力文に戻す」で直前の文章に戻れます。文章はページを閉じると消えます。大切な原稿は別に保存してください。</p>
<p>スマホでは「WAV保存」のあとに「共有・保存」または「ダウンロード」を押します。アプリ内で保存できない場合は、入力文と声コードを控えてSafariかChromeで開き直してください。</p>
<p>ウェブ版の「この声のリンクをコピー」で、選んだ声を共有できます。リンクには声の設定だけが入り、名前や入力文は含まれません。ファイルを直接開いた場合は声コードを使ってください。</p>
<p>お気に入りはこのブラウザ内に最大24件。ファイルの移動やブラウザの設定で消える場合があります。声ファイル（JSON）には名前と声の設定だけが入り、入力文や録音は含みません。同じ6人版で読み込めます。声コードは K6 から始まります。以前の3人版の声コードとファイルは3人版で開いてください。</p>
<p>「モデル一式を保存（ZIP）」では、選んだ1人分の声とシード、共通の重み、合成エンジン、C++17 のサンプルをまとめて保存できます。展開したら README.md を開いてください。声 ID は 0 です。名前や入力文は含みません。M5 本体に転送するには、基板に合わせた出力処理とビルド、書き込みが必要です。</p>
<p>すでに汎用 C++ キットがある場合は「M5用に保存」で1人分の KotoneVoice.h だけを取り出せます。元の cpp/KotoneVoice.h を保管してから差し替え、再ビルドします。6人の自己検査がある M5StickS3 試聴版への直接差し替えには使えません。</p>
<button id="cppShow">M5用コードを表示</button>
<textarea hidden id="cppText" rows="5" readonly aria-label="M5用ヘッダーの内容"></textarea>
</details>
<details id="about"><summary>ことねについて・利用条件</summary>
%terms%
<p><a href="https://github.com/chihaya369/kotone-tts" target="_blank" rel="noopener noreferrer">GitHub で作り方を見る・改良に参加する</a></p>
<p>学習用の参考音声の制作には、Aratako の Irodori-TTS v5、DeNA の蒸留モデルとデコーダー、speech.cpp を使用しました。このページで動くのは Kotone の小型合成エンジンです。</p>
<p>実在の人になりすます使い方や、合成した声を本人の発言だと誤解させる使い方はお控えください。</p>
</details>
<footer><span>制作　ちはや　<a href="https://x.com/chihaya_369" target="_blank" rel="noopener noreferrer" aria-label="ちはやのXプロフィール @chihaya_369">@chihaya_369</a></span><span>16 kHz　・　端末内で合成　・　音声や入力文の送信なし</span></footer>
</div></main>
</div>
<script>%lexicon%</script>
<script>%base%</script>
<script>%recipe%</script>
<script>
(()=>{'use strict';
const cast=[{"id":2,"name":"りん","role":"鈴のつくも神","kana":"りん","col":"b62e21","line":"おはちわ！ あれれ？ また、にどねするの？","legacy":{"name":"天狗のこまち","role":"勝負好きの小天狗","line":"あれれ？もー、あたしのこえがききたくなっちゃったの？"},"object":"鈴","type":"女の子","quote":"おはちは！　あれれ？　また二度寝するの？","story":"目覚まし係のいたずらっ子。耳元でちりんと鳴って起こしにくるのに、なでると先に寝てしまう。","tone":"#ad331f","tint":"#ffebd6","index":0},{"id":13,"name":"こはる","role":"急須のつくも神","kana":"こはる","col":"81508e","line":"おかえりやす。まあ、おちゃでもどうどす？","legacy":{"name":"琴葉","role":"京の香り屋さん","line":"おかえりやす。きょうわ、びゃくだんのかおりにしよか。"},"object":"急須","type":"女性","quote":"おかえりやす。まあ、お茶でもどうどす？","story":"京ことばで迎えてくれる店の世話役。話を切り出せずにいると、黙って二杯目を注いでくれる。","tone":"#27634d","tint":"#e3f2df","index":1},{"id":14,"name":"さよ","role":"行灯のつくも神","kana":"さよ","col":"495997","line":"しーっ。ねむるまで、そばにいるね。","legacy":{"name":"ルナ","role":"星空のささやき係","line":"しーっ。ほら、もうすぐ、ほしがながれるよ。"},"object":"行灯","type":"女性・ささやき","quote":"しーっ。眠るまで、そばにいるね。","story":"夜だけ目を覚ます小さな灯り。眠れない人に物語をささやく。最後まで聞けた人はまだいない。","tone":"#514584","tint":"#eee9fc","index":2},{"id":20,"name":"いぶき","role":"豆太鼓のつくも神","kana":"いぶき","col":"9c414a","line":"よし、いくぞ！ せーの、どん！","legacy":{"name":"蓮","role":"俺様バンドリーダー","line":"おそかったな。ほら、さいぜんれつ、あけといたぜ。"},"object":"豆太鼓","type":"男性","quote":"よし、いくぞ！　せーの、どん！","story":"お祭り育ちの景気のいい兄貴。誰かが一歩を踏み出す瞬間に、一発だけ背中を押す音を鳴らす。","tone":"#a63531","tint":"#ffe3db","index":3},{"id":25,"name":"しぐれ","role":"鍵のつくも神","kana":"しぐれ","col":"345b5c","line":"かぎわ、しめたぞ。あんしんして、ねろ。","legacy":{"name":"影丸","role":"忍びの連絡係","line":"ただいまもどったでござる。みやげわ、だんごでござる。"},"object":"真鍮の鍵","type":"男性","quote":"鍵は閉めたぞ。安心して、寝ろ。","story":"店の戸締まりを任された無口な番人。どんな錠前も開けられるけれど、人の日記にだけは手を出さない。","tone":"#24596a","tint":"#e1f0f2","index":4},{"id":18,"name":"くるり","role":"こまのつくも神","kana":"くるり","col":"98701f","line":"もういっかい！ つぎわ、ぼくがかつからね！","legacy":{"name":"ハチ","role":"柴犬の郵便屋","line":"きいてきいて！きみに、いちばんにしらせたかったんだ！"},"object":"木のこま","type":"男の子","quote":"もう一回！　次は、ぼくが勝つからね！","story":"勝負が大好きな末っ子。負けるともう一回、勝ってももう一回。うれしくなるとその場で回り出す。","tone":"#865308","tint":"#fff0c6","index":5}];
%art%
%wav%
%kit%
%editor%
})();
</script><script>%labjs%</script><script>%langjs%</script></body></html>
