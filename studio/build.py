# Build the offline studio and its exportable C++ kit with Python 3.
import base64
import sys
sys.dont_write_bytecode = True
from kit import make_kit
from pathlib import Path
root=Path(__file__).resolve().parent
read=lambda f:(root/f).read_text(encoding="utf-8-sig")
page=read("index.tpl").replace("%lab%",read("lab.html").split("<!-- embedded -->")[-1]).replace("%labjs%",read("lab.js"))
page=page.replace("%lexicon%",read("lexicon.js"))
page=page.replace("%labcss%",read("lab.css"))
page=page.replace("%langcss%",read("language.css"))
page=page.replace("%langjs%",read("language.js").replace("%english%",read("en.json")))
page=page.replace("%mark%",read("brand/Kotone.svg").strip())
page=page.replace("%scenery%",read("landscape.svg").strip())
favicon=(root/"brand/Suzu-Small.svg").read_bytes()
page=page.replace("%favicon%",base64.b64encode(favicon).decode("ascii"))
page=page.replace("%kit%",make_kit(root.parent))
for tag,name in (("style","style.css"),("base","engine.js"),("art","portraits.js"),("wav","wav.js"),("editor","editor.js"),("recipe","recipe.js")):
    page=page.replace("%"+tag+"%",read(name))
page=page.replace('%terms%', read('terms.html').split('<!-- embedded -->')[-1]) if '%terms%' in page else page
page=page.replace("%wasm%",base64.b64encode((root/"kotone.wasm").read_bytes()).decode("ascii"))
(root.parent/"index.html").write_bytes(page.encode("utf8"))
