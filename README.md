<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="studio/brand/Kotone-TTS-Reverse.svg">
    <img src="studio/brand/Kotone-TTS.svg" width="340" alt="Kotone-TTS">
  </picture>
</h1>

[音声スタジオ](https://chihaya369.github.io/kotone-tts/)　／　[研究・電子工作](https://chihaya369.github.io/kotone-tts/#lab)　／　[モデルカード](MODEL_CARD.md)　／　[実機測定データ](checks/bench-m5.tsv)　／　[English ↓](#english)

オフラインで使う場合は **Code → Download ZIP** で取得し、展開して **index.html** を開いてください。画面上部のタブで切り替えます。

**Kotone-TTS（ことね）で、日本語を話す小さな道具を作ろう。** ESP32-S3 向けの合成エンジンと6人分の声で **約57.9 KB**。発音どおりのかなから、16 kHz の音声を端末内で合成します。

[6人の声を同じ文で比べる（WAV）](samples/Kotone-Nano-Common.wav)　·　[音声付き図解帖](https://chihaya369.github.io/kotone-tts/docs/guide.html)　·　[図解10枚](docs/GALLERY.md)

[![小さな道具に、六人の声を。ESP32-S3 用の合成部分は6人込みで約57.9 KB。](docs/images/01-kotone.png)](docs/GALLERY.md)

「おはちは！　あれれ？　また二度寝するの？」

いつか、小さな人形に、毎朝違うことを話してほしい。そこで、入力した言葉をマイコン自身が声にする仕組みを作りました。ブラウザで好きな声を探して、同じ設定を電子工作に持ち込めます。

オフラインでは ZIP を展開し、[index.html](index.html) の「音声付き図解」から [図解帖](docs/guide.html) を開けます。図をめくりながら、決め台詞と共通文を一人ずつ再生できます。

**図解から始める**　[6人と出会う](docs/GALLERY.md#voices)　·　[声を混ぜる](docs/GALLERY.md#mix)　·　[M5 の操作](docs/GALLERY.md#m5)　·　[小ささの秘密](docs/GALLERY.md#size)

## まずは自分の台詞を読ませる

![スタジオの声選択・試聴・調整画面。鈴のりん、急須のこはる、行灯のさよ、豆太鼓のいぶき、鍵のしぐれ、こまのくるり](docs/studio.png)

1. [Kotone Nano Studio](https://chihaya369.github.io/kotone-tts/) を開きます。オフラインなら ZIP を展開し、ルートの **index.html** を PC の Chrome で開きます。ファイルはこの1枚で動きます。
2. 「決め台詞」→「6人を聴き比べる」。次は「おかえり」を選んで、同じ言葉で声の違いを聴いてみてください。
3. 「おはちわ！ きょうわ、なにしてあそぶ？」など、好きな言葉を入れて「この声を聴く」。再生せずに「WAV保存」を押すこともできます。
4. 「声ガチャ」で別の声を探したり、「混ぜる声」で2人の声を掛け合わせたりできます。ウェブ版では「この声のリンクをコピー」で共有できます。英語表示からは英語で開く声リンクを作れます。名前や台詞は含めません。

**スマホでの保存**　「WAV保存」のあとに「ダウンロード」か、対応端末では「共有・保存」を押します。アプリ内で再生・保存できない場合は、入力文と声コードを控えてSafariかChromeで開いてください。LINEのトークには[外部ブラウザで開くリンク](https://chihaya369.github.io/kotone-tts/?openExternalBrowser=1)が便利です。

![声をつくる画面。りんを選んで、こはるを45%混ぜた声の設定例](docs/images/04-mix.png)

**試してほしい声**　[「しずかなこ」を開く。りんにこはるを45%混ぜて調整した声](https://chihaya369.github.io/kotone-tts/#voice=K6-00DK1-SRGVS-TA6K) ・ 声コード `K6-00DK1-SRGVS-TA6K` ・ [合成したWAV](checks/mix.wav)

標準の設定でうまく読めない言葉は、聞こえてほしいとおりにかなで入力してください。ブラウザと CLI では 73,644 件の読み候補と専用の語彙で漢字を変換します。文脈や人名によって誤る場合は、日本橋《にっぽんばし》や ｜五月雨《さみだれ》のように読みを指定できます。辞書はマイコンには載せません。入力文と変換後の読みは各2,000字まで。長文の比較では冒頭だけを使い、「この声を聴く」では全文を再生します。入力文や音声の外部送信、API キー、マイクは不要です。

## 作った声を持ち出す

| やりたいこと | スタジオで選ぶ項目 | 受け取れるもの |
|---|---|---|
| ゲームや動画で音声を使う | 「WAV保存」。再生前でも保存できます | 読み上げた音声 |
| あとで調整を続ける | 「声ファイルを保存」 | 名前と声の設定を含む JSON |
| 自分の作品に組み込む | 「モデル一式を保存（ZIP）」 | 1人用の声データ、共通の重み、C++17 合成エンジン、使用例、説明書、ライセンス |
| 組み込み済みの声だけ入れ替える | 「M5用に保存」 | 1人分の `KotoneVoice.h` |

声のミックスでは、6人のうち2人の声の特徴を指定した割合で混ぜます。外部モデルの読み込みには対応していません。ZIP はブラウザ内で作成します。入力した台詞や声の名前は ZIP に入りません。

## 小さくできた理由

全員で同じニューラルネットの重みを使います。声ごとに持つのは、各層の出力を調節する係数、話す速さ、声の高さの曲線など **約2.7 KB**。音色の予測は小さなニューラルネット、抑揚の組み立てと波形生成は規則と信号処理が担当します。

![合成部分の容量内訳。共有する重み27,040、6声16,176、プログラムなど14,677バイト](docs/images/08-size.png)

| 何を数えたか | バイト |
|---|---:|
| 共有する4枚の重み行列（8ビット） | 27,040 |
| 6人分のデータ（2,696 × 6） | 16,176 |
| 上の2つの合計 | 43,216 |
| 6人分と合成プログラムを含む ESP32-S3 用オブジェクト | **57,893** |
| 自作の1人だけに絞ったビルド例 | 44,401 |
| 静的 RAM（どちらも） | 8,676 |

[計測値](checks/sizes.txt) は `-Os` でコンパイルした単体の `text + data`、静的 RAM は `data + bss` です。画面、ドライバー、スタック、音声キュー、長文処理、ブラウザ用ファイルは別に数えます。1 KB は 1,000 バイトです。**約57.9 KB は合成エンジンと6人の声の合計です。**

## 自分のプロジェクトで使う

### PC から WAV を作る

Node.js で実行できます。追加パッケージは不要です。出力は 16 kHz・16ビット・モノラルです。

```sh
node cli/kotone.cjs --voice 1 --text "今日は晴れです。" --out hare.wav
node cli/kotone.cjs --code K6-00DK1-SRGVS-TA6K --text "おかえり。" --out welcome.wav
```

[CLI の使い方](cli/README.md)　·　[声の作り方と設定の保存](GUIDE.md)

### C++17 とマイコン

初めての方は、スタジオで「モデル一式を保存（ZIP）」を選びます。ZIP を新しいフォルダーに展開し、その中で次を実行すると、選んだ1人の声でサンプルが作れます。リポジトリを取得した場合は、同じコマンドで標準版を試せます。

```sh
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say
```

`sample.wav` に出力します。同名ファイルは上書きされます。Windows では `say.exe` を実行します。C++ の声 ID は 0〜5、CLI の番号は 1〜6 です。

- [汎用 C++](cpp/KotoneNano.h) は発音どおりのかなを受け取り、128サンプル（8ミリ秒）ずつ波形を返します。一度に120 UTF-16コード単位まで。[長文用の例](example/stream.cpp) は2,000単位まで自動分割します。
- 「M5用に保存」で出力した `KotoneVoice.h` を汎用の `cpp` に置くと、自作の声だけでビルドできます。元のファイルを保管してください。
- [M5StickS3 の6人試聴アプリ](m5stickS3/README-M5.md) は独立した ESP-IDF 開発例です。[画面見本](m5stickS3/preview.png) もあります。6人の自己検査があるので、1人用ヘッダーの実験は汎用の `cpp` で行ってください。

### 実機と模擬試験で分かったこと

M5StickS3 の一括合成版で、りんの **4.352秒の台詞を約0.709秒で合成**しました。ボタン判定やスピーカーの待ち時間を除く波形合成の一例です。

今回のストリーミング試聴版では、32ミリ秒分の音声（1,024バイト）を先に用意し、再生しながら続きを合成します。PC で模擬した6人×2文の全649,856サンプルが、音量調整前の WASM の出力と一致しました。新しい試聴版の実機での発声開始時間と音切れは検証中です。

## 作り方を公開しています

- [学習の記録](docs/TRAINING.md)　Irodori-TTS で見本を作り、33人・313発話をどう使ったか。6人に絞った理由、量子化と学習条件も紹介します。
- [一文が声になるまで](docs/ENGINE.md)　「今日は晴れです。」を例に、読みの決め方から波形生成までを追います。
- [PyTorch で学習して C++ に書き出す](training/README.md)　自分で用意した特徴量から音響モデルを学習し、8ビット量子化、1人用ソースの出力まで試せます。
- [160個の係数を学習する実験](experiments/README.md)　C++17 だけで2人の音響的な特徴を混ぜ、調整前後を聴き比べます。学習素材と初期モデルを含む開発環境一式は非同梱です。
- [改良に参加する](CONTRIBUTING.md)　読み間違いの報告、聞き比べ、別のボードへの移植も歓迎します。音声が途中で切れたら、先頭と語尾のどちらかを教えてください。

## ライセンス

Kotone-TTS 独自部分は [MIT](LICENSE) です。コードとモデルの改変・商用利用・再配布ができます。新しく生成した音声は、商用作品でも Kotone-TTS への表記は任意です。[利用例](docs/USAGE.md) と [学習用ツール・第三者コードの出典](THIRD_PARTY.md) もご覧ください。

制作　[ちはや](https://github.com/chihaya369)　·　X [@chihaya_369](https://x.com/chihaya_369)　·　Kotone-TTS 0.9.3 β

---

## English

**Kotone-TTS** is an offline Japanese text-to-speech engine for ESP32-S3 projects. The synthesis engine and all six voices fit in **57,893 bytes** on the ESP32-S3. Try a voice in your browser, save a WAV file, or export a C++17 kit for a talking clock, toy, or robot.

[Open Studio](https://chihaya369.github.io/kotone-tts/?lang=en) · [Research and hardware demo](https://chihaya369.github.io/kotone-tts/?lang=en#lab) · [Illustrated audio guide](https://chihaya369.github.io/kotone-tts/docs/guide.html?lang=en) · [Compare all six voices (WAV)](samples/Kotone-Nano-Common.wav) · [English-only README](README.en.md)

### Try a Japanese sentence

Use **English** or **日本語** at the top to switch the interface. Speech output is Japanese. To try it offline, select **Code → Download ZIP**, extract the archive, and open `index.html` in Chrome. Text and audio stay on your device.

1. Pick a voice in **Studio**. Paste `今日は晴れです。` (“It’s sunny today.”) into **Japanese text**.
2. Press **Play voice** to listen, or **Play all six** to hear the same sentence in all six voices.
3. Use **Blend with** to blend in a second voice. Adjust the pitch and speed, then press **Save WAV** to save a 16 kHz, 16-bit mono WAV file.
4. Open **Research & Hardware** to inspect the waveform and measure synthesis time in your browser. The M5StickS3 measurements appear separately below the demo.

**On a phone**, tap **Save WAV** and then **Download** or **Share or save** if available. Some in-app browsers block playback or saving. Copy the text and voice code before switching to Safari or Chrome. When sharing in a LINE chat, use [this external browser link](https://chihaya369.github.io/kotone-tts/?lang=en&openExternalBrowser=1).

The browser and CLI use a local dictionary with 73,644 reading entries plus project-specific rules. If a name is misread, specify the reading directly, as in `日本橋《にっぽんばし》`. The input and the resulting reading can each contain up to 2,000 UTF-16 code units. The embedded engine takes phonetic kana, so the dictionary stays off the microcontroller.

### Generate speech from the command line

Run these commands from the repository root with Node.js 18 or later. No npm packages are required.

```sh
node cli/kotone.cjs --voice 1 --text "今日は晴れです。" --out hare.wav
node cli/kotone.cjs --code K6-00DK1-SRGVS-TA6K --text "おかえり。" --out welcome.wav
```

In CLI order, the voices are Rin, Koharu, Sayo, Ibuki, Shigure, and Kururi. The CLI numbers them 1–6 and C++ uses IDs 0–5. [Listen to the second example’s voice in Studio](https://chihaya369.github.io/kotone-tts/?lang=en#voice=K6-00DK1-SRGVS-TA6K).

### Build a C++17 example

To use a custom voice, select **モデル一式を保存（ZIP）** in Studio and extract the kit. Run the following commands from the extracted folder or from the repository root to try the default voice.

```sh
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say
```

On Windows, run `.\say.exe` in PowerShell. The program overwrites `sample.wav` in the current directory.

| Studio control | What it saves |
|---|---|
| 声ファイルを保存 | A JSON preset for further editing in Studio |
| モデル一式を保存（ZIP） | A single-voice C++17 kit with weights, source code, an example, and the license |
| M5用に保存 | A replacement `KotoneVoice.h` for the generic C++ build |

The exported kit uses voice ID 0. Keep the original header for the [M5StickS3 demo](m5stickS3/README-M5.md#english), which runs a six-voice self-test. The [native engine](cpp/KotoneNano.h) produces 128 samples every 8 ms of audio and takes up to 120 UTF-16 code units per call. See the [streaming example](example/stream.cpp) for longer readings.

### Memory and performance

| ESP32-S3 measurement | Size |
|---|---:|
| Shared 8-bit weight matrices | 27,040 bytes |
| Voice data per speaker | 2,696 bytes |
| Engine and six voices | 57,893 bytes |
| Engine and one custom voice | 44,401 bytes |
| Static RAM for either build | 8,676 bytes |

The [object file measurements](checks/sizes.txt) use `text + data` for code and data size and `data + bss` for static RAM. They exclude the stack, playback buffers, drivers, display, long-text helper, and browser files.

In the [M5StickS3 startup test](checks/bench-m5.tsv), each voice spoke one line. The device synthesized 5.9–6.3 seconds of audio per second of processing, including pronunciation preparation and waveform checks. The streaming demo buffers 32 ms of audio before playback. Startup latency and audio dropouts on the streaming build still need hardware testing.

### Research and licensing

The [training notes](docs/TRAINING.md#english) describe how 313 synthesized utterances from 33 voices were used to train the model. The [engine walkthrough](docs/ENGINE.md#english) follows a Japanese sentence from pronunciation to waveform. The repository includes [training examples](training/README.md#english) and a [voice fitting experiment](experiments/README.md#english). The original training corpus and teacher checkpoints are not included.

Kotone’s original code, model weights, and voice presets are available under the [MIT License](LICENSE). You can use synthesized speech commercially without crediting Kotone-TTS. See the [third-party notices](THIRD_PARTY.md#english) for dictionary and component licenses.

Created by [Chihaya](https://github.com/chihaya369) · X [@chihaya_369](https://x.com/chihaya_369) · [日本語に戻る](https://github.com/chihaya369/kotone-tts#readme)
