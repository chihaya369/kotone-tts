# ことねを一緒に育てる

[English ↓](#english)

「ここが聞き取りにくい」という一言からでも参加できます。日本語・英語のどちらでも歓迎します。

## 読みや音を報告する

[Issues](https://github.com/chihaya369/kotone-tts/issues) で、短く再現できる台詞を一つ教えてください。たとえば「今日は晴れです。」が「きょう**は**はれです」と聞こえたとき、画面の読みも「きょうは」なのか、「きょうわ」になっているのかで、調べる場所が変わります。

- 入力文、画面に出た読み、期待した読み、実際にどう聞こえたか
- 声コード、バージョン、ブラウザまたはボード名
- 音が欠けていれば、冒頭・途中・語尾のどこか。同じ声と文章でも毎回起きるか

自分で公開できる短い例を使ってください。Wi-Fi の設定、機器の個体番号、API キー、端末のバックアップは載せないでください。

## ブラウザでの確認

[図解作成用の環境](docs/GALLERY.md) と同じ Chrome と Playwright を使います。ルートで `node checks/test-studio.cjs` を実行すると、見本14本との音声一致、WAV保存、声の調整、データの出し入れ、共有、スマートフォンの画面幅をオフラインで検証します。普段のブラウザやクリップボードには触れません。

## はじめの一歩

| 試したいこと | 触る場所 | 確認方法 |
|---|---|---|
| 読める漢字を増やす | [studio/engine.js](studio/engine.js) | [読みの試験](checks/test-readings.cjs) に新しい文と似た別の文を追加 |
| 語尾の聞き取りやすさを改善 | [cpp/KotoneNano.cpp](cpp/KotoneNano.cpp) | 同じ文章・声・シードで変更前後を比較 |
| 長文の切れ目を自然にする | [cpp/KotoneLong.h](cpp/KotoneLong.h) | [長文テスト](checks/test-long.cpp) で境界直前と直後を確認 |
| 声の違いを調べる | [係数を学習する実験](experiments/README.md) | 0%・35%・自分の好みの値を聴き比べる |
| 別のマイコンに移植 | [出力の例](example/stream.cpp) | ボード・クロック・コンパイラ・RAM・音声長・処理時間を記録 |

## 変更とテスト

1. Fork して短い作業ブランチを作ります。変更の目的は1つに絞ります。
2. ページの編集は `studio` の原本に行い、`python studio/build.py` でルートの `index.html` を更新します。
3. `cpp` の合成器を変更したら、標準6人のヘッダーで `python studio/rebuild_wasm.py --write` を実行します。Zig 0.14.1 と Node.js を使います。`--write` を外すと上書きせずにバイト一致を調べられます。必要なら `--zig` で実行ファイルを指定してください。
4. `m5stickS3/main` にある同名の合成器ファイルも同期させます。M5の台詞や出力が変わる場合は、[実機の期待値](m5stickS3/README-M5.md) も見直してください。
5. `python checks/verify.py` を実行します。Node.js、Python 3.10以降、C++17 コンパイラを使います。Windows では PowerShell で `$env:CXX="clang++"` などコンパイラを指定できます。Windows の検証環境は Node.js 24 と LLVM-MinGW です。
6. Pull Request に目的、再現手順、確認した環境、変化した点を書きます。音が変わる場合は、聴き比べ用の短い例とサイズへの影響があると助かります。

## 音を変えるとき

波形の一致テストは意図した改善にも反応します。見本を更新する前に、語頭と語尾、無音の長さ、割れ、発音の変化を確認します。音量が違うと判断しづらいので、試聴時は音量を合わせてください。学習データを追加するときは、出典と許諾範囲を先に確認します。第三者の録音やモデルをそのまま Pull Request に含めないでください。

プロジェクト独自部分への貢献は [MIT](LICENSE) で共有します。第三者のコードを使う場合は、出典とライセンスを添えてください。

## English

### Contributing

For a pronunciation issue, include a short public example, the displayed reading, the expected sound, voice code or name and seed, browser or board, version and reproduction steps. For dropouts, say whether they occur at the beginning, middle or end. Remove personal text, device backups and credentials.

Run `python checks/verify.py` with Python 3, Node.js and a C++17 compiler. Set CXX if necessary. To check browser changes with Chrome and Playwright, run the following commands from the project root.

~~~sh
python studio/build.py
node docs/build-guide.cjs
node checks/test-studio.cjs
node checks/test-lab.cjs
node checks/test-guide.cjs
~~~

Keep the Japanese and English interfaces aligned. For audio changes, compare identical inputs and seeds before and after, report how the sound changed and check the C++, WASM and M5 copies. Include the source and redistribution terms for new materials. Describe the expected behavior, test results and any limits in the pull request.
