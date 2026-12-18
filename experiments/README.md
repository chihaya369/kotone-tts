# 160個の係数で声を調整する実験

[English ↓](#english)

りんの話すテンポを残して、こはるの響きに少し寄せるとどうなるでしょう。

この実験では、同じ音の条件で2人のモデルを動かし、出てきた**音響特徴の混合値**を学習の目標にします。学習するのは、りんのネットワークの最終層で使う倍率80個とバイアス80個です。結果を1人用の `KotoneVoice.h` として書き出し、[標準の発声例](../example/say.cpp) で聴けます。

必要なのはパソコンとC++17コンパイラです。配布した6人の係数と共有行列を使います。録音、教師モデルの追加ダウンロード、GPUは不要です。

## まずは聴いてみる

標準6人版を展開したリポジトリのルートから実行します。`listen` は実験用の新しいフォルダーです。既に存在する場合は別の名前を使ってください。

### Windows / PowerShell

以下は `clang++` が使える環境での例です。MinGW の場合は `g++` に置き換えられます。

```powershell
New-Item -ItemType Directory listen -ErrorAction Stop
Copy-Item -LiteralPath cpp,example -Destination listen -Recurse
Set-Location listen
clang++ -std=c++17 -O2 -ffp-contract=off ../experiments/fit_voice.cpp -o fit_voice.exe
./fit_voice.exe 0 1 35 new.h
clang++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say.exe
./say.exe
Rename-Item -LiteralPath sample.wav -NewName before.wav
Copy-Item -LiteralPath new.h -Destination cpp/KotoneVoice.h -Force
clang++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say.exe
./say.exe
Rename-Item -LiteralPath sample.wav -NewName after.wav
```

### Linux / macOS

```sh
mkdir listen && cp -R cpp example listen/ && cd listen || exit 1
c++ -std=c++17 -O2 -ffp-contract=off ../experiments/fit_voice.cpp -o fit_voice
./fit_voice 0 1 35 new.h
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say && mv sample.wav before.wav
cp new.h cpp/KotoneVoice.h
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say && mv sample.wav after.wav
```

`before.wav` がりん、`after.wav` が調整後の声です。2つのファイルで「おかえり。きょうも、おつかれさま！」を聴き比べてください。音量は小さめから始めてください。

### 引数を変える

`fit_voice 0 1 35 new.h` は、次の指定です。

| 引数 | 値 | 役割 |
|---|---|---|
| 1 | 0 | りんをベースにする |
| 2 | 1 | こはるの予測値を混ぜる |
| 3 | 35 | 目標の音響特徴をりん65%、こはる35%で作る |
| 4 | new.h | 新規に作る1人用ヘッダー。既存ファイルがあれば停止 |

IDは **0 りん、1 こはる、2 さよ、3 いぶき、4 しぐれ、5 くるり**。混合率は整数の0〜100です。0ならベースの設定をそのまま保存します。100でも声の高さ、音の長さ、最初の3層はベースのままです。別の人の声と完全に一致する仕組みではありません。ブラウザ版の声づくりは複数層の係数や高さも補間するので結果が異なります。

## 学習の中身

[実験コード](fit_voice.cpp) は [本体のC++実装](../cpp/KotoneNano.cpp) を直接読み込みます。実験をビルドするときは `fit_voice.cpp` だけをコンパイルしてください。`say.cpp` をビルドするときには `KotoneNano.cpp` も渡します。

1. 固定シード369から音素とその前後の音、長さ5〜26フレーム、音の中の時点、基本周波数185〜499 Hzを生成します。自然な日本語の出現頻度は再現していません。
2. 各条件で `Talk::predict` を2人分実行します。共有のint8行列、固定小数点の中間値、話者別の補正は実際のエンジンと同じです。合成波形に変換する前の80次元の値を混ぜ、各出力の目標 `t` を作ります。
3. 最後の共有行列の各行とベース側の中間値の内積を2,048で割ります。これを `x` とすると、予測は `s × x + b` です。4,096条件から、出力ごとに重み `0.31 + max(0, t)` を付けた二乗誤差が最も小さくなる倍率 `s` とバイアス `b` を求めます。入力の分散が極端に小さいときは元の値を使います。
4. 次に生成した1,024条件で、目標からの距離を重みなしの二乗平均平方根誤差（RMSE）で比較します。値が小さいほど今回の目標に近い、という意味です。
5. 変更可能な部分は160個のfloat、計640バイトです。書き出し時は残りの設定も含めて、既存の2,696バイトの話者構造体に収めます。C++ヘッダーは文字で記録するため、ファイル自体はこの値より大きくなります。

## 確認したことと限界

WindowsのClangで `0 1 35` を試すと、学習に使わなかった条件でのRMSEは 0.03183518 から 0.02455850 になりました。`0 1 0` のWAVは標準のりんとバイト単位で一致しました。環境によって末尾の値は変わる可能性があります。

これは公開済みの音響モデルを部分的に調整するための追加実験です。33人の共有行列を作った元の学習工程はもっと広い範囲を同時に更新しています。ここで得られる誤差は、文章の聞き取りやすさや、声の自然さを測ったものではありません。特に息の多い声と低い声を混ぜるときは、短い文と長い文の両方で子音、語尾、音量を確かめてみてください。

実験を発展させるなら、実際の例文から条件を抽出したり、話者間の差が大きいときに元の係数からのずれを抑えたりする方法があります。評価に使う文章はあらかじめ分けておくと、調整に使っていない台詞での効果を比べられます。

## English

### Fit a voice with 160 coefficients

This C++17 experiment keeps Rin’s timing and moves her timbre toward Koharu. For the same phonetic input, the two networks produce acoustic features. A weighted blend provides the target for fitting 80 final-layer scales and 80 biases. Training needs only the supplied weights and a C++17 compiler.

Run the Windows or Linux/macOS commands above in a new working directory containing copies of cpp and example. The arguments in `fit_voice 0 1 35 new.h` select Rin as the base, Koharu as the target and a 35% blend. Build and run the original example, rename sample.wav to before.wav, then replace only the copied KotoneVoice.h with new.h. Rebuild and save after.wav. Keep text, seed and playback level fixed for the comparison.

The loss measures agreement with the target features. Listen separately for intelligibility, consonants and clipping. The result is a single-voice header. Preserve the original six-voice files for the device demo.
