// Bàn chải chân mèo, 17,4 giây: một phòng tắm, một cô gái, một con mèo. Mỗi cụm lời có một hành động.
import {ink,white,mint,sin,cos,PI,tau,abs,sat,mix,step,arc,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,glow,spark,capsule,txt} from './lab.js'
import {actor,transform} from './rig.js'
import {K,G,show,thump,fall,squash,look,project,dive,headPt,hole,head,tagline,drawn,captions,cart,exposer,landing,speed} from './motion.js'
import {COUNTER,HEAD,brush,cat,wall,mirror,counter,front,TOY,MEO,macro,pawMark} from './props.js'
import {D,CAP} from './words.js'
const RIP=3.2,CATCH=3.86,STAMP=4.42,IN=5.06,OUTM=7.66,BR0=9.72,BR1=10.98,TOSS=11.3,HIT=11.8,TAG=13.5,END=14.45
// ---------- diễn
const strokeT=t=>step(BR0,BR0+.15,t)*step(BR1,BR1-.12,t)
export function pose(t){
 const b=sin(t*2.6),s=strokeT(t),w=30*(t-BR0)
 const o={k:.92,look:film.look,
  x:K(t,[0,560],[.5,590],[.95,560],[1.25,600],[1.75,560],[2.4,540],[2.85,540],[3.15,535],[3.3,500],[3.6,470],[3.9,500],[4.4,490],[4.75,470],[7.6,500],[8.3,540],[8.85,500],[9.2,530],[9.8,540],[11,540],[11.3,500],[11.7,430],[HIT,425],[HIT+.16,350],[12.3,385],[13.1,400],[13.6,370],[14.2,395],[15.2,400],[16.2,380],[17.4,400])+7*sin(w)*s,
  y:800+6*b+K(t,[0,24],[.35,-8],[.95,14],[1.2,-14],[1.6,4],[2.0,-6],[2.5,10],[2.85,30],[3.12,44],[3.28,-46],[3.55,0],[3.86,-18],[4.1,6],[4.42,-4],[4.56,18],[4.8,0],[7.7,0],[8.0,-26],[8.2,8],[8.45,-20],[8.7,10],[8.95,-36],[9.2,6],[9.6,10],[11,0],[11.2,20],[11.36,-26],[HIT-.05,6],[HIT+.1,-60],[HIT+.34,18],[HIT+.6,0],[13.4,0],[13.58,-34],[13.8,8],[14.05,0],[14.6,14],[14.9,-6],[15.7,4],[16.3,-10],[17,0])+4*cos(w*2)*s}
 o.lean=K(t,[0,.08],[.5,-.02],[.95,.09],[1.25,-.08],[1.8,.03],[2.5,-.02],[2.85,.03],[3.15,.0],[3.3,-.1],[3.86,.08],[4.4,.03],[4.8,-.04],[7.7,.04],[8.2,-.06],[8.6,.06],[8.95,-.08],[9.4,0],[11.1,.06],[11.35,-.09],[HIT,.0],[HIT+.13,-.13],[12.3,.03],[13.1,-.03],[13.6,-.09],[14.2,.02],[14.9,-.06],[16.2,.03],[17.4,-.03])
 o.turn=K(t,[0,.5],[.4,.35],[.8,-.6],[1.2,.35],[1.7,.2],[2.1,-.35],[2.5,.4],[2.85,0],[3.2,0],[3.5,.35],[3.9,.6],[4.35,.45],[4.55,-.3],[4.9,.5],[7.7,.3],[8.05,.5],[8.7,.4],[8.9,-.6],[9.3,-.4],[9.7,.15],[10.3,-.15],[10.9,.15],[11.3,.5],[HIT-.1,.55],[HIT+.12,.35],[12.4,.6],[13.3,.55],[13.6,.3],[14.2,.4],[14.75,-.5],[15.6,-.45],[15.9,.5],[16.6,.4],[17,-.1],[17.4,-.2])
 o.nod=K(t,[0,-.2],[.4,.2],[.85,.7],[1.2,.1],[1.8,-.3],[2.1,.5],[2.5,.3],[2.85,.85],[3.15,.95],[3.3,-.5],[3.6,-.9],[3.9,.2],[4.4,.1],[4.6,.3],[7.7,.2],[8.05,.6],[8.7,.6],[8.95,.1],[9.3,.2],[9.7,-.1],[10.9,-.1],[11.1,.2],[11.35,-.8],[HIT-.05,-.9],[HIT+.12,.5],[12.4,.1],[13.45,-.1],[13.6,-.4],[14.2,.2],[14.8,.5],[15.6,.3],[16.1,.1],[17.4,.2])+.12*cos(w)*s
 o.tilt=K(t,[0,.1],[.5,-.05],[.9,-.12],[1.25,.09],[1.8,.13],[2.1,-.06],[2.5,.1],[2.85,-.04],[3.15,.06],[3.3,-.1],[3.6,.04],[3.9,.12],[4.4,.04],[4.6,-.1],[4.9,.05],[7.7,.06],[8.1,-.1],[8.5,.1],[8.95,-.14],[9.4,.02],[9.75,.07],[10.3,-.07],[10.9,.06],[11.35,-.06],[HIT+.12,-.14],[12.4,.1],[13.2,-.04],[13.6,-.12],[14.2,.08],[14.8,-.08],[15.9,.09],[16.8,-.05],[17.4,.05])+.03*sin(w*.5)*s
 o.dx=K(t,[0,.7],[.35,.4],[.6,-.7],[1.0,-.8],[1.25,.2],[1.7,.6],[2.0,-.6],[2.35,.8],[2.6,0],[3.15,0],[3.4,.4],[3.8,.8],[4.3,.7],[4.5,-.7],[4.75,.8],[7.7,.6],[8.0,.7],[8.6,.8],[8.82,-.9],[9.3,-.8],[9.6,.2],[10.5,-.2],[11.1,.6],[HIT,.7],[12.0,.8],[13.4,.8],[14.2,.7],[14.55,-.9],[15.6,-.9],[15.8,.8],[16.6,.7],[16.9,0],[17.4,0])
 o.dy=K(t,[0,.1],[.6,.8],[1.1,.8],[1.4,-.3],[1.8,-.8],[2.05,.8],[2.6,.9],[3.18,1],[3.35,-1],[3.65,-1],[3.9,-.1],[4.5,.1],[4.75,0],[7.7,.3],[8,.9],[8.7,.8],[9.2,.5],[9.6,.3],[10.9,.1],[11.32,-1],[HIT-.03,-1],[HIT+.12,.8],[12.5,.2],[13.4,-.7],[14.1,-.6],[14.6,.8],[15.6,.7],[15.8,-.1],[16.7,.2],[17,0])
 o.joy=K(t,[0,1],[1.4,1],[1.7,.2],[2.45,.2],[2.7,.8],[3.1,.6],[3.4,.6],[3.95,1],[9.4,1],[9.65,.2],[11,.2],[11.15,1],[11.5,.6],[HIT+.3,.6],[HIT+.6,1],[17.4,1])
 o.frown=K(t,[1.4,0],[1.7,.35],[2.4,.4],[2.75,.5],[3.15,.8],[3.25,0])
 o.startle=Math.max(K(t,[1.95,0],[2.1,.6],[2.4,.2],[2.6,0]),K(t,[3.18,0],[3.26,1],[3.6,.8],[3.86,0]),K(t,[STAMP-.02,0],[STAMP+.06,.8],[4.68,0]),K(t,[8.8,0],[8.9,.4],[9.05,0]),K(t,[11.45,0],[HIT-.05,.5],[HIT+.06,1],[HIT+.32,.8],[HIT+.55,0]),K(t,[TAG-.02,0],[TAG+.08,.8],[TAG+.34,0]))
 o.close=Math.max(K(t,[8.95,0],[9.02,1],[9.3,1],[9.38,0]),K(t,[9.85,0],[10,1],[10.8,1],[10.95,0]),K(t,[16.95,0],[17.03,1],[17.4,1]),((t+.4)%2.9)<.12?1:0)
 o.wave=.04*sin(t*2.2)-.16*(t>HIT)*Math.exp(-Math.max(0,t-HIT)*5)*cos((t-HIT)*22)-.1*(t>RIP)*Math.exp(-Math.max(0,t-RIP)*5)*cos((t-RIP)*22)
 return o
}
// ---------- vỉ thật trên tay: tâm, góc, chiều cao
const RATIO=479/1292
const packAt=t=>{const p=K(t,[0,[800,980,.34,1180]],[.38,[800,900,-.06,720]],[.62,[630,1080,-.30,620]],[.86,[404,1130,-.46,570]],[1.05,[446,1096,-.32,570]],[1.2,[398,1126,-.48,570]],[1.5,[840,880,.12,650]],[1.72,[842,860,-.08,660]],[1.95,[840,872,.07,660]],[2.3,[838,880,-.03,660]],[2.76,[560,1180,0,560]],[3.0,[548,1200,-.03,550]],[RIP,[540,1190,0,560]])
 const sh=step(2.78,3.12,t)*(t<RIP);return [p[0]+7*sin(t*61)*sh,p[1]+4*sin(t*53)*sh,p[2]+.03*sin(t*47)*sh,p[3]]}
const edge=(p,s,v=.1)=>{const w=p[3]*RATIO;return [...transform(p[0],p[1],1,p[2],s*(w*.40+22),p[3]*v),190]}
// ---------- bàn chải trên tay phải màn hình
const strk=t=>26*sin(30*(t-BR0))*strokeT(t)
function brushAt(t){
 if(t<RIP)return null
 if(t<CATCH){const u=(t-RIP)/(CATCH-RIP);return [mix(540,846,Math.min(1,u*1.0)**.45)+90*sin(PI*u),mix(1130,985,u)-780*u*(1-u),mix(0,.1,u)+tau*2*(1-(1-u)**1.6),mix(.8,1.12,u),0]}
 if(t<TOSS){const o=pose(t),m=headPt(o,18,118),g=K(t,[CATCH,[846,985,.1,1.12]],[4.0,[850,1040,.24,1.12]],[4.3,[842,1000,-.06,1.12]],[4.75,[820,960,-.10,1.16]],[7.6,[820,960,-.1,1.16]],[8.0,[866,1080,.34,1.05]],[8.4,[850,1060,.16,1.05]],[8.75,[868,1090,.36,1.05]],[9.2,[850,1050,.2,1.04]],[9.62,[876,1036,-1.08,1.04]],[11.0,[876,1036,-1.08,1.04]],[11.14,[866,1130,.1,1.04]],[TOSS,[856,960,-.1,1.04]])
  const k=step(9.4,BR0,t)*step(11.1,BR1,t),a=mix(g[2],-1.08+.05*sin(15*(t-BR0))*strokeT(t),k),tip=[m[0]+strk(t),m[1]],r=(HEAD+8)*g[3]
  return [mix(g[0],tip[0]+r*sin(a),k),mix(g[1],tip[1]-r*cos(a),k),a,g[3],k>.5?1:0]}
 const u=t-TOSS;return u<.5?[856+90*u,960-2300*u+300*u*u,-.1+15*u,1.04,0]:null
}
const REST=[[362,1296,170],[718,1296,170]],DOWN=s=>[s*.75,.75,-.25],OUT=s=>[s,.45,-.2]
const HFIVE=[318,968] // chỗ tay chạm chân mèo
export function limbs(t,o){
 const dx=o.x-540,rl=[REST[0][0]+dx,1296,170],rr=[REST[1][0]+dx,1296,170];let L,R,La=0,Ra=0,Ll=0,Rl=0,Rg=0,Lp=DOWN(-1),Rp=DOWN(1)
 const p=packAt(t),b=brushAt(t)
 // tay trái màn hình: vẫy, chống cằm nghĩ, xé vỉ, đập tay với mèo, nảy mình, khoe giá
 if(t<2.5)L=K(t,[0,[300,1010,150]],[.22,[262,960,150]],[.42,[312,1000,150]],[.7,rl],[1.45,rl],[1.72,[430,1086,230]],[1.95,[438,1072,230]],[2.2,[430,1088,230]],[2.5,[470,1120,215]]),La=K(t,[0,-.2],[.22,.2],[.42,-.25],[.7,0],[1.5,0],[1.72,.5],[2.5,.4]),Lp=K(t,[0,OUT(-1)],[.6,DOWN(-1)])
 else if(t<5.4){const e=edge(p,-1);L=t<RIP?[0,1,2].map(i=>mix([470,1120,215][i],e[i],step(2.5,2.74,t))):K(t,[RIP,edge(packAt(RIP),-1)],[3.32,[196,1010,130]],[3.6,[214,1040,130]],[4.0,rl],[4.3,rl],[4.5,[206,1050,140]],[4.62,[214,1060,140]],[4.95,rl]);La=K(t,[2.5,.4],[2.76,.45],[RIP,.45],[3.32,-.4],[4,0],[4.3,0],[4.5,-.3],[4.95,0]);Lp=K(t,[RIP,DOWN(-1)],[3.32,OUT(-1)],[4,DOWN(-1)],[4.5,OUT(-1)])}
 else if(t<9.4){L=K(t,[7.5,rl],[7.9,[430,1150,220]],[8.1,[400,1090,210]],[8.35,[440,1150,220]],[8.62,[300,1080,150]],[8.86,[...HFIVE,130]],[8.96,[HFIVE[0]+22,HFIVE[1]-14,130]],[9.2,[310,1010,140]],[9.4,rl]);La=K(t,[7.5,0],[7.9,.7],[8.35,.7],[8.62,-.2],[8.9,-.35],[9.4,0]);Lp=K(t,[8.35,DOWN(-1)],[8.7,OUT(-1)],[9.2,OUT(-1)],[9.4,DOWN(-1)])}
 else if(t<11.2){const e=step(9.5,9.75,t)*step(11.1,10.9,t);L=[rl[0]-70*e,rl[1]-130*e+16*sin(15*(t-BR0))*e,150];La=-.25*e;Lp=[-.9,.6,-.2]}
 else L=K(t,[11.2,rl],[HIT,rl],[HIT+.14,[o.x-300,1040,130]],[HIT+.42,[o.x-280,1080,140]],[12.35,rl],[13.3,rl],[13.56,[o.x-262,1010,150]],[13.8,[o.x-240,1040,150]],[14.1,rl]),La=K(t,[HIT,0],[HIT+.14,-.4],[12.35,0],[13.3,0],[13.56,-.3],[14.1,0]),Lp=K(t,[HIT,DOWN(-1)],[HIT+.14,OUT(-1)],[12.35,DOWN(-1)],[13.3,DOWN(-1)],[13.56,OUT(-1)],[14.1,DOWN(-1)])
 // tay phải màn hình: cầm vỉ, chụp bàn chải, đánh răng, tung lên, mời xem, chỉ giỏ
 const GR=b=>[...transform(b[0],b[1],1,b[2],24,10),140]
 if(t<RIP){R=edge(p,1);Ra=-.42+p[2]*.6;Rp=K(t,[0,OUT(1)],[.6,DOWN(1)])}
 else if(t<CATCH){const c=GR(brushAt(CATCH));R=K(t,[RIP,edge(packAt(RIP),1)],[3.32,[866,1010,130]],[3.55,[880,1070,130]],[CATCH-.02,c]);Ra=K(t,[RIP,-.42],[3.32,.4],[3.7,.2],[CATCH,.1]);Rp=OUT(1);Rl=step(3.6,CATCH,t);Rg=step(3.7,CATCH,t)}
 else if(t<TOSS){R=GR(b);Ra=b[2];Rl=1;Rg=1;Rp=[.95,.55,-.2]}
 else R=K(t,[TOSS,GR(brushAt(TOSS-.001))],[11.42,[o.x+330,850,120]],[11.62,[o.x+300,960,130]],[HIT,[o.x+250,1120,150]],[HIT+.14,[o.x+262,1010,150]],[HIT+.42,[o.x+236,1090,160]],[12.45,rr],[12.62,[o.x+214,1140,210]],[12.95,[o.x+226,1108,210]],[13.3,[o.x+212,1142,210]],[13.56,[o.x+250,1020,160]],[13.85,[o.x+232,1060,160]],[14.25,rr],[END+.1,[o.x+30,1240,240]],[END+.4,[308,1204,250]],[17.4,[308,1204,250]]),Ra=K(t,[TOSS,-.1],[11.5,.1],[HIT,0],[HIT+.14,.4],[12.45,.1],[12.62,.75],[13.3,.75],[13.56,.3],[14.25,0],[END+.1,-1.2],[END+.4,-2.1],[17.4,-2.1]),Rp=K(t,[TOSS,OUT(1)],[12.4,DOWN(1)],[14.3,DOWN(1)],[END+.4,[.9,-.35,.1]])
 if(t>END+.4){const tp=10*Math.max(0,sin((t-END-.4)*7.4));R=[R[0]-tp*.6,R[1]+tp,R[2]]}
 const PL=G(t,[-1,'open'],[.6,'rest',.25],[1.5,'one',.2],[2.45,'soft',.2],[RIP,'open',.1],[3.75,'rest',.3],[STAMP,'open',.1],[4.7,'rest',.2],[7.75,'soft',.2],[8.6,'open',.14],[9.25,'rest',.2],[9.5,'fist',.2],[11.0,'rest',.2],[HIT,'open',.1],[12.15,'rest',.25],[13.4,'open',.12],[13.95,'rest',.2])
 const PR=G(t,[-1,'soft'],[RIP,'open',.1],[CATCH-.1,'grip',.1],[TOSS-.01,'open',.08],[11.6,'relax',.25],[HIT,'open',.1],[12.3,'soft',.2],[12.55,'open',.2],[14.1,'rest',.25],[END+.1,'aim',.22])
 return {left:{x:L[0],y:L[1],z:L[2],pose:PL,angle:La,aim:1,lock:Ll,grip:0,pole:Lp},right:{x:R[0],y:R[1],z:R[2],pose:PR,angle:Ra,aim:1,lock:Rl,grip:Rg,pole:Rp}}
}
// ---------- mèo
function catAt(t){
 const pk=packAt(t),o=pose(t);let x=K(t,[0,120],[.4,168],[2.7,168],[3.15,176],[3.35,120],[4,160],[HIT,160],[HIT+.2,70],[12.4,150],[13.95,160]),y=COUNTER+92,k=.94,sq=.03*sin(t*6),lean=.04*sin(t*2.2)
 const c={joy:step(8.9,9.0,t)*step(9.35,9.25,t),startle:Math.max((t>RIP)*Math.exp(-Math.max(0,t-RIP)*2.2),(t>STAMP)*.6*Math.exp(-Math.max(0,t-STAMP)*5),(t>HIT)*Math.exp(-Math.max(0,t-HIT)*1.7),(t>TAG)*.5*Math.exp(-Math.max(0,t-TAG)*4)),paw:null,paw2:null}
 y-=150*arc(RIP+.02,RIP+.38,t)+260*arc(HIT+.02,HIT+.46,t)+40*arc(8.0,8.2,t)+34*arc(8.32,8.5,t)+30*arc(TAG,TAG+.25,t)
 if(t>13.9){const u=step(13.95,14.42,t);x=mix(160,604,u);y=mix(COUNTER+92,COUNTER+150,u)-190*sin(PI*u);k=mix(.94,.74,u);lean=.35*sin(PI*u);sq=-.12*sin(PI*u)+(t>14.42?.2*Math.exp(-(t-14.42)*8)*cos((t-14.42)*26):0)+.02*sin(t*6)}
 const T=t<RIP?[pk[0],pk[1]-160]:t<4.6?[brushAt(Math.max(RIP,t))[0],600]:t<8.7?[760,1250]:t<9.3?HFIVE:t<11.2?[o.x,900]:t<14?[800,t<13.4?1000:500]:[112,1080]
 c.lx=Math.max(-1,Math.min(1,(T[0]-x)/300));c.ly=Math.max(-1,Math.min(1,(T[1]-(y-250))/300))
 const loc=(X,Y)=>[(X-x)/k,(Y-y)/k]
 const bat=arc(.72,1.02,t)+arc(1.06,1.34,t);if(bat>.05)c.paw2=[mix(60,loc(pk[0]-60,0)[0],bat),mix(-90,loc(0,pk[1]-20)[1],bat)]
 if(t>8.6&&t<9.32){const u=step(8.62,8.86,t)*step(9.32,9.12,t),h=loc(HFIVE[0]-34,HFIVE[1]+40);c.paw2=[mix(44,h[0],u),mix(-60,h[1],u)];lean+=.12*u}
 if(t>9.7&&t<11){lean+=.14*sin(15*(t-BR0));c.ly=-.4}
 if(t>15){const u=arc(15.1,15.5,t)+arc(15.62,16.0,t)+arc(16.5,16.9,t);if(u>.05)c.paw=[mix(-50,-190,u),mix(-70,-210,u)]}
 return {x,y,k,...c,sq,lean}
}
export function camera(t){
 const c=K(t,[0,[70,40,.34]],[.42,[20,10,.10]],[.85,[-110,70,.22]],[1.2,[-90,60,.20]],[1.55,[60,-30,.10]],[2.3,[40,0,.14]],[2.8,[10,70,.24]],[3.15,[0,110,.38]],[3.34,[0,-10,.0]],[3.6,[50,-60,.02]],[3.9,[90,-10,.14]],[4.4,[40,-10,.08]],[4.75,[90,-60,.16]],[7.6,[90,-60,.16]],[8.0,[90,120,.12]],[8.6,[60,90,.13]],[8.9,[-110,40,.24]],[9.25,[-70,40,.18]],[9.7,[20,-40,.34]],[10.4,[40,-60,.46]],[10.95,[30,-50,.42]],[11.3,[60,-40,.06]],[11.7,[90,-50,.0]],[HIT,[90,-40,.0]],[HIT+.13,[120,50,.13]],[12.4,[90,20,.08]],[13.0,[130,-10,.17]],[13.5,[90,-90,.05]],[14.1,[90,-80,.07]],[14.6,[10,30,.05]],[15.6,[0,20,.07]],[16.2,[50,0,.09]],[17.4,[10,20,.04]])
 let cam={x:c[0]+8*sin(t*1.1),y:c[1]+7*sin(t*1.5)+thump(t,HIT,40)+thump(t,RIP,22)+thump(t,STAMP,20)+thump(t,8.05,8)+thump(t,8.34,8)+thump(t,8.6,8)+thump(t,14.42,8),z:Math.exp(c[2]),r:.012*sin(t*1.3)+.03*arc(RIP,RIP+.4,t)-.03*arc(4.7,5.2,t)}
 const g=K(t,[4.72,0],[5.22,1])*(t<6)+K(t,[7.55,1],[7.95,0])*(t>=6);if(g>0){const b=brushAt(Math.min(Math.max(t,CATCH),TOSS-.01));cam=dive(cam,transform(b[0],b[1],b[3],b[2],0,HEAD),g,9)}
 return cam
}
const headOnScreen=t=>{const b=brushAt(t);return project(camera(t),transform(b[0],b[1],b[3],b[2],0,HEAD))}
// ---------- vật rơi, nảy
const hop=(t,a,h=1500)=>{const v=t-a;return v<-.26?null:v<0?-h*(1-((v+.26)/.26)**2):-60*abs(sin(v*13))*Math.exp(-v*6)}
function puff(q,x,y,v,c='#fff8e9',k=1){if(v<0||v>.5)return;q.globalAlpha=1-v/.5;for(let i=0;i<7;i++){const a=-PI*i/6;circle(q,x+cos(a)*(50+260*v)*k,y+sin(a)*(10+120*v)*k,(24-30*v)*k,c)}q.globalAlpha=1}
function toys(q,t){[[700,1.98,-.1],[800,2.14,.12],[905,2.3,-.15],[985,2.44,.1]].forEach(([x,a,r],i)=>{const h=hop(t,a);if(h==null)return;let X=x,Y=COUNTER+60+h+(i%2)*46,A=r*cos((t-a)*14)*Math.exp(-Math.max(0,t-a)*3)+.03*sin(t*7+i)
 const v=t-RIP;if(v>0){X+=(300+260*i)*v*1.6;Y+=-1500*v+2600*v*v;A+=v*(7+i)}if(v<.9)group(q,X,Y,1.12,()=>TOY[i](q),A);puff(q,x,COUNTER+70+(i%2)*46,t-a)})}
function goods(q,t){[[690,8.05,.1],[850,8.34,-.12],[985,8.6,.1]].forEach(([x,a,r],i)=>{const h=hop(t,a);if(h==null||t>12)return;const v=t-HIT;let X=x,Y=COUNTER+96+h+(i%2)*30,A=r*cos((t-a)*13)*Math.exp(-Math.max(0,t-a)*3)+.05*sin(t*8+i)
 if(v>0){X+=(i-1)*900*v;Y+=-1900*v+3000*v*v;A+=v*9}if(v<.9)group(q,X,Y,1.05,()=>MEO[i](q),A);puff(q,x,COUNTER+100+(i%2)*30,t-a,'#ffe0ea')})}
function photo(q,n,x,y,h,a=0,alpha=1){const im=photos[n],w=h*im.width/im.height;q.save();q.globalAlpha=alpha;group(q,x,y,1,()=>{shadow(q,'#0a073077',26,6,14);q.drawImage(im,-w/2,-h/2,w,h)},a);q.restore()}
function petals(q,t,a,b,x,y,n=26){if(t<a||t>b)return;const k=step(a,a+.25,t)*step(b,b-.4,t);for(let i=0;i<n;i++){const r=rng(i*19+3),s=.6+r(),u=((t-a)*s*.55+r())%1,A=i*2.4+t*1.5*s,R=(120+330*u)*(1+.2*sin(t+i));q.globalAlpha=k*sin(PI*u);group(q,x+cos(A)*R,y+260-620*u+sin(A)*70,(.6+r()*.7),()=>path(q,'M0 -22C18 -18 22 6 0 24C-22 6 -18 -18 0 -22Z',i%2?'#ff9dbd':'#ffd0de'),A*1.7);q.globalAlpha=1}}
// ---------- xé vỉ
function rip(q,t){
 const v=t-RIP;if(v<0||v>.9)return;const p=packAt(RIP),im=photos.hong,h=p[3],w=h*RATIO
 for(const s of [-1,1])group(q,p[0]+s*(80+900*v),p[1]-900*v+2500*v*v,1,()=>{q.beginPath();q.moveTo(0,-h/2);for(let i=0;i<=10;i++)q.lineTo((i%2?16:-16),-h/2+h*i/10);q.lineTo(s*w,h/2);q.lineTo(s*w,-h/2);q.closePath();q.clip();q.drawImage(im,-w/2,-h/2,w,h)},s*v*5)
 const u=sat(v/.5);q.save();q.globalCompositeOperation='screen';q.globalAlpha=(1-u);glow(q,p[0],p[1]-60,900,'#fff3c0');q.restore();q.globalAlpha=1-u;circle(q,p[0],p[1]-60,80+760*(1-(1-u)**2.4),null,'#ffffff',30*(1-u)+3);q.globalAlpha=1
 const r=rng(4);for(let i=0;i<30;i++){const a=i*2.4,S=500+900*r();group(q,p[0]+cos(a)*S*v,p[1]-120+sin(a)*S*v+900*v*v,.7+.8*r(),()=>i%3?path(q,'M0 -22C18 -18 22 6 0 24C-22 6 -18 -18 0 -22Z',i%2?'#ff7fab':'#ffd0de'):spark(q,0,0,30,'#fff6c8'),v*8+i)}
}
// ---------- bọt đánh răng
function foam(q,t){
 const m=headPt(pose(t),10,122),on=step(BR0+.05,BR0+.9,t)*step(11.12,11.0,t);if(on>.02){const B=[[0,0,38],[-46,-6,30],[44,-10,32],[-20,24,30],[26,26,28],[-74,4,20],[74,-2,20],[4,44,22]];for(const [d,c] of [[7,'#7fb4d6'],[0,'#ffffff']])B.forEach(([x,y,r],i)=>circle(q,m[0]+x*(.6+.5*on)+4*sin(t*19+i),m[1]+y+4*cos(t*17+i*2),r*on+d*on,c));B.forEach(([x,y,r],i)=>oval(q,m[0]+x*(.6+.5*on)-r*.3+4*sin(t*19+i),m[1]+y-r*.35,r*.24*on,r*.14*on,'#dff4ff'))}
 for(let i=0;i<26;i++){const a=BR0+.15+i*.052,v=t-a;if(v<0||v>1.5)continue;const r=rng(i*7+1),sd=i%2?1:-1,x=m[0]+sd*(70+50*r())+sd*(190+150*r())*v,y=m[1]-10-(200+260*r())*v,R=(14+26*r())*pop(v,.2);q.globalAlpha=step(1.5,1.2,v);circle(q,x,y,R,'#d8f8ff44','#ffffffcc',4);oval(q,x-R*.35,y-R*.4,R*.25,R*.13,white,null,0,-.7);q.globalAlpha=1}
 const v=t-11.08;if(v>0&&v<.6)spark(q,m[0]+40,m[1]-20,46*sin(PI*sat(v/.5)),white,v*3)
}
// ---------- cú nhấn: vỉ hồng thật rơi xuống
const HX=804,HH=700
function heroBack(q,t){
 const dim=step(11.36,11.66,t)*step(12.7,12.3,t),v=t-HIT;q.globalAlpha=.5*dim;box(q,-900,-900,2900,3400,0,'#0d1140');q.globalAlpha=1
 q.save();q.globalCompositeOperation='screen';const beam=step(11.4,11.68,t)*step(12.3,11.95,t);if(beam>0){q.globalAlpha=beam*.85;path(q,'M700 -500H910L'+(HX+230)+' '+(COUNTER+20)+'H'+(HX-230)+'Z',grad(q,0,-300,0,COUNTER,'#4a2440','#a85a80','#ffd0de'))}
 if(v>0){const k=step(0,.12,v)*step(14.3,13.7,t);q.globalAlpha=k*.8;q.translate(HX,960);q.rotate(t*.6);for(let i=0;i<14;i++){q.rotate(tau/14);const R=mix(300,1350,step(0,.3,v)),g=q.createRadialGradient(0,0,80,0,0,R);g.addColorStop(0,i%2?'#ffb0c8':'#ffe08a');g.addColorStop(1,'#000000');q.fillStyle=g;q.beginPath();q.moveTo(0,0);q.lineTo(R,-R*.09);q.lineTo(R,R*.09);q.fill()}}
 q.restore();for(const d of [0,.08]){const u=sat((v-d)/.55);if(u>0&&u<1){q.globalAlpha=(1-u)**1.4;circle(q,HX,1000,150+900*(1-(1-u)**2.4),null,d?'#ff9dbd':white,28*(1-u)+3);q.globalAlpha=1}}
}
function hero(q,t){
 const v=t-HIT;if(v<-.3)return;const y=COUNTER+40-fall(t,HIT),s=squash(t,HIT),far=K(t,[12.02,0],[12.22,205],[12.5,196],[12.74,1000]),fan=pop(t-15.72,.36)*step(16.75,16.55,t),bump=.12*arc(12.45,12.85,t)+.05*arc(15.72,16,t)+.04*arc(TAG,TAG+.3,t)
 if(v>-.1)oval(q,HX,COUNTER+46,190*sat(1+v*6),20,'#3a103a66');speed(q,HX,y,v);landing(q,HX,COUNTER+46,v)
 if(t>12&&t<12.8)for(const [n,d] of [['vang',-1],['xanh',1]])photo(q,n,HX+d*(t>12.5&&d<0?K(t,[12.5,196],[12.72,0]):far),COUNTER+34-HH*.43-70*arc(12.02,12.24,t)-160*arc(12.5,12.72,t),HH*.86,d*.10)
 if(fan>0)for(const [n,d] of [['vang',-1],['xanh',1]])photo(q,n,HX+d*150*fan,COUNTER+34-HH*.45+30*(1-fan)-10*sin(t*6+d),HH*.88,d*.24*fan)
 q.save();q.translate(HX,y-120*arc(12.42,12.72,t));q.scale((1+s)*(1+bump),(1-s)*(1+bump));photo(q,'hong',0,-HH/2,HH,.03*sin(t*2.6)*step(.5,1,v)+.09*sin((t-TAG)*20)*Math.exp(-Math.max(0,t-TAG)*5)*(t>TAG));q.restore()
 if(v>0&&v<.75){const r=rng(31),e=1-(1-sat(v/.6))**3;for(let i=0;i<17;i++){const a=-PI*(.02+.96*i/16),R=220+300*r();q.globalAlpha=step(.72,.4,v);spark(q,HX+cos(a)*R*e*1.2,COUNTER+30+sin(a)*R*e*1.5,38,['#fff8e9','#ffd54f','#ff9dbd'][i%3],v*5+i);q.globalAlpha=1}}
 if(v>.5)for(let i=0;i<7;i++){const u=(t*.7+i*.31)%1,a=i*2.4;spark(q,HX+cos(a)*(170+70*u),950+sin(a)*(330+60*u),32*sin(PI*u),i%2?'#ffe9a0':white,t)}
}
function tag(q,t){ // thẻ giá đu dây xuống rồi đung đưa
 if(t<TAG-.25||t>14.62)return;const v=t-TAG,y=v<0?mix(-500,0,((v+.25)/.25)**2):-46*abs(sin(v*12))*Math.exp(-v*6)-1500*step(14.3,14.6,t)**2,a=v>0?.24*sin(v*9)*Math.exp(-v*1.7):.1
 group(q,760,-80+y,1,()=>{stroke(q,[[0,-900],[0,470]],'#7a2450',12);stroke(q,[[0,-900],[0,470]],'#ffd0de',6);group(q,0,560,1,()=>{q.save();shadow(q,'#0008',26,0,12);path(q,'M-220 -60L-170 -108H200Q226 -108 226 -82V82Q226 108 200 108H-170L-220 60Z','#fff06a','#7a2450',10);q.restore();circle(q,-178,0,15,'#7a2450');txt(q,'~77.000đ',22,-20,88,'#c2245c',370,'Display');txt(q,'giá lúc mình xem',22,58,38,'#5a1a45',360)},0)},a)
}
const SX=440,SY=1205
function stamp(q,t){const v=t-STAMP+.14;if(v<0||t>5.1)return;const k=v<.14?mix(3.4,1,(v/.14)**2):1+.1*Math.exp(-(v-.14)*14)*cos((v-.14)*40);q.globalAlpha=sat(v/.08);group(q,SX,SY,k,()=>{box(q,-226,-92,452,184,26,'#fff8e9ee','#e0245c',14);box(q,-206,-72,412,144,18,null,'#e0245c',5);txt(q,'NGƯỜI LỚN',0,6,86,'#e0245c',392,'Display')},-.13);q.globalAlpha=1;const u=sat((v-.14)/.35);if(u>0&&u<1){q.globalAlpha=1-u;for(let i=0;i<12;i++){const a=i*tau/12;stroke(q,[[SX+cos(a)*(250+90*u),SY+sin(a)*(130+90*u)],[SX+cos(a)*(290+200*u),SY+sin(a)*(170+190*u)]],'#fff06a',12*(1-u)+2)}q.globalAlpha=1}}
function hall(q,t){
 const cam=camera(t),o=pose(t),l=limbs(t,o),b=brushAt(t),p=packAt(t),c=catAt(t)
 look(q,cam,.35,()=>wall(q,t));look(q,cam,.6,()=>mirror(q,t));if(t>11.3&&t<14.4)look(q,cam,1,()=>heroBack(q,t))
 look(q,cam,1,()=>{
  petals(q,t,12.35,14.5,HX,960)
  const m=actor(q,t,{...o,...l});counter(q,t);const kitty=()=>cat(q,c.x,c.y,c.k,t,c)
  toys(q,t);goods(q,t)
  if(t<RIP){const two=t>2.6;m.R.fore();m.R.hand('back');m.L.fore();if(two)m.L.hand('back');photo(q,'hong',p[0],p[1],p[3],p[2]);m.R.hand('thumb');m.L.hand(two?'thumb':'all');kitty()
   const u=sat((t-.42)/.4);if(u>0&&u<1)group(q,p[0],p[1],1,()=>{q.beginPath();q.rect(-p[3]*.19,-p[3]*.5,p[3]*.38,p[3]);q.clip();path(q,'M'+mix(-300,300,u)+' -500h70l-160 1000h-70Z','#ffffff77')},p[2])
   for(const a of [.87,1.2])if(t>a&&t<a+.3)for(let i=0;i<8;i++){const w=(t-a)/.3,A=i*tau/8;stroke(q,[[p[0]-60+cos(A)*(40+70*w),p[1]-20+sin(A)*(40+70*w)],[p[0]-60+cos(A)*(60+130*w),p[1]-20+sin(A)*(60+130*w)]],'#fff06a',11*(1-w)+1)}
   if(t>1.5&&t<2.6){const k=pop(t-1.52,.25)*step(2.58,2.42,t);group(q,o.x-255,560,k*(1+.05*sin(t*9)),()=>{q.lineJoin='round';q.font='190px Display';q.textAlign='center';q.textBaseline='middle';q.lineWidth=30;q.strokeStyle='#1b0f4d';q.strokeText('?',0,0);txt(q,'?',0,0,190,'#fff06a',300,'Display')},.2*sin(t*6))}}
  else{
   m.L.fore();m.L.hand('all')
   if(b&&t>=CATCH-.06&&t<TOSS){if(b[4]){m.R.fore();m.R.hand('palm');brush(q,...b);foam(q,t);m.R.hand('fingers')}else{m.R.fore();m.R.hand('palm');brush(q,...b);m.R.hand('fingers');foam(q,t)}}
   else{if(t>END-.1)hero(q,t);m.R.fore();m.R.hand('all');if(b)brush(q,...b);foam(q,t)}
   if(t<13.9)kitty();rip(q,t);if(t>CATCH&&t<CATCH+.4)for(let i=0;i<8;i++){const w=(t-CATCH)/.4,A=i*tau/8;spark(q,b[0]+cos(A)*(70+190*w),b[1]+sin(A)*(70+190*w),40*(1-w),i%2?white:'#ffe08a',w*3)}
   if(t<=END-.1)hero(q,t)
   if(t>8.86&&t<9.4){const v=t-8.86;for(let i=0;i<9;i++){const a=i*tau/9,R=60+300*(1-Math.exp(-v*6));if(i%3)spark(q,HFIVE[0]+cos(a)*R,HFIVE[1]+sin(a)*R,46*(1-v/.54),'#ffe08a',v*4);else group(q,HFIVE[0]+cos(a)*R,HFIVE[1]-120*v+sin(a)*R,1.2*(1-v/.6),()=>path(q,'M0 34C-60 -8 -34 -46 0 -18C34 -46 60 -8 0 34Z','#ff5f94',null))}}
   tag(q,t);if(t>=13.9)kitty();puff(q,604,COUNTER+150,t-14.42)}
  stamp(q,t)
 })
 look(q,cam,1.35,()=>front(q,t))
}
// ---------- chữ
function signs(q,t){
 head(q,'BÀN CHẢI TRẺ CON?',250,100,'#fff06a',t,-.3,2.72)
 head(q,'MẪU DENCARE',250,124,white,t,3.92,4.85)
 head(q,'DẤU CHÂN NHỎ',250,124,'#fff06a',t,5.72,7.6);drawn(q,t,5.3,7.6,'Minh họa',350)
 head(q,'HỘI MÊ MÈO',250,136,'#fff06a',t,7.98,9.3)
 head(q,'ĐÚNG DÒNG NGƯỜI LỚN',250,86,white,t,9.95,11.3)
 head(q,'BẢN HỒNG ĐÀO',250,124,'#fff06a',t,12.12,13.3)
 head(q,'BẤM GIỎ HÀNG',250,116,'#fff06a',t,14.62,99);tagline(q,t<16.3?'Xem đúng màu':'Xem đúng số cây',360,50,'#ffd36a',ink,t,15.68,99)
 cart(q,t,END+.35)
}
export const letters=(q,t)=>{signs(q,t);captions(q,t,CAP)}
export function draw(q,t,clean=false){
 t=Math.max(0,Math.min(D-.001,t));q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round'
 if(t<IN)hall(q,t)
 else if(t<5.36){hall(q,Math.min(t,5.3));hole(q,headOnScreen(Math.min(t,5.3)),1350*step(IN,5.36,t)**1.5,()=>macro(q,t),'#ff9dbd')}
 else if(t<OUTM-.1)macro(q,t)
 else if(t<7.95){hall(q,t);hole(q,headOnScreen(t),1350*step(7.95,OUTM-.1,t)**1.5,()=>macro(q,t),'#ff9dbd')}
 else hall(q,t)
 if(!clean)letters(q,t)
}
export const expose=exposer(draw,letters,[[0,17.4]],[[0,.4],[RIP-.02,CATCH+.05],[STAMP-.14,STAMP+.1],[4.85,5.3],[7.6,7.95],[BR0,BR1],[TOSS,HIT+.35],[12.02,12.25],[13.25,13.7],[13.95,14.5]])
export const COVER=12.95
