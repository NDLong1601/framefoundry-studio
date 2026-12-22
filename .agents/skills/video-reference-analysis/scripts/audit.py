"""Local reference audit. Run with the Python containing rea-video and FFmpeg on PATH."""
from __future__ import annotations
import argparse, csv, hashlib, json, math, subprocess
from pathlib import Path
from importlib.metadata import version
import numpy as np
from PIL import Image, ImageDraw
from rea_video.media import video_info, extract_frames
from rea_video.shots import build_track, detect_shots
from rea_video.motion import motion_events

def save(file, data):
    file.write_text(json.dumps(data, ensure_ascii=False, indent=2, allow_nan=False,
        default=lambda x:x.item() if isinstance(x,np.generic) else str(x)),encoding='utf-8')

def markers(file):
    if not file: return []
    data=json.loads(file.read_text(encoding='utf-8-sig'))
    rows=data.get('markers',data.get('shots',[])) if isinstance(data,dict) else data
    if not isinstance(rows,list) or not rows:
        raise ValueError("Expected a nonempty list of [seconds,label] or {start, label}")
    ans=[]
    for x in rows:
        if isinstance(x,dict):
            ans.append((float(x['start']),str(x.get('label') or x.get('focus') or x.get('at') or x.get('kind') or 'beat')))
        else:ans.append((float(x[0]),str(x[1])))
    return ans

def loudness(src):
    p=subprocess.run(['ffmpeg','-nostdin','-hide_banner','-nostats','-i',str(src),'-map','0:a:0','-vn',
        '-af','loudnorm=print_format=json','-f','null','-'],capture_output=True,check=True)
    chunk=p.stderr.decode('utf-8','replace')
    metrics=json.loads(chunk[chunk.rfind('{'):chunk.rfind('}')+1])
    return {k:metrics[k] for k in ('input_i','input_tp','input_lra')}

def board(files,ids,ts,out,w,h,cols):
    panel=Image.new('RGB',(w*cols,(h+26)*math.ceil(len(ids)/cols)),'#14263b')
    for i,n in enumerate(ids):
        with Image.open(files[n]) as im:
            im.thumbnail((w-2,h))
            x=(i%cols)*w;y=(i//cols)*(h+26)
            panel.paste(im,(x+(w-im.width)//2,y))
            ImageDraw.Draw(panel).text((x+4,y+h+3),f'#{n}  {ts[n]:.3f}s',fill='#a0ffde',font_size=14)
    panel.save(out,quality=93)

def parse():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('video',type=Path)
    p.add_argument('-o','--out',required=True,type=Path)
    p.add_argument('--markers',type=Path,help='JSON production beats in seconds, optional')
    p.add_argument('--at',type=float,nargs='+',default=[],help='seconds to examine (nearest frame)')
    p.add_argument('--frames',type=int,nargs='+',default=[],help='zero-based frame numbers')
    p.add_argument('--radius',type=int,default=3)
    p.add_argument('--peaks',type=int,default=4,help='additional isolated changes to inspect')
    p.add_argument('--motion',action='store_true',help='run rea-video motion hypotheses on individual short shots')
    return p.parse_args()

def main():
    a=parse()
    if not a.video.is_file():raise FileNotFoundError(a.video)
    if a.out.exists() and (not a.out.is_dir() or any(a.out.iterdir())):raise FileExistsError('Use a fresh output folder')
    if not 1<=a.radius<=12 or not 0<=a.peaks<=30:raise ValueError('Use radius 1..12 and peaks 0..30')
    src=str(a.video.resolve())
    info=video_info(src)
    if sum(s['codec_type']=='video' for s in info.raw['streams'])!=1:
        raise ValueError('Select a single video stream without attached pictures first')
    track=build_track(src,info)
    n=track.n
    if not n:raise ValueError('No frames decoded')
    ts=np.asarray(track.times) if track.times is not None else np.arange(n)/track.fps
    if len(ts)!=n or np.any(np.diff(ts)<=0):raise ValueError('Invalid frame timing')
    end=track.last_frame_end or (float(ts[-1])+1/track.fps)
    shots=detect_shots(track)
    if not shots or shots[0].start_frame!=0 or shots[-1].end_frame!=n or any(b.start_frame!=c.end_frame for c,b in zip(shots,shots[1:])):
        raise ValueError('Non-contiguous shot coverage, inspect source')
    from timebase import nearest
    selected=set(a.frames+[nearest(ts,t,end) for t in a.at])
    if any(i<0 or i>=n for i in selected):raise ValueError('Invalid frame number')
    cues=markers(a.markers)
    if any(l[0]>=r[0] for l,r in zip(cues,cues[1:])):raise ValueError('Beat times must increase')
    points=[]
    for t,title in cues:
        i=nearest(ts,t,end)
        cut=min(shots,key=lambda s:abs(t-s.start))
        points.append(dict(seconds=t,label=title,nearest_frame=i,nearest_shot_start=round(cut.start,5),
            offset_ms=round(1000*(cut.start-t),1)))
    # A transient local change may be missed by a whole-frame cut detector.
    # Use the strongest tile's temporal contrast. Never call it an error without inspection.
    thumbs=np.asarray(track.thumbs,dtype=np.int16)
    h,w=thumbs.shape[1:];gh,gw=min(8,h),min(8,w)
    th,tw=h//gh,w//gw
    score=np.zeros(n);tile=np.zeros((n,2),int)
    for i in range(1,n):
        z=np.abs(thumbs[i]-thumbs[i-1])[:th*gh,:tw*gw].reshape(gh,th,gw,tw).mean(axis=(1,3))
        tile[i]=np.unravel_index(z.argmax(),z.shape)
        score[i]=z.max()
    radius=max(3,round(.2*track.fps))
    contrast=np.array([max(0,v-np.median(score[max(0,i-radius):i+radius+1])) for i,v in enumerate(score)])
    cuts=[s.start_frame for s in shots]
    extra=[]
    for ix in np.argsort(-contrast):
        i=int(ix)
        if len(extra)>=a.peaks or contrast[i]<8:break
        if all(abs(ts[i]-ts[k])>.23 for k in cuts+extra+list(selected)):extra.append(i)
    out=a.out
    out.mkdir(exist_ok=True,parents=True)
    with (out/'frames.csv').open('w',encoding='utf-8',newline='') as f:
        writer=csv.writer(f)
        writer.writerow(['frame','seconds','luma','mean_abs_gray_change_255','changed_share','tile_row','tile_col','tile_delta','local_excess','shot_start'])
        for i,t in enumerate(ts):
            writer.writerow([i,float(t),round(track.luma[i],3),round(track.pix_diff[i]*255,4),round(track.changed[i],5),
                             *tile[i],round(score[i],3),round(contrast[i],3),int(i in cuts)])
    ids=set()
    windows={}
    for i in sorted(selected|set(extra)):
        win=list(range(max(0,i-a.radius),min(n,i+a.radius+1)))
        windows[i]=win;ids.update(win)
    rows=[]
    for shot in shots:
        lo,hi=shot.start_frame,shot.end_frame
        keys=[min(hi-1,lo+int(f*(hi-lo))) for f in (.12,.5,.88)]
        ids.update(keys)
        diff=track.pix_diff[lo+1:hi]*255
        row=dict(first=lo,stop=hi,start=round(shot.start,6),end=round(shot.end,6),transition=shot.transition_in,
                 keyframes=keys,median_change=round(float(np.median(diff)),3) if len(diff) else None)
        if a.motion:
            if shot.end-shot.start>30 or track.times is not None:
                row['motion_skip']='long interval or variable timing'
            else:row['motion']=motion_events(src,info,shot.start,shot.end-shot.start)
        rows.append(row)
    files={i:out/'frames'/f'{i:06}.jpg' for i in sorted(ids)}
    for group in range(0,len(files),200):
        picks=list(files.items())[group:group+200]
        found=extract_frames(src,picks,width=min(640,info.display_size[0]))
        if len(found)!=len(picks):raise ValueError('Missing thumbnails')
    landscape=info.display_size[0]>info.display_size[1]
    for i,win in windows.items():
        board(files,win,ts,out/f'check-{i}.jpg',280 if landscape else 168,158 if landscape else 299,min(5,len(win)))
    pages=[]
    for i in range(0,len(rows),6):
        name=f'board-{i//6+1}.jpg';pages.append(name)
        board(files,[k for shot in rows[i:i+6] for k in shot['keyframes']],ts,out/name,
              352 if landscape else 192,198 if landscape else 342,3)
    hsh=hashlib.sha256()
    with a.video.open('rb') as f:
        for data in iter(lambda:f.read(1048576),b''):hsh.update(data)
    report=dict(file=a.video.name,sha256=hsh.hexdigest(),rea_video=version('rea-video'),size=info.display_size,
        frames=n,fps=track.fps,timing='pts' if track.times is not None else 'nominal',seconds=float(end),
        audio=loudness(src) if info.has_audio else None,shots=rows,markers=points,requested=sorted(selected),
        candidates=extra,boards=pages)
    save(out/'audit.json',report)
    lines=['# '+a.video.name,'',f'{n} frames | {len(shots)} candidate shots | {end:.3f} s','',
           'Frame numbering starts at 0. Stop is exclusive. Confirm changes visually.','']
    for s in rows:lines.append(f"- {s['start']:.3f}–{s['end']:.3f} s · [{s['first']}, {s['stop']}) · {s['transition']}")
    lines.extend(f'\n![{name}]({name})' for name in pages)
    for i in windows:lines.append(f"\n### {ts[i]:.3f} s · {'requested' if i in selected else 'inspect'}\n![{i}](check-{i}.jpg)")
    (out/'audit.md').write_text('\n'.join(lines)+'\n',encoding='utf-8')
    print(f'{a.video.name}: {n} frames, {len(rows)} candidate shots, {len(points)} authored beats, {len(windows)} detail sheets')
if __name__=='__main__':main()
