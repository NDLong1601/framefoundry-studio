"""Check that every sign on screen can be read: not covered by another object, not too small.

Signs are props of type label, banner, cart and badge. Each one is sampled 10 times a second while it is visible:

- covered: rays from the camera across the sign hit something nearer than the sign (another sign's post, a product,
  furniture). Transparent pixels of cut-out images do not count. Reported when >= 5 % of the board is covered, or a
  thin strip crosses the text (most of one inner column of a 54 x 5 ray grid), for 0.4 s or longer: one hidden digit
  is enough to misread a price.
- too small: the sign never reaches --min-height px tall in a 1080x1920 frame while it is visible (cart: --min-cart).

    python -B papercraft/scripts/sign_audit.py papercraft/films/<ten>/film.json [more film.json ...]

Exit status 1 when a film has a problem. Run it with validate_film.py and camera_audit.py before rendering.
"""
import argparse
import json
from pathlib import Path

from camera_audit import ROOT, browser_for
from capture import serve
from playwright.sync_api import sync_playwright

SIGNS = ('label', 'banner', 'cart', 'badge')

SAMPLE = """async ({duration, fps, signs, limit}) => {
    const {Raycaster, Vector2, Vector3} = await import('three');
    const p = window.__papercraft, cam = p.camera, ray = new Raycaster();
    const roots = new Map();
    p.scene.traverse(n => { if (n.userData.filmPropId && signs[n.userData.filmPropId]) roots.set(n.userData.filmPropId, n); });
    const pixels = new Map();
    function alphaAt(material, uv) {
        // Cut-out cards discard pixels under alphaTest: a ray through them does not block anything.
        const map = material.map;
        if (!(material.alphaTest > 0) || !map?.image || !uv) return 1;
        let data = pixels.get(map);
        if (!data) {
            const img = map.image, w = img.width, h = img.height;
            const canvas = new OffscreenCanvas(w, h), ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            data = {w, h, rgba: ctx.getImageData(0, 0, w, h).data};
            pixels.set(map, data);
        }
        const q = uv.clone();
        map.transformUv(q);
        const x = Math.min(data.w - 1, Math.max(0, Math.floor(q.x * data.w)));
        const y = Math.min(data.h - 1, Math.max(0, Math.floor(q.y * data.h)));
        return data.rgba[(y * data.w + x) * 4 + 3] / 255;
    }
    function solid(hit) {
        const m = Array.isArray(hit.object.material) ? hit.object.material[0] : hit.object.material;
        if (!m || m.transparent || m.visible === false) return false;
        return alphaAt(m, hit.uv) >= (m.alphaTest || 0.01);
    }
    function shown(node) {
        for (let n = node; n; n = n.parent) if (!n.visible) return false;
        return true;
    }
    const COLS = 54, ROWS = 5;
    // Another surface within 1 cm of the board face fights it for the same pixels (z-fighting): count it as covering.
    const COPLANAR = 0.01;
    const report = {};
    for (const id of roots.keys()) report[id] = {type: signs[id].type, seen: 0, maxHeight: 0, covered: 0, clear: 0, worst: 0, run: 0, gap: 0, longest: 0, by: {}};
    p.restart(); p.step(0);
    const n = Math.ceil(duration * fps), pt = new Vector3();
    for (let i = 0; i < n; i++) {
        const t = i / fps;
        if (i) p.step(t + 1e-8 - p.time, 30);
        cam.updateMatrixWorld();
        const solids = [];
        p.scene.traverseVisible(o => { if (o.isMesh) solids.push(o); });
        for (const [id, root] of roots) {
            const r = report[id];
            if (!shown(root)) { r.run = 0; r.gap = 0; continue; }
            const own = [];
            root.traverseVisible(o => { if (o.isMesh) own.push(o); });
            let x0 = 1, x1 = -1, y0 = 1, y1 = -1, front = false;
            for (const mesh of own) {
                mesh.updateWorldMatrix(true, false);
                const pos = mesh.geometry.attributes.position;
                const step = Math.max(1, Math.floor(pos.count / 400));
                for (let j = 0; j < pos.count; j += step) {
                    pt.fromBufferAttribute(pos, j).applyMatrix4(mesh.matrixWorld).project(cam);
                    if (pt.z < -1 || pt.z > 1) continue;
                    front = true;
                    x0 = Math.min(x0, pt.x); x1 = Math.max(x1, pt.x); y0 = Math.min(y0, pt.y); y1 = Math.max(y1, pt.y);
                }
            }
            // Keep the board, drop the stick under it: the stick may sit behind a product on purpose.
            y0 = y1 - (y1 - y0) * signs[id].board;
            x0 = Math.max(x0, -1); x1 = Math.min(x1, 1); y0 = Math.max(y0, -1); y1 = Math.min(y1, 1);
            if (!front || x1 <= x0 || y1 <= y0) { r.run = 0; r.gap = 0; continue; }
            const height = (y1 - y0) / 2 * 1920;
            if (height < 8) { r.run = 0; r.gap = 0; continue; }
            r.seen++;
            r.maxHeight = Math.max(r.maxHeight, height);
            let total = 0, hidden = 0, slit = false;
            const blockers = {};
            // 54 columns: a post or a tree trunk only a letter wide still falls on a column.
            for (let gx = 0; gx < COLS; gx++) {
                let seenRows = 0, hiddenRows = 0;
                for (let gy = 0; gy < ROWS; gy++) {
                const ndc = new Vector2(x0 + (x1 - x0) * (gx + .5) / COLS, y0 + (y1 - y0) * (gy + .5) / ROWS);
                ray.setFromCamera(ndc, cam);
                const mine = ray.intersectObjects(own, false).find(solid);
                if (!mine) continue;
                total++;
                seenRows++;
                const other = ray.intersectObjects(solids, false)
                    .find(h => h.distance < mine.distance + COPLANAR && !own.includes(h.object) && solid(h));
                if (other) {
                    hidden++;
                    hiddenRows++;
                    let o = other.object;
                    while (o.parent && !o.userData.filmPropId) o = o.parent;
                    const name = o.userData.filmPropId || other.object.name || other.object.parent?.name || 'scene';
                    blockers[name] = (blockers[name] || 0) + 1;
                }
                }
                // A thin occluder crossing the text: most of one inner column is hidden.
                if (gx >= 3 && gx < COLS - 3 && seenRows >= 3 && hiddenRows >= 0.7 * seenRows) slit = true;
            }
            const part = total ? hidden / total : 0;
            if (window.__signTrace) window.__signTrace.push([id, +t.toFixed(2), +part.toFixed(3), Math.round(height), Object.keys(blockers).join('+')]);
            // Wholly behind something (rising from or sinking behind a product, seen from the next station):
            // nobody can misread it there.
            if (part >= 0.95) { r.run = 0; r.gap = 0; continue; }
            r.worst = Math.max(r.worst, part);
            if (part < limit && !slit) r.clear++;
            if (slit) r.slit = true;
            if (part >= limit || slit) {
                r.covered++;
                // A clear sample between two covered ones is flicker, not a clear view: the run goes on.
                r.run += r.gap + 1;
                r.gap = 0;
                if (r.run > r.longest) { r.longest = r.run; r.at = t - (r.run - 1) / fps; }
                for (const [k, v] of Object.entries(blockers)) r.by[k] = (r.by[k] || 0) + v;
            } else if (r.run && !r.gap) r.gap = 1;
            else { r.run = 0; r.gap = 0; }
        }
    }
    return report;
}"""


def board(p):
    """Share of the sign's height taken by the board above its stick (layouts from kit/film.js)."""
    kind = p['type']
    if kind == 'label' and '|' not in str(p.get('text', '')) and p.get('style') != 'banner':
        h = p.get('size', 0.68) * 1.8
        return h / (p.get('high', 3.8) + h)
    if kind == 'cart':
        hh = max(p.get('h', 2.15), 1.7)
        y0 = 2.4 if p.get('stick') is not False else (0.56 if p.get('pointer') == 'downLeft' else 0.08)
        return hh / (y0 + hh)
    if kind == 'badge' and p.get('stick') is not False:
        return 4.7 / 7.35
    return 1.0


def check(report, fps, min_height, min_cart):
    problems = []
    for sign, r in report.items():
        if not r['seen']:
            continue
        floor = min_cart if r['type'] == 'cart' else min_height
        if not r['clear']:
            problems.append(f'{sign} ({r["type"]}) is never clearly visible')
            continue
        if r['maxHeight'] < floor:
            problems.append(f'{sign} ({r["type"]}) at most {r["maxHeight"]:.0f} px tall, needs {floor} px')
        if r['longest'] / fps >= 0.4:
            by = ', '.join(sorted(r['by'], key=r['by'].get, reverse=True)[:3])
            how = f'{r["worst"]:.0%} covered' + (', a strip through the text' if r.get('slit') else '')
            problems.append(f'{sign} ({r["type"]}) {how} for {r["longest"] / fps:.1f} s '
                            f'from {r["at"]:.1f} s by {by}')
    return problems


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('film', nargs='+', type=Path)
    ap.add_argument('--fps', type=int, default=10)
    ap.add_argument('--min-height', type=int, default=90, help='label, banner, badge: px in a 1080x1920 frame')
    ap.add_argument('--min-cart', type=int, default=110, help='cart card: px in a 1080x1920 frame')
    ap.add_argument('--covered', type=float, default=0.05, help='share of the board that counts as covered')
    ap.add_argument('--trace', action='store_true', help='print coverage and height of every sample')
    a = ap.parse_args()
    port, _ = serve(str(ROOT), {})
    ok = True
    with sync_playwright() as pw:
        browser = browser_for(pw)
        for file in a.film:
            film = json.loads(file.read_text(encoding='utf-8-sig'))
            signs = {p['id']: {'type': p['type'], 'board': board(p)} for p in film['props'] if p.get('type') in SIGNS}
            page = browser.new_page(viewport={'width': 180, 'height': 320})
            try:
                page.add_init_script("window.addEventListener('error', e=>window.filmError=e.message);"
                                     "window.addEventListener('unhandledrejection',e=>window.filmError=String(e.reason));")
                directory = file.resolve().parent.relative_to(ROOT).as_posix()
                page.route('**/film.json', lambda route, *, data=film: route.fulfill(json=data))
                page.goto(f'http://127.0.0.1:{port}/{directory}/index.html?capture&size=180x320')
                page.wait_for_function('window.filmError || !!window.__papercraft?.ready', timeout=90000)
                error = page.evaluate('window.filmError')
                if error:
                    raise ValueError(f'{file}: {error}')
                if a.trace:
                    page.evaluate('window.__signTrace = []')
                report = page.evaluate(SAMPLE, {'duration': film['duration'], 'fps': a.fps, 'signs': signs,
                                                'limit': a.covered})
                if a.trace:
                    for row in page.evaluate('window.__signTrace'):
                        print('   ', *row)
            finally:
                page.close()
            problems = check(report, a.fps, a.min_height, a.min_cart)
            print(f'{file.parent.name}: {len(signs)} signs, ' + ('OK' if not problems else f'{len(problems)} problems'))
            for line in problems:
                print('  ' + line)
            ok &= not problems
        browser.close()
    return ok


if __name__ == '__main__':
    raise SystemExit(0 if main() else 1)
