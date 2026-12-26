"""One Science V7 project per voice. Run inside a FrameFoundry workspace."""

import argparse
import hashlib
import os
import re
import shutil
import subprocess
import sys
import time
import uuid
from collections import Counter
from contextlib import contextmanager
from pathlib import Path

from PIL import Image

KIT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(KIT.parents[2]))
from lineup import direction, fingerprint, signature
from sequence import library

from core import covers
from core import workspace as ws
from core.quality import probe
from pipeline.prepare_product import prepare_video_cutout

STUDIO = KIT / "scripts/studio.py"
STATE = ws.PROJECTS / "science" / ".v5"
AUDIO = {".mp3", ".wav", ".m4a", ".flac"}
IMAGES = {".png", ".webp", ".jpg", ".jpeg"}
PY = [sys.executable, "-B", "-X", "utf8"]


def digest(path):
    with path.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()


@contextmanager
def locked():
    # OS releases the lock if the job is interrupted.
    STATE.mkdir(parents=True, exist_ok=True)
    with (STATE / "running.lock").open("a+b") as f:
        try:
            if os.name == "nt":
                import msvcrt

                f.seek(0)
                msvcrt.locking(f.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                import fcntl

                fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as exc:
            raise RuntimeError("Đã có một lô Science đang chạy trong workspace.") from exc
        yield


def scan(folder):
    files = [p for p in folder.iterdir() if p.is_file()]
    images = [p for p in files if p.suffix.lower() in IMAGES]
    voices = [p for p in files if p.suffix.lower() in AUDIO]
    if len(images) != 1 or not voices:
        raise ValueError("Cần đúng một ảnh sản phẩm và ít nhất một voice.")

    def natural(p):
        return [int(i) if i.isdigit() else i.casefold() for i in re.split(r"(\d+)", p.name)]

    return images[0], sorted(voices, key=lambda p: (natural(p), p.name))


def run(log, *args):
    log.parent.mkdir(exist_ok=True, parents=True)
    with log.open("ab") as out:
        result = subprocess.run(
            list(map(str, args)),
            stdout=out,
            stderr=subprocess.STDOUT,
            cwd=ws.ROOT,
            env={**os.environ, "PYTHONUTF8": "1", "FRAMEFOUNDRY_PUBLISH": "0"},
            stdin=subprocess.DEVNULL,
            check=False,
        )
    if result.returncode:
        raise RuntimeError(
            str(log.relative_to(ws.ROOT))
            + " · "
            + log.read_bytes()[-480:].decode("utf8", "replace").strip()
        )


def analyze(source):
    source_hash = digest(source)
    d = STATE / "transcripts" / source_hash
    d.mkdir(parents=True, exist_ok=True)
    wav = d / "voice.wav"
    if not wav.exists():
        tmp = d / "converting.wav"
        run(
            d / "prep.log",
            "ffmpeg",
            "-loglevel",
            "error",
            "-y",
            "-protocol_whitelist",
            "file,pipe",
            "-i",
            source,
            "-map",
            "0:a:0",
            "-vn",
            "-map_metadata",
            "-1",
            "-c:a",
            "pcm_s16le",
            tmp,
        )
        if digest(source) != source_hash:
            raise ValueError("Voice đã đổi trong khi đọc.")
        tmp.replace(wav)
    if not (d / "timeline.json").exists():
        try:
            run(d / "prep.log", *PY, ws.ROOT / "pipeline/transcribe.py", d, "--summary-only")
        except BaseException:
            (d / "timeline.json").unlink(missing_ok=True)
            raise
    timeline = ws.read(d / "timeline.json")
    if not timeline.get("words"):
        (d / "timeline.json").unlink(missing_ok=True)
        raise ValueError("Không nhận được lời đọc.")
    return wav, timeline, digest(wav)


def job_identity(base, source, audio, occurrence):
    # A separately named production may intentionally reuse a recording and photo.
    return fingerprint(base, source, audio, occurrence)


def next_name(base):
    n = 1
    while True:
        name = f"{base}-{n:02}"
        if not ws.project("science", name).exists() and not (ws.OUTPUT / "science" / name).exists():
            return name, n
        n += 1


def prepare(base, cut, wav, timeline, source, identity, history, product, cover=None):
    old = next((x for x in history if x["identity"] == identity), None)
    if old:
        p = ws.project("science", old["name"])
        if not (p / "project.json").is_file():
            raise ValueError(f"Thiếu dự án {p.name}, hãy khôi phục từ bản lưu.")
        return old
    plan, profile, assignment = direction(timeline["words"], timeline["duration"], history, product)
    name, num = next_name(base)
    p = ws.project("science", name)
    tmp = STATE / ("creating-" + uuid.uuid4().hex)
    run(
        STATE / "prepare.log",
        *PY,
        STUDIO,
        "new",
        tmp,
        "--voice",
        wav,
        "--timeline",
        wav.parent / "timeline.json",
        "--product",
        cut,
    )
    if cover:
        plan["poster"] = {**plan.get("poster", {}), "theme": cover}
    ws.write(tmp / "plan.json", plan)
    ws.write(tmp / "character.json", profile)
    shutil.copyfile(KIT / "templates/episode.js", tmp / "story.js")
    entry = dict(identity=identity, name=name, voice=source.name, **assignment)
    ws.write(tmp / "assignment.json", entry)
    ws.write(
        tmp / "project.json",
        {"skill": "science", "name": name, "product": base, "take": num, "scienceBatch": identity},
    )
    for folder in ("storyboard", "scenes", "assets", "audio", "revisions", "logs"):
        (tmp / folder).mkdir(exist_ok=True)
    tmp.rename(p)
    history.append(entry)
    ws.write(STATE / "registry.json", history)
    return entry


def project_hash(p):
    paths = [*p.glob("*.js"), p / "plan.json", p / "sources.json", p / "character.json"]
    paths.extend(p / k for k in ws.read(p / "sources.json"))
    paths.extend(p / x["photo"] for x in ws.read(p / "plan.json")["scenes"] if x.get("photo"))
    if any(x.parent != p for x in paths):
        raise ValueError("Tài nguyên phải nằm trong thư mục dự án.")
    return fingerprint(sorted((x.name, digest(x)) for x in set(paths)))


def intact(old):
    if not old:
        return False
    base = ws.OUTPUT / "science" / ws.key(old["name"]) / ws.key(old["version"])
    return all((base / k).is_file() and digest(base / k) == v for k, v in old["files"].items())


def finish(entry, workers, prep, force, row, visual_history=None):
    from visual_review import sample, review
    if visual_history is None:
        visual_history = {}
    name = entry["name"]
    p = ws.project("science", name)
    plan = ws.read(p / "plan.json")
    if (
        plan["character"].get("id") != entry["actor"]
        or ws.read(p / "character.json") != library()[entry["actor"]]
    ):
        raise ValueError("Hồ sơ nhân vật khác với lịch phân vai.")
    scenes = plan["scenes"]
    row.update(
        layout=signature(plan),
        places=sorted({s.get("place", "custom") for s in scenes}),
        views=[s.get("stage", s["view"]) for s in scenes],
        motion=library()[entry["actor"]]["motion"],
    )
    stamp = project_hash(p)
    last = p / "batch-result.json"
    prev = ws.read(last) if last.exists() else None
    if not force and prev and prev["input"] == stamp and intact(prev):
        row.update(status="skipped", **prev["summary"])
        actual = sample((ws.ROOT / row["video"]).parent)
        row["visualReview"] = review(actual, visual_history)
        visual_history[name] = actual
        return
    log = p / "logs/batch.log"

    def call(op, *args):
        run(log, *PY, STUDIO, op, p, *args)

    job = "batch-" + uuid.uuid4().hex[:10]
    shots = p / "storyboard"
    # Inspect clean pixels before encoding. Only retry stock, explicitly automatic takes.
    stock = (p / "story.js").read_bytes() == (KIT / "templates/episode.js").read_bytes()
    for attempt in range(3):
        call("inspect", "--out", "visual", "--width", "270")
        frames = sample(p / "visual")
        alerts = review(frames, visual_history)
        row["preflight"] = alerts
        collisions = {a["start"] for a in alerts if a.get("paired")}
        if not collisions or not stock or not plan.get("autoReframe") or attempt == 2:
            break
        if project_hash(p) != stamp:
            raise ValueError("Project changed during visual review")
        changed = False
        for scene,(shot,_) in zip(plan["scenes"],frames):
            if shot["start"] in collisions and (shot["view"]=="offer" or shot["start"]==0):
                scene["take"] = (scene.get("take", 0) + 1) % 3
                changed = True
        if not changed:
            break
        ws.write(p / "revisions" / f"{job}-before-{attempt}.json", ws.read(p/"plan.json"))
        ws.write(p / "plan.json", plan)
        stamp = project_hash(p)
    ws.write(p/"visual/review.json", alerts)
    if collisions and not prep:
        raise ValueError("Cảnh mở hoặc kết trùng hình. Biên tập lại theo visual/review.json rồi chạy tiếp.")
    call("direct", "--out", "storyboard")
    call("stills", "--out", "storyboard", "--width", "360")
    row.update(storyboard=str((shots / "review.jpg").relative_to(ws.ROOT)), scenes=len(plan["scenes"]))
    if (shots / "direction.json").exists() and plan.get("version",1)>=6:
        row["direction"] = ws.read(shots / "direction.json")
    if prep:
        visual_history[name] = frames
        row["status"] = "prepared"
        return
    out = p / job
    start = time.perf_counter()
    call("render", "--out", job, "--workers", workers)
    elapsed = time.perf_counter() - start
    call("qa", "--out", job)
    if plan.get("proof"):
        run(log, *PY, KIT / "tests/faults.py", out)
    tech = probe(out / "science.mp4")
    if not tech["passed"] or stamp != project_hash(p):
        raise ValueError("Kiểm tra kỹ thuật thất bại hoặc nguồn thay đổi.")
    ws.write(out / "technical.json", tech)
    shutil.copyfile(shots / "review.jpg", out / "review.jpg")
    actual = sample(out)
    row["visualReview"] = review(actual, visual_history)
    ws.write(out/"visual.json", row["visualReview"])
    if any(a.get("paired") for a in row["visualReview"]):
        raise ValueError(f"Cảnh trùng sau mã hóa. Xem {out}/visual.json")
    result = ws.publish("science", name, out)
    visual_history[name] = actual
    ws.copy(out/"visual.json",result/"review/visual.json")
    if (out/"motion.json").exists():
        ws.copy(out/"motion.json",result/"review/motion.json")
        row["motionCards"]=len(ws.read(out/"motion.json")["selected"])
    if (out/"contacts.json").exists():
        ws.copy(out/"contacts.json",result/"review/contacts.json")
    ws.copy(out / "direction.json", result / "review/direction.json")
    for filename in ["character.json", "assignment.json", "plan.json"]:
        ws.copy(p / filename, result / "source" / filename)
    summary = {
        "darkFlatBottomSeconds": ws.read(out / "qa.json").get("darkFlatBottomSeconds", []),
        "renderSeconds": round(elapsed, 2),
        "workers": ws.read(out / "render.json")["workers"],
        "seconds": tech["seconds"],
        "bytes": (result / "video.mp4").stat().st_size,
        "qa": "passed",
        "video": (result / "video.mp4").relative_to(ws.ROOT).as_posix(),
        "cover": (result / "cover.jpg").relative_to(ws.ROOT).as_posix(),
        "scenes": len(plan["scenes"]),
    }
    files = {
        k: digest(result / k)
        for k in (
            "video.mp4",
            "cover.jpg",
            "review/quality.json",
            "review/technical.json",
            "preview/storyboard.jpg",
            "source/character.json",
            "source/plan.json",
        )
    }
    if "motionCards" in row:
        summary["motionCards"] = row["motionCards"]
        files["review/motion.json"] = digest(result / "review/motion.json")
    ws.write(
        last, {"name": name, "version": result.name, "input": stamp, "files": files, "summary": summary}
    )
    ws.tidy(out, result)
    row.update(status="completed", **summary)


def normalize_cutout(cut):
    # Indexed PNGs may store alpha in tRNS rather than a separate channel.
    with Image.open(cut) as image:
        if image.mode == "RGBA":
            return
        rgba = image.convert("RGBA")
    temp = cut.with_name("normalized.png")
    rgba.save(temp)
    temp.replace(cut)


def batch(folder, base, workers=0, prep=False, force=False, cover=None):
    img, voices = scan(folder)
    source = digest(img)
    cache = STATE / "images" / source
    cache.mkdir(parents=True, exist_ok=True)
    cut = cache / "product.png"
    if not cut.exists():
        tmp = cache / "cut.png"
        prepare_video_cutout(img, tmp)
        if digest(img) != source:
            raise ValueError("Ảnh đã đổi trong lúc đọc.")
        tmp.replace(cut)
    normalize_cutout(cut)
    registry = STATE / "registry.json"
    history = ws.read(registry) if registry.exists() else []
    # Recover allocations if a previous process stopped before saving the registry.
    names = {x["name"] for x in history}
    for f in sorted(STATE.parent.glob("*/assignment.json"), key=lambda f: f.stat().st_mtime):
        if f.parent.name not in names:
            stored = ws.read(f)
            if stored["name"] != f.parent.name:
                raise ValueError("Sai tên dự án " + f.parent.name)
            history.append(stored)
    ws.write(registry, history)
    report = ws.OUTPUT / "science" / "_batches" / (base + "-" + uuid.uuid4().hex[:10] + ".json")
    rows = []

    def save():
        ws.write(report, {"product": base, "photo": img.name, "jobs": rows})

    def failed(row, exc):
        row.update(status="error", error=str(exc))
        print(row["voice"], str(exc), flush=True)

    pending = []
    for v in voices:
        row = {"voice": v.name, "status": "analyzing"}
        rows.append(row)
        print("Phân tích", v.name, flush=True)
        try:
            pending.append((row, v, *analyze(v)))
            row["status"] = "analyzed"
        except Exception as exc:  # noqa: BLE001 - isolate failures to one voice
            failed(row, exc)
        save()
    copies = Counter()
    jobs = []
    for row, v, wav, tl, audio in pending:
        copies[audio] += 1
        # Preserve one output per file even when two inputs contain the same recording.
        identity = job_identity(base, source, audio, copies[audio])
        try:
            entry = prepare(base, cut, wav, tl, v, identity, history, source, cover)
            profile = library()[entry["actor"]]
            row.update(
                project=entry["name"],
                character=profile["name"],
                style=profile["style"],
                cycle=entry["cycle"],
                similar=entry["similar"],
                similarShots=entry.get("similarShots", []),
                duplicateAudio=copies[audio] > 1,
                status="scheduled",
            )
            jobs.append((entry, row))
        except Exception as exc:  # noqa: BLE001 - isolate failures to one voice
            failed(row, exc)
        save()
    for start in range(0, len(jobs), len(library())):
        group = jobs[start : start + len(library())]
        roles = Counter(entry["actor"] for entry, _ in group)
        for entry, row in group:
            row["repeatedInGroup"] = roles[entry["actor"]] > 1
            if row["repeatedInGroup"]:
                print("Vai cũ trùng trong nhóm", row["project"], flush=True)
    visual_history = {}
    for entry, row in jobs:
        try:
            print(row["project"], row["character"], flush=True)
            finish(entry, workers, prep, force, row, visual_history)
        except Exception as exc:  # noqa: BLE001 - isolate failures to one voice
            failed(row, exc)
        save()
    seen = {}
    for row in rows:
        if "layout" not in row:
            continue
        row["sameLayoutAs"] = seen.get(row["layout"])
        if row["sameLayoutAs"]:
            print("Kiểm tra bố cục trùng", row["sameLayoutAs"], row["project"], flush=True)
        seen[row["layout"]] = row["project"]
    save()
    print(report, flush=True)
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("folder", type=Path)
    ap.add_argument("--name")
    ap.add_argument("--cover", type=covers.theme, help="Bìa mặc định theo nội dung, chỉ áp dụng cho dự án mới")
    ap.add_argument("--workers", type=int, choices=range(5), default=0)
    mode = ap.add_mutually_exclusive_group()
    mode.add_argument("--prepare-only", action="store_true")
    mode.add_argument("--rerender", action="store_true")
    a = ap.parse_args()
    folder = a.folder.resolve()
    base = ws.key(ws.slug(a.name or folder.name) or "san-pham")
    with locked():
        rows = batch(folder, base, a.workers, a.prepare_only, a.rerender, a.cover)
    print(dict(Counter(r["status"] for r in rows)))
    return int(any(r["status"] == "error" for r in rows))


if __name__ == "__main__":
    raise SystemExit(main())
