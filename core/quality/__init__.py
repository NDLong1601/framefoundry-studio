"""Independent technical checks for published MP4s."""

import json
import subprocess
from fractions import Fraction

from core.workspace import config


def probe(movie):
    data = json.loads(
        subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_streams", "-of", "json", movie], timeout=30
        )
    )
    streams = {s["codec_type"]: s for s in data["streams"]}
    if not {"audio", "video"} <= streams.keys():
        raise ValueError("Thiếu luồng hình hoặc âm thanh")
    v, a = streams["video"], streams["audio"]
    result = {
        "width": v["width"],
        "height": v["height"],
        "fps": float(Fraction(v["avg_frame_rate"])),
        "seconds": float(v["duration"]),
        "gap": abs(float(v["duration"]) - float(a["duration"])),
        "codec": v["codec_name"],
        "audio": a["codec_name"],
    }
    q = config("quality")
    result["passed"] = (
        result["width"] == q["width"]
        and result["height"] == q["height"]
        and abs(result["fps"] - config("render")["fps"]) < 0.1
        and result["gap"] <= q["max_av_gap"]
        and result["seconds"] > 0
    )
    return result
