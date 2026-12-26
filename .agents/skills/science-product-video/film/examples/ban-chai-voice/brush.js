// Bàn chải và dấu chân của bản gốc, giữ đúng màu và tỉ lệ khi dùng trong cảnh mới.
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
  // Xoay quanh trục cán. Độ rộng mặt chải và chiều dài sợi nhìn nghiêng
  // là hai hình chiếu của cùng một góc, không thay hình trong một khung.
  const turn=sat(side)*PI/2,front=cos(turn),depth=sin(turn)
  if(front>.01)group(q,12*depth,196,front,()=>pawMark(q,0,0,.42,'#ff5f94'),0,1)
  if(depth>.01){
   const w=Math.hypot(34*depth,106*front),y=HEAD-82+4*depth,h=164+6*depth
   box(q,-w/2-2*depth,y,w,h,w/2-2,'#7a2450')
   box(q,-w/2+6-4*depth,y+4,w-12,h-8,w/2-6,'#fff4f8')
   for(let i=0;i<9;i++){
    const rim=36*front*Math.sqrt(1-((i-4)/5)**2)
    box(q,12*depth-rim,HEAD-66+i*16,46*depth+2*rim,13,5,i>2&&i<7?'#ff7fab':'#ffffff','#d487a6',2)
   }
  }
  if(front>.01)group(q,58*depth,HEAD,front,()=>{
   oval(q,0,0,53,82,'#7a2450')
   oval(q,0,0,47,76,grad(q,-47,0,47,0,'#ffffff','#ffeef4','#f4c4d6'))
   const r=rng(5)
   for(let i=0;i<46;i++){const A=i*2.4,R=Math.sqrt(i/46);circle(q,R*37*cos(A),R*62*sin(A),5.4,i%2?'#ffffff':'#ffe3ec','#f0b8cc',1.2)}
   pawMark(q,0,2,.72,'#ff5f94')
  },0,1)
 },a)
}
