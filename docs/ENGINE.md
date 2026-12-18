# Kotone-TTS の音声合成のしくみ

[English ↓](#english)

「今日は晴れです。」と入力すると、どこで「は」を「わ」と読み、どこで声の高さや息づかいが決まるのでしょうか。ここでは Kotone Nano の標準 6 人版を対象に、入力からスピーカーへ渡す波形までを追います。

**Kotone は、読みと抑揚を決める規則、小さなニューラルネットワーク、波形を組み立てる信号処理を組み合わせた合成器です。** ネットワークの担当は、今の音がどんな周波数成分をどれだけ含むかを 8 ミリ秒ごとに推定することです。セリフを変えると、その内容に合わせて波形を毎回生成します。

![りんの標準設定による「今日は晴れです。」の読みと実際の合成波形。長さは1.464秒](images/09-wave.png)

## まず一文を試す

リポジトリのルートで次を実行します。Node.js が必要です。保存先には新しいファイル名を使ってください。

```sh
node cli/kotone.cjs --voice 1 --seed 4609 --text "今日は晴れです。" --out hare.wav
```

[ブラウザ版](../index.html) でも、りんを選び、声の設定を標準に戻して同じ文を入力できます。CLI の声番号 1 は C++ の声 ID 0 に対応します。

| 段階 | 同梱の WASM で確認した結果 | 主な処理 |
|---|---|---|
| 入力 | 今日は晴れです。 | [ブラウザ](../studio/editor.js) または [CLI](../cli/kotone.cjs) |
| 読み | きょうわはれです。 | [engine.js](../studio/engine.js) の `toYomi` |
| 発音計画 | 183 フレーム | [KotoneNano.cpp](../cpp/KotoneNano.cpp) の `prepare` |
| 波形生成 | 128 サンプル × 183 回 | 同じファイルの `feed` |
| 出力 | 23,424 サンプル、1.464 秒 | 16 kHz、符号付き 16 ビット、モノラル |

1.464 秒は無音を含む音声の長さです。合成に要する実時間は実行環境で変わります。以降、1 フレームは原則として 128 サンプル、つまり 128 ÷ 16,000 = 0.008 秒を指します。

## 1. 日本語を発音どおりのかなにする

[engine.js](../studio/engine.js) の `toYomi` は文字を NFKC で正規化し、カタカナをひらがなに寄せ、数字、日付、時刻、単位を処理します。語彙表では同じ文字で始まる候補を長い順に調べます。「何曜日」が「何」より先に見つかるので「なんようび」と読めます。助詞の「は」「へ」は、前後の文字や登録した語を手掛かりに一部を「わ」「え」へ変換します。

例文では「今日」が「きょう」になり、直後の「は」が「わ」になります。「晴れ」の「は」は語の一部なのでそのままです。読みを確定できない漢字はエラーとして知らせます。辞書にある語でも文脈によって読みを誤ることがあります。厳密な読みが必要な人名、地名、製品名は発音どおりに入力してください。

組み込み用 C++ では、この辞書や数字変換を呼びません。たとえば時計なら、機器側で時刻から「しちじ ごふん」のような読みを作って渡します。ブラウザと組み込みの音を比較するときは、まず句読点や空白まで同じ読みに揃えます。

## 2. 発音計画で、長さと抑揚を決める

`prepare` が呼ぶ `Talk::plan` は、かな表を引いて発音を内部記号に分けます。「きょ」は 2 文字で 1 つのトークンになり、内部では `k y o` に展開されます。「きょう」のようにオ段の後ろに「う」が続く場合は、その「う」を長い「お」として扱います。`N` は「ん」、`Q` は促音「っ」、`_` は休止です。

各音の基準長は `tm` 表にあります。これに話者別の `timing[音の番号] / 128` を掛け、語頭・語末、隣の母音、子音の種類などで調整します。「す」で終わる特定の条件では、最後の母音を省いて子音を長くします。句が長いときは途中の「が」「わ」「の」などを区切り候補にします。これらは発音記号に基づく近似のため、必ずしも文法上の文節境界と一致しません。

`Talk::compose` では短い句、疑問、感嘆、句の長さなどに応じて共通の抑揚曲線を選びます。曲線は 6 系統 × 6 種類、各 13 点です。句の進み具合に合わせて点の間を 3 次補間し、必要に応じて話者専用の曲線も混ぜます。疑問文の末尾を持ち上げる処理や、強調する場所の音を少し伸ばす処理もあります。このため「そうだよ。」「そうだよ？」「そうだよ！」は同じ声でも読み方が変わります。単語ごとの日本語アクセント辞書は使っていません。

### シードが変えるもの

`seed(1〜9999)` で選んだ整数から、`setup` が発音計画ごとに疑似乱数の状態を作り直します。変わるのは間の長さ、話速、音域、強調位置、抑揚曲線などです。標準は 4609。波形合成器のノイズ発生器は別の固定初期値 377 でリセットされます。シードを変えても発音辞書や音響モデルの重みは同じです。

同じ実装で、読み・声の設定・シード・区切りが同じなら再現できます。長文の途中に句点を加えて区切りが変わると、以降の抑揚も変わり得ます。機種やコンパイラーの浮動小数点の丸め方で波形の下位ビットが違うこともあります。

## 3. 1 フレームの音色を予測する

`Talk::read` は発音計画を 1 フレームずつ進めます。共通の抑揚曲線に強弱や揺れを加えた値を `h` とすると、話者ごとの基本周波数は次の式で求めます。ここで `h` は話者に合わせる直前の値です。

```text
F0 = clamp(話者の基準Hz × (1 + (h − 390) / 390 × 話者の抑揚係数), 80, 700)
```

休止と促音では音響特徴をゼロにします。それ以外の音で `Talk::predict` が 98 個の入力値を作ります。

| 入力 | 次元 | 内容 |
|---|---:|---|
| 今の音、直前の音、直後の音 | 90 | 30 種類の記号から各 1 個を選択。該当要素の値は順に 1.7、0.54、0.61、その他は 0 |
| 音の中での位置 | 4 | 進み具合、中央の山、立ち上がり、終わり |
| 音の長さと高さ | 2 | フレーム数と、およそ log₂(F0 / 390) に相当する値。それぞれ範囲を制限 |
| 境界までの距離 | 2 | 音の両端からおよそ 5 フレームの範囲で効く値 |

[共通の重み](../cpp/KotoneShared.inc) は全結合 4 層です。隠れ層は 3 層、各 80 ユニット。非線形処理には負の値を 0 にする ReLU と、固定小数点への丸めを使います。最後の層は浮動小数点で 80 個の特徴を返します。

| 重み | 入力 → 出力 | 符号付き 8 ビットの要素数 |
|---|---:|---:|
| `w0` | 98 → 80 | 7,840 |
| `w1` | 80 → 80 | 6,400 |
| `w2` | 80 → 80 | 6,400 |
| `w3` | 80 → 80 | 6,400 |
| 合計 | | **27,040** |

`Talk::mat` の計算を出力 1 個について書くと、次のようになります。整数の入力と中間値は 1.0 を 2,048 として表現します。

```text
積和 = Σ (16ビット入力[i] × 8ビット共通重み[k, i])
値[k] = 積和 × (話者のスケール[k] / 2048) + 話者のバイアス[k]
隠れ層の次の入力[k] = round(clamp(値[k], 0, 12) × 2048)
```

1 フレームの推論は 27,040 回の積和です。125 フレームすべてで推論するなら音声 1 秒あたり 338 万回です。休止と促音は推論を省けます。この数には抑揚の計算、後処理、波形合成は含みません。

## 4. 6 人で共有するもの、話者ごとに持つもの

全員が同じ 27,040 バイトの行列を使い、層ごと、出力ごとにスケールとバイアスを変えます。たとえば最初の層で、ある話者では ReLU を越えて次の層に進む値が、別の話者では 0 になる場合があります。声の違いは、基本周波数だけでなく、後段に渡る音色の情報にも現れます。

[話者データ](../cpp/KotoneVoices.inc) 1 人分のサイズは `sizeof(Speaker) == 2696` とコンパイル時に検査しています。

| フィールド | 内容 | バイト |
|---|---|---:|
| `b0…b3`, `s0…s3` | 4 層 × 80 出力 × バイアスとスケール × 4 バイト | 2,560 |
| `hz`, `movement`, `duration`, `gain` | 基準の高さ、抑揚、長さ、音量 | 16 |
| `contour` | 6 系統 × 13 点の話者別曲線 | 78 |
| `timing` | 30 種類の音の相対長 | 30 |
| `formant`, `brightness`, `curveMix` | 響き、明るさ、話者別曲線の割合 | 12 |
| 合計 | 1 人分 | **2,696** |

6 人分のデータと共通行列の合計は 43,216 バイトです。ここにコード、かな表、共通の曲線などが加わります。[ESP32-S3 向けの計測例](../checks/sizes.txt) では、標準 6 人のオブジェクトの `text + data` は 57,893 バイト、1 人版は 44,401 バイト。静的 RAM の `data + bss` はどちらも 8,676 バイトです。実機ではこれにスタック、出力バッファ、デバイスドライバーなどが必要です。ブラウザの WASM ファイルや HTML のサイズも別に考えます。

### 2 人を混ぜた声はどう作るか

[recipe.js](../studio/recipe.js) の `applyRecipe` は 2 人の話者データから作業用の `Speaker` を 1 個作ります。以降の推論は 1 人分です。

- 混合率を `t` とすると、各層のバイアスとスケールは `(1 − t) × A + t × B` です。音ごとの相対長は補間して整数に丸めます。
- 基準の高さは対数軸で補間します。高さの調整を半音単位で加え、`A^(1−t) × B^t × 2^(半音数/12)` を 91〜510 Hz に収めます。これは基準値の範囲です。実際の F0 は抑揚によって変化します。
- 抑揚係数は指定した割合を掛け、長さ係数には `100 / 速さ` を掛けます。速さ 125 なら長さ係数は元の 0.8 倍です。固定の間や丸めがあるので、完成波形がぴったり 0.8 倍になるとは限りません。
- 話者別の曲線は、混合率に各話者の `curveMix` を掛けた重みで平均します。両方とも寄与が 0 なら共通曲線を使います。
- 響きと明るさは選んだ調整値で設定します。響きは倍音の強さを読む周波数位置、明るさは高域と低域のバランスに作用します。

K6 声コードには声の組み合わせ、調整値、シードが入ります。名前や文章は入りません。音声の再現には、同じ標準話者データと互換性のあるエンジンが必要です。1 人用の C++ ヘッダーを書き出すと、補間済みの係数と既定のシードを保存できます。利用側で `voice(KOTONE_VOICE)` と `seed(KOTONE_SEED)` を呼びます。

## 5. 音色の 80 個の値から波形を作る

`predict` の 80 出力は次の 2 組です。基本周波数 F0 は別に渡します。

| 添字 | 表すもの | 波形への変換 |
|---|---|---|
| 0〜47 | 160 Hz 刻みの周期成分の強さ。160〜7,680 Hz の 48 点 | 各倍音の周波数で補間し、正弦波を加算 |
| 48〜79 | 息や摩擦音など、非周期成分の強さ。250 Hz 幅の 32 帯域 | 擬似乱数で位相を決め、逆 FFT で時間波形に変換 |

変換前に `Talk::read` が、音ごとの補正を加えます。「ち」「ふ」「は」では短い摩擦を保ち、破裂音では閉鎖から解放までの変化を強めます。母音の中央では高域のノイズを抑え、始端と終端ほど補正を弱めます。値は振幅に戻すときに二乗するため、特徴量を 0.8 倍すると、ほかの補正がない場合の振幅は約 0.64 倍になります。

**周期成分。** `Vocoder::step` は直前の F0 から今回の F0 へ少しずつ変えながら、32 ビットの位相を進めます。最大 96 本の倍音候補を調べ、7,680 Hz 未満の成分を使い、ごく弱い成分は省きます。各倍音の振幅も前フレームから 128 サンプルかけて移行します。正弦波には 1 周を 2,048 段階に分けた参照関数を使い、保存するのは 4 分の 1 周の 257 点です。

**非周期成分。** `Vocoder::noise` は 256 点の周波数配列を作ります。周波数の刻みは 16,000 ÷ 256 = 62.5 Hz です。4 目盛りずつ同じ帯域とし、直流とナイキスト周波数の値はゼロにします。負の周波数側を正の周波数側の複素共役に揃えて逆 FFT を行い、正弦窓を掛けて 128 サンプルずつ重ねます。前の窓の後半が次のブロックにも残るため、末尾で急に処理を打ち切ると余韻を失います。

最後に両成分を合算し、話者の音量と 32,800 を掛けます。絶対値が 22,500 を超えた部分は緩やかに圧縮し、符号付き 16 ビット PCM に変換します。ブラウザと CLI はさらに全文の周波数重み付きの平均エネルギーとピークを調べて音量を揃えます。C++ の `feed` はこの全文補正を行いません。各実装で波形の一致を調べるなら、補正前の同じ段階を比較します。

## 6. 組み込み機器に音を送る

短文は [KotoneNano.h](../cpp/KotoneNano.h) の関数だけで生成できます。次の `write` には、PCM を受け取ってコピーする関数を渡します。

```cpp
#include "KotoneNano.h"

bool speakOnce(bool (*write)(const short*, int)) {
    constexpr char16_t text[] = u"きょうわはれです。";
    constexpr int n = sizeof(text) / sizeof(text[0]) - 1;
    static_assert(n > 0 && n <= 120);
    if (!write || !voice(KOTONE_VOICE)) return false;
    seed(KOTONE_SEED);
    auto* input = sentence();
    for (int i = 0; i < n; ++i) input[i] = text[i];

    int frames = prepare(n);
    if (frames <= 0) return false;
    for (int i = 0; i < frames; ++i) {
        const short* pcm = feed();
        if (!pcm || !write(pcm, 128)) return false;
    }
    return feed() == nullptr;
}
```

- `sentence()` にコピーする前に長さを確認します。単位は UTF-16 コード単位で、終端のゼロは含めません。`prepare` の戻り値はフレーム数です。0 なら未対応の文字や長さなどを確認します。
- `feed` が返すポインターは次の呼び出しで再利用されます。非同期の音声出力に渡すときは、キュー側へ 256 バイトをコピーしてから戻ります。ステレオ入力の機器なら左右に同じサンプルを送ります。
- 合成状態は 1 つです。同時に 2 文を合成したり、出力関数の中から合成 API を呼び直したりしないでください。次の文の `prepare` は前の発音計画を置き換えます。
- 最後の `feed` と、最後のサンプルがスピーカーで鳴る時刻には差があります。出力キューや DMA が再生を終えるまで待ってからアンプを止めます。

### 長文と区切り

[長文用 C++ ヘッダー](../cpp/KotoneLong.h) の `kotone::speak` とブラウザの `splitReading` は、読みを最大 2,000 単位まで受け、1 区間が 96 単位以内になるよう分けます。句点、読点、空白、「ました」「です」などの文末候補と長さを点数化します。「き」と小さい「ょ」の間などは避けます。先に各区間の計画を検査してから、2 回目に PCM を生成します。C++ は出力関数を順次呼び、ブラウザと CLI は全文をメモリ上で仕上げます。[WAV 書き出し例](../example/say.cpp) も参照してください。

区間の先頭には 12 フレーム、末尾には 34 フレームの休止を設けます。休止の始まりには直前の音が残る場合があります。中間の継ぎ目で短縮するのは連続する完全なゼロのブロックだけです。区間末の短縮上限は文末記号で 5、読点で 22、空白で 30、それ以外で 32 フレームです。区切り記号のない場所で分割した場合、後続区間の先頭 8 フレームもすべてゼロなら省きます。全文の最後は末尾を残します。

### ストリーミングと測定

このエンジンでは、`prepare` 後に音声を 8 ミリ秒分ずつ取り出せます。実際の出力をいつ始めるかはアプリ側で決めます。例文を一括で保持するには 23,424 × 2 = 46,848 バイト必要です。仮に 8 ブロックのモノラルキューなら 2,048 バイトで 64 ミリ秒分を保持できます。実機では別途、ドライバーや DMA の領域を見積もります。

合成倍率は「生成したサンプル数 ÷ 16,000 ÷ 合成にかかった秒数」です。再生待ち時間を含めると別の指標になります。ボタン入力からの応答を評価するときは、受付、最初の PCM 送信、実際の発音の 3 時点を分けます。冒頭には 96 ミリ秒分の休止があり、語頭の子音によっては最初の音がさらに遅れます。キューへの初回書き込みだけでは聞こえ始める時刻を判断できません。

## 7. 改良するなら、どこを調べるか

| 症状 | 最初に見る場所 | 確認方法 |
|---|---|---|
| 漢字の読みが違う | `toYomi` の語彙・数詞・助詞 | 読みを表示し、かなで直接入力した場合と比べる |
| 語尾やアクセントが不自然 | `compose`、`curves`、`contour` | 声とシードを固定し、句読点だけを変えて比べる |
| 「ち」「ふ」などが弱い | `plan` の音の長さと `read` の摩擦・破裂の補正 | 子音の直後に異なる母音が来る短文で確認する |
| 音が割れる、全体が小さい | `gain`、PCM のピーク、全文の音量補正、機器の音量 | 同じ段階の PCM を比較し、スピーカー出力も聴く |
| 頭や末尾が欠ける | 区間の無音処理、バッファの再利用、DMA の終了 | 送ったサンプル数、キューの空振り、最後の非ゼロブロックを記録する |
| 長文で止まる | 入力と読みの両方の長さ、未対応文字、分割位置 | 失敗した区間だけを同じ声とシードで再現する |

### 回帰テスト

リポジトリのルートで標準 6 人版を使います。C++ の例は C++17 対応の GCC 向けです。Windows では最後のコマンドを `.\test-long.exe` に読み替えます。

```sh
node checks/test-readings.cjs
node checks/test-wasm.cjs
node cli/test.cjs
g++ -std=c++17 -O2 -ffp-contract=off checks/test-long.cpp cpp/KotoneNano.cpp -o test-long
./test-long
```

読みの一致、PCM の再現性、切り替えや中止の挙動は自動検査できます。自然さ、聞き取りやすさ、内蔵スピーカーでの音質は、同じ文と再生音量で人が聴き比べて確認します。

## English

### From text to a waveform

Run this from the repository root with Node.js 18 or later. The example means “It’s sunny today.”

~~~sh
node cli/kotone.cjs --voice 1 --seed 4609 --text "今日は晴れです。" --out hare.wav
~~~

1. The browser and CLI call `toYomi` in [engine.js](../studio/engine.js) to normalize numbers and convert kanji to kana. The particle は in this sentence is pronounced わ, giving きょうわはれです。 Override a specific reading with 日本橋《にっぽんばし》. The embedded C++ engine takes phonetic kana directly.
2. [KotoneNano.cpp](../cpp/KotoneNano.cpp) prepares a phoneme sequence. Rules set durations, pitch and pauses using punctuation, the voice’s timing and contour data, and the seed. Here Rin produces 183 frames including silence.
3. Every 8 ms, a 98-dimensional input describes the current and adjacent phonemes, position within the sound, duration and pitch. Four shared 8-bit matrices map 98 → 80 → 80 → 80 → 80. Each speaker scales and offsets the outputs of each layer. The first three layers use ReLU.
4. The first 48 outputs describe a harmonic envelope sampled every 160 Hz up to 7,680 Hz. The synthesizer interpolates amplitudes at harmonic frequencies and sums sinusoids. The remaining 32 outputs describe noise in 250 Hz bands. Pseudorandom phase and an inverse FFT produce the breath and friction component.
5. Each call to `feed` yields 128 signed 16-bit mono samples at 16 kHz. This example yields 23,424 samples, or 1.464 seconds. Consume or copy each block before requesting the next one.

### Where memory goes

The matrices occupy 27,040 bytes. Each voice adds 2,560 bytes of layer parameters plus 136 bytes for pitch, dynamics, duration, gain, contours, timing and timbre. Six voices use 16,176 bytes. Adding 14,677 bytes of code and tables gives 57,893 bytes on ESP32-S3. Budget separately for drivers, stack, UI and playback buffers.

### Isolating a problem

Compare the generated reading with explicit kana for pronunciation issues. For prosody, fix the seed and change punctuation alone. Compare PCM at the same gain stage for clipping or low volume. If an ending disappears, count the submitted samples, inspect queue underruns and wait for DMA to finish. Run `node checks/test-readings.cjs`, `node checks/test-wasm.cjs` and `node cli/test.cjs` to check each layer. See the [device example](../m5stickS3/README-M5.md#english) for streaming diagnostics.
