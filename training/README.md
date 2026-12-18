# 音響モデルを自分の特徴量で学習する

[English ↓](#english)

[train.py](train.py) は、Kotone の学習で用いた4層のネットワーク、話者ごとの補正、ミニバッチの取り方、損失関数、AdamW、行単位の8ビット量子化を切り出した CPU 用の参考実装です。特徴量を入力し、推論用の行列と話者係数を出力します。録音から直接音声モデルを作るには、前段の音素境界の推定と特徴抽出が別途必要です。組み込み用データへの変換例はこのページの最後にあります。

## 動作確認

Python 3 と NumPy、PyTorch を使用します。検証には Windows の NumPy 2.5.1 と PyTorch 2.13.0 を使いました。GPU は不要です。以降のコマンドはリポジトリ直下で実行します。

```sh
python -m pip install numpy torch
python training/train.py --smoke
```

動作確認は一時フォルダーで、架空の2話者・128フレームの数値から4ステップだけ学習します。量子化したファイルを読み直し、配列の型・形状と、浮動小数点での再計算結果が有限であることを確認します。成功すると `PASS` と出ます。音質や実機の固定小数点演算の一致を検査するテストではありません。

## 自分のデータを使う

使用許可のある素材から、下表の4配列を `np.savez("features.npz", X=X, Y=Y, W=W, S=S)` で保存します。N は全話者を合わせたフレーム数です。4配列の同じ行が同じ時刻を指すようにそろえてください。

| 配列 | 形状 | 中身 |
|---|---|---|
| X | (N, 98) | 音素と発声中の位置。浮動小数点 |
| Y | (N, 80) | 非負の音響特徴。浮動小数点 |
| W | (N,) | フレームごとの正の重み。不明なら全て1 |
| S | (N,) | 0から連番の話者ID。整数 |

```sh
python training/train.py features.npz model.npz --steps 7100 --batch 640 --seed 369
```

出力先が既に存在すると停止します。訓練と評価の発話を先に分け、訓練用だけを渡してください。表示される損失は直近の訓練バッチの値です。

## 特徴量の規約

16 kHz の音声を128サンプル（8ミリ秒）ごとに扱います。音素の順は `_aiueoNkstnhmrywgzdbpSJCTfHQIU` です。X の先頭90列は現在・直前・直後の各音素に30列ずつを割り当て、それぞれ対応する1か所だけを 1.70、0.54、0.61 にします。文の端は `_` です。

音素の長さを n フレーム、現在位置を i（0から n−1）、`p = (i + 0.5) / n`、基本周波数を f Hz とすると、残る8列は次の順です。列番号は0始まりです。

```python
X[row, 90:] = [
    2*p - 1, 4*p*(1-p), max(0, 1-4*p), max(0, 4*p-3),
    np.clip((n-13)*0.043, -0.55, 1), np.clip(np.log2(f/390), -2.35, 0.96),
    max(0, 1-6*(i+0.5)/32), max(0, 1-6*(n-i-0.5)/32)
]
```

Y の先頭48列は倍音由来のスペクトル包絡を160 Hz刻みで160〜7,680 Hzに補間した値、残る32列は250 Hz幅の非周期成分です。元の抽出処理では倍音振幅 h を `sqrt(4*h)` に変換してから補間し、非周期成分は帯域エネルギー E に対して `sqrt(14*sqrt(E))` を使いました。音量正規化、基本周波数の推定、周期成分と雑音の分離方法も値に影響します。任意の80次元メルスペクトログラムを渡しても、今の波形合成器が期待する意味にはなりません。

## 何を最適化しているか

- 共有行列は98→80→80→80→80。各層の線形変換に対し、話者ごとに `1 + 増分` を掛け、共通バイアスと話者のバイアスを加えます。最初の3層は ReLU です。
- 複数話者の場合、各バッチの約32%をID 0から、残りを他の全フレームから復元抽出します。他の話者の出現頻度はフレーム数に依存します。隣接音素を確率18.5%でマスクし、長さと音高に乱数を加えます。
- 正解値が大きい成分を `0.31 + Y` で重くした二乗誤差に W を掛けます。特定の音素は重みを1.27倍にします。話者補正が過大にならないように二乗の罰則を加えます。
- AdamW の初期学習率は共有行列0.0027、話者補正0.00255、共通バイアス0.002です。最初の28%以降は余弦曲線に沿って減らします。

## 出力と元の学習との差

出力には各層 i（0〜3）の `w{i}`、`s{i}`、`b{i}` が入ります。行列は行ごとに絶対最大値を127で割った尺度で丸め、int8 で保存します。形状は初層が (80, 98)、残りが (80, 80) です。倍率とバイアスは各 (話者数, 80) の float32 です。倍率に量子化尺度を、バイアスに共通分を折り込みました。復元後の1層は `(x @ w.T) * s[話者ID] + b[話者ID]` です。

元の33話者のコーパス、旧モデル由来の教師予測、特定話者の音高外れ値の補正、個別のデータ除外や検証用分割は含みません。この実装はCPU用で、配布した6人の重みを完全に再現する用途には使えません。出力には抑揚・音長・声の高さなどの追加設定も含まれません。共有行列を学び直すと既存の話者係数との対応が変わるため、両方を組で管理してください。手元で発声まで試すには、既存の6人を使う[出力層の調整実験](../experiments/README.md)から始められます。

## C++ で試聴する

[export_cpp.py](export_cpp.py) で自分の学習結果を1人用のソースに書き出します。Python 3.10 以降と NumPy が必要です。リポジトリのルートで実行してください。

```sh
python training/export_cpp.py model.npz listen --speaker 0 --style 0
cd listen
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say
```

- `--speaker` は自分で学習した話者の番号です。`--style` は基本周波数、抑揚、時間、ゲインなどの設定を借りる標準話者の番号です。0 はりん、5 はくるりです。
- 変換先は新しいフォルダーを指定します。行列と話者データをセットで書き出します。既にあるフォルダーは上書きしません。生成したプログラムは `sample.wav` を作成します。Windows では `./say.exe` を実行します。
- 学習用の特徴量の尺度や音素の順序が推論時と違うと、再生時に音割れや雑音が出ることがあります。まずファイルの波形を確認してから、小音量で試聴してください。
- 元の最終学習ファイルで選定した6人をそれぞれ変換し、元の6人用 C++ と共通文の音量調整前の波形を比較する方法で変換処理を検査しました。ご自身のデータの音質は、文を分けて別に確認してください。

## English

### Train on aligned acoustic features

Use Python 3.10+, NumPy and PyTorch from the repository root. A CPU is sufficient.

~~~sh
python -m pip install numpy torch
python training/train.py --smoke
~~~

The smoke test trains for four steps on synthetic frames and checks the quantized arrays and finite outputs. Evaluate audio quality and hardware arithmetic separately.

### Prepare the data

Store four aligned arrays with `np.savez("features.npz", X=X, Y=Y, W=W, S=S)`. One row represents 128 samples at 16 kHz. Split evaluation utterances off before training.

| Array | Shape | Meaning |
|---|---|---|
| X | N × 98 | Floating-point phonetic context and position |
| Y | N × 80 | Nonnegative acoustic targets |
| W | N | Positive frame weights, default to ones |
| S | N | Consecutive integer speaker IDs starting at zero |

Use phonemes in the order `_aiueoNkstnhmrywgzdbpSJCTfHQIU`. Set one entry in each 30-column group to 1.70 for the current phoneme, 0.54 for the previous and 0.61 for the next. Use `_` at boundaries. For the final eight columns use the Python formula above with zero-based index i within n frames, p = (i + 0.5) / n and frequency f in Hz.

For Y, interpolate transformed harmonic amplitudes `sqrt(4*h)` at 48 frequencies spaced 160 Hz apart. Use `sqrt(14*sqrt(E))` for the 32 noise bands of width 250 Hz. Amplitude normalization, pitch estimation and harmonic separation affect the scale. The synthesizer requires these specific features.

### Train and listen

~~~sh
python training/train.py features.npz model.npz --steps 7100 --batch 640 --seed 369
python training/export_cpp.py model.npz listen --speaker 0 --style 0
cd listen
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say
~~~

Choose fresh output paths. The optimizer uses AdamW with speaker corrections, weighted squared error and a penalty on large corrections. With multiple speakers, approximately 32% of each batch comes from speaker 0. The displayed loss describes the latest training batch. Check held-out sentences separately.

`--speaker` selects your learned voice. `--style` borrows pitch, timing and gain from a stock voice (0–5). The exporter writes the voice and matrices together. Run `.\say.exe` in PowerShell. Inspect sample.wav and start at low volume because a feature scale or phoneme order mismatch can cause clipping.
