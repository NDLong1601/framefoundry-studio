"""Loopback-only studio. Clients may select registered operations, never shell commands."""

import json
import os
import secrets
import threading
import uuid
import webbrowser
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path

from flask import Flask, abort, jsonify, request, send_file
from werkzeug.serving import make_server

from core import covers
from core.workspace import (
    INPUTS,
    OUTPUT,
    PROJECTS,
    ROOT,
    TEMP,
    config,
    init,
    key,
    read,
    registry,
    slug,
    write,
)
from panel import director, editor
from pipeline.studio_jobs import available, classify, execute

HERE = Path(__file__).parent
ALLOWED = {
    "video.mp4",
    "cover.jpg",
    "preview/preview.mp4",
    "preview/clean.mp4",
    "review/contact-sheet.jpg",
    "review/report.md",
    "review/controls.jpg",
    "review/faults.json",
    "review/quality.json",
    "review/technical.json",
    "source/project.zip",
    "subtitles.srt",
}


def inside(base, path):
    p = path.resolve()
    if not p.is_relative_to(base.resolve()):
        abort(404)
    return p


def catalog():
    skills = registry()
    results = []
    projects = []
    for i in skills:
        for f in (OUTPUT / i).glob("*/v*/metadata.json"):
            if not f.parent.name[1:].isdigit():
                continue
            info = read(f)
            entry = {
                "skill": i,
                "name": f.parent.parent.name,
                "version": f.parent.name,
                "date": info["date"],
                "kind": info["kind"],
            }
            entry["files"] = [k for k in sorted(ALLOWED) if (f.parent / k).is_file()]
            results.append(entry)
        for f in (PROJECTS / i).glob("*/project.json"):
            name = f.parent.name
            item = {"skill": i, "name": name, "ops": available(i, name)}
            if i == "papercraft" and read(f).get("variant") == "papercraft-music-video":
                item["musicVideo"] = True
            board = f.parent / "storyboard/board.json"
            if board.is_file():
                scenes = read(board)["scenes"]
                item["board"] = {"total": len(scenes), "approved": sum(s["approved"] for s in scenes)}
            if (f.parent / "editor/project.json").is_file():
                item["editor"] = True
            projects.append(item)
    results.sort(
        key=lambda x: (x["date"][:10], x["skill"], x["name"], int(x["version"][1:])), reverse=True
    )
    return {"skills": list(skills.values()), "results": results, "projects": projects}


def gallery():
    data = json.dumps(catalog(), ensure_ascii=False).replace("<", r"\u003c")
    html = (
        (HERE / "index.html")
        .read_text("utf8")
        .replace('<link rel="stylesheet" href="/director.css">', "")
        .replace('<link rel="stylesheet" href="/editor.css">', "")
        .replace('<script src="/director.js"></script>', "")
        .replace('<script src="/editor.js"></script>', "")
        .replace(
            '<link rel="stylesheet" href="/style.css">',
            "<style>" + (HERE / "style.css").read_text("utf8") + "</style>",
        )
        .replace(
            '<script src="/app.js"></script>',
            "<script>window.snapshot="
            + data
            + ";\n"
            + (HERE / "app.js").read_text("utf8")
            + "</script>",
        )
    )
    tmp = OUTPUT / (uuid.uuid4().hex + ".tmp")
    tmp.write_text(html, "utf8")
    tmp.replace(OUTPUT / "index.html")


def create_app():
    init()
    app = Flask(__name__, static_folder=None)
    app.config["MAX_CONTENT_LENGTH"] = config("render")["upload_mb"] * 1024 * 1024
    token = secrets.token_urlsafe()
    worker = ThreadPoolExecutor(max_workers=1, thread_name_prefix="studio")
    jobs = TEMP / "jobs"
    job_lock = threading.RLock()

    def save_job(path, job):
        with job_lock:
            write(path, job)

    for f in jobs.glob("*.json"):
        job = read(f)
        if job["state"] in ("running", "queued"):
            job.update(state="error", message="Phiên trước đã dừng. Hãy kiểm tra nguồn và chạy lại.")
            write(f, job)

    @app.before_request
    def guard():
        if request.host.split(":")[0] not in ["127.0.0.1", "localhost"]:
            abort(403)
        if request.headers.get("Sec-Fetch-Site") == "cross-site":
            abort(403)
        if request.method == "POST" and (
            request.headers.get("X-Studio") != token
            or request.headers.get("Origin", request.host_url[:-1]) != request.host_url[:-1]
        ):
            abort(403)

    @app.after_request
    def protect(res):
        res.headers["X-Content-Type-Options"] = "nosniff"
        res.headers["Content-Security-Policy"] = (
            "default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"
        )
        res.headers["Cache-Control"] = "no-store" if request.path.startswith("/api/") else "no-cache"
        return res

    @app.get("/")
    def index():
        return send_file(HERE / "index.html")

    @app.get("/demo/<skill>.jpg")
    def demo_image(skill):
        if skill not in {"papercraft", "realtoon", "science", "reference-analysis"}:
            abort(404)
        name = "reference" if skill == "reference-analysis" else skill
        return send_file(ROOT / "docs/readme" / (name + ".jpg"))

    @app.get("/<file>")
    def assets(file):
        if file not in ("app.js", "style.css", "director.css", "director.js", "editor.css", "editor.js"):
            abort(404)
        return send_file(HERE / file)

    @app.get("/api/catalog")
    def library():
        return jsonify(**catalog(), covers=covers.choices(), token=token)

    @app.get("/api/jobs")
    def history():
        with job_lock:
            return jsonify([read(f) for f in sorted(jobs.glob("*.json"), reverse=True)[:60]])

    @app.get("/media/<i>/<name>/<v>/<path:file>")
    def media(i, name, v, file):
        if i not in registry() or file not in ALLOWED or not v.startswith("v") or not v[1:].isdigit():
            abort(404)
        f = inside(OUTPUT, OUTPUT / i / name / v / file)
        if not f.is_file():
            abort(404)
        return send_file(f, conditional=True, as_attachment=f.suffix in {".zip", ".md", ".srt"})

    @app.get("/result/<id>")
    def result(id):
        f = inside(jobs, jobs / (key(id) + ".json"))
        if not f.exists():
            abort(404)
        target = inside(ROOT, ROOT / read(f).get("result", ""))
        if target.suffix not in {".jpg", ".log", ".json"} or not target.is_file():
            abort(404)
        return send_file(target, mimetype="image/jpeg" if target.suffix == ".jpg" else "text/plain")

    @app.post("/api/open")
    def open_folder():
        target = {"output": OUTPUT, "inputs": INPUTS, "projects": PROJECTS}.get(request.form.get("area"))
        if not target:
            abort(400)
        os.startfile(str(target))
        return jsonify(ok=True)

    def work(job, files, interval, task, cover):
        path = jobs / (job["id"] + ".json")

        def update(step, message, name):
            job.update(progress=step, message=message, name=name, state="running")
            job["events"].append({"time": datetime.now().strftime("%H:%M:%S"), "message": message})
            save_job(path, job)

        try:
            update(3, "Bắt đầu xử lý", job["name"])
            out = (
                task(job, update)
                if task
                else execute(job["skill"], job["name"], job["op"], update, files, interval, cover=cover)
            )
            gallery()
            job.update(
                result=out.relative_to(ROOT).as_posix(),
                progress=100,
                state="done",
                message="Bản nháp · Cần biên tập cảnh"
                if job["op"] == "prepare" and job["skill"] != "reference-analysis"
                else "Hoàn tất",
            )
        except Exception as exc:
            app.logger.exception("Job %s failed", job["id"])
            job.update(state="error", message=str(exc)[-750:])
        save_job(path, job)

    def new_id():
        return datetime.now().strftime("%Y%m%d%H%M%S%f") + "-" + uuid.uuid4().hex[:6]

    def submit(i, name, op, files=None, interval="", task=None, id=None, cover=None):
        id = id or new_id()
        job = {
            "id": id,
            "skill": i,
            "name": name,
            "op": op,
            "progress": 0,
            "state": "queued",
            "events": [],
            "message": "Đang chờ",
            "time": datetime.now().strftime("%d/%m · %H:%M"),
        }
        save_job(jobs / (id + ".json"), job)
        worker.submit(work, job, files or {}, interval, task, cover)
        return jsonify(id=id), 202

    director.register(app, submit)
    editor.register(app, submit)

    @app.post("/api/jobs")
    def enqueue():
        try:
            i = request.form["skill"]
            if i not in registry():
                raise ValueError("Skill không tồn tại")
            op = request.form["op"]
            name = key(slug(request.form["name"]))
            id = new_id()
            files = {}
            cover = {"code": request.form.get("cover"), "title": request.form.get("coverTitle", "")[:80]}
            covers.request(**cover)
            if op == "prepare":
                selected = classify([(f.filename, f) for f in request.files.getlist("files")], i)
                dest = INPUTS / "inbox" / id
                dest.mkdir(parents=True)
                for role, f in selected.items():
                    files[role] = dest / (role + Path(f.filename).suffix.lower())
                    f.save(files[role])
            elif op not in available(i, name):
                raise ValueError("Thao tác chưa khả dụng")
            return submit(i, name, op, files, request.form.get("interval", ""), id=id, cover=cover)
        except ValueError as e:
            return jsonify(error=str(e)), 400

    return app


def serve(auto=False, port=None):
    import logging
    import urllib.request

    logging.getLogger("werkzeug").setLevel(logging.WARNING)
    port = port or config("render")["port"]
    url = f"http://127.0.0.1:{port}/"
    try:
        with urllib.request.urlopen(url + "api/catalog", timeout=0.6) as r:
            if "skills" in json.load(r):
                if auto:
                    webbrowser.open(url)
                print("Studio đang hoạt động", url)
                return
    except OSError:
        pass
    except (ValueError, TypeError):
        raise RuntimeError(
            "Cổng đang được một chương trình khác sử dụng. Đổi port trong config/render.yaml."
        )
    app = create_app()
    server = make_server("127.0.0.1", port, app, threaded=True)
    gallery()
    print("Studio", url, "· Nhấn Ctrl+C để dừng sau khi hoàn tất tác vụ.", flush=True)
    if auto:
        threading.Timer(0.3, webbrowser.open, args=(url,)).start()
    server.serve_forever()
