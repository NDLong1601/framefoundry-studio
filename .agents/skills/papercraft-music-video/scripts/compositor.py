"""Layered paper animation and timed Vietnamese captions."""

from bisect import bisect_right
from functools import cache
from math import ceil, cos, isfinite, radians, sin
from pathlib import Path
from random import Random

import direction
import features
import performance
from PIL import Image, ImageDraw, ImageFont, ImageOps

POSE = {
    "x": (0.5, -3, 4),
    "y": (0.5, -3, 4),
    "scale": (1, 0.01, 4),
    "angle": (0, -720, 720),
    "opacity": (1, 0, 1),
}
PARTICLES = {
    "snow": ("#fffdf3", 0.09),
    "dust": ("#ffe4a7", -0.025),
    "petals": ("#fdafac", 0.065),
}


def number(value, label, lo, hi):
    if type(value) not in (int, float) or not isfinite(value) or not lo <= value <= hi:
        raise ValueError(f"{label} cần là số trong khoảng {lo}–{hi}.")
    return value


def asset(folder, name, extensions):
    if not isinstance(name, str) or Path(name).is_absolute():
        raise ValueError("Tài nguyên phải dùng đường dẫn tương đối trong assets/.")
    path = (folder / name).resolve()
    if (
        not path.is_relative_to(folder.resolve())
        or path.suffix.lower() not in extensions
        or not path.is_file()
    ):
        raise ValueError(f"Không tìm thấy tài nguyên hợp lệ trong assets/: {name}")
    return path


def text_layout(text, path, size, width, max_lines=2, min_size=34):
    for pt in range(size, min(size, min_size) - 1, -2):
        font = ImageFont.truetype(path, pt)
        lines = []
        for paragraph in text.splitlines():
            line = ""
            for word in paragraph.split():
                candidate = f"{line} {word}".strip()
                if line and font.getlength(candidate) > width:
                    lines.append(line)
                    line = word
                else:
                    line = candidate
            if line:
                lines.append(line)
        if len(lines) <= max_lines and all(
            font.getlength(line) <= width for line in lines
        ):
            return font, lines
    raise ValueError(f"Chữ không vừa khung, hãy chia ngắn hơn: {text}")


class Caption:
    def __init__(self, cue, font_path, size, duration):
        self.start = number(cue["start"], "Bắt đầu lời", 0, duration)
        self.end = number(cue["end"], "Kết thúc lời", self.start, duration)
        text = cue["text"]
        if self.start == self.end or not isinstance(text, str) or not text.strip():
            raise ValueError("Mỗi câu lời cần chữ và khoảng thời gian dương.")
        self.words = cue.get("words")
        if self.words is not None:
            if not isinstance(self.words, list) or len(self.words) != len(text.split()):
                raise ValueError(
                    "words cần một mốc cho mỗi từ phân tách bằng khoảng trắng."
                )
            for t in self.words:
                number(t, "Mốc từ", self.start, self.end)
            if sorted(self.words) != self.words or self.words[-1] >= self.end:
                raise ValueError("Mốc từ cần tăng theo thứ tự và nằm trước cuối câu.")
        width, height = size
        kinetic = cue.get("style") == "ink"
        font, lines = text_layout(
            text,
            font_path,
            round(
                width
                * (
                    number(cue.get("font_scale", 0.086), "font_scale", 0.05, 0.11)
                    if kinetic
                    else 0.063
                )
            ),
            round(width * (0.87 if kinetic else 0.82)),
            min_size=round(width * 0.044) if kinetic else 34,
        )
        if kinetic:
            number(cue.get("outline", 0.0037), "outline", 0, 0.02)
        self.ink = performance.Lyrics(cue, size, font, lines) if kinetic else None
        if self.ink:
            number(cue.get("y", 0.10), "y", 0.08, 0.23)
            return
        self.lines = []
        top = round(
            height * number(cue.get("y", 0.11), "Vị trí dọc của lời", 0.08, 0.23)
        )
        stroke = max(2, round(width * 0.004))
        for line in lines:
            box = font.getbbox(line, anchor="lt", stroke_width=stroke)
            x = 2 - box[0]
            patch = Image.new("RGBA", (box[2] - box[0] + 4, box[3] - box[1] + 4))
            ImageDraw.Draw(patch).text(
                (x, 2 - box[1]),
                line,
                anchor="lt",
                font=font,
                fill="#fff9eb",
                stroke_width=stroke,
                stroke_fill="#242036",
            )
            tokens = line.split()
            edges = [
                round(font.getlength(" ".join(tokens[:i]) + " ") + x)
                for i in range(1, len(tokens))
            ]
            self.lines.append((patch, ((width - patch.width) // 2, top), edges))
            top += max(patch.height + stroke, round(font.size * 1.18))

    def paint(self, frame, seconds):
        if self.ink:
            return self.ink.paint(frame, seconds)
        if self.words is not None and not self.start <= seconds < self.end:
            return
        remaining = (
            float("inf") if self.words is None else bisect_right(self.words, seconds)
        )
        for patch, dest, edges in self.lines:
            if remaining <= 0:
                break
            visible = (
                patch
                if remaining > len(edges)
                else patch.crop((0, 0, edges[remaining - 1], patch.height))
            )
            frame.alpha_composite(visible, dest)
            remaining -= len(edges) + 1


class Layer:
    def __init__(self, source, spec, duration):
        self.parent = None
        self.source = source
        self.realtime = spec.get("realtime", False)
        self.face = spec.get("face")
        self.width = number(spec["width"], "width", 0.01, 3)
        self.pivot = tuple(
            number(p, "pivot", 0, 1) for p in spec.get("pivot", (0.5, 0.5))
        )
        if len(self.pivot) != 2:
            raise ValueError("pivot cần hai tọa độ x, y.")
        first = tuple(
            number(spec.get(k, default), k, lo, hi)
            for k, (default, lo, hi) in POSE.items()
        )
        self.keys = [(0.0, first, "linear")]
        for index, key in enumerate(spec.get("keys", [])):
            time = number(key["t"], "Mốc chuyển động", 0, duration + 1e-6)
            time = min(time, duration)
            if time <= self.keys[-1][0] and not (index == 0 and time == 0):
                raise ValueError("Mốc chuyển động trong một lớp cần tăng dần.")
            values = tuple(
                number(key.get(k, old), k, lo, hi)
                for old, (k, (_, lo, hi)) in zip(self.keys[-1][1], POSE.items())
            )
            ease = key.get("ease", "smooth")
            if ease not in {"smooth", "linear", "hold"}:
                raise ValueError(f"Kiểu nội suy không hợp lệ: {ease}")
            if time == 0:
                self.keys.clear()
            self.keys.append((time, values, ease))
        self.times = [row[0] for row in self.keys]
        self.last_size = None
        self.last_sprite = None

    def pose(self, seconds):
        state = self.local_pose(seconds)
        if self.parent is None:
            return state
        parent = self.parent.pose(seconds)
        u, v = self.pin
        x, y = performance.point(
            parent,
            self.parent,
            (u + state[0] - self.keys[0][1][0], v + state[1] - self.keys[0][1][1]),
        )
        return (
            x,
            y,
            state[2] * parent[2],
            state[3] + (parent[3] if self.follow else 0),
            state[4] * parent[4],
        )

    def local_pose(self, seconds):
        i = bisect_right(self.times, seconds) - 1
        start, left, _ = self.keys[i]
        if i == len(self.keys) - 1:
            return left
        end, right, ease = self.keys[i + 1]
        u = (seconds - start) / (end - start)
        if ease == "hold":
            return left
        if ease == "smooth":
            u = u * u * (3 - 2 * u)
        return tuple(a + (b - a) * u for a, b in zip(left, right))

    def resized(self, width, height):
        if self.last_size != (width, height):
            self.last_size = (width, height)
            self.last_sprite = self.source.resize(
                self.last_size, Image.Resampling.LANCZOS
            )
        return self.last_sprite

    def paint(self, frame, seconds):
        x, y, scale, angle, opacity = self.pose(seconds)
        if not opacity:
            return
        width = max(1, round(self.width * frame.width * scale))
        height = max(1, round(width * self.source.height / self.source.width))
        if width * height > 32_000_000:
            raise ValueError(
                "Một lớp vượt 32 megapixel khi phóng. Hãy giảm width hoặc scale."
            )
        sprite = self.resized(width, height)
        if self.face:
            overlay = features.paint(self.source.size, self.face, seconds)
            sprite = Image.alpha_composite(
                sprite, overlay.resize(sprite.size, Image.Resampling.LANCZOS)
            )
        theta = radians(angle)
        dx = width * (0.5 - self.pivot[0])
        dy = height * (0.5 - self.pivot[1])
        if angle:
            sprite = sprite.rotate(angle, Image.Resampling.BICUBIC, expand=True)
        if opacity < 1:
            sprite = sprite.copy()
            sprite.putalpha(
                sprite.getchannel("A").point([round(v * opacity) for v in range(256)])
            )
        dest = (
            round(
                x * frame.width + cos(theta) * dx + sin(theta) * dy - sprite.width / 2
            ),
            round(
                y * frame.height - sin(theta) * dx + cos(theta) * dy - sprite.height / 2
            ),
        )
        frame.alpha_composite(sprite, dest)


class Scene:
    def __init__(self, spec, size, duration, load, index, fps):
        self.start = number(spec["start"], "Bắt đầu cảnh", 0, duration)
        self.end = number(spec["end"], "Kết thúc cảnh", self.start, duration)
        if ceil(self.end * fps - 1e-7) <= ceil(self.start * fps - 1e-7):
            raise ValueError("Mỗi cảnh cần có ít nhất một khung hình.")
        span = self.end - self.start
        self.transition = spec.get("transition", "cut")
        if self.transition not in {"cut", "paper", "dissolve", "iris", "scarf"} or (
            index == 0 and self.transition != "cut"
        ):
            raise ValueError(
                "Chuyển cảnh cần là cut, paper, iris, scarf hoặc dissolve. Cảnh đầu dùng cut."
            )
        self.fade = (
            0
            if self.transition == "cut"
            else number(
                spec.get("transition_seconds", 0.2),
                "Thời gian chuyển cảnh",
                1 / fps,
                min(span, 1),
            )
        )
        self.background = ImageOps.fit(
            load(spec["background"]), size, Image.Resampling.LANCZOS
        )
        if self.background.getchannel("A").getextrema() != (255, 255):
            raise ValueError("Ảnh nền cảnh cần phủ kín và không trong suốt.")
        self.layers = [
            Layer(load(layer["image"]), layer, span) for layer in spec.get("layers", [])
        ]
        self.named = performance.bind(self.layers, spec.get("layers", []))
        self.handoffs = spec.get("handoffs", [])
        if self.handoffs and index == 0:
            raise ValueError("A handoff needs a preceding scene")
        self.hold = spec.get("freeze")
        if self.hold is not None and (
            len(self.hold) != 2 or not 0 <= self.hold[0] < self.hold[1] <= span
        ):
            raise ValueError("Freeze outside scene")
        self.beams = spec.get("beams", [])
        for beam in self.beams:
            if beam["source"][0] not in self.named:
                raise ValueError("Missing source for light beam")
            number(beam.get("radius", 0.14), "radius", 0.001, 2)
            for _, power in beam["power"]:
                number(power, "power", 0, 1)
        self.ribbons = {}
        for ribbon in spec.get("ribbons", []):
            before = ribbon.get("before")
            if before is not None and before not in self.named:
                raise ValueError(f"Unknown ribbon layer {before}")
            self.ribbons.setdefault(before, []).append(ribbon)
        self.checks = spec.get("checks", [])
        self.camera = spec.get("camera", {})
        self.zoom = [number(self.camera.get(k, 1), k, 1, 3) for k in ("start", "end")]
        self.particles = spec.get("particles")
        if self.particles is not None and self.particles not in PARTICLES:
            raise ValueError("particles cần là snow, dust hoặc petals.")
        rng = Random(4123)
        self.seeds = (
            [
                (
                    rng.random(),
                    rng.random(),
                    rng.uniform(0.45, 1.6),
                    rng.uniform(1.3, 4.0),
                )
                for _ in range(30)
            ]
            if self.particles
            else []
        )

    def picture(self, seconds):
        frame = self.background.copy()
        wall = max(0, seconds - self.start)
        local = direction.action_time(wall, self.hold)
        seconds = self.start + local
        for layer in self.layers:
            if layer.label:
                for ribbon in self.ribbons.get(layer.label, ()):
                    performance.ribbon(frame, self.named, ribbon, seconds - self.start)
            layer.paint(frame, wall if layer.realtime else local)
            for beam in self.beams:
                if beam["source"][0] == layer.label:
                    origin = performance.point(
                        layer.pose(local), layer, beam["source"][1:]
                    )
                    direction.light(frame, origin, beam, local)
        for ribbon in self.ribbons.get(None, ()):
            performance.ribbon(frame, self.named, ribbon, seconds - self.start)
        if self.particles:
            color, fall = PARTICLES[self.particles]
            pen = ImageDraw.Draw(frame)
            for x, y, speed, radius in self.seeds:
                x = ((x + 0.025 * sin(y * 30 + seconds * speed)) % 1) * frame.width
                y = ((y + seconds * speed * fall) % 1) * frame.height
                r = radius * frame.width / 1080
                pen.ellipse((x - r, y - r, x + r, y + r), fill=color)
        u = max(0, min(1, (seconds - self.start) / (self.end - self.start)))
        zoom = self.zoom[0] + (self.zoom[1] - self.zoom[0]) * u * u * (3 - 2 * u)
        return performance.frame_camera(
            frame, zoom, self.camera.get("center", (0.5, 0.5))
        )


class Film:
    def __init__(self, plan, assets, duration, size, fps, font_path):
        if (
            plan.get("schema") != 1
            or not isinstance(plan.get("scenes"), list)
            or not plan["scenes"]
        ):
            raise ValueError("Kịch bản cần schema 1 và ít nhất một cảnh.")
        self.size, self.duration, self.fps = size, duration, fps
        self.frames = ceil(duration * fps - 1e-7)

        @cache
        def load(name):
            with Image.open(
                asset(assets, name, {".png", ".jpg", ".jpeg", ".webp"})
            ) as im:
                if im.width * im.height > 40_000_000:
                    raise ValueError(f"Ảnh quá 40 megapixel: {name}")
                return im.convert("RGBA")

        self.scenes = [
            Scene(spec, size, duration, load, i, fps)
            for i, spec in enumerate(plan["scenes"])
        ]
        self.starts = [scene.start for scene in self.scenes]
        bounds = [0, *(scene.end for scene in self.scenes)]
        if any(
            abs(start - end) > 1e-7
            for start, end in zip([*self.starts, duration], bounds)
        ):
            raise ValueError("Các cảnh phải nối tiếp từ 0 đến đúng thời lượng dự án.")
        self.font = (
            asset(assets, plan["caption_font"], {".otf", ".ttf"})
            if plan.get("caption_font")
            else font_path
        )
        self.captions = [
            Caption(cue, self.font, size, duration) for cue in plan.get("captions", [])
        ]
        self.caption_starts = [cue.start for cue in self.captions]
        if any(a.end > b.start for a, b in zip(self.captions, self.captions[1:])):
            raise ValueError("Các câu lời cần xếp theo thời gian và không chồng nhau.")
        self.cover_at = number(plan.get("cover_at", 0), "Mốc ảnh bìa", 0, duration)
        if self.cover_at >= duration:
            raise ValueError("cover_at cần nằm trước cuối phim.")

    def at(self, seconds):
        return self.scenes[bisect_right(self.starts, seconds + 1e-8) - 1]

    def picture(self, seconds, captions=True):
        scene = self.at(seconds)
        picture = scene.picture(seconds)
        if scene.fade and seconds - scene.start < scene.fade:
            last_frame = ceil(scene.start * self.fps - 1e-7) - 1
            previous = self.at(last_frame / self.fps).picture(last_frame / self.fps)
            u = max(0, (seconds - scene.start) / scene.fade)
            if scene.transition == "paper":
                picture = paper_wipe(previous, picture, u)
            elif scene.transition in {"iris", "scarf"}:
                picture = performance.wipe(previous, picture, u, scene.transition)
            else:
                picture = Image.blend(previous, picture, u)
        if captions:
            j = bisect_right(self.caption_starts, seconds) - 1
            if j >= 0 and seconds < self.captions[j].end:
                self.captions[j].paint(picture, seconds)
        return picture


def paper_wipe(before, after, progress):
    w, h = before.size
    mask = Image.new("L", before.size)
    edge = [
        (
            round(
                w
                * (
                    -0.18
                    + 1.36 * progress
                    + 0.18 * (y / h - 0.5)
                    + 0.018 * sin(y / h * 39)
                )
            ),
            y,
        )
        for y in range(0, h + 24, 24)
    ]
    ImageDraw.Draw(mask).polygon([(-w, 0), *edge, (-w, h)], fill=255)
    result = Image.composite(after, before, mask)
    ImageDraw.Draw(result).line(edge, fill="#eee2cd", width=max(2, w // 260))
    return result
