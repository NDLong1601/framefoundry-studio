// Nhân vật toàn thân: đứng, đi, chạy, lái xe, ngồi. Mặt, thân trên và tay vẫn của rig.js, arm.js; tệp này thêm hông, chân, giày.
// Đơn vị: đơn vị mặt (gốc ở giữa mặt, hông y 775, mặt đất y 1339). dir = hướng đi trên màn hình. `c` = số chu kỳ bước, một chu kỳ là hai bước.
import {sin,cos,PI,sat,mix,step,grad,group,path,box,oval,stroke,circle} from './lab.js'
import {actor} from './rig.js'
import {hull} from './arm.js'
import {LOOKS} from './cast.js'
export const HIP=775,FLOOR=1339,ANKLE=59,BONE=255,stride=144,runStride=226,BETA=.36
// Quãng đường thân đi được trong một chu kỳ, nhân với k là ra px. Nền phải trôi đúng ngần này thì chân mới bám đất
export const REACH={walk:4*stride,run:4*runStride}
const frac=v=>v-Math.floor(v),lerp=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)]
const tone=(a,b,u)=>{const h=v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)),x=h(a),y=h(b);return '#'+x.map((v,i)=>Math.round(mix(v,y[i],u)).toString(16).padStart(2,'0')).join('')}
// Bước đi của kinematics.js: nửa chu kỳ chân đứng yên trên đất, nửa chu kỳ vung, hai đầu khớp vận tốc nền
export function gait(c,dir,side){
 const phase=frac(c+(side===dir?0:.5)),air=phase>.5,v=sat((phase-.5)*2),arch=sin(PI*v)**2
 return {air,phase,v,dx:dir*stride*(air?-1-2*v+4*step(0,1,v):1-4*phase),lift:arch*(96+31*cos(PI*v)),pitch:.51*arch*cos(PI*v)*dir}
}
// Bước chạy: chạm đất 36% chu kỳ, giữa hai lần chạm có lúc cả hai chân rời đất, gót co về phía mông
export function runGait(c,dir,side){
 const phase=frac(c+(side===dir?0:.5)),air=phase>BETA,v=sat((phase-BETA)/(1-BETA)),half=2*runStride*BETA,m=-4*runStride*(1-BETA),v2=v*v,v3=v2*v,arch=sin(PI*v)**1.6
 return {air,phase,v,dx:dir*(air?mix(-half,half,3*v2-2*v3)+m*(v3-2*v2+v)+m*(v3-v2):half-4*runStride*phase)+dir*18,lift:arch*(150+96*cos(PI*v)),pitch:dir*(.95*arch*cos(PI*v)-.2*arch)}
}
// Hai xương chân dài không đổi; gối gập về phía `bend` (1 = về bên phải màn hình)
export function knee(root,end,bend,L=BONE){
 const dx=end[0]-root[0],dy=end[1]-root[1],d=Math.hypot(dx,dy)||1,h=Math.sqrt(Math.max(0,L*L-d*d*.25))
 return [root[0]+dx*.5+bend*dy*h/d,root[1]+dy*.5-bend*dx*h/d]
}
// ---------- đồ mặc phần dưới của 12 phong cách. kind: pants | shorts | skirt (váy, áo choàng, tạp dề phủ tới y `hem`)
const P=(c,e,l,shoe,o={})=>({kind:'pants',c,e,l,shoe,...o}),SK='#ffb26e',SE='#d9694c',SL='#ffd9a0'
export const BOTTOM={
 'nam-o-nha':P(SK,SE,SL,['dep','#ff7a45','#a82f4f','#ffd36a'],{bare:1,skirt:{c:'#fff0d6',e:'#a8688f',l:'#fffdf0',hem:1070,trim:'#ff7a45'}}),
 'nam-cong-so':P('#29347a','#12153f','#5b6fd0',['tay','#7a3f2c','#3a1a24','#c98a5a']),
 'nam-polo':P('#e8c690','#8f5a3a','#fff0c8',['the-thao','#fff2d4','#0d5560','#1fa58f']),
 'nam-the-thao':P(SK,SE,SL,['the-thao','#ffffff','#5a2340','#ff6b3d'],{bare:1,sock:'#fff2d4',shorts:{c:'#4a2a78',e:'#24123f',l:'#8f6ad0',trim:'#ff6b3d'}}),
 'nam-duong-pho':P('#4a6fc4','#1f2f6a','#9ab8f6',['the-thao','#fff8e9','#3a1f4a','#ff6a5a'],{cuff:'#a9c2f6'}),
 'nam-bep':P('#4a4468','#221c3a','#8f88b4',['tay','#2c2440','#120c20','#6f6690']),
 'nu-o-nha':P(SK,SE,SL,['dep','#ff9ab4','#b0486f','#ffffff'],{bare:1,skirt:{c:'#ffe3ea',e:'#b7689a',l:'#fff8f6',hem:1080,trim:'#ff9ab4'}}),
 'nu-cong-so':P('#4a36a0','#221658','#9b82f0',['bup','#ffd36a','#8a4a2a','#fff0b8'],{slim:.9}),
 'nu-dao-pho':P(SK,SE,SL,['bot','#a8553a','#5a2434','#e8a070'],{bare:1,skirt:{c:'#fff0dc',e:'#b98a7a',l:'#ffffff',hem:1040,trim:'#ffc78a',flare:1}}),
 'nu-the-thao':P('#1b5a80','#0c2c4a','#58c0d8',['the-thao','#ffffff','#12405f','#ffe45c'],{slim:.86}),
 'nu-bep':P('#5a7fc8','#26407c','#a8c4f6',['bup','#ff8a6a','#8a2f45','#ffd0b0'],{slim:.92,skirt:{c:'#ef5a6a',e:'#8f2547',l:'#ff9a90',hem:965,trim:'#fff0c9',front:1}}),
 'nu-da-tiec':P(SK,SE,SL,['got','#ffd36a','#a8702a','#fff4c8'],{bare:1,skirt:{c:'#c22a63',e:'#65175a',l:'#ff7a8a',hem:1060,trim:'#ffd36a',flare:1}})
}
// Phong cách riêng của một phim (vd. 'luoc-nu') mượn đồ dưới của phong cách gốc: BOTTOM['luoc-nu']=BOTTOM['nu-cong-so']
const bottom=look=>BOTTOM[look]||BOTTOM[LOOKS[look]?.fem?'nu-cong-so':'nam-polo']
// ---------- giày. Gốc ở cổ chân, đế ở y ANKLE. yaw -1..1: mũi chĩa trái, ra trước, chĩa phải
function shoe(q,[x,y],[kind,c,e,l],yaw,pitch,dark){
 const s=yaw<0?-1:1,u=Math.abs(yaw),toe=mix(66,128,u),heel=-mix(62,56,u),B=ANKLE,C=dark?tone(c,e,.32):c
 group(q,x,y,1,()=>{
  if(kind==='bot'){path(q,`M-50 -110H50L56 0C${toe*.7} 2 ${toe} 14 ${toe} ${B-16}V${B}H${heel}L${heel+6} 0Z`,C,e,9);path(q,`M-50 -110H50L52 -84H-51Z`,l)}
  else if(kind==='dep'){path(q,`M${heel} ${B-18}H${toe}Q${toe+10} ${B} ${toe-10} ${B}H${heel+8}Q${heel-8} ${B} ${heel} ${B-18}Z`,dark?tone(l,e,.3):l,e,7);oval(q,mix(0,18,u),B-22,mix(46,58,u),20,dark?tone(SK,SE,.3):SK);path(q,`M${mix(-60,-14,u)} ${B-16}C${mix(-56,-4,u)} ${B-66} ${toe*.84} ${B-62} ${toe-4} ${B-16}Z`,C,e,7)}
  else if(kind==='got'||kind==='bup'){const cao=kind==='got'?26:0;path(q,`M${heel+4} ${B-cao-2}C${heel-4} ${B-52} ${heel+16} ${-14} -24 -8C0 26 ${toe*.55} 14 ${toe} ${B-14}Q${toe+6} ${B} ${toe-14} ${B}H${mix(-20,30,u)}Q${mix(-30,0,u)} ${B-cao} ${heel+4} ${B-cao-2}Z`,C,e,8);if(cao)path(q,`M${heel+4} ${B-30}H${heel+30}L${heel+22} ${B}H${heel+8}Z`,C,e,6);path(q,`M-10 6Q${toe*.3} 28 ${toe*.72} 24`,null,l,7)}
  else{const de=kind==='tay'?'#1c1226':'#ffffff';path(q,`M-46 -34H46C52 -10 ${toe*.62} -8 ${toe-8} 14Q${toe+8} 26 ${toe} ${B-12}H${heel}C${heel-8} 14 -54 -8 -46 -34Z`,C,e,9);path(q,`M${heel-2} ${B-20}H${toe+4}Q${toe+10} ${B} ${toe-8} ${B}H${heel+10}Q${heel-8} ${B} ${heel-2} ${B-20}Z`,dark?tone(de,e,.35):de,e,6)
   if(kind==='tay')path(q,`M8 -20Q${toe*.5} -4 ${toe*.8} 12`,null,l,7);else{for(let i=0;i<3;i++)stroke(q,[[mix(-22,14,u)+i*18,-16+i*9],[mix(18,34,u)+i*18,-24+i*10]],'#ffffff',7);path(q,`M${heel+14} 26Q${toe*.1} 34 ${toe*.42} 8`,null,dark?tone(l,e,.3):l,11)}}
 },pitch,1*1,);void s
}
const flip=(q,x,s,fn)=>{if(s>0)return fn();q.save();q.translate(x,0);q.scale(-1,1);q.translate(-x,0);fn();q.restore()}
// ---------- một chân liền khối: viền của đùi, gối, ống trước, màu của cả ba sau, như wholeArm()
function limb(q,b,g,w,dark){
 const {R,K,A}=g,m=(b.slim||1)*w,c=dark?tone(b.c,b.e,.34):b.c,l=dark?tone(b.l,b.e,.4):b.l,e=b.e,d=Math.hypot(A[0]-K[0],A[1]-K[1])||1,u=[(A[0]-K[0])/d,(A[1]-K[1])/d],n=[-u[1],u[0]]
 const r=b.bare?[80,50,44,30]:[97,74,70,54],end=b.bare?A:[A[0]-u[0]*14,A[1]-u[1]*14],draw=(o,col)=>{hull(q,R,r[0]*m+o,K,r[1]*m+o,col);hull(q,K,r[2]*m+o,end,r[3]*m+(b.bare?o:o*.9),col)}
 draw(9,e);draw(0,c)
 const t=[(K[0]-R[0]),(K[1]-R[1])],tl=Math.hypot(...t)||1,h=[-t[1]/tl,t[0]/tl],goc=Math.acos(Math.max(-1,Math.min(1,(t[0]*u[0]+t[1]*u[1])/tl))),truoc=g.bend||1
 const f=v=>v[0]*truoc>0?1:-1,o1=f(h),o2=f(n)
 if(tl>120)stroke(q,[[R[0]+t[0]*.3+h[0]*o1*(r[0]-34)*m,R[1]+t[1]*.3+h[1]*o1*(r[0]-34)*m],[K[0]-t[0]*.12+h[0]*o1*(r[1]-24)*m,K[1]-t[1]*.12+h[1]*o1*(r[1]-24)*m]],l,b.bare?9:12)
 if(d>120)stroke(q,[[K[0]+u[0]*d*.2+n[0]*o2*(r[2]-26)*m,K[1]+u[1]*d*.2+n[1]*o2*(r[2]-26)*m],[K[0]+u[0]*d*.62+n[0]*o2*(r[3]-18)*m,K[1]+u[1]*d*.62+n[1]*o2*(r[3]-18)*m]],l,b.bare?8:10)
 if(goc>.5&&!b.bare){q.save();q.globalAlpha*=sat((goc-.5)/.7)*.5;for(const a of [-.4,.4]){const s=[-(h[0]*o1+n[0]*o2),-(h[1]*o1+n[1]*o2)],sl=Math.hypot(...s)||1,X=s[0]/sl,Y=s[1]/sl,x=X*cos(a)-Y*sin(a),y=X*sin(a)+Y*cos(a);stroke(q,[[K[0]+x*r[2]*m*.86,K[1]+y*r[2]*m*.86],[K[0]+x*r[2]*m*.3,K[1]+y*r[2]*m*.3]],tone(b.c,b.e,.5),7)}q.restore()}
 if(b.sock)group(q,A[0]-u[0]*34,A[1]-u[1]*34,1,()=>{box(q,-34,-46,68,92,12,b.sock,b.e,6)},Math.atan2(u[1],u[0])-PI/2)
 if(b.cuff)group(q,end[0]-u[0]*4,end[1]-u[1]*4,1,()=>box(q,-62*m,-20,124*m,34,9,dark?tone(b.cuff,b.e,.3):b.cuff,b.e,6),Math.atan2(u[1],u[0])-PI/2)
 if(b.shorts){const z=b.shorts,M=lerp(R,K,.8),sc=dark?tone(z.c,z.e,.4):z.c,ga=Math.atan2(K[1]-R[1],K[0]-R[0])-PI/2;q.save();q.translate(...M);q.rotate(ga);q.beginPath();q.rect(-260,-900,520,934);q.restore();q.save();q.clip();const M2=lerp(R,K,1.05);hull(q,R,101*m+8,M2,90*m+8,z.e);hull(q,R,101*m,M2,90*m,sc);q.restore();group(q,M[0],M[1],1,()=>box(q,-97*m,14,194*m,30,10,dark?tone(z.trim,z.e,.3):z.trim,z.e,6),ga)}
}
// Váy, vạt áo choàng, tạp dề: bám theo hai gối, gấu lượn theo bước. Khi ngồi thì phủ trên đùi
function skirt(q,z,legs,seat,sway,fem){
 const W=fem?178:204,[a,b]=[...legs].sort((u,v)=>u.K[0]-v.K[0])
 if(seat){for(const g of legs){const M=lerp(g.R,g.K,1.02);hull(q,g.R,108,M,84,z.e)}for(const g of legs){const M=lerp(g.R,g.K,1.02);hull(q,g.R,100,M,76,z.c)};const g=legs[legs.length-1];stroke(q,[lerp(g.R,g.K,.25),lerp(g.R,g.K,.8)].map(p=>[p[0],p[1]-50]),z.l,12);return}
 const at=(g,y)=>{const [p,r]=y<g.K[1]?[g.R,g.K]:[g.K,g.A],u=sat((y-p[1])/((r[1]-p[1])||1));return mix(p[0],r[0],u)},H=z.hem,f=z.flare?46:20
 const L=Math.min(-W-f,at(a,H)-74-f*.4)+sway*22,R=Math.max(W+f,at(b,H)+74+f*.4)+sway*22,cx=(a.R[0]+b.R[0])/2,l=cx-W,r=cx+W,m=(L+R)/2+cx*.4
 const d=z.front?`M${cx-W*.86} 700H${cx+W*.86}L${R-46} ${H-24}Q${m} ${H+36} ${L+46} ${H-24}Z`:`M${l} 690H${r}C${r+10} 830 ${R} 920 ${R} ${H-14}Q${m} ${H+40} ${L} ${H-14}C${L} 920 ${l-10} 830 ${l} 690Z`
 const nen=grad(q,L,0,R,0,tone(z.c,z.e,.55),z.c,z.c,z.l);path(q,d,nen,z.e,9);q.save();path(q,d,nen);q.clip();path(q,`M${L-20} ${H-52}Q${m} ${H+4} ${R+20} ${H-52}V${H+60}H${L-20}Z`,z.trim);for(const u of [.24,.5,.76])stroke(q,[[mix(l,r,u),800],[mix(L,R,u)+sway*10,H]],tone(z.c,z.e,.28),8);stroke(q,[[r-26,760],[R-34,H-80]],z.l,14);q.restore()
}
// ---------- tính cả dáng một lần: gốc thân, hai chân, chỗ tay vung
// o: {x, ground, k, mode, c, dir, lean, seat (độ cao mặt ngồi), feet:{L:[x,y],R:[x,y]} theo gốc thân của mode ride, soft (đứng: dồn trọng tâm)}
export function stance(o){
 const {mode='stand',c=0,dir=1,k=.6,ground=1330,t=0}=o,go=mode==='walk'||mode==='run',seat=mode==='ride'||mode==='sit',yaw=o.yaw??(go||seat?dir*.8:0)
 const nhun=(m,c)=>m==='walk'?10*cos(4*PI*c):m==='run'?-30*cos(4*PI*(c-BETA/2-.25))+16:m==='stand'?4+4*sin(t*2.4):0,nga=m=>m==='walk'?.05*dir:m==='run'?.18*dir:m==='ride'?.06*dir:0
 const tu=o.tu&&go?o.tu:null,uu=tu?step(0,.16,tu.s):1,bob=mix(tu?nhun(tu.mode,tu.c):0,nhun(mode,c),uu),lean=o.lean??mix(tu?nga(tu.mode):0,nga(mode),uu),shift=mode==='stand'?16*sin(t*1.3)*(o.soft??1):0
 const drop=o.drop??0,hipUp=o.hipUp??(mode==='sit'?mix(390,240,drop):FLOOR-HIP),hy0=FLOOR-hipUp+bob
 let hy=hy0
 // hông đứng ở (shift, hy) tính từ điểm x dưới đất; gốc mặt suy ra từ độ nghiêng
 const hip=[shift,hy],legs=[]
 // chân với quá tầm thì hạ hông xuống, xương không bao giờ dài ra
 for(const dat of [0,1])for(const side of [dir,-dir]){const far=side===dir&&(go||seat),rx=hip[0]+side*mix(94,48,Math.abs(yaw))*(LOOKS[o.look]?.fem?.9:1),R=[rx,hip[1]+6];let A,pitch=0,air=false,sy=yaw?dir:side*.72,bend=dir,v=0
  if(go){const g=(mode==='run'?runGait:gait)(c,dir,side);A=[side*20+g.dx,FLOOR-ANKLE-g.lift-(far?20:0)];pitch=g.pitch;air=g.air;v=g.v
   // bước đầu sau khi đổi dáng: bàn chân đang chống giữ nguyên chỗ cũ, độ lệch chỉ tan dần khi chân nhấc lên
   if(tu&&c<1){const G=m=>m==='run'?runGait:gait,g0=G(mode)(0,dir,side),p0=tu.mode==='stand'?[side*124,0,0]:(p=>[side*20+p.dx,p.lift,p.pitch])(G(tu.mode)(tu.c,dir,side)),w=side===dir?(air?1-v:c<.5?1:0):g0.air?(g.air&&c<.5?(1-v)/(1-g0.v||1):0):(g.air?1-v:0);A[0]+=w*(p0[0]-side*20-g0.dx);A[1]-=w*(p0[1]-g0.lift);pitch+=w*(p0[2]-g0.pitch)}}
  else if(mode==='ride'){const f=o.feet?.[side===dir?'far':'near']||[dir*190,FLOOR-ANKLE];A=f.slice(0,2);pitch=f[2]||0}
  else if(mode==='sit'&&drop<.5){A=[dir*(212+(far?46:0)),FLOOR-ANKLE-(far?20:0)]}
  else if(mode==='sit'){A=[side*128,FLOOR-ANKLE];bend=-side;sy=side*.6}
  else{A=[side*124,FLOOR-ANKLE];bend=side}
  if(go){const w=air?Math.max(0,1-4*v,4*v-3):1,X=Math.min(2*BONE*.98,Math.abs(A[0]-R[0])),can=A[1]-Math.sqrt((2*BONE*.997)**2-X*X)-hy0-6;if(!dat){hy=Math.max(hy,hy0+w*Math.max(0,can));hip[1]=hy;continue}
   const D=Math.hypot(A[0]-R[0],A[1]-R[1]),m=2*BONE*.998/D;if(m<1&&air)A=[R[0]+(A[0]-R[0])*m,R[1]+(A[1]-R[1])*m]}else if(!dat)continue
  let L=BONE;const d=Math.hypot(A[0]-R[0],A[1]-R[1]);if(mode==='sit'&&drop>=.5){L=190;bend=side}
  // đứng: gối chỉ chùng nhẹ, đùi hướng về máy quay nên hình chiếu ngắn lại
  if(mode==='stand')L=d*.5*1.012
  const over=Math.max(0,Math.hypot(A[0]-R[0],A[1]-R[1])-2*L);legs.push({side,far,R,K:knee(R,A,bend,L),A,pitch,air,yaw:sy,bend,over,v})}
 const ox=sin(lean)*HIP+shift,oy=hy-cos(lean)*HIP
 return {mode,dir,k,x:o.x,ground,yaw,lean,bob,hip,legs,seat,o:{x:o.x+k*ox,y:ground-k*FLOOR+k*oy},X:p=>[o.x+k*p[0],ground-k*FLOOR+k*p[1]]}
}
// Tay vung ngược pha chân, chỗ lòng bàn tay theo toạ độ sân khấu cho solve()
export function swing(S,s,{c=0,look,t=0,tu=null}={}){
 // vừa đổi dáng: tay đi từ chỗ cũ sang nhịp mới trong 0,22 giây
 if(tu&&tu.s<.22&&tu.mode!==S.mode){const a=swing({...S,mode:tu.mode},s,{c:tu.c,look,t}),b=swing(S,s,{c,look,t}),u=step(0,.22,tu.s);return {...b,x:mix(a.x,b.x,u),y:mix(a.y,b.y,u)}}
 const {mode,dir,k,lean,o}=S,sh=(LOOKS[look]?.sh||191)*narrowSh(S.yaw,s),A=[s*sh*cos(lean)-324*sin(lean),s*sh*sin(lean)+324*cos(lean)],ph=frac(c+(s===dir?0:.5))
 let a,f;if(mode==='walk'){a=-dir*(.42*cos(2*PI*ph)+.04);f=dir*(.34-.16*cos(2*PI*ph))}else if(mode==='run'){const w=cos(2*PI*(ph-.04));const xa=s===dir?.18:0;a=-dir*(.55*w+.25+xa);f=dir*(1.72-.24*w+xa)}   // khuỷu gập khoảng 90 độ: tay trước lên ngang ngực, tay sau kéo khuỷu ra sau lưng
 else if(mode==='sit'){a=dir*(s===dir?-.35:.16);f=dir*(s===dir?1.12:.95)}   // hai bàn tay đặt trên đùi
 else{a=-s*(s===dir?.2:.27)-s*.02*sin(t*1.7+s);f=s*(s===dir?.2:.5)}   // đứng: tay mở khỏi thân, một tay hơi co
 a+=0;const E=[A[0]+285*sin(a),A[1]+285*cos(a)],W=[E[0]+262*sin(a+f),E[1]+262*cos(a+f)],T=[W[0]+54*sin(a+f),W[1]+54*cos(a+f)]
 return {x:o.x+k*T[0],y:o.y+k*T[1],z:0,pose:[mode==='run'?'fist':'relax',mode==='run'?'fist':'relax',0],angle:undefined,aim:1,lock:0,grip:0,pole:mode==='walk'||mode==='run'?[-dir,.15,0]:[s,.2,-.1]}
}
// Ghế đẩu dưới người ngồi: person({mode:'sit',ghe:1}) hoặc ghe:['màu mặt','màu chân']. h = độ cao mặt ghế
function ghe(q,x,h,c){const [m,g]=Array.isArray(c)?c:['#ff8f6b','#b5713f'],e='#5a2a3a',Y=FLOOR-h;for(const [a,b,u] of [[-84,-104,.72],[88,108,.72],[-136,-172,1],[136,172,1]])path(q,`M${x+a-20} ${Y+30}H${x+a+20}L${x+b+17} ${FLOOR-(u<1?16:0)}H${x+b-17}Z`,u<1?tone(g,e,.35):g,e,8);box(q,x-150,Y+h*.56,300,24,8,g,e,7);box(q,x-186,Y,372,54,24,m,e,9);box(q,x-160,Y+10,250,10,5,'#ffffff66')}
export const narrowSh=(yaw,s)=>1-Math.abs(yaw)*(s*yaw>0?.3:.1)
// Vẽ cả người. Trả về {S, A}: A.L, A.R như actor() để vẽ tay cầm đồ sau vật; `auto` (mặc định) tự vẽ luôn hai tay
// between(q,S): thứ kẹp giữa chân xa và chân gần, vd. thân xe
export function person(q,t,o){
 const S=stance({...o,t}),b=bottom(o.look),dir=S.dir,far=S.seat||S.yaw?dir:0
 const L=o.left||swing(S,-1,{...o,t}),R=o.right||swing(S,1,{...o,t}),side=S.yaw!==0
 globalThis.__leg?.push({mode:S.mode,k:S.k,x:S.x,ground:S.ground,legs:S.legs.map(g=>({s:g.side,R:S.X(g.R),K:S.X(g.K),A:S.X(g.A),air:g.air,over:g.over,bend:g.bend,dir}))})
 const leg=g=>{limb(q,b,g,LOOKS[o.look]?.fem?.94:1,g.far);const s=g.yaw<0?-1:1;flip(q,g.A[0],s,()=>shoe(q,g.A,b.shoe,Math.abs(g.yaw),g.pitch*s,g.far))}
 const inner=fn=>group(q,o.x,S.ground-S.k*FLOOR,S.k,fn)
 if(o.shade!==0&&S.mode!=='ride')inner(()=>{for(const g of S.legs){const h=sat(1-(FLOOR-ANKLE-g.A[1])/230);oval(q,g.A[0]+(g.yaw)*24,FLOOR+(g.far?-16:4),mix(56,104,h),mix(8,16,h),'#1a0a2a'+Math.round(30+66*h).toString(16))}})
 const legs=()=>inner(()=>{
  if(o.ghe)ghe(q,S.hip[0]+dir*18,FLOOR-S.hip[1]-88,o.ghe)
  const [a,z]=S.legs;leg(a)
  if(o.between){q.save();q.translate(0,FLOOR-S.ground/S.k);q.scale(1/S.k,1/S.k);q.translate(-o.x,0);o.between(q,S);q.restore()}
  if(!b.bare||b.shorts||!b.skirt||b.skirt.front){const w=(LOOKS[o.look]?.fem?150:176)*mix(1,.86,Math.abs(S.yaw)),z2=b.shorts||b;for(const [r,c] of [[9,z2.e],[0,z2.c]])hull(q,[S.hip[0]-w*.42,S.hip[1]-34],w*.56+r,[S.hip[0]+w*.42,S.hip[1]-34],w*.56+r,c)}
  leg(z);if(b.skirt){q.save();q.translate(S.hip[0],S.hip[1]-HIP);const mv=p=>[p[0]-S.hip[0],p[1]-S.hip[1]+HIP];skirt(q,b.skirt,S.legs.map(g=>({...g,R:mv(g.R),K:mv(g.K),A:mv(g.A)})),S.seat,o.sway??(S.mode==='stand'?.2*sin(t*2):-dir*.7+.4*sin(4*PI*(o.c||0))),LOOKS[o.look]?.fem);q.restore()}
 })
 const A=actor(q,t,{...o,...S.o,k:S.k,lean:S.lean,turn:o.turn??(side?dir*.75:0),dx:o.dx??(side?dir*.8:0),left:L,right:R,full:1,yaw:S.yaw,farArm:o.farArm===0?0:far,below:legs})
 if(o.auto!==0){for(const s of [-1,1])if(s!==far||o.farArm===0){const a=s<0?A.L:A.R;a.fore();a.hand('all')}}
 return {S,A}
}
