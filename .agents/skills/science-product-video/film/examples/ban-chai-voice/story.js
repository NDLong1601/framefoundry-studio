// 28.wav · Nhấc vỉ, khám phá họa tiết, thử với cốc mèo, cầm điện thoại xem bản hồng đào và chạm giỏ.
import {sin,cos,PI,tau,mix,sat,step,arc,pop,ink,white,group,grad,path,box,oval,circle,stroke,shadow,spark,glow,txt,bubble} from './lab.js'
import {K,hole,exposer} from './motion.js'
import {titles,gio} from './style.js'
import {person} from './body.js'
import {carry} from './contact.js'
import {D,WORDS} from './words.js'
import {stage,WELL,UNWRAP,SPLASH} from './blocking.js'
import {bath,bathFront} from './bath.js'
import {brush,pawMark} from './brush.js'
import {detail} from './detail.js'
import {textureLabel} from './texture.js'
import {peach,inspectPrice,shelfPhone} from './peach.js'
import {cue} from './beats.js'
export const HIT=SPLASH,COVER=12.84
const rose='#fa7096',deep='#0b3150',milk='#fff6e8',gold='#ffe27b',aqua='#8afbe3'
const bg=(q,g)=>box(q,-4,-4,1088,1928,0,g)
function blister(q,name,x,y,height,angle=0){
 const im=photos[name],w=height*im.width/im.height
 group(q,x,y,1,()=>{
  q.imageSmoothingQuality='high'
  shadow(q,'#061b3966',12,5,9)
  q.drawImage(im,-w/2,-height/2,w,height)
 },angle)
}
// Bong bóng mèo bay cạnh vỉ.
function momo(q,t,x,y,k,eye,delight=false){
 group(q,x,y,k,()=>{
  const edge='#1d6173',bl=delight||cos(t*3-.4)>.979
  for(let s of [-1,1])group(q,s*60,-58,1,()=>{
   path(q,'M-38 11Q-20 -32 -4 -62Q0 -72 7 -66Q38 -23 40 20Z','#eaffff',edge,6)
   path(q,'M-22 -4L0 -46L24 -1Z','#f79dbb')
  },s*(.42+.11*sin(t*7)))
  oval(q,0,2,111,99,grad(q,0,-90,6,96,'#feffff','#ddfffa','#97e7e7','#ecdbff'),edge,6)
  oval(q,-47,-62,35,10,'#fff',null,0,-.44)
  for(const s of [-1,1]){
   const a=s*41
   if(bl)path(q,'M'+(a-17)+' 2q16 -25 34 0',null,deep,8)
   else{oval(q,a+eye*6,-3,10,17,deep);circle(q,a+eye*6-3,-10,4,'#ffffff')}
   oval(q,a*1.52,21,18,10,'#ff97a6')
   for(let j=0;j<2;j++)stroke(q,[[s*80,7+j*13],[s*123,2+j*24]],edge,4)
   group(q,s*59,77+9*sin(t*5+s),1,()=>{
    circle(q,0,0,28,milk,edge,5);pawMark(q,0,-1,.34,rose)
   },s*.35)
  }
  path(q,'M-10 6Q0 0 10 6L0 18Z','#fc7597',deep,3)
  path(q,'M-21 20Q-12 35 0 18Q12 35 21 20',null,deep,5)
  if(delight)path(q,'M-12 28Q0 60 12 28Z','#ec6486',deep,4)
 },.12*sin(5*t)+.075*eye)
}
function companion(q,{t,S}){
 // Quỹ đạo trong phòng, trừ S một lần.
 const [x,y,k]=K(t,[0,[936,802,.5]],[.6,[863,676,.63]],[1.24,[1219,642,.76]],[2.04,[1212,727,.68]],
  [2.76,[1094,600,.68]],[3.14,[1095,650,.75]],[3.41,[1168,523,.56]],[4.34,[972,835,.61]],
  [5.27,[928,710,.67]],[7.42,[480,916,.67]],[7.98,[604,814,.72]],[8.81,[1030,640,.76]],[9.29,[1395,779,.73]],
  [10.11,[1367,888,.54]],[10.79,[1360,736,.62]],[11.57,[1376,704,.59]],[14.38,[1851,862,.61]],[15.06,[1850,784,.53]],[15.68,[1934,666,.73]])
 for(let i=1;i<4;i++)bubble(q,x-S-51*i,y+16*i+24*sin(5*t+i),22/i)
 momo(q,t,x-S,y+17*sin(t*6),k*(1+.04*cos(8*t)),x-S<520?1:-1,t>10.65||arc(3.2,4.2,t)>.6)
}
function vessel(q,S,front){
 group(q,WELL-S,1030,1,()=>{
  const c='#315777'
  if(!front){
   oval(q,6,1,89,11,'#5c293344')
   oval(q,0,-114,71,14,'#326a83',c,6)
   for(let s of [-1,1])path(q,'M'+s*66+' -108l'+(-s*8)+' -46l'+(-s*36)+' 38Z',milk,c,5)
   return
  }
  path(q,'M-70 -114Q0 -91 70 -114L56 -13Q53 0 39 0H-39Q-53 0 -56 -13Z',grad(q,-58,0,77,0,'#f09b93','#fff6dd','#fffaf3','#eb955d'),c,5)
  for(let s of [-1,1]){circle(q,s*24,-65,6,c);oval(q,s*39,-48,10,5,'#ff7f98')}
  path(q,'M-15 -49Q-7 -40 0 -53Q7 -40 15 -49',null,c,4)
  stroke(q,[[-41,-18],[41,-18]],rose,4)
 })
}
function torn(q,t,pack){
 const v=t-UNWRAP;if(v<0||v>.72)return
 const [x,y]=pack,im=photos.hong
 for(const s of [-1,1])group(q,x+s*(6+490*v),y-591*v+1370*v*v,1,()=>{
  q.globalAlpha=step(.55,.18,v)
  q.beginPath();q.moveTo(0,-210)
  for(let i=0;i<11;i++)q.lineTo((i%2?9:-9),-208+i*42)
  q.lineTo(s*100,210);q.lineTo(s*100,-210);q.closePath();q.clip()
  q.drawImage(im,-86,-208,172,416)
 },s*v*3.5)
 q.save();q.globalAlpha=step(.34,0,v);glow(q,x,y,340+450*v,'#fff1bd')
 circle(q,x,y,50+840*v,null,milk,14)
 q.restore()
 for(let i=0;i<16;i++){
  const a=i*2.4,r=(231+i*14)*(1-(1-sat(v/.67))**2)
  spark(q,x+r*cos(a),y+r*sin(a)+412*v*v,28*sin(PI*v/.72),i%2?gold:white,v+i)
 }
}
// Chân đế giữ điện thoại bên rìa bồn. Mặt trước của cốc che phần cán luồn vào.
function phoneStand(q,S){
 group(q,1902-S,998,1,()=>{
  oval(q,10,2,86,13,'#1b4c6780')
  box(q,-71,-24,142,27,11,'#ffa3be',deep,4)
  box(q,-59,-36,117,22,8,'#fff8e0',deep,3)
 })
}
function inRoom(q,scene){
 const {t,S,o,b,pack,phone}=scene
 bath(q,t,S,{water:0})
 if(S>365){vessel(q,S,false);phoneStand(q,S)}
 companion(q,scene)
 const {A}=person(q,t,o)
 if(t<UNWRAP){
  A.L.fore();A.R.fore()
  const l=t>2.62,r=t>1.31
  if(l)A.L.hand('back')
  if(r)A.R.hand('back')
  blister(q,'hong',pack[0],pack[1],416,pack[2])
  A.L.hand(l?'thumb':'all');A.R.hand(r?'thumb':'all')
 }else{
  if(t<7){A.R.fore();A.R.hand('all')}
  else carry(A.R,o.right,()=>shelfPhone(q,t,phone))
  torn(q,t,pack)
  carry(A.L,o.left,()=>brush(q,...b,.48*arc(10.19,10.8,t)))
 }
 if(S>365)vessel(q,S,true)
 bathFront(q,t,S)
}
function camera({t,S,o,b,pack,tip}){
 // Cận vỉ, lùi ra đúng nhịp bước. Chuyển cỡ ngay lúc hai tay bắt đầu mở.
 if(t<.58)return [pack[0]-K(t,[0,49],[.32,20],[.58,77]),pack[1]-18,K(t,[0,2.02],[.32,1.88],[.58,1.51])]
 if(t<1.67)return [540,872,K(t,[.58,1],[1.08,1.06],[1.67,1.14])]
 if(t<2.6)return [o.x+115,K(t,[1.67,730],[2.6,694]),K(t,[1.67,1.48],[2.13,1.69],[2.6,1.43])]
 if(t<3.37)return [mix(o.x,pack[0],.6),K(t,[2.6,689],[3.19,685],[3.37,729]),K(t,[2.6,1.69],[3.14,2.04],[3.37,1.75])]
 if(t<5.48){
  const u=step(4.63,5.22,t),z=K(t,[3.37,1.31],[3.98,1.53],[4.58,1.47],[5.38,3.84])
  return [mix(o.x-105,tip[0],u),mix(713,tip[1],u),z]
 }
 if(t<cue.choose+.1)return [540,865,K(t,[7.52,1.16],[8.27,1.01],[8.96,1.08],[9.26,1.12])]
 if(t<cue.adult-.11)return [K(t,[9.26,1554],[9.61,1514],[10.21,1547])-S,804,K(t,[9.26,1.76],[9.67,2.01],[10.21,1.67])]
 const zoom=step(cue.show+.5,11.96,t)
 return [mix(o.x-37,1916-S,zoom),mix(710,785,zoom),K(t,[10.21,1.42],[10.72,1.29],[11.3,1.53],[11.93,2.4])]
}
function room(q,s){
 const [x,y,z]=camera(s)
 q.save();q.translate(540,900);q.scale(z,z);q.translate(-x,-y)
 inRoom(q,s)
 q.restore()
 const tip=[540+(s.tip[0]-x)*z,900+(s.tip[1]-y)*z]
 if(s.t<.58)trail(q,s.t)
 if(s.t>11.34)return [540+(s.phone[0]-x)*z,900+(s.phone[1]-y)*z]
 return tip
}

// Dấu chân dẫn mắt từ bong bóng mèo đến vỉ trên móc.
function trail(q,t){
 for(const [j,x,y,r] of [[0,230,873,-.54],[1,236,727,.16],[2,337,639,.51]]){
  const u=t+.08-j*.105
  const k=pop(u,.17)*step(.58,.49,t)
  if(k>0)group(q,x,y,k,()=>{
   circle(q,0,5,51,'#1b66804a')
   circle(q,0,0,51,'#fffdf1','#f9c77b',5)
   pawMark(q,0,1,.66,'#ea5288')
   spark(q,43,-36,18+5*sin(t*11),'#fff6af',t)
  },r)
 }
}
export function draw(q,t,clean=false){
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round'
 t=Math.max(0,Math.min(D-.001,t))
 if(t>=5.15&&t<7.83){
  const u=step(5.15,5.42,t)*step(7.83,7.56,t)
  if(u===1)detail(q,t)
  else{const p=room(q,stage(t));hole(q,p,1690*u**1.3,()=>detail(q,t),'#ffb6b8')}
 }else if(t>=cue.cart+.24){
  choices(q,t)
 }else if(t>=cue.cart-.02){
  const p=inspectPrice(q,t)
  hole(q,p,1800*step(cue.cart-.02,cue.cart+.24,t)**1.47,()=>choices(q,t),'#ffde99')
 }else if(t>=11.71){
  const u=step(11.71,11.93,t)
  if(u===1)inspectPrice(q,t)
  else{
   const p=room(q,stage(t))
   hole(q,p,1640*u**1.3,()=>inspectPrice(q,t),'#ffe59a')
  }
 }else room(q,stage(t))
 if(!clean)letters(q,t)
}
function choices(q,t){
 peach(q,t)
 const hop=arc(14.75,15.19,t)+arc(15.53,15.88,t)
 momo(q,t,93+7*cos(5*t),549+30*hop+11*sin(6*t),.55+.05*hop,1,hop>.3)
}
const starts=[0,cue.child,1.76,cue.unwrap,cue.brand,cue.head,cue.print,cue.close,cue.walk,cue.cat,cue.choose,cue.brush,cue.show,cue.pink,cue.price,cue.cart,cue.color,cue.count]
const captions=starts.map((a,i)=>[a,WORDS.filter(([t])=>t>=a&&t<(starts[i+1]??D)).map(w=>w[2]).join(' ')])
const topics=[
 ['CHỈ CÓ TRÊN VỈ?',295,87,gold,-.4],['CHO TRẺ CON?',295,92,milk,cue.child],
 ['MỞ THỬ NHÉ',295,89,gold,cue.unwrap],
 ['NHÌN KỸ ĐẦU CHẢI',295,78,milk,cue.head],['DẤU CHÂN MÈO',295,87,gold,cue.close-.16],
 ['HỘI MÊ MÈO',295,86,gold,cue.walk],
 ['DENCARE',295,90,gold,cue.brush],['GIÁ THAM KHẢO',295,84,milk,cue.pink-.19],
 ['CHỌN PHÂN LOẠI',295,84,gold,cue.cart],['KIỂM TRA LẠI',295,88,gold,cue.color]]
export function letters(q,t){
 group(q,496,0,.91,()=>{q.translate(-540,0);titles(q,t,topics)},0,1)
 const [a,spoken]=captions.findLast(([s])=>s<=t)
 // Hiển thị số trong câu đọc giá, giữ nguyên chữ “khoảng” và thời điểm xem.
 const v=t>=cue.price&&t<cue.cart?'Khoảng 77.000đ':spoken
 group(q,496,404,.98+.02*pop(t-a+.05,.18),()=>{
  q.font='52px Viet'
  const w=Math.min(761,q.measureText(v).width+4)
  box(q,-w/2-29,-36,w+58,84,32,'#367a9236')
  box(q,-w/2-29,-42,w+58,84,32,'#fffdf6','#91cdcc',3)
  txt(q,v,0,0,52,'#21485f',w)
 })
 if(t>=UNWRAP&&t<cue.close-.08||t>=7.74&&t<11.86){
  const ai=t>=5.57&&t<cue.close-.08
  // Giữ nhãn ra khỏi điểm tiếp xúc giữa tay, cán chải và cốc.
  const [x,y]=ai?[500,1090]:t<5.15?[700,1060]:t<9.26?[226,1070]:t<10.21?[201,616]:[545,1060]
  textureLabel(q,{x,y,ai})
 }
 group(q,80,1044,.56,()=>{q.translate(-112,-1080);gio(q,t,cue.cart+.18)})
}
export const expose=exposer(draw,letters,[[0,5.39],[7.56,11.98],[13.91,14.97]],[],[.58,1.67,2.6,3.37,5.48,6.54,9.26,10.21])
