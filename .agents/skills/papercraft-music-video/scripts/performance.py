"""Articulated cutouts, screen-space contact, camera and lyric animation."""

import itertools
from math import cos, hypot, pi, radians, sin

from acting import track
from direction import action_time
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

    if not spec.get("from", 0) <= t < spec.get("until", float("inf")):
        return

    def moving(pin):
        if isinstance(pin, list):
            return endpoint(pin)
        keys = [(at, endpoint(anchor)) for at, anchor in pin["keys"]]
        return tuple(track(t, [(at, p[i]) for at, p in keys]) for i in (0, 1))

    x, y = moving(spec["start"])
    if "wind" in spec:
        goal = moving(spec["end"]) if "end" in spec else None
        flowing_tail(frame, (x, y), spec, t, goal)
        return
    end_x, end_y = moving(spec["end"])
    sag = spec.get("sag", 0.08)
    sag = (track(t, sag) if isinstance(sag, list) else sag) * frame.height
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

    if spec.get("knit"):
        # Tangent-aligned stitches, distributed by arc length.
        run = 0
        for (x, y), (ex, ey) in itertools.pairwise(curve):
            dx, dy = ex - x, ey - y
            length = hypot(dx, dy)
            run += length
            if run < 0.22 * width or not length:
                continue
            run %= 0.22 * width
            nx, ny = -dy / length * width * 0.33, dx / length * width * 0.33
            pen.line(
                [(x - nx, y - ny), (x + ny * 0.18, y - nx * 0.18), (x + nx, y + ny)],
                fill="#ae3143",
                width=max(1, round(width * 0.05)),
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
        stroke = max(2, round(w * cue.get("outline", 0.0037)))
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
    locks = {}
    measured = set()
    expected = {id(r) for shot in film.scenes for r in shot.checks if r.get("lock")}
    checks = 0
    for i in range(film.frames):
        t = i / film.fps
        scene = film.at(t)
        wall = max(0, t - scene.start)
        elapsed = action_time(wall, scene.hold)
        if i and film.at((i - 1) / film.fps) is not scene:
            old = film.at((i - 1) / film.fps)
            for pin in scene.handoffs:
                checks += 1
                error = tail_jump(
                    old, scene, pin, (i - 1) / film.fps - old.start, elapsed
                )
                if error > pin.get("px", 8):
                    issues.append([i, "handoff", pin["id"], round(error, 2)])
        for rule in scene.checks:
            if (
                not rule.get("from", 0)
                <= wall
                < rule.get("until", scene.end - scene.start)
            ):
                continue
            name, u, v = rule["point"]
            layer = scene.named[name]
            state = layer.pose(wall if layer.realtime else elapsed)
            if state[-1] < 0.5:
                continue
            x, y = point(state, layer, (u, v))
            checks += 1
            if "look_at" in rule:
                target = scene.named[rule["look_at"]]
                dx = target.pose(wall if target.realtime else elapsed)[0] - x
                gaze = track(elapsed, layer.face["look"])
                if gaze * dx <= 0:
                    issues.append([i, "gaze", name, target.label])
            elif "response" in rule:
                initial = layer.pose(
                    rule["response"]
                    if layer.realtime
                    else action_time(rule["response"], scene.hold)
                )
                delta = abs((state[3] - initial[3] + 180) % 360 - 180)
                if delta < rule.get("degrees", 3):
                    issues.append([i, "response", name, round(delta, 2)])
            elif rule.get("lock"):
                measured.add(id(rule))
                tx, ty = locks.setdefault(id(rule), (x, y))
                error = hypot((x - tx) * 1080, (y - ty) * 1920)
                if error > rule.get("px", 4):
                    issues.append([i, "slide", name, round(error, 2)])
            elif "match" in rule:
                other, a, b = rule["match"]
                target = scene.named[other]
                tx, ty = point(
                    target.pose(wall if target.realtime else elapsed), target, (a, b)
                )
                error = hypot((x - tx) * 1080, (y - ty) * 1920)
                if error > rule.get("px", 6):
                    issues.append([i, "joint", name, other, round(error, 1)])
            else:
                for other in rule["avoid"]:
                    target = scene.named[other]
                    cx, cy, s, angle, alpha = target.pose(
                        wall if target.realtime else elapsed
                    )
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
    issues.extend([None, "unmeasured lock"] for _ in expected - measured)
    return {
        "frames": film.frames,
        "checks": checks,
        "failures": len(issues),
        "examples": issues[:40],
    }


def tail_curve(t, wind, length):
    """Integrate equal lengths from collar to hem. Wind travels down the fabric."""
    x = y = 0
    points = [(0, 0)]
    for i in range(64):
        u = (i + 0.5) / 64
        strength = track(t - 0.24 * u, wind)
        angle = radians(
            84
            - 79 * strength
            - 39 * (1 - u) ** 5
            + (6 + 23 * strength) * sin(8.4 * u - 7.4 * t + 0.2)
            + 6 * u * sin(11.7 * t - 4 * u)
        )
        x -= cos(angle) * length / 64
        y += sin(angle) * length / 64
        points.append((x, y))
    return points


def flowing_tail(frame, anchor, spec, t, goal=None):
    """Shade a woven strip along the curve normal, with a hem and loose fringe."""
    length = spec["length"] * frame.width
    width = spec["width"] * frame.width
    if not 0 < width <= length <= frame.width:
        raise ValueError("Invalid fabric dimensions")
    phase = t + spec.get("phase", 0)
    curve = tail_curve(phase, spec["wind"], length)
    if goal:
        mix = track(t, spec["catch"])
        sag = track(t, spec["sag"]) * frame.height
        dx, dy = goal[0] - anchor[0], goal[1] - anchor[1]
        curve = [
            (
                x * (1 - mix) + mix * dx * i / 64,
                y * (1 - mix) + mix * (dy * i / 64 + sag * sin(pi * i / 64)),
            )
            for i, (x, y) in enumerate(curve)
        ]
    pad = round(width * 1.5) + 3
    left = min(x for x, y in curve) - pad
    top = min(y for x, y in curve) - pad
    size = (
        round(max(x for x, y in curve) - left) + pad,
        round(max(y for x, y in curve) - top) + pad,
    )
    patch = Image.new("RGBA", tuple(2 * n for n in size))
    pen = ImageDraw.Draw(patch)

    def pt(i, u, extension=0):
        x, y = curve[i]
        a, b = curve[max(i - 1, 0)]
        c, d = curve[min(i + 1, 64)]
        scale = max(1e-6, hypot(c - a, d - b))
        dx, dy = (c - a) / scale, (d - b) / scale
        offset = width * u * (0.88 + 0.12 * sin(i / 14 - 4 * phase))
        return round(2 * (x - left + dy * offset + extension * dx)), round(
            2 * (y - top - dx * offset + extension * dy)
        )

    def band(a, b, color, start=0, end=64):
        pen.polygon(
            [pt(i, a) for i in range(start, end + 1)]
            + [pt(i, b) for i in range(end, start - 1, -1)],
            fill=color,
        )

    for k in range(9 if t < spec.get("tuck", float("inf")) else 0):
        u = (k - 4) * 0.104
        pen.line(
            [
                pt(64, u),
                pt(64, u + 0.03 * sin(t * 5 + k), width * (0.34 + 0.06 * sin(k * 4))),
            ],
            fill="#a02339" if k % 2 else "#d04a55",
            width=max(2, round(0.12 * width)),
        )
    band(-0.5, 0.54, "#852439")
    band(-0.5, 0.43, "#bd354b")
    band(-0.48, -0.39, "#ef7c77")
    band(-0.35, 0.25, "#d84c59")
    for i in range(2, 58, 2):
        pen.line(
            [pt(i, -0.35), pt(i + 1, 0), pt(i, 0.34)],
            fill="#bd384b",
            width=max(1, round(width * 0.045)),
        )
    for i in (58, 61):
        band(-0.49, 0.42, "#ffbb92", i, i + 1)
    frame.alpha_composite(
        patch.resize(size, Image.Resampling.LANCZOS),
        (round(anchor[0] + left), round(anchor[1] + top)),
    )


def tail_jump(old, new, rule, previous, current):
    """Compare free hem and collar pin relative to the same garment across a cut."""

    def sample(scene, t):
        candidates = [
            r
            for group in scene.ribbons.values()
            for r in group
            if r.get("id") == rule["id"]
        ]
        if len(candidates) != 1 or "wind" not in candidates[0]:
            raise ValueError(f"Missing or duplicate free tail {rule['id']}")
        tail = candidates[0]
        if not tail.get("from", 0) <= t < tail.get("until", float("inf")):
            raise ValueError("Tail is hidden at cut")
        start = tail["start"]
        if isinstance(start, dict):
            keys = start["keys"]
            label = keys[0][1][0]
            if any(pin[0] != label for _, pin in keys):
                raise ValueError("Expected one garment")
            u, v = (track(t, [(at, pin[j]) for at, pin in keys]) for j in (1, 2))
        else:
            label, u, v = start
        if label != rule["garment"] or (
            "catch" in tail and track(t, tail["catch"]) != 0
        ):
            raise ValueError("Expected a free tail on the same garment")
        collar = scene.named[label]
        unit = collar.width * collar.pose(t)[2]
        x, y = tail_curve(t + tail.get("phase", 0), tail["wind"], tail["length"])[-1]
        return (
            u,
            v * collar.source.height / collar.source.width,
            x / unit,
            y / unit,
            tail["width"] / unit,
        ), unit

    a, _ = sample(old, action_time(previous, old.hold))
    b, width = sample(new, current)
    return 1080 * width * hypot(*(x - y for x, y in zip(a, b, strict=True)))
