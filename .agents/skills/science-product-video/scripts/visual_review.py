"""Compare actual rendered geometry, independently of camera tags and actor IDs."""
import argparse
from pathlib import Path
import json
import cv2
import numpy as np

SAMPLES = (.12, .5, .88)
THRESHOLD = .81


def descriptor(image):
    # Discard the caption strip. Measure gradients, not the colour of the backdrop.
    a = cv2.resize(image, (144,256), interpolation=cv2.INTER_AREA)
    gray = cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), (5,5), .85)
    edge = cv2.Canny(gray, 48, 112)
    edge[184:205] = 0
    # Align a dominant rectangular subject even when tilted, offset or mirrored.
    obj = None
    for c in sorted(cv2.findContours(edge,cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)[0],
                    key=cv2.contourArea,reverse=True):
        (x,y),(w,h),angle = cv2.minAreaRect(c)
        if w>h:
            w,h,angle = h,w,angle-90
        if (15<w<108 and 40<h<206 and 1.4<h/w<2.7 and
                cv2.contourArea(c)>.76*w*h and abs(angle)<40):
            m = cv2.getRotationMatrix2D((x,y),angle,1)
            b = cv2.warpAffine(gray,m,(144,256))
            rect = cv2.getRectSubPix(b,(int((w-.04*h)*.9),int(h*.87)),(x,y))
            obj = cv2.resize(cv2.Canny(rect,32,80),(54,96))
            break
    def vector(e):
        b = cv2.resize(e.astype(np.float32),(18,32),interpolation=cv2.INTER_AREA)
        b = cv2.GaussianBlur(b,(3,3),.6)
        return b / max(1,np.linalg.norm(b))
    return vector(edge), vector(obj) if obj is not None else None, gray[:180]


def score(a,b):
    def compare(x,y):
        return float(max(np.sum(x*y),np.sum(x*y[:,::-1])))
    full = compare(a[0],b[0])
    if a[1] is not None and b[1] is not None:
        full=max(full, compare(a[1],b[1])*.98)
    return min(full,1.0)


def read_shots(folder):
    folder=Path(folder)
    if (folder/'video.mp4').exists():
        return folder/'video.mp4',folder/'source/shots.json'
    return folder/'science.mp4',folder/'shots.json'


def sample(folder):
    movie, path = read_shots(folder)
    shots=json.loads(path.read_text(encoding='utf-8'))
    frames=[]
    cap=cv2.VideoCapture(str(movie)) if movie.exists() else None
    try:
        for i,s in enumerate(shots):
            triple=[]
            for j,u in enumerate(SAMPLES):
                t=s['start']+(s['end']-s['start'])*u
                if cap is not None:
                    target=round(t*cap.get(cv2.CAP_PROP_FPS))
                    target=min(target,int(cap.get(cv2.CAP_PROP_FRAME_COUNT))-1)
                    if cap.get(cv2.CAP_PROP_POS_FRAMES)>target:
                        cap.set(cv2.CAP_PROP_POS_FRAMES,target)
                    while cap.get(cv2.CAP_PROP_POS_FRAMES)<target:
                        if not cap.grab():
                            raise ValueError(f'Cannot decode {movie} at {t}')
                    ok,image=cap.read()
                    if not ok:
                        raise ValueError(f'Missing frame {movie} at {t}')
                else:
                    image=cv2.imread(str(path.parent/f'shot-{i:02}-{j}.jpg'))
                    if image is None:
                        raise ValueError(f'Run inspect on {folder} first')
                triple.append(descriptor(image))
            frames.append((s,triple))
    finally:
        if cap is not None:
            cap.release()
    return frames


def review(current, history):
    warnings=[]
    for i,(shot,a) in enumerate(current):
        role='hook' if not i else 'ending' if i==len(current)-1 else 'body'
        start=shot['start']
        if shot['end']-start>=2.5:
            delta=max(float(cv2.absdiff(x[2],y[2]).mean()) for x,y in zip(a,a[1:]))
            if delta<2.8:
                warnings.append(dict(kind="low-motion",start=start,delta=round(delta,3)))
        for name,previous in history.items():
            for j,(other,b) in enumerate(previous):
                sims=[score(x,y) for x,y in zip(a,b)]
                value=sorted(sims)[1]
                paired=(i==0 and j==0) or (i==len(current)-1 and j==len(previous)-1)
                if value >= (THRESHOLD if paired else .90):
                    warnings.append(dict(kind='repeat',role=role,start=start,other=name,
                        otherStart=other['start'],score=round(value,3),paired=paired))
    return warnings


def audit(folders):
    seen={}
    result={}
    for f in folders:
        data=sample(f)
        result[str(f)]=review(data,seen)
        seen[str(f)]=data
    return result


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('folders',type=Path,nargs='+')
    args=parser.parse_args()
    print(json.dumps(audit(args.folders),indent=2,ensure_ascii=False))
