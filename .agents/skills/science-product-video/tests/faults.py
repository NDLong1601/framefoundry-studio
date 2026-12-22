"""Use an actual decoded pilot as a positive control, then inject specific failures in memory."""
import argparse,json,sys,copy
from pathlib import Path
import cv2,numpy as np
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from verify_surface import visible,verify

def stripes(rgb,e):
    xy=np.asarray(e['stripe'])*rgb.shape[1]/1080
    h,w=rgb.shape[:2]
    x=np.arange(max(0,round(xy[:,0].min())),min(w-1,round(xy[:,0].max())))
    y=np.clip(np.rint(np.interp(x,xy[:,0],xy[:,1])).astype(int),0,h-1)
    if len(x)<3:return 0,0
    v=rgb[y,x].astype(float).mean(axis=1)
    return sum((v[1:]>v.mean())&(v[:-1]<=v.mean())),np.std(v)

def release_check(rgb,e,cfg):
    scores=visible(rgb,e,cfg)
    if e['head']:
        count,sd=stripes(rgb,e)
        if count<max(3,len(e['stripe'])*.68) or sd<26:raise ValueError('Bristle pattern missing')
        scores.update(bands=int(count),contrast=float(sd))
    return scores

def run(folder):
    verify(folder)
    seal=json.loads((folder/'render.json').read_bytes());cfg=seal['proof']
    tr=json.loads((folder/'trace.json').read_bytes())
    cap=cv2.VideoCapture(str(folder/'science.mp4'))
    act=[a[0] for a in tr.values() if a[0]['kind']=='surface']
    strokes=[x for x in act if x['head']]
    brush=strokes[len(strokes)//3]
    before=next(x for x in act if len(x['washed'])==cfg['points'] and not x['rubbed'] and not x.get('head'))
    last=next(x for x in act if x['frame']==cfg['hold'][0]+4)
    def rgb(e):
        cap.set(1,e['frame']-seal['first'])
        ok,pic=cap.read()
        if not ok:raise ValueError('Probe frame missing')
        return pic[:,:,::-1].copy()
    readings=[]
    cap.set(1,strokes[0]['frame']-seal['first'])
    index=strokes[0]['frame']
    for frame in strokes:
        while index<frame['frame']:
            if not cap.grab():raise ValueError('Skipped frame unavailable')
            index+=1
        ok,pic=cap.read();index+=1
        if not ok:raise ValueError('Brush frame unavailable')
        readings.append(release_check(pic[:,:,::-1],frame,cfg))
    (folder/'texture-test.json').write_text(json.dumps(readings,indent=2),encoding='utf8')
    a=rgb(brush);b=rgb(last);c=rgb(before)
    cap.release()
    visible(a,brush,cfg);visible(b,last,cfg)
    result={}
    def reject(key,pic,event,reason):
        try:release_check(pic,event,cfg)
        except ValueError as exc:
            if reason not in str(exc):raise
            result[key]=str(exc)
        else:raise ValueError('Undetected fault '+key)
    reject('brush_removed',c,brush,'Brush head')
    altered=copy.deepcopy(brush)
    for pt in altered['drawn']:pt[0]+=36
    reject('shifted_tips',a,altered,'Displaced')
    moved=a.copy()
    scale=a.shape[1]/1080
    for x,y in brush['stripe']:
        x,y=round(x*scale),round(y*scale)
        u=round(7*scale)
        moved[y-u:y+u+1,x-u:x+u+1]=[20,43,71]
    reject('tip_pixels_removed',moved,brush,'Bristles')
    flat=a.copy()
    pts=np.array([brush['head'][:2],*brush['stripe']])
    x0,y0=np.floor((pts.min(0)-50)*scale).astype(int)
    x1,y1=np.ceil((pts.max(0)+50)*scale).astype(int)
    flat[max(0,y0):y1,max(0,x0):x1]=[216,151,63]
    reject('solid_color_substitute',flat,brush,'Bristle pattern')
    covered=b.copy()
    for plate in last['plates']:
        x,y,w,h=plate['rect'];covered[y:y+h,x:x+w]=[12,23,59]
    reject('obscured',covered,last,'Result obscured')
    missing=copy.deepcopy(last);missing['plates'].pop()
    reject('zone_deleted',b,missing,'Missing result')
    (folder/'faults.json').write_text(json.dumps(result,indent=2),encoding='utf8')
    cv2.imwrite(str(folder/'controls.jpg'),cv2.resize(np.hstack([a,c,moved,flat,b,covered])[:,:,::-1],(1350,400),interpolation=cv2.INTER_AREA))
    print(result)

if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__);ap.add_argument('folder',type=Path)
    run(ap.parse_args().folder)
