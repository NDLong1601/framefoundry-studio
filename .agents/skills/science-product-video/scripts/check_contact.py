"""Check a recorded tool track against surface points on a continuous 30 fps interval."""
import argparse,csv,hashlib,json,math
from pathlib import Path

def audit(trace,first,last,reveal,limit=8):
    if not (0<=first<reveal<=last and 0<=limit<math.inf):raise ValueError('Invalid interval or tolerance')
    rows=[];peak=0;counts={};events={};states={}
    keys={'foam':'washed','brush':'rubbed','wipe':'removed'}
    for i in range(first,last+1):
        items=[x for x in trace.get(str(i),[]) if x.get('kind')=='contact']
        if len(items)!=1:raise ValueError(f'Expected one contact event on frame {i}')
        rec=items[0]
        if i==first:
            pts=rec['points']
            groups={p[2] for p in pts}
            if not pts or groups!=set(range(len(rec['targets']))):raise ValueError('Missing target samples')
            states={tool:set() for tool in keys}
        if not len(rec['projected'])==len(rec['targets'])==len(groups):raise ValueError('Missing anchors')
        for g,(a,b) in enumerate(zip(rec['projected'],rec['targets'])):
            d=math.dist(a,b)
            if not d<=limit:raise ValueError(f'Frame {i}: drift {d}')
            peak=max(peak,d)
            for layer,point in [('surface',a),('overlay',b)]:
                rows.append((i,g,layer,*point))
        for tool in rec['footprints']:
            if not i-1.0001<tool['time']*30<=i+.0001:raise ValueError('Wrong sample time')
            for j,(x,y,g) in enumerate(pts):
                u,v=abs(x-tool['x'])/tool['rx'],abs(y-tool['y'])/tool['ry']
                hit=u*u+v*v<=1 if tool['shape']=='ellipse' else max(u,v)<=1
                if hit:
                    k=tool['id']
                    if k=='brush' and j not in states['foam'] or k=='wipe' and j not in states['brush']:
                        raise ValueError(f'Frame {i}: out of order, point {j}')
                    states[k].add(j)
                    events.setdefault(f'{k}_{g}',i)
        for k,key in keys.items():
            if set(rec[key])!=states[k]:raise ValueError(f'Frame {i}: state differs from swept area for {k}')
        remaining=[sum(g==h and j not in states['wipe'] for j,(_,_,h) in enumerate(pts)) for g in range(len(groups))]
        if remaining!=rec['remaining']:raise ValueError(f'Frame {i}: inconsistent counts')
        if i>=reveal and (any(remaining) or not rec['clear']):raise ValueError(f'Frame {i}: obscured result')
        if not any(remaining):events.setdefault('all_clear',i)
    return dict(frames=last-first+1,groups=len(groups),peak_design_px=peak,
                counts={k:len(v) for k,v in states.items()},events=events,clear_frames=last-reveal+1),rows

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('folder',type=Path)
    ap.add_argument('--frames',nargs=2,required=True,type=int)
    ap.add_argument('--reveal',type=int,required=True)
    ap.add_argument('--limit',type=float,default=8)
    a=ap.parse_args()
    raw=(a.folder/'trace.json').read_bytes()
    seal=json.loads((a.folder/'render.json').read_bytes())
    if seal.get('version',0)>=4:
        from verify_surface import verify
        verify(a.folder)
        return
    print('Legacy geometry check only. Visibility is not assessed.')
    if hashlib.sha256(raw).hexdigest()!=seal['trace']:raise ValueError('Trace hash mismatch')
    summary,rows=audit(json.loads(raw),*a.frames,a.reveal,a.limit)
    with (a.folder/'anchors.csv').open('w',encoding='utf8',newline='') as f:
        w=csv.writer(f);w.writerow(['frame','object','canvas','x','y']);w.writerows(rows)
    (a.folder/'contact.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
    print(summary)
if __name__=='__main__':main()
