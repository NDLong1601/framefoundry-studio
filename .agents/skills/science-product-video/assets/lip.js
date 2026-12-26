// Local coordinates: mouth corners ±300, seam y=0. The same creases survive every pass.
import {group,oval,path,grad,step,sin,cos,PI,rng,stroke,spark} from './lab.js'
const upper='M-300 0 C-171 -31 -121 -156 -39 -111 Q0 -92 39 -111 C118 -153 181 -29 300 0 Q155 1 57 -6 Q0 14 -57 -6 Q-161 2 -300 0Z'
const lower='M-300 0 Q-161 2 -57 -6 Q0 14 57 -6 Q155 1 300 0 C206 26 214 134 18 144 C-190 155 -214 57 -300 0Z'
const seam='M-299 0 Q-180 7 -65 -7 Q0 10 65 -7 Q174 5 299 0 Q149 9 63 4 Q0 25 -63 4 Q-193 10 -299 0Z'
const lipPath=new Path2D(upper+' '+lower)
export const rose='#c03b66',apricot='#df694f',tea='#a7463c'
// Replay contact from normalized time. One lower sweep, lift, two upper arcs.
// Rebuilding a short footprint list makes random access and parallel rendering identical.
const tracks=[
 [0,.41,-266,265,1],
 [.51,.71,254,0,-1],
 [.71,.92,0,-254,-1]
]
function sample(track,f){
 const [,,a,b,side]=track
 const x=a+(b-a)*f,v=Math.abs(x)/270
 const y=side>0?70-54*v*v:-46-14*sin(PI*v)+35*v*v
 return {x,y,side}
}
export function strokeAt(u,contact=.15){
 const z=(u-contact)/(1-contact),marks=[new Path2D(),new Path2D()]
 let tip
 for(const track of tracks){
  const [start,end]=track
  if(z<start)break
  const f=step(start,end,z),last=sample(track,f)
  const count=Math.ceil(48*f)
  const area=marks[last.side>0?0:1]
  for(let i=0;i<=count;i++){
   const {x,y}=sample(track,Math.min(f,i/48))
   const ry=(last.side>0?79:69)*(1-.67*(x/276)**2)
   area.moveTo(x+37,y);area.ellipse(x,y,37,ry,0,0,2*PI)
  }
  tip=last
 }
 if(z<0){tip=sample(tracks[0],0);tip.y+=380*step(0,contact,contact-u)}
 if(z>.41&&z<.51){
  const f=step(.41,.51,z)
  tip.x+=105*sin(PI*f);tip.y+=(-14-tip.y)*f
 }
 if(z>.92){const f=step(.92,1,z);tip.y-=286*f;tip.x-=164*f}
 return {tip,marks,down:tracks.some(([a,b])=>z>=a&&z<=b)}
}
export function imprint(q,x,y,k,alpha,t){
 group(q,x,y,k,()=>{
  q.clip(lipPath)
  const r=rng(316)
  q.globalAlpha=.16*alpha
  q.fillStyle='#b73c4e';q.fill(lipPath)
  for(let i=-290;i<290;i+=3){
   q.globalAlpha=alpha*(.13+.27*r())
   const d=16+28*r()
   stroke(q,[[i,-95+r()*83],[i+2,-9],[i+3,d+r()*53]],'#992f49',3+r()*4)
  }
 },.075,k*.66)
}

export function lacquer(q,x,y,k,t,{color=rose,wet=.7,dry=0,strokeMask=null,split=null,press=0,lick=0,smile=0}={}){
 group(q,x,y,k,()=>{
  oval(q,0,112,151,34,'#88322e22')
  const paint=c=>{
   path(q,upper,grad(q,0,-131,0,0,'#ef887d',c,c,'#662038'))
   path(q,lower,grad(q,0,0,0,145,'#762037',c,c,'#f28277'))
  }
  paint('#b76b69')
  function coated(draw){
   if(!strokeMask){draw();return}
   for(const [i,outline] of [lower,upper].entries()){
    q.save();q.clip(new Path2D(outline));q.clip(strokeMask.marks[i]);draw();q.restore()
   }
  }
  coated(()=>{
   paint(color)
   if(split){
    q.save();q.beginPath();q.rect(split.x,-160,621,320);q.clip()
    paint(split.color);q.restore()
   }
  })
  q.save();q.clip(lipPath)
  const rand=rng(962),flake=rng(73)
  for(let i=0;i<84;i++){
   const xx=(rand()-.5)*540, dir=i%3?-1:1
   const yy=dir*(9+rand()*38), length=dir*(26+rand()*94)
   const dx=xx*.12+rand()*12-6
   const d='M'+xx+' '+yy+'q'+(dx-10)+' '+length*.26+' '+(dx+1)+' '+length*.53+'t'+(-dx*.47+5)+' '+length*.48
   q.globalAlpha=(.06+dry*.43)*(.18+rand())
   path(q,d,null,'#58162a',.65+rand()*(1+dry*3))
   group(q,2,0,1,()=>path(q,d,null,'#ffd9b3',1.35))
   if(dry>0&&i%3===0){
    const w=2+flake()*7,h=flake()*15+3
    group(q,xx+dx,yy+length*.55,dry,()=>{
     q.globalAlpha=.38*dry
     path(q,'M0 0q'+w+' '+h*.3+' 1 '+h+'Q-4 6 0 0','#ffdfbb')
     path(q,'M-1 0q-4 6 1 '+h,null,'#782033',1.2)
    },flake()-.5)
   }
  }
  q.globalAlpha=1
  if(wet>0)coated(()=>{
   const dx=sin(3.2*t)*36
   q.globalAlpha=wet
   const gl=grad(q,0,41,0,116,'#ffb0a300','#ffd4bd99','#fff3eb00')
   oval(q,dx,70,211,44,gl)
   group(q,dx,0,1,()=>{
    path(q,'M-175 45Q-149 70 -82 66T-25 77Q-118 98 -175 45','#fff8e4da')
    path(q,'M-6 73Q69 71 124 50Q109 76 22 81Z','#fffdf3')
    path(q,'M-145 -66 Q-83 -126 -35 -100Q-79 -109 -145 -66','#ffe7cbcc')
    for(let j=0;j<31;j++){
     const u=rand()*320-160
     oval(q,u,63+rand()*28-u*u*.00095,rand()*4+1,rand()*4+1,'#fff9ecbb')
    }
   })
   spark(q,116+dx,53,16+sin(t*8)*8,'#fffde6')
  })
  q.restore()
  path(q,seam,'#561529')
  if(lick>0)oval(q,70*lick,10,71*lick,44*lick,'#ed817c','#9e343c',3)
  if(smile)for(const a of [-1,1])path(q,'M'+a*271+' 0q'+a*39+' -2 '+a*48+' '+(-48*smile),null,'#652236',9)
 },0,k*(1-.72*press))
}

export function brush(q,edge,y,k,shade,down){
 // Keep the hand outside the close-up. Compress the flocked tip at contact.
 const h=down?.82:1
 group(q,edge,y,k,()=>{
  q.translate(-30,0)
  stroke(q,[[71,0],[590,0]],'#8b4354',29)
  stroke(q,[[70,-4],[585,-4]],'#fff0dd',19)
  path(q,'M-15 6 C-26 -8 -3 -22 34 -23L76 -14L89 6Q12 41 -15 6Z',grad(q,0,-26,0,27,'#ffd4c5',shade,'#8a1d3b'))
  const r=rng(73)
  for(let n=0;n<95;n++)oval(q,r()*81,26*r()-13,1.6,1,'#ffe7da77')
  path(q,'M223 -47H990V47H223Q197 0 223 -47',grad(q,0,-46,0,46,'#c4585f','#ffe7d7','#f09d92','#943c48'))
  stroke(q,[[243,-46],[243,46]],'#ffce88',11)
 },.32,k*h)
}
