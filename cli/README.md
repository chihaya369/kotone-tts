# ことねをコマンドで使う

[English ↓](#english)

Node.js が入った PC で、文章から WAV を作れます。ブラウザ版の声づくりで保存した設定も使えます。音声の合成は PC 内で完結します。

## 最初の一声

キット全体を展開して、`cli` と `studio` が並ぶフォルダーでターミナルを開きます。Node.js 18 以降を想定し、Windows の Node.js 24 で確認しています。追加パッケージは不要です。

```sh
node cli/kotone.cjs --voice 1 --text "おかえり。きょうも、おつかれさま！" --out rin.wav
```

同じフォルダーに `rin.wav` ができます。出力は 16 kHz・16 ビット・モノラルの WAV です。ファイル名が重なると停止します。次の声は別の名前で保存してください。

## 声を選ぶ

| 番号 | 名前 | 宿る道具 |
|---|---|---|
| 1 | りん | 鈴 |
| 2 | こはる | 急須 |
| 3 | さよ | 行灯 |
| 4 | いぶき | 豆太鼓 |
| 5 | しぐれ | 真鍮の鍵 |
| 6 | くるり | 木のこま |

このコマンドの番号は 1〜6 です。C++ の声 ID は 0〜5 です。声を指定しない場合はりんが読みます。

`--seed` は 1〜9999 で指定できます。標準の声の初期値は 4609、自作の声は保存時の値です。同じ文章、声、シードなら同じ音声を再現できます。

```sh
node cli/kotone.cjs --voice 3 --seed 1234 --text "しーっ。おやすみなさい。" --out sayo.wav
```

## 自作の声を使う

ブラウザ版で保存した声ファイルを `--json` で指定するか、声コードを `--code` に貼り付けます。次の 2 つの例では同じ声を使います。`--voice`、`--json`、`--code` はどれか 1 つを選びます。

```sh
node cli/kotone.cjs --json checks/mix.json --text "おかえり。きょうも、おつかれさま！" --out mix.wav
node cli/kotone.cjs --code K6-00DK1-SRGVS-TA6K --text "おかえり。きょうも、おつかれさま！" --out mix-code.wav
```

実行後に、実際に使った声コードとシードを表示します。`--seed` でシードを上書きしても、元の声ファイルは変わりません。

## 文章をファイルから読む

UTF-8 で保存した文章を `--file` で渡せます。入力文と変換後の読みは、句読点を含めてそれぞれ 2,000 字までです。ブラウザと同じ簡易辞書を使います。人名などの読みが違うときは、発音どおりのかなに直してください。

```sh
node cli/kotone.cjs --voice 2 --file "お話 1.txt" --out "お話 1.wav"
```

ファイルは最大 64 KiB です。UTF-8 の標準入力から読む場合は `--file -` を使います。文中の改行は文の区切りとして扱い、末尾の改行 1 つは無視します。保存先のフォルダーは先に作成してください。

## 確認方法

`node cli/kotone.cjs --help` で使い方を確認できます。`node cli/test.cjs` は、同梱の `samples` と `checks` にある見本と、6 人の波形および自作の声の WAV を照合します。テストは `cli` 内に一時フォルダーを作り、終了時に片付けます。

## English

### Generate a WAV

Run from the repository root with Node.js 18 or later. No extra packages are required. Choose a new output path in an existing directory. The CLI refuses to overwrite files.

~~~sh
node cli/kotone.cjs --voice 1 --text "今日は晴れです。" --out rin.wav
node cli/kotone.cjs --voice 3 --seed 1234 --text "しーっ。おやすみなさい。" --out sayo.wav
node cli/kotone.cjs --code K6-00DK1-SRGVS-TA6K --text "おかえり。" --out mix.wav
~~~

The CLI numbers Rin, Koharu, Sayo, Ibuki, Shigure and Kururi from 1 to 6. C++ uses 0 to 5. Choose one of `--voice`, `--json checks/mix.json` or `--code`. Default voice is Rin. The stock seed is 4609. Override it with a value from 1 to 9999. The same text, settings and seed reproduce the same audio.

Use `--file "story.txt"` for UTF-8 files up to 64 KiB or `--file -` for standard input. Internal line breaks separate phrases. The input and normalized reading are each limited to 2,000 UTF-16 code units. Override names with phonetic kana or 日本橋《にっぽんばし》. The output is 16 kHz, 16-bit mono PCM in a WAV container.

Run `node cli/kotone.cjs --help` for options and `node cli/test.cjs` to compare the six voices and the custom blend with the bundled references.
