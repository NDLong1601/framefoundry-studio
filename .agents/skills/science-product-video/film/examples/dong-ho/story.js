import {ink,white,mint,orange,hot,cyan,sin,cos,PI,tau,abs,sqrt,sat,mix,step,arc,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,glow,spark,leader,drop,ripple,capsule,txt,fill} from './lab.js'
import {actor,transform,cast,wristOn} from './rig.js'
import {solve,upperArm,foreArm,drawHand,HAND} from './arm.js'
import {watch} from './watch.js'
import {COUNTER,wall,back,crowd,counter,front,motes,confetti,glass,splash,cord,ring,gauge,wallet,coin,dome,tag,boxBack,boxFront} from './props.js'
import {cart} from './motion.js'
import {cheap,steel,dialScene,options,watchGold,rays,DR} from './macro.js'
export const D=38.2
const slope=(x,y,i)=>{if(i===0||i===x.length-1)return 0;const h=x[i]-x[i-1],g=x[i+1]-x[i],a=(y[i]-y[i-1])/h,b=(y[i+1]-y[i])/g;return a*b<=0?0:3*(h+g)/((2*g+h)/a+(g+2*h)/b)}
const ease=(t,x,y)=>{let i=0;while(t>x[i+1])i++;const h=x[i+1]-x[i],u=(t-x[i])/h,m=slope(x,y,i)*h,n=slope(x,y,i+1)*h,u2=u*u,u3=u2*u;return y[i]*(2*u3-3*u2+1)+m*(u3-2*u2+u)+y[i+1]*(3*u2-2*u3)+n*(u3-u2)}
const K=(t,...a)=>{if(t<=a[0][0])return a[0][1];if(t>=a.at(-1)[0])return a.at(-1)[1];const x=a.map(k=>k[0]);return Array.isArray(a[0][1])?a[0][1].map((_,j)=>ease(t,x,a.map(k=>k[1][j]))):ease(t,x,a.map(k=>k[1]))}
const G=(t,...a)=>{let i=a.findLastIndex(k=>t>=k[0]);if(i<=0)return [a[0][1],a[0][1],0];return [a[i-1][1],a[i][1],step(a[i][0],a[i][0]+(a[i][2]||.2),t)]}
const spring=(a,f=17,d=6)=>a<0?0:1-Math.exp(-d*a)*cos(f*a)
const win=(t,...w)=>Math.max(...w.map(([a,b])=>step(a,a+.28,t)*step(b,b-.28,t)))
// ---------- beats
const CLINK=1.62,SNAP=[4.14,4.32,4.5],TAG=11.42,HIT=16.12,OPEN=16.44,RISE=17.02,WEAR=25.3,SWAP=27.5,BOXIN=35.12
const BX=770 // where the gift box stands
const jolt=t=>t>HIT?Math.exp(-(t-HIT)*4)*abs(sin((t-HIT)*13)):0
// ---------- acting
export function pose(t){
 const b=sin(t*2.6),late=t>15.7
 const o={k:.92,coat:t>=SWAP&&t<30?'polo':'suit',style:'tuft',
  x:540+K(t,[0,34],[1.1,30],[1.6,14],[2.5,-20],[4.0,-30],[5,-30],[7.4,0],[9.3,0],[10.0,34],[10.35,-22],[11.3,-30],[11.55,-64],[12.7,-70],[15.6,-150],[HIT,-150],[16.3,-186],[17.1,-180],[21.6,-190],[25,-20],[28.3,-20],[34.8,-150],[38.2,-140]),
  y:800+6*b+K(t,[0,0],[1.62,-12],[2.4,4],[4.1,4],[4.5,16],[5.0,0],[7.4,4],[7.9,44],[8.9,36],[9.4,0],[11.42,0],[11.6,26],[12.6,34],[15.7,6],[HIT,6],[16.22,-44],[16.42,14],[16.6,0],[17.4,-10],[18,0],[20.4,0],[20.62,-14],[20.84,0],[25.6,0],[26.4,-16],[27.4,-8],[27.7,-22],[28,0],[34.9,0],[35.15,-10],[35.3,0],[36.4,-10],[37.2,0],[37.6,-14],[37.85,0])}
 o.lean=K(t,[0,-.05],[1.2,.0],[1.62,.05],[2.5,0],[4.5,-.04],[7.4,0],[7.95,.05],[9,.03],[9.9,.09],[10.35,-.08],[11.4,-.05],[12.5,-.06],[15.7,0],[HIT,0],[16.2,-.1],[16.6,.03],[17.5,-.03],[21,0],[25.5,-.03],[28,.02],[35,0],[35.6,-.05],[36.6,.02],[38,0])
 o.turn=K(t,[0,-.55],[1.0,-.4],[1.5,.5],[2.3,.55],[3.9,.4],[4.6,.6],[5.4,.55],[5.75,-.4],[6.2,-.4],[6.6,0],[7.4,0],[8.6,.4],[9.3,.55],[10.2,.6],[11.3,.5],[11.75,-.4],[12.7,-.45],[15.7,.2],[16.05,.6],[21.4,.65],[25.3,.05],[26,-.35],[26.7,.15],[28,.2],[34.9,.4],[35.4,-.4],[36.3,-.3],[36.7,.3],[37.5,.1],[38,0])
 o.nod=K(t,[0,.1],[1.6,-.1],[2.4,.6],[3.4,.6],[4.5,.7],[5.4,.5],[6,.1],[6.8,.6],[7.4,.2],[7.95,.7],[8.6,.6],[9.4,.1],[10.1,.3],[11.4,-.3],[11.8,.8],[12.7,.8],[15.75,-.6],[HIT-.03,-.5],[16.2,.5],[17,.3],[17.5,-.1],[20.4,.1],[20.65,.6],[20.9,.1],[25.3,.7],[25.9,.5],[26.5,-.1],[27.5,.1],[28.2,.6],[35,.4],[36.5,.5],[37.3,.1],[38,.2])
 o.tilt=K(t,[0,-.05],[1.6,.06],[2.6,.06],[4.5,.1],[5.4,.05],[5.9,-.08],[7,0],[7.95,.09],[8.9,.04],[9.6,.05],[10.35,-.1],[11.4,-.04],[12,-.12],[12.7,-.1],[15.7,0],[16.2,-.12],[16.8,.05],[18,.06],[20.4,-.05],[21,.08],[25.6,-.04],[26.6,.06],[28,-.03],[35,.03],[35.5,-.08],[36.8,.07],[38,-.03])+.012*b
 o.dx=K(t,[0,-.8],[1.1,-.7],[1.35,.8],[2.0,.8],[2.3,.75],[4,.8],[5.4,.85],[5.7,-.85],[6.15,-.85],[6.5,0],[7.3,0],[8.2,.3],[8.7,.8],[9.3,.8],[11.2,.8],[11.7,-.7],[12.7,-.7],[15.7,.4],[15.95,.7],[21.4,.8],[25.2,-.1],[26,-.8],[26.4,-.7],[26.7,0],[28,0],[28.2,-.1],[34.9,.8],[35.3,-.8],[36.2,-.8],[36.6,.2],[37.3,.2],[37.6,0])
 o.dy=K(t,[0,.5],[1.1,.4],[1.4,-.1],[2.0,0],[2.4,.8],[3.4,.9],[5.4,.9],[5.7,-.5],[6.15,-.5],[6.6,.9],[7.3,.3],[7.9,1],[8.4,.6],[9.4,.6],[11.1,.5],[11.42,.1],[11.75,1],[12.7,1],[15.72,-1],[HIT-.03,-1],[16.2,.9],[17,.7],[17.45,.1],[21.4,.1],[25.2,.9],[25.8,.9],[26.1,-.4],[26.6,0],[28,0],[28.2,.9],[34.9,.8],[35.3,.7],[36.2,.7],[36.6,1],[37.3,1],[37.6,0])
 o.joy=K(t,[0,.9],[2.1,.9],[2.5,.1],[4.0,.1],[9,0],[9.5,.3],[10.1,0],[16.7,0],[17.1,.7],[17.4,1],[21.6,1],[25.4,1],[38.2,1])
 o.frown=K(t,[2.3,0],[2.7,.6],[3.4,.6],[4.5,.2],[5.3,.7],[7.3,.8],[8.9,.8],[9.4,.1],[10.2,.4],[11.8,.95],[12.7,1],[15.6,.4],[15.9,0])
 o.startle=K(t,[4.46,0],[4.6,.7],[5.0,.55],[5.35,0],[11.36,0],[11.5,1],[11.75,.8],[12.05,0],[15.7,.5],[HIT,.6],[16.2,1],[16.42,.8],[16.7,.25],[17.1,0])
 o.close=Math.max(K(t,[7.6,0],[7.75,.85],[8.25,.85],[8.4,0]),K(t,[12.2,0],[12.3,.7],[12.7,.7],[13,0]),K(t,[26.3,0],[26.4,1],[26.9,1],[27.0,0]),K(t,[37.72,0],[37.8,1],[38.2,1]))
 o.sag=K(t,[7.4,0],[7.95,.75],[9.0,.6],[9.5,0]);o.wave=.03*sin(t*2)-.2*(t>HIT)*Math.exp(-Math.max(0,t-HIT)*6)*cos((t-HIT)*24)
 return o
}
const headPt=(o,X,Y)=>{const p=transform(o.turn*15,o.nod*21,1,o.tilt,X,Y);return [o.x+p[0]*o.k,o.y+p[1]*o.k]}
// ---------- things held
const SHAKE=t=>26*sin(t*19)*step(0,.12,t)*step(1.05,.75,t)
const gl=t=>K(t,[0,[850,1196,.04]],[1.0,[850,1186,.02]],[1.38,[824,960,-.1]],[CLINK,[832,914,.2]],[1.8,[822,936,-.05]],[2.2,[820,948,.0]],[3.32,[820,950,0]],[3.72,[900,COUNTER-64,0]])
const wal=t=>K(t,[11.0,[420,COUNTER-66,0]],[11.5,[424,COUNTER-74,0]],[11.98,[470,1196,-.07]],[12.8,[470,1200,-.05]])
const REST=[[362,1296,170],[718,1296,170]],OUT=s=>[s,.45,-.2],DOWN=s=>[s*.75,.75,-.25]
export function limbs(t,o){
 let L=REST[0],La=0,Ll=0,Lg=0,Lpole=DOWN(-1),R=REST[1],Ra=0,Rl=0,Rg=0,Rpole=DOWN(1),Laim=0,Raim=0
 // LEFT of the picture: handshake, points, straightens the tie, saves the wallet, taps the cart
 if(t<1.5){L=K(t,[0,[226,1150,120]],[1.0,[226,1150,120]],[1.45,REST[0]]);L=[L[0],L[1]+SHAKE(t),L[2]];La=-PI/2*step(1.35,1.0,t);Ll=step(1.3,1.0,t);Lg=0;Lpole=K(t,[.9,[-.5,.9,-.2]],[1.45,DOWN(-1)])}
 else if(t<9.2){L=K(t,[5.05,REST[0]],[5.4,[566,1150,230]],[5.58,[584,1140,230]],[5.72,[568,1150,230]],[5.88,[584,1140,230]],[6.1,[566,1152,230]],[6.5,[528,1136,220]],[6.75,[540,1160,220]],[7.0,[524,1132,220]],[7.4,[536,1180,220]],[7.9,[470,1270,190]],[8.4,REST[0]]);La=K(t,[5.05,0],[5.4,1.15],[6.1,1.15],[6.5,.55],[7.4,.5],[8.2,0]);Laim=1}
 else if(t<15){const w=wal(t),u=step(11.16,11.7,t);L=[0,1,2].map(i=>mix(REST[0][i],[w[0]-146,w[1]+40,200][i],u));La=.5*u;Laim=1}
 else if(t<25){L=K(t,[15.7,REST[0]],[HIT,REST[0]],[16.28,[206,1080,130]],[16.55,[214,1100,140]],[17.0,REST[0]],[20.3,REST[0]],[20.6,[330,1130,220]],[21.3,[334,1126,220]],[21.6,REST[0]]);La=K(t,[HIT,0],[16.28,-.3],[17,0],[20.3,0],[20.6,.7],[21.3,.7],[21.6,0]);Laim=1;Lpole=K(t,[HIT,DOWN(-1)],[16.28,OUT(-1)],[17,DOWN(-1)])}
 else if(t<30){L=K(t,[25.75,REST[0]],[26.1,[424,1292,230]],[26.3,[412,1300,230]],[26.5,[426,1291,230]],[26.7,[412,1300,230]],[26.85,[424,1292,230]],[27.2,REST[0]]);La=K(t,[25.75,0],[26.1,.95],[26.85,.95],[27.2,0]);Laim=1}
 else L=[404,1300,180]
 const Lp=G(t,[-1,'grip'],[1.0,'open',.18],[1.25,'rest',.24],[5.05,'aim',.22],[6.15,'flat',.25],[7.7,'rest',.4],[11.3,'soft',.2],[12.9,'rest',.1],[HIT,'open',.12],[16.7,'rest',.3],[20.3,'flat',.25],[21.3,'rest',.2],[25.75,'aim',.25],[26.95,'rest',.3])
 // RIGHT of the picture: the wrist this film is about
 if(t<3.78){const g=gl(t),c=transform(g[0],g[1],1,g[2],26,10);R=[...c,130];Ra=g[2];Rl=1;Rg=1;Rpole=K(t,[0,[.9,.45,-.25]],[1.0,[.85,.6,-.2]],[1.38,[.3,1,.05]],[3.32,[.3,1,.05]],[3.72,[.9,.5,-.25]]);if(t>3.6)Rg=step(3.82,3.6,t)}
 else if(t<9.2){R=K(t,[3.78,[926,COUNTER-50,130]],[4.12,[828,950,140]],[4.14,[828,950,140]],[4.18,[834,966,140]],[4.3,[828,950,140]],[4.36,[835,968,140]],[4.48,[828,950,140]],[4.55,[836,972,140]],[4.75,[826,952,140]],[6.3,[828,956,140]],[6.75,REST[1]],[8.2,REST[1]],[8.5,[770,1090,190]],[8.62,[742,1070,190]],[8.78,[838,1016,150]],[9.0,[820,1060,160]],[9.2,[810,1130,170]])
  Ra=K(t,[3.78,0],[4.08,.1],[6.3,.1],[6.75,0],[8.5,-.2],[8.78,.5],[9.2,.1]);Raim=1;Rl=step(4.34,4.08,t);Rg=step(3.82,3.6,t)*(t<4);Rpole=K(t,[3.78,[.9,.5,-.25]],[4.12,[.3,1,.05]],[6.3,[.3,1,.05]],[6.75,DOWN(1)],[8.5,OUT(1)],[9.2,DOWN(1)])}
 else if(t<15){R=K(t,[9.2,[810,1130,170]],[9.7,REST[1]],[10.0,[792,1190,200]],[10.2,[800,1180,200]],[10.36,[702,1156,200]],[10.7,[700,1200,190]],[11.2,REST[1]],[TAG,REST[1]],[11.52,[676,1130,200]],[11.75,[660,1150,210]],[12.0,[wal(12)[0]+146,wal(12)[1]+40,200]],[12.8,[wal(12.8)[0]+146,wal(12.8)[1]+40,200]]);Ra=K(t,[9.2,.1],[10,.35],[10.36,-.3],[11.2,0],[11.5,-.4],[12.0,-.5],[12.8,-.5]);Raim=1}
 else if(t<25){R=K(t,[15.7,[600,1296,170]],[HIT,[600,1296,170]],[16.28,[576,1086,170]],[16.55,[572,1100,170]],[17.0,[590,1296,170]],[18.0,[590,1296,170]],[18.35,[588,1196,200]],[19.8,[590,1190,200]],[20.2,[590,1196,200]],[21.6,[590,1200,200]]);Ra=K(t,[HIT,0],[16.28,.3],[17,0],[18,0],[18.35,.9],[21.6,.9]);Raim=1;Rpole=K(t,[HIT,DOWN(1)],[16.28,OUT(1)],[17,DOWN(1)])}
 else if(t<30){R=K(t,[25,[452,1150,250]],[25.9,[452,1150,250]],[26.5,[470,1138,250]],[27.2,[462,1146,250]],[SWAP,[462,1130,250]],[27.8,[458,1142,250]],[28.6,[452,1150,250]]);Ra=-1.45;Raim=1;Rpole=[.8,.75,-.1]}
 else{const tap=t>35.9?9*Math.max(0,sin((t-35.9)*7.4)):0;R=K(t,[34.6,[590,1296,170]],[35.4,[590,1296,170]],[35.85,[296,1206,250]],[38.2,[300,1202,250]]);R=[R[0]-tap*.6,R[1]+tap,R[2]];Ra=K(t,[35.4,0],[35.85,-2.1],[38.2,-2.1]);Raim=1;Rpole=K(t,[35.4,DOWN(1)],[35.8,[.9,-.35,.1]])}
 const Rp=G(t,[-1,'grip'],[3.6,'open',.16],[3.9,'soft',.2],[4.6,'open',.14],[5.0,'soft',.3],[6.4,'rest',.28],[8.35,'fist',.2],[8.72,'open',.08],[9.2,'rest',.28],[9.8,'open',.2],[10.3,'fist',.12],[10.8,'rest',.3],[11.42,'open',.1],[11.85,'soft',.2],[13,'rest',.1],[HIT,'open',.1],[16.7,'rest',.3],[18,'open',.25],[25,'rest',.01],[35.55,'aim',.22])
 const slide=t<3.6?K(t,[0,.55],[1.38,.7],[2.1,1]):t<9.3?1:t<15?.55:t<25?.8:1
 return {left:{x:L[0],y:L[1],z:L[2]||150,pose:Lp,angle:La,aim:Laim,lock:Ll,grip:Lg,pole:Lpole},right:{x:R[0],y:R[1],z:R[2]||150,pose:Rp,angle:Ra,aim:Raim,lock:Rl,grip:Rg,pole:Rpole,slide}}
}
const WR=37 // wrist watch radius in arm units
const hue=t=>t<30?'red':t<36.62?'red':t<36.86?'green':t<37.1?'white':t<37.34?'black':'red'
const wearing=t=>(t>=WEAR-.02&&t<30)||t>34.8
function wear(t){return (q,flip)=>{
 for(let i=0;i<3;i++)if(t>=SNAP[i]&&t<8.76){const s=1+.45*Math.exp(-(t-SNAP[i])*14)*cos((t-SNAP[i])*40);cord(q,-26+i*30,i,s)}
 if(wearing(t)){group(q,0,0,1,()=>{q.save();q.beginPath();q.roundRect(-70,-47,140,94,20);q.clip();const j=t>36?[36.62,36.86,37.1,37.34].reduce((s,c)=>s+(t>=c?.14*Math.exp(-(t-c)*14):0),0):.2*Math.exp(-Math.max(0,t-WEAR)*10)*cos((t-WEAR)*34)*(t<30);watch(q,0,0,WR*(1+j),0,{kind:hue(t),t,glint:true});q.restore()},flip?PI:0)}
}}
const wristView=t=>wristOn(pose(t),1,limbs(t,pose(t)).right)
export function camera(t){
 const c=K(t,[0,[-44,60,.20]],[1.0,[-30,50,.18]],[CLINK,[30,-10,.12]],[2.0,[40,0,.14]],[3.5,[40,0,.14]],[3.9,[20,10,.12]],[5.0,[0,-20,.12]],[5.3,[-20,-40,.05]],[6.9,[-20,-36,.08]],[7.5,[0,-50,.36]],[8.4,[10,-40,.44]],[8.9,[30,10,.22]],[9.6,[60,40,.10]],[10.8,[70,50,.13]],[11.42,[60,30,.10]],[11.6,[78,30,.10]],[12.1,[-90,120,.40]],[12.5,[-96,130,.44]],[15.7,[0,-30,.0]],[HIT,[10,0,.0]],[16.24,[60,90,.18]],[16.7,[60,70,.15]],[17.4,[40,-60,.10]],[18.0,[40,-70,.10]],[19.0,[130,-110,.40]],[20.0,[126,-104,.42]],[20.5,[30,-60,.12]],[21.2,[36,-64,.13]],[24.9,[0,0,.05]],[25.9,[0,30,.12]],[26.6,[-10,-10,.10]],[28.1,[-6,10,.16]],[34.8,[20,20,.06]],[36.0,[0,10,.05]],[36.9,[-6,24,.05]],[38.2,[-6,24,.07]])
 const th=(a,s,w=62,d=9)=>t>a&&t<a+1?s*Math.exp(-(t-a)*d)*sin((t-a)*w):0
 let z=Math.exp(c[2]),x=c[0]+6*sin(t*.9)+(t>HIT&&t<HIT+1?14*Math.exp(-(t-HIT)*8)*cos((t-HIT)*71):0),y=c[1]+5*sin(t*1.23)+th(HIT,38)+th(TAG,16)+th(BOXIN,16)+th(SNAP[0],7)+th(SNAP[1],8)+th(SNAP[2],10),r=.007*sin(t*1.1)
 // go to the wrist: exponential zoom about the wrist itself
 const g=t<9?K(t,[2.1,0],[2.62,1],[3.36,1],[3.8,.15],[4.12,.62],[4.62,.66],[5.15,0]):t<25?0:t<30?K(t,[25.55,1],[26.05,0],[27.95,0],[28.35,1]):K(t,[36.45,0],[36.75,.08],[37.35,.09],[37.75,0])
 if(g>0){const w=t<34?wristView(t):{x:530,y:1206},top=t<9?Math.log(2.9):Math.log(3.6),Z=Math.exp(mix(Math.log(z),top,g)),e=(1/Z-1/Math.exp(top))/(1/z-1/Math.exp(top))
  const ty=w.y-960+(t<9?70/Z*0:0);x=mix(w.x-540,x,e);y=mix(ty,y,e);z=Z}
 if(t>12.3&&t<13){const u=step(12.42,12.8,t),Z=Math.exp(mix(Math.log(z),Math.log(3.9),u)),e=(1/Z-1/3.9)/(1/z-1/3.9);x=mix(DOMEX-540,x,e);y=mix(COUNTER-190*1.0-960+20,y,e);z=Z}
 if(t>21.2&&t<22){const u=step(21.24,21.7,t),Z=Math.exp(mix(Math.log(z),Math.log(5),u)),e=(1/Z-1/5)/(1/z-1/5),p=CASE();x=mix(p[0]-540,x,e);y=mix(p[1]-960,y,e);z=Z}
 return {x,y,z,r}
}
const DOMEX=840
const look=(q,cam,d,fn)=>{const z=Math.exp(Math.log(Math.min(cam.z,3.6))*d*(d<1?.8:1));q.save();q.translate(540,960);q.rotate(cam.r);const Z=d===1?cam.z:z;q.scale(Z,Z);q.translate(-540-cam.x*d,-960-cam.y*d);fn();q.restore()}
const project=(cam,[x,y])=>{const X=(x-540-cam.x)*cam.z,Y=(y-960-cam.y)*cam.z;return [540+X*cos(cam.r)-Y*sin(cam.r),960+X*sin(cam.r)+Y*cos(cam.r)]}
// ---------- the real product photo; x,y = centre of the dial, R = bezel radius
export function product(q,x,y,R,a,t,o={}){const im=photos.red,s=R/543;group(q,x,y,1,()=>{q.save();shadow(q,'#0a0730aa',34,8,20);q.drawImage(im,-556.9*s,-911.5*s,im.width*s,im.height*s);q.restore()
 if(o.shine>0&&o.shine<1){const u=mix(-2.2,2.2,o.shine)*R;q.save();q.beginPath();q.arc(0,0,R*.98,0,tau);q.clip();path(q,'M'+u+' '+-R*1.2+'h'+R*.34+'l'+-R*.7+' '+R*2.4+'h'+-R*.34+'Z','#ffffff80');q.restore()}},a)}
const HY=t=>K(t,[RISE,COUNTER-190],[17.2,COUNTER-300],[17.44,640],[17.6,668],[17.8,660],[21.8,656])+8*sin(t*1.9)*step(17.6,18.2,t),HR=t=>K(t,[RISE,96],[17.2,120],[17.44,214],[17.6,198],[17.8,202],[21.8,204])
const CASE=()=>[BX-HR(21.5)*.80,HY(21.5)+HR(21.5)*.42]
// ---------- the gift box lands, opens, and the watch comes up out of the light
const glow2=(q,x,y,r,c)=>{const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'#000000');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
const lid=t=>t<30?step(OPEN,OPEN+.36,t):step(35.9,36.2,t)
function heroBack(q,t){
 const dim=step(15.6,15.76,t)*step(20.9,20.2,t);q.globalAlpha=.55*dim;box(q,-900,-900,2900,3400,0,'#0e0a3c');q.globalAlpha=1
 const fall=step(15.74,15.95,t)*step(16.6,16.3,t);q.save();q.globalCompositeOperation='screen'
 if(fall>0){q.globalAlpha=fall*.8;path(q,'M'+(BX-90)+' -400H'+(BX+90)+'L'+(BX+240)+' '+(COUNTER+10)+'H'+(BX-240)+'Z',grad(q,0,-300,0,COUNTER,'#4a3510','#a87a30','#ffe08a'))}
 const up=step(OPEN+.08,OPEN+.5,t)*step(21.5,20.9,t);if(up>0){q.globalAlpha=up*.75;path(q,'M'+(BX-170)+' '+(COUNTER-190)+'L'+(BX-460)+' -300H'+(BX+460)+'L'+(BX+170)+' '+(COUNTER-190)+'Z',grad(q,0,COUNTER-190,0,-200,'#ffd98a','#8a5a28','#000000'))}
 q.restore();const k=step(17.2,17.5,t)*step(21.6,21.1,t);if(k>0){q.save();q.globalAlpha=k;rays(q,BX,HY(t),mix(300,1250,step(17.2,17.6,t)),t*.5,'#a8702a',16);q.globalCompositeOperation='screen';glow2(q,BX,HY(t),560,'#8a5a30');q.restore()
  for(const [d,c,w] of [[0,'#ffffff',26],[.08,'#ff8a8a',18]]){const u=sat((t-17.4-d)/.55);if(u>0&&u<1){q.globalAlpha=(1-u)**1.4;circle(q,BX,HY(t),180+820*(1-(1-u)**2.4),null,c,w*(1-u)+3);q.globalAlpha=1}}}
}
function burst(q,x,y,v,k,n=13){if(v<0||v>.75)return;const r=rng(31),e=1-(1-sat(v/.6))**3
 for(let i=0;i<n;i++){const a=-PI*(.04+.92*i/(n-1)),R=k*(150+230*r());q.globalAlpha=step(.72,.4,v);spark(q,x+cos(a)*R*e*1.25,y+sin(a)*R*e,k*(24+26*r())*(1-.5*e),['#fff8e9','#ffd54f','#ff8a8a'][i%3],v*5+i);q.globalAlpha=1}
 const s=sat(v/.22);if(s<1)for(let i=0;i<11;i++){const a=-PI*(.02+.96*i/10),R0=k*mix(150,330,s),R1=R0+k*120*(1-s);stroke(q,[[x+cos(a)*R0*1.2,y+sin(a)*R0],[x+cos(a)*R1*1.2,y+sin(a)*R1]],'#fff6d0',15*k*(1-s)+2)}}
const boxY=t=>{const h=t<30?HIT:BOXIN,u=(t-h+.27)/.27;if(u<0)return -4000;if(u<1)return mix(-300,COUNTER+6,u*u*.75+u*.25);const v=t-h;return COUNTER+6-44*abs(sin(v*14))*Math.exp(-v*9)}
function hero(q,t,layer){ // box, watch, box front
 const y=boxY(t),h=t<30?HIT:BOXIN,v=t-h,sq=v<0?-.09*sat(1+v/.27):.16*Math.exp(-v*11)*cos(v*34),k=t<30?1.06:.94,o=lid(t),X=t<30?BX:812
 if(layer==='back'){if(v>-.1)oval(q,X,COUNTER+12,260*sat(1+v*6),22,'#0b0a3377')
  if(v<0){const u=sat(1+v/.27);for(let i=0;i<9;i++){const x=X+(i-4)*50;q.globalAlpha=.75*u;stroke(q,[[x,y-760],[x,y-330-(i*97%120)]],i%2?'#ffffff':'#ffe9a0',i%3?8:14);q.globalAlpha=1}}
  else for(let i=0;i<3;i++){const u=sat((v-i*.08)/.6);if(u>0&&u<1){q.globalAlpha=1-u;const R=120+620*(1-(1-u)**2.2);oval(q,X,COUNTER+16,R,R*.17,null,['#ffffff','#ffe08a','#ff9a8a'][i],16*(1-u)+3);q.globalAlpha=1}}}
 q.save();q.translate(X,y);q.scale(1+sq,1-sq);q.translate(-X,-y);boxBack(q,X,y,k,o,t);q.restore()
 if(t>=RISE&&t<30){const r=HR(t),yy=HY(t);q.save();if(t<17.3){q.beginPath();q.rect(-900,-900,2900,900+COUNTER-150);q.clip()}product(q,BX,yy,r,.06*sin((t-17.4)*16)*Math.exp(-Math.max(0,t-17.4)*5)*(t>17.4)+.02*sin(t*1.3),t,{shine:sat((t-17.62)/.45)});q.restore()
  const S=[[0,-.60],[.60,0],[0,.60],[-.62,0]],T=[18.84,19.04,19.24,19.44];S.forEach(([a,b],i)=>{const u=t-T[i];if(u>0&&u<1.5)spark(q,BX+a*r,yy+b*r,r*(.27*Math.exp(-u*3)+.09)*pop(u,.12)*step(1.5,1.1,u),white,t*1.5+i)});for(let i=0;i<8;i++){const u=(t*.7+i*.31)%1,a=i*2.4;if(t>17.5)spark(q,BX+cos(a)*r*(1.25+.5*u),yy+sin(a)*r*(1.25+.5*u),26*sin(PI*u),i%2?'#ffe9a0':white,t)}}
 if(t>36.3){const p=pop(t-36.3,.4),yy=mix(COUNTER-240,840,p);q.save();q.beginPath();q.rect(-900,-900,2900,900+COUNTER-150);q.clip();product(q,X,yy,142,.03*sin(t*2),t,{shine:sat((t-36.7)/.4)});q.restore();for(let i=0;i<6;i++){const u=(t*.7+i*.31)%1,a=i*2.4;spark(q,X+cos(a)*(180+60*u),yy+sin(a)*(180+60*u),24*sin(PI*u),'#ffe9a0',t)}}
 q.save();q.translate(X,y);q.scale(1+sq,1-sq);q.translate(-X,-y);boxFront(q,X,y,k,o,t);q.restore()
 burst(q,X,COUNTER+6,v,t<30?1.4:.8);if(t>17.4&&t<18.2)burst(q,BX,HY(t)+40,t-17.4,1.5,17)
}
// ---------- the client: a sleeve and a hand from outside the picture
const HIS=['#b9533f','#ee9c60','#f3ad74','#ffd9ae']
const fing=(q,p,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(...p[0]);q.quadraticCurveTo(...p[1],...p[2]);q.stroke()}
function client(q,t,part){const a=step(1.35,.98,t);if(a<=0)return;const o=pose(t),dx=mix(-420,0,a),T=[(196-o.x)/.92+dx,(1150+SHAKE(t)-o.y)/.92,160],j=solve([T[0]-420,T[1]+170],T,1,{angle:PI/2,lock:1,pole:[-.1,1,-.1]})
 const open=step(.96,1.06,t),K0=['#d2604a','#ffb26e']
 group(q,o.x,o.y,.92,()=>{if(part==='arm'){upperArm(q,j,cast.client,1);foreArm(q,j,cast.client,1,HIS[1],null,.3);return}
  group(q,j.W[0]+HAND,j.W[1],1.12,()=>{ // near hand: his back of the hand; the boy's fingers come up round the lower edge, thumbs cross on top
   if(open<.5){fing(q,[[52,-22],[20,-60],[-26,-52]],35,K0[0]);fing(q,[[52,-22],[20,-60],[-26,-52]],28,K0[1])}
   for(let i=0;i<4;i++){const y=-26+19*i,L=[66,74,70,56][i]+open*24;fing(q,[[10,y],[40,y-2],[L,y+(open?0:7)]],29,HIS[0]);fing(q,[[10,y],[40,y-2],[L,y+(open?0:7)]],23,HIS[1])}
   oval(q,-6,2,54,49,HIS[0]);oval(q,-6,2,50,45,HIS[1]);oval(q,-46,2,30,36,HIS[1]);for(let i=0;i<4;i++){q.beginPath();q.arc(24,-26+19*i,8,-.7,.7);q.strokeStyle='#b9533f88';q.lineWidth=3.5;q.stroke()}
   fing(q,[[-34,-22],[-8,-56],[34,-58+open*-14]],34,HIS[0]);fing(q,[[-34,-22],[-8,-56],[34,-58+open*-14]],27,HIS[2])
   if(open<.5)for(let i=0;i<4;i++){const x=-44+22*i,p=[[x+7,62],[x+4,44],[x,24+3*abs(i-1.5)]];fing(q,p,27,K0[0]);fing(q,p,21,'#ffc082');oval(q,x+.6,30+3*abs(i-1.5),6,7.5,'#ffe0b8')}
  })})}
export function hall(q,t){
 const cam=camera(t),o=pose(t),l=limbs(t,o),J=jolt(t),w=wearing(t)||(t>2&&t<9)?wristOn(o,1,l.right):null
 look(q,cam,.35,()=>wall(q,t));look(q,cam,.6,()=>back(q,t,J));look(q,cam,.8,()=>crowd(q,t,J))
 const heroOn=t>15.6&&t<22||t>34.7
 if(t>15.6&&t<22)look(q,cam,1,()=>heroBack(q,t))
 // mood: the lights go down when the outfit loses its point
 const sad=Math.max(step(7.35,7.8,t)*step(9.4,9.0,t),.6*step(11.4,11.9,t)*(t<13));if(sad>0){q.globalAlpha=.42*sad;box(q,0,0,1080,1920,0,'#130b40');q.globalAlpha=1}
 look(q,cam,1,()=>{
  motes(q,t);if(t<5)confetti(q,t,.15,34,300),confetti(q,t,CLINK,70,760)
  if(t>17&&t<21.6)confetti(q,t,17.42,60,BX);if(t>26&&t<30)confetti(q,t,26.5,50,540);if(t>36)confetti(q,t,36.35,60,700)
  if(t>4.95&&t<7.5){const k=pop(t-4.98,.32)*step(7.45,7.2,t);gauge(q,206,560,1.12*k,t<5.28?92+3*sin(t*30):mix(92,5,spring(t-5.28,13,4.2)),t)}
  if(t>25.9&&t<28.0)gauge(q,206,560,1.12*pop(t-25.95,.32)*step(27.98,27.7,t),mix(5,97,spring(t-26.2,12,4.2)),t)
  l.right.wear=wear(t)
  const paint=c=>{const arms=actor(q,t,{...o,coat:c,left:l.left,right:l.right});return arms}
  if(t<1.4)client(q,t,'arm')
  const edge=t>SWAP-.14&&t<SWAP+.16?mix(-60,1140,sat((t-SWAP+.14)/.3)):null
  let arms,two
  if(edge!=null){q.save();q.beginPath();q.rect(-900,-900,900+edge,3400);q.clip();two=paint('polo');q.restore();q.save();q.beginPath();q.rect(edge,-900,2400,3400);q.clip();arms=paint('suit');q.restore()}else arms=paint(o.coat)
  counter(q,t)
  if(t>9.2&&t<13){const s=spring(t-9.34,14,6),X=mix(1500,DOMEX,sat(s)+(s>1?(s-1)*.5:0));dome(q,X,COUNTER+8,1,t);const v=t-TAG;if(v>-.2){const y=v<0?mix(-200,820,(1+v/.2)**2):820-30*abs(sin(v*14))*Math.exp(-v*6);tag(q,DOMEX-50,y,1.12,(v>0?.22*sin(v*9)*Math.exp(-v*2):0)-.04,'ĐẮT QUÁ');if(v>0)burst(q,DOMEX-50,y+30,v,.7)}}
  if(heroOn)hero(q,t,'back')
  const both=(fn)=>{if(edge==null)return fn(arms);q.save();q.beginPath();q.rect(-900,-900,900+edge,3400);q.clip();fn(two);q.restore();q.save();q.beginPath();q.rect(edge,-900,2400,3400);q.clip();fn(arms);q.restore()}
  const gLift=t<3.78
  if(gLift&&t<3.76){arms.R.fore();arms.R.hand('palm');const g=gl(t);glass(q,g[0],g[1],1,g[2],t,.25*sin(t*9)*Math.exp(-Math.max(0,t-CLINK)*2.4)*(t>1.3));arms.R.hand('fingers')}
  else{if(t<9){const g=gl(4);glass(q,g[0],g[1],1,0,t,.12*sin(t*9)*Math.exp(-(t-3.74)*3))}}
  if(t>10.9&&t<13){const p=wal(t),cry=step(11.55,11.9,t);const held=t>11.8;if(t>11.45)both(a=>{a.L.fore();a.L.hand('back')});if(held)both(a=>{a.R.fore();a.R.hand('back')});const A=pop(t-10.95,.3);wallet(q,p[0],p[1],A*1.02,p[2]+(t>11.5?.05*sin(t*34)*cry:0),cry,t);if(t>11.45)both(a=>a.L.hand('thumb'));if(held)both(a=>a.R.hand('thumb'))
   for(let i=0;i<9;i++){const u=(t-11.62-i*.1)/.62;if(u>0&&u<1)coin(q,mix(p[0]+20,DOMEX-60,u),mix(p[1]-80,900,u)-300*sin(PI*u),25,t*13+i)}}
  if(!(t>11.45&&t<13)){both(a=>{a.L.fore();if(t>=1.01)a.L.hand('all');else a.L.hand('palm')})}
  if(t<1.4)client(q,t,'hand')
  if((!gLift||t>=3.76)&&!(t>11.8&&t<13))both(a=>{a.R.fore();a.R.hand('all')})
  // the other glass comes in for the toast
  if(t>1.2&&t<2.5){const u=K(t,[1.2,[1300,1060,-.3]],[CLINK,[938,922,-.24]],[1.85,[960,990,-.05]],[2.45,[1340,1090,.1]]);glass(q,...u.slice(0,2),1,u[2],t,.3*sin(t*11)*Math.exp(-Math.max(0,t-CLINK)*3));splash(q,884,714,t-CLINK)}
  // bracelets fly in, and later off
  SNAP.forEach((a,i)=>{const u=(t-a+.3)/.3;if(u>0&&u<1&&w){const p=[w.x-(26-i*30)*cos(w.a),w.y-(26-i*30)*sin(w.a)];ring(q,mix([1260,1000,1240][i],p[0],u),mix([500,360,820][i],p[1],u*u),mix(120,42,u),i,mix(5,w.a+PI/2,u),mix(1,.42,u))}
   const v=t-8.76;if(v>0&&v<.7&&w)ring(q,w.x+(520+190*i)*v,w.y-(720-150*i)*v+1300*v*v,60,i,v*(9+i*3),.75)
   if(w&&t>=a&&t<a+.3)burst(q,w.x,w.y,t-a,.42,8)})
  // empty wrist: a dashed ghost of what is missing
  if(t>2.36&&t<3.62&&w){const k=step(2.36,2.6,t)*step(3.62,3.44,t);q.globalAlpha=k*(.72+.28*sin(t*12));group(q,w.x,w.y,w.k*(1+.05*sin(t*6)),()=>{q.setLineDash([9,8]);q.lineDashOffset=-t*30;for(const [c,W] of [['#1a0d45',8],['#fff06a',4.5]]){circle(q,0,0,38,null,c,W);path(q,'M-19 -38L-15 -62H15L19 -38M-19 38L-15 62H15L19 38',null,c,W)}q.setLineDash([]);txt(q,'?',0,3,46,'#fff06a',90,'Display')},w.a+PI/2);q.globalAlpha=1
   const u=(t-2.5)/1.0;if(u>0&&u<1){const X=w.x+mix(-230,250,u),Y=w.y-120-70*abs(sin(u*9))+20;group(q,X,Y,.5,()=>{for(let i=0;i<9;i++){q.beginPath();q.ellipse(0,0,52-i%3*8,30+i%4*6,i*.7,0,tau);fill(q,null,i%2?'#a8702a':'#e0a85a',7)}},u*13)}}
  if(heroOn)hero(q,t,'front')
  // light runs over a good shirt
  for(const a of [6.32,26.56])if(t>a&&t<a+.9)for(let i=0;i<7;i++){const u=sat((t-a-i*.05)/.6);if(u>0&&u<1)spark(q,o.x+[-150,120,-60,170,40,-190,0][i],1120+[0,40,120,140,-30,150,190][i],44*sin(PI*u),white,t*2+i)}
  if(t>7.7&&t<9)for(let i=0;i<9;i++){const u=(t-7.7-i*.07)/.9;if(u>0&&u<1){q.globalAlpha=1-u*u;spark(q,o.x-180+i*46+20*sin(i*3),1090+(i*37%90)+330*u*u,30,'#9d93c9',u*4+i);q.globalAlpha=1}}
  if(w&&t>=WEAR-.02&&t<WEAR+.7)burst(q,w.x,w.y,t-WEAR,.45);if(edge!=null){q.globalAlpha=.9;box(q,edge-26,-900,52,3400,0,'#fff6d0');box(q,edge-90,-900,70,3400,0,'#ffe9a066');q.globalAlpha=1}
 })
 if(t<9||t>25)look(q,cam,1.35,()=>front(q,t))
 return cam
}
// ---------- lettering, screen space
const show=(t,a,b)=>step(a,a+.2,t)*step(b,b-.18,t)
function head(q,v,y,size,c,t,a,b){const k=show(t,a,b);if(k<=0)return;q.save();q.globalAlpha=k;group(q,540,y,mix(.7,1,pop(t-a+.04,.3)),()=>{q.lineJoin='round';q.font=size+'px Display';q.textAlign='center';q.textBaseline='middle';q.lineWidth=size*.19;q.strokeStyle='#1b0f4d';q.strokeText(v,0,6,960);txt(q,v,0,0,size,c,960,'Display')},-.02);q.restore()}
const pin=(q,p,l,v,t,a,b,c)=>{if(t<a||t>b)return;q.save();q.globalAlpha=step(b,b-.2,t);leader(q,p,l,v,t-a,c,46);q.restore()}
const tagline=(q,v,y,s,bg,c,t,a,b)=>{const k=show(t,a,b);if(k>0){q.save();q.globalAlpha=k;group(q,540,y,mix(.8,1,pop(t-a+.03,.3)),()=>capsule(q,v,0,0,s,bg,c));q.restore()}}
function signs(q,t){
 head(q,'CỔ TAY TRỐNG TRƠN',250,104,'#fff06a',t,-.3,3.5)
 head(q,'LỆCH TÔNG!',250,140,'#ff6a5c',t,5.42,7.3)
 tagline(q,'Minh họa',176,34,'#160b46cc','#cfe9ff',t,12.95,15.55)
 pin(q,[640,990],[770,620],'Nhựa mềm, dễ trầy',t,14.12,14.95,'#ffd34a')
 pin(q,[366,690],[640,400],'Lớp mạ bong',t,15.12,15.62,'#ff9a7a')
 head(q,'MARETTI M40',214,128,white,t,17.42,21.35);tagline(q,t<19.62?'Đồng hồ nam đính đá':'Shop: Yuga Shop',322,44,t<19.62?'#ffd36a':mint,ink,t,17.6,21.35)
 tagline(q,'Minh họa',176,34,'#160b46cc','#cfe9ff',t,21.75,22.86)
 pin(q,[250,978],[430,600],'Lớp crom oxit siêu mỏng',t,21.78,22.82,'#8ef6e0')
 head(q,'MẶT 42 MM',250,140,'#fff06a',t,23.3,24.02)
 head(q,'ĐÍNH ĐÁ',250,140,white,t,24.36,25.12)
 head(q,'LỊCH SỰ HẲN',250,128,'#fff06a',t,26.3,27.42);head(q,'ÁO POLO CŨNG HỢP',250,100,'#fff06a',t,27.62,28.16)
 head(q,'MẤY CHỤC PHỐI MÀU',210,96,'#fff06a',t,29.4,30.42)
 tagline(q,'Minh họa, xem màu thật trong giỏ hàng',300,32,'#160b46cc','#cfe9ff',t,29.5,30.42)
 tagline(q,t<31.2?'Dây kim loại':'Dây da',1330,62,t<31.2?'#e6ebf5':'#e0a05a',ink,t,30.56,31.86)
 head(q,'KHẮC TÊN RIÊNG',230,112,white,t,32.3,33.46)
 head(q,'KÈM HỘP DA',230,124,'#fff06a',t,33.78,34.86)
 head(q,'GIỎ HÀNG GÓC TRÁI',230,98,'#fff06a',t,35.3,36.6);head(q,'CHỌN MÀU HỢP TAY',230,98,white,t,36.66,99)
 cart(q,t,35.3,112,1082)
}
const CAP=[[0,'Mỗi lần đi gặp khách hàng'],[.96,'hay dự tiệc cuối năm'],[1.88,'mà cổ tay'],[2.52,'trống huơ trống hoác,'],[3.46,'hoặc đeo đại'],[4.08,'hai ba cái vòng dây dù'],[5.16,'nhìn lệch tông hoàn toàn'],[6.12,'với bộ sơ mi chỉn chu,'],[7.36,'tao thấy hơi phí công'],[8.32,'mày lên đồ đó.'],[9.26,'Nhiều ông cứ ngại'],[10.14,'mua đồng hồ'],[10.76,'vì sợ hàng đắt tiền quá'],[12.12,'xót ví,'],[12.7,'còn mua mấy mẫu rẻ quá'],[13.86,'thì mặt nhựa ọp ẹp'],[14.94,'nhìn phát lộ ngay.'],[16.14,'Thử ngó qua'],[16.82,'con đồng hồ Maretti'],[18.06,'M40 đính đá'],[19.26,'bên nhà Yuga Shop này'],[20.4,'xem có vừa gu mày không.'],[21.66,'Vỏ thép không gỉ'],[22.5,'kết hợp mặt 42 mm'],[24.06,'đính đá sáng gọn,'],[25.14,'lên tay nhìn đứng đắn'],[26.18,'lịch sự hẳn'],[26.78,'khi mặc sơ mi hay áo polo.'],[28.3,'Hay ở chỗ hãng có'],[29.34,'tận mấy chục phối màu'],[30.3,'từ dây kim loại'],[31.14,'tới dây da,'],[31.82,'lại có thêm tùy chọn'],[32.82,'khắc tên riêng'],[33.5,'hoặc kèm hộp da sang xịn.'],[34.98,'Bấm giỏ hàng'],[35.54,'góc trái màn hình'],[36.3,'xem kỹ các phối màu'],[37.1,'hợp cổ tay mình đi mày.']]
export {CAP}
function captions(q,t){let i=CAP.findLastIndex(c=>c[0]<=t);if(i<0)return;const [a,v]=CAP[i],k=mix(.9,1,pop(t-a+.06,.18));group(q,540,1500,k,()=>capsule(q,v,0,0,62,'#0c0a33ee',white,38))}
// ---------- how one picture becomes the next
function hole(q,p,R,fn,c='#ffd36a'){if(R<2)return;q.save();circle(q,...p,R+22,'#1b0f4d');circle(q,...p,R+14,c);q.beginPath();q.arc(...p,R,0,tau);q.clip();fn();q.restore()}
function onWrist(t){const c=camera(t),w=wristView(t),p=project(c,[w.x,w.y]);let a=w.a+c.r;if(cos(a)<-.05)a+=PI;return {p,a,R:WR*w.k*c.z}}
const off=[];const pad=i=>{if(!off[i]){off[i]=document.createElement('canvas');off[i].width=1080;off[i].height=1920}return off[i]}
export function draw(q,t,clean=false){
 t=Math.max(0,Math.min(D-.001,t));q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round'
 if(t<12.8)hall(q,t)
 else if(t<15.72){const u=step(15.42,15.7,t);if(u>0){hall(q,Math.max(t,15.701));q.save();q.translate(0,2100*u*u);q.beginPath();q.rect(0,-40,1080,1960);q.clip();cheap(q,t);q.restore()}else cheap(q,t)}
 else if(t<21.86){hall(q,t);if(t>21.36){const u=step(21.36,21.84,t);hole(q,project(camera(t),CASE()),1500*u**1.6,()=>steel(q,t))}}
 else if(t<23.02){const u=step(22.72,23.0,t);if(u>0){dialScene(q,t);hole(q,[mix(540,300,u),mix(960,1010,u)],1300*(1-u)**1.5,()=>steel(q,t))}else steel(q,t)}
 else if(t<25.12)dialScene(q,t)
 else if(t<WEAR){const u=step(25.12,WEAR,t),w=onWrist(t);hall(q,t);q.save();q.globalAlpha=1-u;dialBack(q,t);q.restore();fly(q,mix(540,w.p[0],u),mix(900,w.p[1],u),mix(DR,w.R,u)*(1+.25*sin(PI*u)),w.a*u,t,mix(2.6,1.27,step(.45,1,u)))}
 else if(t<28.3)hall(q,t)
 else if(t<28.62){const u=step(28.3,28.6,t);if(u<1){hall(q,28.299);q.save();q.globalAlpha=u;options(q,t,true);q.restore();const w=onWrist(28.299),R1=mix(262,250,sat(t-28.35)),Y1=880+10*sin(t*1.7);fly(q,mix(w.p[0],540,u),mix(w.p[1],Y1,u),mix(w.R,R1,u),w.a*(1-u),t,mix(1.27,2.6,step(0,.6,u)))}else options(q,t)}
 else if(t<34.84)options(q,t)
 else{hall(q,t);const u=step(34.84,35.1,t);if(u<1){q.save();q.globalAlpha=1;q.translate(0,-2000*u*u);q.beginPath();q.rect(0,0,1080,1960);q.clip();options(q,34.83);q.restore()}}
 if(!clean){signs(q,t);captions(q,t)}
}
// the bracelet closes round the wrist as the watch arrives, opens as it leaves
function fly(q,x,y,R,a,t,len){group(q,x,y,1,()=>{q.beginPath();q.roundRect(-R*1.5,-R*len,R*3,R*len*2,R*.4*step(2.4,1.4,len));q.clip();watch(q,0,0,R,0,{t,detail:true})},a)}
function dialBack(q,t){box(q,0,0,1080,1920,0,grad(q,0,0,300,1920,'#13103f','#3a1450','#8f1f3f'));rays(q,540,900,1300,t*.12,'#5a2430',12)}
export const blur=[[0,3.9],[3.9,5.9],[6,7.6],[8.3,10.8],[11.1,13.2],[13.6,15.75],[15.75,18.2],[18.2,19.4],[20.2,23.5],[23.9,24.4],[24.9,26.6],[27.2,28.7],[29.3,30.8],[31,31.7],[31.8,32.3],[33.3,34.5],[34.8,36.9],[37.2,37.9]]
const fast=[[1.2,1.8],[3.4,4.6],[8.6,9.1],[11.2,11.5],[12.4,13.1],[14.5,15.1],[15.4,16.4],[17.0,17.6],[21.2,21.9],[22.7,23.05],[24.0,24.4],[24.95,25.45],[27.3,27.7],[28.1,28.65],[33.4,33.7],[34.8,35.3]]
export function expose(q,t,n=4){
 const on=blur.some(([a,b])=>t>=a&&t<=b);if(fast.some(([a,b])=>t>=a&&t<=b))n*=3;if(!on||n<2)return draw(q,t)
 const a=pad(1),c=a.getContext('2d',{alpha:false}),acc=pad(2),d=acc.getContext('2d',{alpha:false})
 for(let i=0;i<n;i++){draw(c,t+(i/n-.375)*.5/30,true);d.globalAlpha=1/(i+1);d.drawImage(a,0,0)}
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.drawImage(acc,0,0);signs(q,t);captions(q,t)
}
export const letters=(q,t)=>{signs(q,t);captions(q,t)},COVER=18.5
