"""One vocabulary of cover types for every skill, backed by papercraft/scripts/cover.py."""

import importlib.util
import re
from functools import cache
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image

from core.workspace import ROOT


@cache
def artwork():
    spec = importlib.util.spec_from_file_location("paper_cover", ROOT / "papercraft/scripts/cover.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def choices():
    """Codes and Vietnamese names, in the order people should see them."""
    return [("auto", "Tự chọn theo ngày đăng"), *((k, v["name"]) for k, v in artwork().THEMES.items())]


def theme(raw):
    """Turn "Tết", "8/3", "Giáng sinh" or "12.12" into a known code. Unknown types never fall back silently."""
    text = str(raw).strip().replace("/", "-")
    if re.fullmatch(r"(1[0-2]|[1-9])\.\1", text):
        text = "sale-" + text
    code = artwork().normalize_theme(text)
    if code in ("auto", *artwork().THEMES) or re.fullmatch(r"sale-(1[0-2]|[1-9])\.\1", code):
        return code
    raise ValueError(f"Không có loại bìa {raw}. Có: {', '.join(k for k, _ in choices())}, sale-12.12")


def request(code=None, title=None, sub=None):
    """What a new project stores about its cover. Empty when nothing was asked for."""
    asked = {}
    if code:
        asked["theme"] = theme(code)
    if title:
        asked["title"] = title.replace("|", "\n")
    if sub:
        asked["sub"] = sub
    return asked


def compose(target, frame, cover, product, *, kind="girl", seed=0):
    """Paint the Chibi cover over a clean frame of the film."""
    art = artwork()
    code = theme(cover.get("theme") or "auto")
    code = art.auto_theme(art.today()) if code == "auto" else code
    target = Path(target)
    with TemporaryDirectory(dir=target.parent) as temp:
        scene, poster = Path(temp) / "scene.jpg", Path(temp) / "poster.jpg"
        scene.write_bytes(frame)
        art.make(
            str(scene),
            cover["title"],
            cover.get("sub", ""),
            code,
            str(poster),
            product=str(product),
            char_kind=kind,
            seed=seed,
            style="chibi",
        )
        with Image.open(poster) as image:
            image.verify()
        poster.replace(target)
    return code
