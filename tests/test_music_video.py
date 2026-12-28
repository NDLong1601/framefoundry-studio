import math
import shutil
import struct
import subprocess
import sys
import tempfile
import unittest
import wave
from itertools import pairwise
from pathlib import Path
from unittest.mock import patch

from PIL import Image, ImageDraw

from core import workspace as ws
from core.quality import probe

sys.path.insert(0, str(ws.SKILLS / "papercraft-music-video/scripts"))
import music_video as mv


def audio_fixture(path):
    rate = 16000
    with wave.open(str(path), "wb") as out:
        out.setparams((1, 2, rate, 0, "NONE", "not compressed"))
        values = [
            int(12000 * math.sin(math.tau * (330 if i < rate / 2 else 660) * i / rate))
            for i in range(rate * 2)
        ]
        out.writeframes(struct.pack(f"<{len(values)}h", *values))


class MusicVideoTests(unittest.TestCase):
    def setUp(self):
        (ws.ROOT / "tmp").mkdir(exist_ok=True)
        temp = tempfile.TemporaryDirectory(dir=ws.ROOT / "tmp")
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        for target in (
            patch.object(ws, "PROJECTS", self.root / "projects"),
            patch.object(ws, "OUTPUT", self.root / "output"),
            patch.object(mv, "FILMS", self.root / "papercraft/films"),
            patch("panel.server.gallery"),
        ):
            target.start()
            self.addCleanup(target.stop)
        self.lyrics = self.root / "lời ca.txt"
        self.lyrics.write_text("Đèn lên bên hiên", "utf-8")
        self.audio = self.root / "đoạn nhạc.wav"
        audio_fixture(self.audio)

    def stage(self, job):
        assets = job / "assets"
        Image.new("RGB", (270, 480), "#25405e").save(assets / "night.png")
        Image.new("RGB", (270, 480), "#c57e48").save(assets / "dawn.png")
        lamp = Image.new("RGBA", (120, 100))
        ImageDraw.Draw(lamp).ellipse((10, 5, 110, 95), fill="#ffd871")
        lamp.save(assets / "lamp.png")
        self.plan = mv.FILMS / job.name / "music-video.json"
        self.story = {
            "schema": 1,
            "cover_at": 1.0,
            "scenes": [
                {
                    "start": 0,
                    "end": 0.6,
                    "background": "night.png",
                    "layers": [
                        {
                            "image": "lamp.png",
                            "x": 0.32,
                            "y": 0.60,
                            "width": 0.25,
                            "pivot": [0.3, 0.4],
                            "keys": [{"t": 0.5, "x": 0.66, "angle": 16}],
                        },
                    ],
                },
                {
                    "start": 0.6,
                    "end": 1.2,
                    "background": "dawn.png",
                    "transition": "paper",
                    "transition_seconds": 0.2,
                    "particles": "dust",
                },
            ],
            "captions": [
                {
                    "start": 0.1,
                    "end": 0.54,
                    "text": "Đèn lên bên hiên",
                    "words": [0.1, 0.2, 0.3, 0.4],
                }
            ],
        }
        ws.write(self.plan, self.story)

    def test_two_bone_reach_and_expression(self):
        from acting import add, expression_at, reach, reaction, rotate
        from features import paint

        for bend in (-1, 1):
            for target, end in [((3, 4), (3, 4)), ((0, 0), (0, 0)), ((0, 12), (0, 10))]:
                a, b, joint, tip = reach((0, 0), (target), (3, 4), (0, 5), bend)
                self.assertLess(math.dist(rotate((3, 4), a), joint), 1e-6)
                self.assertLess(math.dist(add(joint, rotate((0, 5), b)), end), 1e-6)
                self.assertLess(math.dist(tip, end), 1e-6)
        self.assertEqual(reaction(1, 6), 1.2)
        beats = [(0, "worry"), (0.5, "laugh")]
        self.assertLess(expression_at(0, beats)[3], 0)
        self.assertGreater(expression_at(1, beats)[3], 0)
        rig = {
            "beats": beats,
            "look": [[0, 0.6]],
            "blinks": [0.16],
            "skin": "tan",
            "mouth": [55, 83],
            "eyes": [[30, 40, 13, 14, "tan"], [80, 40, 13, 14, "tan"]],
            "cheeks": [[30, 65], [80, 65]],
            "brows": [[30, 16, 14, 6, "tan"], [80, 16, 14, 6, "tan"]],
        }
        self.assertNotEqual(
            paint((110, 100), rig, 0).tobytes(), paint((110, 100), rig, 0.16).tobytes()
        )

    def test_planted_foot_gaze_and_reaction(self):
        from acting import plant
        from performance import audit

        job = mv.create("Steps", lyrics=self.lyrics, duration=1.2)
        self.stage(job)
        shot = self.story["scenes"][0]
        foot = shot["layers"][0]
        foot.update(id="boot")
        plant(shot, ["boot", 0.3, 0.4], 0, 0.5)

        def check():
            ws.write(self.plan, self.story)
            return mv.load_film(job, ws.read(job / "project.json"), draft=True)

        self.assertEqual(audit(check())["examples"][0][1], "slide")
        foot["keys"] = [{"t": 0.5, "angle": 20}]
        shot["layers"].append(
            {"id": "peer", "image": "lamp.png", "x": 0.9, "width": 0.1}
        )
        shot["ribbons"] = [
            {
                "start": ["boot", 0.5, 0.5],
                "end": {"keys": [[0, ["boot", 0.8, 0.8]], [0.3, ["peer", 0.4, 0.4]]]},
                "sag": [[0, 0], [0.5, 0.1]],
                "knit": True,
            }
        ]
        check().picture(0.21)
        self.assertTrue(mv.preview(job.name, cuts=True).exists())
        foot["face"] = {"look": [[0, 1]]}
        shot["checks"] += [
            {"point": ["boot", 0.3, 0.4], "look_at": "peer"},
            {"point": ["boot", 0.3, 0.4], "response": 0, "from": 0.4, "degrees": 10},
        ]
        self.assertEqual(audit(check())["failures"], 0)
        foot["face"]["look"] = [[0, -1]]
        self.assertEqual(audit(check())["examples"][0][1], "gaze")
        foot["face"]["look"] = [[0, 1]]
        foot["keys"] = []
        self.assertEqual(audit(check())["examples"][0][1], "response")

    def test_wind_carries_a_constant_length_tail_behind_collar(self):
        from performance import tail_curve

        wind = [[0, 1], [0.22, 0]]
        for t in (0, 0.12, 0.24, 0.5):
            pts = tail_curve(t, wind, 160)
            self.assertEqual(pts[0], (0, 0))
            self.assertAlmostEqual(sum(math.dist(a, b) for a, b in pairwise(pts)), 160)
        self.assertLess(tail_curve(0, wind, 160)[-1][0], -120)
        self.assertGreater(tail_curve(0.5, wind, 160)[-1][1], 120)
        job = mv.create("Wind", lyrics=self.lyrics, duration=1.2)
        self.stage(job)
        scene = self.story["scenes"][0]
        scene["layers"][0].update(id="collar", x=0.6, keys=[])
        tail = {
            "start": ["collar", 0.5, 0.5],
            "width": 0.06,
            "length": 0.35,
            "wind": wind,
            "before": "collar",
        }
        scene["ribbons"] = [tail]

        def render():
            ws.write(self.plan, self.story)
            film = mv.load_film(job, ws.read(job / "project.json"), draft=True)
            return film.picture(0, False)

        behind = render()
        del tail["before"]
        self.assertNotEqual(behind.tobytes(), render().tobytes())
        tail["before"] = "unknown"
        with self.assertRaisesRegex(ValueError, "Unknown ribbon layer"):
            render()

    def test_frozen_action_keeps_realtime_layers_and_lyrics_moving(self):
        from direction import action_time, aside, place_group

        job = mv.create("Frost", lyrics=self.lyrics, duration=1.2)
        self.stage(job)
        scene = self.story["scenes"][0]
        scene.update(freeze=[0.12, 0.49], particles="snow")
        scene["layers"][0]["id"] = "lamp"
        scene["beams"] = [
            {
                "source": ["lamp", 0.5, 0.5],
                "path": [[0, 0.4, 0.6], [0.4, 0.2, 0.4]],
                "power": [[0, 0.8]],
            }
        ]
        self.story["captions"][0].update(style="ink", outline=0.002, font_scale=0.09)

        def load():
            ws.write(self.plan, self.story)
            return mv.load_film(job, ws.read(job / "project.json"), draft=True)

        self.assertAlmostEqual(action_time(0.56, scene["freeze"]), 0.19)
        movie = load()
        a, b = 0.16, 0.38
        self.assertEqual(
            movie.picture(a, False).tobytes(), movie.picture(b, False).tobytes()
        )
        self.assertNotEqual(movie.picture(a).tobytes(), movie.picture(b).tobytes())
        note = aside(mv.FONT, "Gió lên")
        note.save(job / "assets/note.png")
        layers = [
            {
                "image": "note.png",
                "id": "note",
                "width": 0.3,
                "realtime": True,
                "x": 0.1,
                "y": 0.1,
                "keys": [{"t": 0.5, "x": 0.5}],
            }
        ]
        place_group(layers, [0.1, 0.1], [0.3, 0.3], 0.5)
        self.assertAlmostEqual(layers[0]["keys"][0]["x"], 0.5)
        scene["layers"].extend(layers)
        film = load()
        self.assertNotEqual(
            film.picture(a, False).tobytes(), film.picture(b, False).tobytes()
        )
        scene["freeze"] = [0.41, 0.1]
        with self.assertRaisesRegex(ValueError, "Freeze"):
            load()

    def test_scarf_cut_uses_garment_scale_and_free_end(self):
        from performance import audit

        job = mv.create("Wind shift", lyrics=self.lyrics, duration=1.2)
        self.stage(job)
        first, second = self.story["scenes"]
        for i, scene in enumerate([first, second]):
            scale = 1 + 0.2 * i
            scene["layers"] = [
                {"image": "lamp.png", "width": 0.25 * scale, "id": "collar"}
            ]
            scene["ribbons"] = [
                {
                    "id": "tail",
                    "start": ["collar", 0.1, 0.5],
                    "width": 0.04 * scale,
                    "length": 0.24 * scale,
                    "wind": [[0, 1], [0.8, -1]],
                    "phase": i * 17 / 30,
                }
            ]
        second["handoffs"] = [{"id": "tail", "garment": "collar", "px": 3}]
        tail = second["ribbons"][0]
        tail.update(
            end=["collar", 1.7, 0.5],
            catch=[[0, 0], [0.4, 1]],
            sag=[[0, 0.1]],
            tuck=0.32,
        )

        def run():
            ws.write(self.plan, self.story)
            film = mv.load_film(job, ws.read(job / "project.json"), draft=True)
            film.picture(1.04)
            return audit(film)

        self.assertEqual(run()["failures"], 0)
        tail["start"][1] = 0.84
        self.assertEqual(run()["examples"][0][:3], [18, "handoff", "tail"])
        second["ribbons"] = []
        with self.assertRaisesRegex(ValueError, "Missing"):
            run()

    def test_contact_and_obstruction_checks(self):
        from performance import audit
        from puppet import grasp, protect

        job = mv.create("Gặp nhau", lyrics=self.lyrics, duration=1.2)
        self.stage(job)
        scene = self.story["scenes"][0]
        scene["checks"] = []
        hand = scene["layers"][0]
        hand["id"] = "hand"
        hand["keys"][0].update(angle=73, scale=1.4)
        prop = {"id": "ring", "image": "lamp.png", "width": 0.1}
        scene["layers"].append(grasp(scene, "hand", [0.65, 0.28], prop, [0.5, 0.5]))

        def run():
            ws.write(self.plan, self.story)
            return audit(mv.load_film(job, ws.read(job / "project.json"), draft=True))

        self.assertEqual(run()["failures"], 0)
        protect(scene, "hand", [(0.65, 0.28)], ["ring"])
        self.assertEqual(run()["failures"], 18)
        prop["pivot"] = [0.01, 0.01]
        self.assertEqual(run()["examples"][0][1], "joint")
        hand["attach"] = ["ring", 0.5, 0.5]
        with self.assertRaisesRegex(ValueError, "Vòng lặp"):
            run()

    def test_ink_camera_and_wipes(self):
        from puppet import beat

        job = mv.create("Nắng", lyrics=self.lyrics, duration=1.2)
        self.stage(job)
        first, second = self.story["scenes"]
        caption = self.story["captions"][0]
        caption.update(style="ink", accent=["Đèn"])
        first["camera"] = {"start": 1.1, "end": 1}
        self.assertAlmostEqual(beat(first, caption, 1, -0.03), 0.17)
        for transition in ["iris", "scarf"]:
            second["transition"] = transition
            ws.write(self.plan, self.story)
            film = mv.load_film(job, ws.read(job / "project.json"), draft=True)
            self.assertNotEqual(
                film.picture(0.16).tobytes(), film.picture(0.16, False).tobytes()
            )
            self.assertNotEqual(
                film.picture(0.71).tobytes(), film.picture(0.81).tobytes()
            )

    def test_shots_motion_and_timed_text(self):
        job = mv.create("Đèn lên", lyrics=self.lyrics, duration=1.2)
        self.stage(job)
        film = mv.load_film(job, ws.read(job / "project.json"), draft=True)
        self.assertEqual(film.picture(0).getpixel((170, 590))[:3], (255, 216, 113))
        self.assertNotEqual(film.picture(0.5).getpixel((170, 590))[:3], (255, 216, 113))
        self.assertEqual(film.picture(0.6).getpixel((5, 5))[:3], (37, 64, 94))
        self.assertEqual(film.picture(0.81).getpixel((5, 5))[:3], (197, 126, 72))
        caption_crop = (0, 80, 540, 220)
        unlettered = film.picture(0.09).crop(caption_crop)
        first_word = film.picture(0.15).crop(caption_crop)
        full_line = film.picture(0.45).crop(caption_crop)
        self.assertNotEqual(unlettered.tobytes(), first_word.tobytes())
        self.assertNotEqual(first_word.tobytes(), full_line.tobytes())
        self.assertTrue(mv.preview(job.name, at=[0.7]).is_file())
        self.story["scenes"][1]["start"] = 0.7
        ws.write(self.plan, self.story)
        with self.assertRaisesRegex(ValueError, "nối tiếp"):
            mv.preview(job.name)

    @unittest.skipUnless(
        shutil.which("ffmpeg") and shutil.which("ffprobe"), "Cần FFmpeg và FFprobe"
    )
    def test_audio_slice_and_delivery_versions(self):
        job = mv.create("Đèn lên", lyrics=self.lyrics, duration=1.2, cover="Tết")
        self.stage(job)
        with self.assertRaisesRegex(ValueError, "attach-audio"):
            mv.render(job.name)
        self.assertFalse(ws.OUTPUT.exists())
        self.assertEqual(mv.attach(job.name, self.audio, start=0.5, duration=1.2), 1.2)
        audio_job = mv.create("Đèn lên", audio=self.audio, start=0.5)
        self.assertEqual((job.name, audio_job.name), ("den-len-01", "den-len-02"))
        self.assertEqual(ws.read(audio_job / "project.json")["duration"], 1.5)
        self.assertEqual(ws.read(job / "project.json")["cover"]["theme"], "tet")

        first = mv.render(job.name)
        movie = first / "video.mp4"
        self.assertTrue(probe(movie)["passed"])
        self.assertEqual(ws.read(first / "metadata.json")["variant"], mv.VARIANT)
        self.assertEqual(
            ws.read(job / "da-giao.json")["video"],
            first.relative_to(ws.ROOT).as_posix(),
        )
        with Image.open(first / "cover.jpg") as cover:
            self.assertEqual(cover.size, (1080, 1920))
            cover.verify()
        decoded = subprocess.check_output(
            [
                "ffmpeg",
                "-v",
                "error",
                "-i",
                movie,
                "-t",
                "0.25",
                "-vn",
                "-ac",
                "1",
                "-ar",
                "16000",
                "-f",
                "s16le",
                "pipe:1",
            ]
        )
        samples = [sample for (sample,) in struct.iter_unpack("<h", decoded)]
        crossings = sum(a < 0 <= b for a, b in pairwise(samples))
        self.assertTrue(150 < crossings < 180, crossings)

        before = movie.read_bytes()
        second = mv.render(job.name, silent=True)
        self.assertEqual((first.name, second.name), ("v001", "v002"))
        self.assertEqual(movie.read_bytes(), before)
        self.assertTrue((second / "video.mp4").is_file())
        self.assertEqual(list(job.rglob("*.mp4")), [])


if __name__ == "__main__":
    unittest.main()
