"""Create, review and deliver a Papercraft music video."""

import argparse
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parents[4]))

from compositor import Film, number, text_layout

from core import covers
from core import workspace as ws
from core.quality import probe

SKILL = "papercraft"
VARIANT = "papercraft-music-video"
FILMS = ws.ROOT / "papercraft/films"
FONT = ws.ROOT / "papercraft/kit/fonts/Baloo2-ExtraBold.ttf"
AUDIO = {".wav", ".mp3", ".m4a", ".flac", ".aac", ".ogg", ".opus"}
MAX_SECONDS = 600


def audio_window(audio, start, duration):
    if not audio.is_file() or audio.suffix.lower() not in AUDIO:
        raise ValueError(
            "Cần tệp audio cục bộ WAV, MP3, M4A, FLAC, AAC, OGG hoặc OPUS."
        )
    data = json.loads(
        subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-protocol_whitelist",
                "file,pipe",
                "-select_streams",
                "a:0",
                "-show_entries",
                "stream=duration:format=duration",
                "-of",
                "json",
                str(audio.resolve()),
            ],
            timeout=30,
        )
    )
    if not data["streams"]:
        raise ValueError("Tệp nguồn không có luồng âm thanh.")
    length = data["streams"][0].get("duration")
    if length in (None, "N/A"):
        length = data["format"].get("duration", "nan")
    length = float(length)
    number(length, "Thời lượng nguồn", 0.1, float("inf"))
    start = number(start, "Điểm bắt đầu trong nhạc", 0, length - 0.1)
    remaining = length - start
    span = round(remaining, 6) if duration is None else duration
    return number(span, "Thời lượng video", 0.1, min(MAX_SECONDS, remaining + 1e-6))


def store_audio(job, source, start):
    dest = job / "audio" / f"track-{uuid4().hex[:12]}{source.suffix.lower()}"
    shutil.copyfile(source, dest)
    return {"file": dest.relative_to(job).as_posix(), "start": start}


def create(
    title, lyrics=None, audio=None, start=0, duration=None, cover=None, cover_title=None
):
    if lyrics is None and audio is None:
        raise ValueError("Cần lời bài hát hoặc đoạn nhạc.")
    text = lyrics.read_text("utf-8-sig") if lyrics else ""
    if lyrics and not text.strip():
        raise ValueError("Tệp lời bài hát đang trống.")
    if audio is None and start != 0:
        raise ValueError("--start cần đi cùng --audio.")
    span = (
        audio_window(audio, start, duration)
        if audio
        else number(
            30 if duration is None else duration, "Thời lượng dự kiến", 0.1, MAX_SECONDS
        )
    )
    cover_settings = covers.request(cover, cover_title or title)
    base = ws.key(ws.slug(title) or "video-am-nhac")
    for seq in range(1, 10_000):
        name = f"{base}-{seq:02}"
        job = ws.project(SKILL, name)
        film = FILMS / name
        if (
            film.exists()
            or (ws.OUTPUT / SKILL / name).exists()
            or (ws.PROJECTS / name).exists()
        ):
            continue
        try:
            job.mkdir(parents=True)
        except FileExistsError:
            continue
        created_film = False
        try:
            film.mkdir(parents=True)
            created_film = True
            for directory in ("assets", "audio", "storyboard", "revisions"):
                (job / directory).mkdir()
            track = store_audio(job, audio, start) if audio else None
            if lyrics:
                (job / "lyrics.txt").write_text(text, "utf-8")
            ws.write(
                film / "music-video.json", {"schema": 1, "scenes": [], "captions": []}
            )
            ws.write(
                job / "project.json",
                {
                    "skill": SKILL,
                    "name": name,
                    "variant": VARIANT,
                    "title": title,
                    "duration": span,
                    "audio": track,
                    "cover": cover_settings,
                },
            )
        except Exception:
            if created_film:
                shutil.rmtree(film)
            shutil.rmtree(job)
            raise
        return job
    raise ValueError("Không cấp được số dự án mới.")


def project(name):
    job = ws.project(SKILL, name)
    if not (job / "project.json").is_file():
        raise ValueError(f"Chưa có dự án {name}.")
    info = ws.read(job / "project.json")
    if info.get("variant") != VARIANT:
        raise ValueError(f"{name} thuộc quy trình Papercraft khác.")
    return job, info


def attach(name, source, start=0, duration=None):
    job, info = project(name)
    info["duration"] = audio_window(source, start, duration)
    info["audio"] = store_audio(job, source, start)
    ws.write(job / "project.json", info)
    return info["duration"]


def load_film(job, info, draft=False):
    quality = ws.config("quality")
    size = (quality["width"], quality["height"])
    if draft:
        size = tuple(dimension // 2 for dimension in size)
    return Film(
        ws.read(FILMS / job.name / "music-video.json"),
        job / "assets",
        info["duration"],
        size,
        ws.config("render")["fps"],
        FONT,
    )


def preview(name, at=(), cuts=False):
    job, info = project(name)
    film = load_film(job, info, draft=True)
    times = sorted({*(s.start + (s.end - s.start) * 0.5 for s in film.scenes), *at})
    if cuts:
        times = sorted(
            {
                i / film.fps
                for shot in film.scenes[1:]
                for i in range(
                    math.ceil(shot.start * film.fps - 1e-7) - 3,
                    math.ceil(shot.start * film.fps - 1e-7) + 4,
                )
                if 0 <= i < film.frames
            }
            | set(at)
        )
        if not times:
            raise ValueError("No cuts to preview")
    w, h = 216, 384
    cols = min(4, len(times))
    sheet = Image.new(
        "RGB", (cols * w, ((len(times) + cols - 1) // cols) * (h + 27)), "#29233a"
    )
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.truetype(FONT, 16)
    for i, t in enumerate(times):
        number(t, "Mốc xem thử", 0, film.duration)
        if t >= film.duration:
            raise ValueError("Mốc xem thử cần nằm trước cuối phim.")
        x, y = i % cols * w, i // cols * (h + 27)
        frame = film.picture(t).resize((w, h), Image.Resampling.LANCZOS)
        sheet.paste(frame, (x, y))
        draw.text((x + 8, y + h + 4), f"{t:.2f} s", font=font, fill="white")
    dest = job / "storyboard" / f"music-video-{uuid4().hex[:8]}.jpg"
    sheet.save(dest, quality=91)
    return dest


def make_cover(film, info, dest):
    art = covers.artwork()
    code = info["cover"].get("theme", "auto")
    code = art.auto_theme(art.today()) if code == "auto" else code
    theme = art.theme(code)
    picture = film.picture(film.cover_at, captions=False)
    w, h = film.size
    font, lines = text_layout(
        info["cover"]["title"], film.font, round(w * 0.1), round(w * 0.82)
    )
    band = Image.new("RGBA", (w, round(h * 0.44)), theme["top_bg"] + (255,))
    ramp = (
        Image.linear_gradient("L")
        .resize(band.size)
        .point([round((255 - i) * 0.93) for i in range(256)])
    )
    band.putalpha(ramp)
    picture.alpha_composite(band)
    draw = ImageDraw.Draw(picture)
    y = round(h * 0.16)
    for line in lines:
        draw.text(
            (w // 2, y),
            line,
            font=font,
            anchor="mt",
            fill=theme["l1_top"],
            stroke_width=max(2, w // 240),
            stroke_fill=theme["l1_stroke"],
        )
        y += round(font.size * 1.08)
    line_y = y + round(w * 0.025)
    draw.line(
        (w * 0.41, line_y, w * 0.59, line_y),
        fill=theme["frame_col"],
        width=max(2, w // 220),
    )
    picture.convert("RGB").save(dest, quality=94)


def encode(film, job, info, dest, silent):
    if silent:
        source = ["-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo"]
    else:
        track = info["audio"]
        if track is None:
            raise ValueError(
                "Cần gắn nhạc bằng attach-audio hoặc chọn --silent cho bản không tiếng."
            )
        audio = (job / track["file"]).resolve()
        if not audio.is_relative_to((job / "audio").resolve()):
            raise ValueError("Nhạc của dự án phải nằm trong audio/.")
        audio_window(audio, track["start"], film.duration)
        source = [
            "-protocol_whitelist",
            "file,pipe",
            "-ss",
            str(track["start"]),
            "-i",
            str(audio),
        ]
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-f",
        "rawvideo",
        "-pixel_format",
        "rgb24",
        "-video_size",
        f"{film.size[0]}x{film.size[1]}",
        "-framerate",
        str(film.fps),
        "-i",
        "pipe:0",
        *source,
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-t",
        str(film.frames / film.fps),
        "-af",
        "apad",
        "-c:v",
        "libx264",
        "-preset",
        "veryfast",
        "-crf",
        "17",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        "-b:a",
        "256k",
        "-movflags",
        "+faststart",
        "-map_metadata",
        "-1",
        str(dest),
    ]
    log = dest.with_suffix(".log")
    with log.open("wb") as errors:
        process = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=errors)
        try:
            with process.stdin as pipe:
                for i in range(film.frames):
                    pipe.write(film.picture(i / film.fps).convert("RGB").tobytes())
            status = process.wait()
        except BrokenPipeError:
            status = process.wait()
        finally:
            if process.poll() is None:
                process.kill()
                process.wait()
    if status:
        raise ValueError(
            "FFmpeg không xuất được MP4: "
            + log.read_text("utf-8", errors="replace").strip()
        )


def check_motion(job, film):
    from performance import audit

    report = audit(film)
    ws.write(job / "storyboard/motion.json", report)
    return report


def render(name, silent=False):
    job, info = project(name)
    film = load_film(job, info)
    if any(scene.checks or scene.handoffs for scene in film.scenes):
        report = check_motion(job, film)
        if report["failures"]:
            raise ValueError(f"Kiểm tra va chạm trong {job / 'storyboard/motion.json'}")
    with TemporaryDirectory(prefix="music-", dir=job / "revisions") as temp:
        run = Path(temp)
        make_cover(film, info, run / "anh-bia.jpg")
        movie = run / "music-video.mp4"
        encode(film, job, info, movie, silent)
        qa = probe(movie)
        if (
            not qa["passed"]
            or qa["codec"] != "h264"
            or qa["audio"] != "aac"
            or abs(qa["seconds"] - film.frames / film.fps) > 0.5 / film.fps
        ):
            raise ValueError(f"Video chưa đạt kiểm tra kỹ thuật: {qa}")
        ws.write(run / "technical.json", qa)
        result = ws.deliver(SKILL, job.name, run, origin=job, variant=VARIANT)
        if result is None:
            raise ValueError("FRAMEFOUNDRY_PUBLISH=0 đang tắt giao bản xuất.")
    ws.write(job / "da-giao.json", {"video": result.relative_to(ws.ROOT).as_posix()})
    return result


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    subs = cli.add_subparsers(dest="command", required=True)
    new = subs.add_parser("new")
    new.add_argument("title")
    new.add_argument("--lyrics", type=Path)
    new.add_argument("--audio", type=Path)
    new.add_argument("--cover")
    new.add_argument("--cover-title")
    add = subs.add_parser("attach-audio")
    add.add_argument("project")
    add.add_argument("audio", type=Path)
    for parser in (new, add):
        parser.add_argument("--start", type=float, default=0)
        parser.add_argument("--duration", type=float)
    check = subs.add_parser("preview")
    check.add_argument("project")
    check.add_argument("--cuts", action="store_true")
    check.add_argument("--at", type=float, nargs="+", default=[])
    subs.add_parser("audit").add_argument("project")
    delivery = subs.add_parser("render")
    delivery.add_argument("project")
    delivery.add_argument("--silent", action="store_true")
    args = cli.parse_args()
    try:
        if args.command == "new":
            job = create(
                args.title,
                args.lyrics,
                args.audio,
                args.start,
                args.duration,
                args.cover,
                args.cover_title,
            )
            print("Dự án", job)
            print("Kịch bản", FILMS / job.name / "music-video.json")
            print("Thời lượng", ws.read(job / "project.json")["duration"], "giây")
        elif args.command == "attach-audio":
            print(
                "Thời lượng",
                attach(args.project, args.audio, args.start, args.duration),
                "giây",
            )
        elif args.command == "audit":
            job, info = project(args.project)
            report = check_motion(job, load_film(job, info))
            print(report)
            if report["failures"]:
                return cli.exit(1)
        elif args.command == "preview":
            print("Ảnh soát", preview(args.project, args.at, args.cuts))
        else:
            render(args.project, args.silent)
    except (
        OSError,
        ValueError,
        KeyError,
        TypeError,
        subprocess.SubprocessError,
    ) as exc:
        cli.exit(1, f"Lỗi: {exc}\n")


if __name__ == "__main__":
    main()
