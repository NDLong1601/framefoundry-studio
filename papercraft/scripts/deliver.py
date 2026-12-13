"""Package the MP4 with one cover, or a plain-text SRT when --srt is set."""
import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from delivery_paths import PROJECTS_ROOT, project_dir, reserve_delivery_dir


def make_cover(a, F, destination):
    import cover as C

    ups = {p: e['t'] for e in F['events'] for p in e.get('up', [])}
    downs = {p: e['t'] for e in F['events'] for p in e.get('down', [])}
    big_prod_ids = [p['id'] for p in F['props'] if p['type'] == 'product' and p.get('height', 8) > 5]
    prod = [ups[pid] for pid in big_prod_ids if pid in ups]
    cv = F.get('cover', {})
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
    char_gloves = bool(cv.get('charGloves') or any(p.get('gloves') for p in F.get('props', [])))
    with TemporaryDirectory(prefix='paper-cover-') as temp:
        still = Path(temp) / 'frame.jpg'
        subprocess.run([
            'ffmpeg', '-v', 'error', '-y', '-ss', f'{bg_t:.2f}', '-i', a.video,
            '-frames:v', '1', '-q:v', '2', still,
        ], check=True)
        C.make(
            still, title, sub, key, str(destination),
            cv.get('badge'), cv.get('ribbon'), product=prod_arg,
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


def package(a, output):
    companion = 'phu-de.srt' if a.srt else 'anh-bia.jpg'
    output.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix='.delivery-', dir=output) as temp:
        stage = Path(temp)
        video = stage / 'video-giay.mp4'
        shutil.copyfile(a.video, video)
        probe = subprocess.run([
            'ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type', '-of', 'json', video,
        ], check=True, capture_output=True, text=True)
        streams = {stream['codec_type'] for stream in json.loads(probe.stdout)['streams']}
        if not {'video', 'audio'} <= streams:
            raise ValueError('video-giay.mp4 needs both audio and video streams')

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


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('film')
    ap.add_argument('video')
    ap.add_argument('timeline')
    ap.add_argument('out', nargs='?', help=f'explicit output directory (default: {PROJECTS_ROOT}/<project>/outputs)')
    ap.add_argument('--srt', action='store_true', help='deliver plain-text subtitles instead of a cover')
    ap.add_argument('--clean-render', action='store_true', help='remove the dedicated frames/render-* folder after successful delivery')
    ap.add_argument('--theme', help='cover theme (cover.py --list), default film.json cover.theme or auto')
    ap.add_argument('--date', help='posting date YYYY-MM-DD for theme auto')
    ap.add_argument('--cover-style', choices=['chibi', 'papercraft'], help='override cover visual style')
    a = ap.parse_args()
    output = Path(a.out) if a.out else reserve_delivery_dir(project_dir(a.film, a.timeline))
    try:
        render = cleanup_folder(a, output) if a.clean_render else None
        companion = package(a, output)
    except BaseException:
        if a.out is None:
            shutil.rmtree(output)
        raise

    if render:
        try:
            shutil.rmtree(render)
        except OSError as error:
            print(f'cleanup pending: {render}: {error}', file=sys.stderr)
    print(f'delivered -> {output}: video-giay.mp4, {companion}')


if __name__ == '__main__':
    main()
