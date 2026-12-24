"""Shared entry point for the local video workspace."""

import argparse
import webbrowser
from pathlib import Path

from core.workspace import OUTPUT, ROOT, SKILLS, init, key, registry, write
from panel.server import gallery, serve
from pipeline.studio_jobs import TYPES, classify, execute


def scaffold(name):
    name = key(name)
    i = key(name.removesuffix("-product-video"))
    if i in registry():
        raise ValueError("ID đã có trong workspace")
    target = SKILLS / name
    target.mkdir()
    for d in ["agents", "references", "scripts", "tests", "assets", "templates"]:
        (target / d).mkdir()
    template = (ROOT / "templates/new-skill/SKILL.md.in").read_text("utf8")
    (target / "SKILL.md").write_text(template.replace("{name}", name), "utf8")
    (target / "CHANGELOG.md").write_text("# " + name + "\n\n## 0.1.0\n", "utf8")
    write(
        target / "manifest.draft.json",
        {
            "id": i,
            "name": name,
            "type": "product-video",
            "version": "0.1.0",
            "adapter": "canvas",
            "renderer": "canvas-2.5d",
            "output": i,
            "label": i.title(),
            "description": "",
            "capabilities": [],
        },
    )
    print(target)


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    subs = cli.add_subparsers(dest="cmd", required=True)
    for command in ["skills", "migrate", "gallery"]:
        subs.add_parser(command)
    panel = subs.add_parser("panel")
    panel.add_argument("--open", action="store_true")
    panel.add_argument("--port", type=int)
    subs.add_parser("new-skill").add_argument("name")
    compare = subs.add_parser("compare")
    compare.add_argument("project")
    compare.add_argument("--skills", nargs="+")
    for op in ("prepare", "preview", "render", "qa", "batch", "check"):
        c = subs.add_parser(op)
        c.add_argument("skill", choices=list(registry()))
        if op in ("prepare", "batch"):
            c.add_argument("--input", type=Path, required=True)
            c.add_argument("--name")
            c.add_argument("--cover", help="tet, noel, 8-3, sale-12.12, ... or auto")
            c.add_argument("--cover-title", help="LEAD|PUNCH")
            c.add_argument("--cover-sub", help="product name on the cover")
        else:
            c.add_argument("project")
        if op == "preview":
            c.add_argument("--range")
    a = cli.parse_args()
    if a.cmd == "panel":
        return serve(a.open, a.port)
    init()
    if a.cmd == "skills":
        for i, m in registry().items():
            print(i, m["version"], m["description"])
        return
    if a.cmd == "new-skill":
        return scaffold(a.name)
    if a.cmd == "migrate":
        from tools.migrate import migrate

        migrate()
    elif a.cmd == "compare":
        gallery()
        from urllib.parse import urlencode

        params = urlencode({"q": key(a.project), "skills": ",".join(key(i) for i in a.skills or [])})
        webbrowser.open((OUTPUT / "index.html").as_uri() + "#library?" + params)
        return
    elif a.cmd in ("prepare", "batch"):
        folders = [a.input] if a.cmd == "prepare" else sorted(f for f in a.input.iterdir() if f.is_dir())
        if not folders:
            raise ValueError("Cần một thư mục cho mỗi bộ nguồn")
        cover = {"code": a.cover, "title": a.cover_title, "sub": a.cover_sub}
        for d in folders:
            data = classify(
                [
                    (p.name, p.resolve())
                    for p in d.iterdir()
                    if p.is_file() and any(p.suffix.lower() in t for t in TYPES.values())
                ],
                a.skill,
            )
            print(execute(a.skill, a.name or d.name, "prepare", print, data, cover=cover))
    elif a.cmd != "gallery":
        op = a.cmd
        interval = getattr(a, "range", None)
        if op == "preview":
            op = "pilot" if interval else ("check" if a.skill == "papercraft" else "stills")
        print(execute(a.skill, a.project, op, print, interval=interval))
    gallery()
    print(OUTPUT / "index.html")


if __name__ == "__main__":
    main()
