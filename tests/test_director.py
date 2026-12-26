import itertools
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from core.workspace import read, write
from pipeline import boards
from pipeline import codex_director as codex
from pipeline import voice_direction as voice
from pipeline.studio_jobs import available


def words(line):
    return [{"s": j / 3, "e": (j + 1) / 3, "w": w} for j, w in enumerate(line.split())]


class VoiceTests(unittest.TestCase):
    def test_routing(self):
        for line, style in [
            ("Tại sao chất liệu này ngăn nhiệt? Hãy xem mặt cắt từng lớp phủ.", "science"),
            ("Vết bẩn bám bẩn ở đây, chỉ cần xịt rồi chà và lau sạch.", "realtoon"),
            ("Hôm qua mẹ tặng bạn nhỏ món quà sinh nhật.", "papercraft"),
        ]:
            ranks = voice.rank(words(line))
            self.assertEqual(ranks[0]["skill"], style)
            self.assertTrue(ranks[0]["evidence"])
        self.assertEqual(voice.rank(words("xin chào"))[0]["points"], 0)

    def test_timeline(self):
        w = words("giữ nguyên lời đọc")
        a = {"words": w, "duration": 1.334}
        voice.validate(a, 1.334)
        with self.assertRaises(ValueError):
            voice.validate(a, 2.5)
        w[-1]["s"] = 0
        with self.assertRaises(ValueError):
            voice.validate(a, 1.334)

    def test_continuity(self):
        w = words("một hai ba bốn năm sáu bảy tám chín mười " * 5)
        scenes = voice.segment(w, 17)
        self.assertEqual(scenes[0]["start"], 0)
        self.assertEqual(scenes[-1]["end"], 17)
        self.assertTrue(all(x["end"] == y["start"] for x, y in itertools.pairwise(scenes)))
        self.assertEqual(" ".join(s["speech"] for s in scenes), " ".join(v["w"] for v in w))

    def test_no_arbitrary_scene_fields(self):
        s = voice.segment(words("mở nắp cốc"), 1)[0]
        values = {k: s[k] for k in {**voice.FIELDS, **voice.TEXT}}
        self.assertEqual(codex.validate_scene(values), values)
        for bad in [{"shot": "unknown"}, {"title": ""}, {"extra": "value"}]:
            with self.assertRaises(ValueError):
                codex.validate_scene({**values, **bad})

    def test_cli_output_and_privacy(self):
        scenes = voice.segment(words("chào bạn"), 1)

        def fake(args, **kw):
            self.assertIn("--output-schema", args)
            self.assertIn("read-only", args)
            self.assertNotIn("voice.wav", kw["input"].decode())
            self.assertNotIn("product.png", kw["input"].decode())
            (kw["cwd"] / "answer.json").write_text('{"scenes":[]}', "utf8")
            return type("Response", (), {"returncode": 0})()

        with (
            patch.object(codex, "cli", return_value="codex"),
            patch.object(codex.subprocess, "run", side_effect=fake),
            self.assertRaisesRegex(ValueError, "thứ tự"),
        ):
            codex.script("science", scenes)


class ReviewTests(unittest.TestCase):
    def test_gate_revisions_and_external_edits(self):
        with tempfile.TemporaryDirectory() as d:
            p = Path(d) / "science" / "cup"
            write(p / "project.json", {"director": "demo"})
            for f in [
                "story.js",
                "plan.json",
                "sources.json",
                "voice.wav",
                "product.png",
                "timeline.json",
            ]:
                (p / f).write_text("demo", "utf8")
            path = boards.board_path(p)
            write(
                path,
                {
                    "version": 1,
                    "signature": boards.signature(p),
                    "scenes": [{"approved": False}, {"approved": False}],
                },
            )
            with (
                patch.object(boards, "project", return_value=p),
                patch("pipeline.studio_jobs.project", return_value=p),
            ):
                self.assertNotIn("render", available("science", "cup"))
                boards.approve("science", "cup", 1, 0, True)
                self.assertFalse(boards.ready(p, read(path)))
                with self.assertRaisesRegex(ValueError, "đã thay đổi"):
                    boards.approve("science", "cup", 1, 1, True)
                boards.approve("science", "cup", 2, 1, True)
                self.assertIn("render", available("science", "cup"))
                (p / "story.js").write_text("hand edit", "utf8")
                self.assertNotIn("render", available("science", "cup"))
                with self.assertRaises(ValueError):
                    boards.approve("science", "cup", 3, 0, True)

    def test_no_cloud_without_opt_in(self):
        from panel.server import create_app

        with (
            tempfile.TemporaryDirectory() as tmp,
            patch("panel.server.TEMP", Path(tmp)),
            patch("pipeline.boards.INPUTS", Path(tmp)),
        ):
            (Path(tmp) / "jobs").mkdir()
            write(
                boards.analysis_dir("demo") / "analysis.json",
                {"id": "demo", "name": "coc", "recommended": "science"},
            )
            c = create_app().test_client()
            token = c.get("/api/catalog").json["token"]
            resp = c.post(
                "/api/director/voice/demo/build", headers={"X-Studio": token}, data={"mode": "codex"}
            )
            self.assertEqual(resp.status_code, 400)
            self.assertIn("Xác nhận", resp.json["error"])
            self.assertEqual(c.post("/api/director/analyze").status_code, 403)
