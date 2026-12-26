// Cận chất liệu. Đặt ảnh đúng tỷ lệ theo tâm, không biến dạng sợi hoặc họa tiết.
// Gọi showTexture ở draw() và textureLabel ở letters() để nhãn không bị nhoè.
import {box,txt} from './lab.js'
export function showTexture(q,key,{x=540,y=960,w=1080,h=1920,r=0,zoom=1,fx=.5,fy=.5}={}){
 const im=globalThis.textures?.[key]
 if(!im)throw Error('Thiếu ảnh minh họa '+key+'. Dùng film.py texture JOB '+key+'=anh.png')
 if(![x,y,w,h,r,zoom,fx,fy].every(Number.isFinite)||w<=0||h<=0||zoom<1||r<0)throw Error('Khung ảnh minh họa không hợp lệ: '+key)
 const W=im.naturalWidth,H=im.naturalHeight,s=Math.max(w/W,h/H)*zoom
 const sw=w/s,sh=h/s,sx=Math.min(W-sw,Math.max(0,W*fx-sw/2)),sy=Math.min(H-sh,Math.max(0,H*fy-sh/2))
 q.save()
 if(r>0){q.beginPath();q.roundRect(x-w/2,y-h/2,w,h,r);q.clip()}
 q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high'
 q.drawImage(im,sx,sy,sw,sh,x-w/2,y-h/2,w,h)
 q.restore()
}
export function textureLabel(q,{x=501,y=1430,ai=true}={}){
 const v=ai?'Minh họa AI':'Minh họa'
 q.save()
 q.font='42px Viet'
 const w=Math.ceil(q.measureText(v).width)+54
 box(q,x-w/2,y-35,w,70,35,'#fffdf7','#8bd7d1',3)
 txt(q,v,x,y,42,'#16435a',w-26)
 q.restore()
}
