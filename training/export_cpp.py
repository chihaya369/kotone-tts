# SPDX-License-Identifier: MIT
"""Export trained acoustic coefficients into a new one-voice C++ sample."""
from argparse import ArgumentParser
from pathlib import Path
import os
import re
import shutil
import numpy as np

ROOT = Path(__file__).resolve().parents[1]


def pack(archive, speaker, style):
    data, coeff = [], {}
    for i, width in enumerate((98, 80, 80, 80)):
        w = archive[f'w{i}']
        if w.dtype != np.int8 or w.shape != (80, width):
            raise ValueError(f"Invalid int8 weight matrix w{i}")
        data.append(f"alignas(4) static constexpr signed char w{i}[]=" + "{")
        flat = w.reshape(-1)
        for j in range(0, flat.size, 16):
            data.append(",".join(map(str, flat[j:j+16])) + ",")
        data.append("};")
        for prefix in "bs":
            a = archive[f'{prefix}{i}']
            if (a.dtype != np.float32 or a.ndim != 2 or a.shape[1] != 80 or
                    not 0 <= speaker < len(a) or not np.isfinite(a[speaker]).all()):
                raise ValueError(f"Invalid speaker or coefficients: {prefix}{i}")
            coeff[prefix+str(i)] = "{" + ",".join(f"{v:.9e}f" for v in a[speaker]) + "},"
    voices = (ROOT/"cpp/KotoneVoices.inc").read_text(encoding="utf8")
    parts = re.split(r"^// \d\d [^\n]+\n", voices, flags=re.M)
    if len(parts) != 7:
        raise ValueError("Expected the original six-voice template")
    # Eight learned arrays come first. Keep the style's pitch, timing and gain.
    fields = parts[style+1].split("},", 8)
    if len(fields) != 9 or not fields[-1].strip().endswith("},"):
        raise ValueError("Invalid speaker template")
    notice = (ROOT/"LICENSE").read_text(encoding="utf8")
    header = ["#pragma once", "/*", notice, "*/", "#define KOTONE_OVERRIDE 1",
              "constexpr unsigned KOTONE_SEED=4609u;", "constexpr unsigned KOTONE_VOICE=0u;",
              "template<class Speaker> constexpr Speaker kotoneCustomVoice(){",
              "  return Speaker{"]
    header.extend(coeff[key+str(i)] for key in "bs" for i in range(4))
    header.extend([fields[-1].strip()[:-1] + ";", "}"])
    return "\n".join(data)+"\n", "\n".join(header)+"\n"


def main():
    p = ArgumentParser(description=__doc__)
    p.add_argument("model", type=Path)
    p.add_argument("out", type=Path, help="new destination, outside cpp and example")
    p.add_argument("--speaker", type=int, default=0, help="row in your archive")
    p.add_argument("--style", type=int, choices=range(6), default=0, help="prosody template ID")
    a = p.parse_args()
    dest = Path(os.path.abspath(a.out)).resolve()
    for sub in ("cpp", "example"):
        if dest.is_relative_to((ROOT/sub).resolve()):
            p.error("choose a destination outside cpp and example")
    with np.load(a.model, allow_pickle=False) as z:
        shared, header = pack(z, a.speaker, a.style)
    dest.mkdir(exist_ok=False)
    (dest/"cpp").mkdir()
    (dest/"example").mkdir()
    for f in ["KotoneNano.cpp", "KotoneNano.h", "KotoneLong.h"]:
        shutil.copyfile(ROOT/"cpp"/f, dest/"cpp"/f)
    shutil.copyfile(ROOT/"example/say.cpp", dest/"example/say.cpp")
    shutil.copyfile(ROOT/"LICENSE", dest/"LICENSE")
    (dest/"cpp/KotoneShared.inc").write_bytes(shared.encode())
    (dest/"cpp/KotoneVoice.h").write_bytes(header.encode())
    print("One-voice source ready:", dest)


if __name__ == "__main__":
    main()
