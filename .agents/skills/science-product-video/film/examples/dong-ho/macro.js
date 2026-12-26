// Full-frame close-ups. Every function is a pure picture of film time.
import {ink,white,mint,orange,hot,cyan,sin,cos,PI,tau,abs,sat,mix,step,arc,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,glow,spark,drop,txt,capsule,fill} from './lab.js'
import {watch,stone,link,bezel,lugs,crown,shield,DIAL} from './watch.js'
import {drawHand} from './arm.js'
import {boxBack,boxFront,tag} from './props.js'
const spring=(a,f=17,d=6)=>a<0?0:1-Math.exp(-d*a)*cos(f*a)
function studio(q,t,c){box(q,0,0,1080,1920,0,grad(q,0,0,300,1920,...c));for(let i=0;i<9;i++){const x=(i*157+60*sin(t*.3+i))%1200-60,y=(i*263)%1900;circle(q,x,y,60+i%4*46,['#ffffff0a','#ffd98a0d','#64f1d30c'][i%3])}}
export function rays(q,x,y,R,a,c,n=14){q.save();q.globalCompositeOperation='screen';q.translate(x,y);q.rotate(a);for(let i=0;i<n;i++){q.rotate(tau/n);const g=q.createRadialGradient(0,0,40,0,0,R);g.addColorStop(0,c);g.addColorStop(1,'#000000');q.fillStyle=g;q.beginPath();q.moveTo(0,0);q.lineTo(R*cos(-.07),R*sin(-.07));q.lineTo(R*cos(.07),R*sin(.07));q.fill()}q.restore()}
// ---------- the cheap one: plastic glass bends, stress colours show, the plating peels, the pin lets go
export function cheap(q,t){
 studio(q,t,['#3a2f6b','#6b3f86','#c9606a'])
 const flip=K1(t,12.78,13.08),x=540,y=880,poke=arc(13.98,14.4,t)+.8*arc(14.42,14.72,t),fall=t-14.62,shake=(t>14.42&&t<15.3?7*sin(t*95)*Math.exp(-(t-14.42)*3):0)
 oval(q,x,1560,340,34,'#1a0d4544')
 group(q,x+shake,y+10*sin(t*3),3.05*pop(t-12.78+.2,.4),()=>{q.scale(Math.max(.03,abs(cos((1-flip)*PI*1.5))),1)
  if(flip<.34){watchGold(q);return}
  const strap=s=>{path(q,'M-42 0H42L36 172H-36Z','#23242f');path(q,'M-38 0H38L32 168H-32Z',grad(q,-38,0,38,0,'#4b4e60','#7b8096','#4b4e60'));for(let i=0;i<5;i++)box(q,-9,40+i*24,18,8,4,'#23242f')}
  group(q,0,-76,1,()=>{q.scale(1,-1);strap()})
  if(fall<0)group(q,0,76,1,()=>strap(),.05*sin(t*60)*(t>14.45));else group(q,-36+20*fall,76+fall*30+620*fall*fall,1,()=>{q.translate(36,0);strap()},fall*3.2)
  circle(q,0,0,101,'#2b2d3a');circle(q,0,0,97,grad(q,-80,-80,80,80,'#e7eaf2','#9ba2b5','#d5d9e4','#7f8699'));
  // plating flakes off and shows grey plastic underneath
  const peel=step(14.86,15.3,t);for(let i=0;i<7;i++){const a=.5+i*.88,r=88,s=(10+i%3*7)*peel;if(s<1)continue;group(q,r*cos(a),r*sin(a),1,()=>{path(q,'M'+-s+' 0L'+-s*.3+' '+-s*.8+'L'+s*.9+' '+-s*.5+'L'+s*.7+' '+s*.6+'L'+-s*.4+' '+s*.8+'Z','#4a4d58','#2b2d3a',1.6)},a);const u=sat((t-14.9-i*.03)/.7);if(u<1)group(q,r*cos(a)*(1+u*.7),r*sin(a)*(1+u*.5)+170*u*u,1,()=>path(q,'M'+-s+' 0L'+-s*.3+' '+-s*.8+'L'+s*.9+' '+-s*.5+'L'+s*.2+' '+s*.8+'Z','#f4f6fb','#8a90a3',1.4),a+u*6)}
  circle(q,0,0,79,'#2b2d3a');circle(q,0,0,76,'#e6e2d6');for(let i=0;i<12;i++){const a=i*PI/6;txt(q,i?i:12,60*sin(a),-60*cos(a)+1,15,'#40424f',40,'Viet')}
  const loose=t>14.62;group(q,0,0,1,()=>stroke(q,[[0,8],[0,-36]],'#40424f',7),-1);group(q,0,0,1,()=>stroke(q,[[0,10],[0,-54]],'#40424f',5),loose?1.1+1.9*spring(t-14.62,14,4):1.1)
  circle(q,0,0,5,'#40424f')
  // clear plastic cover: photo-elastic fringes round the finger
  q.save();q.beginPath();q.arc(0,0,76,0,tau);q.clip()
  const px=26,py=30;if(poke>0){q.save();q.globalAlpha=.75*sat(poke);const f=['#ff4a6a','#ffb03d','#fff06a','#5fe08a','#46cce9','#8a6bff'];for(let i=11;i>=0;i--){oval(q,px,py,(9+i*8.5)*(.6+.5*poke),(7+i*6.6)*(.6+.5*poke),null,f[(i+Math.floor(t*9))%6],6)}q.restore();oval(q,px,py,24*poke,18*poke,'#2b2d3a55')}
  const sc=step(14.2,14.5,t);if(sc>0)for(const [a,b,c,d] of [[-50,-30,10,-12],[-30,-46,24,22],[4,44,52,20],[-58,20,-14,38]]){stroke(q,[[a,b],[mix(a,c,sc),mix(b,d,sc)]],'#ffffffdd',2.2);stroke(q,[[a+2,b+2.5],[mix(a,c,sc)+2,mix(b,d,sc)+2.5]],'#5b5e6d88',1.4)}
  path(q,'M-80 50L30 -80H56L-48 74Z','#ffffff3c');q.restore()
  if(fall>0){group(q,-40,82,1,()=>box(q,-3,-9,6,18,3,'#ffd36a'));const u=fall;group(q,60+150*u,70-240*u+640*u*u,1,()=>box(q,-4,-14,8,28,4,'#ffd36a'),u*14)}
 },.03*sin(t*2)+(t>14.42?.05*sin(t*70)*Math.exp(-(t-14.42)*3):0))
 // a cheap little price tag drops in, and is gone when the finger arrives
 if(t>13.08&&t<14.1){const v=t-13.26,u=step(13.78,14.06,t);tag(q,800+520*u,(v<0?mix(-160,560,(1+v/.18)**2):560-24*abs(sin(v*15))*Math.exp(-v*7))-260*u,1.02,.12+.3*sin(v*11)*Math.exp(-Math.max(0,v)*2.6)+u*1.4,'RẺ QUÁ')}
 // the finger that finds out
 const f=K1(t,13.6,13.98)*(1-K1(t,14.78,15.05)),push=26*poke;if(f>0){const X=mix(1240,790,f)-push*.9,Y=mix(1780,1240,f)-push;q.save();group(q,X,Y,1,()=>{path(q,'M-40 90L330 760L560 640L90 -30Z','#8d86bd');path(q,'M30 230L330 760L560 640L190 130Z','#f3f1fb');path(q,'M20 214L196 112L226 166L50 270Z','#ffffff','#a59fca',5)});drawHand(q,X,Y,2.5,-1,-.52,['aim','aim',1]);q.restore()}
 if(poke>.3)for(let i=0;i<7;i++){const a=-2.6+i*.42,r=130+60*(1-poke);stroke(q,[[620+cos(a)*r,975+sin(a)*r],[620+cos(a)*(r+46),975+sin(a)*(r+46)]],'#fff6d0',9)}
 const M=K1(t,14.98,15.2);if(M>0){const X=mix(-300,366,M),Y=690,R=182;group(q,X,Y,1,()=>{stroke(q,[[-120,130],[-250,300]],'#1a0d45',58);stroke(q,[[-120,130],[-250,300]],'#ff9a3c',40);circle(q,0,0,R+18,'#1a0d45');circle(q,0,0,R+8,'#ffd36a');circle(q,0,0,R-8,'#cfd4e2');q.save();q.beginPath();q.arc(0,0,R-8,0,tau);q.clip();box(q,-220,-220,440,440,0,'#5a5d69');for(let i=0;i<70;i++)circle(q,-200+(i*67%400),-200+(i*113%400),5+i%5*3,i%2?'#6d707d':'#4a4d58');path(q,'M-220 -220H220V-60L120 -84L60 -30L-10 -70L-70 10L-140 -20L-220 40Z',grad(q,0,-200,0,0,'#ffffff','#b9c0d0','#eef1f7'));path(q,'M220 -60L120 -84L60 -30L-10 -70L-70 10L-140 -20L-220 40',null,'#2b2d3a',7);path(q,'M-70 10Q-30 60 30 40L-10 -70Z','#dfe3ec','#2b2d3a',5);q.restore();q.beginPath();q.arc(0,0,R-26,3.5,4.4);fill(q,null,'#ffffffcc',12)})}
}
const K1=(t,a,b)=>step(a,b,t)
export function watchGold(q){for(const s of [-1,1])path(q,'M-46 '+s*70+'H46L38 '+s*240+'H-38Z',grad(q,-40,0,40,0,'#9a6514','#ffe28a','#b97c1c'));circle(q,0,0,100,'#7a4d0f');circle(q,0,0,95,grad(q,-60,-60,60,60,'#fff2b8','#d9a22c','#fff0b0','#a8701a'));circle(q,0,0,73,'#141a3a');for(let i=0;i<12;i++)circle(q,60*sin(i*PI/6),-60*cos(i*PI/6),5,'#ffe28a');stroke(q,[[0,0],[-26,-31]],'#ffe28a',9);stroke(q,[[0,0],[39,-23]],'#ffe28a',6);circle(q,0,0,8,'#ffe28a')}
// ---------- steel: iron and chromium under a skin of chromium oxide
export function steel(q,t){
 const S=x=>1010+6*sin(x*.012+t),v=t-21.45
 box(q,-200,-200,1480,2320,0,grad(q,0,0,0,1000,'#170f4a','#35308c','#4a7fc0'));glow(q,820,300,700,'#8ad8ff55')
 for(let i=0;i<18;i++){const h=abs(sin(i*12.9898)*43758.5)%1,g=abs(sin(i*78.233)*12543.1)%1,x=(h*1240+t*40)%1240-80,y=80+g*760+16*sin(t*2+i);circle(q,x-15,y,18,'#ff6a6a');circle(q,x+15,y+6,18,'#ff6a6a');circle(q,x-20,y-6,6,'#ffd0c8');if(i%3===0)circle(q,x,y,54,'#ff8a8a14')}
 // lattice
 box(q,-200,1000,1480,1200,0,grad(q,0,1000,0,1920,'#5c6a8c','#2f3a63','#191b45'))
 for(let r=0;r<9;r++)for(let i=-2;i<13;i++){const x=i*104+(r%2)*52+2*sin(t*13+i*3+r),y=1066+r*92+2*sin(t*11+i+r*2),cr=abs(sin(i*37.7+r*91.3)*4375.8)%1<.24,R=cr?47:43;circle(q,x,y+5,R+4,'#171a40');circle(q,x,y,R,cr?grad(q,x-40,y-40,x+40,y+40,'#c9fff2','#2fd0b4','#0f7f86'):grad(q,x-40,y-40,x+40,y+40,'#f0f4ff','#9aa7c8','#55608a'));oval(q,x-14,y-16,11,8,'#ffffffcc');if(cr)txt(q,'Cr',x,y+3,34,'#06323a',80,'Viet');else if((i+r*2)%4===0)txt(q,'Fe',x,y+3,30,'#2b3358',80,'Viet')}
 // the film closes from left to right
 const e=mix(-250,1350,step(21.55,22.15,t)),top=[],bot=[];for(let x=-220;x<=Math.min(1300,e);x+=22){const h=62*step(e,e-140,x);top.push([x,S(x)-h]);bot.push([x,S(x)+20])}
 if(top.length>2){path(q,'M'+top.map(p=>p.join(' ')).join('L')+'L'+bot.reverse().map(p=>p.join(' ')).join('L')+'Z',grad(q,0,940,0,1030,'#e6fffaee','#6af0dccc','#1fa9c0cc'));stroke(q,top,'#f4ffff',9);for(let i=0;i<14;i++){const x=i*88-40;if(x<e-90){circle(q,x,S(x)-22,13,'#2fd0b4','#06323a',3);circle(q,x+30,S(x)-30,10,'#ff7a7a','#5e0d1c',3)}}}
 const sweep=mix(-300,1500,step(22.2,22.8,t));if(t>22.15)path(q,'M'+sweep+' 940h110l-40 90h-110Z','#ffffffb0')
 // water and sweat land, bead up and roll away
 for(const [x,a,R,d] of [[330,21.85,74,1],[720,22.1,92,1],[520,22.42,58,-1]]){const u=t-a+.28;if(u<0)continue;const f=sat(u/.28),yy=S(x)-62-R*.8;if(f<1)drop(q,x,mix(-120,yy,f*f),R*.8,'#46c4f0');else{const s=u-.28,sq=1+.35*Math.exp(-s*7)*cos(s*28),X=x+d*260*s*s*1.8;oval(q,X,S(X)-60,R*1.1*sq,10,'#0b3a6a55');oval(q,X,S(X)-62-R*.72/sq,R*sq,R*.78/sq,grad(q,X-R,0,X+R,0,'#d8fbff','#46c4f0','#1787d9'),'#e9ffff',4);oval(q,X-R*.36,S(X)-62-R*1.05/sq,R*.26,R*.15,white,null,0,-.5);if(s<.35)for(let i=0;i<8;i++){const an=-PI*(.08+.84*i/7);circle(q,X+cos(an)*(R+360*s),S(X)-70+sin(an)*(R*.6+260*s)+700*s*s,9*(1-s/.35)+2,'#9fe9ff')}}}
}
// ---------- the dial: callipers, then one stone with light inside it
export const D0=[540,900],DR=330
export function dialScene(q,t){
 studio(q,t,['#13103f','#3a1450','#8f1f3f'])
 const z=Math.exp(mix(0,Math.log(11),step(23.98,24.36,t)*step(25.2,24.98,t))),f=[540,900-.6*DR]
 rays(q,540,900,1300,t*.12,'#5a2430',12)
 q.save();const m=step(1,11,z);q.translate(mix(540,540,m),mix(f[1],930,m));q.scale(z,z);q.translate(-f[0],-f[1])
 watch(q,...D0,DR,0,{t,detail:true,glint:z<2})
 // callipers bite on the case
 const c=step(23.0,23.42,t),gone=step(23.9,24.05,t);if(c>0&&gone<1){const g=mix(260,0,c)+(t>23.42?6*Math.exp(-(t-23.42)*12)*sin((t-23.42)*60):0),L=540-DR-g,R=540+DR+g;q.globalAlpha=1-gone
  box(q,60,392,960,74,10,'#3f4761');box(q,60,392,960,62,10,grad(q,0,392,0,454,'#ffffff','#c2c9d8','#8d95a8'));for(let i=0;i<61;i++)stroke(q,[[80+i*15.6,454],[80+i*15.6,454-(i%5?14:i%10?22:32)]],'#2b3358',3)
  for(const [x,s] of [[L,-1],[R,1]]){path(q,'M'+x+' 900V466H'+(x+s*92)+'V640L'+(x+s*14)+' 960Z','#3f4761');path(q,'M'+(x+s*5)+' 890V460H'+(x+s*84)+'V630L'+(x+s*14)+' 936Z',grad(q,x,0,x+s*90,0,'#ffffff','#b5bdcd'))}
  if(t>23.4)for(const s of [-1,1])for(let i=0;i<4;i++){const v=t-23.42,a=(i-1.5)*.4;if(v<.25)stroke(q,[[540+s*(DR+20+300*v),900+a*(80+300*v)],[540+s*(DR+80+340*v),900+a*(140+340*v)]],'#ffd36a',8*(1-v/.25)+1)}
  q.globalAlpha=1}
 q.restore()
 if(z>5){const k=step(5,10,z),cx=540,cy=930,s=DR/100*z*.68;q.save();q.globalAlpha=k // light: in from the left, bounced twice, out as colours
  const u=step(24.3,24.52,t),w=step(24.5,24.8,t),P0=[-80,cy-520],A=[cx-s*4.2,cy-s*4.6],B=[cx-s*1.2,cy+s*8],C=[cx+s*4.6,cy+s*2.2],E=[cx+s*4.4,cy-s*5.2];const seg=(p,r,a)=>[p,[mix(p[0],r[0],a),mix(p[1],r[1],a)]]
  q.globalCompositeOperation='screen';for(const [l,c] of [[46,'#665522'],[20,'#ffe9a0'],[8,'#ffffff']]){stroke(q,seg(P0,A,sat(u*2.4)),c,l);if(u>.42)stroke(q,seg(A,B,sat((u-.42)*5)),c,l);if(u>.6)stroke(q,seg(B,C,sat((u-.6)*5)),c,l*.8);if(u>.8)stroke(q,seg(C,E,sat((u-.8)*5)),c,l*.7)}
  if(w>0)for(let i=0;i<7;i++){const a=-1.25+i*.17,R=1300*w;path(q,'M'+E+'L'+(E[0]+cos(a)*R)+' '+(E[1]+sin(a)*R)+'L'+(E[0]+cos(a+.17)*R)+' '+(E[1]+sin(a+.17)*R)+'Z',['#a01835','#a85a10','#9a8a10','#1a8a4a','#1080a0','#2a40b0','#6a2090'][i])}
  q.restore();for(let i=0;i<6;i++)spark(q,cx+[0,-150,190,-60,240,-230][i],cy+[-40,-190,-80,190,150,40][i],(i?46:120)*w*abs(sin(t*6+i*1.3)),white,t)}
}
// ---------- colourways, straps, engraving, box: one watch stays in the middle and everything happens to it
const KIND=['red','green','white','black'],SW=[29.36,29.56,29.74,29.94,30.14]
export const kindAt=t=>{const i=SW.filter(a=>t>=a).length;return KIND[i%4]}
export function options(q,t,bare=false){
 const a=t-28.35;studio(q,t,['#120e3f','#1b2f6f','#0f6a5c'])
 rays(q,540,860,1500,-t*.15,'#143a44',16)
 const flip=step(31.86,32.2,t),b=step(33.42,33.6,t),zs=step(30.36,30.72,t)*step(31.95,31.72,t)
 // ring upon ring of others, further back
 const out=step(30.62,30.32,t);if(t>28.7&&out>0)for(let r=1;r>=0;r--)for(let i=0;i<(r?12:8);i++){const n=r?12:8,a0=28.74+r*.16+i*.03,p=pop(t-a0,.3),lit=step(0,.12,t-29.36-r*.36-i*.05);if(t<=a0)continue;const bump=1+.25*Math.exp(-Math.max(0,t-29.4-r*.36-i*.05)*9)*(lit>.5);const an=i*tau/n+(r?-1:1)*(t-29)*.22,X=540+cos(an)*(r?640:425),Y=880+sin(an)*(r?830:590);q.globalAlpha=out*mix(.16,1,lit);watch(q,X,Y,(r?82:94)*p*bump,.12*sin(t*2+i),{kind:KIND[(i+r*2)%4],strap:(i+r)%3===1?'leather':'steel',t:t+i*.3,glint:i%3===0});q.globalAlpha=1}
 const R=mix(mix(262,250,sat(a)),470,zs),X=540,Y=mix(880,470,zs)+10*sin(t*1.7),bump=SW.reduce((s,c)=>s+(t>=c?.12*Math.exp(-(t-c)*13):0),0)
 const lastPhase=t>30.3,kind=lastPhase?'green':kindAt(t),u=step(31.0,31.5,t)
 if(flip<1&&!bare){const s=cos(flip*PI);if(s>0)group(q,X,Y,1,()=>{q.scale(Math.max(.02,s),1)
   if(!lastPhase)watch(q,0,0,R*(1+bump),.07*sin((t-28.62)*4.2)*step(28.62,28.9,t)*step(30.3,30,t),{kind,t,detail:true});else{watch(q,0,0,R,0,{kind,t,strap:'none',detail:true});group(q,0,0,R/100,()=>{for(let i=0;i<9;i++){const y=106+i*28,w=97-i*2,c=step(31.0+i*.055,31.14+i*.055,t);for(const m of [1,-1]){q.save();q.scale(1,m);const sq=abs(cos(PI*c));q.translate(0,y+14);q.scale(1,Math.max(.05,sq));q.translate(0,-y-14);link(q,y,28,w,1,c<.5?0:1);q.restore()}}})}
  })}
 if(flip>0&&t<33.44){const s=-cos(flip*PI)*cos(PI/2*step(33.32,33.44,t));if(s>0)group(q,X,mix(880,880,flip),1-.0*b,()=>{q.scale(s,1);caseback(q,t)})}
 if(b>0)gift(q,t,b)
}
function caseback(q,t){const R=372,g=t-32.5
 group(q,0,0,R/100,()=>{for(const m of [1,-1])for(let i=0;i<4;i++){q.save();q.scale(1,m);link(q,106+i*28,28,97-i*2,1,1);q.restore()}lugs(q,-1);lugs(q,1)})
 circle(q,0,0,R,'#3b404c');circle(q,0,0,R-7,grad(q,-300,-300,300,300,'#ffffff','#aab2c2','#eef1f6','#7f879a'))
 for(let i=0;i<12;i++)group(q,0,0,1,()=>box(q,-24,-R+18,48,26,8,'#4a5063'),i*tau/12)
 circle(q,0,0,R-62,'#5b6275');const c=q.createConicGradient(t*.4,0,0);for(let i=0;i<=16;i++)c.addColorStop(i/16,i%2?'#b9c0ce':'#f6f8fb');circle(q,0,0,R-68,c)
 for(let i=0;i<16;i++)circle(q,0,0,40+i*17,null,'#7d859822',2)
 path(q,'M-150 -120H150M-150 130H150',null,'#6b7386',5);shield(q,0,-180,5,{metal:'#c9cfdb',edge:'#4a5063'})
 const e=sat((t-32.5)/.78);q.font='118px Display';const w=q.measureText('TÊN BẠN').width,x=mix(-w/2-12,w/2+12,e),y=8+38*sin(t*48)
 q.save();q.beginPath();q.rect(-R,-90,x+R,190);q.clip();txt(q,'TÊN BẠN',0,14,118,'#ffffff',600,'Display');txt(q,'TÊN BẠN',0,9,118,'#2b3044',600,'Display');q.restore()
 if(e>0&&e<1){q.save();q.beginPath();q.rect(x-90,-90,90,190);q.clip();txt(q,'TÊN BẠN',0,9,118,'#ff8a3c',600,'Display');q.restore()
  stroke(q,[[x+180,-1000],[x,y]],'#ff3b5c66',46);stroke(q,[[x+180,-1000],[x,y]],'#ff9aa8',16);stroke(q,[[x+180,-1000],[x,y]],'#ffffff',6);glow(q,x,y,240,'#ffb45acc');spark(q,x,y,110,white,t*9)
  const r=rng(Math.floor(t*60)+9);for(let i=0;i<26;i++){const a=-PI*r(),d=60+320*r();stroke(q,[[x+cos(a)*d*.6,y+sin(a)*d*.6+d*.2],[x+cos(a)*d,y+sin(a)*d+d*.36]],['#ffd34a','#fff6d0','#ff8a3c'][i%3],7*(1-d/420)+2)}
  for(let i=0;i<5;i++){const v=(t*1.3+i*.2)%1;circle(q,x-20+30*sin(i*4+t),y-60-300*v,26+50*v,'rgba(230,236,250,'+.16*(1-v)+')')}}
 else if(e>=1){const s=mix(-420,420,step(33.24,33.5,t));q.save();q.beginPath();q.arc(0,0,R-68,0,tau);q.clip();path(q,'M'+s+' -400h70l-160 800h-70Z','#ffffffa0');q.restore()}
}
// box: comes up from below, the watch lands on its cushion, the lid shuts
export const GB=[540,1330,2.05]
function gift(q,t,b){const k=GB[2],y=GB[1]+mix(1200,0,b)+(t>33.6?26*Math.exp(-(t-33.6)*9)*cos((t-33.6)*30):0),o=1-step(34.06,34.34,t),l=step(33.42,33.86,t)
 glow(q,540,900,900,'#ffd98a44');boxBack(q,540,y,k,o,t)
 if(o>.5){q.save();const wy=mix(880,y-300*k,l);if(l>.55){q.beginPath();q.rect(0,mix(200,508,sat(l*2-1)),1080,1500);q.clip()}group(q,540,wy,1,()=>{q.scale(Math.max(.02,sin(PI/2*step(33.43,33.56,t))),1);watch(q,0,0,mix(300,146,l),0,{kind:'green',strap:'leather',t,detail:true})});q.restore()}
 boxFront(q,540,y,k,o,t)
 if(t>34.3){const v=t-34.3;for(let i=0;i<12;i++){const a=-PI*(i+.5)/12,R0=340+900*v,R1=R0+150*(1-v/.35);if(v<.35)stroke(q,[[540+cos(a)*R0,900+sin(a)*R0*.8],[540+cos(a)*R1,900+sin(a)*R1*.8]],'#fff0b8',18*(1-v/.35)+2)}const s=mix(-420,420,step(34.36,34.72,t));q.save();q.beginPath();q.rect(160,y-196*k,760,190*k);q.clip();path(q,'M'+(540+s)+' '+(y-420)+'h90l-130 460h-90Z','#ffffff55');q.restore();for(let i=0;i<6;i++)spark(q,[200,860,300,780,540,170][i],[760,720,1290,1250,650,1100][i],54*sat(v*6)*abs(sin(t*5+i*1.2)),'#fff6d0',t)}
}
