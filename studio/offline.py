"""Bundle the checked-in Studio and illustrated audio guide as one local HTML file."""
import base64
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]


def offline_html():
    page = (root / "index.html").read_text(encoding="utf-8")
    guide = (root / "docs/guide.html").read_bytes()
    data = base64.b64encode(guide).decode("ascii")
    marker = '<script id="embeddedGuide" type="application/octet-stream">' + data + '</script>'
    if page.count('<body id="top">') != 1:
        raise ValueError("Expected a single Studio page")
    # Only bundle the public research files explicitly offered by the page.
    docs = {}
    for name in ("checks/sizes.txt", "checks/bench-m5.tsv", "docs/ENGINE.md",
                 "docs/TRAINING.md", "training/README.md", "m5stickS3/README-M5.md",
                 "cli/README.md", "checks/verification.json", "THIRD_PARTY.md", "LICENSE"):
        link = f'href="{name}"'
        if link not in page:
            raise ValueError(f"Missing research link for {name}")
        docs[name] = (root / name).read_text(encoding="utf-8")
        page = page.replace(link, f'href="#offlineDoc" data-offline="{name}"')
    payload = json.dumps(docs, ensure_ascii=False).replace("<", "\\u003c")
    reader = (root / "studio/offline-reader.html").read_text(encoding="utf-8")
    page = page.replace("</body>", reader.replace("%documents%", payload) + "</body>")
    return page.replace('<body id="top">', '<body id="top">' + marker, 1)


if __name__ == "__main__":
    target = root / "build/Kotone-TTS-Offline.html"
    target.parent.mkdir(exist_ok=True)
    target.write_bytes(offline_html().encode("utf-8"))
    print(target.name, target.stat().st_size, "bytes")

