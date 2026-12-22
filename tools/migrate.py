"""Import old exports and editable files. Never change an existing version."""

import re

from core.workspace import (
    ARCHIVE,
    INPUTS,
    OUTPUT,
    PROJECTS,
    ROOT,
    copy,
    init,
    project,
    publish,
    record,
    write,
)


def sources(src, dst):
    for f in src.glob("*"):
        if f.suffix.lower() in {".json", ".js", ".png", ".wav", ".jpg", ".webp", ".html"}:
            copy(f, dst / f.name)
    for f in (src / "art").glob("*"):
        copy(f, dst / "art" / f.name)


def migrate():
    init()
    mapping = {}
    for i in ["science", "realtoon", "papercraft"]:
        groups = {}
        if i == "papercraft":
            for src in PROJECTS.glob("*/outputs*"):
                if (src / "video-giay.mp4").is_file() and re.fullmatch("outputs(-[0-9]+)?", src.name):
                    groups.setdefault(src.parent.name, []).append(
                        (int(src.name[8:] or 1), src, src.parent)
                    )
        else:
            for src in OUTPUT.glob(i + "-*"):
                match = re.fullmatch(i + r"-(.+?)(?:-v(\d+))?", src.name)
                if match and list(src.glob(i + "*.mp4")):
                    original = (
                        ROOT / "realtoon/projects" / (src.name if i == "science" else src.name[9:])
                    )
                    groups.setdefault(match[1], []).append((int(match[2] or 1), src, original))
        for name, runs in groups.items():
            p = project(i, name)
            for n, src, original in sorted(runs):
                v = f"v{n:03}"
                out = publish(i, name, src, version=v, legacy=True)
                mapping[str(src.relative_to(ROOT))] = str(out.relative_to(ROOT))
                rev = p / "revisions" / v
                if not rev.exists() and original.is_dir():
                    sources(original, rev)
                    if i == "papercraft":
                        sources(ROOT / "papercraft/films" / name, rev / "film")
                for f in src.glob("*.mp4"):
                    if "so-sanh" in f.name or "-va-" in f.name:
                        copy(f, OUTPUT / "comparisons" / name / i / v / f.name)
                for f in src.glob("*product-video*.zip"):
                    copy(f, OUTPUT / "releases" / i / f.name)
            if not (p / "project.json").exists() and original.is_dir():
                sources(original, p)
                record(i, name, legacy=str(original.relative_to(ROOT)), revision=v)
                base, _, num = name.rpartition("-")
                d = INPUTS / "products" / (base or name)
                for file, dest in [
                    ("voice.wav", f"voices/{num}.wav"),
                    ("timeline.json", f"transcripts/{num}.json"),
                    ("product.png", f"images/{'original' if i == 'papercraft' else 'cutout'}/{num}.png"),
                ]:
                    copy(original / file, d / dest)
                if not (d / "product.json").exists():
                    write(d / "product.json", {"name": base or name})
                if i == "papercraft":
                    copy(original / "source.json", p / "sources.json")
    for src in (OUTPUT / "nghien-cuu-rea-video/audit").glob("*"):
        if (src / "audit.md").exists():
            name = {"desk": "one-millimeter"}.get(src.name, src.name)
            out = publish("reference-analysis", name, src, version="v001", legacy=True)
            mapping[str(src.relative_to(ROOT))] = str(out.relative_to(ROOT))
    write(ARCHIVE / "migration-map.json", mapping)
    print("Indexed", len(mapping))
