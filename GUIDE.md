# Kotone-TTS ｜ Kotone Nano Studio 0.9.3 β

[English ↓](#english)

**古道具屋のつくも神たち**

最後のお客さんが帰ると、店の奥から「ちりん」と音がします。六つの道具が、今日も目を覚ましました。

[音声付きの図解帖](docs/guide.html)　·　[10枚の図解を見る](docs/GALLERY.md)　·　[声の作り方](docs/GALLERY.md#mix)　·　[保存形式の選び方](docs/GALLERY.md#save)　·　[マイコンへの組み込み](docs/GALLERY.md#cpp)

## まず試す

- パソコンの Chrome で [ウェブ版のスタジオを開く](index.html)。ZIP で入手した場合は、展開して index.html を開きます。スタジオだけなら HTML 1枚で動きます。
- [6人の決め台詞](docs/guide.html) と [同じ一文で聴き比べ](samples/Kotone-Nano-Common.wav) を比べられます。決め台詞は図解帖で再生してください。
- [利用条件](docs/USAGE.md) と [声の制作と謝辞](THIRD_PARTY.md) をご覧ください。

## はじめに

index.html を保存し、Chromeなどのブラウザで開きます。HTMLは単体で動きます。ネット接続もマイクも不要です。「6人を聴き比べる」を押すと一人ずつ、下の順番で決め台詞を話します。「おかえり」を選んで同じボタンを押すと、全員で同じ文章を読みます。

| 声ID | 名前 | 宿る道具 | 声の設定 | 元の声 | 試聴開始 |
|---:|---|---|---|---|---:|
| 0 | りん | 鈴 | 女の子 | 天狗のこまち | 0.000 秒 |
| 1 | こはる | 急須 | 女性 | 琴葉 | 4.552 秒 |
| 2 | さよ | 行灯 | 女性・ささやき | ルナ | 8.168 秒 |
| 3 | いぶき | 豆太鼓 | 男性 | 蓮 | 11.608 秒 |
| 4 | しぐれ | 真鍮の鍵 | 男性 | 影丸 | 14.872 秒 |
| 5 | くるり | 木のこま | 男の子 | ハチ | 18.392 秒 |

## 閉店後の顔ぶれ

### りん　鈴のつくも神

目覚まし係のいたずらっ子。耳元でちりんと鳴って起こしにくるのに、なでると先に寝てしまう。

> おはちは！　あれれ？　また二度寝するの？

### こはる　急須のつくも神

京ことばで迎えてくれる店の世話役。話を切り出せずにいると、黙って二杯目を注いでくれる。

> おかえりやす。まあ、お茶でもどうどす？

### さよ　行灯のつくも神

夜だけ目を覚ます小さな灯り。眠れない人に物語をささやく。最後まで聞けた人はまだいない。

> しーっ。眠るまで、そばにいるね。

### いぶき　豆太鼓のつくも神

お祭り育ちの景気のいい兄貴。誰かが一歩を踏み出す瞬間に、一発だけ背中を押す音を鳴らす。

> よし、いくぞ！　せーの、どん！

### しぐれ　鍵のつくも神

店の戸締まりを任された無口な番人。どんな錠前も開けられるけれど、人の日記にだけは手を出さない。

> 鍵は閉めたぞ。安心して、寝ろ。

### くるり　こまのつくも神

勝負が大好きな末っ子。負けるともう一回、勝ってももう一回。うれしくなるとその場で回り出す。

> もう一回！　次は、ぼくが勝つからね！

## 名前や設定を変える

キャラクターを選び、「プロフィール」→「設定を編集」を押します。名前、宿る道具、設定、決め台詞、発音用の読みを直して「この端末に保存」を押してください。読みの例は「おはちわ！」です。名前と設定を変えても声質やイラストは変わりません。

- 「この子を初期設定に戻す」で最初のつくも神の設定に戻せます。画面内で確認してから保存してください。
- 「プロフィール」内の「元の名前と設定に戻す」を押すと、この6人の以前の名前、役柄、決め台詞、イラストに切り替わります。「つくも神に戻す」でつくも神の設定に戻ります。
- 編集はこのブラウザ内で保存されます。ファイルを移動した場合やブラウザの設定によって復元できないことがあります。声ファイルや声コードにキャラクターの設定文は入りません。

## 自分の声をつくる

ウェブ版では「この声のリンクをコピー」で設定を共有できます。名前と入力文はリンクに入りません。リンクを開いた後に「この声を聴く」を押してください。ファイルを直接開いたときは、声コードをコピーして受け渡します。

「混ぜる声」を選んで、つまみを動かします。2人の学習済みの声質データを補間し、読みから新しい音声を合成します。音程、響き、明るさ、速さ、抑揚を調整できます。「元の声と比較」で変化を確認できます。録音から話者を学習する機能はありません。

「声ガチャ」は声質と話し方、「抑揚ガチャ」はシードだけを変更します。1〜9999のシードを使えます。「一つ戻す」で声の変更を戻せます。「マイボイス」の名前欄は作った声用です。上段の登場人物の編集とは別に保存されます。

- 「お気に入りへ」でこのブラウザ内に最大24件保存できます。
- K6 から始まる声コードは声のパラメーターのみを含みます。受け取った人はこの6人版のコード欄に貼り付けて「適用」を押してください。3人版のK1コードや設定ファイルは3人版で開いてください。
- 「声ファイルを保存」は名前と声の設定をJSONに保存します。「ファイルを開く」で読み込めます。テスト用に checks/mix.json と、そこで指定した設定で「おかえり。きょうも、おつかれさま！」を読んだ checks/mix.wav を付けました。
- 「この声を聴く」の後でWAV保存が使えます。samples に決め台詞の音声と、同じ一文を読み上げる比較用の音声を入れました。合成時に音声ファイルを読み込む必要はありません。
- 入力文と読みはそれぞれ句読点を含めて2,000字まで。通常の比較やガチャでは読みが60字を超えると冒頭だけを使います。全文は「この声を聴く」で再生します。漢字や数字は簡易変換です。名前や読みが違うときはかなで入力してください。

## コマンドでWAVを作る

Node.js を使う場合は、展開後の README.md と同じ場所で次を実行します。新規ファイル rin.wav に保存します。

    node cli/kotone.cjs --voice 1 --text "おかえり。きょうも、おつかれさま！" --out rin.wav

コマンドの番号は1〜6、C++の声IDは0〜5です。声コードや設定ファイルから合成する例は [コマンド版の説明書](cli/README.md) にあります。

## 作った声を合成エンジンと一緒に保存する

1. 1人目を選び、「混ぜる声」で2人目を決めます。たとえば、りんを選んでこはるを45%混ぜます。「元の声と比較」で違いを聴けます。外部の録音や他社モデルは読み込めません。
2. もう一度調整する場合は「声ファイルを保存」も押します。JSON は「ファイルを開く」で読み込めます。
3. 「マイボイス」で「モデル一式を保存（ZIP）」を押します。ブラウザ内で `Kotone-Voice-Kit.zip` が作られます。`cpp/KotoneVoice.h` はすでに選んだ声になっています。
4. 新しいフォルダーに展開して `README.md` を開きます。C++17 の環境で `example/say.cpp` と `cpp/KotoneNano.cpp` を一緒にビルドします。サンプルの台詞は「おかえり。きょうも、おつかれさま！」です。自分の台詞にするには `words` を発音どおりのかなに変更します。

ZIP は1人用のソース一式です。6人試聴版のファームウェアとは別に、基板に合わせて音声出力の処理を用意してください。ZIP やヘッダーを保存しても自動転送はされません。約57.9 KB は6人分の声と合成エンジンを ESP32-S3 向けにビルドしたときの大きさです。ダウンロードするファイルのサイズとは異なります。

## M5などへの組み込み

開発用キットです。音声の合成に必要なC++とWASM、ブラウザ画面と再構築用ファイルを収録しました。[M5StickS3 の試聴サンプル](m5stickS3/README-M5.md) は基板のドライバーを含む独立した開発プロジェクトです。書き込み済みの装置に合わせたファームウェアや学習環境は付属しません。PCで試聴しても本体に自動転送されません。

- 標準6人は cpp 一式をそのまま使用します。声IDは上の表の0〜5で、旧33人版・旧3人版とは対応が違います。
- 汎用の cpp で1人に絞る場合は「M5用に保存」を押します。標準のヘッダーを保管し、cpp/KotoneVoice.h を保存した同名のファイルと差し替えて全体を再ビルドします。保存できないときは「使い方と組み込みのヒント」→「M5用コードを表示」で全文をコピーしてUTF-8のファイルにできます。1人版はID 0だけが有効です。自作の名前や設定文は入りません。6人に戻すときは元のヘッダーに戻して再ビルドしてください。

PCではこのファイルのあるフォルダーを作業場所にして次のコマンドで試せます。Windowsでは say.exe を実行します。作業場所の sample.wav は上書きされます。

```sh
g++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say
```

組み込み時は cpp の一式を同じソースフォルダーに置き、KotoneNano.cpp を1回だけコンパイルします。次の例はC++17です。

```cpp
#include "KotoneLong.h"
extern bool audioWrite(const short* pcm, int samples);

bool hello() {
    if (!voice(KOTONE_VOICE)) return false;
    seed(KOTONE_SEED);
    constexpr char16_t text[] = u"ちはやさん、おはちわ！";
    return kotone::speak(text, sizeof(text) / sizeof(text[0]) - 1, audioWrite);
}
```

audioWrite は機器側で実装します。16 kHz・16ビット・モノラルの128サンプルを8ミリ秒ごとに再生できるようにします。戻る前にデータを消費するか、キューにコピーしてください。続行時は true、中断時は false を返します。最後まで再生してからスピーカーを停止します。合成は同時に1件です。

C++の sentence() に直接書く前に1〜120 UTF-16コード単位であることを確認します。prepare(長さ) が0なら入力エラーです。成功したら feed() が nullptr を返すまで128サンプルずつ受け取ります。長文は KotoneLong.h の speak を使うと、発音どおりのかなを最大2,000単位まで自動分割できます。ブラウザの簡易漢字変換はC++に含まれません。

## M5StickS3 での再生

[6人の画面見本](m5stickS3/preview.png) と [ビルド・操作方法](m5stickS3/README-M5.md) を用意しました。m5stickS3 内のプロジェクトは6人用です。声ごとに起動時の自己検査を行うので、1人用ヘッダーの差し替えは汎用の cpp と example で試してください。

試聴サンプルは6人それぞれの決め台詞と共通文を、その場で合成します。最初に音声32ミリ秒分を用意し、以後は再生しながら合成します。先読みは1,024バイトです。発声までの時間は機器や音声の先頭の無音にも左右されます。ブラウザ版とコマンド版は全文を合成した後に再生または保存します。

## 検証

ESP32-S3向けの単体オブジェクトで text + data は標準6人で57,893バイト、自作1人の試験例で44,401バイト。静的RAMは両方とも8,676バイトです。長文処理の例は別途1,613バイトでした。測定は xtensa-esp32s3-elf-g++ で -Os -std=c++17 -fno-exceptions -fno-rtti -ffp-contract=off を使用しています。リンク後の本体ファームウェア全体やスタック、出力キューの容量は別です。新しいストリーミング版の実機での待ち時間と音切れは未確認です。PCで再生を模擬した6人×2文の全649,856サンプルは、音量調整前のWASM出力と一致しました。

6人×5文×3シードの90件で、旧33人版にある同じキャラクターの出力と音量調整前のPCMが一致しました。音の自然さや認識の正確さを示す試験ではありません。声の学習素材にはIrodori-TTSの合成音声などを用いています。

読みの確認は `node checks/test-readings.cjs`、WAVの確認は `node cli/test.cjs` で行えます。同梱のWASMをNode.jsで検査するには `node checks/test-wasm.cjs` を実行します。旧33人版のWASMを持っている場合は、現行WASMを第1引数、旧33人版を第2引数に指定すると比較できます。旧版は同梱していません。ブラウザ画面は `python studio/build.py` で再構築できます。合成エンジンも変更したときは標準の6人用ヘッダーに戻して、次の例を使います。

```sh
clang++ --target=wasm32-unknown-unknown -std=c++17 -O3 -fno-exceptions -fno-rtti -ffp-contract=off -fno-builtin -fno-stack-protector -nostdlib -c cpp/KotoneNano.cpp -o web.o
wasm-ld --no-entry --export=prepare --export=feed --export=sentence --export=size --export=seed --export=voice --export=profile --export=draft --strip-all web.o -o studio/kotone.wasm
python studio/build.py
```

## English

### Try a voice

Open [Studio in English](https://chihaya369.github.io/kotone-tts/?lang=en) or extract the project and open index.html in Chrome. Select English in the top bar. Audio is in Japanese. The [illustrated audio guide](https://chihaya369.github.io/kotone-tts/docs/guide.html?lang=en) has English translations of all the samples.

1. Select a voice. Rin is a bell, Koharu a teapot, Sayo a lantern, Ibuki a drum, Shigure a brass key and Kururi a spinning top. Open a profile to change its name, story or signature line. The pronunciation field takes kana. Save the profile on this device or restore defaults.
2. Select Welcome to compare the same line, or Signature line for six different phrases. Try 今日は晴れです。 under Japanese text. Check the reading before pressing Play voice. Use 日本橋《にっぽんばし》 to override a name. Both the text and the reading are limited to 2,000 characters. Press Ctrl or ⌘ with Enter to play and Esc to stop.
3. Choose Rin, then Koharu under Blend with. Set the mix to 45%. Change pitch, resonance, brightness, speed or intonation. Compare plays the original first. Use Undo to return to the previous settings. New voice randomizes the voice and delivery. New seed changes only the seed. Try the [Shizukanako preset](https://chihaya369.github.io/kotone-tts/?lang=en#voice=K6-00DK1-SRGVS-TA6K).
4. Save WAV exports the audio. Save JSON keeps the name and settings. Copy voice link or share a K6 code to send only the settings. The browser stores up to 24 favorites. Save important drafts elsewhere before closing the tab.

### Use a custom voice in hardware

Choose Voice kit (ZIP), extract the archive, then open its README. The kit includes a single voice with ID 0, shared weights and a C++17 example. M5 header exports only KotoneVoice.h. Keep the original header for the six-voice demo. Supply kana and route the 16 kHz, signed 16-bit mono output to your audio driver. You must build and flash your own firmware.

See the [CLI examples](cli/README.md#english), [M5StickS3 controls](m5stickS3/README-M5.md#english), [engine notes](docs/ENGINE.md#english) and [validation steps](CONTRIBUTING.md#english).
