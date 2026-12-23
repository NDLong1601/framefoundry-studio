"""Package the MP4 with one cover, or a plain-text SRT when --srt is set.

Without an explicit output folder the result becomes a new version in output/papercraft/<project>/vNNN/
(video.mp4, cover.jpg or subtitles.srt, review/contact-sheet.jpg), the same place as every other skill.
"""
import argparse
import json
import os
import shutil
import re
import subprocess
import sys
import zlib
from pathlib import Path
from tempfile import TemporaryDirectory

from delivery_paths import project_dir

REPO = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(REPO))


def chosen_cover(a):
    """The cover type given when the project was created (batch.py prep --cover)."""
    record = project_dir(a.film, a.timeline) / 'project.json'
    return json.loads(record.read_text(encoding='utf-8-sig')).get('cover', {}) if record.is_file() else {}


def make_cover(a, F, destination):
    import cover as C

    ups = {p: e['t'] for e in F['events'] for p in e.get('up', [])}
    downs = {p: e['t'] for e in F['events'] for p in e.get('down', [])}
    big_prod_ids = [p['id'] for p in F['props'] if p['type'] == 'product' and p.get('height', 8) > 5]
    prod = [ups[pid] for pid in big_prod_ids if pid in ups]
    cv = {**F.get('cover', {}), **chosen_cover(a)}
    ct = cv.get('t', (prod[0] + 1.6) if prod else F['duration'] * 0.45)


    def _is_active(pid: str, t: float) -> bool:
        u = ups.get(pid, 9999)
        d = downs.get(pid, 9999)
        return u <= t <= d


    def _scenic_penalty(t: float, shot_station: str) -> tuple[int, int]:
        """Score background cleanliness: avoid big products, large text signs, and centered foreground dolls."""
        penalty = 0
        for p in F['props']:
            if p.get('at') != shot_station or not _is_active(p['id'], t):
                continue
            pt = p.get('type')
            if pt == 'product' and p.get('height', 8) > 5:
                penalty += 100
            elif pt in ('label', 'cart', 'badge'):
                penalty += 25
            elif pt in ('girl', 'boy') and abs(float(p.get('dx', 0))) <= 1.5:
                penalty += 10
        st_kind = F.get('stations', {}).get(shot_station, {}).get('kind', '')
        kind_rank = {'pool': 0, 'meadow': 1, 'room': 2}.get(st_kind, 3)
        return penalty, kind_rank


    # Choose the cleanest scenic frame for the sunken cover background
    bg_t = cv.get('bg_t')
    if bg_t is None:
        cands = []
        for s in F['shots']:
            st_name = s.get('at', '')
            for frac in (0.25, 0.5, 0.75):
                cand_t = s['start'] + frac * (s['end'] - s['start'])
                pen, krank = _scenic_penalty(cand_t, st_name)
                cands.append((pen, krank, abs(cand_t - ct), cand_t))
        bg_t = min(cands)[3] if cands else ct

    film_dir = os.path.dirname(os.path.abspath(a.film))
    prod_rel = F.get('product', {}).get('image', 'product-cut.png')
    prod_src = os.path.join(film_dir, prod_rel)
    prod_arg = prod_src if os.path.isfile(prod_src) else None

    char_kind = cv.get('charKind') or next((p['type'] for p in F['props'] if p['type'] in ('girl', 'boy')), 'girl')

    title = cv.get('title') or next((p['text'] for p in F['props'] if p['type'] == 'label'), 'Review')
    sub = cv.get('sub', '')
    day = C.datetime.date.fromisoformat(a.date) if a.date else C.today()
    key = a.theme or cv.get('theme', 'auto')
    key = C.auto_theme(day) if key == 'auto' else key
    # Hard-lock classic Chibi + bia-mua cover template by default regardless of cover.style in film.json;
    # papercraft cover requires explicit CLI --cover-style papercraft.
    cover_style = a.cover_style or 'chibi'
    clash = C.theme_conflict(title, key)
    if clash:
        print(f'cảnh báo: tiêu đề bìa nói về "{clash}" nhưng chủ đề bìa là "{key}". '
              f'Sửa cover.title hoặc chạy lại với --theme {clash}.', file=sys.stderr)
    # Projects of one batch end in -01, -02 ...: alternate the layout between neighbours.
    name = project_dir(a.film, a.timeline).name
    number = re.search(r'(\d+)$', name)
    seed = int(number.group(1)) if number else zlib.crc32(name.encode('utf-8'))
    char_gloves = bool(cv.get('charGloves') or any(p.get('gloves') for p in F.get('props', [])))
    with TemporaryDirectory(prefix='paper-cover-') as temp:
        still = Path(temp) / 'frame.jpg'
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y', '-ss', f'{bg_t:.2f}', '-i', a.video,
            '-frames:v', '1', '-q:v', '2', still,
        ], check=True)
        C.make(
            still, title, sub, key, str(destination),
            cv.get('badge'), cv.get('ribbon'), seed=seed, product=prod_arg,
            char_kind=char_kind, style=cover_style, char_gloves=char_gloves,
        )


def cleanup_folder(a, output):
    """Restrict cleanup to the selected film's dedicated render run."""
    film_dir = Path(a.film).resolve(strict=True).parent
    render = Path(a.video).resolve(strict=True).parent
    timeline = Path(a.timeline).resolve(strict=True)
    if (
        render.parent != film_dir / 'frames'
        or not render.name.startswith('render-')
        or output.resolve().is_relative_to(render)
        or timeline.is_relative_to(render)
    ):
        raise ValueError('--clean-render requires the video in a dedicated frames/render-* folder beside film.json')
    return render


def check_duration(a, video):
    """Refuse a video whose length does not match its timeline: the voice and the picture would drift."""
    timeline = json.loads(Path(a.timeline).read_text(encoding='utf-8-sig'))
    probe = subprocess.run([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video,
    ], check=True, capture_output=True, text=True)
    length, expected = float(probe.stdout), float(timeline.get('duration', 0))
    if expected and abs(length - expected) > 0.6:
        raise ValueError(f'video is {length:.2f} s but the timeline is {expected:.2f} s')


def package(a, output):
    companion = 'phu-de.srt' if a.srt else 'anh-bia.jpg'
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix='.delivery-', dir=output) as temp:
        stage = Path(temp)
        video = stage / 'video-giay.mp4'
        probe = subprocess.run([
            'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,codec_name', '-of', 'json', a.video,
        ], check=True, capture_output=True, text=True)
        streams = {stream['codec_type']: stream['codec_name'] for stream in json.loads(probe.stdout)['streams']}
        if not {'video', 'audio'} <= set(streams):
            raise ValueError('video-giay.mp4 needs both audio and video streams')
        if streams['audio'] == 'aac':
            shutil.copyfile(a.video, video)
        else:
            # music.py was skipped: TikTok needs AAC, so encode the lossless track once here.
            subprocess.run([
                'ffmpeg', '-v', 'error', '-y', '-i', a.video, '-map', '0:v', '-map', '0:a',
                '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', video,
            ], check=True)
        check_duration(a, video)

        extra = stage / companion
        if a.srt:
            subtitles = Path(__file__).with_name('subtitles.py')
            subprocess.run([sys.executable, '-X', 'utf8', subtitles, a.timeline, extra], check=True, stdout=subprocess.DEVNULL)
        else:
            from PIL import Image
            film = json.loads(Path(a.film).read_text(encoding='utf-8-sig'))
            make_cover(a, film, extra)
            with Image.open(extra) as cover:
                cover.verify()
        if not extra.is_file() or extra.stat().st_size == 0:
            raise ValueError(f'Empty delivery file: {companion}')

        extra.replace(output / companion)
        video.replace(output / video.name)
    return companion


def contact_sheet(video, target):
    """Twelve frames spread over the finished file, for the last look before handing over."""
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video],
                           check=True, capture_output=True, text=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-vf',
                    f'fps=12/{float(probe.stdout):.3f},scale=270:480,tile=4x3', '-frames:v', '1', target], check=True)


def publish(a, staged):
    """Hand the staged files to the shared library."""
    from core.quality import probe
    from core.workspace import deliver, write

    contact_sheet(staged / 'video-giay.mp4', staged / 'review-final.jpg')
    technical = probe(staged / 'video-giay.mp4')
    write(staged / 'technical.json', technical)
    if not technical['passed']:
        print('cảnh báo: thông số video lệch chuẩn giao, xem review/technical.json', file=sys.stderr)
    project = project_dir(a.film, a.timeline)
    return deliver('papercraft', project.name, staged, origin=project)


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('film')
    ap.add_argument('video')
    ap.add_argument('timeline')
    ap.add_argument('out', nargs='?', help='explicit output directory (default: a new version in output/papercraft/<project>)')
    ap.add_argument('--srt', action='store_true', help='deliver plain-text subtitles instead of a cover')
    ap.add_argument('--clean-render', action='store_true', help='remove the dedicated frames/render-* folder after successful delivery')
    ap.add_argument('--theme', '--cover', dest='theme',
                    help='cover type (cover.py --list), default: the one given at prep, film.json cover.theme, or auto')
    ap.add_argument('--date', help='posting date YYYY-MM-DD for theme auto')
    ap.add_argument('--cover-style', choices=['chibi', 'papercraft'], help='override cover visual style')
    a = ap.parse_args()
    if a.theme:
        from core.covers import theme
        a.theme = theme(a.theme)
    scratch = REPO / 'tmp/studio'
    scratch.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix='paper-', dir=scratch) as temp:
        output = Path(a.out) if a.out else Path(temp)
        render = cleanup_folder(a, output) if a.clean_render else None
        companion = package(a, output)
        if a.out is None:
            publish(a, output)

    if render:
        try:
            shutil.rmtree(render)
        except OSError as error:
            print(f'cleanup pending: {render}: {error}', file=sys.stderr)
    if a.out:
        print(f'delivered -> {output}: video-giay.mp4, {companion}')


if __name__ == '__main__':
    main()
