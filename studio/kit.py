"""Embed a deterministic ZIP of the portable sources in the offline Studio."""
from base64 import b64encode
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


SOURCES = (
    "LICENSE", "cpp/KotoneNano.h", "cpp/KotoneNano.cpp", "cpp/KotoneLong.h",
    "cpp/KotoneShared.inc", "example/say.cpp",
)

README = """# ことね ｜ 自作の声で話す C++17 キット

スタジオで選んだ声を、パソコンやマイコン上で合成するためのソース一式です。
通信や追加モデルのダウンロードは不要です。入力した文章や声の名前は含みません。
スタジオで再編集する場合は、声の設定を JSON でも保存しておいてください。

## まずパソコンで音声を作る

1. ZIP を新しいフォルダーに展開し、この README がある場所で端末を開きます。
2. C++17 対応の GCC または Clang でビルドし、実行します。

~~~sh
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say
~~~

Windows の PowerShell ではコンパイラに合わせて c++ を g++ や clang++ に替え、
実行するときは .\\say.exe と入力します。
同じフォルダーに sample.wav ができます。同名ファイルは上書きされます。
この例では合成器の出力をそのまま保存するため、音量を調整するスタジオとは
再生音量が異なることがあります。

3. example/say.cpp の words の中身を発音どおりのかなに変え、UTF-8 で保存して
   もう一度ビルドします。例えば「今日は晴れです。」なら「きょうわはれです。」です。

## 自分の機器に組み込む

- cpp/KotoneVoice.h に1人分の声の係数とシードが入っています。声 ID は 0 だけです。
- cpp フォルダーをプロジェクトに取り込み、KotoneNano.cpp を一緒にビルドします。
  共通の重みは KotoneShared.inc です。6人用の KotoneVoices.inc は使いません。
- example/say.cpp の音声出力を基板に合わせて変更します。16 kHz、符号付き16ビット、
  モノラルの波形を128サンプルずつ受け取り、その場で使用するかコピーしてください。
- 基板用ドライバーや書き込み済みファームウェアは含みません。機器への自動転送は
  ありません。基板に合わせて開発環境を用意し、ビルドと書き込みを行ってください。
  6人分の起動検査をする M5StickS3 試聴版への直接差し替えには使えません。

利用条件は同梱の LICENSE をご覧ください。

## English

This C++17 kit exports one voice and its seed. Keep a JSON preset for editing in Studio.
Extract the ZIP to a new directory and run the build command above from that directory.
Use g++ or clang++ if needed. In PowerShell run .\\say.exe. The example overwrites
sample.wav. Studio adjusts playback gain, so the example may sound louder or quieter.

Change words in example/say.cpp to phonetic kana such as きょうわはれです。 and rebuild.
Save the source as UTF-8. Use voice ID 0. Compile cpp/KotoneNano.cpp with the supplied
KotoneVoice.h and KotoneShared.inc. Consume or copy each 128-sample block immediately.
The output is 16 kHz signed 16-bit mono PCM. Supply your own audio driver, build for
your board and flash it. The six-voice M5StickS3 demo requires its original voice set.
See LICENSE for redistribution terms.
"""


def make_kit(repo_root: Path) -> str:
    """Compress static files once. Only the selected voice is added at run time."""
    archive = BytesIO()
    with ZipFile(archive, "w") as z:
        for name in ("README.md", *SOURCES):
            data = README.encode("utf-8") if name == "README.md" else (repo_root / name).read_bytes()
            entry = ZipInfo(name, (1980, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    script = (repo_root / "studio" / "kit.js").read_text(encoding="utf-8")
    return script.replace("%kit_zip%", b64encode(archive.getvalue()).decode("ascii"))
