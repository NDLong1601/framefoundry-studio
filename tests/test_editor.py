"""Tests for the real FFmpeg hybrid timeline editor and science anti-repetition helpers."""

from __future__ import annotations

import importlib.util
import io
import json
import subprocess
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from PIL import Image

import core.workspace as ws
from core.quality import probe
from panel.server import create_app
from pipeline import editor


def make_video(path: Path, color: str = "0x1fa376", seconds: float = 2.0, freq: int = 440) -> None:
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-y",
            "-f", "lavfi", "-i", f"color=c={color}:s=720x1280:r=30:d={seconds}",
            "-f", "lavfi", "-i", f"sine=f={freq}:d={seconds}",
            "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-shortest", str(path),
        ],
        check=True,
    )


def make_wav(path: Path, seconds: float = 2.5, freq: int = 330) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"sine=f={freq}:d={seconds}", "-ar", "48000", str(path)],
        check=True,
    )


class HybridEditorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        (ws.ROOT / "tmp").mkdir(exist_ok=True)

    def test_subtitle_parsers(self):
        srt = "1\n00:00:00,200 --> 00:00:01,800\nThử chải thực tế\n\n2\n00:00:02,000 --> 00:00:03,500\nKiểm chứng ngoài nắng\n"
        clips = editor.parse_subtitles(srt)
        self.assertEqual(len(clips), 2)
        self.assertEqual(clips[0]["text"], "Thử chải thực tế")
        self.assertAlmostEqual(clips[0]["start"], 0.2, places=2)

        words_js = 'export const D=5.0\nexport const CAP=[\n [0.0, "Mở đầu thật"],\n [1.5, "Cận cảnh cơ chế"]\n]\n'
        c2 = editor.parse_subtitles(words_js)
        self.assertEqual(len(c2), 2)
        self.assertEqual(c2[1]["text"], "Cận cảnh cơ chế")

    def test_api_guards_and_real_ffmpeg_export(self):
        with tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp") as td:
            root = Path(td)
            projects = root / "projects"
            output = root / "output"
            temp = root / "temp"
            (temp / "jobs").mkdir(parents=True)
            (output / "science/demo-ref/v001").mkdir(parents=True)
            ref_mp4 = output / "science/demo-ref/v001/video.mp4"
            make_video(ref_mp4, color="0x6b4ee6", seconds=1.6, freq=520)
            Image.new("RGB", (540, 960), (90, 60, 180)).save(output / "science/demo-ref/v001/cover.jpg")

            real_src = root / "real.mp4"
            make_video(real_src, color="0x22a37a", seconds=2.2, freq=260)
            voice_src = root / "voice.wav"
            make_wav(voice_src, seconds=2.5, freq=220)
            img_src = root / "photo.png"
            Image.new("RGB", (600, 800), (240, 200, 120)).save(img_src)

            with (
                patch.object(editor, "PROJECTS", projects),
                patch.object(editor, "OUTPUT", output),
                patch.object(editor, "TEMP", temp),
                patch.object(ws, "PROJECTS", projects),
                patch.object(ws, "OUTPUT", output),
                patch("panel.server.TEMP", temp),
                patch("panel.server.OUTPUT", output),
                patch("panel.server.PROJECTS", projects),
                patch("panel.server.gallery"),
            ):
                app = create_app()
                c = app.test_client()
                # CSRF guard rejects POST without token
                self.assertEqual(c.post("/api/editor/projects", json={"name": "test"}).status_code, 403)
                token = c.get("/api/catalog").json["token"]
                hdr = {"X-Studio": token}

                # Create project
                r = c.post("/api/editor/projects", headers=hdr, json={"name": "hybrid-test-01", "title": "Test Hybrid"})
                self.assertEqual(r.status_code, 201)
                self.assertEqual(r.json["name"], "hybrid-test-01")

                # Upload real footage, photo, and voice
                u_real = c.post(
                    "/api/editor/projects/hybrid-test-01/upload",
                    headers=hdr,
                    data={"tag": "real", "file": (io.BytesIO(real_src.read_bytes()), "real.mp4")},
                )
                self.assertEqual(u_real.status_code, 201)
                a_real = u_real.json["asset"]

                u_img = c.post(
                    "/api/editor/projects/hybrid-test-01/upload",
                    headers=hdr,
                    data={"tag": "photo", "file": (io.BytesIO(img_src.read_bytes()), "photo.png")},
                )
                self.assertEqual(u_img.status_code, 201)
                a_img = u_img.json["asset"]

                u_voice = c.post(
                    "/api/editor/projects/hybrid-test-01/upload",
                    headers=hdr,
                    data={"tag": "voice", "file": (io.BytesIO(voice_src.read_bytes()), "voice.wav")},
                )
                self.assertEqual(u_voice.status_code, 201)
                a_voice = u_voice.json["asset"]

                # Import Science 2D video from library
                u_lib = c.post(
                    "/api/editor/projects/hybrid-test-01/import-library",
                    headers=hdr,
                    json={"skill": "science", "name": "demo-ref", "version": "v001", "tag": "science"},
                )
                self.assertEqual(u_lib.status_code, 201)
                a_sci = u_lib.json["asset"]

                # Traversal blocked on media endpoint
                self.assertEqual(c.get("/api/editor/projects/hybrid-test-01/media/..%2Fproject.json").status_code, 404)

                # Save multi-track timeline: V1 (real + photo), V2 (Science PiP), T1 (Vietnamese text), A1 (voice)
                saved = c.post(
                    "/api/editor/projects/hybrid-test-01/save",
                    headers=hdr,
                    json={
                        "title": "Test Hybrid Export",
                        "coverTime": 0.4,
                        "aiDisclosure": True,
                        "tracks": {
                            "v1": [
                                {"id": "c1", "assetId": a_real["id"], "start": 0.0, "in": 0.0, "out": 2.0, "fit": "cover", "volume": 0.6, "muted": False, "tag": "real"},
                                {"id": "c2", "assetId": a_img["id"], "start": 2.0, "in": 0.0, "out": 1.0, "fit": "contain", "volume": 0.0, "muted": True, "tag": "photo"},
                            ],
                            "v2": [
                                {"id": "o1", "assetId": a_sci["id"], "start": 0.6, "in": 0.0, "out": 1.2, "layout": "pip-tr", "scale": 0.4, "opacity": 0.95, "fit": "contain", "volume": 0.0, "muted": True, "tag": "science", "badge": "Minh họa 2D"},
                            ],
                            "t1": [
                                {"id": "t1", "start": 0.2, "end": 2.4, "text": "Thử thực tế dưới ánh sáng thật", "style": "pill", "y": 0.78, "size": 46},
                            ],
                            "a1": [
                                {"id": "a1", "assetId": a_voice["id"], "start": 0.0, "in": 0.0, "out": 2.4, "volume": 0.9, "muted": False, "loop": False, "fadeOut": 0.1},
                            ],
                            "a2": [],
                        },
                    },
                )
                self.assertEqual(saved.status_code, 200)
                self.assertGreaterEqual(saved.json["stats"]["realPct"], 60.0)

                # Run real FFmpeg export synchronously via pipeline.editor.export_project
                out_dir = editor.export_project("hybrid-test-01")
                mp4 = out_dir / "video.mp4"
                cov = out_dir / "cover.jpg"
                self.assertTrue(mp4.is_file())
                self.assertTrue(cov.is_file())
                self.assertTrue((out_dir / "review/contact-sheet.jpg").is_file())
                self.assertTrue((out_dir / "review/technical.json").is_file())

                tech = probe(mp4)
                self.assertTrue(tech["passed"], f"Probe failed: {tech}")
                self.assertEqual((tech["width"], tech["height"]), (1080, 1920))
                self.assertAlmostEqual(tech["seconds"], 3.0, delta=0.2)

                report = json.loads((out_dir / "review/technical.json").read_text("utf-8"))
                self.assertEqual(report["dedup"]["compared"], 1)

    def test_sound_seed_variation_and_no_music(self):
        sound_py = ws.ROOT / ".agents/skills/science-product-video/film/lib/sound.py"
        spec = importlib.util.spec_from_file_location("science_sound_test", sound_py)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        mod.SFX = ws.ROOT / "assets/sfx"
        with tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp") as td:
            d = Path(td)
            v = d / "v.wav"
            make_wav(v, seconds=2.0, freq=220)
            cues = [(0.3, "pat", -6, 0.0), (0.9, "clack", -6, 0.2)]
            o1, o2 = d / "m1.wav", d / "m2.wav"
            mod.mix(v, None, cues, 2.0, 0.9, o1, calm=True, seed=101)
            mod.mix(v, None, cues, 2.0, 0.9, o2, calm=True, seed=202)
            a1 = np.frombuffer(o1.read_bytes()[44:], dtype="<i2")
            a2 = np.frombuffer(o2.read_bytes()[44:], dtype="<i2")
            self.assertEqual(len(a1), len(a2))
            self.assertFalse(np.array_equal(a1, a2))


if __name__ == "__main__":
    unittest.main()
