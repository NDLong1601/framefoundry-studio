#!/usr/bin/env python3
"""One command for steps 4-6: compile story.json, validate, then camera, sign, clip, motion, composition and voice audits.

    python -B papercraft/scripts/check.py <ten> [<ten> ...] [--no-build] [--legacy] [--serial]

<ten> is a film folder name (papercraft/films/<ten>) or a path to its film.json. The timeline is
projects/papercraft/<ten>/timeline.json (or the old projects/<ten>/), else films/<ten>/timeline.json.

Prints only what needs fixing: ERROR and WARN lines from validate_film, and each problem the audits
report, with its time. A clean film prints one line. The visual audits run concurrently (one browser
per pass, motion and composition share one); --serial runs them one after another on a slow machine. Exit code 1 when anything must be fixed
(an ERROR, an audit problem, or a hook, world or acting warning).

--no-build   check film.json as it is (do not compile story.json first)
--legacy     an old film: skip scene and voice audits, no --require-world, and hook/world/acting warnings do not fail the check
"""
import argparse
import json
import os
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from delivery_paths import job_dir

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
REPO = ROOT.parent
MUST_FIX = ('hook', 'world', 'acting')


def locate(arg):
    path = Path(arg)
    if path.suffix == '.json':
        film = path
    elif path.is_dir():
        film = path / 'film.json'
    else:
        film = ROOT / 'films' / arg / 'film.json'
    folder = film.parent
    timeline = next((p for p in (job_dir(folder.name) / 'timeline.json', folder / 'timeline.json')
                     if p.exists()), None)
    return folder.name, film, timeline


def run(script, *args):
    env = dict(os.environ, PYTHONUTF8='1')
    proc = subprocess.run([sys.executable, '-B', str(HERE / script), *map(str, args)], cwd=REPO, env=env,
                          capture_output=True, text=True, encoding='utf-8', errors='replace')
    return proc.returncode, proc.stdout, proc.stderr


def tail(err, lines=6):
    return [line for line in err.strip().splitlines()[-lines:]]


def camera(film):
    code, out, err = run('camera_audit.py', film)
    problems = []
    for line in out.splitlines():
        name, _, data = line.partition(' ')
        if not data.startswith('{'):
            continue
        report = json.loads(data)
        for issue in report.get('issues', []):
            frame, kind, *rest = issue
            detail = ' '.join(f'{x:.3f}' if isinstance(x, float) else str(x) for x in rest)
            problems.append(f'{frame / 30:5.1f} s  {kind} {detail}'.rstrip())
        more = report.get('issueCount', 0) - len(report.get('issues', []))
        if more > 0:
            problems.append(f'... {more} more (python -B papercraft/scripts/camera_audit.py {film})')
    if code and not problems:
        problems = ['camera_audit failed:'] + tail(err)
    return problems


def listed(script, film, *args):
    code, out, err = run(script, film, *args)
    problems = [line.strip() for line in out.splitlines() if line.startswith('  ')]
    if code and not problems:
        problems = [f'{script} failed:'] + tail(err)
    return problems


def check(arg, a):
    name, film, timeline = locate(arg)
    print(f'== {name}')
    if not film.parent.exists():
        print(f'  ERROR: no folder {film.parent}')
        return False
    story = film.parent / 'story.json'
    if not a.no_build and story.exists():
        if timeline is None:
            print('  ERROR: no timeline.json for story.py')
            return False
        code, _, err = run('story.py', story, timeline, film)
        if code:
            print('  ERROR: story.py: ' + (tail(err, 1) or ['failed'])[0])
            return False

    args = [film] + (['--timeline', timeline] if timeline else []) + ([] if a.legacy else ['--require-world'])
    code, out, err = run('validate_film.py', *args)
    lines = [line.strip() for line in out.splitlines() if line.strip().startswith(('WARN', 'ERROR'))]
    if code and not lines:
        lines = ['ERROR: validate_film failed'] + tail(err)
    errors = [line for line in lines if line.startswith('ERROR')]
    must = [line for line in lines if line.startswith('WARN') and not a.legacy
            and line.split(':', 1)[1].strip().split(':')[0] in MUST_FIX and 'suggestion' not in line]
    for line in lines:
        print('  ' + line)
    if errors:
        print('  (audits skipped until validate has no ERROR)')
        return False

    jobs = {'camera': lambda: camera(film), 'sign': lambda: listed('sign_audit.py', film),
            'clip': lambda: listed('clip_audit.py', film)}
    if not a.legacy:
        jobs['scene'] = lambda: listed('scene_samples.py', film)
        if timeline:
            jobs['voice'] = lambda: listed('voice_action_audit.py', film, '--timeline', timeline)
        else:
            config = json.loads(film.read_text(encoding='utf-8-sig'))
            if config.get('timeline'):
                jobs['voice'] = lambda: listed('voice_action_audit.py', film)
            else:
                print('  WARN: voice audit skipped: no timeline.json')
    if a.serial:
        found = {key: job() for key, job in jobs.items()}
    else:
        with ThreadPoolExecutor(min(3, len(jobs))) as pool:
            futures = {key: pool.submit(job) for key, job in jobs.items()}
            found = {key: f.result() for key, f in futures.items()}
    for key, problems in found.items():
        for line in problems:
            print(f'  {key:6} {line}')
    audits = sum(len(p) for p in found.values())
    ok = not (must or audits)
    print(f'  {"OK" if ok else "FIX"}: {len(errors)} errors, {len(lines) - len(errors)} warnings '
          f'({len(must)} must fix), {audits} audit problems')
    return ok


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('film', nargs='+')
    ap.add_argument('--no-build', action='store_true')
    ap.add_argument('--legacy', action='store_true')
    ap.add_argument('--serial', action='store_true')
    a = ap.parse_args()
    results = [check(f, a) for f in a.film]
    return all(results)


if __name__ == '__main__':
    raise SystemExit(0 if main() else 1)
