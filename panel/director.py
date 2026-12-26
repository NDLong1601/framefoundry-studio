"""Loopback-only Director endpoints, using the Studio's existing single render queue."""

import json
import threading
import uuid
from pathlib import Path

from flask import abort, jsonify, request, send_file

from core import covers
from core.workspace import INPUTS, key, read, registry, slug, write
from pipeline import boards, codex_director, voice_direction
from pipeline.studio_jobs import TYPES


def register(app, submit):
    lock = threading.RLock()
    editing = set()

    def info(id):
        d = boards.analysis_dir(id)
        if not (d / "analysis.json").is_file():
            raise ValueError("Không tìm thấy phân tích.")
        a = read(d / "analysis.json")
        a["hasImage"] = bool(list(d.glob("image.*")))
        return a

    def store_image(file, d):
        if not file:
            return
        ext = Path(file.filename).suffix.lower()
        if ext not in TYPES["image"]:
            raise ValueError("Ảnh sản phẩm cần là PNG, JPEG hoặc WebP.")
        if list(d.glob("image.*")):
            raise ValueError("Đã có ảnh. Tạo phân tích riêng nếu muốn thay ảnh.")
        from PIL import Image

        try:
            with Image.open(file.stream) as im:
                if im.format not in ("JPEG", "PNG", "WEBP") or im.width * im.height > 40000000:
                    raise ValueError("Chọn ảnh PNG, JPG hoặc WebP tối đa 40 megapixel.")
                im.verify()
        except (Image.DecompressionBombError, OSError) as exc:
            raise ValueError("Không đọc được ảnh sản phẩm.") from exc
        file.stream.seek(0)
        file.save(d / ("image" + ext))

    def run(analyze):
        try:
            return analyze()
        except (ValueError, KeyError, TypeError) as e:
            return jsonify(error=str(e)), 400

    @app.get("/api/director")
    def status():
        entries = []
        for f in sorted(
            (INPUTS / "analysis").glob("*/analysis.json"), key=lambda f: f.stat().st_mtime, reverse=True
        )[:30]:
            try:
                a = read(f)
            except (ValueError, OSError):
                continue
            if (
                not isinstance(a, dict)
                or a.get("id") != f.parent.name
                or not {"name", "duration", "recommended"} <= a.keys()
            ):
                continue
            entries.append({k: a[k] for k in ("id", "name", "duration", "recommended")})
        return jsonify(history=entries, codex=bool(codex_director.cli()))

    @app.post("/api/director/analyze")
    def analyze():
        def receive():
            name = key(slug(request.form.get("name", "")))
            file = request.files.get("voice")
            if not file or Path(file.filename).suffix.lower() not in TYPES["voice"]:
                raise ValueError("Chọn voice WAV, MP3, M4A hoặc FLAC.")
            id = uuid.uuid4().hex
            d = boards.analysis_dir(id)
            d.mkdir(parents=True)
            voice = d / ("source" + Path(file.filename).suffix.lower())
            file.save(voice)
            files = {"voice": voice}
            store_image(request.files.get("image"), d)
            if request.files.get("timeline"):
                files["timeline"] = d / "given.json"
                request.files["timeline"].save(files["timeline"])

            def task(job, update):
                a = voice_direction.analyze(d, files, lambda n, m: update(n, m, name))
                a.update(id=id, name=name)
                write(d / "analysis.json", a)
                job.update(analysis=id, skill=a["recommended"])
                return d

            return submit("auto", name, "analyze", task=task)

        return run(receive)

    @app.get("/api/director/voice/<id>")
    def analysis(id):
        return run(lambda: jsonify(info(id)))

    @app.get("/api/director/voice/<id>/audio")
    def audio(id):
        f = boards.analysis_dir(id) / "voice.wav"
        if not f.is_file():
            abort(404)
        return send_file(f, conditional=True, mimetype="audio/wav")

    def args():
        mode = request.form.get("mode")
        note = request.form.get("note", "").strip()
        if mode not in ("local", "codex") or len(note) > 600:
            raise ValueError("Chọn cách dựng và ghi chú tối đa 600 ký tự.")
        if mode == "codex" and request.form.get("consent") != "yes":
            raise ValueError("Xác nhận gửi phần lời và chỉ dẫn biên tập cho Codex.")
        return mode, note

    @app.post("/api/director/voice/<id>/build")
    def build(id):
        def receive():
            a = info(id)
            i = request.form.get("skill") or a["recommended"]
            if i not in voice_direction.STYLES or i not in registry():
                raise ValueError("Skill không khả dụng.")
            mode, note = args()
            cover = {"code": request.form.get("cover"), "title": request.form.get("coverTitle", "")[:80]}
            covers.request(**cover)
            with lock:
                store_image(request.files.get("image"), boards.analysis_dir(id))
                if not info(id)["hasImage"]:
                    raise ValueError("Thêm ảnh sản phẩm trước khi dựng.")

            def task(job, update):
                job["analysis"] = id
                p = boards.build(id, i, mode, note, lambda n, m, name=a["name"]: update(n, m, name), cover)
                job.update(board=p.name, name=p.name)
                return p

            return submit(i, a["name"], "build", task=task)

        return run(receive)

    @app.get("/api/director/board/<i>/<name>")
    def get_board(i, name):
        def result():
            p, b = boards.board_for(i, name)
            b["ready"] = boards.ready(p, b)
            b["current"] = boards.signature(p) == b["signature"]
            b["busy"] = (i, name) in editing
            return jsonify(b)

        return run(result)

    @app.get("/api/director/board/<i>/<name>/<revision>/<int:index>.jpg")
    def still(i, name, revision, index):
        p, b = boards.board_for(i, name)
        if revision != b["revision"] or index >= len(b["scenes"]):
            abort(404)
        return send_file(p / "storyboard" / key(revision) / f"{index}.jpg")

    @app.post("/api/director/board/<i>/<name>/approve")
    def approve(i, name):
        def change():
            with lock:
                if (i, name) in editing:
                    raise ValueError("Đang dựng lại storyboard.")
                data = request.get_json()
                b = boards.approve(i, name, data["version"], data["index"], data["approved"])
                return jsonify(version=b["version"])

        return run(change)

    @app.post("/api/director/board/<i>/<name>/revise")
    def revise(i, name):
        def receive():
            mode, note = args()
            index = int(request.form["index"])
            version = int(request.form["version"])
            changes = json.loads(request.form.get("scene", "{}"))
            if mode == "local":
                codex_director.validate_scene(changes)
            with lock:
                if (i, name) in editing:
                    raise ValueError("Đang dựng lại storyboard.")
                p, b = boards.board_for(i, name)
                boards.check_version(p, b, version)
                editing.add((i, name))

            def task(job, update):
                try:
                    job.update(analysis=b["analysis"], board=name, scene=index)
                    return boards.revise(
                        i, name, version, index, mode, changes, note, lambda n, m: update(n, m, name)
                    )
                finally:
                    with lock:
                        editing.discard((i, name))

            return submit(i, name, "revise", task=task)

        return run(receive)
