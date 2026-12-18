"""Validate the shipped sources, offline page, fixtures and desktop builds."""
from pathlib import Path
import os
import re
import shutil
import subprocess
import sys
import tempfile
import wave

ROOT = Path(__file__).resolve().parent.parent
CXX = os.environ.get("CXX", "c++")
FLAGS = ["-std=c++17", "-O2", "-ffp-contract=off"]
if os.name == "nt":
    FLAGS.append("-static")


def check(ok, message):
    if not ok:
        sys.exit(message)


def run(*args, cwd=ROOT):
    subprocess.run(args, check=True, cwd=cwd)


def build(out, *sources):
    exe = out.with_suffix(".exe") if os.name == "nt" else out
    run(CXX, *FLAGS, *sources, "-o", exe)
    return exe


def main():
    for f in (ROOT / "m5stickS3/main").glob("Kotone*"):
        check(f.read_bytes() == (ROOT / "cpp" / f.name).read_bytes(), "M5 copy differs: " + f.name)
    for f in ROOT.rglob("*.md"):
        for name in re.findall(r"\]\(([^)]+)\)", f.read_text("utf-8")):
            if "://" not in name and not name.startswith("#"):
                check((f.parent / name.split("#")[0]).exists(), f"Missing link: {f.name} -> {name}")
    with tempfile.TemporaryDirectory(dir=ROOT, prefix=".kotone-test-") as d:
        tmp = Path(d)
        shutil.copytree(ROOT/"studio", tmp/"studio")
        shutil.copytree(ROOT/"cpp", tmp/"cpp")
        shutil.copytree(ROOT/"example", tmp/"example")
        shutil.copyfile(ROOT/"LICENSE", tmp/"LICENSE")
        run(sys.executable, tmp/"studio/build.py")
        page = (ROOT/"index.html").read_bytes()
        check((tmp/"index.html").read_bytes() == page, "Regenerate index.html with python studio/build.py")
        check(b"Permission is hereby granted" in page, "Missing MIT notice")
        for test in ["checks/test-readings.cjs", "checks/test-wasm.cjs", "cli/test.cjs", "checks/test-kit.cjs"]:
            run("node", test)
        run(build(tmp/"long-test", "checks/test-long.cpp", "cpp/KotoneNano.cpp"), cwd=tmp)
        fit = build(tmp/"fit", "experiments/fit_voice.cpp")
        samples = []
        for mix in [None, 0, 35]:
            if mix is not None:
                header = tmp/f"voice{mix}.h"
                run(fit, "0", "1", str(mix), header, cwd=tmp)
                check(b"Permission is hereby granted" in header.read_bytes(), "Missing header notice")
                shutil.copyfile(header, tmp/"cpp/KotoneVoice.h")
            say = build(tmp/f"say{mix}", tmp/"example/say.cpp", tmp/"cpp/KotoneNano.cpp")
            run(say, cwd=tmp)
            with wave.open(str(tmp/"sample.wav"), "rb") as f:
                check(f.getframerate()==16000 and f.getnchannels()==1 and f.getsampwidth()==2, "Unexpected WAV")
                samples.append(f.readframes(f.getnframes()))
        check(len(samples[0])>0 and samples[0]==samples[1] and samples[0]!=samples[2], "Voice regression")
    print("PASS: sources, links, Studio, readings, WASM, CLI, C++ and voice fitting")


if __name__ == "__main__":
    main()
