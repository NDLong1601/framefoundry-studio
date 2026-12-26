// The Maretti M40 redrawn as vectors from the shop's photos, so the camera can go as close as it likes.
// Unit: bezel radius = 100. Dial colours are the ones the shop shows (red, green, white, black).
import {sin,cos,PI,tau,abs,sat,mix,step,rng,group,grad,path,box,oval,circle,stroke,fill,txt,spark,glow} from './lab.js'
export const DIAL={
 red:{a:'#e0141f',b:'#8c0713',c:'#ff4a3d',rim:'#0b0204',metal:'#f3f4f8',edge:'#8d93a3',gold:0},
 green:{a:'#0f7a48',b:'#04361f',c:'#3fc07c',rim:'#03170d',metal:'#ffe28a',edge:'#a87516',gold:1},
 white:{a:'#e9ecf2',b:'#aeb5c4',c:'#ffffff',rim:'#d5dae4',metal:'#e9b23c',edge:'#9a6a14',gold:1,ink:'#6b5a2e'},
 black:{a:'#2f3340',b:'#0c0e15',c:'#6b7388',rim:'#050609',metal:'#f3f4f8',edge:'#8d93a3',gold:0}
}
const P=(r,a)=>[r*sin(a),-r*cos(a)]
export function stone(q,x,y,r,kite,t=0,rot=0){ // brilliant-cut stone: eight facets that trade places as the light moves
 group(q,x,y,r/10,()=>{
  const o=kite?[[0,-9],[6,-8.4],[9.4,-3],[0,14],[-9.4,-3],[-6,-8.4]]:[[-9,-9],[0,-9],[9,-9],[9,0],[9,9],[0,9],[-9,9],[-9,0]],n=o.length,c=kite?[0,-1.6]:[0,0]
  q.beginPath();o.forEach(p=>q.lineTo(...p));q.closePath();fill(q,'#dfe8f4','#6f7888',1.2)
  o.forEach((p,i)=>{const w=o[(i+1)%n],k=.5+.5*sin(i*2.4+t*3);q.beginPath();q.moveTo(...c);q.lineTo(...p);q.lineTo(...w);q.closePath();fill(q,['#ffffff','#9fb0c9','#e8f4ff','#5f6d86','#ffffff','#c5d6ee'][(i+(k>.6))%6],'#ffffff',.4)
   q.beginPath();q.moveTo(mix(c[0],p[0],.55),mix(c[1],p[1],.55));q.lineTo((p[0]+w[0])/2,(p[1]+w[1])/2);q.lineTo(mix(c[0],w[0],.55),mix(c[1],w[1],.55));q.closePath();fill(q,['#3e4a62','#ffffff','#b9ccea','#ffffff'][(i*3+(k>.5))%4])})
  circle(q,...c,2.6,'#ffffff')
 },rot)
}
function numeral(q,v,x,y,s,D,rot=0,font='Viet'){group(q,x,y,1,()=>{txt(q,v,.5,.9,s,D.edge,60,font);txt(q,v,0,0,s,D.metal,60,font)},rot)}
export function shield(q,x,y,k,D){group(q,x,y,k,()=>{path(q,'M0 -10Q5 -7 9 -7.5Q10 4 0 11Q-10 4 -9 -7.5Q-5 -7 0 -10Z',D.metal,D.edge,1);path(q,'M0 -8Q4 -5.4 7.4 -5.8Q8 3 0 8.8Q-8 3 -7.4 -5.8Q-4 -5.4 0 -8Z','#00000038');path(q,'M-5 4V-4L0 1L5 -4V4',null,D.metal,2)})}
export function hands(q,D,h,m,s){
 const hand=(a,L,w,tail)=>group(q,0,0,1,()=>{path(q,'M0 '+-L+'L'+w+' -9L'+w*.55+' '+tail+'L0 '+(tail-4)+'L'+-w*.55+' '+tail+'L'+-w+' -9Z','#00000055');path(q,'M0 '+-L+'L'+w+' -10L'+w*.5+' '+tail+'L0 '+(tail-4)+'Z',D.edge);path(q,'M0 '+-L+'L'+-w+' -10L'+-w*.5+' '+tail+'L0 '+(tail-4)+'Z',D.metal)},a)
 hand(h,48,4.6,14);hand(m,66,4.2,14);group(q,0,0,1,()=>{path(q,'M-.5 -70L.5 -70L1.1 16L-1.1 16Z',D.metal);oval(q,0,14,1.9,6,D.metal)},s);circle(q,0,0,4.6,D.metal,D.edge,1);circle(q,0,0,1.8,D.edge)
}
export function dial(q,D,t=0,live=true){
 circle(q,0,0,78,'#5d6372');circle(q,0,0,76.5,grad(q,-60,-60,60,60,'#f7f9fd','#8f96a6','#e9edf5','#7b8292'));circle(q,0,0,72,'#101116')
 const g=q.createConicGradient(-PI/2,0,0),n=16;for(let i=0;i<=n;i++){const c=i%4===1||i%4===3?D.b:i%8===4||i%16===12?D.c:D.a;g.addColorStop(i/n,c)}
 circle(q,0,0,71.5,g)
 const r=q.createRadialGradient(0,0,34,0,0,72);r.addColorStop(0,D.rim+'00');r.addColorStop(.55,D.rim+(D.ink?'22':'88'));r.addColorStop(1,D.rim);circle(q,0,0,71.8,r)
 circle(q,0,0,41.5,null,'#00000026',8)
 for(let i=0;i<60;i++){const a=i*tau/60;if(i%5)stroke(q,[P(66,a),P(70.5,a)],D.metal,.8);else circle(q,...P(68.4,a),2,D.metal)}
 for(const [v,a,rr] of [['1',1,61],['2',2,60],['4',4,60],['5',5,61],['7',7,61],['8',8,60],['10',10,60],['11',11,61]]){const p=P(rr*.94,a*tau/12);numeral(q,v,p[0],p[1],14,D)}
 for(let i=0;i<12;i++){const v=i?String(i*5).padStart(2,'0'):'60';if(i===3)continue;const a=i*tau/12,p=P(41.5,a),b=i>3&&i<9?a+PI:a;numeral(q,v,p[0],p[1],5,D,b)}
 stone(q,0,-60,6.8,true,t);for(const k of [0,1]){stone(q,-66+k*8.6,0,4.4,false,t+k);stone(q,57+k*8.6-.6,0,4.4,false,t+k+2);stone(q,0,56+k*8.6,4.4,false,t+k+4)}
 shield(q,0,-30.5,.62,D);txt(q,'MARETTI',.3,-20,6,D.edge,60,'Georgia, serif');txt(q,'MARETTI',0,-20.4,6,D.metal,60,'Georgia, serif');txt(q,'QUARTZ',0,31,5,D.metal)
 box(q,17.5,-6.4,31,12.8,1,D.edge);box(q,18.6,-5.3,28.8,10.6,.6,'#f7f7f4');txt(q,'SAT',28,.4,7.2,'#15161c');txt(q,'8',42,.4,7.4,'#15161c');stroke(q,[[36.8,-5],[36.8,5]],'#777d8a',.7)
 if(live){const s=Math.floor(t)+Math.min(1,(t%1)*9),e=(t%1)<.2?.012*sin((t%1)*70)*Math.exp(-(t%1)*20):0;hands(q,D,(10+9/60)*tau/12,9*tau/60+s*tau/3600,(10+s)*tau/60+e)}
}
export function bezel(q,t=0){ // twelve cut faces round the glass; light walks over them
 circle(q,0,0,101,'#4a505e');circle(q,0,0,99.6,grad(q,-80,-90,80,90,'#ffffff','#c4cad6','#f4f6fa','#a1a8b7'))
 for(let i=0;i<12;i++){const a=i*tau/12,b=a+tau/12,m=(a+b)/2,lit=.5+.5*cos(m*2-t*1.3+.6)
  const tri=(p,c)=>{q.beginPath();p.forEach(z=>q.lineTo(...z));q.closePath();fill(q,c,'#5b616f',.5)}
  tri([P(100,a),P(79,a+.05),P(100,a+.24)],lit>.62?'#5b6170':'#22252e');tri([P(100,a+.24),P(79,a+.05),P(79,b-.1),P(100,b-.08)],lit>.8?'#ffffff':'#e3e7ee')
  tri([P(100,b-.08),P(79,b-.1),P(79,b+.05),P(100,b)],i%2?'#9aa1b0':'#c9cfda');if(lit>.86)tri([P(98,m-.05),P(80,m-.02),P(80,m+.1),P(98,m+.03)],'#ffffff')}
 circle(q,0,0,100,null,'#3b404c',1.4);circle(q,0,0,79,null,'#767d8c',1.6)
}
const steel=(q,x0,x1)=>grad(q,x0,0,x1,0,'#6f7584','#f8fafc','#ffffff','#cfd5df','#8a91a0')
export function link(q,y,h,w,gold,u=0){ // one row of the bracelet; u = 0 steel, 1 leather
 if(u<1){const x=w/2,G=gold?'#e9b23c':'#b9c0cc',c=w*.27
  box(q,-x,y,w,h-1,2,'#4a505e');box(q,-x+.6,y+.6,x-c-2.6,h-2.6,2,steel(q,-x,-c));box(q,c+2,y+.6,x-c-2.6,h-2.6,2,steel(q,c,x));box(q,-x+1,y+h*.74,x-c-3.4,h*.16,1,'#3a3f4b88');box(q,c+2.4,y+h*.74,x-c-3.4,h*.16,1,'#3a3f4b88')
  for(const s of [-1,1])box(q,s*(c+.6)-1.7,y,3.4,h-1.2,1.2,grad(q,s*c-2,0,s*c+2,0,G,'#ffffff',G),'#4a505e',.4)
  q.save();q.beginPath();q.rect(-c+1,y,c*2-2,h-1);q.clip();box(q,-c,y,c*2,h,0,'#15171d');path(q,'M'+-c+' '+y+'H'+c+'L0 '+(y+h*.36)+'Z','#eef1f6');path(q,'M'+-c+' '+(y+h*.02)+'V'+(y+h*.5)+'L0 '+y+'H'+c+'V'+(y+h*.5)+'L0 '+(y)+'Z','#f7f9fc');path(q,'M0 '+(y+h*.04)+'L'+c*.94+' '+(y+h*.5)+'L0 '+(y+h*.95)+'L'+-c*.94+' '+(y+h*.5)+'Z',grad(q,-c,0,c,0,'#7e8594','#a9b0bd','#6d7483'));q.restore()}
 if(u>0){q.save();q.globalAlpha*=u;leather(q,y,h,w);q.restore()}
}
export function leather(q,y,h,w){const x=w/2-2;box(q,-x,y-.6,x*2,h+1.2,0,grad(q,-x,0,x,0,'#3b1a10','#8a4524','#a75b30','#8a4524','#3b1a10'))
 for(const s of [-1,1])for(let i=0;i<3;i++)stroke(q,[[s*(x-4.6),y+i*h/3+1],[s*(x-4.6),y+i*h/3+h*.2]],'#f0cf9a',1.4)
 for(let i=0;i<5;i++)stroke(q,[[-x*.6+i*x*.3,y+h*(.2+(i*37%60)/100)],[-x*.6+i*x*.3+7,y+h*(.24+(i*37%60)/100)]],'#5a2a1677',1)}
export function lugs(q,s){ // s = -1 top, 1 bottom
 q.save();q.scale(1,s);path(q,'M-86 40L-67 122Q-66 128 -60 128H-50V96H50V128H60Q66 128 67 122L86 40Z','#4a505e');path(q,'M-84 42L-65.6 120Q-65 126 -60 126H-51V60Z',grad(q,-86,60,-50,90,'#8b92a1','#ffffff','#dfe4ec'));path(q,'M84 42L65.6 120Q65 126 60 126H51V60Z',grad(q,50,60,86,90,'#f4f6fa','#ffffff','#7d8493'))
 box(q,-51,60,102,46,2,grad(q,0,84,0,108,'#ffffff','#f0f3f7','#a2a9b7'),'#4a505e',1);for(const x of [-27.5,27.5])box(q,x-3,70,6,37,1,'#dde2ea','#666d7c',.7);q.restore()
}
export function crown(q,gold){box(q,97,-15,18,30,4,'#3f4450');box(q,99,-14,14,28,3,gold?grad(q,0,-14,0,14,'#8a5c10','#ffe28a','#e0a52e','#7a4e0c'):grad(q,0,-14,0,14,'#6b7281','#ffffff','#b7bdc9','#5b616f'));for(let i=0;i<6;i++)stroke(q,[[99,-11+i*4.4],[113,-11+i*4.4]],'#00000040',1)}
// static parts are painted once per colourway
const cache={}
function base(kind,strap,scale){const id=kind+strap+scale;if(cache[id])return cache[id];const c=document.createElement('canvas');c.width=250*scale;c.height=520*scale;const g=c.getContext('2d');g.scale(scale,scale);g.translate(120,260);g.lineCap=g.lineJoin='round';const D=DIAL[kind]
 if(strap!=='none'){const u=strap==='leather'?1:0;for(let i=0;i<5;i++){const y=106+i*28,w=97-i*3;link(g,y,28,w,D.gold,u);g.save();g.scale(1,-1);link(g,y,28,w,D.gold,u);g.restore()}}
 crown(g,D.gold);lugs(g,-1);lugs(g,1);return cache[id]=c}
const face0={};function faceOf(kind,scale){const id=kind+scale;if(face0[id])return face0[id];const c=document.createElement('canvas');c.width=c.height=164*scale;const g=c.getContext('2d');g.scale(scale,scale);g.translate(82,82);g.lineCap=g.lineJoin='round';dial(g,DIAL[kind],.3,false);return face0[id]=c}
export function watch(q,x,y,R,a=0,o={}){
 const {kind='red',strap='steel',t=0,detail=R>260,glint=1,ky=1}=o,D=DIAL[kind],s=R*(q.getTransform().a**2+q.getTransform().b**2)**.5/100>2.2?6:3
 group(q,x,y,R/100,()=>{
  q.scale(1,ky);const b=base(kind,strap,s);q.drawImage(b,-120,-260,250,520);bezel(q,t)
  if(detail)dial(q,D,t);else{q.drawImage(faceOf(kind,s),-82,-82,164,164);const S=Math.floor(t)+Math.min(1,(t%1)*9);hands(q,D,(10+9/60)*tau/12,9*tau/60,(10+S)*tau/60)}
  // glass
  q.save();q.beginPath();q.arc(0,0,72,0,tau);q.clip();path(q,'M-80 40L20 -80H48L-52 66Z','#ffffff1c');path(q,'M-46 74L60 -60H68L-34 80Z','#ffffff16');q.restore()
  if(glint){const k=(t*.55)%1,A=k*tau;spark(q,89*sin(A),-89*cos(A),20*sin(PI*k)**2,'#ffffff',t);const j=(t*.8+.5)%1;spark(q,0,-60,17*sin(PI*j)**4,'#ffffff',t*2)}
 },a)
}
