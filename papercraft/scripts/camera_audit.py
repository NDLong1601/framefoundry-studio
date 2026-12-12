"""Sample the actual camera, actor poses and lens in a local papercraft film."""
import argparse
import json
import math
import os
from pathlib import Path

from capture import serve
from playwright.sync_api import sync_playwright, Error

ROOT = Path(__file__).resolve().parents[1]

# p.step accepts elapsed seconds. Sampling a compiled, static path would miss
# jumps caused by a subject moving or a camera switching its tracking target.
SAMPLE = """async ({duration, fps, cuts, reveals}) => {
    const {Raycaster} = await import('three');
    const ray=new Raycaster();
    const p = window.__papercraft, c=p.camera;
    const read = () => {
        const focus=p.post.focus.clone().project(c);
        const v=p.target.clone().sub(c.position);
        return {pos:c.position.clone(), dir:v.clone().normalize(), dist:v.length(),
                focus:[(focus.x+1)/2,(1-focus.y)/2,focus.z], point:p.post.focus.clone()};
    };
    p.restart(); p.step(0);
    const n=Math.ceil(duration*fps), issues=[], trace=[];
    let prior, maxTravel=0, maxAngle=0, maxZoom=0;
    for(let i=0;i<n;i++){
        const t=i/fps;
        if(i)p.step(t+1e-8-p.time,fps);
        const a=read();
        trace.push(a);
        // An object well in front of the focal point can mask a face even
        // with a perfectly smooth path. Ignore intentional opening facades.
        if(!reveals.some(([start,end])=>t>=start && t<end)){
            const delta=a.point.clone().sub(c.position);
            ray.far=delta.length()*.68;
            ray.set(c.position,delta.normalize());
            ray.near=c.near/Math.max(.001,delta.dot(a.dir));
            const objects=[];
            p.scene.traverseVisible(n=>{
                if(n.isMesh && !n.material?.transparent)objects.push(n);
            });
            const hit=ray.intersectObjects(objects,false)[0];
            if(hit)issues.push([i,"foreground across focus",hit.object.parent.name]);
        }
        if(![...a.pos.toArray(),...a.dir.toArray(),a.dist,...a.focus].every(Number.isFinite)
            || a.dist<.01)issues.push([i,"invalid transform"]);
        if(a.focus[2]<-1||a.focus[2]>1)issues.push([i,"focus outside clipping planes"]);
        if(Math.abs(a.focus[0]-.5)>.5 || Math.abs(a.focus[1]-.5)>.5)issues.push([i,"focus outside image"]);
        if(prior && !cuts.includes(i)){
            const travel=a.pos.distanceTo(prior.pos)/prior.dist, turn=a.dir.angleTo(prior.dir)*180/Math.PI;
            const zoom=Math.abs(Math.log(a.dist/prior.dist));
            maxTravel=Math.max(maxTravel,travel); maxAngle=Math.max(maxAngle,turn); maxZoom=Math.max(maxZoom,zoom);
            if(travel>.1 || turn>4 || zoom>.09)issues.push([i,"abrupt motion",travel,turn,zoom]);
        }
        prior=a;
    }
    for(const fraction of [.21,.53,.84,.97]){
        const frame=Math.floor(n*fraction), a=trace[frame];
        p.restart(); p.step(0); p.step(frame/fps+1e-8,60);
        const other=read();
        if(a.pos.distanceTo(other.pos)>1e-4 || a.dir.distanceTo(other.dir)>1e-4 ||
           a.point.distanceTo(other.point)>1e-4)issues.push([frame,"restart drift"]);
    }
    return {frames:n, cuts, maxTravel, maxAngle, maxZoom, issueCount:issues.length, issues:issues.slice(0,12)};
}"""


def audit(page, film):
    cuts = []
    for i, shot in enumerate(film['shots']):
        if i and not shot.get('continuous'):
            cuts.append(shot['start'])
        cuts.extend(shot['start'] + key['t'] for key in shot.get('camera', []) if key.get('cut'))
    reveals = [(s['start'], s['start']+s['reveal']) for s in film['shots'] if s.get('reveal')]
    return page.evaluate(SAMPLE, dict(duration=film['duration'], fps=30, reveals=reveals,
                         cuts=[math.ceil(round(t*30, 6)) for t in cuts]))


def browser_for(pw):
    args = ['--enable-gpu', '--ignore-gpu-blocklist']
    if os.name == 'nt':
        args.append('--use-angle=d3d11')
    if os.getenv('PAPERCRAFT_ADAPTER_LUID'):
        args.append('--use-adapter-luid=' + os.environ['PAPERCRAFT_ADAPTER_LUID'])
    if os.getenv('PAPERCRAFT_SWIFTSHADER'):
        args.extend(['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    try:
        return pw.chromium.launch(channel='chrome', args=args)
    except Error:
        return pw.chromium.launch(args=args)


def review(files):
    port, _ = serve(str(ROOT), {})
    ok = True
    with sync_playwright() as pw:
        browser = browser_for(pw)
        for file in files:
            film = json.loads(file.read_text(encoding='utf-8-sig'))
            page = browser.new_page(viewport={'width': 180, 'height': 320})
            try:
                page.add_init_script("window.addEventListener('error', e=>window.filmError=e.message);"
                                     "window.addEventListener('unhandledrejection',e=>window.filmError=String(e.reason));")
                directory = file.resolve().parent.relative_to(ROOT).as_posix()
                page.route('**/film.json', lambda route: route.fulfill(json=film))
                page.goto(f'http://127.0.0.1:{port}/{directory}/index.html?capture&size=180x320')
                page.wait_for_function('window.filmError || !!window.__papercraft?.ready', timeout=45000)
                error = page.evaluate('window.filmError')
                if error:
                    raise ValueError(f'{file}: {error}')
                report = audit(page, film)
                print(file.parent.name, json.dumps(report), flush=True)
                ok &= not report['issueCount']
            finally:
                page.close()
        browser.close()
    return ok


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('film', nargs='+', type=Path)
    raise SystemExit(0 if review(parser.parse_args().film) else 1)
