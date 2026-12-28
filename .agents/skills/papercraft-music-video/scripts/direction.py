"""Scene timing, motivated light and small dialogue cutouts."""

from math import hypot

from acting import track
from PIL import Image, ImageDraw, ImageFilter, ImageFont


def action_time(t, hold):
    if not hold:
        return t
    start, end = hold
    return t - max(0, min(t, end) - start)


def light(frame, origin, beam, t):
    """Draw a soft pool and cone on the set from an animated source."""
    power = track(t, beam["power"])
    if power <= 0:
        return
    w, h = frame.width // 3, frame.height // 3
    x, y = origin[0] * w, origin[1] * h
    path = beam["path"]
    a, b = (
        track(t, [(p[0], p[i]) for p in path]) * unit for i, unit in [(1, w), (2, h)]
    )
    radius = w * beam.get("radius", 0.14)
    length = max(1, hypot(a - x, b - y))
    dx, dy = (b - y) * radius / length, (x - a) * radius / length
    glow = Image.new("L", (w, h))
    pen = ImageDraw.Draw(glow)
    pen.polygon([(x, y), (a + dx, b + dy), (a - dx, b - dy)], fill=round(85 * power))
    pen.ellipse(
        (a - radius, b - radius, a + radius, b + radius), fill=round(106 * power)
    )
    pen.ellipse(
        (a - radius * 0.6, b - radius * 0.6, a + radius * 0.6, b + radius * 0.6),
        fill=round(147 * power),
    )
    mask = glow.filter(ImageFilter.GaussianBlur(radius * 0.17)).resize(
        frame.size, Image.Resampling.BILINEAR
    )
    frame.paste((255, 222, 138, 255), mask=mask)


def aside(font_path, text, size=44):
    font = ImageFont.truetype(str(font_path), size)
    w, h = round(font.getlength(text)) + size * 2, round(size * 1.85)
    im = Image.new("RGBA", (w, h + size // 2))
    d = ImageDraw.Draw(im)
    for y, color in [(5, "#6e393aaa"), (0, "#fff4d9")]:
        d.rounded_rectangle((0, y, w - 1, h + y - 1), h // 2, fill=color)
        d.polygon(
            [
                (w * 0.3, h - 8 + y),
                (w * 0.21, h + size * 0.36 + y),
                (w * 0.224, h - 10 + y),
            ],
            fill=color,
        )
    d.text((w / 2, h * 0.52), text, anchor="mm", font=font, fill="#472737")
    return im


def place_group(layers, origin, destination, scale):
    """Reframe a rig. Child pins inherit translation from their parent."""
    for layer in layers:
        layer["width"] *= scale
        if "attach" in layer:
            continue
        for key in [layer, *layer.get("keys", [])]:
            for i, channel in enumerate(("x", "y")):
                if channel in key:
                    key[channel] = destination[i] + (key[channel] - origin[i]) * scale
    return layers
