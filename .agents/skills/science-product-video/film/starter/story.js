// Khung khởi đầu, chưa phải phim. Nó chỉ ra chỗ đặt từng thứ: diễn, tay, máy, sân khấu, cú nhấn, chữ, nhoè chuyển động.
// Vẽ lại bối cảnh và từng cảnh theo đúng lời đọc, rồi xoá dòng DRAFT. film.py không cho giao khi còn dòng này.
export const DRAFT=true
import {ink,white,mint,sin,cos,PI,sat,mix,step,arc,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,spark} from './lab.js'
import {actor} from './rig.js'
import {K,G,show,thump,fall,squash,look,project,dive,headPt,hole,head,tagline,drawn,pin,captions,cart,exposer,landing,speed} from './motion.js'
import {D,CAP,PAUSES,at} from './words.js'
const COUNTER=1335
// ---------- mốc: lấy từ lời bằng at('cụm từ'), đừng gõ số ước chừng
const rest=PAUSES.filter(([a,b])=>b-a>=.2&&a>D*.3&&a<D*.75).sort((x,y)=>y[1]-y[0]-x[1]+x[0])
export const HIT=rest.length?rest[0][0]+.06:D*.5   // cú nhấn lớn rơi vào khoảng nghỉ của giọng
const END=D-3.2                                    // cảnh mời bấm giỏ
// ---------- diễn: mắt đi trước, đầu theo sau, thân theo cuối
export function pose(t){
 const b=sin(t*2.6),h=HIT,e=END
 return {k:.92,look:film.look,                    // vai và phong cách, film.py cast đã chọn; đổi trang phục giữa phim thì đổi mã ở đây
  x:540+K(t,[0,24],[2,-10],[h-.4,0],[h,-10],[h+.18,-150],[h+1,-140],[D,-140]),
  y:800+6*b+K(t,[0,0],[h-.3,10],[h,4],[h+.12,-44],[h+.32,14],[h+.5,0],[D,0]),
  lean:K(t,[0,-.03],[2,.04],[h,0],[h+.1,-.1],[h+.5,.03],[D,0]),
  turn:K(t,[0,-.4],[1.5,.3],[h-.3,.1],[h,.6],[e,.5],[e+.5,-.4],[D,0]),
  nod:K(t,[0,.1],[1.5,.3],[h-.35,-.5],[h,-.4],[h+.15,.5],[h+.8,0],[e+.5,.5],[D,.2]),
  tilt:K(t,[0,-.05],[2,.06],[h,0],[h+.12,-.12],[h+.7,.05],[D,-.03])+.012*b,
  dx:K(t,[0,-.6],[1.2,.5],[h-.4,.2],[h-.1,.8],[e,.8],[e+.35,-.8],[D-.6,0]),
  dy:K(t,[0,.2],[1.2,.6],[h-.4,-.8],[h,-.9],[h+.12,.8],[h+.8,.2],[e+.35,.8],[D-.6,0]),
  frown:K(t,[0,.2],[1.5,.7],[h-.2,.5],[h,0]),
  startle:K(t,[h-.1,0],[h+.08,1],[h+.35,.7],[h+.7,0]),
  joy:K(t,[h+.5,0],[h+.9,1],[D,1])}
}
// ---------- tay: đích là lòng bàn tay trên sân khấu; khuỷu và cổ tay do arm.js tính
const REST=[[362,1296,170],[718,1296,170]]
export function limbs(t,o){
 const h=HIT,e=END,L=K(t,[h,REST[0]],[h+.16,[200,1080,130]],[h+.45,[210,1100,140]],[h+.9,REST[0]])
 const R=K(t,[h,[600,1296,170]],[h+.16,[576,1086,170]],[h+.45,[572,1100,170]],[h+.9,[590,1296,170]],[e+.2,[590,1296,170]],[e+.65,[296,1206,250]],[D,[300,1202,250]])
 const out=K(t,[h,0],[h+.16,1],[h+.45,1],[h+.9,0])
 return {left:{x:L[0],y:L[1],z:L[2],pose:G(t,[-1,'rest'],[h,'open',.12],[h+.6,'rest',.3]),angle:-.3*out,aim:1,lock:0,grip:0,pole:[-.75-.25*out,.75-.3*out,-.25]},
  right:{x:R[0],y:R[1],z:R[2],pose:G(t,[-1,'rest'],[h,'open',.12],[h+.6,'rest',.3],[e+.35,'aim',.22]),angle:K(t,[h,0],[h+.16,.3],[h+.9,0],[e+.2,0],[e+.65,-2.1],[D,-2.1]),aim:1,lock:0,grip:0,
   pole:K(t,[h,[.75,.75,-.25]],[h+.16,[1,.45,-.2]],[h+.9,[.75,.75,-.25]],[e+.2,[.75,.75,-.25]],[e+.6,[.9,-.35,.1]])}}
}
// ---------- máy: tiến vào khi có gì để nhìn, rung khi có gì rơi
export function camera(t){
 const c=K(t,[0,[0,30,.1]],[HIT*.6,[0,-30,.24]],[HIT-.3,[0,-20,.02]],[HIT,[0,0,.0]],[HIT+.14,[50,70,.14]],[HIT+.8,[20,0,.04]],[D,[10,-10,.06]])
 return {x:c[0]+6*sin(t*.9),y:c[1]+5*sin(t*1.23)+thump(t,HIT,38),z:Math.exp(c[2]),r:.007*sin(t*1.1)}
}
// ---------- sân khấu: một nơi chốn thật của câu chuyện, vẽ tới tận mép khung ở mọi lớp
const wall=(q,t)=>box(q,-900,-900,2900,3700,0,grad(q,0,0,0,1700,'#2b2266','#6d3f86','#e08a72'))
const back=(q,t)=>{box(q,560,330,420,520,30,'#1d1850');box(q,580,350,380,480,20,grad(q,0,350,0,830,'#ffcf7a','#ff8f6b'));for(const x of [770])box(q,x-6,350,12,480,0,'#1d1850')}
const table=(q,t)=>{box(q,-900,COUNTER,2900,1700,0,grad(q,0,COUNTER,0,2100,'#ffb877','#c9655a','#5a2a5e'));box(q,-900,COUNTER-8,2900,16,0,'#ffe0a8')}
function product(q,t){
 const im=photos.product,H=430,W=H*im.width/im.height,X=790,y=COUNTER+8-fall(t,HIT),v=t-HIT,s=squash(t,HIT)
 if(v<-.3)return;if(v>-.1)oval(q,X,COUNTER+12,190*sat(1+v*6),18,'#2a103a66');speed(q,X,y,v);landing(q,X,COUNTER+14,v)
 q.save();q.translate(X,y);q.scale(1+s,1-s);shadow(q,'#0a073099',26,6,14);q.drawImage(im,-W/2,-H,W,H);q.restore()
 if(v>0&&v<.7){const r=rng(31),e=1-(1-sat(v/.6))**3;for(let i=0;i<13;i++){const a=-PI*(.04+.92*i/12),R=170+230*r();q.globalAlpha=step(.68,.4,v);spark(q,X+cos(a)*R*e*1.25,COUNTER+sin(a)*R*e,30,['#fff8e9','#ffd54f','#ff8a8a'][i%3],v*5+i);q.globalAlpha=1}}
}
export function hall(q,t){
 const cam=camera(t),o=pose(t),l=limbs(t,o)
 look(q,cam,.35,()=>wall(q,t));look(q,cam,.6,()=>back(q,t))
 look(q,cam,1,()=>{const arms=actor(q,t,{...o,...l});table(q,t);for(const a of [arms.L,arms.R]){a.fore();a.hand('all')}product(q,t)})  // cầm vật: fore, hand('palm'), vật, hand('fingers')
}
// ---------- chữ: tiêu đề ngắn trên đầu, nhãn chỉ đúng vật, phụ đề ở y 1500
function signs(q,t){cart(q,t,END+.4)}
export const letters=(q,t)=>{signs(q,t);captions(q,t,CAP)}
export function draw(q,t,clean=false){
 t=Math.max(0,Math.min(D-.001,t));q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round'
 hall(q,t)
 if(!clean)letters(q,t)
}
export const COVER=HIT+.9
// nhoè: cả phim 4 mẫu, 12 mẫu ở đoạn thật nhanh. Đoạn đứng yên nên bỏ ra khỏi danh sách để dựng nhanh hơn.
export const expose=exposer(draw,letters,[[0,D]],[[HIT-.3,HIT+.5]])
