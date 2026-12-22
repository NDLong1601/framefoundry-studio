"""Compare two audited edits at the same second or manually paired story beats."""
import argparse, csv, json, hashlib
from timebase import nearest
from pathlib import Path
from PIL import Image, ImageDraw
from rea_video.media import extract_frames

def read(path):
    return json.loads(path.read_text(encoding='utf-8-sig'))

def open_edit(folder,video):
    audit=read(folder/'audit.json')
    digest=hashlib.sha256()
    with video.open('rb') as f:
        for part in iter(lambda:f.read(1048576),b''):digest.update(part)
    if digest.hexdigest()!=audit['sha256']:raise ValueError('Wrong source for '+str(folder))
    with (folder/'frames.csv').open(encoding='utf-8') as f:
        ts=[float(row['seconds']) for row in csv.DictReader(f)]
    if len(ts)!=audit['frames']:raise ValueError('Incomplete frame table')
    return ts,audit['seconds']

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('--a',nargs=2,required=True,type=Path,metavar=('VIDEO','AUDIT'))
    p.add_argument('--b',nargs=2,required=True,type=Path,metavar=('VIDEO','AUDIT'))
    p.add_argument('--pairs',type=Path,required=True,help='JSON list of [label,secondsA,secondsB]')
    p.add_argument('-o','--out',type=Path,required=True)
    a=p.parse_args()
    if a.out.exists() and (not a.out.is_dir() or any(a.out.iterdir())):raise FileExistsError('Use a fresh output')
    rows=read(a.pairs)
    if not rows or any(len(r)!=3 or not isinstance(r[0],str) for r in rows):raise ValueError('Use [label, secondsA, secondsB] rows')
    plan=[]
    for c,(video,folder) in enumerate((a.a,a.b),1):
        ts,end=open_edit(folder,video)
        if any(not 0<=r[c]<end for r in rows):raise ValueError('Timestamp out of range')
        plan.append((video,ts,[nearest(ts,r[c],end) for r in rows]))
    a.out.mkdir(exist_ok=True,parents=True)
    for c,(video,ts,ids) in enumerate(plan):
        picks=[(n,a.out/f'{c}-{n}.jpg') for n in set(ids)]
        if len(extract_frames(video,picks,width=640))!=len(picks):raise ValueError('Missing frames')
    with (a.out/'pairs.csv').open('w',newline='',encoding='utf-8-sig') as f:
        w=csv.writer(f);w.writerow(['label','frame_A','t_A','frame_B','t_B','image'])
        for i,(label,_,__) in enumerate(rows):
            result=[label]
            card=Image.new('RGB',(1280,774),'#10263b')
            for c,(_,ts,ids) in enumerate(plan):
                n=ids[i];result.extend([n,ts[n]])
                with Image.open(a.out/f'{c}-{n}.jpg') as im:
                    im.thumbnail((636,716))
                    card.paste(im,(c*640+(640-im.width)//2,(720-im.height)//2))
                ImageDraw.Draw(card).text((c*640+25,730),f'{"AB"[c]}   #{n}   {ts[n]:.3f} s',fill='white',font_size=24)
            dst=f'pair-{i+1:02}.jpg';card.save(a.out/dst,quality=94)
            w.writerow(result+[dst])
    print(len(rows),'pairs')
if __name__=='__main__':main()
