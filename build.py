"""Pack the offline game using the Python standard library."""
from pathlib import Path
from base64 import b64encode
import json

root = Path(__file__).parent
source = root / "src"
scripts = ("startup", "expedition", "world", "shop", "growth", "mine", "island", "tide", "stones", "progress", "audio", "battle", "controls",
           "combat", "crows", "effects", "elements", "abilities", "frames", "common", "elite", "render", "sunfox", "loop")
script = "\n".join((source / (name + ".js")).read_text("utf-8") for name in scripts)
images = {f.stem: "data:image/webp;base64," + b64encode(f.read_bytes()).decode()
          for f in sorted((root / "assets").glob("*.webp"))}
for asset in sorted((root / "assets").glob("*.png")):
    images[asset.stem] = "data:image/png;base64," + b64encode(asset.read_bytes()).decode()
html = (source / "shell.html").read_text("utf-8")
html = html.replace("/*CSS*/", (source / "style.css").read_text("utf-8"))
html = html.replace("/*GAME*/", script.replace("/*ART*/", json.dumps(images)))
output = root / "outputs" / "萌宠大战僵尸·九灵远征.html"
output.parent.mkdir(exist_ok=True)
output.write_text(html, encoding="utf-8")
print(len(images), "sprites and backgrounds packed.")
