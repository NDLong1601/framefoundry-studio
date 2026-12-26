export const ink='#071733',white='#fff8e9',mint='#64f1d3',orange='#ffae40',hot='#ff604f',cyan='#46cce9',navy='#163265'
// Cùng ánh sáng cho mặt, tai, cánh tay, bàn tay và chân. Giữ nguyên ảnh shop.
export const fresh=globalThis.film?.tone!=='original'
export const complexion=fresh?{
 face:['#f48b79','#ffb087','#ffcca2','#ffe4b8'],skin:'#ffc095',edge:'#d97864',cheek:'#ff967e',sun:'#ffe1ac',
 shade:'#c455522d',blush:'#ff7b7692',palm:['#c86357','#ffc095','#ffd0ac','#ffead2'],light:'#ffe4be'
}:{
 face:['#eb6356','#ff985f','#ffb870','#ffdb89'],skin:'#ffb26e',edge:'#d9694c',cheek:'#fc765b',sun:'#ffe28c',
 shade:'#cf455252',blush:'#ff6855b5',palm:['#d2604a','#ffb26e','#ffc082','#ffe0b8'],light:'#ffd9a0'
}
export const {sin,cos,PI,abs,sqrt}=Math,tau=PI*2
export const sat=x=>Math.max(0,Math.min(1,x)),mix=(a,b,t)=>a+(b-a)*t
export const step=(a,b,t)=>{const k=sat((t-a)/(b-a));return k*k*(3-2*k)}
export const arc=(a,b,t)=>sin(PI*sat((t-a)/(b-a)))
export function pop(t,d=.31){const k=sat(t/d)-1;return 1+2.41*k**3+1.41*k*k}
export function rng(seed=142){return ()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)}
export function group(q,x,y,k,fn,r=0,ky=k){q.save();q.translate(x,y);q.rotate(r);q.scale(k,ky);fn();q.restore()}
export function shadow(q,color,blur,x=0,y=0){q.shadowColor=color;q.shadowBlur=blur;q.shadowOffsetX=x;q.shadowOffsetY=y}
export function grad(q,x,y,X,Y,...colors){const g=q.createLinearGradient(x,y,X,Y);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
export function fill(q,c,e,w=2,p){
 if(c){q.fillStyle=c;p?q.fill(p):q.fill()}
 if(e&&w>0){q.strokeStyle=e;q.lineWidth=w;p?q.stroke(p):q.stroke()}
}
export function path(q,d,c,e,w){const p=new Path2D(d);fill(q,c,e,w,p);return p}
export function box(q,x,y,w,h,r,c,e,b){q.beginPath();q.roundRect(x,y,w,h,r);fill(q,c,e,b)}
export function oval(q,x,y,w,h,c,e,b,a=0){q.beginPath();q.ellipse(x,y,Math.max(0,w),Math.max(0,h),a,0,tau);fill(q,c,e,b)}
export function circle(q,x,y,r,c,e,b){oval(q,x,y,r,r,c,e,b)}
export function stroke(q,pts,c,w=4){q.beginPath();for(const a of pts)q.lineTo(...a);fill(q,null,c,w)}
export function glow(q,x,y,r,c){const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#00000000');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
export function fade(q,y,y1,c){q.fillStyle=grad(q,0,y,0,y1,'#00000000',c);q.fillRect(0,y,1080,y1-y)}
export function txt(q,v,x,y,size,c=white,w=960,font='Viet',align='center'){
 q.textAlign=align;q.textBaseline='middle';q.font=size+'px '+font;q.fillStyle=c;q.fillText(v,x,y,w)
}
export function wrap(q,v,size,w){
 q.font=size+'px Viet'
 let arr=['']
 for(const word of v.split(/\s+/)){
  const test=(arr.at(-1)+' '+word).trim()
  if(q.measureText(test).width>w&&arr.at(-1))arr.push(word)
  else arr[arr.length-1]=test
 }
 return arr
}
export function capsule(q,v,x,y,size,bg=ink,c=white,pad=34){
 q.font=size+'px Viet';let w=Math.min(920,q.measureText(v).width),h=size*1.52
 box(q,x-w/2-pad,y-h/2,w+pad*2,h,h*.38,bg)
 txt(q,v,x,y+1,size,c,w+1)
}
export function spark(q,x,y,r,c=white,rad=0){
 group(q,x,y,r,()=>path(q,'M0 -1 Q.1 -.12 .83 0 Q.1 .12 0 1 Q-.1 .12 -.83 0 Q-.1 -.12 0 -1Z',c),rad)
}
export function leader(q,[x,y],[X,Y],v,t,c=orange,size=48){
 if(t<=0)return
 const k=step(0,.235,t),m=pop(t-.138,.22),p=t*1.52%1
 q.save()
 q.globalAlpha=1-p;circle(q,x,y,21+69*p,null,c,7-4*p);q.restore()
 const bend=mix(x,X,.41),end=[mix(x,X,k),mix(y,Y,k)]
 for(const [w,col] of [[13,ink],[6,c]])stroke(q,[[x,y],[mix(x,bend,k),end[1]],end],col,w)
 circle(q,x,y,19,c,ink,5);circle(q,x,y,8,ink)
 if(v&&m>0)group(q,X,Y,m,()=>{capsule(q,v,0,7,size,ink);capsule(q,v,0,0,size,c,ink)})
}
export function lens(q,x,y,r,paint,c=mint){
 if(r<=0)return
 q.save();circle(q,x,y,r+10,ink,c,6);circle(q,x,y,r,null,white,3)
 q.clip();q.translate(x,y);paint(r);q.restore()
}
export function drop(q,x,y,k,c='#37bcec',rot=0){
 group(q,x,y,k,()=>{
  path(q,'M0 -1.55C-.27 -.8 -1 -.29 -1 .18A1 1 0 0 0 1 .18C1 -.29 .27 -.8 0 -1.55Z',grad(q,-.36,-1,.4,1,'#c4ffff',c,'#1483e0'),'#88efff',.059)
  oval(q,-.38,-.06,.15,.34,'#ffffffcf',null,0,.46)
 },rot)
}
export function arrow(q,x,y,X,Y,c=orange,w=9){
 const a=Math.atan2(Y-y,X-x),l=w*2.38
 stroke(q,[[x,y],[X,Y]],c,w)
 stroke(q,[[X-l*cos(a-.7),Y-l*sin(a-.7)],[X,Y],[X-l*cos(a+.7),Y-l*sin(a+.7)]],c,w)
}
export function photo(q,img,x,y,h,r=0){
 const w=h*img.width/img.height
 group(q,x,y,1,()=>q.drawImage(img,-w/2,-h,w,h),r)
}
export function section(q,edge,depth,paint){
 q.save();q.beginPath();for(const pt of edge)q.lineTo(...pt)
 for(const [x,y] of [...edge].reverse())q.lineTo(x,y+depth)
 q.closePath();q.clip();paint();q.restore()
}
export function ripple(q,x,y,t,c=mint,w=211){
 for(let i=0;i<2;i++){const k=sat((t-i*.11)/.51);if(!k)continue
 q.save();q.globalAlpha*=1-k;oval(q,x,y,w*k,w*k*.19,null,c,7);q.restore()}
}
export function bubble(q,x,y,r){
 q.save();circle(q,x,y,r,'#b4f5fe22','#b5ffff9c',2)
 oval(q,x-r*.39,y-r*.554,r*.28,r*.081,'#ffffffd9',null,0,-.659)
 q.beginPath();q.arc(x,y,r*.86,.61,1.63);fill(q,null,'#ffbbb999',3);q.restore()
}
