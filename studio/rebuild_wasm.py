"""Rebuild the six-voice WASM and compare it with the shipped module by default."""
import argparse
from hashlib import sha256
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent.parent
EXPORTS = "prepare feed sentence size seed voice profile draft".split()


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--zig", default="zig", help="path to Zig 0.14.1")
    ap.add_argument("--write", action="store_true", help="replace the module and regenerate index.html after tests")
    args = ap.parse_args()
    zig = args.zig
    if Path(zig).is_file():
        zig = str(Path(zig).resolve())
    env = os.environ.copy()
    lib = Path(zig).parent / 'lib'
    if Path(zig).is_absolute() and (lib / 'std').is_dir():
        env['ZIG_LIB_DIR'] = str(lib)
    def run(*command):
        subprocess.run(command, check=True, cwd=ROOT, env=env)
    target = ROOT / "studio/kotone.wasm"
    with TemporaryDirectory(dir=target.parent) as name:
        obj, dst = Path(name)/"web.o", Path(name)/"kotone.wasm"
        run(zig, "clang", "--target=wasm32-unknown-unknown", "-std=c++17", "-O3",
            "-fno-exceptions", "-fno-rtti", "-ffp-contract=off", "-fno-builtin",
            "-fno-stack-protector", "-nostdlib", "-c", "cpp/KotoneNano.cpp", "-o", obj)
        run(zig, "wasm-ld", "--no-entry", *["--export=" + f for f in EXPORTS],
            "--strip-all", obj, "-o", dst)
        print("built", sha256(dst.read_bytes()).hexdigest())
        if args.write:
            run("node", "checks/test-wasm.cjs", dst)
            os.replace(dst, target)
            run(sys.executable, "studio/build.py")
        elif dst.read_bytes() != target.read_bytes():
            sys.exit("WASM differs. Check compiler, voice header and source changes.")
        else:
            print("WASM matches byte for byte")


if __name__ == "__main__":
    main()
