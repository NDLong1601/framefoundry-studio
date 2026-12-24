"""One cover vocabulary and one delivery folder for every skill."""

import json
import os
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import core.workspace as ws
from core import covers

sys.path.insert(0, str(ws.ROOT / "papercraft/scripts"))
import delivery_paths
import deliver


def movie(path, seconds=1.2):
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", f"color=c=0x88aacc:s=1080x1920:r=30:d={seconds}",
         "-f", "lavfi", "-i", f"sine=d={seconds}", "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-shortest", path],
        check=True,
    )


class CoverTypes(unittest.TestCase):
    def test_people_can_write_the_type_naturally(self):
        for text, code in {"Tết": "tet", "8/3": "8-3", "Giáng sinh": "noel", "12.12": "sale-12.12", "sale-11.11": "sale-11.11", "AUTO": "auto", "mùa đông": "dong"}.items():
            self.assertEqual(covers.theme(text), code)

    def test_unknown_type_stops_instead_of_falling_back(self):
        for bad in ("tett", "13.13", "sale-1.2", "all"):
            with self.assertRaises(ValueError):
                covers.theme(bad)

    def test_nothing_asked_stores_nothing(self):
        self.assertEqual(covers.request(None, "", None), {})
        self.assertEqual(covers.request("tet", "Đón xuân|Da căng"), {"theme": "tet", "title": "Đón xuân\nDa căng"})


class Folders(unittest.TestCase):
    def test_bare_name_goes_to_the_skill_folder(self):
        self.assertEqual(ws.home("realtoon", "khong-co-that-01"), ws.PROJECTS / "realtoon/khong-co-that-01")
        with tempfile.TemporaryDirectory() as d:
            self.assertEqual(ws.home("realtoon", Path(d) / "x"), (Path(d) / "x").resolve())

    def test_old_paper_projects_are_still_found(self):
        with tempfile.TemporaryDirectory() as d, patch.object(delivery_paths, "PROJECTS_ROOT", Path(d).resolve()):
            root = Path(d).resolve()
            old = root / "coc-01"
            old.mkdir()
            (old / "timeline.json").write_text("{}")
            self.assertEqual(delivery_paths.job_dir("coc-01"), old)
            self.assertEqual(delivery_paths.job_dir("coc-02"), root / "papercraft/coc-02")
            self.assertEqual(delivery_paths.project_dir("films/coc-01/film.json", old / "timeline.json"), old)
            new = root / "papercraft/coc-02/timeline.json"
            self.assertEqual(delivery_paths.project_dir("films/coc-02/film.json", new), new.parent)
            self.assertEqual(delivery_paths.project_dir("films/coc-03/film.json", "/x/timeline.json"), root / "papercraft/coc-03")

    def test_scripts_started_by_studio_do_not_publish_twice(self):
        with patch.dict(os.environ, FRAMEFOUNDRY_PUBLISH="0"):
            self.assertIsNone(ws.deliver("science", "x-01", "missing"))


class OneCopy(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp")
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for target in (patch.object(ws, "OUTPUT", self.root / "output"), patch.object(ws, "PROJECTS", self.root / "projects"), patch("panel.server.gallery")):
            target.start()
            self.addCleanup(target.stop)

    def job(self, folder):
        run = self.root / folder / "v1"
        run.mkdir(parents=True)
        for name in ("realtoon.mp4", "dry.mp4", "picture.mp4", "pre.wav", "anh-bia.jpg", "shots.json"):
            (run / name).write_bytes(name.encode())
        return run

    def test_movie_stays_in_output_only(self):
        run = self.job("projects/realtoon/x-01")
        out = ws.deliver("realtoon", "x-01", run)
        self.assertEqual((out / "video.mp4").read_bytes(), b"realtoon.mp4")
        self.assertEqual(sorted(p.name for p in run.iterdir()), ["anh-bia.jpg", "da-giao.json", "shots.json"])

    def test_a_different_movie_is_never_removed(self):
        run = self.job("projects/realtoon/x-01")
        out = ws.publish("realtoon", "x-01", run)
        (run / "realtoon.mp4").write_bytes(b"newer cut!!!")
        self.assertEqual(ws.tidy(run, out), 0)
        self.assertTrue((run / "dry.mp4").exists())

    def test_sources_outside_projects_are_untouched(self):
        run = self.job("elsewhere")
        ws.deliver("realtoon", "x-01", run)
        self.assertTrue((run / "realtoon.mp4").exists())


class PaperDelivery(unittest.TestCase):
    def test_cover_from_prep_and_versions_in_output(self):
        with tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp") as d:
            d = Path(d)
            job, film = d / "projects/papercraft/coc-01", d / "films/coc-01"
            job.mkdir(parents=True)
            film.mkdir(parents=True)
            movie(film / "in.mp4")
            (job / "timeline.json").write_text('{"duration": 1.2}')
            (job / "project.json").write_text(json.dumps({"cover": {"theme": "noel"}}))
            (film / "film.json").write_text(json.dumps({"duration": 1.2, "props": [], "events": [], "shots": [{"start": 0, "end": 1.2}], "cover": {"theme": "he", "title": "Giữ nóng\nCả ngày"}}))
            used = []

            def paint(frame, title, sub, key, out, *a, **k):
                used.append(key)
                from PIL import Image

                Image.new("RGB", (1080, 1920)).save(out)

            import cover

            argv = ["deliver.py", str(film / "film.json"), str(film / "in.mp4"), str(job / "timeline.json")]
            with (
                patch.object(delivery_paths, "PROJECTS_ROOT", (d / "projects").resolve()),
                patch.object(ws, "OUTPUT", d / "output"),
                patch("panel.server.gallery"),
                patch.object(cover, "make", paint),
            ):
                for extra in ([], ["--cover", "Tết"], ["--srt"]):
                    if "--srt" in extra:
                        (job / "timeline.json").write_text(json.dumps({"duration": 1.2, "words": [{"w": "xin", "s": 0.1, "e": 0.4}, {"w": "chào", "s": 0.4, "e": 0.9}], "lines": [{"s": 0.1, "e": 0.9, "words": [0, 1]}]}))
                    with patch.object(sys, "argv", argv + extra):
                        deliver.main()
            out = d / "output/papercraft/coc-01"
            self.assertEqual(used, ["noel", "tet"])
            for v, companion in (("v001", "cover.jpg"), ("v002", "cover.jpg"), ("v003", "subtitles.srt")):
                for name in ("video.mp4", companion, "metadata.json", "review/contact-sheet.jpg", "review/technical.json"):
                    self.assertTrue((out / v / name).is_file(), f"{v}/{name}")
            self.assertEqual(sorted(p.name for p in out.iterdir()), ["v001", "v002", "v003"])
            self.assertFalse(list(job.glob("outputs*")))


if __name__ == "__main__":
    unittest.main()
