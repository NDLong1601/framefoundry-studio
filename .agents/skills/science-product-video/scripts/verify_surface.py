"""Cross-check a swept contact sequence against the encoded movie, not just event counts."""
import argparse,base64,hashlib,json,math
from pathlib import Path
import cv2
import numpy as np

def require(condition,message):
    if not condition:raise ValueError(message)

def touch(points,samples,prev):
    hit=set()
    for s in samples:
        b=np.asarray(s['tips'],float)
        a=b if prev is None else prev
        v=b-a
        t=np.clip(((points[:,None,:2]-a)*v).sum(2)/np.maximum(1e-12,(v*v).sum(1)),0,1)
        gaps=np.linalg.norm(points[:,None,:2]-a-v*t[:,:,None],axis=2)-s['r']-points[:,None,2]
        hit.update(np.where(gaps.min(1)<=1e-7)[0].tolist())
        prev=b
    return hit,prev

def compare_plate(rgb,plate):
    x,y,w,h=plate['rect']
    require(x>=0 and y>=0 and x+w<=rgb.shape[1] and y+h<=rgb.shape[0] and min(w,h)>0,'Surface outside movie')
    a=cv2.resize(rgb[y:y+h,x:x+w],(plate['n'],plate['m']),interpolation=cv2.INTER_AREA)
    b=np.frombuffer(base64.b64decode(plate['rgb']),np.uint8).reshape(a.shape)
    return float((np.abs(a.astype(float)-b).mean(axis=2)<32).mean())

def region(rgb,xy,rx,ry):
    x,y,k=xy
    scale=rgb.shape[1]/1080
    x0,x1=[max(0,min(rgb.shape[1],round((x+u*k)*scale))) for u in [-rx,rx]]
    y0,y1=[max(0,min(rgb.shape[0],round((y+v*k)*scale))) for v in [-ry,ry]]
    return rgb[y0:y1,x0:x1].astype(float)

def color_share(pix,color):
    if not pix.size:return 0
    r,g,b=pix.transpose(2,0,1)
    return float(((r>b+48)&(r>134)&(g>b+12)).mean() if color=='warm' else ((g>r+36)&(b>r+25)&(g>100)).mean())

def visible(rgb,e,cfg):
    # Head, bristles and cloth tests use the color profiles of the art direction.
    scores={}
    for stage,at in cfg.get('samples',{}).items():
        if at!=e['frame']:continue
        require(len(e['targets'])==cfg['groups'],'Missing sample')
        for n,pt in enumerate(e['targets']):
            pix=region(rgb,[*pt,e['k']],33,10)
            require(pix.size>0,'Missing surface')
            r,g,b=pix.transpose(2,0,1)
            require(stage in ('mud','foam'),'Unknown sample type')
            sel=((r>g+22)&(g<130)) if stage=='mud' else ((b>r+13)&(g>164))
            scores[stage+str(n)]=float(sel.mean())
            require(sel.mean()>.65,'Surface sample mismatch '+stage)
    if e.get('head'):
        require(e.get('drawn') and len(e['drawn'])==len(e['expected']),'Missing brush geometry')
        delta=np.linalg.norm(np.array(e['drawn'])-e['expected'],axis=1).max()
        require(delta<=cfg.get('drift',8),'Displaced brush tips')
        require(color_share(region(rgb,e['head'],94,12),'warm')>.48,'Brush head not visible')
        sample=[color_share(region(rgb,[x,y,e['k']],2,2),'warm')>.37 for x,y in e['stripe']]
        scores['tips']=float(np.mean(sample))
        require(scores['tips']>=.82,'Bristles not visible')
    if e.get('fabric') and 240<e['fabric'][0]<840:
        scores['cloth']=color_share(region(rgb,e['fabric'],40,38),'cool')
        require(scores['cloth']>.45,'Cloth not visible')
    if cfg['hold'][0]<=e['frame']<=cfg['hold'][1]:
        require(len(e['plates'])==cfg['groups'],'Missing result surface')
        scores['match']=[compare_plate(rgb,a) for a in e['plates']]
        require(min(scores['match'])>=cfg.get('fraction',.9),'Result obscured '+str(scores['match']))
    return scores

def verify(out,cfg=None):
    seal=json.loads((out/'render.json').read_bytes())
    cfg=cfg or seal.get('proof')
    require(cfg and cfg==seal['proof'],'Missing or inconsistent proof configuration')
    for filename,key in [('science.mp4','movie'),('trace.json','trace')]:
        require(hashlib.sha256((out/filename).read_bytes()).hexdigest()==seal[key],'Modified '+filename)
    trace=json.loads((out/'trace.json').read_bytes())
    start,last=cfg['start'],cfg['last']
    begin,end=cfg['hold']
    require(start<begin<=end<=last and end-begin+1>=12,'Short hold')
    require(all(start<=t<=last for t in cfg.get('samples',{}).values()),'Invalid sample frame')
    cap=cv2.VideoCapture(str(out/'science.mp4'))
    require(cap.isOpened() and abs(cap.get(5)-30)<.001,'Unverified frame rate')
    require(start>=seal['first'] and last<seal['first']+seal['frames'],'Incomplete interval')
    for _ in range(start-seal['first']):require(cap.grab(),'Incomplete stream')
    data={};seen=[set(),set(),set()];prev=[None,None];scales=[];log={};drift=0
    try:
        for i in range(start,last+1):
            ok,frame=cap.read();require(ok,'Cannot decode '+str(i))
            ev=[x for x in trace.get(str(i),[]) if x['kind']=='surface']
            require(len(ev)==1 and ev[0]['frame']==i,'Missing or duplicate frame '+str(i))
            e=ev[0]
            if i==start:
                points=np.array(e['points'],float)
                groups=points[:,3].astype(int)
                require(set(groups)==set(range(cfg['groups'])) and len(points)==cfg['points'],'Missing target')
                jets=e['jets']
                require(len(jets)==len(points) and all(np.linalg.norm(points[n,:2]-[s['x'],s['y']])<.01 for n,s in enumerate(jets)),'Invalid spray targets')
            require(len(e['targets'])==len(e['projected'])==cfg['groups'],'Missing projection')
            distance=np.linalg.norm(np.array(e['targets'])-e['projected'],axis=1).max()
            require(distance<=cfg.get('drift',8),'Projection drift')
            drift=max(drift,float(distance))
            seen[0].update(k for k,x in enumerate(jets) if x['land']<=i/30)
            if e['tips'] and abs(e['tips'][-1]['time']-i/30)<1e-7:
                require(e.get('head') and e.get('expected') and e.get('stripe'),'No tool at contact')
                origin=np.array(e['origin'])
                mapped=np.array(e['tips'][-1]['tips'])*e['k']+origin
                require(np.max(np.linalg.norm(mapped-e['expected'],axis=1))<.01,'Tip coordinates differ from sweep')
            for u,key in enumerate(['tips','edge']):
                a=e[key]
                require(all(i-1.0001<s['time']*30<=i+.0001 for s in a),'Stale sweep')
                ids,prev[u]=touch(points,a,prev[u])
                require(ids<=seen[u],'Contact out of order')
                seen[u+1].update(ids)
            for s,key in zip(seen,['washed','rubbed','removed']):
                require(s==set(e[key]),'State mismatch at '+str(i))
                for n in range(cfg['groups']):
                    if any(groups[x]==n for x in s):log.setdefault(key+'_'+str(n),i)
            require(e['remaining']==[sum(n==g and k not in seen[2] for k,g in enumerate(groups)) for n in range(cfg['groups'])],'Missing dirt')
            if begin<=i<=end:
                require(len(seen[2])==len(points) and not any(e['remaining']),'Incomplete result')
                scales.append(e['k'])
            try:data[i]=visible(frame[:,:,::-1],e,cfg)
            except ValueError as exc:raise ValueError(f'Frame {i}: {exc}') from exc
    finally:cap.release()
    tips=[s['tips'] for s in data.values() if 'tips' in s]
    fabric=[s['cloth'] for s in data.values() if 'cloth' in s]
    match=np.array([s['match'] for s in data.values() if 'match' in s])
    require(len(tips)>=cfg.get('brush_frames',10) and len(fabric)>=3,'Insufficient tool evidence')
    require(max(scales)/min(scales)<1.03 and min(scales)>=cfg['close_scale'],'Unstable or wide shot')
    summary=dict(frames=len(data),events=log,counts=list(map(len,seen)),peak_drift=drift,
       brush_frames=len(tips),cloth_frames=len(fabric),min_tip_fraction=min(tips),hold=len(scales),
       scale_range=[min(scales),max(scales)],min_patch_match=match.min(axis=0).tolist(),movie=seal['movie'])
    (out/'surface.json').write_text(json.dumps(summary,indent=2),encoding='utf8')
    (out/'scores.json').write_text(json.dumps(data,indent=2),encoding='utf8')
    print(summary)
    return summary

if __name__=='__main__':
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('folder',type=Path)
    verify(p.parse_args().folder)
