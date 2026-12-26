// Arms with real bones. Both segments keep one length in 3D; the picture is their projection,
// so an arm can foreshorten but never stretch, and the elbow can only travel around its circle.
import {sin,cos,PI,mix,step,group,box,oval,circle,stroke,complexion} from './lab.js'
export const UPPER=285,FORE=262,HAND=54
const wrap=a=>{a=(a+PI)%(2*PI);return (a<0?a+2*PI:a)-PI}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// The elbow turns on the circle normal to shoulder -> wrist. Constrain its
// depth on that circle, preserving BOTH bone lengths and the wrist target.
// |bone.z| <= L sqrt(1 - projectedFraction²) bounds foreshortening in XY.
const MIN_VIEW=.44,DEPTH=Math.sqrt(1-MIN_VIEW**2)
function elbow(A,W,u,a,r,pole,side,guide){
 const c=A.map((v,i)=>v+u[i]*a),xy=Math.hypot(u[0],u[1])
 // Orthogonal axes in the elbow plane: across the screen and into depth.
 // When the wrist points down the lens the XY axis is undefined. Use
 // the projected pole itself, with an outward fallback for a zero pole.
 if(xy<1e-7){
  const [px,py]=Math.hypot(pole[0],pole[1])>1e-8?pole:[side,1]
  const dir=[px,py,-(u[0]*px+u[1]*py)/u[2]],scale=r/Math.hypot(...dir)
  return c.map((v,i)=>v+dir[i]*scale)
 }
 const x=u[0]/xy,y=u[1]/xy
 const across=[-y,x,0],deep=[-x*u[2],-y*u[2],xy]
 const size=Math.hypot(...pole)||1
 const h=side*dot(pole,across)/size,v=dot(pole,deep)/size
 const span=r*xy
 // Close to the shoulder, the visible part of the circle separates into
 // two arcs. Stay on the same anatomical arc throughout a reach. While
 // extending, release the guide gradually so the free arm can swing back.
 const dz=W[2]-A[2]
 const lo=Math.max(-UPPER*DEPTH,dz-FORE*DEPTH)
 const hi=Math.min(UPPER*DEPTH,dz+FORE*DEPTH)
 const z0=c[2]-A[2]
 const near=step(.24,0,Math.hypot(h,v))
 const bias=guide+near*(1-guide)
 const h1=Math.hypot(h,.12)
 const phi=Math.atan2(v,h)
 // Blend angles, not vectors, so opposing directions never cancel. Crossing
 // the phase cut at ±π during a reach must not swap the elbow side.
 const guided=Math.atan2(v,h1)
 const theta=mix(phi< -PI/2?phi+2*PI:phi,guided,bias)
 let z=sin(theta)
 if(span>1e-8){
  const lower=(lo-z0)/span,upper=(hi-z0)/span
  const pad=Math.min(.07,(upper-lower)/2)
  if(pad>0&&lower<=1&&upper>=-1){
   const a0=Math.min(pad,1+lower),a1=Math.min(pad,1-upper)
   if(a0>0&&z<lower+a0)z=lower+a0*Math.exp((z-lower-a0)/a0)
   if(a1>0&&z>upper-a1)z=upper-a1*Math.exp((upper-a1-z)/a1)
  }else z=clamp((dz*UPPER/(UPPER+FORE)-z0)/span,-1,1)
 }
 z=clamp(z,-1,1)
 const lateral=side*(cos(theta)<0?-1:1)*Math.sqrt(Math.max(0,1-z*z))
 return c.map((v,i)=>v+r*(lateral*across[i]+z*deep[i]))
}
// A shoulder, T palm centre (x,y,z in actor units), s side, opt.pole = where the elbow would like to be
export function solve(A0,T,s,opt){
 const up=step(-20,-330,T[1]-A0[1]),A=[A0[0]-s*14*up,A0[1]-46*up,0]
 const pole=opt.pole||[s*.8,.62,-.25],cup=opt.cup||0,size=opt.size||1
 // Reach progress and the palm target are independent of the iterated
 // wrist angle. Do not pick a new bend direction at each iteration.
 const reach=opt.swing!=null?clamp(1.95*(1-opt.swing),0,1):step(560,375,Math.hypot(T[0]-A[0],T[1]-A[1]))
 // Manual poses often place a hand across the chest. Preserve lateral
 // direction from the supplied pole, unless it points into the lens.
 const manual=opt.swing==null&&opt.pole&&opt.elbowSide==null
 const axial=manual?step(.32,.75,Math.abs(pole[2])/(Math.hypot(...pole)||1)):1
 const guide=opt.elbowSide==='pole'?0:reach*axial
 const side=opt.elbowSide===-s?-s:s
 let th=opt.angle??0,W,E,over=0,nat=0
 for(let n=0;n<14;n++){
  const g=opt.grip||0,lx=s*22*g,ly=HAND
  const o1=[lx*cos(th)-ly*sin(th),lx*sin(th)+ly*cos(th)],o2=[s*196*.92*size,26*size]
  W=[T[0]+mix(o1[0],o2[0],cup),T[1]+mix(o1[1],o2[1],cup),T[2]]
  let v=[W[0]-A[0],W[1]-A[1],W[2]-A[2]],d=Math.hypot(...v)
  const max=UPPER+FORE-3;over=Math.max(0,d-max)
  if(over){v=v.map(c=>c*max/d);W=v.map((c,i)=>A[i]+c);d=max}
  const min=70;if(d<min){const z=Math.sqrt(min*min-Math.min(min*min,v[0]**2+v[1]**2));v[2]=z;W[2]=A[2]+z;d=Math.hypot(...v)}
  const u=v.map(c=>c/d),a=(UPPER**2-FORE**2+d*d)/(2*d),r=Math.sqrt(Math.max(0,UPPER**2-a*a))
  E=elbow(A,W,u,a,r,pole,side,guide)
  nat=Math.atan2(W[1]-E[1],W[0]-E[0])+PI/2
  const lock=+(opt.lock||0),free=nat+(opt.angle==null?0:(opt.aim??1)*clamp(wrap(opt.angle-nat),-.85,.85)),want=free+lock*wrap((opt.angle??0)-free)
  th+=wrap(want-th)*.6
 }
 return {A,E,W,th,bend:wrap(th-nat),over}
}
export function hull(q,p,r,e,f,c){
 const dx=e[0]-p[0],dy=e[1]-p[1],d=Math.hypot(dx,dy);q.fillStyle=c;q.beginPath()
 if(d<=Math.abs(r-f)+.5){q.arc(...(r>f?[p[0],p[1],r]:[e[0],e[1],f]),0,2*PI);q.fill();return}
 const a=Math.atan2(dy,dx),b=Math.acos((r-f)/d)
 q.arc(p[0],p[1],r,a+b,a+2*PI-b);q.arc(e[0],e[1],f,a-b,a+b);q.closePath();q.fill()
}
const round=hull
const lerp=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const pha=(a,b,u)=>{const h=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16));const x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],u)).toString(16).padStart(2,'0')).join('')}
// Như hull nhưng đầu xa cắt phẳng, cho cổ tay áo và gấu tay
const taper=(q,p,r,e,f,c)=>{const dx=e[0]-p[0],dy=e[1]-p[1],d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;circle(q,p[0],p[1],r,c);q.fillStyle=c;q.beginPath();q.moveTo(p[0]+nx*r,p[1]+ny*r);q.lineTo(e[0]+nx*f,e[1]+ny*f);q.lineTo(e[0]-nx*f,e[1]-ny*f);q.lineTo(p[0]-nx*r,p[1]-ny*r);q.closePath();q.fill()}
export function upperArm(q,j,p,s){
 const {A,E}=j,m=p.slim||1,hull=(q,a,r,b,f,c)=>round(q,a,r*m,b,f*m,c)
 if(p.short){const M=lerp(A,E,.74),d=Math.hypot(E[0]-A[0],E[1]-A[1])||1,ux=(E[0]-A[0])/d,uy=(E[1]-A[1])/d
  hull(q,A,50,E,45,complexion.edge);hull(q,A,48,E,41,complexion.skin);const G=[M[0]+ux*44,M[1]+uy*44];taper(q,A,76*m,d>90?G:M,73*m,p.shade);taper(q,A,76*m,d>90?G:M,65*m,p.coat)
  if(d>90)group(q,M[0]+ux*44,M[1]+uy*44,m,()=>{box(q,-13,-66,26,132,12,p.trim);box(q,-13,-66,9,132,4,p.shirt)},Math.atan2(uy,ux));return}
 hull(q,A,75,E,74,p.shade);hull(q,A,76,E,64,p.coat)
 const n=[E[1]-A[1],A[0]-E[0]],l=Math.hypot(...n)||1,o=n[0]*s>0?1:-1,nx=n[0]/l*o,ny=n[1]/l*o
 if(l>70)stroke(q,[[A[0]+nx*52,A[1]+ny*52],[E[0]+nx*44,E[1]+ny*44]],s===1?'#ffe9a8':p.light,12)
}
// Ống tay liền một khối: viền của cả hai đoạn trước, màu áo của cả hai đoạn sau, nên khuỷu không còn vết ghép.
// Nếp gấp mọc từ hõm khuỷu, gập càng nhiều càng rõ, duỗi thẳng thì mất.
// `wear` paints whatever sits on the wrist: local x runs along the arm to the hand, y across it. `slide` bares the wrist.
export function wholeArm(q,j,p,s,skin,wear,slide=0){
 const {A,E,W}=j,d=Math.hypot(W[0]-E[0],W[1]-E[1])||1,u=[(W[0]-E[0])/d,(W[1]-E[1])/d],la=Math.hypot(A[0]-E[0],A[1]-E[1])||1,b=[(A[0]-E[0])/la,(A[1]-E[1])/la],z=1+clamp(W[2],-100,400)/1700,m=p.slim||1,ang=Math.atan2(u[1],u[0])
 const n=[-u[1],u[0]],trong=n[0]*b[0]+n[1]*b[1]>0?1:-1,goc=Math.acos(clamp(u[0]*b[0]+u[1]*b[1],-1,1)),gap=clamp((2.4-goc)/1.2,0,1),de=clamp((1.5-goc)/.45,0,1),kin=clamp((1-goc)/.35,0,1)
 const cut=Math.min(mix(38,146,slide),d*.68),C=[W[0]-u[0]*cut,W[1]-u[1]*cut],at=(v,o,r)=>[E[0]+u[0]*v+n[0]*o*r,E[1]+u[1]*v+n[1]*o*r]
 // mép cẳng tay chạy vào trong khối áo một đoạn: đường gấp ở khuỷu, và là viền khi cẳng tay nằm đè lên bắp tay
 const mep=(r0,r1,dai,c,w)=>{const L=dai-6,vao=Math.min(r0/Math.tan(Math.max(.2,goc)/2)*.7,r0*1.35);for(const [o,k] of [[trong,de],[-trong,kin]]){if(k<=.02||L-vao<12)continue;const a=at(vao,o,mix(r0,r1,vao/dai)),e=at(L,o,mix(r0,r1,L/dai));q.save();q.globalAlpha*=k;q.lineCap='round';stroke(q,[a,e],c,w);q.restore()}}
 const n2=[b[1],-b[0]],o2=n2[0]*s>0?1:-1
 if(p.short){
  const vien=complexion.edge,M=lerp(A,E,.74)
  hull(q,A,50*m,E,48*m,vien);hull(q,E,48*m,W,37*z,vien);hull(q,A,46*m,E,43*m,skin);hull(q,E,43*m,W,32*z,skin)
  const G=la>90?[M[0]-b[0]*44,M[1]-b[1]*44]:M;taper(q,A,76*m,G,73*m,p.shade);taper(q,A,76*m,G,65*m,p.coat)
  if(la>90)group(q,M[0]-b[0]*44,M[1]-b[1]*44,m,()=>{box(q,-13,-66,26,132,12,p.trim);box(q,-13,-66,9,132,4,p.shirt)},Math.atan2(-b[1],-b[0]))
  if(goc<1.25){const a0=Math.max(d*.22,46);hull(q,at(a0,1,0),mix(43*m,32*z,a0/d),W,32*z,skin);for(const o of [1,-1])if(o===trong||goc<.8)stroke(q,[at(a0,o,mix(45*m,34*z,a0/d)),at(d-8,o,34*z)],vien,5)}
  const o=n[0]*s>0?1:-1;if(d>120)stroke(q,[at(goc<1.25?Math.max(d*.22,46)+8:30,o,27),at(d-30,o,20*z)],'#ffd9a0',9)
 }else{
  hull(q,E,40,W,37*z,complexion.edge);hull(q,E,36,W,32*z,skin)
  if(slide>.3&&slide<1.1)group(q,W[0]-u[0]*66,W[1]-u[1]*66,z,()=>{box(q,-66,-29,130,9,4,'#ffd9a0');box(q,-70,14,130,14,7,'#e98a5466');for(const x of [-6,4])stroke(q,[[x,-20],[x+3,0],[x,20]],'#d9774a66',3)},ang)
  const f=d-cut,R=60*z*m,r=52*z*m
  hull(q,A,75*m,E,74*m,p.shade);taper(q,E,74*m,C,R,p.shade);hull(q,A,76*m,E,64*m,p.coat);taper(q,E,64*m,C,r,p.coat)
  mep(67*m,54*z*m,f,pha(p.shade,p.coat,.5),6)   // cùng tông áo, chỉ hiện khi cẳng tay đè lên bắp tay
  const bo=n2[0]*o2*u[0]+n2[1]*o2*u[1]>0,het=bo?clamp(1-(64/Math.tan(Math.max(.4,goc)/2)+26)/la,.2,.72):.72   // vệt sáng dừng trước hõm khuỷu
  if(la>90)stroke(q,[[A[0]+n2[0]*o2*52*m,A[1]+n2[1]*o2*52*m],[A[0]-b[0]*la*het+n2[0]*o2*46*m,A[1]-b[1]*la*het+n2[1]*o2*46*m]],s===1?'#ffe9a8':p.light,12)
  const o=n[0]*s>0?1:-1;if(f>90)stroke(q,[at(o===trong?64:16,o,42*m),at(f-20,o,36*z*m)],p.light,10)
  // hai nếp vải tỏa ra từ hõm khuỷu
  if(gap>.05&&f>70){const h=at(Math.min(58/Math.tan(Math.max(.5,goc)/2),f*.6),trong,58*m),v=[u[0]+b[0],u[1]+b[1]],l=Math.hypot(...v)||1,x=-v[0]/l,y=-v[1]/l;q.save();q.globalAlpha*=gap;q.lineCap='round'
   for(const g of [-.42,.42]){const X=x*cos(g)-y*sin(g),Y=x*sin(g)+y*cos(g);stroke(q,[[h[0]+X*20,h[1]+Y*20],[h[0]+X*52*m,h[1]+Y*52*m]],p.fold||'#0000001c',7)}q.restore()}
  group(q,C[0],C[1],z*m,()=>{box(q,-30,-62,60,124,17,p.shade);box(q,-27,-60,54,118,15,p.shirt);box(q,14,-56,6,110,3,p.trim);oval(q,-6,-o*36,8,8,'#ffd36a','#a8702a',2.5)},ang)
 }
 if(wear)group(q,W[0]-u[0]*68*z,W[1]-u[1]*68*z,z,()=>wear(q,Math.cos(ang)<-.05),ang)
}
export function wristPoint(j){const {E,W}=j,d=Math.hypot(W[0]-E[0],W[1]-E[1])||1,z=1+clamp(W[2],-100,400)/1700;return [W[0]-(W[0]-E[0])/d*68*z,W[1]-(W[1]-E[1])/d*68*z,Math.atan2(W[1]-E[1],W[0]-E[0]),z]}
// ---- hands: every pose is the same set of joints, so poses open and close instead of swapping
const row=(f)=>[0,1,2,3].map(f)
const fold=i=>[[-31+21*i,-26],[-32+21.5*i,-47+3*Math.abs(i-1.2)],[-28+20*i,-8]]
const POSE={
 open:{palm:[0,2,48,52],f:row(i=>{const a=(i-1.45)*.25,L=[80,92,87,68][i],b=[-31+21*i,-26];return [b,[b[0]+L*.5*sin(a),b[1]-L*.5*cos(a)],[b[0]+L*sin(a*1.12),b[1]-L*cos(a*1.12)]]}),c:[0,0,0,0],th:[[-26,24],[-60,2],[-80,-32]]},
 soft:{palm:[0,2,47,51],f:row(i=>{const a=(i-1.45)*.09,L=[74,86,82,64][i],b=[-31+21*i,-26];return [b,[b[0]+L*.5*sin(a),b[1]-L*.5*cos(a)],[b[0]+L*sin(a)+4,b[1]-L*.94*cos(a)]]}),c:[0,0,0,0],th:[[-26,24],[-55,0],[-58,-34]]},
 relax:{palm:[0,2,46,50],f:row(i=>[[-31+21*i,-24],[-32+21*i,-50+2*i],[-25+19*i,-66+5*Math.abs(i-1.3)]]),c:[.2,.2,.2,.2],th:[[-26,24],[-50,2],[-44,-30]]},
 fist:{palm:[0,2,49,50],f:row(fold),c:[1,1,1,1],th:[[-34,26],[-26,10],[10,8]]},
 one:{palm:[0,2,48,50],f:[[[-31,-26],[-33,-76],[-34,-120]],fold(1),fold(2),fold(3)],c:[0,1,1,1],th:[[-34,26],[-24,10],[14,6]]},
 two:{palm:[0,2,48,50],f:[[[-30,-26],[-41,-76],[-53,-120]],[[-8,-28],[2,-78],[13,-124]],fold(2),fold(3)],c:[0,0,1,1],th:[[-34,26],[-18,12],[22,8]]},
 // round a stem: four fingers in front, the thumb closes behind the object
 grip:{palm:[18,4,42,54],f:row(i=>[[40,-43+25*i],[0,-49+25.5*i],[[-46,-52,-48,-36][i],-45+25*i]]),c:[1,1,1,1],th:[[24,-26],[-4,-62],[-38,-70]]},
 // ngón cái giơ lên: bốn ngón gập ngang, ngón cái dựng
 like:{palm:[14,2,44,54],f:row(i=>[[34,-37+25*i],[-2,-43+25.5*i],[[-42,-46,-42,-32][i],-39+25*i]]),c:[1,1,1,1],th:[[16,-30],[6,-78],[0,-124]]},
 // cầm vật từ mép: bốn ngón vòng ra sau, ngón cái vắt ra trước. Vẽ 'all' sau vật rồi 'thumb' trước vật
 nam:{palm:[0,2,48,52],f:row(i=>{const L=[66,78,76,60][i],b=[-31+21*i,-26];return [b,[b[0]+1,b[1]-L*.5],[b[0]+3,b[1]-L]]}),c:[0,0,0,0],th:[[-26,20],[-52,-18],[-34,-76]]},
 // the back of the hand (b:1): the thumb changes sides, fingertips turn away from us
 rest:{b:1,palm:[0,4,47,50],f:row(i=>[[-31+21*i,-22],[-33+22*i,-50+4*Math.abs(i-1.3)],[-27+20*i,-74+7*Math.abs(i-1.3)]]),c:[0,0,0,0],th:[[-26,26],[-50,2],[-47,-34]]},
 flat:{b:1,palm:[0,4,47,50],f:row(i=>{const L=[78,90,86,68][i],a=(i-1.45)*.07;return [[-31+21*i,-22],[-31+21*i+L*.5*sin(a),-22-L*.5],[-31+21*i+L*sin(a),-22-L]]}),c:[0,0,0,0],th:[[-26,26],[-56,2],[-66,-32]]},
 aim:{b:1,palm:[0,4,48,50],f:[[[-31,-22],[-33,-74],[-34,-122]],...[1,2,3].map(i=>[[-31+21*i,-20],[-32+21.5*i,-40],[-29+20.5*i,-50+4*(i-1)]])],c:[0,1,1,1],th:[[-24,26],[-48,0],[-52,-32]]}
}
const L2=(a,b,u)=>a.map((v,i)=>Array.isArray(v)?L2(v,b[i],u):mix(v,b[i],u))
export function blendPose([a,b,u]){const A=POSE[a],B=POSE[b];return {palm:L2(A.palm,B.palm,u),f:L2(A.f,B.f,u),c:L2(A.c,B.c,u),th:L2(A.th,B.th,u),g:mix(+(a==='grip'),+(b==='grip'),u),b:mix(A.b||0,B.b||0,u)}}
const finger=(q,pts,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(...pts[0]);q.quadraticCurveTo(pts[1][0]*2-(pts[0][0]+pts[2][0])/2,pts[1][1]*2-(pts[0][1]+pts[2][1])/2,...pts[2]);q.stroke()}
// part: 'all', or 'palm' + 'fingers' around something held, or 'back' + 'thumb' for a flat thing pinched at its edge
export function drawHand(q,x,y,k,s,angle,pose,part='all',turn=1,tone){
 const [S,C,F,N]=tone||complexion.palm,H=blendPose(pose),back=H.b>.5
 const w=cos(PI*H.b),flip=(w<0?-1:1)*Math.max(.3,Math.abs(w)) // the hand rolls over, edge-on for a moment
 const palm=()=>{const [a,b,c,d]=H.palm;oval(q,a,b,c+4,d+4,S);hull(q,[a*.6,38],26,[a*.8,14],40,C);oval(q,a,b,c,d,C)}
 const thumb=()=>{finger(q,H.th,35,S);finger(q,H.th,28,back?C:F);if(H.g<.5&&!back)circle(q,H.th[0][0]+5,H.th[0][1],15,C)}
 const nail=(f,z=1)=>{const [m,t]=[f[1],f[2]];oval(q,mix(m[0],t[0],.9),mix(m[1],t[1],.9),7*z,9*z,N,null,0,Math.atan2(t[1]-m[1],t[0]-m[0])+PI/2)}
 group(q,x,y,k,()=>{
  q.scale(s*turn*flip,1)
  if(back){
   if(part==='fingers')return
   if(part!=='back')thumb()
   if(part==='thumb')return
   H.f.forEach(f=>{finger(q,f,31,S);finger(q,f,25,C)})
   palm();H.f.forEach((f,i)=>{circle(q,f[0][0],f[0][1]+2,13.5,C);q.beginPath();q.arc(f[0][0],f[0][1]+7,9,PI*1.18,PI*1.82);q.strokeStyle='#d9774a88';q.lineWidth=3.5;q.stroke();if(H.c[i]<.5&&f[2][1]<-84)nail(f)})
   return
  }
  if(part!=='fingers'&&part!=='thumb'){if(H.g>.5)thumb();palm()}
  if(part!=='palm'&&part!=='thumb')
   H.f.forEach((f,i)=>{finger(q,f,31,S);finger(q,f,25,H.c[i]>.5?F:C);if(H.c[i]<.5)circle(q,f[0][0],f[0][1]+4,13.5,C)
    if(H.c[i]<.5){q.save();q.globalAlpha*=.5;nail(f,.88);q.restore()}})
  if(part!=='palm'&&part!=='back'&&H.g<=.5)thumb()
 },angle)
}
