"""Sample the actual camera, actor poses and lens in a local papercraft film."""
import argparse
import json
import math
import os
from pathlib import Path

from capture import serve
from playwright.sync_api import Error, sync_playwright

ROOT = Path(__file__).resolve().parents[1]

# p.step accepts elapsed seconds. Sampling a compiled, static path would miss
# jumps caused by a subject moving or a camera switching its tracking target.
SAMPLE = """async ({duration, fps, cuts, reveals, matches}) => {
    const {Raycaster,Vector3} = await import('three');
    const ray=new Raycaster();
    const p = window.__papercraft, c=p.camera;
    const joints=new Map(), cells=[], held=[], contacts={}, bounds={}, props=new Map();
    p.scene.traverse(n=>{
        if(n.userData.filmPropId)props.set(n.userData.filmPropId,n);
        if(n.userData.grasp)held.push(n);
        if(n.userData.cameraId)joints.set(n.userData.cameraId,n);
        if(n.userData.cells)for(const cell of n.userData.cells.values()){
            if(cell.opening.by)cells.push(cell);
        }
        if(n.userData.charm){
            let parent=n;
            while(parent && !parent.userData.filmPropId)parent=parent.parent;
            if(parent)joints.set('charm:'+parent.userData.filmPropId,n);
        }
    });
    function measure(i,id,a,b){
        const error=a.distanceTo(b);
        const stats=contacts[id]??={frames:0,miss:0};
        stats.frames++;
        stats.miss=Math.max(stats.miss,error);
        if(!Number.isFinite(error)||error>.012)issues.push([i,'missed contact',id,error]);
    }
    function frameBounds(key,subject){
        // Measure projected vertices, not just the attachment point.
        const area=bounds[key]??={bottom:0,top:1,left:1,right:0};
        const pt=new Vector3();
        subject.traverseVisible(n=>{
            if(!n.isMesh)return;
            n.updateWorldMatrix(true,false);
            const attr=n.geometry.attributes.position;
            for(let j=0;j<attr.count;j++){
                pt.fromBufferAttribute(attr,j).applyMatrix4(n.matrixWorld).project(c);
                const x=(1+pt.x)/2,y=(1-pt.y)/2;
                area.left=Math.min(area.left,x);
                area.right=Math.max(area.right,x);
                area.top=Math.min(area.top,y);
                area.bottom=Math.max(area.bottom,y);
            }
        });
    }
    function checkHands(t,i){
        const V=(...args)=>new Vector3(...args);
        for(const root of held){
            const g=root.userData.grasp, key=root.userData.filmPropId+':grasp';
            if(t<(g.carried?g.take:g.take-.017) || t>g.put+.017)continue;
            const palm=joints.get('hand'+g.hand+':'+g.by).getWorldPosition(V());
            measure(i,key,palm,root.localToWorld(V(...g.anchor)));
            if(!g.carried && g.take>0 && Math.abs(t-g.take)<=.017 || Math.abs(t-g.put)<=.017){
                const rest=root.userData.graspRest;
                const target=t<g.put-.1?rest.start:rest.end;
                measure(i,key+':rest',palm,target.clone().add(V(...g.anchor).applyQuaternion(rest.rotation)));
            }
            frameBounds(key,root);
        }
        for(const {opening:o,knob,toy} of cells){
            const hand=id=>joints.get('hand'+o.hand+':'+id).getWorldPosition(V());
            for(const start of [o.t,o.close]){
                if(t>=start && t<start+.56){
                    const palm=joints.get('hand'+o.hand+':'+o.by);
                    const key=o.by+':door'+o.day;
                    measure(i,key,palm.localToWorld(V(0,0,-.081)),knob.getWorldPosition(V()));
                    frameBounds(key,palm);
                }
            }
            const k=o.carry;
            if(!k)continue;
            const mount=joints.get('charm:'+k.item);
            const swing=mount.userData.charm.swing;
            if(t>=k.take && t<k.place){
                measure(i,k.item+':carry',hand(t<k.cut?o.by:k.to),swing.getWorldPosition(V()));
                frameBounds(k.item,mount.userData.charm.toy);
            }
            if(Math.abs(t-k.take)<=.017)
                measure(i,k.item+':pick',hand(o.by),toy.localToWorld(V(0,.53,.47)));
            if(Math.abs(t-k.place)<=.017)
                measure(i,k.item+':hang',hand(k.to),mount.getWorldPosition(V()));
        }
    }
    const read = () => {
        const focus=p.post.focus.clone().project(c);
        const v=p.target.clone().sub(c.position);
        return {pos:c.position.clone(), dir:v.clone().normalize(), rotation:c.quaternion.clone(), dist:v.length(),
                focus:[(focus.x+1)/2,(1-focus.y)/2,focus.z], point:p.post.focus.clone()};
    };
    p.restart(); p.step(0);
    const n=Math.ceil(duration*fps), issues=[], trace=[];
    let prior, maxTravel=0, maxAngle=0, maxZoom=0;
    for(let i=0;i<n;i++){
        const t=i/fps;
        if(i)p.step(t+1e-8-p.time,fps);
        if(cells.length || held.length)checkHands(t,i);
        for(const m of matches){
            if(m.keep && i>=m.frame && t<m.end){
                const k=m.keep, box=joints.get('exchange:'+k.exchange);
                if(!box?.visible){issues.push([i,'lost parcel',k.exchange]);continue;}
                if(t<m.start+k.put){
                    const hand=joints.get((k.reverse?'handR:':'handL:')+m.to.split(':')[1]);
                    measure(i,k.exchange+':carry',hand.getWorldPosition(new Vector3()),
                            box.localToWorld(new Vector3(k.reverse?-.51:.51,0,.321)));
                }else{
                    const seat=props.get(k.surface).getObjectByName('stool');
                    measure(i,k.exchange+':rest',box.localToWorld(new Vector3(0,-.392,0)),
                            seat.localToWorld(new Vector3(0,1.031,0)));
                }
            }
            if(i!==m.frame-1 && i!==m.frame)continue;
            const ref=i<m.frame?m.from:m.to;
            const node=joints.get(ref);
            if(!node){issues.push([i,'missing match subject',ref]);continue;}
            const pt=node.getWorldPosition(new Vector3()).project(c);
            const xy=[(pt.x+1)/2,(1-pt.y)/2];
            if(i<m.frame)m.outgoing=xy;
            else if(m.outgoing){
                m.incoming=xy;
                m.error=Math.hypot(xy[0]-m.outgoing[0],xy[1]-m.outgoing[1]);
                if(!Number.isFinite(m.error)||m.error>.025)issues.push([i,'match drift',ref,m.error]);
            }
        }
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
            const travel=a.pos.distanceTo(prior.pos)/prior.dist, turn=a.rotation.angleTo(prior.rotation)*180/Math.PI;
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
        if(a.pos.distanceTo(other.pos)>1e-4 || a.rotation.angleTo(other.rotation)>1e-4 ||
           a.point.distanceTo(other.point)>1e-4)issues.push([frame,"restart drift"]);
    }
    return {frames:n, cuts, matches, contacts, bounds, maxTravel, maxAngle, maxZoom, issueCount:issues.length, issues:issues.slice(0,12)};
}"""


def audit(page, film):
    cuts = []
    for i, shot in enumerate(film['shots']):
        if i and not shot.get('continuous'):
            cuts.append(shot['start'])
        cuts.extend(shot['start'] + key['t'] for key in shot.get('camera', []) if key.get('cut'))
    reveals = [(s['start'], s['start']+s['reveal']) for s in film['shots'] if s.get('reveal')]
    matches = []
    for shot in film['shots']:
        if 'match' not in shot:
            continue
        match = shot['match']
        data = {'from':match['from'], 'to':match['to'], 'frame':math.ceil(round(shot['start']*30,6))}
        if 'keep' in match:
            event = next(e for e in film['exchanges'] if e['id'] == match['keep']['exchange'])
            data.update(start=shot['start'],end=shot['end'],keep=dict(match['keep'],reverse=event.get('reverse', False)))
        matches.append(data)
    return page.evaluate(SAMPLE, {
        'duration': film['duration'],
        'fps': 30,
        'matches': matches,
        'reveals': reveals,
        'cuts': [math.ceil(round(t * 30, 6)) for t in cuts],
    })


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
                page.route('**/film.json', lambda route, *, data=film: route.fulfill(json=data))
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
