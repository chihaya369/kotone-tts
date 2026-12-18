"""Refresh the language controls and bundled guide without replacing the classic engine."""
from pathlib import Path
import base64
import re

studio = Path(__file__).resolve().parent
root = studio.parent
target = root / "Kotone-Studio.html"
page = target.read_text(encoding="utf-8")
guide = base64.b64encode((root / "docs/guide.html").read_bytes()).decode("ascii")
page, n = re.subn(r'(<script id="embeddedGuide"[^>]*>)[^<]+', lambda m: m[1] + guide, page)
assert n == 1
page = re.sub(r'<!-- classic-ui -->.*?<!-- /classic-ui -->', '', page, flags=re.S)
if 'id="studioView"' not in page:
    page = page.replace('</script>', '</script><div id="studioView">', 1)
    page = page.replace('</main>', '</main></div>', 1)
    page = page.replace('guide.href=link;', "guide.href=link+'#lang='+document.documentElement.lang;")
def read(name):
    return (studio / name).read_text(encoding="utf-8")

def insert(marker, content):
    global page
    assert page.count(marker) == 1
    page = page.replace(marker, '<!-- classic-ui -->' + content + '<!-- /classic-ui -->' + marker)

css = read('language.css')
insert('</head>', '<style>' + css + '#portals{display:flex;justify-content:center;background:#242625;color:white;font:600 13px sans-serif}#language{margin:5px}</style>')
insert('<div id="studioView">', '<div id="portals"><button type="button" id="language" lang="en">English</button></div>')
script = read("language.js").replace("%english%", read("en.json"))
insert('</body>', '<script>' + script + '</script>')
target.write_bytes(page.encode('utf-8'))
