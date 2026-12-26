// Đồ vật vẽ riêng cho phim này: bàn chải, con mèo, phòng tắm, đồ chơi, cốc mèo, cận cảnh đầu chải.
import {ink,white,sin,cos,PI,tau,abs,sat,mix,step,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,glow,spark,txt} from './lab.js'
import {K} from './motion.js'
export const COUNTER=1335
// ---------- bàn chải: gốc ở chỗ cầm, đầu chải ở (0,-400)
export const HEAD=-400
export const pawMark=(q,x,y,s,c)=>group(q,x,y,s,()=>{path(q,'M0 -4C22 -4 40 16 36 34C32 50 14 42 0 42C-14 42 -32 50 -36 34C-40 16 -22 -4 0 -4Z',c);for(const [a,b,r] of [[-40,-8,.35],[-15,-32,.1],[15,-32,-.1],[40,-8,-.35]])oval(q,a,b,12,16,c,null,0,-r)})
export function brush(q,x,y,a,k,side=0){
 group(q,x,y,k,()=>{
  const body='M-14 -345L-15 -300C-20 -190 -34 -120 -34 20C-34 120 -38 170 -28 214C-18 236 18 236 28 214C38 170 34 120 34 20C34 -120 20 -190 15 -300L14 -345Z'
  path(q,body,null,'#7a2450',12);path(q,body,grad(q,-34,0,34,0,'#ffffff','#ffd9e6','#ff9dbd','#ef6f9d'))
  q.save();q.clip(new Path2D(body));for(const [Y,h,c] of [[-60,60,'#ffffff88'],[60,34,'#ffffff77'],[128,70,'#ff7fab88']])box(q,-40,Y,80,h,0,c);box(q,-24,-280,9,480,4,'#ffffffcc');q.restore()
  pawMark(q,0,196,.42,'#ff5f94')
  if(side<.5){oval(q,0,HEAD,53,82,'#7a2450');oval(q,0,HEAD,47,76,grad(q,-47,HEAD,47,HEAD,'#ffffff','#ffeef4','#f4c4d6'));const r=rng(5);for(let i=0;i<46;i++){const A=i*2.4,R=Math.sqrt(i/46);circle(q,R*37*cos(A),HEAD+R*62*sin(A),5.4,i%2?'#ffffff':'#ffe3ec','#f0b8cc',1.2)};pawMark(q,0,HEAD+2,.72,'#ff5f94')}
  else{box(q,-19,HEAD-78,34,170,15,'#7a2450');box(q,-15,HEAD-74,22,162,11,'#fff4f8');for(let i=0;i<9;i++)box(q,12,HEAD-66+i*16,46,13,5,i>2&&i<7?'#ff7fab':'#ffffff','#d487a6',2)}
 },a)
}
// ---------- con mèo: gốc ở mặt bàn
export function cat(q,x,y,k,t,{lx=0,ly=0,joy=0,startle=0,paw=null,paw2=null,sq=0,lean=0}={}){
 const o='#8a4a2c',fur='#fff1dc',pat='#ffa95e',dk='#f07f4a',br=.012*sin(t*3.1)
 group(q,x,y,1,()=>{q.scale(k*(1+sq),k*(1-sq+br))
  const w=sin(t*3.4),puff=1+.9*startle
  q.lineCap='round';for(const [W,c] of [[46*puff,o],[33*puff,dk]]){q.beginPath();q.moveTo(70,-34);q.bezierCurveTo(170,-20,190+30*w,-130,140+50*w,-210-40*startle);q.strokeStyle=c;q.lineWidth=W;q.stroke()}
  group(q,0,0,1,()=>{
   path(q,'M-92 0C-118 -90 -70 -210 0 -214C70 -210 118 -90 92 0Q0 18 -92 0Z',fur,o,8);path(q,'M30 -204C84 -180 112 -80 92 -4Q60 4 40 2C70 -70 60 -150 30 -204Z',pat);oval(q,-8,-74,44,60,'#ffffff')
   for(const s of [-1,1]){if((s<0&&paw)||(s>0&&paw2))continue;oval(q,s*36,-6,32,20,fur,o,7);for(const d of [-8,6])stroke(q,[[s*36+d,-2],[s*36+d,8]],o,4)}
   group(q,lx*8,-262+ly*8,1,()=>{
    for(const s of [-1,1]){const e=.12*sin(t*2.3+s)+(((t+s*.4)%1.9)<.14?.18:0)-.35*startle;group(q,s*58,-58,1,()=>{path(q,'M-40 18L'+s*14+' -76L42 14Z',s>0?pat:fur,o,8);path(q,'M-18 8L'+s*9+' -44L20 6Z','#ff9db4')},s*e)}
    oval(q,0,0,112,92,fur,o,8);q.save();q.beginPath();q.ellipse(0,0,108,88,0,0,tau);q.clip();path(q,'M10 -100C20 -50 60 -24 130 -10V-110Z',pat);for(let i=-1;i<2;i++)stroke(q,[[i*20,-92],[i*16,-60]],dk,9);oval(q,0,40,48,34,'#ffffff');q.restore()
    const bl=((t+.3)%2.6)<.12?1:0
    for(const s of [-1,1]){const X=s*46,Y=-6;if(bl||joy>.6)path(q,'M'+(X-22)+' '+(Y+4)+'Q'+X+' '+(Y+(joy>.6?-26:14))+' '+(X+22)+' '+(Y+4),null,'#3a1a3a',9);else{oval(q,X,Y,27+5*startle,29+7*startle,'#3a1a3a');oval(q,X,Y,23+5*startle,25+7*startle,'#a8f0a0');oval(q,X+lx*9,Y+ly*8,mix(13,7,startle)+3,19-6*startle,'#231033');circle(q,X+lx*9+6,Y+ly*8-9,6,white)}
     oval(q,s*74,28,17,10,'#ff9a8a99');for(const d of [-1,1])stroke(q,[[s*62,26+d*8],[s*126,20+d*18+5*sin(t*3)]],'#ffffffcc',4)}
    path(q,'M-10 22H10L0 34Z','#ff6f8f');if(startle>.4)oval(q,0,52,14,18,'#8a2040');else path(q,'M-18 40Q-9 52 0 38Q9 52 18 40',null,o,6)
   },.06*sin(t*2)+lx*.08)
   for(const [p,s] of [[paw,-1],[paw2,1]])if(p){for(const [W,c] of [[58,o],[43,s>0?pat:fur]])stroke(q,[[s*44,-120],[mix(s*44,p[0],.5)+s*14,mix(-120,p[1],.5)+16],p],c,W);circle(q,...p,34,o);circle(q,...p,27,fur);pawMark(q,p[0],p[1]-2,.42,'#ff8fa8')}
  },lean)
 })
}
// ---------- phòng tắm
export function wall(q,t){
 box(q,-900,-900,2900,3500,0,grad(q,-100,0,1200,1500,'#16315f','#1c7285','#38a89c'));const r=rng(9)
 for(let j=-7;j<16;j++)for(let i=-6;i<14;i++){const x=i*150+(j%2?75:0),y=j*112,v=r();box(q,x+4,y+4,142,104,16,v>.82?'#8ef0dc33':v>.45?'#4fb8c02b':'#0e1c4a2c');box(q,x+16,y+12,60,6,3,'#d8fff61c');if(v>.955)pawMark(q,x+75,y+58,.62,'#ffc3d466')}
 glow(q,560,600,900,'#ffd9a050');glow(q,40,200,700,'#ff7fab3a')
}
export function mirror(q,t){
 glow(q,540,640,720,'#ffe9b880');box(q,120,180,840,900,300,'#5a2350');box(q,132,190,816,880,290,'#ffcf86');box(q,156,214,768,832,270,grad(q,200,240,860,1000,'#8fe0e6','#4a9cc4','#5a62b0'))
 q.save();q.beginPath();q.roundRect(156,214,768,832,270);q.clip();const s=((t*170)%1700)-500;path(q,'M'+s+' 1100L'+(s+420)+' 100H'+(s+560)+'L'+(s+140)+' 1100Z','#ffffff26');for(let i=0;i<14;i++)oval(q,200+i*56+22*sin(t+i),1040-((t*60+i*83)%760),40+i%4*16,22,'#e6ffff18');q.restore()
 for(let i=0;i<16;i++){const a=i*tau/16,x=540+418*cos(a),y=630+448*sin(a),on=.75+.25*sin(t*5+i*1.9);glow(q,x,y,80,'#ffeaa866');circle(q,x,y,23,'#c98a3a');circle(q,x,y,19,on>.72?'#fff8d8':'#ffe08a')}
 group(q,1010,0,1,()=>{box(q,-70,420,360,24,10,'#ffc67d');box(q,-70,442,360,14,6,'#7c3a5a');for(const [x,h,c] of [[-34,120,'#ff8fb0'],[40,164,'#ffd36a'],[106,104,'#8ef0dc']]){box(q,x-28,420-h,56,h,16,c,'#3a1a4a',6);pawMark(q,x,420-h/2,.5,'#ffffffbb')}})
 group(q,-10,0,1,()=>{box(q,-120,470,250,20,8,'#ffc67d');path(q,'M-40 470L-56 380H56L40 470Z','#ff7f8f','#3a1a4a',6);for(let i=0;i<7;i++)group(q,0,384,.9,()=>path(q,'M0 0Q-46 -76 0 -176Q48 -76 0 0Z',i%2?'#38c08a':'#66e0a0'),-1.05+i*.35+.06*sin(t*1.8+i))
  box(q,-130,760,190,16,8,'#ffcf86');path(q,'M-104 770H34V1090Q-34 1112 -104 1090Z','#ff7fa8');path(q,'M-104 770H10V1090Q-44 1102 -104 1090Z','#ffa6c2');for(let i=0;i<3;i++)pawMark(q,-40,840+i*90,.62,'#ffffff99')})
}
export function counter(q,t){
 box(q,-900,COUNTER,2900,1500,0,grad(q,0,COUNTER,0,COUNTER+640,'#ffd9b0','#f49a86','#a84a78','#3a1a50'));box(q,-900,COUNTER-9,2900,20,0,'#fff4dc');box(q,-900,COUNTER+214,2900,12,0,'#ffe0b466')
 for(let i=0;i<11;i++)oval(q,-40+i*120+(i%2)*30,COUNTER+40+(i*53%80),20+i%3*9,6,'#fff6e066')
}
export function front(q,t){ // bọt xà phòng trước ống kính
 for(let i=0;i<13;i++){const r=rng(i*31+7),s=.5+r(),X=r()*1300-110+60*sin(t*.9+i),y=2050-((t*150*s+r()*2300)%2350),R=18+46*r()*s;q.save();q.globalAlpha=.75;circle(q,X,y,R,'#c8fbff20','#e4ffff88',3);oval(q,X-R*.38,y-R*.45,R*.26,R*.12,'#ffffffcc',null,0,-.7);q.restore()}
}
// ---------- đồ chơi trẻ con và đồ hình mèo
export const TOY=[
 q=>{oval(q,0,-46,74,46,'#ffd23f','#8a5a12',7);circle(q,-46,-104,40,'#ffd23f','#8a5a12',7);path(q,'M-84 -104L-118 -92L-82 -84Z','#ff7a45','#8a3a12',5);circle(q,-56,-112,7,'#231033');path(q,'M10 -66Q60 -76 62 -40Q30 -20 6 -40Z','#ffb52e')},
 q=>{box(q,-46,-92,92,92,14,'#ff6f7f','#7a1a3a',7);txt(q,'A',0,-44,66,white,90,'Display')},
 q=>{box(q,-40,-80,80,80,14,'#56b8ff','#1a3a7a',7);txt(q,'B',0,-38,58,white,80,'Display')},
 q=>{circle(q,0,-78,30,null,'#ff9db4',14);oval(q,0,-42,58,34,'#8ef0dc','#1a6a6a',7);oval(q,0,-16,24,22,'#ffcf9a','#8a4a2c',6)}]
export const MEO=[
 q=>{q.lineWidth=20;q.strokeStyle='#8a2a55';q.beginPath();q.arc(66,-78,34,-1.4,1.4);q.stroke();q.lineWidth=9;q.strokeStyle='#ffb3cb';q.stroke();for(const s of [-1,1])path(q,'M'+s*62+' -128L'+s*50+' -182L'+s*16+' -140Z','#ffb3cb','#8a2a55',7);box(q,-68,-142,136,142,30,'#ffb3cb','#8a2a55',7);for(const s of [-1,1])circle(q,s*26,-84,8,'#4a1a3a');path(q,'M-14 -62Q-7 -52 0 -64Q7 -52 14 -62',null,'#4a1a3a',5)},
 q=>{circle(q,0,-70,70,'#fff4dc','#8a5a3a',7);pawMark(q,0,-68,1.1,'#ff8a6a')},
 q=>{path(q,'M-84 -44Q-20 -104 50 -50L96 -86V-6L50 -38Q-20 14 -84 -44Z','#7fd6ff','#1a4a7a',7);circle(q,-48,-50,7,'#143060');for(let i=0;i<3;i++){q.beginPath();q.arc(-14+i*22,-46,13,-1.2,1.2);q.strokeStyle='#1a4a7a88';q.lineWidth=4;q.stroke()}}]
// ---------- cận cảnh đầu chải: từng chùm lông, dấu chân hồng hiện lên, ngón tay gạt qua
const TUFT=(()=>{const a=[],r=rng(12);for(let j=-12;j<=12;j++)for(let i=-7;i<=7;i++){const x=i*48+(j&1?24:0),y=j*41;if((x/318)**2+(y/462)**2<.86){const p=(x/150)**2+((y-130)/98)**2<1||[[-204,-34],[-76,-160],[76,-160],[204,-34]].some(([A,B])=>((x-A)/56)**2+((y-B)/76)**2<1);a.push([x,y,p,r()])}}return a})()
export const FING=t=>K(t,[4.9,[1060,560]],[5.15,[980,640]],[5.45,[210,760]],[5.62,[150,880]],[5.95,[930,1010]],[6.2,[1330,1160]])
export function macro(q,t){
 box(q,0,0,1080,1920,0,grad(q,0,0,1080,1920,'#1c7285','#2f9c9c','#ff9db4'));for(let i=0;i<18;i++){const r=rng(i*17+3);circle(q,r()*1200-60+50*sin(t*1.3+i),((r()*2100-t*150*(.4+r()))%2100+2100)%2100-90,40+r()*100,['#ffffff14','#ffe9a81c','#ffb3cb26'][i%3])}
 const z=K(t,[4.9,.74],[5.3,.98],[6.5,1.03],[6.95,1.52],[7.5,1.62],[7.9,1.7]),rot=K(t,[4.9,-.3],[5.4,-.1],[6.5,.07],[7.0,-.05],[7.8,.09]),[ax,ay]=K(t,[4.9,[-46,-20]],[5.5,[30,-34]],[6.2,[-26,-30]],[6.8,[34,4]],[7.3,[-24,-30]],[7.9,[30,-26]])
 const [fx,fy]=FING(t);q.save();q.translate(540+8*sin(t*1.7),900+K(t,[6.5,0],[7,-40],[7.9,-70]));q.rotate(rot);q.scale(z,z)
 path(q,'M-120 380C-90 560 -76 700 -84 1600H84C76 700 90 560 120 380Z',grad(q,-100,0,100,0,'#fff6fa','#ffc3d6','#e87fa6'),'#8a2a55',10)
 oval(q,10,22,366,512,'#5a1a4566');oval(q,0,0,360,506,'#8a2a55');oval(q,0,0,348,494,grad(q,-300,-300,300,400,'#ffffff','#ffeaf1','#f2b6cb'));oval(q,0,0,322,466,'#eebfd0')
 const L=TUFT.map(([x,y,p,r])=>{const c=cos(rot),s=sin(rot),X=540+z*(x*c-y*s),Y=900+z*(x*s+y*c),dx=X-fx,dy=Y-fy,d=Math.hypot(dx,dy),push=68*Math.exp(-((d/170)**2)),wv=5*sin(t*7+x*.012+y*.009),v=t-(5.62+Math.hypot(x,y-40)*.0011+r*.05)
  return {x,y,p,v,tx:x+ax+dx/(d+1)*push+wv,ty:y+ay+dy/(d+1)*push*.7-8}})
 for(const l of L){circle(q,l.x,l.y,20,'#c987a3')}
 for(const l of L){const on=l.p?step(0,.16,l.v):0,b=l.p&&l.v>0?1+.5*Math.exp(-l.v*7)*abs(cos(l.v*16)):1,[A,B,C]=on>.5?['#c42f68','#ff6f9f','#ffb0c8']:l.p?['#dc9ab4','#ffd3e0','#ffe6ee']:['#d3a3b8','#ffffff','#fff3f7']
  stroke(q,[[l.x,l.y],[l.tx,l.ty]],A,38);stroke(q,[[l.x-3,l.y],[l.tx-3,l.ty]],on>.5?'#ee5a8c':'#f7dfe8',28);circle(q,l.tx,l.ty,21*b,A);circle(q,l.tx,l.ty,18.5*b,B);for(let i=0;i<6;i++)circle(q,l.tx+10*b*cos(i*1.05+l.x),l.ty+10*b*sin(i*1.05+l.x),3.4,C);circle(q,l.tx-5,l.ty-6,4,'#ffffff')}
 q.restore()
 if(t<6.25){q.lineCap='round';const e=[fx+430,fy+640];for(const [W,c] of [[196,'#c9553f'],[178,'#ffb26e']])stroke(q,[[fx+54,fy+74],e],c,W);stroke(q,[[fx+20,fy+104],[e[0]-50,e[1]+20]],'#e98a5488',26);oval(q,fx+44,fy+56,46,64,'#ffe0d0','#e98a7a',5,-.6);oval(q,fx+34,fy+40,14,26,'#ffffffcc',null,0,-.6)}
 if(t>6.6){const k=pop(t-6.62,.26),s=mix(1.35,1,k)+.012*sin(t*5),f=Math.exp(-Math.max(0,t-6.95)*9);group(q,540,860,s,()=>{for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])for(const [W,c] of [[26,'#14304a'],[14,'#ffffff']])stroke(q,[[a*400,b*330],[a*400,b*440],[a*290,b*440]],c,W);q.setLineDash([]);circle(q,0,0,30+70*f,null,'#fff06a',7)});if(t>6.95&&t<7.3){q.globalAlpha=.75*f;box(q,0,0,1080,1920,0,'#ffffff');q.globalAlpha=1}}
 for(let i=0;i<9;i++){const v=t-6-i*.17;if(v>0&&v<.7)spark(q,540+330*cos(i*2.4),860+380*sin(i*2.4),58*sin(PI*v/.7),i%2?white:'#ffe9a0',v*3)}
}
