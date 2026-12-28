"""Articulated cutouts, screen-space contact, camera and lyric animation."""

from math import cos, hypot, pi, radians, sin

from PIL import Image, ImageDraw, ImageFilter


def point(pose, layer, uv):
    x, y, scale, angle, _ = pose
    dx = (uv[0] - layer.pivot[0]) * layer.width * scale
    dy = (
        (uv[1] - layer.pivot[1])
        * layer.width
        * scale
        * layer.source.height
        / layer.source.width
    )
    a = radians(angle)
    return x + dx * cos(a) + dy * sin(a), y + (dy * cos(a) - dx * sin(a)) * 9 / 16


def bind(layers, specs):
    names = {}
    for layer, spec in zip(layers, specs, strict=True):
        layer.label = spec.get("id")
        layer.parent = None
        if layer.label:
            if layer.label in names:
                raise ValueError(f"Trùng id {layer.label}")
            names[layer.label] = layer
    for layer, spec in zip(layers, specs, strict=True):
        if "attach" in spec:
            parent, u, v = spec["attach"]
            layer.parent = names[parent]
            layer.pin = (u, v)
            layer.follow = spec.get("follow", True)
            seen = {layer}
            node = layer.parent
            while node:
                if node in seen:
                    raise ValueError("Vòng lặp khớp")
                seen.add(node)
                node = node.parent
    return names


def ribbon(frame, named, spec, t):
    """Drape a knitted strip between two moving pins in screen space."""

    def endpoint(pin):
        name, u, v = pin
        node = named[name]
        x, y = point(node.pose(t), node, (u, v))
        return x * frame.width, y * frame.height

    x, y = endpoint(spec["start"])
    end_x, end_y = endpoint(spec["end"])
    sag = spec.get("sag", 0.08) * frame.height
    pen = ImageDraw.Draw(frame)
    width = max(5, round(frame.width * spec.get("width", 0.05)))
    curve = []
    for i in range(81):
        u = i / 80
        bend = sin(u * pi) * (sag + 0.17 * sag * sin(7 * t + 5 * u))
        curve.append((round(x + (end_x - x) * u), round(y + (end_y - y) * u + bend)))
    for delta, color, weight in [
        (2, "#7d2239", 1.10),
        (0, "#ca4050", 1),
        (-0.32 * width, "#ed776e", 0.10),
        (0.32 * width, "#9b3046", 0.09),
    ]:
        pen.line(
            [(px, py + round(delta)) for px, py in curve],
            fill=color,
            width=max(1, round(width * weight)),
            joint="curve",
        )


def frame_camera(image, zoom, center):
    if zoom == 1:
        return image
    w, h = image.size
    cw, ch = round(w / zoom), round(h / zoom)
    x, y = center
    left = max(0, min(w - cw, round(x * w - cw / 2)))
    top = max(0, min(h - ch, round(y * h - ch / 2)))
    return image.crop((left, top, left + cw, top + ch)).resize(
        (w, h), Image.Resampling.BICUBIC
    )


def wipe(before, after, u, kind):
    w, h = before.size
    mask = Image.new("L", before.size)
    draw = ImageDraw.Draw(mask)
    if kind == "iris":
        radius = round(h * 0.62 * u)
        draw.ellipse(
            (w // 2 - radius, h // 2 - radius, w // 2 + radius, h // 2 + radius),
            fill=255,
        )
        return Image.composite(after, before, mask)
    edge = [
        (round(w * (1.32 * u - 0.16 + 0.07 * sin(6 * y / h + 4 * u))), y)
        for y in range(0, h + 10, 10)
    ]
    draw.polygon([(0, 0), *edge, (0, h)], fill=255)
    result = Image.composite(after, before, mask)
    pen = ImageDraw.Draw(result)
    pen.line(edge, fill="#993340", width=w // 7)
    for dx in (-0.05, -0.043, 0.043, 0.05):
        pen.line(
            [(x + round(w * dx), y) for x, y in edge],
            fill="#f7b58d",
            width=max(1, w // 210),
        )
    return result


class Lyrics:
    def __init__(self, cue, size, font, lines):
        self.end = cue["end"]
        self.sprites = []
        w, h = size
        top = round(h * cue.get("y", 0.10))
        stroke = max(2, round(w * 0.0037))
        i = 0
        for line in lines:
            x = (w - font.getlength(line)) / 2
            words = line.split()
            for j, word in enumerate(words):
                accent = word in cue.get("accent", [])
                left, up, right, bottom = font.getbbox(
                    word, anchor="ls", stroke_width=stroke
                )
                pad = stroke * 3
                sprite = Image.new(
                    "RGBA", (right - left + pad * 2, bottom - up + pad * 2)
                )
                baseline = (pad - left, pad - up)
                pen = ImageDraw.Draw(sprite)
                pen.text(
                    (baseline[0], baseline[1] + stroke),
                    word,
                    anchor="ls",
                    font=font,
                    fill="#291e38",
                    stroke_width=stroke,
                    stroke_fill="#291e38",
                )
                sprite = sprite.filter(ImageFilter.GaussianBlur(stroke * 0.6))
                ImageDraw.Draw(sprite).text(
                    baseline,
                    word,
                    anchor="ls",
                    font=font,
                    fill="#ffdc90" if accent else "#fffaf1",
                    stroke_width=stroke,
                    stroke_fill="#251c39",
                )
                offset = font.getlength(" ".join(words[:j]) + " ") if j else 0
                time = cue["words"][i] if cue.get("words") else cue["start"]
                self.sprites.append(
                    (
                        time,
                        sprite,
                        round(x + offset - baseline[0]),
                        round(top + font.size * 0.78 - baseline[1]),
                        accent,
                    )
                )
                i += 1
            top += round(font.size * 1.08)

    def paint(self, frame, t):
        for start, im, x, y, accent in self.sprites:
            if t < start:
                break
            age = t - start
            if age < 0.12:
                im = im.crop(
                    (
                        0,
                        0,
                        max(1, round(im.width * (0.22 + 0.78 * age / 0.12))),
                        im.height,
                    )
                )
            if accent and age < 0.25:
                y -= round(frame.width * 0.012 * sin(pi * age / 0.25))
            if self.end - t < 0.085:
                im = im.copy()
                im.putalpha(
                    im.getchannel("A").point(
                        lambda a: a * max(0, (self.end - t) / 0.085)
                    )
                )
            frame.alpha_composite(im, (x, y))


def audit(film):
    """Check authored joint pairs and alpha coverage at protected screen points."""
    issues = []
    checks = 0
    for i in range(film.frames):
        t = i / film.fps
        scene = film.at(t)
        elapsed = max(0, t - scene.start)
        for rule in scene.checks:
            if (
                not rule.get("from", 0)
                <= elapsed
                < rule.get("until", scene.end - scene.start)
            ):
                continue
            name, u, v = rule["point"]
            layer = scene.named[name]
            state = layer.pose(elapsed)
            if state[-1] < 0.5:
                continue
            x, y = point(state, layer, (u, v))
            checks += 1
            if "match" in rule:
                other, a, b = rule["match"]
                target = scene.named[other]
                tx, ty = point(target.pose(elapsed), target, (a, b))
                error = hypot((x - tx) * 1080, (y - ty) * 1920)
                if error > rule.get("px", 6):
                    issues.append([i, "joint", name, other, round(error, 1)])
            else:
                for other in rule["avoid"]:
                    target = scene.named[other]
                    cx, cy, s, angle, alpha = target.pose(elapsed)
                    dx, dy = x - cx, (y - cy) * 16 / 9
                    a = radians(angle)
                    k = target.source.width / (s * target.width)
                    sx = round(
                        target.pivot[0] * target.source.width
                        + k * (dx * cos(a) - dy * sin(a))
                    )
                    sy = round(
                        target.pivot[1] * target.source.height
                        + k * (dy * cos(a) + dx * sin(a))
                    )
                    if (
                        0 <= sx < target.source.width
                        and 0 <= sy < target.source.height
                        and target.source.getpixel((sx, sy))[3] * alpha > 128
                    ):
                        issues.append([i, rule.get("kind", "collision"), name, other])
    return {
        "frames": film.frames,
        "checks": checks,
        "failures": len(issues),
        "examples": issues[:40],
    }
