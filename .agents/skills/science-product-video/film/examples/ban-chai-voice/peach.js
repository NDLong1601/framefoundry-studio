// Cận tay cầm điện thoại. Khi bấm giỏ, máy tiến vào chính màn hình đang xem.
import {sin,cos,mix,PI,arc,step,group,grad,path,box,oval,circle,spark,txt} from './lab.js'
import {bath} from './bath.js'
import {cue} from './beats.js'
import {drawHand,hull} from './arm.js'
import {transform} from './rig.js'
import {pawMark} from './brush.js'

const shell='#fffbe9'
function haze(q,x,y,r,c){
 const g=q.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
 circle(q,x,y,r,g)
}
function shine(q,x,y,r,a){
 haze(q,x,y,r*2,'#ffe5798a')
 spark(q,x,y,r,shell,a)
 spark(q,x,y,r*.43,'#fffdfd',a+PI*.25)
}
// Các ngón còn lại đỡ sau lưng máy. Ngón cái tì sát khung, chừa vùng nhãn.
function gripPhone(q,x,y,front=false) {
 group(q,x,y,1,()=>{
  if(!front){
   for(let i=0;i<4;i++)hull(q,[15,36+i*44],27,[-217+11*i,-106+i*48],27,'#c06358')
   for(let i=0;i<4;i++)hull(q,[15,36+i*44],22,[-217+11*i,-106+i*48],22,'#ffc396')
   oval(q,6,75,97,145,'#ffc195','#c86357',7,.05)
  }else{
   path(q,'M74 145Q99 40 48 -30L3 -123C-23 -184 -87 -164 -79 -99L-58 22Q-49 80 8 105',
    grad(q,-73,-80,60,13,'#ffd5ad','#ffc193','#ffbc92'),'#c86357',7)
   oval(q,-40,-111,22,31,'#ffe9d1','#f9ab85',3,-.26)
  }
 })
}
function bathroom(q,t){
 // Máy đứng phía vai nhân vật, vẫn thấy mép gương và bồn rửa ở hậu cảnh.
 group(q,535,955,1.65+.09*sin(t*2.1),()=>{
  q.translate(-540,-856)
  bath(q,t,1360+42*sin(t*1.8))
 })
 box(q,-4,-4,1088,1928,0,'#f2fff235')
}
// Mỗi vỉ ứng với một lựa chọn, không gán số cây cho phân loại.
function option(q,n,x,y,h,a,t,c,label,accent,v){
 const im=photos[n],w=h*im.width/im.height
 q.save()
 if(v>0){
  group(q,x,y,1,()=>{
   q.globalAlpha*=v
   const r=106,top=-h-30
   box(q,-r+5,top+9,r*2,-top+75,r,'#0648723f')
   box(q,-r,top,r*2,-top+75,r,grad(q,0,top,0,46,'#3388a6','#206d8a','#145474'),accent>.1?'#fff9be':'#91ede4',5+accent*4)
   haze(q,0,-h*.63,179,c+'70')
  })
 }
 group(q,x,y,1,()=>{
  q.imageSmoothingQuality='high'
  q.shadowColor='#24406989';q.shadowBlur=23;q.shadowOffsetY=13
  q.drawImage(im,-w/2,-h,w,h)
 },a)
 if(v>0)group(q,x,y+49,1,()=>{
  q.globalAlpha*=v
  box(q,-114,-40,228,84,37,'#0f415a69')
  box(q,-114,-46,228,84,37,c,'#fff8ec',5)
  txt(q,label,0,-4,45,'#143348',213,'Display')
  if(accent>.05)shine(q,85,-h-39,28*accent,t*.88)
 })
 q.restore()
}

// Chiếc điện thoại từ trên kệ tới tay nhân vật. Cùng một mặt máy ở trung và cận cảnh.
function device(q,t,close){
 box(q,-339,-538,678,1090,88,'#0736567a')
 box(q,-340,-550,678,1088,86,grad(q,-310,-528,295,540,'#fffce6','#fa809e','#ffab9c','#b94664'),'#613654',12)
 box(q,-321,-531,638,1050,76,'#103853')
 box(q,-301,-511,598,1008,57,grad(q,0,-515,0,486,'#e0faff','#fffbef','#ffc8cc'))
 box(q,-88,-521,176,36,26,'#103853')
 circle(q,56,-506,9,'#81b7c4')
 // Nền lặp hình vòm của gương phía sau bồn rửa.
 box(q,-275,-453,550,627,59,grad(q,-284,-437,260,168,'#74e1dc','#218ba6','#125578'))
 for(let j=0;j<7;j++)circle(q,-215+(j%2)*415+14*sin(5*t+j),-405+(j*83+41*t)%521,8+j*2,'#ffffff50')
 const v=step(cue.price-.09,cue.price+.09,t)
 const im=photos.hong,h=567+13*cos(5*t),w=h*im.width/im.height
 group(q,0,-141,1,()=>{
  q.save();q.shadowBlur=17;q.shadowColor='#14345e8d';q.shadowOffsetY=14
  q.drawImage(im,-w/2,-h/2,w,h);q.restore()
 },-.07+.07*sin(4.5*t))
 for(const [x,y] of [[182,-292],[-166,54]])shine(q,x,y,20+11*sin(t*8+x),t*.7)
 if(!close)return
 group(q,-40,261,1,()=>{
  box(q,-235,-68,470,134,41,'#fffcf2','#dc8598',4)
  if(v<.5){
   pawMark(q,-178,1,.56,'#cb3261')
   txt(q,'Dencare',29,0,75,'#912349',340,'Display')
  }else{
   txt(q,'Hồng đào',0,1,72,'#87254b',405,'Display')
  }
 })
 group(q,-211,407,1-.095*arc(14.32,14.56,t),()=>{
  box(q,-65,-61,130,122,35,'#13465d')
  path(q,'M-40 -33L-28 -33L-19 12L25 12L34 -19H-22',null,'#ffeca1',7)
  for(const x of [-12,21])circle(q,x,28,7,'#fff2bd')
 })
 for(const [i,c] of ['#fed260','#ff8aac','#8fd9f9'].entries()){
  const x=2+i*104
  circle(q,x,405,35,c,'#fffaf3',7)
  if(i===1)circle(q,x,405,45,null,'#a72859',5)
 }
}
export function shelfPhone(q,t,[x,y,a]){
 group(q,x,y,.156,()=>device(q,t,false),a)
}
// Ngón trỏ tay trái chạm giỏ trong hình minh họa, sau đó chỉ vào lựa chọn màu.
export function finger(q,t,x,y,r=.49,k=2.18){
 const [dx,dy]=transform(0,0,k,r,-34,-122)
 const X=x-dx,Y=y-dy
 group(q,X,Y,k,()=>{
  for(const [w,c] of [[31,'#c86357'],[27,'#ffc199']])hull(q,[-9,25],w+10,[-25,239],w+22,c)
  box(q,-84,131,139,255,36,grad(q,-84,0,58,0,'#ef82ad','#ffdaea','#ffa2bf'),'#b8567e',4)
  box(q,-79,151,129,14,6,'#fff1df')
 },r)
 drawHand(q,X,Y,k,-1,r,['aim','aim',1])
}
export function inspectPrice(q,t){
 bathroom(q,t)
 const x=500+13*sin(t*4),y=926+18*sin(t*3.7)+80*(1-step(11.71,12.17,t)),k=.85+.042*step(12.06,12.84,t)
 const a=.037*sin(4*t)-.038*(1-step(11.85,12.5,t))
 const [gx,gy]=transform(x,y,k,a,404,244)
 const grip=part=>gripPhone(q,gx,gy,part==='thumb')
 hull(q,[gx+8,gy+54],117,[1097,1920],174,'#c86357')
 hull(q,[gx+8,gy+54],106,[1097,1920],165,'#ffbe96')
 group(q,gx+143,gy+320,1,()=>{
  box(q,-152,0,324,652,86,grad(q,-161,0,144,0,'#ed86ad','#ffdeec','#f690b8'),'#bc537e',10)
  box(q,-141,52,302,29,16,'#fff1de')
 },-.44)
 grip('back')
 group(q,x,y,k,()=>device(q,t,true),a)
 grip('thumb')
 const [bx,by]=transform(x,y,k,a,-211,407)
 const touch=step(cue.cart-.54,cue.cart+.035,t)
 if(touch>0)finger(q,t,bx-228*(1-touch),by+741*(1-touch),.44,2.16)
 if(t>=cue.cart-.03){
   const u=step(cue.cart-.03,cue.cart+.23,t)
   circle(q,bx,by,40+152*u,null,'#fff2aa',12*(1-u))
 }
 return [bx,by]
}
export function peach(q,t){
 const s=t-cue.cart,u=step(.005,.38,s),focus=step(cue.count-.11,cue.count+.21,t)
 bathroom(q,t)
 const x=491+7*sin(3.7*t),y=1017+10*sin(4.4*t)+137*(1-u)
 const gx=x+455,gy=y+178
 hull(q,[gx,gy],105,[1111,1968],179,'#c86357')
 hull(q,[gx,gy],94,[1111,1968],170,'#ffc195')
 const grip=part=>gripPhone(q,gx,gy,part==='thumb')
 grip('back')
 group(q,x,y,1,()=>{
  box(q,-426,-678,852,1360,108,grad(q,-410,-584,426,540,'#fffce6','#fa809e','#ffab9c','#b94664'),'#613654',14)
  box(q,-402,-655,804,1310,94,'#103853')
  box(q,-378,-632,756,1260,75,grad(q,0,-515,0,486,'#d2fbf9','#fffbef','#ffc8cc'))
  box(q,-111,-647,222,46,29,'#103853')
  circle(q,65,-626,10,'#81b7c4')
  for(const [n,i,label,c] of [['xanh',1,'Xanh dương','#9bf3ff'],['vang',-1,'Vàng','#ffe692'],['hong',0,'Hồng đào','#ffc5d8']]){
   const accent=i===0?step(cue.color-.18,cue.color+.15,t):0
   const xx=i*(215+26*u),yy=i===0?-48-20*accent:-16
   const h=(i===0?421:374)+accent*6+4*sin(3*t+i)
   option(q,n,xx,yy,h,.028*cos(4*t+i),t,c,label,accent,1)
  }
  group(q,-31,180,1,()=>{
   box(q,-278,-61,556,122,48,focus>.55?'#fff3b0':'#fffcf6','#c25378',6)
   txt(q,'Số cây',-74,0,63,'#873456',281,'Display')
   group(q,145,-7,1+.15*arc(cue.count,cue.count+.53,t),()=>{
    circle(q,0,0,27,'#c5ffff','#085270',8)
    path(q,'M20 20L39 39',null,'#085270',12)
   })
  })
  // Ba chấm lấy màu theo ảnh shop.
  for(const [i,c] of ['#ffcb5b','#ff78a2','#77ccef'].entries()){
   const xx=(i-1)*152
   circle(q,xx,369,50,c,'#fffaf3',10)
   if(i===1)circle(q,xx,369,67,null,'#a72859',6)
  }
  box(q,-124,576,248,13,9,'#712848')
 })
 grip('thumb')
 const aim=step(.18,1.05,s)
 const px=x+mix(-192,0,aim)+135*focus,py=y+mix(370,94,aim)-26*arc(.98,1.48,s)+136*focus-22*arc(1.92,2.36,s)+341*step(2.52,2.96,s)
 finger(q,t,px,py,.23+.14*sin(3*s))
}
