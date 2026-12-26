"""Compose the Papercraft Chibi artwork from a clean Science frame."""
import importlib.util
from tempfile import TemporaryDirectory
from pathlib import Path
from PIL import Image

def settings(plan):
    custom = plan.get("poster", {})
    if plan.get("version", 0) < 7 or custom.get("style") == "frame":
        return None
    if custom.get("style", "chibi") != "chibi":
        raise ValueError("poster.style must be chibi or frame")
    title = custom.get("title") or plan.get("title")
    if not title:
        title = " ".join(line for _,line in plan["captions"][:2])
        words = title.split()[:8]
        mid = (len(words)+1)//2
        title = " ".join(words[:mid]) + "\n" + " ".join(words[mid:])
    actor = plan.get("character",{}).get("id") or "mai"
    pack = custom.get("pack",{"bao":"chibi-nam-gym"}.get(actor))
    if pack and pack not in ("chibi-ban-nam","chibi-me","chibi-crush","chibi-nam-gym","chibi-noel","chibi-tet"):
        raise ValueError("Choose an existing Papercraft Chibi pack")
    key = custom.get("theme") or "auto"
    if key in ("auto", "noi-dung"):
        key = "co-ban"
    return dict(char_pack=pack,title=title.strip(), sub=custom.get("sub", ""), key=key,
                seed=custom.get("seed",sum(map(ord,actor))),
                char_kind=custom.get("kind","boy" if actor in ("bao","khoa","quan","son") else "girl"))

def compose(target, frame, plan, product, root):
    config = settings(plan)
    if not config:
        target.write_bytes(frame)
        return
    script = root / "papercraft/scripts/cover.py"
    spec = importlib.util.spec_from_file_location("paper_cover", script)
    cover = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cover)
    key = cover.normalize_theme(config["key"])
    if key == "auto":
        key = "co-ban"
    if key not in cover.THEMES:
        raise ValueError(f"Unknown single cover theme: {key}")
    config["key"] = key
    with TemporaryDirectory(dir=target.parent) as temp:
        base = Path(temp) / "scene.jpg"
        base.write_bytes(frame)
        result = base.with_name("poster.jpg")
        cover.make(str(base),out=str(result),style="chibi",product=str(product),**config)
        with Image.open(result) as im:
            if im.size != (1080,1920):
                raise ValueError("Unexpected Chibi cover size")
            im.verify()
        result.replace(target)
