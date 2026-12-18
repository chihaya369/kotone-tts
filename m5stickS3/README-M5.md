# ことね・つくも神 六声試聴版 | M5StickS3 RC2

[English ↓](#english)

## 聴き比べ

![正面Aは再生と停止、側面Bは次の声。Aの長押しで音量、Bの長押しで前の声、同時長押しで共通文との切り替え](../docs/images/06-m5.png)

起動時の「声の確認中」では、6人の決め台詞を無音で合成します。「決め台詞」に変わったら試聴できます。自動で声は流れません。音量は中から始まります。

- **正面の A** で、表示中の声を合成して再生。合成中や再生中にもう一度押すと停止します。
- **側面の B** で、次の人に移って再生。長押しで前の人に戻って再生します。
- **A と B を同時に長押し** すると、選択中の人で「おかえり。きょうも、おつかれさま！」を話します。そのまま B を押すと同じ文で次の声を聴けます。もう一度同時長押しすると決め台詞に戻ります。
- **A だけ長押し** で音量を中 → 大 → 小の順に切り替えます。長押しは約0.65秒です。再起動で初期状態に戻ります。

順番は 01 りん → 02 こはる → 03 さよ → 04 いぶき → 05 しぐれ → 06 くるり → 01 りん。1分間操作も再生もないと画面が暗くなります。

表示番号 01〜06 は診断ログの id 0〜5 に対応します。かなの台詞をM5本体で毎回合成します。録音音声・Wi-Fi・Muse・PCは再生に必要ありません。試聴できるのは決め台詞と共通文の計12通りです。「音声エラー」は音声回路や音量の設定・転送の失敗、「合成エラー」は自己検査または合成の失敗を表します。

## ストリーミング再生

- 16 kHz、16ビット、モノラル。最初の128サンプルを4回、計32ミリ秒分だけ先に生成し、再生を続けながら次の音を合成します。32ミリ秒はキューの音声の長さです。実際の待ち時間は実機でご確認ください。
- 音声の先読み用に1,024バイト、左右同一の転送用に512バイトを静的に確保します。前の版で使った全文用の139,264バイトのPSRAM領域は不要です。合成器、画面、DMA、スタック等は別にメモリを使います。
- 先頭の無音（決め台詞で約96〜112ミリ秒）と語尾を残しています。I2Sの転送が遅れたときは空になったDMA領域を無音に戻し、続く合成音を順番に渡します。ボタンで停止または切り替えた後も、すでに渡した音が短時間残る場合があります。
- PCでの模擬試験では、左右に送った合成波形を1チャンネルずつ取り出して照合し、6人×2文の全649,856サンプルがブラウザ用WASMの音量調整前の出力に一致しました。再生中の停止・声の切り替え・音量変更、転送遅延やエラーも模擬しました。RC2実機の音質・発声遅延・音切れは未検証です。

## 診断の読み方

USBシリアルで起動時と待機中の約5秒ごとに、同じ起動時の測定結果を出します。待機中に再合成はしません。USBシリアルを開く場合の設定は通常115200 bpsです。

- `@kotone test` は6人それぞれの決め台詞の検査結果です。elapsed_us は発音準備・波形検査・タスク待機込みのマイクロ秒単位の時間です。hash は FNV-1a 形式の計算を16ビット標本ごとに適用しています。expected.json と比較できます。浮動小数点演算の微差でハッシュは変わります。
- `@kotone ready version=RC2` の正常時の目安は passed=6 audio=1 screen=1 buffer=1 です。
- 全文転送時に `@kotone playback` と `@kotone stream` が出ます。mode=0 は決め台詞、1 は共通文。playback の elapsed_us は波形生成と先読みキューへのコピーに要した時間の合計です。発音準備、画面描画、音声ドライバーへの送信時間は除きます。
- stream の first_us と total_us は、短押しの解放判定または長押し確定から、最初と最後のブロックを音声ドライバーへ渡し終わるまでのマイクロ秒数です。スピーカーからの実際の発音時刻は含みません。late は直前の転送完了から次の転送呼び出しまで24ミリ秒以上待たされた回数で、音切れの可能性を示す参考値です。
- `@kotone stop` は完了・中断・エラーの際に出ます。cursor は転送したモノラル標本数。error=16 は音声関係、18 は合成関係です。途中で停止・切り替えを行った場合、打ち切った再生の playback と stream は出ません。

## M5StickS3向けサンプルのビルド

M5StickS3（ESP32-S3、8 MBフラッシュと8 MB Octal PSRAM）用です。旧StickCシリーズには対応しません。このソースは独立した試聴用プロジェクトです。通常版の時計などを一緒に動かす機能はありません。既存のブートローダー、パーティション、署名付き構成の個人用バイナリとは互換性を保証しません。既存機への全消去、手動の固定アドレス書き込みは避けてください。

ESP-IDF 6.0.3 の開発シェルで CMakeLists.txt があるこのディレクトリに移動し、次を実行します。初回に esp_codec_dev 1.5.11 を IDF Component Manager で取得します。

    idf.py set-target esp32s3
    idf.py build

main/app.cpp が試聴操作、main/driver.c が基板の入出力、main/lines.inc が台詞と期待標本数、main/view.inc が画面素材です。台詞を変更するときは、seed=4609 で再計測して expected 配列と expected.json も更新してください。1回あたりの入力は発音に合わせたかなで120 UTF-16コード単位までです。

## 使用しているソフトウェア

- main/driver.c は Meta Platforms, Inc. and affiliates の Muse Gadget SDK の M5StickS3 基板ドライバーを改変。LCD直接描画・音声試聴に対応。Apache License 2.0。
- ESP-IDF および esp_codec_dev は Espressif Systems のソフトウェアです。Apache License 2.0。
- ライセンス本文は licences 内にあります。画面文字は Noto Sans JP を画像に描画しています。フォントファイルは含みません。

## English

### Build the standalone six-voice demo

The RC2 target is M5StickS3 with ESP32-S3, 8 MB flash and 8 MB octal PSRAM. Older StickC boards are unsupported. This firmware runs the voice demo alone. In an ESP-IDF 6.0.3 shell, open this directory and run the following commands. The component manager fetches esp_codec_dev 1.5.11 on the first build.

~~~sh
idf.py set-target esp32s3
idf.py build
~~~

Check your bootloader, partition layout and signing requirements before flashing. Avoid a full erase or manual writes to fixed addresses on a configured device.

| Button | Action |
|---|---|
| A, front | Play or stop |
| B, side | Next voice and play |
| Hold B | Previous voice and play |
| Hold A | Cycle volume from medium to high to low |
| Hold A and B | Switch between the shared greeting and character lines |

Hold for about 0.65 seconds. Restarting restores defaults. Edit `main/lines.inc` for phonetic kana, up to 120 UTF-16 code units per call. Recalculate the expected samples with seed 4609 and update the expected array and [expected.json](expected.json).

### Streaming and diagnostics

The queue holds four blocks of 128 samples at 16 kHz, or 32 ms. Mono prefetch needs 1,024 bytes plus 512 bytes for stereo transfer. The queue duration excludes driver and speaker latency. In a PC simulation all 649,856 samples from 12 lines matched the unadjusted WASM output. RC2 audio quality, latency and dropouts still need hardware testing.

Look for `passed=6 audio=1 screen=1 buffer=1` in the ready message. Compare startup hashes with expected.json. The playback timer covers generation and queue copies. Stream first_us and total_us end at driver submission. The late counter tracks gaps of at least 24 ms. A stop message gives the transferred sample count and error codes 16 for audio or 18 for synthesis. See [driver.c](main/driver.c) and the bundled notices for the adapted Muse driver and Espressif components.
