"""Loopback-only endpoints for the real FFmpeg hybrid timeline editor."""

from __future__ import annotations

import threading
from pathlib import Path

from flask import abort, jsonify, request, send_file

from core.workspace import key
from pipeline import editor


def register(app, submit):
    lock = threading.RLock()
    exporting: set[str] = set()

    def run(fn):
        try:
            return fn()
        except (ValueError, KeyError, TypeError) as exc:
            return jsonify(error=str(exc)), 400
        except OSError as exc:
            return jsonify(error=str(exc)), 404

    def safe_child(base: Path, filename: str) -> Path:
        if "/" in filename or "\\" in filename or ".." in filename:
            abort(404)
        target = (base / filename).resolve()
        if not target.is_relative_to(base.resolve()) or not target.is_file():
            abort(404)
        return target

    @app.get("/api/editor/projects")
    def editor_list():
        return run(lambda: jsonify(projects=editor.list_projects(), library=editor.list_library_sources()))

    @app.post("/api/editor/projects")
    def editor_create():
        def create():
            data = request.get_json(silent=True) or {}
            name = (data.get("name") or request.form.get("name") or "").strip()
            title = (data.get("title") or request.form.get("title") or "").strip()
            if not name:
                raise ValueError("Nhập tên dự án.")
            with lock:
                return jsonify(editor.create_project(name, title)), 201

        return run(create)

    @app.get("/api/editor/projects/<name>")
    def editor_get(name):
        def get():
            p = editor.load_project(key(name))
            p["exporting"] = name in exporting
            return jsonify(p)

        return run(get)

    @app.post("/api/editor/projects/<name>/save")
    def editor_save(name):
        def save():
            payload = request.get_json(force=True)
            if not isinstance(payload, dict):
                raise ValueError("Dữ liệu dự án không hợp lệ.")
            with lock:
                p = editor.save_project(key(name), payload)
                p["exporting"] = name in exporting
                return jsonify(p)

        return run(save)

    @app.post("/api/editor/projects/<name>/upload")
    def editor_upload(name):
        def upload():
            f = request.files.get("file")
            if not f or not f.filename:
                raise ValueError("Chọn một tệp video, ảnh hoặc âm thanh.")
            tag = request.form.get("tag", "real")
            with lock:
                asset = editor.add_uploaded_asset(key(name), f.filename, f.stream, tag)
                p = editor.load_project(key(name))
                return jsonify(asset=asset, project=p), 201

        return run(upload)

    @app.post("/api/editor/projects/<name>/import-library")
    def editor_import_library(name):
        def imp():
            data = request.get_json(silent=True) or {}
            skill = data.get("skill", "science")
            proj_name = data.get("name", "")
            version = data.get("version", "")
            tag = data.get("tag", "science" if skill == "science" else "overlay")
            with lock:
                asset = editor.import_library_asset(key(name), skill, proj_name, version, tag)
                p = editor.load_project(key(name))
                return jsonify(asset=asset, project=p), 201

        return run(imp)

    @app.post("/api/editor/projects/<name>/import-music")
    def editor_import_music(name):
        def imp():
            data = request.get_json(silent=True) or {}
            with lock:
                asset = editor.import_music_asset(key(name), data.get("id", ""))
                p = editor.load_project(key(name))
                return jsonify(asset=asset, project=p), 201

        return run(imp)

    @app.post("/api/editor/projects/<name>/assets/<asset_id>/delete")
    def editor_delete_asset(name, asset_id):
        def rem():
            with lock:
                p = editor.delete_asset(key(name), asset_id)
                return jsonify(p)

        return run(rem)

    @app.post("/api/editor/projects/<name>/subtitles")
    def editor_subtitles(name):
        def sub():
            f = request.files.get("file")
            if f:
                raw = f.read().decode("utf-8-sig", errors="replace")
            else:
                raw = (request.get_json(silent=True) or {}).get("text", "")
            clips = editor.parse_subtitles(raw)
            if not clips:
                raise ValueError("Không đọc được dòng phụ đề nào (hỗ trợ .srt, timeline.json, words.js).")
            with lock:
                proj = editor.load_project(key(name))
                proj["tracks"]["t1"] = [*proj["tracks"].get("t1", []), *clips]
                saved = editor.save_project(key(name), proj)
                return jsonify(added=len(clips), project=saved)

        return run(sub)

    @app.get("/api/editor/projects/<name>/media/<filename>")
    def editor_media(name, filename):
        p = safe_child(editor.media_dir(key(name)), filename)
        return send_file(p, conditional=True)

    @app.get("/api/editor/projects/<name>/thumb/<filename>")
    def editor_thumb(name, filename):
        p = safe_child(editor.thumb_dir(key(name)), filename)
        return send_file(p, conditional=True, mimetype="image/jpeg")

    @app.post("/api/editor/projects/<name>/export")
    def editor_export(name):
        def exp():
            proj_name = key(name)
            with lock:
                if proj_name in exporting:
                    raise ValueError("Dự án này đang được xuất.")
                proj = editor.load_project(proj_name)
                if proj["stats"]["duration"] < 0.2:
                    raise ValueError("Timeline chưa có clip nào để xuất.")
                exporting.add(proj_name)

            def task(job, update):
                try:
                    job.update(editor=proj_name)
                    return editor.export_project(proj_name, update)
                finally:
                    with lock:
                        exporting.discard(proj_name)

            return submit("science", proj_name, "hybrid", task=task)

        return run(exp)
