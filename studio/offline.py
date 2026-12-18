"""Bundle the checked-in Studio and illustrated audio guide as one local HTML file."""
import base64
from pathlib import Path

root = Path(__file__).resolve().parents[1]


def offline_html():
    page = (root / "index.html").read_text(encoding="utf-8")
    guide = (root / "docs/guide.html").read_bytes()
    data = base64.b64encode(guide).decode("ascii")
    marker = '<script id="embeddedGuide" type="application/octet-stream">' + data + '</script>'
    if page.count('<body id="top">') != 1:
        raise ValueError("Expected a single Studio page")
    return page.replace('<body id="top">', '<body id="top">' + marker, 1)


if __name__ == "__main__":
    target = root / "build/Kotone-TTS-Offline.html"
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(offline_html().encode("utf-8"))
    print(target.name, target.stat().st_size, "bytes")

