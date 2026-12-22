"""Verify two independently drawn anchor tracks exported from the renderer."""
import argparse, csv, math
from pathlib import Path

def compare(source,name,left,right,start,end,limit,dst):
    tracks={i:{} for i in range(start,end+1)}
    if not tracks or start<0 or left==right or not math.isfinite(limit) or limit<0:
        raise ValueError("Invalid interval, layers or tolerance")
    with source.open(encoding='utf-8-sig',newline='') as f:
        for r in csv.DictReader(f):
            i=int(r['frame'])
            if i not in tracks or r['object']!=name or r['canvas'] not in (left,right):continue
            if r['canvas'] in tracks[i]:raise ValueError(f'Duplicate {name} on frame {i}')
            pt=(float(r['x']),float(r['y']))
            if not all(map(math.isfinite,pt)):raise ValueError('Nonfinite coordinate')
            tracks[i][r['canvas']]=pt
    failed=0
    dst.parent.mkdir(exist_ok=True,parents=True)
    with dst.open('x',encoding='utf8',newline='') as f:
        w=csv.writer(f);w.writerow(['frame','x_A','y_A','x_B','y_B','distance_px','status'])
        for i,r in tracks.items():
            a,b=r.get(left),r.get(right)
            diff=math.dist(a,b) if a and b else None
            state='missing' if diff is None else ('drift' if diff>limit else 'ok')
            failed+=state!='ok'
            w.writerow([i,*(a or ('','')),*(b or ('','')),diff,state])
    return failed

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('source',type=Path)
    p.add_argument('--object',required=True)
    p.add_argument('--layers',required=True,nargs=2)
    p.add_argument('--frames',type=int,required=True,nargs=2)
    p.add_argument('--limit',type=float,required=True)
    p.add_argument('-o',type=Path,required=True)
    a=p.parse_args()
    n=compare(a.source,a.object,*a.layers,*a.frames,a.limit,a.o)
    print(f'{a.frames[1]-a.frames[0]+1} checked, {n} missing or over tolerance')
    raise SystemExit(int(n>0))
if __name__=='__main__':main()
