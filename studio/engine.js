// Local reading front end. Plain kana is the escape hatch for names and ambiguous readings.
(function (root) {
  'use strict';
  const digits = 'ぜろ いち に さん よん ご ろく なな はち きゅう'.split(' ');
  const byDigit = s => [...s].map(c => digits[+c]).join('');
  function small(n) {
    const a = n / 1000 | 0, b = n / 100 % 10 | 0, c = n / 10 % 10 | 0, d = n % 10;
    const count = (i, unit) => i ? (i === 1 ? '' : digits[i]) + unit : '';
    return ({3:'さんぜん',8:'はっせん'}[a] || count(a,'せん')) +
           ({3:'さんびゃく',6:'ろっぴゃく',8:'はっぴゃく'}[b] || count(b,'ひゃく')) +
           count(c,'じゅう') + (d ? digits[d] : '');
  }
  function integer(s) {
    if (s.length > 16 || /^0\d/.test(s)) return byDigit(s);
    let r = '', place = 0;
    while (s) {
      const n = +s.slice(-4);
      if (n) r = small(n) + ['','まん','おく','ちょう'][place] + r;
      s = s.slice(0,-4);
      ++place;
    }
    return r || digits[0];
  }
  const units = {
    '°c':'ど','°':'ど','度':'ど','%':'ぱーせんと','℃':'ど','円':'えん','時':'じ','時間':'じかん',
    '分':'ふん','秒':'びょう','人':'にん','回':'かい','年':'ねん','月':'がつ','日':'にち',
    '個':'こ','歳':'さい','才':'さい','つ':'つ','本':'ほん','枚':'まい','匹':'ひき','番':'ばん',
    '階':'かい','台':'だい','杯':'はい','点':'てん','倍':'ばい','号':'ごう','w':'わっと',
    'kw':'きろわっと','km':'きろめーとる','cm':'せんち','mm':'みり','m':'めーとる',
    'kg':'きろぐらむ','g':'ぐらむ','ml':'みりりっとる','l':'りっとる','hz':'へるつ','khz':'きろへるつ','mhz':'めがへるつ','ghz':'ぎがへるつ',
    'v':'ぼると','mv':'みりぼると','a':'あんぺあ','ma':'みりあんぺあ','mah':'みりあんぺああわー',
    'kb':'きろばいと','mb':'めがばいと','gb':'ぎがばいと','bit':'びっと','ms':'みりびょう',
    'kwh':'きろわっとあわー','wh':'わっとあわー','hpa':'へくとぱすかる','文字':'もじ','日間':'にちかん','分間':'ふんかん','秒間':'びょうかん','週間':'しゅうかん'
  };
  // A short unit such as m must never swallow the first letter of a word like Muse.
  const unitNames = Object.keys(units).sort((a,b)=>b.length-a.length);
  const countRE = new RegExp('^\\s*(' + unitNames.map(k=>/[a-z]$/.test(k)?k+'(?![a-z])':k).join('|') + ')');
  const days = ' ついたち ふつか みっか よっか いつか むいか なのか ようか ここのか とおか'.split(' ');
  const things = ' ひとつ ふたつ みっつ よっつ いつつ むっつ ななつ やっつ ここのつ とお'.split(' ');
  function number(s, u = '') {
    if (u === '分間' || u === '秒間') return number(s,u[0]) + 'かん';
    const suffix = units[u] || '';
    if (s.includes('.')) {
      const [i,f] = s.split('.');
      return (i === '0' ? 'れい' : integer(i)) + 'てん' + byDigit(f) + suffix;
    }
    if (u) s = s.replace(/^0+(?=\d)/,'');
    const n = +s;
    let y = integer(s);
    if (u === '時' || u === '時間')
      y = !n ? 'れい' : y.replace(/よん$/,'よ').replace(/なな$/,'しち').replace(/きゅう$/,'く');
    if (u === '人') {
      if (n === 1 || n === 2) return n === 1 ? 'ひとり' : 'ふたり';
      y = y.replace(/よん$/,'よ');
    }
    if (u === '年') y = y.replace(/よん$/,'よ');
    if (u === '月') y = ({4:'し',7:'しち',9:'く'})[n] || y;
    if (u === '日間') return (n===1?'いちにち':number(s,'日')) + 'かん';
    if (u === '日') return days[n] || ({
      14:'じゅうよっか',17:'じゅうしちにち',19:'じゅうくにち',20:'はつか',
      24:'にじゅうよっか',27:'にじゅうしちにち',29:'にじゅうくにち'
    })[n] || y + suffix;
    if (u === '週間') y = y.replace(/いち$/,'いっ').replace(/はち$/,'はっ').replace(/じゅう$/,'じゅっ');
    if ((u === '分'||u === '秒') && !n) return 'れい' + suffix;
    if (u === 'つ' && things[n]) return things[n];
    if ((u === '歳' || u === '才') && n === 20) return 'はたち';
    if (u === '点' && !n) y = 'れい';
    if (u === '%') y = y.replace(/じゅう$/,'じゅっ').replace(/ゃく$/,'ゃっ');
    if (/^(分|回|個|階|本|杯|匹|歳|才|点)$/.test(u)) {
      if (/[分回個階本杯匹]/.test(u)) y = y.replace(/ろく$/,'ろっ');
      y = y.replace(/いち$/,'いっ').replace(/はち$/,'はっ').replace(/じゅう$/,'じゅっ');
      if (/[分回個階本杯匹]/.test(u)) y = y.replace(/ゃく$/,'ゃっ');
      if (u === '分' && /[っん]$/.test(y)) return y + 'ぷん';
      if (u === '階' && /さん$/.test(y)) return y + 'がい';
      if (u === '本' || u === '杯' || u === '匹') {
        if (y.endsWith('っ')) return y + ({本:'ぽん',杯:'ぱい',匹:'ぴき'})[u];
        if (/(さん|せん|まん)$/.test(y)) return y + ({本:'ぼん',杯:'ばい',匹:'びき'})[u];
      }
    }
    return y + suffix;
  }
  // Prefer the longest word. Japanese homographs may always be written in kana.
  const dict = new Map();
  function add(word, kana) {
    const k = word[0];
    if (!dict.has(k)) dict.set(k, []);
    dict.get(k).push([word,kana]);
  }
  const words = `
音声合成/おんせいごうせい 音声認識/おんせいにんしき 電子工作/でんしこうさく 研究者/けんきゅうしゃ 人工知能/じんこうちのう 漢字/かんじ 読み上げ/よみあげ 読め/よめ 読み方/よみかた 話す/はなす 話し/はなし 話せ/はなせ 組み込み/くみこみ 組込/くみこみ
名古屋市/なごやし 愛知県/あいちけん 東京駅/とうきょうえき 大阪駅/おおさかえき 東京都/とうきょうと 富士山/ふじさん 日本橋/にほんばし 今日は/きょうわ 明日は/あしたわ 昨日は/きのうわ 行き/いき 行く/いく 行っ/いっ 行け/いけ 一緒/いっしょ 読ん/よん 天気予報/てんきよほう 良い/いい 気温/きおん 誰/だれ 時間/じかん 今朝/けさ 朝日/あさひ 測定/そくてい 音響/おんきょう 機械学習/きかいがくしゅう 実験/じっけん 音が/おとが 音を/おとを 電子回路/でんしかいろ
esp32-s3/いーえすぴーさんじゅうにえすすりー esp32/いーえすぴーさんじゅうに 一人/ひとり 二人/ふたり

頑張/がんば 誕生日/たんじょうび お誕生日/おたんじょうび 愛して/あいして 大切/たいせつ お話/おはなし お話し/おはなし
お腹が空い/おなかがすい お腹が空く/おなかがすく お腹/おなか お腹が空き/おなかがすき 朝食/ちょうしょく 昼食/ちゅうしょく 夕食/ゆうしょく
ご飯/ごはん 朝ご飯/あさごはん 昼ご飯/ひるごはん 晩ご飯/ばんごはん 注文/ちゅうもん 飲み物/のみもの 食べ/たべ 飲ん/のん 飲み/のみ
何曜日/なんようび 何日/なんにち 何月/なんがつ 何年/なんねん 何歳/なんさい 何回/なんかい 何人/なんにん 何です/なんです 何だった/なんだった
教え/おしえ 見て/みて 見え/みえ 見せ/みせ 探し/さがし 分か/わか 知って/しって 残念/ざんねん 手紙/てがみ
気を付け/きをつけ 気をつけ/きをつけ 行ってらっしゃい/いってらっしゃい お休み/おやすみ 休ん/やすん 無理/むり お疲れ様/おつかれさま 有難う/ありがとう
押し/おし 押す/おす 押せ/おせ 長押し/ながおし 短押し/たんおし 離し/はなし 選ん/えらん 戻/もど 入力中/にゅうりょくちゅう 連打/れんだ
電源を入れ/でんげんをいれ 電源が入り/でんげんがはいり 電源を切/でんげんをき 電源が切/でんげんがき 切り替/きりか 調整/ちょうせい
大きく/おおきく 小さく/ちいさく 上げ/あげ 下げ/さげ 消し/けし 小さい/ちいさい 大きい/おおきい
受信/じゅしん 送信/そうしん 受け取/うけと 届/とど 新着/しんちゃく 新規/しんき お知らせ/おしらせ 知らせ/しらせ 連絡/れんらく
登録/とうろく 予約/よやく 参加/さんか 招待/しょうたい 開催/かいさい 受付/うけつけ 集合/しゅうごう 場所/ばしょ 案内/あんない
接続中/せつぞくちゅう 未接続/みせつぞく 検索中/けんさくちゅう 検索/けんさく 同期/どうき 確認中/かくにんちゅう 準備中/じゅんびちゅう
録音/ろくおん 再生中/さいせいちゅう 録音中/ろくおんちゅう 一時停止/いちじていし 再開/さいかい 電池切れ/でんちぎれ 切れ/きれ 残って/のこって
時計回り/とけいまわり 計測/けいそく 注意/ちゅうい 警告/けいこく 測定中/そくていちゅう 安全/あんぜん 満充電/まんじゅうでん
晴れ/はれ 曇り/くもり 降り/ふり 降っ/ふっ 傘/かさ 持っ/もっ 強い/つよい 弱い/よわい 冷た/つめた 涼し/すずし
機能/きのう 開始時刻/かいしじこく 必要/ひつよう 少な/すくな お腹が空か/おなかがすか
aぼたん/えーぼたん bぼたん/びーぼたん cぼたん/しーぼたん
あさごはんは/あさごはんわ ひるごはんは/ひるごはんわ よるごはんは/よるごはんわ ごごからは/ごごからわ かえりみちでは/かえりみちでわ
たまには/たまにわ しあわせは/しあわせわ かわへあそび/かわえあそび かわへいく/かわえいく みずはつめたい/みずわつめたい
おはちは/おはちわ こんにちは/こんにちわ こんばんは/こんばんわ こんにちわ/こんにちわ
今日/きょう 明日/あした 明後日/あさって 昨日/きのう 一昨日/おととい
今日中/きょうじゅう 今朝/けさ 今晩/こんばん 今夜/こんや 今週/こんしゅう 来週/らいしゅう 週末/しゅうまつ 先週/せんしゅう 先月/せんげつ 今度/こんど 七夕/たなばた
令和/れいわ 平成/へいせい 元年/がんねん 今年/ことし 来年/らいねん 去年/きょねん 今月/こんげつ 来月/らいげつ
時計/とけい 何秒/なんびょう 日付/ひづけ 日時/にちじ 曜日/ようび 正午/しょうご 夕方/ゆうがた
日の出/ひので 日の入り/ひのいり 日没/にちぼつ 満月/まんげつ 体感/たいかん 外気温/がいきおん 室内/しつない 屋外/おくがい
時々/ときどき 降水確率/こうすいかくりつ 降水/こうすい 雨天/うてん 雷/かみなり 風速/ふうそく 週間/しゅうかん
気圧/きあつ 熱中症/ねっちゅうしょう 暑さ/あつさ 換気/かんき 順調/じゅんちょう 測定/そくてい 経過/けいか
お湯/おゆ 湯/ゆ 体/からだ 復帰/ふっき 正常/せいじょう 異常/いじょう 発生/はっせい
正常時/せいじょうじ 充電中/じゅうでんちゅう 切断/せつだん 通信/つうしん 失敗/しっぱい 成功/せいこう 再起動/さいきどう
再接続/さいせつぞく 起動/きどう 動作/どうさ 再生/さいせい 停止/ていし 起床/きしょう 就寝/しゅうしん
更新/こうしん 保存/ほぞん 変更/へんこう 表示/ひょうじ 画面/がめん 音楽/おんがく 音質/おんしつ 説明/せつめい
お願い/おねがい 久しぶり/ひさしぶり 宜しく/よろしく 初めまして/はじめまして 初めて/はじめて 目覚/めざ
つくも神/つくもがみ 九十九神/つくもがみ 神様/かみさま 神/かみ 道具/どうぐ 宿る/やどる 魂/たましい
六つ/むっつ ひと声/ひとこえ 女の子/おんなのこ 男の子/おとこのこ 女性/じょせい 男性/だんせい
元の声/もとのこえ 鈴の音/すずのね 店/みせ お客さん/おきゃくさん 太鼓/たいこ 木/き 夜更/よふ
物語/ものがたり 光/ひかり 灯り/あかり 目/め 覚/さ 最後/さいご 最初/さいしょ 眠/ねむ 設定中/せっていちゅう 閉店/へいてん 店番/みせばん 開店/かいてん 戸締まり/とじまり 錠前/じょうまえ 眠れ/ねむれ 手伝/てつだ 目覚まし/めざまし
自宅へ/じたくえ 神社へ/じんじゃえ 家へ/いええ 東京へ/とうきょうえ 名古屋へ/なごやえ 部屋へ/へやえ
お茶を入れ/おちゃをいれ 家/いえ 星/ほし 空/そら 扉/とびら 鈴音/すずね 起き/おき 耳元/みみもと 鳴/な
古道具屋へ/ふるどうぐやえ 次/つぎ 一日中/いちにちじゅう 面白/おもしろ
m5stick-s3/えむふぁいぶすてぃっくえすすりー esp32-s3/いーえすぴーさんじゅうにえすすりー
esp32/いーえすぴーさんじゅうに ble/びーえるいー bluetooth/ぶるーとぅーす vr/ぶいあーる
kotone-tts/ことねてぃーてぃーえす studio/すたじお usb-c/ゆーえすびーしー
毎日/まいにち 一日/いちにち 一緒/いっしょ 一番/いちばん 一人/ひとり 二人/ふたり
現在/げんざい 只今/ただいま 今/いま 時刻/じこく 時間/じかん 時/じ 分/ふん 秒/びょう
午前/ごぜん 午後/ごご 予定/よてい 何時/なんじ 何分/なんぷん 何度/なんど 何/なに
年/ねん 月/つき 日/ひ 朝/あさ 昼/ひる 夜/よる 晩/ばん 半/はん 後/ご 前/まえ 間/かん
後で/あとで あと/あと 少し/すこし 頃/ごろ 大体/だいたい 約/やく 目安/めやす
月曜日/げつようび 火曜日/かようび 水曜日/すいようび 木曜日/もくようび 金曜日/きんようび 土曜日/どようび 日曜日/にちようび
温度/おんど 湿度/しつど 気温/きおん 室温/しつおん 温度計/おんどけい 度/ど
最高/さいこう 最低/さいてい 天気/てんき 予報/よほう 晴/は 雨/あめ 曇/くも 雪/ゆき 風/かぜ
予測/よそく 上昇/じょうしょう 上段/じょうだん 中段/ちゅうだん 下段/げだん 目標/もくひょう
設定/せってい 到達/とうたつ 準備/じゅんび 完了/かんりょう 入浴/にゅうよく 可能/かのう
入れ/はいれ 入り/はいり 入っ/はいっ 入る/はいる 入ろ/はいろ 入ら/はいら
温ま/あたたま 暖ま/あたたま 温か/あたたか 暖か/あたたか 熱/あつ 暑/あつ 寒/さむ
上が/あが 下が/さが 下さい/ください 残り/のこり 待/ま 気持ち/きもち 良い/いい
風呂/ふろ 自宅/じたく 部屋/へや 水分/すいぶん 水/みず 補給/ほきゅう 休憩/きゅうけい
瞑想/めいそう 開始/かいし 終了/しゅうりょう 通知/つうち 障害/しょうがい 復旧/ふっきゅう
電池/でんち 残量/ざんりょう 充電/じゅうでん 接続/せつぞく 確認/かくにん 電源/でんげん
電圧/でんあつ 電力/でんりょく 電流/でんりゅう 消費/しょうひ 充電器/じゅうでんき 音量調整/おんりょうちょうせい 速度/そくど 加熱/かねつ 運転/うんてん 減少/げんしょう 検知/けんち 使用/しよう 空き/あき 容量/ようりょう 済み/ずみ 連続/れんぞく
天狗/てんぐ 勝てる/かてる 何して/なにして 遊ぶ/あそぶ 何して遊ぶ/なにしてあそぶ 勝負/しょうぶ 聞きたく/ききたく 声/こえ 鈴/すず 急須/きゅうす 行灯/あんどん 豆太鼓/まめだいこ 真鍮/しんちゅう 鍵/かぎ 木のこま/きのこま 古道具屋/ふるどうぐや 付喪神/つくもがみ 二度寝/にどね 入浴中/にゅうよくちゅう 進行中/しんこうちゅう 茶/ちゃ 眠る/ねむる 閉めた/しめた 安心/あんしん 寝ろ/ねろ 次は/つぎわ 勝つ/かつ ちはや/ちはや 千早/ちはや 私/わたし 僕/ぼく 君/きみ 皆さん/みなさん 皆/みんな
名前/なまえ 主人/しゅじん 様/さま 元気/げんき 友達/ともだち 仕事/しごと
疲れ/つかれ 帰/かえ 会/あ 嬉し/うれし 楽し/たのし 好き/すき 大好/だいす 大丈夫/だいじょうぶ
世界/せかい 日本語/にほんご 日本/にほん 音声/おんせい 合成/ごうせい 音量/おんりょう
声/こえ 聞/き 聴/き 話/はな 喋/しゃべ 読/よ 文章/ぶんしょう 文字/もじ 自由/じゆう
入力/にゅうりょく 生成/せいせい 試/ため 作/つく 初め/はじめ 使/つか 遊/あそ
猫/ねこ 犬/いぬ 可愛/かわい 神社/じんじゃ 巫女/みこ 大吉/だいきち 引/ひ 幸せ/しあわせ
小吉/しょうきち 中吉/ちゅうきち 吉/きち 占い/うらない 運勢/うんせい お神籤/おみくじ
本日/ほんじつ 新し/あたらし 音/おと 気/き 何か/なにか 私達/わたしたち 自分/じぶん
小さ/ちいさ 大き/おおき 開発/かいはつ 中/ちゅう 寝/ね 行/い 来て/きて 思/おも
言葉/ことば 言/い 本当/ほんとう 一回/いっかい 毎朝/まいあさ 毎晩/まいばん
無限大/むげんだい 可能性/かのうせい 名古屋/なごや 東京/とうきょう 市/し
m5sticks3/えむふぁいぶすてぃっくえすすりー m5/えむふぁいぶ vrchat/ぶいあーるちゃっと
kotone/ことね nano/なの chatgpt/ちゃっとじーぴーてぃー muse/みゅーず tts/てぃーてぃーえす ai/えーあい
pc/ぴーしー usb/ゆーえすびー wifi/わいふぁい wi-fi/わいふぁい
`;
  for (const token of words.trim().split(/\s+/)) add(...token.split('/'));
  for (const item of [['天狗のこまち','てんぐのこまち'],['琴葉','ことは'],['蓮','れん'],['影丸','かげまる']]) add(...item);
  for (const list of dict.values()) list.sort((a,b)=>b[0].length-a[0].length);
  const topic = /(りん|こはる|さよ|いぶき|しぐれ|くるり|こまち|てんぐのこまち|わたし|ぼく|きみ|これ|それ|あれ|ここ|そこ|あそこ|あなた|みなさん|みんな|きょう|あした|いま|さん|さうな|おみくじ|おんど|げんざい|とき|わたしたち|おなまえ|なまえ|でんち|きおん|しつど|おふろ|みゅーず|わいふぁい|ぶいあーるちゃっと|ひとり|ふたり|おひる|こんばん|あさ|てんき|ひのいり|のこり|もくひょう|あめ|くもり|はれ|てんきよほう)$/;
  const weekdays = {月:'げつようび',火:'かようび',水:'すいようび',木:'もくようび',金:'きんようび',土:'どようび',日:'にちようび'};
  const gadgetTopic = /(いべんと|あらーむ|たいまー|ばってりー|ふれんど|ぼたん|めっせーじ|さーばー)$/;
  function dateFields(y,m,d) {
    const year = +y, month = +m, day = +d;
    const feb = !y || (year%4===0 && (year%100!==0 || year%400===0)) ? 29 : 28;
    if (month<1 || month>12 || day<1 || day>[0,31,feb,31,30,31,30,31,31,30,31,30,31][month])
      throw Error('日付を確認してください。年、月、日をかなで入力することもできます。');
    return (y?y+'年':'') + m + '月' + d + '日';
  }

  const kanjiDigit = '〇一二三四五六七八九';
  function decimalKanji(s) {
    if (!/[十百千]/.test(s)) return [...s].map(c=>kanjiDigit.indexOf(c)).join('');
    let total = 0, digit = 0;
    for (const c of s) {
      const scale = ({十:10,百:100,千:1000})[c];
      if (scale) { total += (digit || 1) * scale; digit = 0; }
      else digit = digit * 10 + kanjiDigit.indexOf(c);
    }
    return String(total + digit);
  }
  function toYomi(text) {
    if(String(text??'').length>2000)throw Error('入力文は句読点を含めて2,000字以内にしてください。');
    let s = String(text ?? '').normalize('NFKC').toLowerCase()
       .replace(/(?:[|｜]([^|｜《》\n]{1,48})|([一-龥々ヶ]+))《([ぁ-ゖァ-ヶー]{1,100})》/gu,(_,marked,han,kana)=>kana)
       .replace(/[ァ-ヶ]/g, c=>String.fromCharCode(c.charCodeAt(0)-96))
       .replace(/[ゐゑ]/g, c=>c==='ゐ'?'い':'え')
       .replace(/\b\d{1,3}(?:,\d{3})+(?!\d)/g,x=>x.replace(/,/g,''))
       .replace(/[〇一二三四五六七八九十百千]+(?=度|分|秒|時|人|個|本|歳|年|月|日|回|つ|週間|文字)/g,
          (x,i,src)=>x==='一' && ((src[i+1]==='日' && src[i-1]!=='月') || src.startsWith('時停止',i+1)) ? x : decimalKanji(x))
       .replace(/(^|[^\d])(\d{4})([-/])(\d{1,2})\3(\d{1,2})(?![\d/])/g,
          (_,p,y,sep,m,d)=>p+dateFields(y,m,d))
       .replace(/(^|[^\d/])(\d{1,2})\/(\d{1,2})(?![\d/])/g,
          (_,p,m,d)=>p+dateFields('',m,d))
       .replace(/(^|[^\d])(?:(\d{4})年 *)?(\d{1,2})月 *(\d{1,2})日(?!間)/g,
          (_,p,y,m,d)=>p+dateFields(y,m,d))
       .replace(/(\d{1,2}日) *\(([月火水木金土日])\)/g,(_,d,w)=>d+'、'+weekdays[w])
       .replace(/°[ \t]*c/g,'°c')
       .replace(/[−-](?=\d)/g,'まいなす').replace(/\+(?=\d)/g,'ぷらす')
       .replace(/[~〜](?=(?:まいなす|ぷらす)?\d)/g,'から').replace(/[~〜]/g,'ー')
       .replace(/[\r\n]+/g,'。').replace(/\s+/g,' ').trim();
    const sInput = s;
    let out = '';
    while (s) {
      const c = s[0];
      if (/\d/.test(c)) {
        const clock = /^(\d{1,2}) *: *(\d{2})(?: *: *(\d{2}))?(?!\d| *: *\d)/.exec(s);
        if (clock) {
          const [,hour,minute,second] = clock;
          if (+hour>24 || (+hour===24 && (+minute || +second)) || +minute>59 || +second>59)
            throw Error('時刻を確認してください。例　07:05、19:30:15');
          out += number(hour,'時') + (+minute || second!==undefined ? number(minute,'分') : '') +
            (second!==undefined ? number(second,'秒') : '');
          s = s.slice(clock[0].length);
        } else {
          if (/^\d+ *: *\d/.test(s)) throw Error('時刻は 07:05 のように入力してください。');
          const n = /^\d+(?:\.\d+)?/.exec(s)[0];
          s = s.slice(n.length);
          const u = countRE.exec(s);
          out += number(n,u?.[1]);
          if (u) s = s.slice(u[0].length);
        }
        continue;
      }
      const local = dict.get(c)?.find(([k])=>s.startsWith(k));
      const word = root.kotoneLookup?.(s,local?.[0].length||0) || local;
      if (word) {
        out += word[1];
        s = s.slice(word[0].length);
        continue;
      }
      const prev = sInput[sInput.length-s.length-1] || '';
      if (c === 'は' && !/^は(いる|いれ|じめ|やい|やく|なす|しる)/.test(s) &&
          (topic.test(out) || (gadgetTopic.test(out) && !s.startsWith('はじま')) || /[一-龯a-z0-9%°]/.test(prev))) out += 'わ';
      else if (c === 'へ' && /^へ(?:いく|いき|いっ|かえる|かえり|ようこそ|むか|行|帰)/.test(s) &&
          /[ぁ-ゖ一-龯]/.test(prev)) out += 'え';
      else if (/[ぁ-ゖー]/.test(c)) out += c;
      else if (/[、,・:;\/]/.test(c)) out += '、';
      else if (/[。.]/.test(c)) out += '。';
      else if (c === '?' || c === '!') out += c === '?' ? '？' : '！';
      else if (/\s/.test(c)) out += ' ';
      else if (!/[「」『』()【】［］\[\]“”"']/.test(c)) {
        const bad = /^[一-龯々]+|^[a-z]+|^./u.exec(s)[0].slice(0,12);
        throw new Error('「' + bad + '」の読みがわかりません。かなで書くか、地名《ちめい》のように読みを指定してください。');
      }
      s = s.slice(1);
    }
    out = out.replace(/ +/g,' ').replace(/ *([、。！？]) */g,'$1').replace(/[、。！？]+([。！？])/g,'$1').replace(/、+/g,'、').trim();
    if (!/[ぁ-ゖ]/.test(out)) throw new Error('読みたい言葉をかなで書くか、地名《ちめい》のように読みを指定してください。');
    if (out.length>2000) throw new Error('読みは句読点を含めて2,000字以内にしてください。');
    return out;
  }
  root.toYomi = toYomi;
})(window);

(function(scope){
'use strict';
const models=[{}];
const data=["%wasm%"];
const engines=[];
scope.kotoneAPI=()=>engines[0]||(engines[0]=create(Uint8Array.from(atob(data[0]),s=>s.charCodeAt(0))));
function create(bytes){
 const wasm=new WebAssembly.Module(bytes);
 return new WebAssembly.Instance(wasm).exports;
}
function ready(i,text,seed,voice){
 if(!(i>=0&&i<models.length)||!Number.isInteger(i)||!text||text.length>96)throw Error("一つの区切りが長すぎます。");
 const api=engines[i]||(engines[i]=create(Uint8Array.from(atob(data[i]),s=>s.charCodeAt(0))));
 const input=new Uint16Array(api.memory.buffer,api.sentence(),124);
 for(let j=0;j<text.length;++j)input[j]=text.charCodeAt(j);
 if(!Number.isInteger(seed)||seed<1||seed>9999)throw Error("番号は1〜9999で指定してください。");if(typeof voice==="number"){if(!api.voice(voice))throw Error("声を選び直してください。")}else scope.applyRecipe(api,voice);api.seed(seed);const n=api.prepare(text.length);
 if(!n||n>12000)throw Error('ひらがなに直して試してください。');
 return {api,n};
}
// One constant gain per utterance. Use a high shelf then a high pass (K weighting at 16 kHz).
function measure(pcm){
 const biquad=(freq,q,db,pass)=>{
  const k=Math.tan(Math.PI*freq/16000), m=1+k/q+k*k,vh=10**(db/20),vb=vh**.4996667741545416;
  const a1=2*(k*k-1)/m,a2=(1-k/q+k*k)/m;
  const b0=pass?1:(vh+vb*k/q+k*k)/m,b1=pass?-2:2*(k*k-vh)/m,b2=pass?1:(vh-vb*k/q+k*k)/m;
  let z0=0,z1=0;
  return x=>{let y=x*b0+z0;z0=x*b1+z1-y*a1;z1=x*b2-y*a2;return y}
 };
 const first=biquad(1681.974450955533,.7071752369554196,3.999843853973347,false);
 const next=biquad(38.13547087602444,.5003270373238773,0,true);
 let p=0,pk=0;
 for (const v of pcm){let x=next(first(v/32768));p+=x*x;pk=Math.max(pk,Math.abs(v))}
 const dB=10*Math.log10(Math.max(1e-12,p/pcm.length))-.691;
 const gain=Math.min(8,30200/Math.max(1,pk),10**((-23-dB)/20));
 return {dB,gain,pk};
}
function level(pcm){const {gain}=measure(pcm);return pcm.map(x=>Math.round(x*gain))}
function step(api,pcm,j){
 const pos=api.feed();if(!pos)throw Error('音声の合成が中断されました。');
 pcm.set(new Int16Array(api.memory.buffer,pos,128),j*128);
}
async function longGain(pcm,yieldNow){
 const biquad=(freq,q,db,pass)=>{
  const k=Math.tan(Math.PI*freq/16000), m=1+k/q+k*k,vh=10**(db/20),vb=vh**.4996667741545416;
  const a1=2*(k*k-1)/m,a2=(1-k/q+k*k)/m;
  const b0=pass?1:(vh+vb*k/q+k*k)/m,b1=pass?-2:2*(k*k-vh)/m,b2=pass?1:(vh-vb*k/q+k*k)/m;
  let z0=0,z1=0;
  return x=>{let y=x*b0+z0;z0=x*b1+z1-y*a1;z1=x*b2-y*a2;return y}
 };
 const first=biquad(1681.974450955533,.7071752369554196,3.999843853973347,false);
 const next=biquad(38.13547087602444,.5003270373238773,0,true);
 let p=0,pk=0;
 let last=performance.now();for(let i=0;i<pcm.length;i++){if((i&131071)===131071&&performance.now()-last>25){await yieldNow();last=performance.now()}const v=pcm[i];let x=next(first(v/32768));p+=x*x;pk=Math.max(pk,Math.abs(v))}
 const dB=10*Math.log10(Math.max(1e-12,p/pcm.length))-.691;
 const gain=Math.min(8,30200/Math.max(1,pk),10**((-23-dB)/20));
 return {dB,gain,pk};
}
// Segment only after the complete reading has been normalized. The engine sees a
// maximum of 96 UTF-16 kana code units per call. Never use a raw text length as
// the capacity of the shared engine buffer.
const LIMIT=2000, BLOCK=96;
const spoken=s=>/[ぁ-ぢつ-ゖァ-ヂツ-ヶ]/.test(s);
const marker=c=>/[、。！？ ]/.test(c);
const continuation=c=>/[ぁぃぅぇぉゃゅょゎんっーァィゥェォャュョヮンッ]/.test(c);
const canCut=(s,k)=>k===s.length||(!marker(s[k])&&!continuation(s[k])&&!/[っッ]/.test(s[k-1]));
function splitReading(s){
 if(!s||s.length>LIMIT)throw Error('読みは句読点を含めて2,000字以内にしてください。');
 if(!spoken(s))throw Error('「っ」や記号だけでは発音できません。ほかのかなを加えてください。');
 if(/(?:^|[っッ、。！？ ])ー/.test(s))throw Error('「ー」は伸ばしたい音の直後に置いてください。');
 const pieces=[];
 let p=0;
 while(p<s.length){
  const end=Math.min(p+BLOCK,s.length),left=s.length-p;
  let best=0,cost=Infinity;
  // A sentence terminator has priority over a comma. Keep short consecutive
  // sentences intact when a comma lies between them. For text with no natural
  // separator, group more kana to avoid conspicuous mid-word joins.
  const aim=Math.min(84,Math.round(left/Math.ceil(left/84)));
  for(let k=p+1;k<=end;k++){
   if(!canCut(s,k))continue;
   const len=k-p,after=s.length-k,prev=s[k-1];
   const part=s.slice(p,k);
   if(!spoken(part))continue;
   let candidate=Infinity;
   if(k===s.length&&len<=48)candidate=-1;
   else if(/[。！？]/.test(prev))candidate=Math.abs(len-36)*.5 + (len<10?5:0)+(len>48?8:0);
   else if(/[、 ]/.test(prev)&&len>=12)candidate=14+Math.abs(len-36)*.6;
   else if(k===s.length)candidate=36;
   else if(len>=12 && /(ました|でしょう|ですから|だけど|けれども|けれど|だから|そして|ながら|なので|たら|それでも|でした|います|ください|ます|です)$/.test(part))candidate=27+Math.abs(len-40)*.55;
   else candidate=56+Math.abs(len-aim);
   if(after>0 && after<10)candidate+=12;
   candidate=Math.round(candidate*20); // Use the same integer cost as KotoneLong.h.
   if(candidate>=cost)continue;
   if(after>0&&!spoken(s.slice(k)))continue;
   best=k;cost=candidate
  }
  if(!best)throw Error('区切れない長い音があります。句読点や空白を入れてください。');
  pieces.push(s.slice(p,best));p=best
 }
 return pieces
}
scope.kotoneParts=splitReading;
// Bulk playback is intentionally short for longer passages. Single playback
// and its WAV export always use the entire normalized passage.
scope.kotonePreview=s=>{
 if(s.length<=60)return s;
 let end=0;
 for(let k=1;k<=Math.min(s.length,40);k++){
  if(!canCut(s,k)||!spoken(s.slice(0,k)))continue;
  if(/[。！？]/.test(s[k-1])&&k>=5||marker(s[k-1])&&k>=14)return s.slice(0,k);
  if(!end||Math.abs(k-18)<Math.abs(end-18))end=k
 }
 return end?s.slice(0,end):splitReading(s)[0]
};
let gen=0;
scope.cancelVoice=()=>{gen++};
scope.synthesize=async function(i,s,seed,voice,onProgress){
 const id=++gen,parts=splitReading(s),lengths=[];
 let total=0;
 // First pass counts frames, so the final Int16Array needs one allocation only.
 for(let k=0;k<parts.length;k++){
  const {n}=ready(i,parts[k],seed,voice);
  lengths.push(n);total+=n
 }
 if(total>150000)throw Error('音声が長すぎます。何回かに分けてください。');
 const pcm=new Int16Array(total*128);
 let start=performance.now(),done=0,offset=0;
 const yieldNow=async()=>{
  await new Promise(r=>setTimeout(r,0));
  if(id!==gen)throw Error('合成を停止しました。');
  start=performance.now()
 };
 for(let k=0;k<parts.length;k++){
  const part=parts[k],{api,n}=ready(i,part,seed,voice);
  if(n!==lengths[k])throw Error('音声の長さを確認できませんでした。');
  onProgress?.(k+1,parts.length,done/total);
  const begin=offset;
  for(let j=0;j<n;++j){
   step(api,pcm,offset++);
   if((j&15)===15 && performance.now()-start>25){
    onProgress?.(k+1,parts.length,(done+j+1)/total);
    await yieldNow()
   }
  }
  if(api.feed())throw Error('合成した音声の長さが一致しません。');
  // Each plan has 12 lead frames and 34 end frames including the vocoder tail.
  // Shorten *only zero-valued samples*. Never touch speech or the last tail.
  if(k+1<parts.length){
   const tail=part.at(-1);
   const trim=/[。！？]/.test(tail)?5:tail==='、'?22:tail===' '?30:32;
   let remove=0;
   while(remove<trim&&offset-remove>begin){
    let block=offset-remove-1;if(pcm.subarray(block*128,(block+1)*128).some(x=>x))break;
    remove++
   }
   offset-=remove;

  }
  if(k>0&&!marker(parts[k-1].at(-1))&&offset>=begin+8&&!pcm.subarray(begin*128,(begin+8)*128).some(x=>x)){
   pcm.copyWithin(begin*128,(begin+8)*128,offset*128);offset-=8
  }
  done+=n;
  if(performance.now()-start>22)await yieldNow()
 }
 onProgress?.(parts.length,parts.length,1);
 const output=pcm.subarray(0,offset*128);
 if(output.length<350000)return level(output);
 // The same full-file K weighting and gain as short phrases, applied in-place.
 // Yield during both passes so Stop still works on a long passage.
 const {gain}=await longGain(output,yieldNow);
 for(let k=0;k<output.length;k++){
  output[k]=Math.round(output[k]*gain);
  if((k&262143)===262143&&performance.now()-start>25)await yieldNow()
 }
 return output
};

scope.models=models;

})(window);
