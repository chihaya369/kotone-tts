# 図解でわかる ことね ｜ Kotone-TTS

[English ↓](#english)

[音声付きの図解帖を開く](../docs/guide.html)　·　オフラインでは [guide.html](guide.html) をダウンロードし、Chrome で開けます。

気になるところから開けます。画像の下には実際の声や設定、プログラムへのリンクがあります。

1. [小さな道具に、六人の声を](#kotone)
2. [つくも神の声を聴き比べる](#voices)
3. [スタジオで最初のひとこと](#studio)
4. [りんとこはるを混ぜる](#mix)
5. [声の設定と音声を保存する](#save)
6. [M5StickS3 のボタン操作](#m5)
7. [自分で作った声を組み込む](#cpp)
8. [約57.9 KB の内訳](#size)
9. [一文が波形になるまで](#wave)
10. [こまちから始まった声づくり](#training)

<a id="kotone"></a>

## 01　小さな道具に、六人の声を

![ESP32-S3 の中でかなを音声にします。ネット接続は不要です。約57.9 KB は合成部分と6人分のデータで、画面とドライバーは別です。](images/01-kotone.png)

ESP32-S3 の中でかなを音声にします。ネット接続は不要です。約57.9 KB は合成部分と6人分のデータで、画面とドライバーは別です。

[プロジェクトの概要](../README.md)　·　[利用条件](USAGE.md)

<a id="voices"></a>

## 02　つくも神の声を聴き比べる

![鈴のりん、急須のこはる、行灯のさよ、豆太鼓のいぶき、真鍮の鍵のしぐれ、木のこまのくるり。まずは決め台詞を、次は同じ「おかえり」を聴いてみてください。](images/02-voices.png)

鈴のりん、急須のこはる、行灯のさよ、豆太鼓のいぶき、真鍮の鍵のしぐれ、木のこまのくるり。まずは決め台詞を、次は同じ「おかえり」を聴いてみてください。

[6人の決め台詞を聴く](guide.html)　·　[同じ文を聴き比べる](../samples/Kotone-Nano-Common.wav)

<a id="studio"></a>

## 03　スタジオで最初のひとこと

![声を選び、「読ませる言葉」に台詞を入力して「この声を聴く」を押します。読みが違うときは「きょうわ」のように発音どおりのかなで試しましょう。](images/03-studio.png)

声を選び、「読ませる言葉」に台詞を入力して「この声を聴く」を押します。読みが違うときは「きょうわ」のように発音どおりのかなで試しましょう。

[ウェブ版を開く](../index.html)　·　[使い方を読む](../GUIDE.md)

<a id="mix"></a>

## 04　りんとこはるを混ぜる

![りんを選び、こはるを45%混ぜて、高さ−2半音、響き−6%、明るさ−30、速さ96%、抑揚93%、シード3701に設定します。「声ガチャ」では声質と話し方が、「抑揚ガチャ」ではシードだけが変わります。](images/04-mix.png)

りんを選び、こはるを45%混ぜて、高さ−2半音、響き−6%、明るさ−30、速さ96%、抑揚93%、シード3701に設定します。「声ガチャ」では声質と話し方が、「抑揚ガチャ」ではシードだけが変わります。

[「しずかなこ」を聴く](../checks/mix.wav)　·　[設定ファイル](../checks/mix.json)　·　[作例をスタジオで開く](../index.html#voice=K6-00DK1-SRGVS-TA6K)

<a id="save"></a>

## 05　声の設定と音声を保存する

![話した音は WAV、名前と設定は JSON に保存できます。設定だけを共有するなら、声コードをコピーします。受け取った人は「マイボイス」に貼り付けて「適用」を押します。ウェブ版ではリンクのコピーもできます。](images/05-save.png)

話した音は WAV、名前と設定は JSON に保存できます。設定だけを共有するなら、声コードをコピーします。受け取った人は「マイボイス」に貼り付けて「適用」を押します。ウェブ版ではリンクのコピーもできます。

作例の声コード　`K6-00DK1-SRGVS-TA6K`　·　[コマンドでも使えます](../cli/README.md)

<a id="m5"></a>

## 06　M5StickS3 のボタン操作

![6人試聴版は起動時の確認が終わると、正面の A で再生と停止、側面の B で次の声を再生できます。長押しは A で音量、B で前の声、同時押しで共通文と決め台詞の切り替えです。](images/06-m5.png)

6人試聴版は起動時の確認が終わると、正面の A で再生と停止、側面の B で次の声を再生できます。長押しは A で音量、B で前の声、同時押しで共通文と決め台詞の切り替えです。

[試聴版のビルドと操作方法](../m5stickS3/README-M5.md)　·　[全員の画面見本](../m5stickS3/preview.png)

<a id="cpp"></a>

## 07　自分で作った声を組み込む

![「モデル一式を保存（ZIP）」には、作った声と共通モデル、合成エンジン、使用例が入ります。展開して README.md を開きます。「M5用に保存」は1人分のヘッダーのみを保存します。](images/07-cpp.png)

「モデル一式を保存（ZIP）」には、作った声と共通モデル、合成エンジン、使用例が入ります。展開して README.md を開きます。「M5用に保存」は1人分のヘッダーのみを保存します。

[組み込みの詳細](../GUIDE.md)　·　[まずPCで試す](../example/say.cpp)　·　[長文の例](../example/stream.cpp)

<a id="size"></a>

## 08　約57.9 KB の内訳

![共通の重み27,040バイト、声のデータ2,696バイト×6人、プログラムや表など14,677バイトで合計57,893バイト。ESP32-S3 向けに -Os でビルドした単体の text + data です。](images/08-size.png)

共通の重み27,040バイト、声のデータ2,696バイト×6人、プログラムや表など14,677バイトで合計57,893バイト。ESP32-S3 向けに -Os でビルドした単体の text + data です。

[計測したサイズを見る](../checks/sizes.txt)

<a id="wave"></a>

## 09　一文が波形になるまで

![「今日は晴れです。」を「きょうわはれです。」に変換し、発音の長さや高さを決めます。りんのシード4609で合成した波形は128サンプル×183回、16 kHz で1.464秒分です。](images/09-wave.png)

「今日は晴れです。」を「きょうわはれです。」に変換し、発音の長さや高さを決めます。りんのシード4609で合成した波形は128サンプル×183回、16 kHz で1.464秒分です。

[読み方と波形の作り方](ENGINE.md)　·　[合成エンジンのソース](../cpp/KotoneNano.cpp)

<a id="training"></a>

## 10　こまちから始まった声づくり

![見本を作るために Irodori-TTS を使いました。33人分の313発話をもとに小さなモデルを学習し、声の違いを耳で確かめて6人を選びました。](images/10-training.png)

見本を作るために Irodori-TTS を使いました。33人分の313発話をもとに小さなモデルを学習し、声の違いを耳で確かめて6人を選びました。

[学習の記録](TRAINING.md)　·　[学習コードを試す](../training/README.md)　·　[改良に参加する](../CONTRIBUTING.md)

## ロゴを使う

[赤い鈴と Kotone](../studio/brand/Kotone.svg) はスタジオ用、[Kotone-TTS](../studio/brand/Kotone-TTS.svg) は技術資料用の表記です。暗い背景には白い文字の [Kotone](../studio/brand/Kotone-Reverse.svg) と [Kotone-TTS](../studio/brand/Kotone-TTS-Reverse.svg) を用意しています。鈴だけを使うときは [通常版](../studio/brand/Suzu.svg)、16〜24 px のときは [小さい表示用](../studio/brand/Suzu-Small.svg) を選んでください。

## 図解のデザインを編集する

[図解の原稿とレイアウト](build-images.cjs) に、横長10枚と正方形4枚の両方が入っています。本体のイラストは画面見本をはめ込んだ模式図です。図の書き出しにだけ、Node.js、Chrome、Playwright、sharp を使います。スタジオと図解帖の閲覧には追加インストールは要りません。

```sh
npm install --no-save --package-lock=false playwright@1.62.1 sharp@0.35.6
node docs/build-images.cjs
node docs/build-images.cjs --en
node docs/build-images.cjs --square
```

英語版は `build/art/images-en` に出力されます。確認後、PNG を `docs/images/en` にコピーします。日本語の横長は `build/art/images`、正方形は `build/art/square` に出力されます。Noto Sans JP、Noto Serif JP、Georgia を使っています。環境による文字の幅や再生中の波形の違いを確認し、採用する横長の PNG を `docs/images` にコピーしてください。数値や手順の説明は原稿なので、仕様を変えた場合は文章も更新します。

## 音声付き図解帖を作り直す

図、説明、声の見本を変更したら、ルートで `node docs/build-guide.cjs` を実行します。追加パッケージは不要です。生成する [guide.html](guide.html) には図解10枚、6人の決め台詞と共通文、作例2件、利用条件が含まれます。9枚目の音声は CLI で再合成します。合成器や声を更新した場合は図の波形と秒数も確認してください。

## 図解とスタジオを1つにまとめる

ルートで次のコマンドを実行します。生成した `build/Kotone-Studio.html` は単独で動きます。「音声付き図解」を押すと、内蔵した図解帖を別タブで開きます。軽いウェブ版は引き続き `index.html` から `docs/guide.html` に移動します。

```sh
python3 studio/build.py
node docs/build-guide.cjs
python3 studio/offline.py
```

[図解の先頭へ](#kotone)　·　[README に戻る](../README.md)

## English

### Illustrated guide

[Open the interactive English guide](https://chihaya369.github.io/kotone-tts/docs/guide.html?lang=en) to zoom in on a figure and listen to its Japanese samples with English translations. Select Welcome to compare the same sentence across the six voices.

### 01 Tiny devices. Six voices.

![English diagram 1](images/en/01-kotone.png)

### 02 Meet the six spirits

![English diagram 2](images/en/02-voices.png)

### 03 Hear a Japanese sentence

![English diagram 3](images/en/03-studio.png)

### 04 Blend Rin and Koharu

![English diagram 4](images/en/04-mix.png)

### 05 Save audio and share settings

![English diagram 5](images/en/05-save.png)

### 06 M5StickS3 buttons

![English diagram 6](images/en/06-m5.png)

### 07 Export a C++17 voice kit

![English diagram 7](images/en/07-cpp.png)

### 08 The 57,893-byte footprint

![English diagram 8](images/en/08-size.png)

### 09 How text becomes a waveform

![English diagram 9](images/en/09-wave.png)

### 10 Training on synthesized examples

![English diagram 10](images/en/10-training.png)

### Rebuild the guide

Use the Node.js, Chrome, Playwright and sharp setup listed above. Run `node docs/build-images.cjs --en` for English and omit the flag for Japanese. Inspect the rendered figures under build/art/images-en and build/art/images. Copy approved PNGs into docs/images/en and docs/images respectively. The Studio screenshots use the matching language. The board illustration shows the actual Japanese display.

Run `python studio/build.py`, `node docs/build-guide.cjs` and `python studio/offline.py` to build the website, standalone guide and all-in-one package. Use `python studio/classic.py` to refresh the language controls and guide in the classic edition while retaining its original speech engine. Run `node checks/test-guide.cjs` to check both languages and the audio controls.
