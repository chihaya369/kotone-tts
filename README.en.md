[Open Studio](https://chihaya369.github.io/kotone-tts/?lang=en) · [Research and hardware demo](https://chihaya369.github.io/kotone-tts/?lang=en#lab)

Use **English** or **日本語** at the top to change the interface language. Speech output is Japanese. For offline use, open index.html from the extracted ZIP. Browser and CLI support a local Japanese reading dictionary. Override ambiguous readings with 日本橋《にっぽんばし》. Embedded C++ accepts kana.

<h1>
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="studio/brand/Kotone-TTS-Reverse.svg">
    <img src="studio/brand/Kotone-TTS.svg" width="340" alt="Kotone-TTS">
  </picture>
</h1>

Created by [Chihaya](https://github.com/chihaya369) · X [@chihaya_369](https://x.com/chihaya_369)

**Kotone-TTS** (pronounced *ko-to-ne*)

**Six Japanese voices in about 57.9 KB, including the synthesis engine.** Designed for talking objects and ESP32-S3 projects. The same C++17 engine runs in a single offline HTML file via WebAssembly.

[Try the voice studio](https://chihaya369.github.io/kotone-tts/?lang=en) · [Six character lines](https://chihaya369.github.io/kotone-tts/docs/guide.html?lang=en) · [Same sentence, six voices](samples/Kotone-Nano-Common.wav) · [日本語](README.md)

![The six voices of Kotone Nano Studio](docs/studio-en.png)

[Illustrated walkthrough · 10 diagrams](docs/GALLERY.md#english) · [Interactive audio guide](https://chihaya369.github.io/kotone-tts/docs/guide.html?lang=en)

## Say something

Open `index.html` locally in Chrome or use the web demo. Pick a character, type `おかえり。きょうも、おつかれさま！` and press **Play voice** to listen. **Save WAV** exports a 16 kHz, 16-bit mono WAV even before playback. **New voice** randomizes the voice. **New seed** changes only its prosody seed. The hosted version can copy a link to the selected voice. The link includes the recipe and keeps the English interface. It omits the name and text.

**On a phone**, tap **Save WAV** and then **Download** or **Share or save** if available. Some in-app browsers block playback or saving. Copy the text and voice code before switching to Safari or Chrome. When sharing in a LINE chat, use [this external browser link](https://chihaya369.github.io/kotone-tts/?lang=en&openExternalBrowser=1).

The six voices belong to spirits of everyday objects. In CLI order they are Rin (bell), Koharu (teapot), Sayo (lamp), Ibuki (drum), Shigure (key) and Kururi (spinning top). Sayo whispers. C++ uses zero-based IDs 0–5, the CLI uses 1–6.

With Node.js, run these from the repository root. No npm packages are needed.

```sh
node cli/kotone.cjs --voice 1 --text "今日は晴れです。" --out hello.wav
node cli/kotone.cjs --code K6-00DK1-SRGVS-TA6K --text "おかえり。" --out mix.wav
```

Both the browser and CLI support a small Japanese reading dictionary. Use phonetic kana when a word is missing or misread. Input and normalized readings are limited to 2,000 UTF-16 code units each. The native engine accepts phonetic kana, 120 units per call. `cpp/KotoneLong.h` adds segmentation for longer readings.

## Export a voice

Mix two of the six built-in voices and adjust the sliders. **Voice kit (ZIP)** creates a standalone C++17 source kit with your selected voice (ID 0), shared weights, engine, sample, README and license. Extract it into a new folder, then run the example below. **M5 header** exports only the single-voice header. **Save JSON** saves a JSON preset for further editing. Only Kotone presets are supported. The board driver and flashing step are up to the application.

## Build the native example

```sh
c++ -std=c++17 -O2 -ffp-contract=off example/say.cpp cpp/KotoneNano.cpp -o say
./say
```

This writes `sample.wav`, replacing any file of that name. To use one custom voice, export the header with **M5 header**, back up `cpp/KotoneVoice.h`, replace it and rebuild. Keep the original header for the six-voice tests and M5 demo.

## How it fits

A 98 → 80 → 80 → 80 → 80 network predicts harmonic and noise features every 8 ms. The shared int8 matrices occupy 27,040 bytes. Per-voice coefficients, pitch contours and timing data cost 2,696 bytes each. Rules determine pronunciation and prosody, and a signal generator renders 128 samples per call. Text and audio stay on the device.

The [ESP32-S3 object measurement](checks/sizes.txt) is **57,893 bytes** of text + data for six voices, or 44,401 for a custom single voice. Static data + BSS is 8,676 bytes. These figures exclude the long-text helper, drivers, stack, playback buffers, display and the rest of the firmware. The M5StickS3 streaming example buffers 1,024 bytes of mono audio up front. Hardware latency and underruns for this revision still need testing.

## Modify it

Run `python checks/verify.py` with Python 3, Node.js and a C++17 compiler. Set `CXX` to your compiler path if needed. Rebuild the offline page with `python studio/build.py`. For a byte-for-byte check of the WASM build, use `python studio/rebuild_wasm.py` with Zig 0.14.1.

- [Training notes](docs/TRAINING.md#english) and [engine walkthrough](docs/ENGINE.md#english) are available in English. The original training corpus and teacher checkpoints are not included.
- [Train from your own acoustic features](training/README.md#english) with PyTorch on CPU and export one voice to C++ with NumPy. Phoneme alignment and feature extraction from recordings are separate steps.
- [Fit 160 voice coefficients](experiments/README.md#english) using just the bundled weights and a C++ compiler.
- [M5StickS3 demo](m5stickS3/README-M5.md#english) for ESP-IDF and [contribution guide](CONTRIBUTING.md#english).

## License

Original Kotone-TTS code, bundled model weights, presets, character art, documentation and sample audio are provided under the [MIT License](LICENSE). Retain the notice when distributing the software or substantial portions of it. Kotone-TTS requires no attribution or payment for new synthesized audio, including commercial use. Respect third-party rights to any text or material you use. See [third-party notices](THIRD_PARTY.md#english).
