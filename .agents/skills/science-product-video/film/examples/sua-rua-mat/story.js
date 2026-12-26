import {ink,white,mint,orange,hot,cyan,sin,cos,PI,tau,abs,sqrt,sat,mix,step,arc,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,glow,spark,leader,drop,bubble,ripple,arrow,capsule,txt,fill} from './lab.js'
import {actor,transform} from './rig.js'
import {cart} from './motion.js'
import {skin} from './skin.js'
import {cupBack,cupFront,puddle,pour,cream,creamTop,squeeze,creamHit} from './fluid.js'
export const D=35.71
// One set, one boy, one continuous clock. K = eased keyframes for numbers or [arrays].
// Monotone cubic: motion flows through a key, and rests only where two keys agree or the direction turns.
const slope=(x,y,i)=>{if(i===0||i===x.length-1)return 0;const h=x[i]-x[i-1],g=x[i+1]-x[i],a=(y[i]-y[i-1])/h,b=(y[i+1]-y[i])/g;return a*b<=0?0:3*(h+g)/((2*g+h)/a+(g+2*h)/b)}
const ease=(t,x,y)=>{let i=0;while(t>x[i+1])i++;const h=x[i+1]-x[i],u=(t-x[i])/h,m=slope(x,y,i)*h,n=slope(x,y,i+1)*h,u2=u*u,u3=u2*u;return y[i]*(2*u3-3*u2+1)+m*(u3-2*u2+u)+y[i+1]*(3*u2-2*u3)+n*(u3-u2)}
const K=(t,...a)=>{if(t<=a[0][0])return a[0][1];if(t>=a.at(-1)[0])return a.at(-1)[1];const x=a.map(k=>k[0]);return Array.isArray(a[0][1])?a[0][1].map((_,j)=>ease(t,x,a.map(k=>k[1][j]))):ease(t,x,a.map(k=>k[1]))}
// finger poses: [time the change starts, pose, seconds it takes]
const G=(t,...a)=>{let i=a.findLastIndex(k=>t>=k[0]);if(i<=0)return [a[0][1],a[0][1],0];return [a[i-1][1],a[i][1],step(a[i][0],a[i][0]+(a[i][2]||.2),t)]}
const spring=(a,f=17,d=6)=>a<0?0:1-Math.exp(-d*a)*cos(f*a)
const COUNTER=1335

// ---------- acting ----------
const RUB=14.5 // scrubbing: 2.3 strokes a second, hands in opposition
export function pose(t){
 const breath=sin(t*2.6),scrub=step(3.6,3.85,t)*step(5.1,4.8,t),w=RUB*(t-3.6)
 const o={k:.92,coat:'robe',style:'tuft',
  x:540+K(t,[0,24],[1.3,8],[2,34],[3,26],[3.7,0],[16.1,0],[16.4,-26],[16.95,44],[17.1,48],[17.38,-54],[17.7,-40],[18.2,8],[18.55,10],[19,-30],[20.9,-32],[21.2,-22],[22.12,-66],[22.3,-60],[23.2,-48],[23.7,16],[27.4,0],[31,0],[32.4,30],[35.7,36])+9*sin(w-.5)*scrub,
  y:800+7*breath+K(t,[0,20],[1.3,0],[2.1,-8],[2.9,-4],[3.2,20],[3.7,6],[4.6,0],[7.9,0],[8.3,26],[9.2,18],[16.35,10],[16.95,-10],[17.1,-14],[17.38,24],[17.75,6],[18.05,16],[18.17,-46],[18.36,16],[18.5,4],[18.66,14],[19.02,-20],[19.35,0],[21.6,0],[22.12,26],[22.6,0],[32.3,0],[32.6,-16],[33,0],[33.5,8],[33.85,-14],[34.2,0],[34.55,10],[34.85,-20],[35.3,0])+7*sin(2*w)*scrub}
 o.lean=K(t,[0,.02],[1.3,.0],[2,.05],[2.9,.04],[3.2,-.03],[3.7,0],[16.1,0],[16.36,-.06],[16.95,.11],[17.1,.13],[17.36,-.15],[17.6,-.12],[18.04,0],[18.15,-.07],[18.42,.02],[18.65,.05],[19.05,0],[20.9,0],[21.2,.03],[22.1,-.10],[23.2,-.06],[23.7,.03],[32,0],[32.7,-.04])
 o.turn=K(t,[0,-.5],[1.3,-.3],[1.9,.1],[2.9,.1],[3.15,-.5],[3.7,0],[5.6,0],[6.3,.5],[6.9,.45],[7.3,-.1],[8.05,-.2],[8.3,.35],[8.55,-.4],[8.8,.3],[9.05,-.1],[9.3,0],[15.9,0],[16.3,-.7],[17.2,-.8],[18.1,0],[18.6,.7],[20.8,.3],[21.7,-.6],[23.2,-.55],[23.7,.2],[27.6,.1],[31,0],[32.6,-.35],[33.6,.1],[34.8,-.45],[35.7,-.1])
 o.nod=K(t,[0,0],[1.4,.1],[1.9,.7],[2.9,.75],[3.4,.2],[3.8,.45],[5,.4],[5.6,0],[8.3,.5],[9.2,0],[16.2,.6],[17,-.1],[17.5,.1],[17.75,-.6],[17.88,-.6],[18.1,.7],[18.55,.6],[18.98,-.1],[21.5,.3],[22,.8],[22.6,.5],[23.2,.75],[23.7,.7],[27.2,.7],[27.6,.2],[31,0],[35.7,.1])
 o.tilt=K(t,[0,-.08],[1.3,-.02],[1.95,.1],[2.9,.12],[3.3,-.04],[3.8,0],[5.6,0],[6.05,-.02],[6.3,.08],[6.9,.07],[7.4,-.07],[8.3,-.13],[9.3,0],[16.2,-.05],[16.9,.12],[17.35,-.17],[18.1,0],[18.8,.08],[21,0],[22,-.1],[23,.05],[27.4,.03],[31,0],[31.6,.07],[32.7,-.06],[34,.05],[34.9,-.08],[35.7,.04])+.05*sin(w-.9)*scrub+.012*breath
 o.dx=K(t,[0,-.6],[.7,-.6],[1,0],[1.3,0],[1.7,-.1],[1.95,.05],[2.8,.05],[3.05,-.8],[3.3,-.8],[3.55,0],[5.7,0],[6.1,.85],[6.8,.6],[7.05,0],[7.4,-.5],[7.9,0],[8.2,-.9],[9,-.9],[9.25,0],[16,0],[16.15,-.95],[16.45,-.9],[16.85,.1],[17.1,-1],[17.55,-1],[17.7,.5],[17.85,.5],[18.05,.75],[18.5,.8],[18.9,.9],[20.4,.8],[20.8,0],[21.3,-.2],[21.6,-.9],[22.3,-.7],[22.7,-.85],[23.2,-.85],[23.6,.35],[27.3,.4],[27.6,0],[32.2,0],[32.5,-.8],[33.2,-.8],[33.5,0],[34.4,0],[34.7,-.8],[35.2,-.8],[35.45,0])
 o.dy=K(t,[0,.3],[1.5,.2],[1.85,1],[2.9,1],[3.1,.8],[3.3,.7],[3.6,-.3],[4.2,0],[5.7,0],[6.2,.6],[7,-.4],[7.5,.5],[8.2,.7],[9,.8],[9.25,0],[16,.2],[16.15,.9],[16.6,0],[17.1,-.4],[17.55,-.5],[17.7,-1],[17.86,-1],[18.06,.9],[18.6,.9],[19,.1],[20.8,0],[21.6,.9],[22.7,.9],[23.6,1],[27.3,1],[27.6,0],[32.5,.85],[33.2,.85],[33.5,0],[34.7,.7],[35.2,.7],[35.45,0])
 o.joy=K(t,[0,1],[3.2,.9],[4.9,.9],[5.4,0],[15.8,0],[18.3,0],[18.62,1],[21,.8],[21.6,.5],[22.4,.9],[24,.7],[31,1],[35.7,1])
 o.frown=K(t,[5.4,0],[6.2,.55],[8,.75],[9.3,.6],[15.8,.7],[16.3,1],[17.6,.8],[18.3,0])
 o.startle=K(t,[6.95,0],[7.15,.9],[7.7,.75],[8,0],[17.6,0],[17.75,.5],[18.02,.6],[18.12,1],[18.32,.9],[18.56,0],[23.4,0])
 o.close=Math.max(K(t,[4.0,0],[4.25,1],[5.35,1],[5.6,0]),K(t,[31.22,0],[31.32,1],[31.98,1],[32.08,0]),K(t,[27.5,0],[27.7,.2]))
 o.wave=.03*sin(t*2)+.10*arc(17.2,17.9,t)-.07*arc(18.55,19.05,t)-.2*(t>HIT)*Math.exp(-Math.max(0,t-HIT)*6)*cos((t-HIT)*24)
 return o
}
const headPt=(o,X,Y)=>{const p=transform(o.turn*15,o.nod*21,1,o.tilt,X,Y);return [o.x+p[0]*o.k,o.y+p[1]*o.k]}
const CH=[132,98] // the pore we travel through
// The all-in-one bottle: centre, angle
const SPOT=[236,1118],POUR=[566,1238],OFF=17.38 // where the bottle stands, the cupped hand, the release
function bottleAt(t){
 if(t<OFF)return K(t,[0,[448,930,-.07,1.28]],[.35,[448,915,.04,1.28]],[.8,[442,925,-.05,1.22]],[1.3,[404,930,.0,1.05]],[1.52,[352,950,-.08,1]],[1.78,[262,1064,.62,1]],[1.92,[262,1084,1.25,1]],[2.06,[312,1000,1.72,1]],[2.2,[312,996,1.84,1]],[2.72,[312,992,1.88,1]],[2.82,[300,1012,1.66,1]],[2.9,[250,1072,1.32,1]],[2.98,[226,1078,.9,1]],[3.12,[222,1060,.22,1]],[3.3,[...SPOT,0,1]],[16.38,[...SPOT,0,1]],[16.5,[238,1100,.03,1]],[16.92,[384,985,.36,1.03]],[17.12,[394,992,.46,1.03]],[OFF,[128,716,-.86,1.08]])
 const u=t-OFF;return [128-1750*u,716-1150*u+1100*u*u,-.86-13*u,1.08+2.4*u]
}
const TUBE_H=500,STAND=COUNTER+16-TUBE_H/2,GRAB=18.62,HIT=18.08,FALL=.27
const land=(t,a)=>{const u=t-a;return u<0?null:u<.22?-820*(1-(u/.22)**2):-46*abs(sin((u-.22)*15))*Math.exp(-(u-.22)*9)} // falls, two small bounces
function tubeAt(t){ // centre, angle, height
 if(t<GRAB){ // the hero drop: comes down past the lens, large, and plants itself beside the basin
  const u=(t-HIT+FALL)/FALL;if(u<0)return [742,-3000,0,TUBE_H]
  if(u<1){const p=u*u*.75+u*.25;return [mix(690,742,p),mix(-420,STAND,p),mix(-.34,0,p),TUBE_H*mix(1.95,1,p)]}
  const v=t-HIT;return [742,STAND-54*abs(sin(v*13.5))*Math.exp(-v*9)*step(.03,.08,v),.075*sin(v*27)*Math.exp(-v*7.5),TUBE_H]
 }
 return K(t,[GRAB,[742,STAND,0,TUBE_H]],[18.72,[746,STAND-4,.07,TUBE_H]],[19.06,[770,786,-.10,TUBE_H+30]],[19.28,[764,800,-.02,TUBE_H+36]],[19.7,[760,785,.03,TUBE_H+60]],[20.4,[758,794,.0,TUBE_H+60]],[20.95,[752,790,-.02,TUBE_H+60]],[21.2,[766,762,.06,TUBE_H+56]],[21.56,[610,1010,-.12,TUBE_H+24]],[21.9,[330,1076,-.05,TUBE_H+4]],[22.12,[232,STAND,0,TUBE_H]],[22.44,[232,STAND,0,TUBE_H]],[22.74,[250,886,-.05,TUBE_H]],[23.16,[250,880,-.03,TUBE_H]],[23.32,[244,838,-.06,TUBE_H]],[23.7,[232,STAND,0,TUBE_H]])
}
const SQ={open:22.78,land:22.86,close:23.14,off:23.3},SH={open:2.1,land:2.36,close:2.7,off:2.92}
const CHIP=[596,1190]
export function camera(t){
 const c=K(t,[0,[-40,40,.30]],[1.25,[0,-10,.0]],[2.06,[-2,128,.36]],[2.86,[4,122,.40]],[3.6,[0,-110,.06]],[4.9,[0,-90,.22]],[5.75,[0,-95,.62]],[9.2,[14,-85,.70]],[15.9,[0,-85,.62]],[16.6,[-40,-60,.08]],[17.5,[-10,-30,0]],[17.82,[26,-70,-.035]],[18.05,[34,-40,-.02]],[18.17,[104,66,.19]],[18.5,[98,52,.18]],[19.08,[64,-86,.17]],[21.2,[60,-80,.23]],[22.1,[-120,90,.22]],[22.8,[-196,150,.45]],[23.2,[-190,146,.47]],[23.7,[-80,72,.37]],[27.3,[-50,80,.42]],[31.3,[0,-85,.62]],[32.5,[-84,24,.05]],[33.7,[-80,28,.07]],[34.5,[-46,32,.09]],[35.7,[-38,34,.12]])
 const thump=(a,s)=>t>a?s*Math.exp(-(t-a)*9)*sin((t-a)*62):0
 let z=Math.exp(c[2]),x=c[0]+6*sin(t*.9)+(t>HIT?15*Math.exp(-(t-HIT)*8)*cos((t-HIT)*71):0),y=c[1]+5*sin(t*1.23)+thump(22.12,16)+thump(3.3,8)+thump(HIT,34)+thump(34.78,9)
 // dive into the cheek, and out again
 const g=K(t,[9.25,0],[10.25,1])*(t<12?1:0)+K(t,[15.2,1],[15.95,0])*(t>=12&&t<20?1:0)+K(t,[30.95,1],[31.65,0])*(t>29?1:0)
 if(g>0){const o=pose(t),p=headPt(o,...CH),Z=mix(Math.log(z),Math.log(11),g),zz=Math.exp(Z),w=(1/zz-1/11)/(1/z-1/11)
  x=mix(p[0]-540,x,w);y=mix(p[1]-960,y,w);z=zz}
 return {x,y,z,r:.008*sin(t*1.1)+.05*arc(17.1,17.7,t)}
}
const look=(q,cam,d,fn)=>{const z=Math.exp(Math.log(Math.min(cam.z,3.2))*d*(d<1?.8:1)*1);q.save();q.translate(540,960);q.rotate(cam.r);const Z=d===1?cam.z:z;q.scale(Z,Z);q.translate(-540-cam.x*(d===1?1:d),-960-cam.y*(d===1?1:d));fn();q.restore()}
const project=(cam,[x,y])=>{const X=(x-540-cam.x)*cam.z,Y=(y-960-cam.y)*cam.z;return [540+X*cos(cam.r)-Y*sin(cam.r),960+X*sin(cam.r)+Y*cos(cam.r)]}

// ---------- bathroom ----------
function wall(q,t){
 box(q,-900,-900,2900,3400,0,grad(q,-100,0,1200,1500,'#231a63','#25508f','#1f8c9c'))
 const r=rng(4)
 for(let j=-7;j<16;j++)for(let i=-6;i<14;i++){
  const x=i*150+(j%2?75:0),y=j*112,v=r(),d=Math.hypot(x-560,(y-560))/900
  box(q,x+4,y+4,142,104,13,v>.8?'#4fc4c633':v>.45?'#3f8fc02b':'#14124a2e')
  box(q,x+14,y+10,64,5,3,'#b8fff61f');if(d<.55&&v>.6)box(q,x+4,y+4,142,104,13,'#9ff5e51c')
 }
 glow(q,560,560,900,'#6ff0e255');glow(q,1000,250,700,'#ff9f7a44')
}
function mirrorWall(q,t){
 // lit round mirror behind the boy, dusk window at left, shelf and towel at right
 glow(q,560,600,690,'#ffe9a870')
 circle(q,560,600,452,'#1a1350');circle(q,560,592,442,'#ffe6a3');circle(q,560,592,424,'#ff9f5a')
 circle(q,560,592,410,grad(q,250,240,880,960,'#57d6e6','#2a7fc4','#4a3aa0'))
 q.save();q.beginPath();q.arc(560,592,410,0,tau);q.clip()
 path(q,'M260 1010L700 120H820L390 1010Z','#ffffff24');path(q,'M450 1010L890 120H930L500 1010Z','#ffffff1c')
 for(let i=0;i<16;i++){const y=1010-((t*46+i*77)%700);oval(q,270+i*41+20*sin(t+i),y,38+i%4*16,20,'#dffcff14')}
 q.restore()
 group(q,-40,0,1,()=>{
  box(q,-190,60,330,560,26,'#1b1352');box(q,-176,70,302,532,20,'#ffb46b');box(q,-158,90,266,492,12,grad(q,0,90,0,580,'#3b2b86','#c65a93','#ffb074'))
  circle(q,-10,420,66,'#ffe9ae');for(let i=0;i<7;i++)box(q,-170+i*44,400+(i*37%90),40,200,3,i%2?'#3a2470':'#4d2f82')
  box(q,-32,80,14,512,0,'#ffb46b');box(q,-190,600,336,30,10,'#ffcf86')
 })
 group(q,1010,0,1,()=>{
  box(q,-60,300,330,24,9,'#ffc67d');box(q,-60,322,330,16,6,'#7c3a74')
  for(const [x,h,c,l] of [[-20,130,'#ff6b6b','#ffd1a1'],[52,170,'#36d1bd','#d2fff0'],[116,112,'#8f63e0','#dcc8ff']]){const j=t>HIT?-34*abs(sin((t-HIT)*15+x*.004))*Math.exp(-(t-HIT)*6):0;box(q,x-26,300-h+j,54,h,13,c);box(q,x-19,300-h+36+j,40,44,6,l);box(q,x-13,300-h-20+j,28,24,6,'#2b1a5c')}
  box(q,-86,640,300,18,9,'#ffcf86');path(q,'M-52 646H92V1010Q20 1034 -52 1010Z','#c23f63');path(q,'M-52 646H60V1004Q4 1022 -52 1010Z','#ff7a5c');box(q,-52,900,112,18,0,'#ffd98a');box(q,-52,934,112,9,0,'#ffd98a')
 })
}
function leaf(q,a,l,c,t){group(q,0,0,l/200,()=>{path(q,'M0 0Q-66 -92 0 -205Q70 -96 0 0Z',c);path(q,'M0 0L0 -205Q70 -96 0 0Z','#7df0b030')},a+.04*sin(t*1.7+a*4)+(t>HIT?.16*Math.exp(-(t-HIT)*4)*sin((t-HIT)*19+a*3):0))}
// ---------- the hero drop: beam, rays, water crown, spray, stars ----------
const glow2=(q,x,y,r,c)=>{const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#000000');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
function heroBack(q,t,tb){
 const dim=step(17.52,17.85,t)*step(20.1,19.3,t),v=t-HIT
 q.globalAlpha=.55*dim;box(q,-900,-900,2900,3400,0,'#0e0a3c');q.globalAlpha=1
 const beam=step(17.55,17.85,t)*step(18.5,18.1,t);if(beam>0){q.save();q.globalCompositeOperation='screen';q.globalAlpha=beam*.8;path(q,'M640 -400H860L'+(742+190)+' '+(COUNTER+10)+'H'+(742-190)+'Z',grad(q,0,-300,0,COUNTER,'#4a3510','#a87a30','#ffe08a'));q.restore()}
 if(v>0){const k=step(0,.12,v)*step(20.1,19.2,t),y=t<GRAB?STAND+30:tb[1],x=t<GRAB?742:tb[0],R=mix(300,1500,step(0,.3,v))
  q.save();q.globalCompositeOperation='screen';q.globalAlpha=k;q.translate(x,y);q.rotate(t*.55)
  for(let i=0;i<16;i++){q.rotate(tau/16);const L=R*(i%2?1:.8),w=i%2?.10:.065,g=q.createRadialGradient(0,0,60,0,0,L);g.addColorStop(0,i%2?'#ffd35a':'#2fd0c0');g.addColorStop(.55,i%2?'#8a5a28':'#17607a');g.addColorStop(1,'#000000');q.fillStyle=g;q.beginPath();q.moveTo(0,0);q.lineTo(L*cos(-w),L*sin(-w));q.lineTo(L*cos(w),L*sin(w));q.fill()}
  glow2(q,0,0,620,'#ffe9a0');q.restore()
  for(const [d,c,w] of [[0,'#ffffff',30],[.07,'#64f1d3',20]]){const u=sat((v-d)/.5);if(u>0&&u<1){q.globalAlpha=(1-u)**1.4;circle(q,742,STAND+90,80+900*(1-(1-u)**2.4),null,c,w*(1-u)+3);q.globalAlpha=1}}
 }
}
function burst(q,x,y,v,k){ // stars and short comic strokes thrown out along the counter
 if(v<0||v>.75)return;const r=rng(31),e=1-(1-sat(v/.6))**3
 for(let i=0;i<13;i++){const a=-PI*(.04+.92*i/12),R=k*(150+230*r()),x1=x+cos(a)*R*e*1.25,y1=y+sin(a)*R*e;q.globalAlpha=step(.72,.4,v);spark(q,x1,y1,k*(24+26*r())*(1-.5*e),['#fff8e9','#ffd54f','#64f1d3'][i%3],v*5+i);q.globalAlpha=1}
 const s=sat(v/.22);if(s<1)for(let i=0;i<11;i++){const a=-PI*(.02+.96*i/10),R0=k*mix(110,300,s),R1=R0+k*120*(1-s);stroke(q,[[x+cos(a)*R0*1.2,y+sin(a)*R0],[x+cos(a)*R1*1.2,y+sin(a)*R1]],'#fff6d0',15*k*(1-s)+2)}
}
function heroFront(q,t){
 const v=t-HIT,r=rng(77)
 if(v<0){const u=sat(1+v/FALL);if(u>0)for(let i=0;i<9;i++){const x=742+(i-4)*46+10*sin(i*7),y=mix(-500,STAND-330,u*u)-(i*97%240);q.globalAlpha=.75*u;stroke(q,[[x-60*(1-u),y-420],[x,y]],i%2?'#ffffff':'#ffe9a0',i%3?8:14);q.globalAlpha=1}return}
 for(let i=0;i<3;i++){const u=sat((v-i*.08)/.6);if(u>0&&u<1){q.globalAlpha=1-u;oval(q,742,COUNTER+16,90+620*(1-(1-u)**2.2),(90+620*(1-(1-u)**2.2))*.17,null,['#ffffff','#ffe08a','#8ff5e6'][i],16*(1-u)+3);q.globalAlpha=1}}
 // water crown jumps out of the basin: curved jets with heavy round tips over one low body
 const c=sat(v/.56);if(c<1){const H=300*sin(PI*c**.6),bx=800,by=COUNTER+96,W=mix(110,215,c**.5),J=[...Array(9)].map((_,i)=>{const b=-1+i/4,h=H*(.62+.38*cos(b*1.5))*(.72+.4*abs(sin(i*2.3+.6))),x0=bx+W*b*.92,x1=bx+W*b*1.55+14*sin(i*5);return [x0,x1,h*mix(.42,1,step(70,170,abs(x1-742))),15+8*abs(sin(i*3.1)),34*(1-.35*c)]})
  q.globalAlpha=step(1,.7,c)
  for(const [o,col] of [[7,'#2a8fbe'],[0,'#6fdcf0']]){
   path(q,'M'+(bx-W-26-o)+' '+(by-6)+'Q'+bx+' '+(by-H*.62-o)+' '+(bx+W+26+o)+' '+(by-6)+'Q'+bx+' '+(by+64+o)+' '+(bx-W-26-o)+' '+(by-6)+'Z',col)
   for(const [x0,x1,h,r,w] of J){const cx=mix(x0,x1,.35),cy=by-h*.62;path(q,'M'+(x0-w-o)+' '+by+'Q'+(cx-w*.45-o)+' '+cy+' '+(x1-r*.75-o)+' '+(by-h)+'L'+(x1+r*.75+o)+' '+(by-h)+'Q'+(cx+w*.45+o)+' '+cy+' '+(x0+w+o)+' '+by+'Z',col);circle(q,x1,by-h-2,r+o,col)}
  }
  for(const [x0,x1,h,r] of J){path(q,'M'+(x0-6)+' '+(by-24)+'Q'+(mix(x0,x1,.35)-8)+' '+(by-h*.62)+' '+(x1-4)+' '+(by-h+4),null,'#eaffff',7);oval(q,x1-r*.3,by-h-r*.35,r*.34,r*.24,'#ffffff')}
  q.globalAlpha=1}
 for(let i=0;i<44;i++){const a=-PI*(.06+.88*r()),s=760+1050*r(),R=(6+15*r()*(i%7===0?1.9:1))*sat(v/.07),x=800+(r()*2-1)*150+cos(a)*s*v*.8,y=COUNTER+70+sin(a)*s*1.25*v+1900*v*v;if(y>COUNTER+150&&v>.2)continue;drop(q,x,y,R,i%3?'#5fd6f2':'#b9fff4',Math.atan2(sin(a)*s*1.25+3800*v,cos(a)*s)+PI/2+PI)}
 burst(q,742,COUNTER+6,v,1.35)
 for(let i=0;i<20;i++){const a=i*2.4,g=v-.04*(i%5);if(g<0)continue;const l=1.0+.6*r(),u=g/l,x=742+cos(a)*(150+330*r())*(1-Math.exp(-g*4))+16*sin(t*3+i),y=COUNTER-60-(120+420*r())*(1-Math.exp(-g*3.4))-90*g,R=(12+26*r())*pop(g,.25);if(u<1){q.globalAlpha=step(1,.75,u);bubble(q,x,y,R);q.globalAlpha=1}}
}
function counter(q,t){
 box(q,-900,COUNTER,2900,1500,0,grad(q,0,COUNTER,0,COUNTER+640,'#ff9a78','#c9527f','#5b2a7c','#2b1658'))
 box(q,-900,COUNTER-8,2900,20,0,'#ffe0a6');box(q,-900,COUNTER+210,2900,12,0,'#ffb27a66')
 // basin and tap
 oval(q,800,COUNTER+92,270,64,'#6a2f78');oval(q,800,COUNTER+82,264,62,'#fff6e6');oval(q,800,COUNTER+88,236,48,grad(q,560,0,1040,0,'#8fd3dd','#e9ffff'));oval(q,806,COUNTER+100,180,28,'#4db8cf')
 oval(q,800+40*sin(t),COUNTER+98,66,7,'#ffffffa0')
 path(q,'M1006 '+(COUNTER+46)+'V'+(COUNTER-120)+'Q1000 '+(COUNTER-216)+' 910 '+(COUNTER-206)+'Q864 '+(COUNTER-200)+' 864 '+(COUNTER-140),null,'#3b1f66',58)
 path(q,'M1006 '+(COUNTER+46)+'V'+(COUNTER-120)+'Q1000 '+(COUNTER-216)+' 910 '+(COUNTER-206)+'Q864 '+(COUNTER-200)+' 864 '+(COUNTER-140),null,'#ffc766',42)
 path(q,'M994 '+(COUNTER+20)+'V'+(COUNTER-120)+'Q990 '+(COUNTER-196)+' 914 '+(COUNTER-196),null,'#fff4c2',9)
 for(let i=0;i<9;i++){oval(q,60+i*137+(i%2)*30,COUNTER+36+(i*53%60),16+i%3*7,6,'#ffe7c655')}
}
function foreground(q,t){
 group(q,-60,1990,2.0,()=>{for(let i=0;i<8;i++)leaf(q,-.5+i*.24,250+(i%3)*50,['#141046','#1e2a6b','#17406f'][i%3],t)})
 group(q,1150,2010,2.0,()=>{for(let i=0;i<8;i++)leaf(q,-1.15+i*.22,240+(i%3)*50,['#141046','#23256b','#17406f'][i%3],t)})
}
function steam(q,t,k){const r=rng(17);for(let i=0;i<26;i++){const x=r()*1200-60+22*sin(t+i),y=1500-((t*70*(.5+r())+r()*1500)%1500);circle(q,x,y,2+r()*5,'#fff6c8a0');if(i%3===0)oval(q,x,y,70+r()*110,26+r()*30,'rgba(220,255,255,'+.05*k+')')}}

// ---------- props ----------
function jug(q,x,y,a,k,t){ // imaginary all-in-one bottle, no real brand
 group(q,x,y,k,()=>{
  box(q,-17,-272,34,24,7,'#3a2a12');box(q,-12,-268,24,20,5,'#ffb27a');oval(q,0,-268,9,3.5,'#5a2410');box(q,-44,-256,88,58,12,'#3a2a12');box(q,-38,-252,76,48,9,'#ff7a45');box(q,-30,-250,16,44,6,'#ffc08a')
  path(q,'M-104 -150Q-104 -206 -46 -208H46Q104 -206 104 -150V176Q104 216 66 216H-66Q-104 216 -104 176Z','#6a5312')
  path(q,'M-96 -148Q-96 -198 -42 -200H42Q96 -198 96 -148V174Q96 208 62 208H-62Q-96 208 -96 174Z',grad(q,-96,60,96,0,'#d9a51f','#f7e24d','#fff48a'))
  path(q,'M-80 -140Q-80 -180 -44 -184L-52 190Q-80 190 -80 160Z','#fffbd07a')
  box(q,-84,-104,168,226,20,'#4b2a7e');box(q,-84,-104,168,64,20,'#ff5d5d')
  txt(q,'5 TRONG 1',0,-70,31,white,156,'Display');txt(q,'TẮM',0,-10,38,'#fff48a',150,'Display');txt(q,'GỘI',0,32,38,'#fff48a',150,'Display');txt(q,'RỬA MẶT',0,78,34,'#ff9f7a',150,'Display')
 },a)
}
function tube(q,x,y,h,a,t,lit=1){
 const w=h*photos.product.width/photos.product.height
 group(q,x,y,1,()=>{q.save();shadow(q,'#0a0730aa',30,8,16);q.drawImage(photos.product,-w/2,-h/2,w,h);q.restore()
  if(lit>0&&lit<1){q.save();q.beginPath();path(q,'M'+(-w*.46)+' '+(-h*.48)+'H'+w*.46+'L'+w*.3+' '+h*.36+'H'+(-w*.3)+'Z');q.clip(new Path2D('M'+(-w*.46)+' '+(-h*.48)+'H'+w*.46+'L'+w*.3+' '+h*.36+'H'+(-w*.3)+'Z'));const u=mix(-1.4,1.6,lit)*w;path(q,'M'+u+' '+(-h/2)+'h60l-120 '+h+'h-60Z','#ffffffb0');q.restore()}},a)
}
// foam attached to the head: revealed downwards by `level`, washed downwards by `gone` (face units)
const BLOBS=(()=>{const r=rng(66),a=[];for(let i=0;i<120;i++){const y=-300+r()*520,half=y<-60?250-.0016*(y+60)**2:y<60?216:216-(y-60)*.62;const x=(r()*2-1)*half;a.push([x,y,34+r()*44,i])}return a.sort((p,q)=>p[1]-q[1])})()
function foamHead(q,t,level,gone){
 const on=BLOBS.filter(([x,y,R,i])=>y<level+20*sin(i*7)&&y>gone+30*sin(i*5)&&!(y>-30&&y<70&&abs(abs(x)-84)<52&&level<150))
 const p=([x,y,R,i])=>[x+5*sin(t*9+i),y+5*cos(t*8+i*2),R*Math.min(1,(level+30-y)/60+.25)]
 for(const b of on){const [x,y,R]=p(b);circle(q,x,y+8,R+8,'#6aa6c9')}
 for(const b of on){const [x,y,R]=p(b);circle(q,x,y,R,'#fbffe9');q.beginPath();q.arc(x,y,R*.76,.5,1.8);fill(q,null,'#cfe6c8',5);oval(q,x-R*.35,y-R*.4,R*.25,R*.13,white,null,0,-.7)}
}
// skin state painted on the face
function faceState(q,t){
 const dry=K(t,[6.15,0],[6.75,1],[16,1]),oil=t<12?K(t,[6.98,0],[7.42,.75]):1.15,zit=t<8?sat((t-7.42)/.3):1
 const clean=t>30.5
 if(clean){for(let i=0;i<4;i++)spark(q,[-150,165,-40,120][i],[95,40,170,150][i],22*abs(sin(t*2.4+i*1.4)),white,t*.4);oval(q,140,60,30,12,'#ffffffa0',null,0,.6);oval(q,-138,58,26,10,'#ffffff80',null,0,-.6);return}
 const soft=K(t,[18.2,1],[18.9,.5]);q.save();q.globalAlpha=dry*soft
 for(const s of [-1,1]){
  oval(q,s*140,104,54,38,'#ffe3cc73',null,0,-s*.3)
  for(let i=0;i<5;i++)path(q,'M'+s*(98+i*20)+' '+(82+i%2*22)+'l'+s*9+' 13l'+(-s*7)+' 11l'+s*10+' 12',null,'#c8564b',4)
  for(let i=0;i<4;i++)path(q,'M'+s*(104+i*24)+' '+(128-i%2*30)+'l10 -9l5 12Z','#fff3e0')
 }
 for(let i=0;i<4;i++)path(q,'M'+(-34+i*24)+' '+(166+i%2*12)+'l7 10l-5 9',null,'#c8564b',4)
 q.restore()
 if(oil>0){q.save();q.globalAlpha=sat(oil)*(.45+.55*soft)
  for(const [x,y,a,b,r] of [[4,48,17,40,0],[-132,66,40,19,-.5],[148,58,38,18,.55],[14,176,40,15,0],[-2,-48,34,13,0]]){oval(q,x,y,a*1.35,b*1.35,'#ffd34a8c',null,0,r);oval(q,x,y,a,b,'#fff2a6d0',null,0,r);oval(q,x-a*.2,y-b*.3,a*.45,b*.4,'#ffffff',null,0,r)}
  q.restore()
  const run=(t*.55)%1;if(oil>.6&&t<18.4)for(const [x,y0] of [[-150,60],[166,30]]){const y=y0+90*run;q.globalAlpha=sin(PI*run);path(q,'M'+x+' '+(y-24)+'Q'+(x+16)+' '+y+' '+x+' '+(y+13)+'Q'+(x-16)+' '+y+' '+x+' '+(y-24)+'Z','#ffc83d','#e08a22',3);q.globalAlpha=1}
 }
 for(const [i,[x,y,r]] of [[-96,122,15],[62,158,13],[-172,30,12],[176,112,12],[30,-66,12]].entries()){const k=pop(zit*.4-.0-i*.02,.3);if(zit<=0||k<=0)continue;circle(q,x,y,r*1.7*k,'#e8383f55');circle(q,x,y,r*k,'#e63b43');circle(q,x,y-2,r*.5*k,'#fff0c2')}
}
const ING=[
 [23.42,'Tinh dầu tràm trà',mint,(q,t)=>{for(let i=-2;i<=2;i++)leaf2(q,i*.42,i%2?150:178,i%2?'#23b07c':'#3fd08e');drop(q,4,24,25,'#ffd24a')}],
 [24.72,'Niacinamide (B3)','#ffd54f',(q,t)=>{circle(q,0,-50,86,'#7a4a12');circle(q,0,-52,80,grad(q,-60,10,60,-120,'#ff8f3a','#ffd54f','#fff2a0'));oval(q,-28,-88,24,11,white,null,0,-.6);txt(q,'B3',0,-44,72,'#5a2a5e',150,'Display')}],
 [26.2,'Bơ hạt mỡ','#ffcf9a',(q,t)=>{oval(q,-34,-46,74,88,'#4a2320',null,0,-.3);oval(q,-36,-50,66,80,'#9a5232',null,0,-.3);oval(q,-54,-84,16,24,'#d99062',null,0,.4);oval(q,54,-34,68,78,'#4a2320',null,0,.3);oval(q,54,-37,61,70,'#a8623c',null,0,.3);oval(q,56,-38,46,54,'#fff0c4',null,0,.3);oval(q,46,-54,14,18,white,null,0,.3)}],
 [27.12,'Glycerin','#8ef0ff',(q,t)=>{drop(q,0,-50,72,'#4fd9f5')}]
]
function leaf2(q,a,l,c){group(q,0,0,l/200,()=>{path(q,'M0 6Q-34 -92 0 -205Q36 -96 0 6Z',c,'#0f5a4d',5);path(q,'M0 0V-180',null,'#d6ffcf',5)},a)}

// ---------- the bathroom film ----------
export function bath(q,t,clean){
 const cam=camera(t),o=pose(t),b=bottleAt(t),tb=tubeAt(t)
 look(q,cam,.35,()=>wall(q,t));look(q,cam,.62,()=>{mirrorWall(q,t)})
 if(t>17.5&&t<20.2)look(q,cam,1,()=>heroBack(q,t,tb))
 look(q,cam,1,()=>{
  steam(q,t,t<16?1.6:.7)
  const scrub=step(3.6,3.85,t),down=step(4.2,4.9,t),R_=(p,a,[X,Y])=>transform(p[0],p[1],p[3]||1,p[2],X,Y)
  const onJug=b=>[...R_(b,0,[-96,14]),60],tg=tb=>[...transform(tb[0],tb[1],1,tb[2],tb[3]*.158,tb[3]*.12),60]
  const w=RUB*(t-3.6),rub=s=>[...headPt(o,s*mix(146,186,down)+s*24*cos(w+(s>0?PI:0)),mix(-196,104,down)+30*sin(w+(s>0?PI:0))),mix(40,150,down)]
  const REST=[[412,1296,170],[806,1296,170]],near=(X,Y,z=170)=>[...headPt(o,X,Y),z]
  const OUT=s=>[s,.45,-.2],DOWN=s=>[s*.75,.75,-.25]
  // LEFT hand (screen): owns the bottle, scrubs, throws, points
  let L,Lp,La=0,Ll=0,Lpole=DOWN(-1),Lg=0
  const bn=bottleAt(t)
  if(t<3.38){L=onJug(bn);La=bn[2];Ll=1;Lg=1;Lpole=K(t,[1.4,[-.8,.62,-.25]],[1.95,[-1,.1,-.2]],[2.85,[-1,.1,-.2]],[3.3,[-1,-.15,-.3]])}
  else if(t<5.9){L=K(t,[3.38,onJug(bn)],[3.56,[196,960,110]],[3.86,rub(-1)],[5.02,rub(-1)],[5.35,[300,1160,170]],[5.75,REST[0]]);La=K(t,[3.38,0],[3.8,.42],[4.3,.42],[4.9,.12],[5.3,0]);Lpole=K(t,[3.38,[-1,-.15,-.3]],[3.8,OUT(-1)],[5.2,OUT(-1)],[5.7,DOWN(-1)]);Lg=step(3.5,3.38,t);Ll=step(3.6,3.38,t)}
  else if(t<16.36){L=K(t,[15.75,REST[0]],[16.05,[262,1200,120]],[16.34,onJug(bn)]);La=0;Lg=step(16.27,16.36,t);Ll=step(16.0,16.34,t);Lpole=K(t,[15.75,DOWN(-1)],[16.34,[-1,-.15,-.3]])}
  else if(t<OFF){L=onJug(bn);La=bn[2];Ll=1;Lg=1;Lpole=K(t,[16.36,[-1,-.15,-.3]],[16.8,[-.95,.35,-.2]],[17.1,[-.95,.35,-.2]],[OFF,[-.5,.85,-.1]])}
  else{const p0=onJug(bottleAt(OFF-.001));L=K(t,[OFF,p0],[17.47,[p0[0]-26,p0[1]+20,70]],[17.72,[104,900,90]],[18.05,[230,1130,140]],[18.4,REST[0]],[31.9,REST[0]],[32.2,[262,1172,110]],[32.52,[84,1064,60]],[32.72,[70,1092,60]],[32.93,[84,1062,60]],[33.13,[70,1092,60]],[33.36,[82,1068,60]],[33.66,[84,1072,60]],[34.0,[256,1180,110]],[34.36,REST[0]])
   Lpole=K(t,[OFF,[-.5,.85,-.1]],[18.2,DOWN(-1)],[31.8,DOWN(-1)],[32.52,[-.2,-.7,-.8]],[33.66,[-.2,-.7,-.8]],[34.42,DOWN(-1)]);Lg=step(OFF+.14,OFF,t);Ll=step(OFF+.25,OFF,t)
   La=t<25?K(t,[OFF,-.86],[17.55,-.95],[17.9,-.5]):-2.3}
  if(t>22.02&&t<24.45){const g=[...transform(tb[0],tb[1],1,tb[2],-tb[3]*.155,-tb[3]*.02),60];L=t<22.42?K(t,[22.02,REST[0]],[22.22,[250,1200,120]],[22.42,g]):t<23.7?g:K(t,[23.7,g],[23.98,[186,1196,110]],[24.4,REST[0]]);La=tb[2];Ll=t<23?step(22.16,22.42,t):step(24.3,23.72,t);Lg=t<23?step(22.33,22.42,t):step(23.95,23.7,t);Lpole=K(t,[22.02,DOWN(-1)],[22.42,[-1,-.15,-.3]],[22.74,[-.95,.3,-.2]],[23.3,[-.95,.3,-.2]],[23.7,[-1,-.15,-.3]],[24.4,DOWN(-1)])}
  Lp=G(t,[-1,'grip'],[3.36,'soft',.2],[5.05,'relax',.3],[16.12,'open',.12],[16.26,'grip',.1],[OFF-.02,'open',.09],[17.75,'relax',.35],[22.12,'open',.14],[22.3,'grip',.12],[23.7,'open',.16],[24.0,'relax',.3],[32.2,'one',.22],[33.62,'relax',.26])
  // RIGHT hand: accuses, catches, scrubs, checks the cheek, presents the tube, counts
  let R,Ra=0,Rl=0,Rpole=DOWN(1),Rg=0
  const cup=K(t,[1.62,0],[1.9,1],[3.1,1],[3.32,0],[22.36,0],[22.62,1])*(t<28?1:0),cs=t<10?.86:K(t,[22.36,.8],[22.76,.88],[23.6,1])
  if(t<5.9){R=K(t,[0,[748,1088,190]],[.3,[728,1068,190]],[.5,[752,1082,190]],[.72,[726,1064,190]],[.95,[750,1082,190]],[1.3,[756,1096,190]],[1.85,[...POUR,210]],[2.95,[...POUR,210]],[3.12,[676,1196,190]],[3.34,[842,930,120]],[3.66,rub(1)],[5.02,rub(1)],[5.35,[800,1160,170]],[5.75,REST[1]])
   Ra=t<2.2?-1.15:K(t,[3.3,-.6],[3.62,-.42],[4.3,-.42],[4.9,-.12],[5.3,0]);Rpole=K(t,[1.3,DOWN(1)],[1.85,[1,.30,-.25]],[3.1,[1,.30,-.25]],[3.6,OUT(1)],[5.2,OUT(1)],[5.7,DOWN(1)])}
  else if(t<15){const tip=(X,Y,g=0)=>near(X+78+g,Y+104+g,190);R=K(t,[5.8,REST[1]],[6.12,tip(166,92,26)],[6.28,tip(150,84)],[6.42,tip(150,84)],[6.56,tip(160,92,18)],[6.7,tip(148,88)],[6.86,tip(148,88)],[7.04,tip(176,120,24)],[7.26,[806,1066,200]],[7.7,[812,1074,200]],[8.02,[808,1070,200]],[8.45,REST[1]]);Ra=K(t,[5.8,-.3],[6.12,-.62],[6.9,-.62],[7.26,.12],[8.02,.12],[8.45,0])}
  else if(t<GRAB){R=K(t,[18.2,REST[1]],[18.38,[866,1196,110]],[GRAB-.04,tg(tb)]);Rg=step(18.4,18.59,t);Rl=step(18.3,18.59,t);Rpole=[.9,.5,-.25]}
  else if(t<22.16){R=tg(tb);Ra=tb[2];Rl=1;Rg=1;Rpole=K(t,[GRAB,[.9,.5,-.25]],[19.06,DOWN(1)],[21.2,DOWN(1)],[22.0,[.8,.35,.5]])}
  else{const pat=(X,Y)=>near(X+52,Y+66,190);R=K(t,[22.16,tg(tubeAt(22.16))],[22.32,[404,1150,130]],[22.52,[446,1240,190]],[22.76,[214,1262,200]],[23.2,[214,1262,200]],[23.62,[...CHIP,210]],[28,[596,1190,210]],[28.1,REST[1]],[31.38,REST[1]],[31.74,pat(176,70)],[31.9,pat(164,60)],[32.08,pat(168,96)],[32.24,pat(166,64)],[32.42,pat(168,92)],[32.56,pat(182,100)],[32.92,REST[1]],[33.4,REST[1]],[33.78,[884,902,130]],[33.95,[880,918,130]],[34.45,[880,914,130]],[34.62,[882,930,130]],[34.8,[886,888,130]],[35,[884,906,130]],[35.7,[884,900,130]])
   Rg=step(22.36,22.16,t);Rl=step(22.42,22.16,t);Ra=t<25?K(t,[22.16,0],[22.5,-.7]):t<33?-.5:.1+.05*sin(t*5);Rpole=K(t,[22.16,[.8,.35,.5]],[22.5,[.8,.1,-.5]],[22.76,[.6,-.1,-1]],[23.2,[.6,-.1,-1]],[23.62,[1,.30,-.25]],[28,[1,.30,-.25]],[28.1,DOWN(1)])}
  const Rp=G(t,[-1,'one'],[1.35,'soft',.25],[5.05,'relax',.3],[5.9,'one',.2],[6.98,'open',.16],[8.05,'relax',.4],[18.1,'open',.1],[18.46,'grip',.13],[22.16,'open',.16],[22.4,'soft',.2],[28.1,'relax',.1],[31.4,'soft',.25],[32.56,'relax',.3],[33.48,'one',.22],[34.6,'two',.16])
  const win=(...w)=>Math.max(...w.map(([a,b])=>step(a,a+.28,t)*step(b,b-.28,t))),Law=win([3.1,5.7],[17.3,18.1],[22.0,24.6],[32.05,34]),Raw=win([-1,1.8],[3.1,5.7],[5.75,8.6],[22.1,22.75],[31.35,32.9],[33.38,99])
  const foamK=K(t,[3.5,-330],[3.95,-215],[4.3,-90],[4.95,235]),gone=K(t,[5.0,-420],[5.55,330])
  o.over=q2=>faceState(q2,t)
  if(t>3.45&&t<5.6)o.after=q2=>foamHead(q2,t,foamK,gone)
  const flat=c=>Math.max(.42,abs(1-2*c)) // the hand turns over: narrow at half way
  const arms=actor(q,t,{...o,left:{x:L[0],y:L[1],z:L[2],pose:Lp,angle:La,aim:Law,lock:Ll,grip:Lg,pole:Lpole},right:{x:R[0],y:R[1],z:R[2],pose:Rp,angle:Ra,aim:Raw,lock:Rl,grip:Rg,pole:Rpole,cup,size:cs,turn:cup>0&&cup<1?flat(cup):1}})
  counter(q,t)
  const holdL=Lg>.5,holdR=Rg>.5,palm=t>22.38&&t<27.9,tubeL=t>22.02&&t<24.45
  if(t>3.2&&t<16.42)oval(q,SPOT[0],COUNTER+8,120,18,'#3a154f77')
  if(!(palm&&tubeL)||t>23.64){arms.L.fore();arms.L.hand(holdL?'palm':'all')}
  if(!palm&&cup<=0){arms.R.fore();arms.R.hand(holdR?'palm':'all')}
  if(t<18.4)jug(q,...b,t)
  if(holdL&&!palm)arms.L.hand('fingers')
  if(t>=17.7){
   const air=t<GRAB?step(17.62,HIT,t):t>21.8?1-sat((STAND-tb[1])/160):0;if(air>0)oval(q,tb[0],COUNTER+14,96*air,17*air,'#3a154f88')
   const l2=land(t,34.56);if(l2!=null){oval(q,tb[0]+192,COUNTER+14,96*sat(1+l2/500),17,'#3a154f77');tube(q,tb[0]+192,STAND+l2,TUBE_H,.05*sin((t-34.78)*30)*Math.exp(-Math.max(0,t-34.78)*9)*(t>34.78),t,0);if(t>34.78)ripple(q,tb[0]+192,COUNTER+14,t-34.78,'#fff1bd',220)}
   if(!palm){const v=t-HIT,sq=t>=GRAB?0:v<0?-.10*sat(1+v/FALL):.17*Math.exp(-v*11)*cos(v*34) // stretch in the air, squash on the marble
    q.save();q.translate(tb[0],tb[1]+tb[3]/2);q.scale(1+sq,1-sq);q.translate(-tb[0],-tb[1]-tb[3]/2)
    tube(q,tb[0],tb[1],tb[3],tb[2],t,t<GRAB?sat((v-.16)/.3):t<21?sat((t-19.35)/.7):sat((t-22.4)/.6));q.restore()}
   if(t>22.12)ripple(q,tb[0],COUNTER+14,t-22.12,'#fff1bd',260)
   if(l2!=null&&t>34.78)burst(q,tb[0]+192,COUNTER+10,t-34.78,.62)
   if(t>22.12)burst(q,tb[0],COUNTER+10,t-22.12,.45)
   if(t>HIT-.4&&t<20)heroFront(q,t)
  }
  if(holdR)arms.R.hand('fingers')
  // the bowl of the hand: back, then what it holds, then what is falling into it, then the near rim and thumb
  const bowl=(inside,falling)=>{arms.R.fore();if(cup<.5)return arms.R.hand('all')
   const sy=sat(cup*2-1)*.58+.42,G2=fn=>group(q,R[0],R[1],cs,()=>{q.scale(1,sy);fn()});G2(()=>{cupBack(q);if(inside)group(q,46,4,1,inside)});falling?.();G2(()=>cupFront(q))}
  if(cup>0&&!palm){const mouth=transform(b[0],b[1],1,b[2],0,-274),dir=[sin(b[2]),-cos(b[2])],vol=K(t,[SH.land,.05],[SH.close,.72],[SH.off+.06,1])*(t>SH.land&&t<10)
   bowl(()=>puddle(q,vol,t,step(SH.land,SH.land+.06,t)*step(SH.off+.25,SH.off,t),t-SH.off),t<10?()=>pour(q,t,mouth,[R[0]+cs*46,R[1]+cs*(4-20*vol)],dir,SH):null)}
  if(scrub>0&&t<5.2)for(let i=0;i<16;i++){const u=(t*1.4+i*.37)%1,p=headPt(o,(i%2?1:-1)*(200+130*u),-180+i*23-120*u);q.globalAlpha=1-u;bubble(q,p[0],p[1],10+(i*7)%22);q.globalAlpha=1}
  if(palm)ingredients(q,t,bowl,R,cup,cs,tb,tubeL?arms.L:null,holdL)
  if(t>=5&&t<6.1)rinse(q,t)
 })
 look(q,cam,1.45,()=>foreground(q,t))
 if(t>HIT&&t<HIT+.2){const p=project(cam,[742,STAND+120]);q.globalAlpha=.8*(1-(t-HIT)/.2)**2;q.save();q.globalCompositeOperation='screen';glow2(q,...p,1500,'#fffbe0');q.restore();q.globalAlpha=1}
 if(!clean)signs(q,t,cam,o)
}
function ingredients(q,t,bowl,R,cup,cs,tb,armL,holdL){
 const [px,py]=CHIP,on=step(23.62,24.0,t)
 q.globalAlpha=.5*on*step(27.75,27.4,t);box(q,-200,200,1500,COUNTER-206,0,'#160b46');q.globalAlpha=1
 glow(q,px,py-210,420,'rgba(120,255,236,'+.32*on+')')
 if(armL){q.globalAlpha=step(24.0,23.66,t);armL.fore();armL.hand(holdL?'palm':'all');q.globalAlpha=1}
 const press=step(SQ.open-.06,SQ.open+.04,t)*step(SQ.close+.06,SQ.close-.02,t),lid=step(22.5,22.66,t)*step(23.6,23.42,t)
 q.save();q.translate(tb[0],tb[1]);q.rotate(tb[2]);q.scale(1-.075*press,1+.012*press)
 if(lid>0)group(q,-44,TUBE_H/2-8,1,()=>{path(q,'M0 0Q-8 -14 -4 -30H-22Q-34 -14 -22 2Z','#17181d');path(q,'M-8 -2Q-14 -14 -11 -26',null,'#50545f',4)},-.9*lid+.9)
 tube(q,0,0,TUBE_H,0,t,sat((t-22.4)/.6));if(lid>0)oval(q,0,TUBE_H/2-1,15*lid,5*lid,'#0c0d11')
 q.restore();if(armL&&holdL)armL.hand('fingers')
 const p=K(t,[SQ.land,.02],[SQ.close,.92],[SQ.off,1])*(t>SQ.land),hit=ING.reduce((s,[a])=>s+(t>a+.68?Math.exp(-(t-a-.68)*7):0),0),grow=1+.05*ING.reduce((s,[a])=>s+step(a+.66,a+.9,t),0)
 const marks=ING.map(([a,,c])=>[c,step(a+.68,a+.8,t)*mix(.22,1,step(a+1.7,a+1.0,t))])
 const m=transform(tb[0],tb[1],1,tb[2],0,TUBE_H/2+2)
 bowl(()=>group(q,0,0,grow,()=>cream(q,p,t,Math.min(1,hit)*sat(hit),marks,step(SQ.close+.04,SQ.off+.04,t))),t<23.5?()=>squeeze(q,t,m,[R[0]+cs*46,R[1]+cs*(4+creamTop(p))],SQ):null)
 for(const [a,,c] of ING)creamHit(q,R[0]+44*cs,R[1]-96*cs*grow,t-a-.68,c)
 ING.forEach(([a,name,c,draw],i)=>{
  const u=t-a;if(u<0||u>1.0)return
  const inn=spring(u,15,8),drop_=step(.42,.72,u),s=(i%2?-1:1),X=mix(px-50+s*56+(1-inn)*s*430,px+44,drop_),Y=mix(py-430,py-112,drop_)-70*sin(PI*drop_)
  if(u<.74)group(q,X,Y,(.35+.75*inn)*(1-.62*drop_),()=>draw(q,t),(1-inn)*s+.12*sin(t*5)+drop_*s*1.4)
 })
}
function rinse(q,t){ // water sheet carries the foam away
 const edge=mix(-500,2300,step(5.0,5.65,t)),tail=mix(-1300,2300,step(5.35,6.05,t)),pts=[],pt2=[]
 for(let x=-300;x<=1400;x+=40){pts.push([x,edge+60*sin(x*.013+t*9)+30*sin(x*.031)]);pt2.push([x,tail+70*sin(x*.011-t*7)])}
 path(q,'M'+pt2.map(p=>p.join(' ')).join('L')+'L'+pts.reverse().map(p=>p.join(' ')).join('L')+'Z',grad(q,0,tail,0,edge,'#7de9f522','#55c8f066','#c6fbffbb'))
 stroke(q,pts,'#f2ffff',13)
 for(let i=0;i<22;i++){const x=-200+i*70,y=mix(tail,edge,(i*.37)%1);stroke(q,[[x,y],[x-6,y+90+i%4*50]],'#ffffff77',8)}
 for(let i=0;i<20;i++)drop(q,-150+i*72,edge+40+(i*61%130),12+i%3*7,'#8df0ff')
}

// ---------- lettering, screen space ----------
const show=(t,a,b)=>step(a,a+.2,t)*step(b,b-.18,t)
function head(q,v,y,size,c,t,a,b){const k=show(t,a,b);if(k<=0)return;q.save();q.globalAlpha=k;group(q,540,y,mix(.7,1,pop(t-a+.04,.3)),()=>{q.lineJoin='round';q.font=size+'px Display';q.textAlign='center';q.textBaseline='middle';q.lineWidth=size*.19;q.strokeStyle='#1b0f4d';q.strokeText(v,0,6,960);txt(q,v,0,0,size,c,960,'Display')},-.02);q.restore()}
const pin=(q,p,l,v,t,a,b,c)=>{if(t<a||t>b)return;q.save();q.globalAlpha=step(b,b-.2,t);leader(q,p,l,v,t-a,c,46);q.restore()}
function signs(q,t,cam,o){
 const at=(X,Y)=>project(cam,headPt(o,X,Y))
 head(q,'5 TRONG 1',262,150,'#fff06a',t,-.3,1.75)
 pin(q,at(-150,96),[250,1290],'Khô căng',t,6.42,9.2,'#ffd9b0')
 pin(q,at(0,-46),[770,330],'Đổ dầu',t,7.04,9.2,'#ffd34a')
 pin(q,at(62,158),[800,1330],'Nổi mụn',t,7.46,9.2,'#ff7a6a')
 head(q,'MEN STAY SIMPLICITY',236,92,white,t,19.55,22.0)
 if(t>19.7&&t<22)group(q,540,338,show(t,19.75,22.0),()=>capsule(q,'Sữa rửa mặt nam · 100 g',0,0,42,mint,ink))
 for(const [a,name,c] of ING.map(g=>g)){const e=Math.min(a+1.25,27.75,a===24.72?26.15:a===26.2?27.12:99);const k=show(t,a+.08,e);if(k>0){q.save();q.globalAlpha=k;group(q,540,262,mix(.8,1,pop(t-a-.05,.3)),()=>capsule(q,name,0,0,64,c,ink));q.restore()}}
 head(q,'GIỎ HÀNG GÓC TRÁI',240,92,'#fff06a',t,32.6,33.72)
 head(q,t<34.62?'1 TUÝP':'COMBO 2 TUÝP',240,118,white,t,33.74,99)
 cart(q,t,33.72)
}
function skinSigns(q,t,cam){
 const at=(x,y)=>project({x:cam.x-540,y:cam.y-960,z:cam.z,r:cam.r},[x,y])
 q.globalAlpha=t<20?show(t,10.4,15.2):show(t,28.0,30.9);capsule(q,'Minh họa',540,176,34,'#160b46cc','#cfe9ff',26);q.globalAlpha=1
 pin(q,at(830,800),[770,470],'Lớp ẩm tự nhiên',t,10.42,12.0,'#8ef6ff')
 pin(q,at(770,1450),[720,1190-280],'Tuyến dầu',t,13.75,14.75,'#ffd34a')
 pin(q,at(890,770),[700,470],'Bụi bẩn, bã nhờn',t,28.3,29.15,'#ffd34a')
 pin(q,at(250,800),[330,500],'Lớp ẩm còn đó',t,29.75,31.0,'#8ef6ff')
}
// ---------- captions ----------
const CAP=[[0,'Tới giờ mày vẫn còn giữ'],[.96,'cái thói quen'],[1.44,'lấy chai dầu gội'],[2.24,'hay sữa tắm 5 trong 1'],[3.44,'xoa tuốt từ đỉnh đầu'],[4.56,'xuống tới mặt'],[5.12,'rồi thắc mắc'],[5.84,'sao mặt vừa khô căng'],[6.84,'vừa đổ dầu nổi mụn?'],[8.0,'Tao lạy'],[8.48,'đồ liều của mày luôn á!'],[9.95,'Chất tẩy rửa mạnh'],[10.96,'của sữa tắm'],[11.52,'làm bay sạch'],[12.16,'lớp ẩm tự nhiên'],[12.88,'trên mặt.'],[13.32,'Thế là da phải'],[14.08,'tiết dầu bù gấp đôi'],[15.0,'cho đỡ khô.'],[15.84,'Dẹp ngay cái trò'],[16.72,'dùng chung một chai'],[17.4,'cho cả người đi!'],[18.36,'Cầm liền tuýp'],[18.96,'sữa rửa mặt nam'],[19.64,'Men Stay Simplicity'],[20.72,'100 g này'],[21.56,'đặt trên bồn rửa mặt'],[22.36,'giùm tao.'],[23.0,'Bản đó có'],[23.52,'tinh dầu tràm trà,'],[24.62,'niacinamide B3'],[25.96,'kết hợp sáp bơ hạt mỡ'],[27.16,'và glycerin'],[27.95,'nên rửa sạch'],[28.68,'bụi bẩn, bã nhờn'],[29.64,'mà da vẫn giữ'],[30.4,'được độ ẩm,'],[31.0,'không bị căng kít'],[31.92,'khó chịu.'],[32.44,'Bấm vô giỏ hàng'],[33.04,'góc trái màn hình'],[33.72,'xem thử một tuýp'],[34.6,'hay cầm bộ hai tuýp'],[35.36,'đi mày!']]
export {CAP}
function captions(q,t){let i=CAP.findLastIndex(c=>c[0]<=t);if(i<0)return;const [a,v]=CAP[i],k=mix(.9,1,pop(t-a+.06,.18));group(q,540,1500,k,()=>capsule(q,v,0,0,62,'#0c0a33ee',white,38))}

const off=[];const pad=i=>{if(!off[i]){off[i]=document.createElement('canvas');off[i].width=1080;off[i].height=1920}return off[i]}
function lensIn(q,t,harsh,g,clean){ // the pore opens as a growing magnifier centred on the same point of skin
 const cam=camera(t),p=project(cam,headPt(pose(t),...CH)),R=mix(0,1320,g**1.5)
 if(R<2)return
 const s=mix(.42,1,step(0,.9,g))
 q.save();circle(q,...p,R+22,'#1b0f4d');circle(q,...p,R+14,'#ffe08a');circle(q,...p,R,'#1b0f4d');q.beginPath();q.arc(...p,R,0,tau);q.clip()
 const m=step(.55,1,g),cx=mix(p[0],540,m),cy=mix(p[1],960,m),ay=mix(850,960,m);q.translate(cx,cy);q.scale(s,s);q.translate(-540,-ay)
 const sc=skin(q,t,harsh);if(!clean&&g>.98)skinSigns(q,t,sc);q.restore()
}
function foamWipe(q,t){ // palm lather fills the lens, then becomes the lather on the skin
 const a=step(27.3,27.86,t),b=step(27.94,28.5,t);if(a<=0||b>=1)return
 const r=rng(3),L=[];for(let i=0;i<120;i++){const x=r()*1240-80,y=r()*2080-80,d=Math.hypot(x-640,y-1150)/1500;L.push([x+(x-540)*b*.5,y-b*900-200*b*r(),(90+90*r())*sat((a*1.7-d*.9))*(1-.75*b),i])}
 for(const [x,y,R] of L)circle(q,x,y+8,R+9,'#8fc7e3');for(const [x,y,R,i] of L){circle(q,x,y,R,'#f6feff');q.beginPath();q.arc(x,y,R*.78,.5,1.7);fill(q,null,'#bfe4f4',6);oval(q,x-R*.36,y-R*.42,R*.25,R*.12,white,null,0,-.7)}
}
export function draw(q,t,clean=false){
 t=Math.max(0,Math.min(D-.001,t));q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round'
 const gi=step(9.45,10.2,t),go=step(15.95,15.25,t),g2=step(31.6,30.98,t)
 if(t<27.9||t>30.95){if(!(t>10.2&&t<15.25))bath(q,t,clean)}
 if(t>9.45&&t<15.95)lensIn(q,t,true,t<12?gi:go,clean)
 if(t>=27.9&&t<31.6){if(t<=30.98){const c=skin(q,t,false);if(!clean)skinSigns(q,t,c)}else lensIn(q,t,false,g2,clean)}
 foamWipe(q,t)
 if(!clean)captions(q,t)
}
// windows with real speed get temporal samples
export const blur=[[0,1.2],[1.3,5],[5,7.4],[9.3,10.3],[10.4,13.2],[13.3,15.95],[15.95,19.1],[21.0,24.5],[27.3,28.5],[28.5,29.8],[31,34],[34.4,35.1]]
const fast=[[1.5,2.05],[2.9,3.85],[5,6],[9.5,10.2],[15.25,15.95],[17.1,18.3],[18.66,19.1],[21.3,22.15],[34.55,34.8],[31,31.7]]
export function expose(q,t,n=4){
 const on=blur.some(([a,b])=>t>=a&&t<=b);if(fast.some(([a,b])=>t>=a&&t<=b))n*=3;if(!on||n<2)return draw(q,t)
 const a=pad(1),c=a.getContext('2d',{alpha:false}),acc=pad(2),d=acc.getContext('2d',{alpha:false})
 for(let i=0;i<n;i++){draw(c,t+(i/n-.375)*.5/30,true);d.globalAlpha=1/(i+1);d.drawImage(a,0,0)}
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.drawImage(acc,0,0);overlay(q,t)
}
// lettering stays sharp: redrawn once over the blurred picture
function overlay(q,t){
 const inSkinH=t>=10.2&&t<=15.25,inSkinG=t>=27.9&&t<=30.98
 if(inSkinH||inSkinG){skinSigns(q,t,cams(t,inSkinH))}else if(!(t>9.45&&t<15.95))signs(q,t,camera(t),pose(t))
 captions(q,t)
}
import {skinCam as cams} from './skin.js'
export const letters=overlay,COVER=20.4
