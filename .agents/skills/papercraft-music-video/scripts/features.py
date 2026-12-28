"""Animated vector features in the head sprite's local pixel coordinates."""

from acting import expression_at, track
from PIL import Image, ImageDraw


def paint(size, rig, t):
    opening, lift, slope, smile, gap, flush, down = expression_at(t, rig["beats"])
    gaze = track(t, rig["look"])
    for at in rig.get("blinks", []):
        opening *= min(1, max(0, (abs(t - at) - 0.018) / 0.059))
    overlay = Image.new("RGBA", size)
    pen = ImageDraw.Draw(overlay)
    ink = "#371e1d"

    def oval(x, y, w, h, c):
        pen.ellipse((x - w, y - h, x + w, y + h), fill=c)

    def arc(x, y, w, h, tilt, c, weight):
        pen.line(
            [
                (x + w * u, y + h * (1 - u * u) + tilt * u)
                for u in (i / 16 for i in range(-16, 17))
            ],
            fill=c,
            width=weight,
            joint="curve",
        )

    for side, (x, y, w, h, skin) in zip((-1, 1), rig["eyes"], strict=True):
        oval(x, y, w + 2, h + 2, skin)
        if opening > 0.14:
            height = h * 0.81 * opening
            oval(x, y, w * 0.89, height, "#ffebd4")
            px = x + gaze * w * 0.35
            py = y + down * height * 0.17
            oval(px, py, w * 0.43, height * 0.92, ink)
            oval(px + 2, py - height * 0.47, 2.4, 2.5, "#fff9dc")
            arc(x, y, w * 0.93, -height, side * 2, ink, 5)
        else:
            arc(x, y + 3, w * 0.76, 6 if smile < 0.65 else -8, side * 2, ink, 4)
    for side, (x, y, w, h, skin) in zip((-1, 1), rig["brows"], strict=True):
        arc(x, y - 2 * lift, w * 0.76, -2, side * (3 + 4 * slope), ink, 4)
    x, y = rig["mouth"]
    oval(x, y, 16, 8, rig["skin"])
    w = 9 + 6 * abs(smile)
    if gap > 0.12:
        if smile > 0.4:
            pen.chord(
                (x - w, y - 12 * gap, x + w, y + 10 * gap), 0, 180, fill="#722d28"
            )
            oval(x, y + gap * 6, w * 0.48, gap * 2, "#ef8980")
        else:
            oval(x, y, w * 0.72, 2 + gap * 8, "#722d28")
            oval(x, y + gap * 5, w * 0.44, 2 + gap, "#ef8980")
    else:
        arc(x, y - 2 * smile, w, smile * 7, 0, "#873e2a", 3)
    for x, y in rig["cheeks"]:
        oval(x, y, 13, 6, (244, 86, 77, round(125 * flush)))
        for dx in (-6, 0, 6):
            pen.line(
                (x + dx - 2, y + 3, x + dx + 2, y - 3),
                fill=(198, 61, 48, round(185 * flush)),
                width=2,
            )
    return overlay
