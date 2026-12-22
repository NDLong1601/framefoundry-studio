import sys
import unittest
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
from choreography import script
from sequence import library
from sound import soundscape


class TestSilentPour(unittest.TestCase):
    def test_new_plans_keep_the_action_without_pouring_audio(self):
        text = "Mình pha cà phê vào cốc giữ nhiệt muốn uống nóng thì pha nóng rồi đậy nắp"
        words = [dict(w=w, s=i * 0.22, e=(i + 1) * 0.22) for i, w in enumerate(text.split())]
        plan = script(words, words[-1]["e"], library()["mai"], 0)
        self.assertEqual([s["event"] for s in plan["scenes"]], ["pour", "hot"])
        self.assertFalse(any(c[1] in ("pour", "water") for c in plan["cues"]))

    def test_old_cues_are_silent_and_lid_click_is_preserved(self):
        plan = dict(
            shots=[dict(event="pour", start=0, end=1), dict(event="hot", start=1, end=2)],
            music=dict(track="energetic"),
            lid=0.28,
            cues=[[3, "snap"]],
        )
        words = [dict(s=s) for s in (0.0, 0.16, 1.0, 1.75)]
        baseline = soundscape(plan, words, 2)
        self.assertTrue(baseline.any())
        plan["cues"] = [[0, "pour"], [1, "water"], [2, "pour"], [2, "water", 0.4], [3, "snap"]]
        np.testing.assert_array_equal(soundscape(plan, words, 2), baseline)

    def test_unrelated_water_cues_remain_audible(self):
        plan = dict(
            shots=[dict(event="use", start=0, end=1)], music=dict(track="energetic"), cues=[[0, "water"]]
        )
        self.assertTrue(soundscape(plan, [dict(s=0.0)], 1).any())
