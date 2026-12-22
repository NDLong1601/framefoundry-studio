import sys
import unittest
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from choreography import review
from lineup import direction
from sequence import compile_plan
from sound import empty_bottom


def words(text, interval=0.28):
    return [dict(w=w, s=i * interval, e=(i + 0.85) * interval) for i, w in enumerate(text.split())]


def directed(text):
    w = words(text)
    seconds = w[-1]["e"] + 0.42
    plan, _, _ = direction(w, seconds, [])
    return compile_plan(plan, w, seconds, True)


class TestChoreography(unittest.TestCase):
    def test_voice_anchors(self):
        shots = directed(
            "Pha cà phê vào bình giữ nhiệt rồi cho vào tủ lạnh nghĩ bụng sẽ có cà phê đá sáng ra mở nắp mà chẳng lạnh"
        )
        self.assertEqual([s["event"] for s in shots], ["pour", "store", "dream", "open"])
        self.assertTrue(shots[1]["speech"].startswith("rồi cho"))
        self.assertEqual(shots[2]["basis"], "hypothesis")
        self.assertTrue(shots[2]["iced"])

    def test_contact_clock_and_handedness(self):
        w = words("Mang đi làm trên đường ra phố nhỏ gọn vừa tay với cốc này")
        p, profile, _ = direction(w, len(w) * 0.28, [])
        shots = compile_plan(p, w, len(w) * 0.28 + 0.42, True)
        walk = shots[0]
        self.assertEqual(walk["pose"], "walk")
        steps = [c[2] for c in p["cues"] if c[1] == "step"]
        self.assertGreater(len(steps), 2)
        for i, offset in enumerate(steps):
            self.assertAlmostEqual(offset * walk["cadence"], 0.5 * i, places=3)
            self.assertLess(offset, walk["end"])
        self.assertEqual(shots[-1]["camera"], "pov")
        self.assertNotEqual(shots[-1]["side"], walk["side"])

    def test_actions_and_place(self):
        shots = directed(
            "Mang đi làm qua con phố rồi về nhà ngồi nghỉ trong phòng khách rồi cúi xuống buộc dây giày"
        )
        self.assertEqual(shots[0]["pose"], "walk")
        self.assertIn(shots[0]["place"], ("street", "park"))
        self.assertTrue(any(s["pose"] == "sit" for s in shots))
        self.assertTrue(any(s["pose"] == "bend" for s in shots))
        self.assertEqual(review(shots)["tableSeconds"], 0)
        self.assertIn("check-action", review(shots)["warnings"])

    def test_no_inferred_coffee_or_instruction(self):
        shots = directed("Không nên xịt lên bề mặt này khi còn ướt")
        self.assertEqual(shots[0]["pose"], "stop")
        self.assertNotIn("use", [s["event"] for s in shots])
        shots = directed("Giày lấm bẩn sau khi đi làm rồi chà nhẹ để loại vết cà phê")
        self.assertFalse(any(s["camera"] in ("cutaway", "overhead", "inside") for s in shots))

    def test_drink_excerpt_without_name(self):
        w = words(
            "ngăn nóng lạnh bên ngoài lọt vào nên cái tủ lạnh có cố mấy cũng khó làm gì được muốn uống lạnh thì bỏ đá thẳng vào cốc",
            0.2,
        )
        plan, _, _ = direction(w, 6.1, [])
        self.assertEqual(plan["drink"], "water")
        shots = compile_plan(plan, w, 6.55, True)
        self.assertEqual([s["camera"] for s in shots], ["cutaway", "inside", "overhead"])

    def test_seller_and_plan_checks(self):
        shots = directed("Theo hãng giữ nóng tới ba tiếng giữ lạnh tới năm tiếng")
        self.assertTrue(all(s["basis"] == "seller" for s in shots))
        w = words("Đây là một chai sản phẩm nhỏ gọn")
        plan, _, _ = direction(w, 2.5, [])
        for camera in ("invalid", "split", "cutaway"):
            plan["scenes"][0]["camera"] = camera
            with self.assertRaises(ValueError):
                compile_plan(plan, w, 2.5)

    def test_rotation_with_same_recording(self):
        w = words(
            "Mình pha cà phê vào bình giữ nhiệt rồi cho vào tủ lạnh nghĩ bụng sáng mai có ly cà phê đá uống liền sáng ra mở nắp nó vẫn lừng khừng lạnh hổng ra lạnh",
            0.21,
        )
        history = []
        for i in range(10):
            plan, who, entry = direction(w, 7.64, history, "cup")
            compile_plan(plan, w, 8.06, True)
            self.assertFalse(entry["similarShots"])
            history.append(dict(entry, name=str(i)))
        self.assertEqual(len({tuple(h["rhythm"]) for h in history}), 10)
        self.assertEqual(len({h["actor"] for h in history}), 10)

    def test_flat_band_and_table_warnings(self):
        # 4Hz. Only sustained darkness with low contrast is actionable.
        samples = np.zeros((15, 32, 90), np.uint8)
        samples[3:5] = 163
        samples[10:11, :, ::2] = 255
        self.assertEqual(empty_bottom(samples), [[1.25, 2.5], [2.75, 3.75]])
        self.assertIn("table", review([dict(start=0, end=8, table=True)])["warnings"])
        self.assertIn("framing", review([dict(start=0, end=33, camera="wide")])["warnings"])
