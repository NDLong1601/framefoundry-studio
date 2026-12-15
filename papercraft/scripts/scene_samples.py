"""One shared 5 Hz pass for composition and motion. No video encoding."""
import argparse
import json
from pathlib import Path

FPS = 5
ACTORS = {'boy', 'girl'}
DECOR = {'displayStand', 'pedestal', 'banner', 'label', 'cart', 'badge'}


def targets(film, shot):
    props = film['props']
    cast = shot.get('cast', [p['id'] for p in props if p['type'] in ACTORS])
    item_ids = set(shot.get('items', [p['id'] for p in props if p.get('at') == shot.get('at')]))
    items = [p for p in props if p['id'] in item_ids
             and p['type'] not in ACTORS]
    focus = [p['id'] for p in items if p['type'] == 'product' or p.get('grasp')]
    if not cast and not focus:
        focus = [p['id'] for p in items if p['type'] not in DECOR] or [p['id'] for p in items]
    return list(dict.fromkeys(cast + focus))


def sample(path, film):
    from camera_audit import ROOT, browser_for, serve, sync_playwright
    port, _ = serve(str(ROOT), {})
    directory = path.resolve().parent.relative_to(ROOT).as_posix()
    shots = [dict(start=s['start'], end=s['end'], subjects=targets(film, s)) for s in film['shots']]
    with sync_playwright() as pw:
        browser = browser_for(pw)
        try:
            page = browser.new_page(viewport={'width': 180, 'height': 320})
            page.route('**/film.json', lambda route: route.fulfill(json=film))
            page.goto(f'http://127.0.0.1:{port}/{directory}/index.html?capture&size=180x320')
            page.wait_for_function('!!window.__papercraft?.ready', timeout=120000)
            js = Path(__file__).with_name('scene_samples.js').read_text(encoding='utf8')
            return page.evaluate(js, dict(shots=shots, fps=FPS, duration=film['duration']))
        finally:
            browser.close()


def cli(*checks):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('film', type=Path)
    args = parser.parse_args()
    film = json.loads(args.film.read_text(encoding='utf-8-sig'))
    frames = sample(args.film, film)
    issues = [issue for check in checks for issue in check(film, frames)]
    for issue in issues:
        print('  ' + issue)
    print(f'{args.film.parent.name}: {len(frames)} samples, {len(issues)} issues')
    return int(bool(issues))


if __name__ == '__main__':
    from motion_audit import audit as motion
    from composition_audit import audit as composition
    raise SystemExit(cli(motion, composition))
