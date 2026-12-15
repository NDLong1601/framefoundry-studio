"""Find places where a paper actor passes through something solid.

Samples at 10 Hz. Hand contacts are reported even for one sample, other issues from 0.2 s.

- hand: probes on fingers, palms and forearms intersect the held item, including its owner.
- pose: excessive wrist bend, outward idle palms, static wave or unclear downward point.

- body: a hand or forearm sinks into the actor's own shirt (arms folded, an item held to the chest).
- actor: two actors stand inside each other, or one actor's hand or forearm goes through another actor's shirt.
- head: two heads overlap.
- held: another actor's hand or forearm goes through an item someone is holding.
- prop: a hand, forearm, chest, hip or knee is inside anything else solid: a set piece (table, counter, vanity,
  display), furniture or a wall of the world, the ground.

    python -B papercraft/scripts/clip_audit.py papercraft/films/<ten>/film.json [more film.json ...]

Exit status 1 when a film has a clip. Run it with camera_audit.py and sign_audit.py before rendering.
"""
import argparse
import json
from pathlib import Path

from camera_audit import ROOT, browser_for
from capture import serve
from playwright.sync_api import sync_playwright

ACTORS = ('girl', 'boy')
SIGNS = ('label', 'banner', 'cart', 'badge')

SAMPLE = """async ({duration, fps, flat, cast, poses=[], productIds=[]}) => {
    const {Box3, DoubleSide, Matrix4, Raycaster, Vector3} = await import('three');
    const p = window.__papercraft, ray = new Raycaster();
    if (poses.some(a=>a.gesture)) {
        const {expandActs} = await import('/kit/acting.js');
        poses = expandActs(poses,true);
    }
    // HAND_AUDIT
    const actors = [], held = [], signs = [], products = [];
    p.scene.traverse(n => {
        // The film's cast only (girl and boy props). World residents such as a cook holding
        // a ladle are posed by the engine; they count as solid scenery for the cast.
        if (n.userData.actor && cast.includes(n.name.slice(6))) actors.push({id: n.name.slice(6), root: n, a: n.userData.actor});
        if (n.userData.filmPropId && flat.includes(n.userData.filmPropId)) signs.push(n);
        if (n.userData.grasp) held.push(n);
        if (productIds.includes(n.userData.filmPropId)) products.push(n);
    });
    // Inside tests cast rays from the point; back faces must count, so every material is two-sided here.
    p.scene.traverse(n => { if (n.isMesh) for (const m of [].concat(n.material)) if (m) m.side = DoubleSide; });
    const shown = n => { for (; n; n = n.parent) if (!n.visible) return false; return true; };
    const owner = n => { for (; n; n = n.parent) if (n.userData.filmPropId) return n.userData.filmPropId; return null; };
    // Shirt of every actor in torso space (kit/actor.js): x ±0.51, y 0.97–2.06, z ±0.263. Palms are 0.16 thick.
    const SHIRT = {x: 0.51, low: 0.97, high: 2.06, z: 0.263};
    const inShirt = (q, m) => Math.abs(q.x) < SHIRT.x + m && q.y > SHIRT.low - m && q.y < SHIRT.high + m
        && Math.abs(q.z) < SHIRT.z + m;
    const inv = new Matrix4(), q = new Vector3(), a = new Vector3(), b = new Vector3(), up = new Vector3(0, 1, 0),
        downDir = new Vector3(0, -1, 0), box = new Box3(), normal = new Vector3();
    function local(point, torso) { return q.copy(point).applyMatrix4(inv.copy(torso.matrixWorld).invert()); }
    let last = null;
    function exits(point, dir, meshes) {
        ray.set(point, dir);
        ray.far = 6;
        const hit = last = ray.intersectObjects(meshes, false)[0];
        if (!hit || !hit.face) return false;
        normal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld);
        return normal.dot(dir) > 0;
    }
    const report = {};
    function mark(key, kind, who, other, t, on, depth) {
        const r = report[key] ??= {kind, who, other, run: 0, longest: 0, at: 0, depth: 0};
        if (on) {
            r.run++;
            r.depth = Math.max(r.depth, depth);
            if (r.run > r.longest) { r.longest = r.run; r.at = t - (r.run - 1) / fps; }
        } else r.run = 0;
    }
    p.restart(); p.step(0);
    const n = Math.ceil(duration * fps);
    for (let i = 0; i < n; i++) {
        const t = i / fps;
        if (i) p.step(t + 1e-8 - p.time, 30);
        p.scene.updateMatrixWorld(true);
        const live = actors.filter(x => shown(x.root));
        // Solid scenery this frame: opaque meshes outside the actors, the signs and the held items.
        const skip = new Set();
        for (const x of actors) x.root.traverse(o => skip.add(o));
        for (const item of held) item.traverse(o => skip.add(o));
        for (const s of signs) s.traverse(o => skip.add(o));
        const scenery = [];
        p.scene.traverseVisible(o => {
            if (!o.isMesh || skip.has(o)) return;
            const m = Array.isArray(o.material) ? o.material[0] : o.material;
            if (m && !m.transparent && m.visible !== false) scenery.push(o);
        });
        const seen = new Set();
        const on = (key, kind, who, other, depth) => { seen.add(key); mark(key, kind, who, other, t, true, depth); };
        // Points that can poke through: both hands and the middle of both forearms.
        for (const x of live) {
            x.points = [];
            for (const [k, limb] of x.a.limbs.entries()) {
                const hand = limb.hand.getWorldPosition(new Vector3()), elbow = limb.fore.getWorldPosition(new Vector3());
                x.points.push([k ? 'right hand' : 'left hand', hand], [k ? 'right forearm' : 'left forearm', elbow.lerp(hand, 0.5)]);
            }
            x.head = x.a.head.getWorldPosition(new Vector3());
            x.headR = 0.8 * x.a.head.getWorldScale(new Vector3()).x * x.root.getWorldScale(new Vector3()).x;
        }
        for (const x of live) {
            // Own body: the centre of a hand or forearm deeper than half a palm inside the shirt.
            for (const [part, pt] of x.points) {
                const l = local(pt, x.a.torso);
                if (inShirt(l, 0.08)) on(`body|${x.id}|${part}`, 'body', x.id, part, SHIRT.z + 0.16 - Math.abs(l.z));
            }
            for (const y of live) {
                if (y === x) continue;
                for (const [part, pt] of x.points) {
                    const l = local(pt, y.a.torso);
                    if (inShirt(l, 0.08)) on(`actor|${x.id}|${y.id}`, 'actor', x.id, `${part} in ${y.id}`, 0);
                }
                if (x.id < y.id) {
                    // Torso core of y inside x: stand-ins too close together.
                    for (const [cx, cy] of [[0, 1.5], [0.3, 1.3], [-0.3, 1.3], [0.3, 1.8], [-0.3, 1.8]]) {
                        a.set(cx, cy, 0).applyMatrix4(y.a.torso.matrixWorld);
                        if (inShirt(local(a, x.a.torso), -0.05)) on(`actor|${y.id}|${x.id}`, 'actor', y.id, `body in ${x.id}`, 0);
                    }
                    const gap = x.head.distanceTo(y.head), reach = 0.8 * (x.headR + y.headR);
                    if (gap < reach) on(`head|${x.id}|${y.id}`, 'head', x.id, y.id, reach - gap);
                }
            }
            if (poses.length) inspectPose(x,t,on);
            // Probe both hands against carried objects and static product cards.
            for (const item of products) {
                if (!shown(item) || item.userData.grasp) continue;
                const name = item.userData.filmPropId;
                for (const part of inspectHands(x,item))
                    on('hand|'+x.id+'|'+name+'|'+part, 'hand', x.id, part+' in '+name, 0);
            }
            for (const item of held) {
                if (!shown(item)) continue;
                const name = owner(item) ?? item.name;
                for (const part of inspectHands(x,item))
                    on('hand|'+x.id+'|'+name+'|'+part, 'hand', x.id, part+' in '+name, 0);
                if (item.userData.grasp.by === x.id) continue;
                box.setFromObject(item, false).expandByScalar(-0.04);
                if (box.isEmpty()) continue;
                for (const [part, pt] of x.points)
                    if (box.containsPoint(pt)) on(`held|${x.id}|${owner(item) ?? item.name}`, 'held', x.id, `${part} in ${owner(item) ?? item.name}`, 0);
            }
            // Everything else that is solid: set pieces, furniture and walls of the world, the ground.
            const body = [...x.points];
            body.push(['chest', a.set(0, 1.6, 0).applyMatrix4(x.a.torso.matrixWorld).clone()]);
            body.push(['hips', a.set(0, 1.1, 0).applyMatrix4(x.a.torso.matrixWorld).clone()]);
            for (const [k, limb] of x.a.limbs.entries()) body.push([k ? 'right knee' : 'left knee', limb.shin.getWorldPosition(new Vector3())]);
            for (const [part, pt] of body) {
                if (!exits(pt, up, scenery)) continue;
                if (!exits(pt, downDir, scenery)) continue;
                const what = owner(last.object) ?? (last.object.parent?.name || last.object.name || 'scene');
                on(`prop|${x.id}|${what}|${part}`, 'prop', x.id, `${part} in ${what}`, 0);
            }
        }
        for (const [key, r] of Object.entries(report)) if (!seen.has(key)) r.run = 0;
    }
    return report;
}""".replace('// HAND_AUDIT', Path(__file__).with_name('hand_audit.js').read_text(encoding='utf8'))


def check(report, fps, shortest):
    problems = []
    for r in sorted(report.values(), key=lambda r: (r['at'], r['kind'])):
        if r['kind'] != 'hand' and r['longest'] / fps < shortest:
            continue
        depth = f', {r["depth"]:.2f} deep' if r['depth'] else ''
        problems.append(f'{r["kind"]:5} {r["who"]}: {r["other"]} for {r["longest"] / fps:.1f} s from {r["at"]:.1f} s{depth}')
    return problems


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('film', nargs='+', type=Path)
    ap.add_argument('--fps', type=int, default=10)
    ap.add_argument('--shortest', type=float, default=0.2, help='seconds a clip must last to be reported')
    a = ap.parse_args()
    port, _ = serve(str(ROOT), {})
    ok = True
    with sync_playwright() as pw:
        browser = browser_for(pw)
        for file in a.film:
            film = json.loads(file.read_text(encoding='utf-8-sig'))
            flat = [p['id'] for p in film['props'] if p.get('type') in SIGNS]
            page = browser.new_page(viewport={'width': 180, 'height': 320})
            try:
                page.add_init_script("window.addEventListener('error', e=>window.filmError=e.message);"
                                     "window.addEventListener('unhandledrejection',e=>window.filmError=String(e.reason));")
                directory = file.resolve().parent.relative_to(ROOT).as_posix()
                page.route('**/film.json', lambda route, *, data=film: route.fulfill(json=data))
                page.goto(f'http://127.0.0.1:{port}/{directory}/index.html?capture&size=180x320')
                page.wait_for_function('window.filmError || !!window.__papercraft?.ready', timeout=120000)
                error = page.evaluate('window.filmError')
                if error:
                    raise ValueError(f'{file}: {error}')
                poses = film.get('acts', []) if film.get('handMotion') else []
                products = [p['id'] for p in film['props'] if p['type'] == 'product'] if film.get('handMotion') else []
                report = page.evaluate(SAMPLE, {'poses': poses, 'productIds': products, 'duration': film['duration'], 'fps': a.fps, 'flat': flat,
                                                       'cast': [p['id'] for p in film['props'] if p.get('type') in ACTORS]})
            finally:
                page.close()
            problems = check(report, a.fps, a.shortest)
            print(f'{file.parent.name}: ' + ('OK' if not problems else f'{len(problems)} clips'))
            for line in problems:
                print('  ' + line)
            ok &= not problems
        browser.close()
    return ok


if __name__ == '__main__':
    raise SystemExit(0 if main() else 1)
