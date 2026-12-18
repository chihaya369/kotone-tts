---
language:
- ja
pipeline_tag: text-to-speech
license: mit
tags:
- embedded
- esp32-s3
- wasm
---

# Kotone-TTS Nano　モデルカード

[English ↓](#english)

日本語の短い案内や会話をマイコン上で合成するための6話者モデルです。ブラウザ版は [index.html](index.html) に、M5StickS3 の実装は [m5stickS3](m5stickS3/README-M5.md) にあります。Node.js 18 以降で試すには、展開したリポジトリのルートで次のコマンドを実行します。

~~~sh
node cli/kotone.cjs --voice 1 --text "明日は東京駅へ行きます。" --out tokyo.wav
~~~

## 入出力と重み

- 入力は発音どおりのかな。Web と CLI では、漢字と数字を前処理してからエンジンに渡します。読みは辞書の最長一致を基本に選びます。固有名詞や同形異音語には「日本橋《にっぽんばし》」のように読みを指定できます。
- 出力は 16 kHz、16 bit、モノラル PCM。標準の声はりん、こはる、さよ、いぶき、しぐれ、くるりです。
- 共通重みは [KotoneShared.inc](cpp/KotoneShared.inc)、各話者のデータは [KotoneVoices.inc](cpp/KotoneVoices.inc) です。[C++ 実装](cpp/KotoneNano.cpp) と組み合わせて使います。
- [学習記録](docs/TRAINING.md) では、Irodori-TTS で作成した合成音声33人分、313発話から特徴量を抽出し、110,846フレームを使用しています。学習元の音声一式は含みません。

## 評価と制約

M5StickS3 で起動時に6人の決め台詞を各1回処理した[計測記録](checks/bench-m5.tsv)では、音声長を処理時間で割った比が5.9〜6.3倍でした。発音準備と波形検査を含みます。繰り返し試行の分布や発声開始遅延は未評価です。別機種での速度、自然さ、他モデルに対する優位性を示す測定ではありません。

[サイズ記録](checks/sizes.txt)の default.o は text と data の合計が57,893バイト、data と bss の合計が8,676バイトです。ブラウザの辞書や、実機側のスタック・再生用バッファ・画面・ドライバーなどは別に必要です。

長文の区切り、アクセント、数詞や人名の読みには誤りが生じます。Web と CLI での入力と変換後の読みは各2,000字までです。用途に合わせて音声を確認してください。

独自モデルと実装は [MIT](LICENSE)。読み辞書や同梱素材の条件は [第三者ライセンス](THIRD_PARTY.md) を参照してください。

## English

### Kotone-TTS Nano model card

The six-voice model synthesizes short Japanese announcements and dialogue on microcontrollers. Input to C++ is phonetic kana. The browser and CLI normalize numbers and use longest-match dictionary lookup for kanji. Correct ambiguous readings with 日本橋《にっぽんばし》. Both text and reading have a limit of 2,000 UTF-16 code units. Output is 16 kHz, signed 16-bit mono PCM.

The [shared weights](cpp/KotoneShared.inc) and [voice data](cpp/KotoneVoices.inc) run with [KotoneNano.cpp](cpp/KotoneNano.cpp). [Training](docs/TRAINING.md#english) used 110,846 frames from 313 synthetic utterances across 33 voices. The original corpus is unavailable here.

The [M5StickS3 test](checks/bench-m5.tsv) synthesized one signature line per voice at 5.9–6.3× real time, including preparation and waveform checks. Repeated trials, first sound latency and comparative naturalness remain unmeasured. [Object sizes](checks/sizes.txt) give 57,893 bytes of code and data and 8,676 bytes of static RAM. Add drivers, display, stack and audio buffers separately. The desktop dictionary is outside this measurement.

Review names, number readings, pitch accents and long-text boundaries for your application. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY.md#english).
