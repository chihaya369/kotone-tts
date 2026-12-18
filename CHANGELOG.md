# 更新履歴

[English ↓](#english)

## 0.9.3 β　研究・電子工作と漢字読み

- スタジオと技術ページの共通入口を追加。技術ページでは6人の試聴、波形表示、合成時間の計測、WAV保存ができます。
- Web と CLI に読み辞書とルビ指定を追加。C++・WASM・話者データは従来通りです。
- 従来版 Kotone-Studio.html の合成処理を維持し、表示と内蔵の音声付き図解を日英対応にしました。

### スタジオのリニューアル

- 富士山と鳥居をあしらい、6人の声と読ませる言葉を選びやすくしました。スマートフォンでは再生ボタンを画面内に残します。
- 決め台詞は表示用の文章と発音用のかなを分けて表示します。短い文章は再生前にも波形を確認できます。
- 「WAV保存」で、音を鳴らさずに音声ファイルを作れます。図解の3〜5枚目も更新しました。
- 6人の声、合成エンジン、M5StickS3用のプログラムは0.9.3-beta.2と同じです。

## 0.9.3-beta.2　赤い鈴のロゴ

- 英字「Kotone」と赤い鈴をスタジオ、図解帖、説明画像に採用しました。小さなタブアイコンには鈴の切れ目を広げた版を使います。
- 6人の音声モデル、合成エンジン、M5StickS3 用のプログラムは beta.1 と同じです。

## 0.9.3-beta.1　声を持ち出す

- スタジオから、選んだ1人分の声と共通モデル、C++17 の合成エンジンを ZIP に書き出せるようにしました。
- ウェブ版ではスタジオと音声付き図解帖を行き来できます。図解帖の4、5ページからは「しずかなこ」の設定を開きます。
- スタジオ、図解、タブアイコンのマークを統一し、見出しは約57.9 KB（1 KB は1,000バイト）と表記しました。エンジンと6人の声に変更はありません。

## 0.9.2-beta.2　声でめくる図解帖

- 図解10枚と、6人を聴き比べられる音声付きのガイドを追加しました。

## 0.9.2-beta.1　ことねの新しい装い

- スタジオは白、朱、墨、金の4色を基本に、6人の絵をそのまま生かしました。
- パソコンでは6人を一列に、スマートフォンでは3人ずつ並べました。台詞の入力と試聴を声の調整より先に配置しました。
- 名前や決め台詞の編集、元の6人への切り替えは「プロフィール」内にまとめました。
- 合成エンジン、話者データ、K6の声コードは前版と共通です。

## 0.9.1-beta.1　GitHub 公開候補

- プロジェクト独自部分を MIT で配布。スタジオ単体と書き出すヘッダーにも利用条件を収録。
- ウェブ版に声のリンク共有を追加。クリック後に同じ声の設定を再現し、受け取った人の操作で再生。
- 読みの決め方、学習データの作り方、容量の内訳、ストリーミング処理を公開。
- 最終層の係数を学習する C++17 実験、WASM の再ビルド、回帰試験、学習用の参考コードを追加。
- 0.9.0 β と同じ6人のモデルと WASM を使用。既存の K6 声コードと声ファイルに対応。

## 0.9.0 β　試用版

- りん、こはる、さよ、いぶき、しぐれ、くるりの6人を選定。
- ブラウザ、Node.js、汎用 C++17、M5StickS3 用の開発例を収録。

## English

### Release history

- **0.9.3 β** adds Research & Hardware, local kanji readings, pronunciation overrides, English interface controls and an English edition of all ten audio guide diagrams. The original synthesis engine, six voices and M5StickS3 program remain unchanged. The classic standalone edition retains its original reading behavior and now includes the bilingual guide.
- **0.9.3-beta.2** introduces the red bell and Kotone wordmark.
- **0.9.3-beta.1** adds the single-voice C++17 kit and links between the website, audio guide and Shizukanako preset.
- **0.9.2** introduces the illustrated audio guide and updated Studio design.
- **0.9.1** prepares the public GitHub release.
- **0.9.0** is the initial trial edition.
