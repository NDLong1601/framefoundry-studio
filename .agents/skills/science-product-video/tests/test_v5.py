import sys
import tempfile
import unittest
from contextlib import nullcontext
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import batch
from frames import ordered_frames, worker_count
from lineup import direction, signature
from sequence import compile_plan, draft, library


def words(line):
    return [{"w": w, "s": i * 0.34, "e": i * 0.34 + 0.27} for i, w in enumerate(line.split())]


class TestRotation(unittest.TestCase):
    def test_two_products_and_cycles(self):
        profiles = library()
        self.assertEqual(len(profiles), 10)
        history = []
        w = words("Hãy soi lớp vải rồi chà nhẹ trên bề mặt giày. Xem kết quả sau khi chà.")
        for i in range(44):
            plan, who, row = direction(w, 6.2, history, str(i % 2))
            self.assertEqual(row["cycle"], 1 + i // 20)
            self.assertNotIn(signature(plan), [x["layout"] for x in history[-10:]])
            self.assertEqual(bool(row["similar"]), bool(i))
            history.append(dict(row, name=str(i)))
            shots = compile_plan(plan, w, 6.2, True)
            self.assertEqual(who, plan["character"]["profile"])
            self.assertTrue(any(s["stage"] == "actor" for s in shots))
        for product in ("0", "1"):
            roles = [h["actor"] for h in history if h["product"] == product]
            self.assertEqual(set(roles[:10]), set(profiles))
            self.assertEqual(roles[:10], roles[10:20])

    def test_no_false_alert_and_no_old_scene_override(self):
        w = words("tủ lạnh và ly nước lạnh đem theo khi đi làm hôm nay")
        p, _, _ = direction(w, 4.4, [])
        self.assertNotIn("problem", [s["view"] for s in p["scenes"]])
        self.assertGreater(len({s["stage"] for s in p["scenes"]}), 1)
        p["character"]["id"] = "bad"
        with self.assertRaises(ValueError):
            compile_plan(p, w, 4.4)
        p = draft(w)
        p.update(version=4, character={"coat": "marine", "style": "tuft"})
        compile_plan(p, w, 4.4)
        self.assertNotIn("profile", p["character"])

    def test_indexed_cutout(self):
        from PIL import Image

        with tempfile.TemporaryDirectory() as tmp:
            f = Path(tmp) / "indexed.png"
            image = Image.new("P", (6, 6), 1)
            image.putpalette([0, 0, 0, 80, 200, 240])
            image.putpixel((1, 2), 0)
            image.save(f, transparency=0)
            batch.normalize_cutout(f)
            with Image.open(f) as result:
                self.assertEqual(result.mode, "RGBA")
                self.assertEqual(result.getpixel((1, 2))[3], 0)
                self.assertEqual(result.getpixel((3, 2)), (80, 200, 240, 255))

    def test_similarity_is_by_words(self):
        text = "bình này có thể dùng đựng cả cà phê nóng hoặc trà đá"
        past = [{"actor": "mai", "name": "cup", "text": text}]
        _, _, entry = direction(words(text + " cùng nước chanh đường"), 7, past)
        self.assertEqual(entry["similar"], ["cup"])

    def test_source_order_and_ambiguous_images(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            for name in ("10.wav", "2.FLAC", "3.M4A", "07.MP3", "ảnh.webp", "notes.txt"):
                (folder / name).touch()
            image, voices = batch.scan(folder)
            self.assertEqual(image.name, "ảnh.webp")
            self.assertEqual([v.name for v in voices], ["2.FLAC", "3.M4A", "07.MP3", "10.wav"])
            (folder / "more.jpg").touch()
            with self.assertRaises(ValueError):
                batch.scan(folder)

    def test_reused_voice_in_another_batch(self):
        first = batch.job_identity("batch-a", "same-photo", "same-pcm", 1)
        self.assertEqual(first, batch.job_identity("batch-a", "same-photo", "same-pcm", 1))
        self.assertNotEqual(first, batch.job_identity("batch-b", "same-photo", "same-pcm", 1))
        self.assertNotEqual(first, batch.job_identity("batch-a", "same-photo", "same-pcm", 2))

    def test_skip_requires_matching_files(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(batch.ws, "OUTPUT", Path(tmp)):
            path = Path(tmp) / "science/cup-01/v001/video.mp4"
            path.parent.mkdir(parents=True)
            path.write_bytes(b"movie")
            old = {"name": "cup-01", "version": "v001", "files": {"video.mp4": batch.digest(path)}}
            self.assertTrue(batch.intact(old))
            path.write_bytes(b"changed")
            self.assertFalse(batch.intact(old))
            path.unlink()
            self.assertFalse(batch.intact(old))


class TestFrames(unittest.TestCase):
    def test_uneven_window_keeps_order_and_trace(self):
        for n in (1, 2, 3, 4):
            with ordered_frames(nullcontext, lambda page, i: (i, i**2), None, 277, 518, n) as stream:
                self.assertEqual(list(stream), [(i, (i, i * i)) for i in range(277, 518)])
        self.assertEqual(worker_count(0, 360, 600), 1)
        self.assertEqual(worker_count(4, 1080, 2), 2)

    def test_worker_failure_aborts_other_lanes(self):
        def draw(page, i):
            if i == 5:
                raise ValueError("bad scene")
            return i

        with (
            ordered_frames(nullcontext, draw, None, 0, 3000, 3) as stream,
            self.assertRaisesRegex(RuntimeError, "bad scene"),
        ):
            list(stream)

    def test_early_exit(self):
        with ordered_frames(nullcontext, lambda page, i: i, None, 0, 10000, 3) as stream:
            self.assertEqual(next(stream), (0, 0))
