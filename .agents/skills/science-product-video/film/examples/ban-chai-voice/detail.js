// Đầu chải hồng đào, gốc ở giữa dấu chân. Trục cán và chân lông lệch khỏi
// mặt lông khi nghiêng. Tất cả các sợi và điểm bắt sáng cố định theo vật.
import {sin,cos,PI,tau,step,rng,group,grad,path,box,oval,circle,glow,spark,bubble,stroke,txt} from './lab.js'
import {K} from './motion.js'
import {cue} from './beats.js'
import {showTexture} from './texture.js'

function pool(q,t){
 box(q,-8,-8,1096,1936,0,grad(q,140,0,800,1990,'#dbfaff','#75dedc','#81d4ef','#ffeabf'))
 glow(q,430+200*sin(t*1.7),820,890,'#9bffdf9c')
 glow(q,930,1260+90*sin(t*3),620,'#8bcbff6b')
 glow(q,15,330,580,'#81f0ec49')
 const r=rng(749)
 for(let i=0;i<34;i++){
  const x=r()*1180-50+55*sin(i+t),y=(r()*2300+2400-t*134)%2300-170
  circle(q,x,y,10+82*r(),i%3?'#a4fff611':'#e4edff16')
 }
 // Gợn nước đi qua phía sau đầu chải, viền sáng chạy dọc từng vòng.
 group(q,496,849,1,()=>{
  for(let j=0;j<5;j++){
   const v=((t*.37+j/5)%1),rad=194+v*974
   q.globalAlpha*=sin(v*PI)
   for(const [gap,c,w] of [[0,'#0a384436',28],[16,'#78fff872',6],[28,'#d4fffa36',2]]){
    q.beginPath()
    for(let i=0;i<=128;i++){
     const a=i*tau/128,d=rad+gap+9*sin(a*5+t*3+j)+6*sin(a*3-t*5)
     q.lineTo(d*cos(a),d*sin(a))
    }
    q.strokeStyle=c;q.lineWidth=w;q.stroke()
   }
   for(let i=0;i<4;i++){
    const a=t*.26+i*1.57+j*2.1,h=.1+.06*sin(j+i+t*4)
    q.beginPath();q.arc(0,0,rad+16,a,a+h);q.strokeStyle='#baffe9c7';q.lineWidth=6;q.stroke()
   }
   q.globalAlpha=1
  }
 },-.34,.81)
 for(let i=0;i<24;i++){
  const x=r()*1170-50+23*sin(4*t+i),y=(r()*2230+2300-t*(170+90*r()))%2230-100
  bubble(q,x,y,8+r()**3*55)
 }
}

const skull='M0 -481C206 -481 320 -279 320 -32C320 149 268 330 145 425Q86 476 0 476Q-86 476 -145 425C-268 330 -320 149 -320 -32C-320 -279 -206 -481 0 -481Z'
const neck='M-163 394C-108 485 -88 532 -84 658L-103 1700H103L84 658C88 532 108 485 163 394Z'
function plastic(q,x,y){
 group(q,x*1.17,y*1.17,1,()=>{
  path(q,neck,grad(q,-125,0,119,0,'#cd5184','#ffbad2','#fff9f5','#ffd7df','#f591b0','#aa416c'),'#762c57',8)
  q.save();q.clip(new Path2D(neck))
  path(q,'M-66 473Q-33 506 -34 682L-42 1598',null,'#fffdfacf',16)
  path(q,'M0 479V1400',null,'#ff9fbb66',9)
  q.restore()
  path(q,skull,grad(q,-316,-210,280,400,'#fff4fa','#f781ab','#b5396e'),'#762c57',10)
 })
 group(q,x,y,1,()=>{
  path(q,skull,grad(q,-300,-377,280,367,'#fffef4','#fff7f2','#ffd2df','#ffdce5','#ed87a6'),'#fff0f5',7)
  path(q,'M-277 -196Q-195 -465 24 -456',null,'#ffffffed',17)
  path(q,'M192 334Q277 240 294 94',null,'#f1759a',13)
  group(q,0,-8,.918,()=>path(q,skull,'#db8ca7','#ffa3c7',9))
 })
}

// Dải lông ở mép lộ chiều dài từng sợi. Đầu mỗi sợi là một nét ngắn có hướng riêng.
const print='M0 -13C51 -13 68 29 103 62C144 101 160 147 133 183C99 229 50 201 0 201C-50 201 -99 229 -133 183C-160 147 -144 101 -103 62C-68 29 -51 -13 0 -13Z'
const toes=[[-172,-53,42,65,-.43],[-65,-148,46,73,-.14],[65,-148,46,73,.14],[172,-53,42,65,.43]]
function pawShape(){
 const p=new Path2D(print)
 for(const [x,y,a,b,rot] of toes){p.moveTo(x+a*cos(rot),y+a*sin(rot));p.ellipse(x,y,a,b,rot,0,tau);p.closePath()}
 return p
}
let texture
function fibers(){
 const r=rng(5280),lines=Array.from({length:6},()=>new Path2D()),rim=[]
 for(let j=-55;j<56;j++)for(let i=-37;i<=37;i++){
  const x=8*i+8*r()-4,y=j*8+r()*8-4
  if((x/(263-.00029*y*y-.032*y))**2+(y/410)**2>1)continue
  const a=Math.atan2(y*.7,x)+.85*(r()-.5)
  const d=2+8*r(),p=lines[Math.floor(r()*6)]
  p.moveTo(x,y);p.quadraticCurveTo(x+cos(a+.32)*d*.5,y+sin(a+.32)*d*.5,x+cos(a)*d,y+sin(a)*d)
 }
 for(let i=0;i<400;i++){
  const a=tau*i/400,h=1.2+3*r()
  rim.push([266*cos(a)-6*sin(a*2),414*sin(a),h,r()>.5?'#fffcfacc':'#e8c6d4ab'])
 }
 return {lines,rim,mark:pawShape(),top:new Path2D(skull)}
}
function fluff(q,lines,pink){
 const colors=pink?['#ffd6bd97','#f8868b99','#ffe0cfb2','#dc426279','#ffe3cccf','#c2325948']:['#ffffff','#f4cdd855','#ffffff','#adc9df61','#fffffa','#f2aec350']
 lines.forEach((l,i)=>{q.strokeStyle=colors[i];q.lineWidth=i%2?2.1:3.7;q.stroke(l)})
}
// Kết cấu tĩnh ở mật độ cao hơn cỡ cận nhất. Cạnh lông, gá nhựa và phản chiếu
// vẫn tính riêng từng khung, kể cả giữa hai lần lấy mẫu nhoè chuyển động.
function tuftSurface(){
 const {top,mark,rim,lines}=fibers()
 const canvas=new OffscreenCanvas(1120,1720),q=canvas.getContext('2d')
 q.scale(2,2);q.translate(280,430);q.lineCap=q.lineJoin='round'
 group(q,0,0,.852,()=>{q.fillStyle=grad(q,-260,-350,220,355,'#d9edf4','#ffffff','#fff5f5','#e1d3e8');q.fill(top)})
 q.save();q.scale(.852,.852);q.clip(top);q.scale(1/.852,1/.852)
 fluff(q,lines,false)
 q.restore()
 q.save()
 q.strokeStyle='#fcb6c788';q.lineWidth=13;q.stroke(mark)
 q.fillStyle=grad(q,-120,-215,96,211,'#ffad92','#ff7291','#fa5c7f','#e44472')
 q.fill(mark)
 q.clip(mark)
 fluff(q,lines,true)
 q.strokeStyle='#c63e6085';q.lineWidth=8;q.stroke(mark)
 q.translate(0,9);q.strokeStyle='#ffd8bfac';q.lineWidth=8;q.stroke(mark)
 q.restore()
 return {top,rim,canvas}
}
function head(q,t,dx,dy){
 texture??=tuftSurface()
 const {top,rim,canvas}=texture
 plastic(q,dx,dy)
 for(const [x,y,w,c] of rim){
  q.beginPath();q.moveTo(x*.94+dx,y*.95+dy)
  q.quadraticCurveTo(x+dx*.48,y+dy*.51,x*1.025,y*1.025)
  q.strokeStyle=c;q.lineWidth=w+2;q.stroke()
 }
 q.drawImage(canvas,-280,-430,560,860)
 // Vệt sáng xiên quét qua lớp lông.
 group(q,0,0,.85,()=>{
  q.clip(top)
  const k=K(t,[5.15,-590],[5.79,500],[6.36,686],[7.58,-625])
  box(q,-340,-520,680,1040,0,grad(q,k-95,-42,k+115,38,'#ffffff00','#fffbdc18','#fff9dd62','#fffff622','#ffffff00'))
 })
 for(const [a,x,y,size] of [[5.46,-229,-181,46],[5.99,192,-211,26],[6.24,203,215,36],[6.73,-112,-204,30],[7.18,151,128,43],[7.44,-126,152,31]]){
  const v=(t-a)/.47
  if(v>0&&v<1){
   const r=size*sin(v*PI)
   const g=q.createRadialGradient(x,y,0,x,y,1.8*r)
   g.addColorStop(0,'#ffce57fa');g.addColorStop(1,'#ffb94300')
   circle(q,x,y,1.8*r,g);spark(q,x,y,r,'#fffefc',.47*v-.2)
  }
 }
}

// Mốc phóng nối từ mặt đầu chải đang xoay sang ảnh cận.
function macro(q,t){
 const u=step(5.69,6.47,t),push=step(6.56,7.76,t)
 const w=894+72*u+46*push,h=w*1.5,x=536-56*u+35*push,y=803+15*sin(t*3.9)+4*push
 q.save()
 pool(q,t-5.15)
 // Kính theo đầu chải. Giới hạn khung nhìn ở phần họa tiết, không để lộ mép ảnh.
 const X=500+12*sin(3*t),Y=823+7*cos(4*t),R=340+16*u+6*push
 group(q,X,Y,1,()=>{
  path(q,'M177 260L259 190L586 702Q621 782 524 807Q486 816 456 762Z',
   grad(q,215,406,423,277,'#307390','#195b78','#3e9fa4','#98ffe6'),'#165071',10)
  group(q,265,364,1,()=>{
   box(q,-68,-77,136,154,20,grad(q,-75,0,64,0,'#da915f','#fff3af','#fffdef','#f5af80'),'#b97655',6)
   box(q,-65,-50,130,9,4,'#b764534d')
   box(q,-65,48,130,7,3,'#b764534d')
  },-.58)
  circle(q,9,19,R+36,'#30628155')
  circle(q,0,0,R+34,grad(q,-283,-239,250,234,'#fff9da','#ffae8d','#ffe79c','#fffef6','#ed9b68'),'#b76a44',5)
  circle(q,0,0,R+12,'#fff9e9','#2a7392',5)
 })
 q.save()
 q.beginPath();q.arc(X,Y,R,0,tau);q.clip()
 const top=y-h*.398
 showTexture(q,'chan-meo',{x,y:top+h/2,w,h})
 q.restore()
 q.beginPath();q.arc(X,Y,R+22,-2.64,-1.88);q.lineWidth=9;q.strokeStyle='#fffbeb';q.stroke()
 spark(q,X+R*.78,Y-R*.72,24+15*sin(9*t),'#fffde2',t*.6)
 // Bong bóng ở lớp gần và điểm sáng lần lượt dẫn mắt theo dấu chân.
 for(let i=0;i<13;i++){
  const r=15+(i*23)%42,a=.55*i+2.21*t
  const X=i%2?949+81*cos(a):73+84*sin(a),Y=1880-((236*i+(t-5)*197)%2070)
  bubble(q,X,Y,r)
 }
 for(const [a,X,Y] of [[5.70,.327,.353],[5.92,.4,.265],[6.14,.582,.265],[6.36,.675,.352],[6.73,.34,.493],[7.09,.58,.43],[7.35,.65,.49]]){
  const k=(t-a)/.44
  if(k>0&&k<1){
   const X0=x+w*(X-.5),Y0=top+Y*h
   if(a<6.4){
    q.save();q.globalAlpha*=sin(PI*k)
    q.beginPath();q.ellipse(X0,Y0,w*(.059+.024*k),h*(.056+.021*k),(X-.5)*1.85,-PI*.5,tau*step(0,.68,k)-PI*.5)
    q.lineWidth=8;q.strokeStyle='#e07c83aa';q.stroke()
    q.lineWidth=4;q.strokeStyle='#fff8bd';q.stroke()
    q.restore()
   }
   spark(q,X0,Y0,37*sin(k*PI),'#fffff4',k*.55)
  }
 }
 q.restore()
}
// Đến “quay sát”, kính lúp chỉ lấy mẫu trên ảnh vỉ do người dùng cung cấp.
function original(q,t){
 const u=step(cue.close-.12,cue.walk-.2,t),im=photos.hong
 pool(q,t-5.15)
 const x=285+14*cos(4*t),y=910+12*sin(4*t),h=763+42*u,w=h*im.width/im.height
 const hx=x,hy=y-h/2+94*h/im.height
 const ox=666+7*sin(t*4),oy=792+13*sin(4*t),r=166+11*u
 group(q,x,y,1,()=>{
  q.shadowBlur=22;q.shadowOffsetY=10;q.shadowColor='#073d6288'
  q.drawImage(im,-w/2,-h/2,w,h)
 })
 circle(q,hx,hy,43+6*u,null,'#9b1944',5)
 circle(q,hx,hy,48+6*u,null,'#fff8c9',4)
 stroke(q,[[hx+49,hy],[ox-136,oy-43]],'#fff4c8',7)
 group(q,ox,oy,1,()=>{
  group(q,0,0,1,()=>{
   box(q,-32,r-5,64,324,28,grad(q,-35,0,35,0,'#164f6b','#398398','#134967'),'#153c55',5)
   box(q,-41,r,82,74,12,'#ffd399','#b66856',4)
  },-.58)
  circle(q,0,0,r+20,'#fff4c8','#ad6a59',5)
  circle(q,0,0,r+7,'#14465f')
  q.save();q.beginPath();q.arc(0,0,r,0,Math.PI*2);q.clip()
  const sz=91-8*u
  q.drawImage(im,91-sz/2,94-sz/2,sz,sz,-r,-r,r*2,r*2)
  q.restore()
  spark(q,-.61*r,-.82*r,24+10*sin(t*8),'#fffbd6',t)
 })
 box(q,486,1003,333,72,36,'#fffdf6','#298492',3)
 txt(q,'Ảnh của shop',652,1040,42,'#174963',300)
}
export function detail(q,t){
 if(t>=cue.close-.1)return original(q,t)
 if(t>=5.85)return macro(q,t)
 q.save();q.lineCap=q.lineJoin='round'
 pool(q,t-5.15)
 const [z,roll,tilt,pitch]=K(t,[5.15,[.73,-.34,.47,.25]],[5.79,[.97,-.15,.08,.1]],[6.28,[1.09,.035,-.11,.07]],[6.62,[1.16,.085,-.085,.04]],[7.28,[1.48,-.043,.03,-.028]],[7.85,[1.55,-.084,.094,.02]])
 group(q,504+14*sin(3*t),815+11*sin(4*t),z,()=>{
  q.scale(cos(tilt),cos(pitch))
  head(q,t,-249*sin(tilt),247*sin(pitch))
 },roll)
 q.restore()
 if(t>5.57){
  const r=step(5.57,5.85,t)**1.4*1320
  q.save();circle(q,496,835,r+14,'#fff4c5')
  q.beginPath();q.arc(496,835,r,0,tau);q.clip();macro(q,t);q.restore()
 }
}
