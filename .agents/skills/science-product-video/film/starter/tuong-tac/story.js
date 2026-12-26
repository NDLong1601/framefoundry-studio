// Căn hộ buổi sáng. Đi lấy chậu cây trên kệ, mang đến bệ cửa, kéo cửa, đặt chậu xuống đón nắng.
// Bài tập diễn, không phải phim quảng cáo. Thay đường đi, đạo cụ, động cơ và nhịp bằng mốc lời của phim.
export const DRAFT=true
import {sin,cos,PI,mix,step,group,grad,path,box,circle,oval,stroke,white} from './lab.js'
import {K,exposer} from './motion.js'
import {titles,subs} from './style.js'   // kiểu chữ, phụ đề theo film.json kieu
import {person,stance,route} from './body.js'
import {contact,carry} from './contact.js'
import {apartment,apartmentFront,windowAnchor} from './apartment.js'
import {blink,photo} from './act.js'
import {D,CAP,WORDS} from './words.js'

// Mốc mẫu theo giây của bản thử 8 giây. Cảnh thật dùng at() trong words.js.
// Hai mốc có cùng x giữ chân trên sàn trong lúc làm việc. Mọi điểm trong phòng cùng trừ scroll.
const pathX=[[-.25,1350],[1.08,855],[2.56,855],[4.04,1160],[6.79,1160],[7.72,1340]]
const hold=[.93,1.62,6.62,7.25],slide=[3.96,4.62,5.55,6.13]
export const HIT=D*5.4/8,COVER=D*.9
export function blocking(t){
 const u=t*8/D,p=route(u,pathX,{k:.58}),scroll=K(u,[0,498],[1.55,208],[2.33,225],[4.32,694],[5.36,790],[6.66,563],[8,679])
 const open=step(4.69,5.4,u),lift=step(1.71,2.36,u),put=step(5.83,6.52,u)
 // Mắt nhìn đích trước khi tay với, thân nghiêng cận lúc nhấc và đặt.
 const face=K(u,[0,-.9],[1.8,-.85],[2.48,.9],[4.92,.9],[5.69,-.82],[7.33,-.65],[7.95,0])
 const lean=p.lean+K(u,[0,0],[1.52,-.135],[2.34,0],[4,.016],[4.66,.08],[5.46,0],[6.5,-.115],[7.25,0])
 const o={...p,x:p.x-scroll,ground:1380,look:film.look,t:u,lean,auto:0,farArm:0,
  turn:.66*face,dx:face,dy:K(u,[0,.28],[1.33,.88],[2.33,.03],[4.4,.48],[5.32,.08],[6.5,.8],[7.44,.16]),
  nod:K(u,[0,0],[1.5,.7],[2.28,-.25],[4.7,.27],[5.45,-.3],[6.5,.54],[7.38,-.2]),
  tilt:K(u,[0,.01],[1.6,-.1],[2.6,.08],[4.6,.04],[5.5,-.07],[6.9,-.14],[7.9,.04]),
  joy:.22+.67*open+.1*sin(u*7),close:blink(u,2.58,.67),wave:open*.075*sin(5*u)}
 const S=stance(o),bob=12*sin(p.c*4*PI)*(p.stepPlan.weight||0)
 const pot=[mix(mix(640,p.x-195,lift),1034,put)-scroll,mix(mix(1014,866+bob+8*sin(u*4),lift),998,put)]
 const [wx,wy]=windowAnchor(open),handle=[wx-scroll,wy]
 o.left=contact(S,-1,o,u,hold,pot,{z:110})
 o.right=contact(S,1,o,u,slide,handle,{z:58})
 return {u,o,S,scroll,open,pot,handle,hold,slide}
}

// Chậu hoa là bạn diễn của bản thử. Gốc tại chỗ kẹp ngón. Khi thay bằng ảnh, đo lại đáy và mép cầm.
function flower(q,u,open){
 const e='#54324c',petal='#ffba32',wake=step(6.46,7.42,u)
 group(q,0,-43,1,()=>{
  stroke(q,[[0,2],[0,-48],[4,-111]],'#227461',10)
  for(const side of [-1,1])group(q,0,-21,side,()=>{
   path(q,'M0 0Q-62 6 -69 -48Q-6 -52 0 0','#41ba8c','#1b6a5a',4)
   stroke(q,[[-4,-4],[-48,-32]],'#c4f796',4)
  },side*.26*cos(u*3)*open,1)
  group(q,4,-103,.81+.26*wake,()=>{
   for(let i=0;i<9;i++)group(q,0,0,1,()=>oval(q,0,-44,19,32,petal,e,4),i*2*PI/9)
   circle(q,0,0,38,'#ffdf74',e,4)
   for(const x of [-15,15]){oval(q,x,-4,4,2+8*wake,e);oval(q,x*1.48,9,7,4,'#ef8676')}
   path(q,'M-10 13Q0 '+(2+27*wake)+' 10 13',null,e,4)
  },-.42*(1-wake)+.09*sin(u*6))
 },.09*sin(4*u)+open*.06*sin(7*u))
 path(q,'M-57 -36H57L45 58Q44 66 33 66H-33Q-44 66 -45 58Z',grad(q,-50,0,52,0,'#a33153','#fa6665','#ffa77b'),e,5)
 box(q,-63,-48,126,27,8,'#ff9669',e,5)
 stroke(q,[[-44,43],[44,43]],'#ffe4a0',8)
}
export function draw(q,t,clean=false){
 t=Math.max(0,Math.min(D-.001,t))
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineJoin=q.lineCap='round'
 const {o,u,scroll,open,pot:[x,y],handle}=blocking(t)
 // Thấy bàn chân khi đi. Cắt vào đúng tay đang làm việc khi người đã dừng.
 const detail=u>=1.17&&u<1.82,pick=u>=1.82&&u<2.51,pull=u>=4.26&&u<5.76
 const zoom=detail?K(u,[1.17,2.72],[1.82,3.32]):pick?K(u,[1.82,1.88],[2.51,1.58]):
  pull?K(u,[4.26,1.58],[5.1,1.82],[5.76,1.66]):K(u,[0,1.1],[1.17,1],[2.51,1.11],[3.44,1],[4.26,1.09],[5.76,1],[6.65,1.14],[7.95,1.43])
 const cx=detail?x-37:pick?K(u,[1.82,510],[2.51,547]):pull?(x+handle[0])/2-10:540
 q.save();q.translate(540,detail?960:420);q.scale(zoom,zoom);q.translate(-cx,detail?-(y-62):-420)
 apartment(q,u,scroll,{open})
 const {A}=person(q,u,o)
 A.R.fore();A.R.hand('all')
 carry(A.L,o.left,()=>group(q,x,y,1,()=>{
  if(photos.product){
   const h=Math.min(202,155*photos.product.height/photos.product.width)
   photo(q,'product',0,66-h/2,h)
  }else flower(q,u,open)
 }))
 apartmentFront(q,u,scroll,{open})
 q.restore()
 if(!clean)letters(q,t)
}
export function letters(q,t){
 titles(q,t,photos.product?[
  ['ĐẾN KỆ',282,90,white,-.2],['NHẤC LÊN',282,88,'#ffef88',D*.18],
  ['MANG ĐẾN CỬA',282,86,white,D*.32],['MỞ CỬA',282,90,'#ffef88',D*.53],
  ['ĐẶT XUỐNG',282,84,white,D*.74],['BƯỚC SANG BÊN',282,90,'#ffef88',D*.86]]:[
  ['HOA BUỒN À?',282,90,white,-.2],['ĐỂ MÌNH GIÚP!',282,88,'#ffef88',D*.18],
  ['RA CỬA SỔ NÀO',282,86,white,D*.32],['GIÓ VÀO RỒI!',282,90,'#ffef88',D*.59],
  ['THÊM CHÚT NẮNG',282,84,white,D*.74],['TƯƠI RỒI!',282,90,'#ffef88',D*.88]])
 subs(q,t,CAP,WORDS,1190)
}
export const expose=exposer(draw,letters,[[0,D]])
