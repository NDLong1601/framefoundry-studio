import io
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import core.workspace as ws
from panel.server import create_app
from pipeline.studio_jobs import classify


class StudioTests(unittest.TestCase):
    def test_names_and_registry(self):
        self.assertEqual(ws.slug(" Xịt VỆ SINH GIÀY ĐẸP "), "xit-ve-sinh-giay-dep")
        for bad in ["..", "a/b", "/tmp", "A", "x--y", ""]:
            with self.assertRaises(ValueError):
                ws.key(bad)
        self.assertTrue(
            {"science", "realtoon", "papercraft", "reference-analysis"} <= ws.registry().keys()
        )

    def test_inputs(self):
        self.assertEqual(
            classify([("voice.WAV", 1), ("image.jpeg", 2)], "science"), {"voice": 1, "image": 2}
        )
        for items in [["voice.wav"], ["a.wav", "b.wav", "x.png"], ["x.js", "a.wav", "x.png"]]:
            with self.assertRaises(ValueError):
                classify([(name, 1) for name in items], "papercraft")

    def test_publish_preserves_prior_exports(self):
        with tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp") as td:
            d = Path(td)
            src = d / "src"
            src.mkdir()
            with patch.object(ws, "OUTPUT", d / "published"):
                (src / "science.mp4").write_bytes(b"a")
                a = ws.publish("science", "sample-01", src)
                (src / "science.mp4").write_bytes(b"b")
                b = ws.publish("science", "sample-01", src)
                self.assertEqual((a.name, b.name), ("v001", "v002"))
                self.assertEqual((a / "video.mp4").read_bytes(), b"a")
                self.assertEqual((b / "video.mp4").read_bytes(), b"b")

    def test_reference_report_keeps_its_images(self):
        with tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp") as td:
            source = Path(td)
            (source / "audit.md").write_text("![Shots](board-1.jpg) ![Cut](check-42.jpg)", "utf8")
            (source / "board-1.jpg").write_bytes(b"shots")
            (source / "check-42.jpg").write_bytes(b"cut")
            with patch.object(ws, "OUTPUT", source / "output"):
                out = ws.publish("reference-analysis", "sample-01", source)
            self.assertEqual((out / "cover.jpg").read_bytes(), b"shots")
            self.assertEqual((out / "review/board-1.jpg").read_bytes(), b"shots")
            self.assertEqual((out / "review/check-42.jpg").read_bytes(), b"cut")

    def test_web_guards(self):
        with (
            tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp") as td,
            patch("panel.server.TEMP", Path(td)),
        ):
            (Path(td) / "jobs").mkdir()
            c = create_app().test_client()
            self.assertEqual(c.post("/api/jobs").status_code, 403)
            self.assertEqual(
                c.get("/api/catalog", headers={"Host": "untrusted.example"}).status_code, 403
            )
            self.assertEqual(c.get("/media/science/abc/v001/secret.txt").status_code, 404)
            token = c.get("/api/catalog").json["token"]
            resp = c.post(
                "/api/jobs",
                headers={"X-Studio": token},
                data={
                    "skill": "science",
                    "op": "prepare",
                    "name": "test",
                    "files": (io.BytesIO(b""), "script.js"),
                },
            )
            self.assertEqual(resp.status_code, 400)

    @classmethod
    def setUpClass(cls):
        (ws.ROOT / "tmp").mkdir(exist_ok=True)


if __name__ == "__main__":
    unittest.main()
