# Kotone-TTS ｜ 音声の制作、使用ツールと第三者ライセンス

[English ↓](#english)

## 6人の声ができるまで

キャラクターの声質や話し方を文章で指定して、Irodori-TTS で学習用の音声を合成しました。この音声から音の特徴を抽出し、Kotone 用の小型モデルを学習させました。「りん」の学習には、前身の試作モデルが予測した音の特徴も使っています。

共通部分の学習には33種類の声を使い、標準の声として、りん、こはる、さよ、いぶき、しぐれ、くるりの6人を選びました。サンプルの音声は Kotone で合成しています。スタジオのキャラクターは画面上でプログラムが描画します。

## 参考音声を生成した環境

下記のモデルとツールは学習データを準備する段階で使いました。公開する音声モデルは、合成音声から取り出した特徴量などをもとに Kotone 用に学習したものです。

- [Irodori-TTS-v5-Small](https://huggingface.co/Aratako/Irodori-TTS-v5-Small)（Aratako、MIT 表記）
  Chihiro Arata, [Irodori-TTS v5 Technical Report](https://arxiv.org/abs/2612.20156), 2026.
- [Irodori-TTS-v5-Small-PDD-4step](https://huggingface.co/dena-ai/Irodori-TTS-v5-Small-PDD-4step/blob/main/README_JA.md)（DeNA、MIT 表記）
  Irodori-TTS を4ステップで動かせるように蒸留したモデルです。
- [Semantic-DACVAE-Japanese-32dim-Distilled-Decoder](https://huggingface.co/dena-ai/Semantic-DACVAE-Japanese-32dim-Distilled-Decoder)（DeNA、MIT 表記）
  PDD 版での波形生成に `w384-48k` を使用しました。配布元のライセンス文書には、由来するコーデックの Apache License 2.0 も収録されています。
- [speech.cpp](https://github.com/nyosegawa/speech.cpp)（nyosegawa ほか、MIT 表記）
  開発時に上記のモデルを動かすために使用しました。Kotone の学習では [NumPy](https://numpy.org/) と [PyTorch](https://pytorch.org/) も使用しました。

使用した Q8_0 形式の GGUF ファイルに記録された変換元のリビジョンを示します。

- Irodori-TTS-v5-Small　`c3d7e80b0a139367c55c366b1b66106fed10ba06`
- Irodori-TTS-v5-Small-PDD-4step　`a18e2a2f21398e3b870af86110804d551a6d216c`

ブラウザ版と開発キットには、上記のモデルの重み、実行プログラム、学習に使った参考音声を収録していません。Kotone の実行時にこれらを別途用意する必要もありません。

## M5StickS3 のサンプル

サンプルには第三者のコードと、そのライセンス表記が含まれます。Kotone 独自の部分に適用する MIT ライセンスとは別に扱ってください。

| 対象 | 出典と利用箇所 | 同梱のライセンス |
| --- | --- | --- |
| 基板ドライバー | [Muse Gadget SDK](https://github.com/facebookincubator/muse-gadget-sdk)（Meta Platforms, Inc. and affiliates）の M5StickS3 ドライバーを改変。変更は [driver.c](m5stickS3/main/driver.c) に注記しています。 | [Apache License 2.0](m5stickS3/licences/Muse-Apache-2.0.txt) |
| ファームウェアの開発環境 | [ESP-IDF](https://github.com/espressif/esp-idf)（Espressif Systems） | [Apache License 2.0](m5stickS3/licences/ESP-IDF-Apache-2.0.txt) |
| 音声出力 | [esp_codec_dev](https://components.espressif.com/components/espressif/esp_codec_dev)（Espressif Systems） | [Apache License 2.0](m5stickS3/licences/esp_codec_dev-Apache-2.0.txt) |
| 液晶画面の文字 | [Noto Sans JP](https://github.com/notofonts/noto-cjk/blob/main/Sans/LICENSE) を画面画像に描画。フォントファイルは含みません。 | [SIL Open Font License 1.1](m5stickS3/licences/NotoSansJP.txt) |

## 声を使うときのお願い

Irodori-TTS と DeNA のモデルカードには、声の利用に関する注意事項があります。実在の人の声を本人の明確な同意なくまねたり、その人になりすましたりしないでください。人を欺く音声や誤情報を広める音声の作成、第三者の権利を侵害する利用はお控えください。合成した声が偶然誰かの声に似ることもあります。

このお願いは上流モデルの注意事項を紹介するものです。Kotone 独自の部分の MIT ライセンスに利用条件を加えるものではありません。


## Web・CLI の漢字読み辞書

[Google Mozc のオープンソース辞書](https://github.com/google/mozc/tree/ab464869f9730206a0d79a38490f25a7bc4d727f/src/data/dictionary_oss) から、漢字で始まる語とかなの読みを抽出し、低コストの候補を優先しました。Mozc の変換エンジンは使用していません。生成した読み辞書とその配布条件は studio/lexicon.js と index.html にも収録しています。

~~~text
Kotone reading candidates from google/mozc ab464869f9730206a0d79a38490f25a7bc4d727f, src/data/dictionary_oss/dictionary0[0-9].txt.
Selected kanji-initial entries by cost. Reverse lookup only. No Mozc runtime.
Copyright 2010-2018, Google Inc.
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are
met:

  * Redistributions of source code must retain the above copyright
    notice, this list of conditions and the following disclaimer.
  * Redistributions in binary form must reproduce the above
    copyright notice, this list of conditions and the following disclaimer
    in the documentation and/or other materials provided with the
    distribution.
  * Neither the name of Google Inc. nor the names of its
    contributors may be used to endorse or promote products derived from
    this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS
"AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT
LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR
A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT
OWNER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.

---

Files: src/data/dictionary*

Copyright 2000, 2001, 2002, 2003 Nara Institute of Science
and Technology.  All Rights Reserved.

Use, reproduction, and distribution of this software is permitted.
Any copy of this software, whether in its original form or modified,
must include both the above copyright notice and the following
paragraphs.

Nara Institute of Science and Technology (NAIST),
the copyright holders, disclaims all warranties with regard to this
software, including all implied warranties of merchantability and
fitness, in no event shall NAIST be liable for
any special, indirect or consequential damages or any damages
whatsoever resulting from loss of use, data or profits, whether in an
action of contract, negligence or other tortuous action, arising out
of or in connection with the use or performance of this software.

A large portion of the dictionary entries
originate from ICOT Free Software.  The following conditions for ICOT
Free Software applies to the current dictionary as well.

Each User may also freely distribute the Program, whether in its
original form or modified, to any third party or parties, PROVIDED
that the provisions of Section 3 ("NO WARRANTY") will ALWAYS appear
on, or be attached to, the Program, which is distributed substantially
in the same form as set out herein and that such intended
distribution, if actually made, will neither violate or otherwise
contravene any of the laws and regulations of the countries having
jurisdiction over the User or the intended distribution itself.

NO WARRANTY

The program was produced on an experimental basis in the course of the
research and development conducted during the project and is provided
to users as so produced on an experimental basis.  Accordingly, the
program is provided without any warranty whatsoever, whether express,
implied, statutory or otherwise.  The term "warranty" used herein
includes, but is not limited to, any warranty of the quality,
performance, merchantability and fitness for a particular purpose of
the program and the nonexistence of any infringement or violation of
any right of any third party.

Each user of the program will agree and understand, and be deemed to
have agreed and understood, that there is no warranty whatsoever for
the program and, accordingly, the entire risk arising from or
otherwise connected with the program is assumed by the user.

Therefore, neither ICOT, the copyright holder, or any other
organization that participated in or was otherwise related to the
development of the program and their respective officials, directors,
officers and other employees shall be held liable for any and all
damages, including, without limitation, general, special, incidental
and consequential damages, arising out of or otherwise in connection
with the use or inability to use the program or any product, material
or result produced or otherwise obtained by using the program,
regardless of whether they have been advised of, or otherwise had
knowledge of, the possibility of such damages at any time during the
project or thereafter.  Each user will be deemed to have agreed to the
foregoing by his or her commencement of use of the program.  The term
"use" as used herein includes, but is not limited to, the use,
modification, copying and distribution of the program and the
production of secondary products from the program.

In the case where the program, whether in its original form or
modified, was distributed or delivered to or received by a user from
any person, organization or entity other than ICOT, unless it makes or
grants independently of ICOT any specific warranty to the user in
writing, such person, organization or entity, will also be exempted
from and not be held liable to the user for any such damages as noted
above as far as the program is concerned.

---

Files: src/data/dictionary*

Public Domain Dataです。使用・変更・配布に関しては一切の制限をつけません。
商品などに組み込むことも自由に行なってください。すでにいくつかの辞書には沖縄辞書が採用されています。
勝手ながら、沖縄辞書に寄贈された辞書も in the Public Domain' 扱いとさせていただきます。

Open source mozc dictionary is different from the dictionary
used for Google Japanese Input. The differences are as follows:

- Large vocabulary set generated from the Web corpus is not included.
- The vocabulary set is basically the same as that of IPAdic.
  The licenses of IPAdic is found below.
  Here's the version of IPAdic Mozc uses.
  * mecab-ipadic-2.7.0-20070801 (ipadic-2.7.0)
- Okinawa Dictionary is used to enrich named entities.
  http://sourceforge.jp/projects/o-dic/
  The license of Okinawa dictionary is found below.
- Google manually added some extra adjective/verbs which are not in IPAdic.
- Many Katakana words are included in the dictionary. They are collected as unknown words
  during the text processing over the Web data.
- To improve the conversion quality of Mozc, several compound words
  (like 社員証, 再起動) are added. We basically collected these compounds from the Web
  by using MeCab and IPAdic.
- Open source version doesn't include Japanese postal code dictionary.

You can add zip code dictionary by follows:
1. Download zip code data from http://www.post.japanpost.jp/zipcode/download.html
2. Extract them
3. Update zip_code_seed.tsv by
  PYTHONPATH="${PYTHONPATH}:../../"  \
    python ../../dictionary/gen_zip_code_seed.py \
    --zip_code=KEN_ALL.CSV --jigyosyo=JIGYOSYO.CSV >> dictionary09.txt


-------------------------------------------------------------------------------
IPAdic is licensed as follows:

Copyright 2000, 2001, 2002, 2003 Nara Institute of Science
and Technology.  All Rights Reserved.

Use, reproduction, and distribution of this software is permitted.
Any copy of this software, whether in its original form or modified,
must include both the above copyright notice and the following
paragraphs.

Nara Institute of Science and Technology (NAIST),
the copyright holders, disclaims all warranties with regard to this
software, including all implied warranties of merchantability and
fitness, in no event shall NAIST be liable for
any special, indirect or consequential damages or any damages
whatsoever resulting from loss of use, data or profits, whether in an
action of contract, negligence or other tortuous action, arising out
of or in connection with the use or performance of this software.

A large portion of the dictionary entries
originate from ICOT Free Software.  The following conditions for ICOT
Free Software applies to the current dictionary as well.

Each User may also freely distribute the Program, whether in its
original form or modified, to any third party or parties, PROVIDED
that the provisions of Section 3 ("NO WARRANTY") will ALWAYS appear
on, or be attached to, the Program, which is distributed substantially
in the same form as set out herein and that such intended
distribution, if actually made, will neither violate or otherwise
contravene any of the laws and regulations of the countries having
jurisdiction over the User or the intended distribution itself.

NO WARRANTY

The program was produced on an experimental basis in the course of the
research and development conducted during the project and is provided
to users as so produced on an experimental basis.  Accordingly, the
program is provided without any warranty whatsoever, whether express,
implied, statutory or otherwise.  The term "warranty" used herein
includes, but is not limited to, any warranty of the quality,
performance, merchantability and fitness for a particular purpose of
the program and the nonexistence of any infringement or violation of
any right of any third party.

Each user of the program will agree and understand, and be deemed to
have agreed and understood, that there is no warranty whatsoever for
the program and, accordingly, the entire risk arising from or
otherwise connected with the program is assumed by the user.

Therefore, neither ICOT, the copyright holder, or any other
organization that participated in or was otherwise related to the
development of the program and their respective officials, directors,
officers and other employees shall be held liable for any and all
damages, including, without limitation, general, special, incidental
and consequential damages, arising out of or otherwise in connection
with the use or inability to use the program or any product, material
or result produced or otherwise obtained by using the program,
regardless of whether they have been advised of, or otherwise had
knowledge of, the possibility of such damages at any time during the
project or thereafter.  Each user will be deemed to have agreed to the
foregoing by his or her commencement of use of the program.  The term
"use" as used herein includes, but is not limited to, the use,
modification, copying and distribution of the program and the
production of secondary products from the program.

In the case where the program, whether in its original form or
modified, was distributed or delivered to or received by a user from
any person, organization or entity other than ICOT, unless it makes or
grants independently of ICOT any specific warranty to the user in
writing, such person, organization or entity, will also be exempted
from and not be held liable to the user for any such damages as noted
above as far as the program is concerned.

-------------------------------------------------------------------------------
Okinawa dictionary is licensed as follows

Public Domain Dataです。使用・変更・配布に関しては一切の制限をつけません。
商品などに組み込むことも自由に行なってください。すでにいくつかの辞書には沖縄辞書が採用されています。
勝手ながら、沖縄辞書に寄贈された辞書も in the Public Domain' 扱いとさせていただきます。



~~~

## English

### Sources and acknowledgments

The team used text descriptions of voices and delivery to generate reference speech with Aratako’s Irodori-TTS v5 Small, DeNA’s four-step distilled model and Japanese decoder, and speech.cpp. The model links, revisions and original notices are listed above. NumPy and PyTorch were used to train the compact Kotone model on extracted features. Rin also uses predictions from an earlier prototype. The distributed audio examples are synthesized with Kotone. Studio draws the character portraits in code.

The M5StickS3 example adapts a Muse Gadget SDK driver and uses ESP-IDF and esp_codec_dev. See the [device notices](m5stickS3/licences) for Apache 2.0 and font license texts. The browser and CLI reading dictionary contains adapted Mozc and IPAdic data. Retain the relevant redistribution notices above and in the dictionary header. Respect the rights of others and avoid misrepresenting generated speech as a real person’s words.
