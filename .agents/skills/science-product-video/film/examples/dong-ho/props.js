// The party hall and everything that stands in it.
import {ink,white,mint,orange,hot,cyan,sin,cos,PI,tau,abs,sat,mix,step,arc,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,glow,spark,drop,txt,fill} from './lab.js'
import {watch,shield,DIAL} from './watch.js'
export const COUNTER=1335
export const GREEN='#0c5a40'
const guest=(q,x,y,k,c,l,t,i)=>group(q,x,y+7*sin(t*2.3+i*1.9),k,()=>{ // soft party guests, out of focus by colour, not by blur
 path(q,'M-120 420Q-134 150 -48 118H48Q134 150 120 420Z',c);circle(q,0,40,74,c);path(q,'M-76 36Q-82 -48 0 -52Q82 -48 76 30Q40 -6 -20 2Q-56 8 -76 36Z',l)
 stroke(q,[[92,190],[124,96+10*sin(t*2+i)],[106,20+14*sin(t*2+i)]],c,38);path(q,'M88 -40H126L118 14Q107 24 96 14Z','#ffd98a88');stroke(q,[[107,16],[107,52]],'#ffd98a88',4)},.03*sin(t*1.4+i))
export function wall(q,t){
 box(q,-900,-900,2900,3400,0,grad(q,-100,-200,900,1500,'#1d1050','#5a1c63','#b03455','#e2683f'))
 for(let i=-3;i<9;i++){const x=i*190;path(q,'M'+x+' 1700V420Q'+(x+86)+' 300 '+(x+172)+' 420V1700Z',i%2?'#ffffff0b':'#1a0d4a26');path(q,'M'+(x+16)+' 1700V430Q'+(x+86)+' 336 '+(x+156)+' 430V1700',null,'#ffcf7a24',5)}
 glow(q,560,560,900,'#ffb45a4a');glow(q,60,300,620,'#c45aff33')
}
export function back(q,t,jolt=0){
 // tall round-topped window with fireworks over the city
 glow(q,560,600,700,'#ffd98a5e')
 circle(q,560,600,456,'#1a0d45');circle(q,560,592,444,'#ffd98a');circle(q,560,592,425,'#c9762f');circle(q,560,592,412,grad(q,400,180,760,1000,'#140f4d','#33308f','#a1469b','#ff9a5c'))
 q.save();q.beginPath();q.arc(560,592,412,0,tau);q.clip()
 const r=rng(8);for(let i=0;i<40;i++)circle(q,160+r()*800,190+r()*420,1.5+r()*2.4,'#fff6d0'+(i%2?'cc':'77'))
 for(let i=0;i<3;i++){const c=t*.62+i*.41,n=Math.floor(c),u=c-n,rr=rng(n*17+i*7+3),x=[250,840,720][i]+60*(rr()-.5),y=[330,300,470][i]+60*(rr()-.5),col=['#ffd34a','#64f1d3','#ff7a9a','#8fd0ff'][(n+i)%4];if(u<.18){stroke(q,[[x,y+300*(1-u/.18)+60],[x,y+300*(1-u/.18)]],col,6);continue}
  const e=(u-.18)/.82,R=150*(1-(1-e)**3);q.globalAlpha=(1-e)**1.2;for(let k=0;k<18;k++){const a=k*tau/18,z=k%2?1:.66;stroke(q,[[x+cos(a)*R*z*.72,y+sin(a)*R*z*.72+40*e*e],[x+cos(a)*R*z,y+sin(a)*R*z+50*e*e]],col,6*(1-e)+2)}glow(q,x,y,R*1.3,col+'44');q.globalAlpha=1}
 for(let i=0;i<13;i++){const h=120+(i*83%210),x=130+i*68;box(q,x,1020-h,62,400,4,i%2?'#1b1452':'#271a66');for(let k=0;k<h/30-1;k++)for(let m=0;m<3;m++)if((i*7+k*5+m*3)%4)box(q,x+9+m*17,1034-h+k*30,9,14,2,(i+k+m)%3?'#ffd98aaa':'#ff9a5caa')}
 path(q,'M300 1010L720 120H800L410 1010Z','#ffffff12');q.restore()
 // garland of lamps
 for(const [y0,s,n] of [[118,120,11],[24,150,12]]){const P=u=>[-160+u*1420,y0+s*sin(PI*((u*2.4)%1))+jolt*18*sin(u*20)];const L=[];for(let i=0;i<=60;i++)L.push(P(i/60));stroke(q,L,'#2a1048',6);for(let i=0;i<n*2;i++){const p=P((i+.5)/(n*2)),on=.6+.4*sin(t*3+i*1.7);q.globalAlpha=on;glow(q,p[0],p[1]+18,70,i%3?'#ffd98a88':'#ff9a8a88');q.globalAlpha=1;path(q,'M'+(p[0]-9)+' '+p[1]+'h18v10h-18Z','#2a1048');circle(q,p[0],p[1]+22,15,i%3?'#ffe9ae':'#ffb0a0');circle(q,p[0]-4,p[1]+18,5,white)}}
 // balloons
 for(const [x,y,R,c,l,i] of [[-10,560,66,'#d9a431','#fff0b0',0],[62,460,56,'#b3233f','#ff9aa0',1],[1062,520,64,'#b3233f','#ff9aa0',2],[1128,430,58,'#d9a431','#fff0b0',3]]){const X=x+10*sin(t*.9+i),Y=y+14*sin(t*1.1+i*2)-jolt*60;path(q,'M'+X+' '+(Y+R)+'Q'+(X+20)+' '+(Y+260)+' '+(x-6)+' '+(Y+470),null,'#ffd98a88',4);oval(q,X,Y,R,R*1.16,c);oval(q,X-R*.35,Y-R*.42,R*.24,R*.36,l,null,0,.5);path(q,'M'+(X-9)+' '+(Y+R*1.24)+'L'+X+' '+(Y+R*1.1)+'L'+(X+9)+' '+(Y+R*1.24)+'Z',c)}
}
export function crowd(q,t,jolt=0){for(const [x,k,c,l,i] of [[-60,1.0,'#471a5e','#2d1147',0],[118,.86,'#5d2160','#34134d',1],[1010,.92,'#5b1f5b','#351249',2],[1170,1.04,'#431858','#290f43',3]])guest(q,x,860-jolt*40*(i%2?1:.6),k,c,l,t,i)}
export function counter(q,t){
 box(q,-900,COUNTER,2900,1500,0,grad(q,0,COUNTER,0,COUNTER+620,'#1f8f8a','#14566f','#1a2c62','#171043'))
 box(q,-900,COUNTER-9,2900,22,0,'#ffe0a0');box(q,-900,COUNTER+13,2900,7,0,'#a8702a88');box(q,-900,COUNTER+206,2900,9,0,'#ffcf7a55')
 for(let i=0;i<8;i++)path(q,'M'+(-120+i*170)+' '+(COUNTER+40)+'q60 34 30 90t70 80',null,'#ffffff14',7)
 for(let i=0;i<9;i++)oval(q,50+i*139,COUNTER+44+(i*53%70),22+i%3*9,6,'#c8fff033')
}
export function front(q,t){ // out-of-focus table things right in front of the lens
 group(q,-10,1800,1,()=>{for(let i=0;i<7;i++)group(q,0,0,1,()=>{path(q,'M0 0Q-60 -150 0 -330Q64 -150 0 0Z',['#160d46','#27195f','#3b1f6b'][i%3]);path(q,'M0 -10L0 -320Q50 -150 0 -10Z','#ff9a7a22')},-.7+i*.3+.03*sin(t*1.5+i));circle(q,40,-70,60,'#7d1633');circle(q,26,-86,34,'#c7314c');circle(q,130,-20,46,'#5e1030');circle(q,120,-30,26,'#a82443')})
 group(q,1110,1830,1,()=>{for(let i=0;i<7;i++)group(q,0,0,1,()=>{path(q,'M0 0Q-60 -150 0 -310Q64 -150 0 0Z',['#160d46','#27195f','#3b1f6b'][i%3])},-1.1+i*.28+.03*sin(t*1.5+i));circle(q,-50,-60,56,'#a8702a');circle(q,-64,-76,32,'#ffd36a')})
}
export function motes(q,t){const r=rng(17);for(let i=0;i<34;i++){const x=r()*1300-110+22*sin(t+i),y=1500-((t*46*(.5+r())+r()*1500)%1500);circle(q,x,y,2+r()*5,i%3?'#ffe9a8aa':'#ff9a8a99')}}
export function confetti(q,t,a,n=60,x0=540){const v=t-a;if(v<0||v>3.2)return;const r=rng(Math.round(a*100));for(let i=0;i<n;i++){const an=-PI*(.12+.76*r()),s=900+900*r(),d=1-Math.exp(-v*2.2),x=x0+cos(an)*s*d*.8+30*sin(t*3+i),y=1150+sin(an)*s*d+420*v*v*.55+60*v,w=11+13*r(),f=cos(t*(7+5*r())+i);q.globalAlpha=step(3.2,2.4,v);group(q,x,y,1,()=>box(q,-w/2,-w*.8*f/2,w,Math.max(2,abs(w*.8*f)),2,['#ffd34a','#ff5d6c','#64f1d3','#fff6e0','#a58bff'][i%5]),i+t*3);q.globalAlpha=1}}
// ---------- glass of sparkling wine: the surface stays level when the glass tilts
export function glass(q,x,y,k,a,t,slosh=0,vol=1){group(q,x,y,k,()=>{
 const cup='M-46 -250Q-52 -96 -8 -62H8Q52 -96 46 -250Z';path(q,cup,'#ffffff24')
 q.save();path(q,cup);q.clip(new Path2D(cup));const h=mix(-70,-214,vol),s=-a+slosh;q.rotate(0);path(q,'M-90 '+(h-90*Math.tan(s))+'L90 '+(h+90*Math.tan(s))+'V0H-90Z',grad(q,-40,0,40,0,'#e09a1c','#ffd84f','#fff2a0'));stroke(q,[[-90,h-90*Math.tan(s)],[90,h+90*Math.tan(s)]],'#fffbd8',7)
 for(let i=0;i<14;i++){const u=(t*(.5+(i%4)*.12)+i*.37)%1;circle(q,-28+(i*23%56)+4*sin(t*6+i),mix(-72,h+8,u),2.4+i%3,'#fffbe0dd')}q.restore()
 path(q,cup,null,'#ffffffb0',5);path(q,'M-34 -236Q-38 -130 -14 -88',null,'#ffffffcc',7);stroke(q,[[0,-62],[0,70]],'#e8f4ff',9);stroke(q,[[-2,-60],[-2,68]],'#ffffff',3);oval(q,0,74,42,9,'#dcecff','#ffffff',2)},a)}
export function splash(q,x,y,v,n=16){if(v<0||v>.8)return;const r=rng(5);for(let i=0;i<n;i++){const a=-PI*(.1+.8*r()),s=260+520*r(),X=x+cos(a)*s*v,Y=y+sin(a)*s*v+1500*v*v;const k=(7+9*r())*step(.8,.5,v);group(q,X,Y,k,()=>{path(q,'M0 -1.9C-.27 -.8 -1 -.29 -1 .18A1 1 0 0 0 1 .18C1 -.29 .27 -.8 0 -1.9Z','#ffc93a','#b9760f',.12);oval(q,-.36,0,.2,.34,'#fff8cf')},Math.atan2(sin(a)*s+3000*v,cos(a)*s)+PI/2)}
 for(let i=0;i<9;i++){const a=i*tau/9,R0=40+500*v,R1=R0+90*(1-v/.3);if(v<.3)stroke(q,[[x+cos(a)*R0,y+sin(a)*R0],[x+cos(a)*R1,y+sin(a)*R1]],'#fff6d0',12*(1-v/.3)+2)}}
// ---------- paracord bracelets, local to the wrist (x along the arm)
export const CORD=[['#ff7a1f','#1d1f2b'],['#b6ff3a','#3b4a1c'],['#ff3fa4','#36e0ff']]
export function cord(q,x,i,k=1){const [a,b]=CORD[i];group(q,x,0,k,()=>{box(q,-14,-46,28,92,13,'#161327');box(q,-11,-43,22,86,11,a);for(let j=0;j<7;j++){path(q,'M-11 '+(-38+j*12)+'L0 '+(-32+j*12)+'L11 '+(-38+j*12)+'V'+(-32+j*12)+'L0 '+(-26+j*12)+'L-11 '+(-32+j*12)+'Z',b)}box(q,-16,-12,32,22,7,'#20222e');box(q,-12,-8,24,6,3,'#7d8397');stroke(q,[[-7,-38],[-7,-18]],'#ffffff88',4)})}
export function ring(q,x,y,R,i,a,sq){const [c,b]=CORD[i];group(q,x,y,1,()=>{q.scale(1,sq);circle(q,0,0,R,null,'#161327',34);circle(q,0,0,R,null,c,26);q.setLineDash([13,15]);circle(q,0,0,R,null,b,13);q.setLineDash([]);box(q,R-18,-20,36,40,8,'#20222e')},a)}
// ---------- match gauge: does the wrist go with the outfit?
export function gauge(q,x,y,k,v,t){if(k<=0)return;group(q,x,y,k,()=>{
 shadow(q,'#12083a88',26,0,12);circle(q,0,0,152,'#1a0d45');shadow(q,'#0000',0);circle(q,0,0,142,grad(q,0,-140,0,140,'#fff6e0','#ffd9b0'))
 const c=['#ff4a55','#ff9a3c','#ffd34a','#8fe06a','#22c98d'];for(let i=0;i<5;i++){q.beginPath();q.arc(0,14,108,PI*(1+i*.2)+.025,PI*(1.2+i*.2)-.025);q.strokeStyle=c[i];q.lineWidth=34;q.lineCap='butt';q.stroke();q.lineCap='round'}
 const a=mix(-PI/2,PI/2,Math.max(-.03,Math.min(1.03,v/100)))+.02*sin(t*31);group(q,0,14,1,()=>{path(q,'M-11 0L0 -104L11 0Z','#1a0d45')},a);circle(q,0,14,19,'#1a0d45');circle(q,-4,9,6,'#ffffff88')
 txt(q,'HỢP ĐỒ',0,62,33,'#1a0d45',220,'Display');txt(q,Math.round(sat(v/100)*100)+'%',0,101,44,v<40?'#e02b3f':'#0f8f64',200,'Display')},.03*sin(t*2))}
// ---------- wallet with feelings
export function wallet(q,x,y,k,a,cry,t){group(q,x,y,k,()=>{
 box(q,-112,-78,224,160,26,'#3a1a10');box(q,-104,-72,208,146,22,grad(q,-100,-60,100,70,'#c9743a','#8f4522'));box(q,-92,-60,184,122,16,null,'#ffcf8f',3)
 if(cry>.1)for(let i=0;i<3;i++)box(q,-70+i*34,-104-16*sin(t*5+i)*cry,64,50,5,['#7fd8a0','#a7e8bd','#63c48b'][i],'#2c7d50',3);path(q,'M-104 -50Q0 -20 104 -50V-54Q104 -72 84 -72H-84Q-104 -72 -104 -54Z','#a8572c')
 for(const s of [-1,1]){oval(q,s*42,2,22,24,white);circle(q,s*42+4,6+4*cry,12,'#3a1a10');circle(q,s*42+8,1,4,white);path(q,'M'+s*22+' '+(-28+0*cry)+'L'+s*62+' '+(-28+16*cry),null,'#3a1a10',8)
  if(cry>.2)for(let j=0;j<2;j++){const u=(t*1.6+j*.5)%1;drop(q,s*(48+30*u),24+70*u*u,11*(1-u*.4),'#7fdcff')}}
 q.beginPath();cry>.3?q.arc(0,50,17,PI*1.1,PI*1.9):q.arc(0,30,14,.2,PI-.2);fill(q,null,'#3a1a10',8)},a)}
export function coin(q,x,y,r,a){group(q,x,y,1,()=>{q.scale(Math.max(.16,abs(cos(a))),1);circle(q,0,0,r,'#a8701a');circle(q,-1,-2,r*.9,'#ffd34a');circle(q,0,0,r*.64,null,'#d9932a',r*.12);txt(q,'₫',0,2,r*1.1,'#a8701a',99,'Viet')})}
// ---------- the expensive one under its glass dome (no brand)
export function dome(q,x,y,k,t,tag){group(q,x,y,k,()=>{ // origin on the table
 oval(q,0,4,170,22,'#0b0a3355');glow(q,0,-190,260,'#ffd98a66');box(q,-150,-40,300,46,12,'#3b1548');box(q,-150,-40,300,14,7,'#7c3a86')
 path(q,'M-54 -40L-34 -92H34L54 -40Z','#c49a3a');const G={...DIAL.white};group(q,0,-190,.92,()=>{for(const s of [-1,1])path(q,'M-40 '+s*60+'H40L32 '+s*140+'H-32Z',grad(q,-40,0,40,0,'#9a6514','#ffe28a','#b97c1c'));circle(q,0,0,78,'#7a4d0f');circle(q,0,0,73,grad(q,-60,-60,60,60,'#fff2b8','#d9a22c','#fff0b0','#a8701a'));circle(q,0,0,56,'#141a3a');for(let i=0;i<12;i++)circle(q,47*sin(i*PI/6),-47*cos(i*PI/6),4,'#ffe28a');stroke(q,[[0,0],[-20,-24]],'#ffe28a',7);stroke(q,[[0,0],[30,-18]],'#ffe28a',5);circle(q,0,0,6,'#ffe28a')})
 for(let i=0;i<4;i++)spark(q,[-70,76,-40,54][i],[-260,-230,-120,-130][i],20*abs(sin(t*2.7+i*1.6)),'#fff6d0',t)
 path(q,'M-132 -40V-240Q-132 -372 0 -372Q132 -372 132 -240V-40Z','#dff4ff22','#ffffffa8',6);path(q,'M-108 -90V-240Q-108 -330 -40 -350',null,'#ffffffb0',12);circle(q,0,-384,17,'#ffd36a','#8a5c10',4)
 if(tag)tag()})}
export function tag(q,x,y,k,a,v){group(q,x,y,k,()=>{stroke(q,[[0,-130],[0,-60]],'#fff6e0',6);path(q,'M-150 -20L-110 -64H110L150 -20V84Q150 104 130 104H-130Q-150 104 -150 84Z','#5e0d1c');path(q,'M-142 -18L-106 -56H106L142 -18V80Q142 96 126 96H-126Q-142 96 -142 80Z',grad(q,0,-60,0,96,'#ff5d5d','#d9203c'));circle(q,0,-34,13,'#5e0d1c');txt(q,'GIÁ',0,-4,30,'#ffd9b0',200,'Display');txt(q,v,0,46,72,white,264,'Display')},a)}
// ---------- the green leather gift box, seen from the front; open 0..1 swings the lid back
export function boxBack(q,x,y,k,o,t){group(q,x,y,k,()=>{oval(q,0,2,230,20,'#0b0a3366');const w=190
 if(o>.5){const h=mix(20,210,step(.5,1,o));path(q,'M'+-w+' -196L'+-(w-14)+' '+(-196-h)+'Q'+-(w-16)+' '+(-214-h)+' '+-(w-34)+' '+(-214-h)+'H'+(w-34)+'Q'+(w-16)+' '+(-214-h)+' '+(w-14)+' '+(-196-h)+'L'+w+' -196Z','#083d2b');path(q,'M'+-(w-16)+' -196L'+-(w-30)+' '+(-190-h)+'H'+(w-30)+'L'+(w-16)+' -196Z',grad(q,0,-190-h,0,-190,'#fff7e6','#ecd9b4'));if(h>120){shield(q,0,-150-h*.62,2.4,{metal:'#d9a22c',edge:'#8a5c10'});txt(q,'MARETTI',0,-150-h*.62+44,26,'#b9821f',200,'Georgia, serif')}
  path(q,'M-92 -190Q-104 -372 -52 -384H52Q104 -372 92 -190Z',grad(q,-90,0,90,0,'#d8c193','#fffaf0','#e6d2a8'),'#b99c66',2);path(q,'M'+-(w-6)+' -196H'+(w-6)+'L'+(w-24)+' -224H'+-(w-24)+'Z','#d9c08e')}})}
export function boxFront(q,x,y,k,o,t){group(q,x,y,k,()=>{const w=190
  box(q,-w,-200,w*2,200,20,'#04281c');box(q,-w+5,-196,w*2-10,190,17,grad(q,-w,-196,w,0,'#17805b','#0c5a40','#07402d'));box(q,-w+16,-186,w*2-32,168,11,null,'#5fc79a88',2.5)
 shield(q,0,-120,3,{metal:'#ffd36a',edge:'#8a5c10'});txt(q,'MARETTI',0,-58,36,'#ffd36a',300,'Georgia, serif');path(q,'M'+(-w+14)+' -180Q'+(-w+20)+' -60 '+(-w+60)+' -186Z','#ffffff16')
 if(o<=.5){const h=mix(112,10,step(0,.5,o));box(q,-w-4,-196-h,w*2+8,h+8,18,'#04281c');box(q,-w+1,-192-h,w*2-2,h,15,grad(q,0,-196-h,0,-196,'#2aa57a','#0f6a4b'));if(h>50){path(q,'M'+(-w+20)+' '+(-176-h)+'H'+(w-20),null,'#9af0c877',5);box(q,-26,-206,52,28,7,'#8a5c10');box(q,-23,-204,46,22,6,'#ffd36a')}}
 else box(q,-w,-204,w*2,12,6,'#e6c98a')})}
