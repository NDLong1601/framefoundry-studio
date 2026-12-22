// Blocking only. Replace the generic prop, poses and camera with episode-specific action.
import {ink,grad,photo,box,circle,capsule,glow,mint,leader,sin,step,oval,lens,orange,white} from './lab.js'
import {room,lightPass} from './room2d.js'
import {actor} from './character.js'
import {caption,focusRing,rays} from './cinema.js'

function prop(q,art,x,y,w,h){
 const size=Math.min(h,w*art.height/art.width)
 oval(q,x,y,w*.48,22,'#24143877')
 photo(q,art,x,y,size)
}
function presenter(q,t,art,s,age,cast,clean){
 const stop=s.mood==='stop',sad=stop||s.mood==='concern',joy=s.mood==='joy'
 const shock=s.mood==='surprise',v=step(.04,.41,age)
 const x=355+36*v,y=595+12*sin(t*4)-32*shock*v
 const Y=866-119*v+18*sin(t*4)
 actor(q,t,{...cast,x,y,k:.92,lean:-.08,turn:.32+.21*v,nod:.24*v,tilt:.08+.09*sin(t*2),
  dx:.32+.53*v,dy:.51*v,joy:joy?.95:sad?0:.21,startle:shock?v:0,frown:sad?.93:0,
  left:{x:134,y:Y,elbow:[111,969],mode:stop?'open':joy?'up':'point',angle:-.21},
  right:{x:630,y:1001,elbow:[537,1158],mode:'point',angle:1.23}})
 prop(q,art,839,1282,334,674)
 if(!clean&&(sad||shock))rays(q,159,411,age+.09,orange,-2)
}
function detail(q,art,age,s){
 // Only the supplied pixels are enlarged. A real section needs its own design.
 const r=314*step(-.22,.21,age)
 prop(q,art,255,1291,357,603)
 lens(q,697,771,r,()=>{
  box(q,-r,-r,2*r,2*r,0,'#eae0cc')
  const k=r*2.52/Math.min(art.width,art.height)
  q.drawImage(art,-art.width*k/2,-art.height*k/2,art.width*k,art.height*k)
 })
 focusRing(q,697,771,r+9,age)
}
export function build({q,img,photos,plan}){
 return ({t,s,age,u,clean})=>{
  const art=photos[s.photo]||img,night=s.light==='night',pan=53*u
  if(['actor','room','bench'].includes(s.stage)){
   room(q,t,{pan,night})
   if(s.stage==='actor')presenter(q,t,art,s,age,plan.character,clean)
   else if(s.stage==='bench')prop(q,art,532+57*sin(u*3),1287,736,808)
   else prop(q,art,706,1290,392,491)
   lightPass(q,t,pan,night)
  }else{
   box(q,0,0,1080,1920,0,grad(q,0,0,0,1920,'#211746','#754280',ink))
   glow(q,540,840,790,'#ff956677')
   if(['macro','section'].includes(s.stage))detail(q,art,age,s)
   else if(s.stage==='compare'&&s.photo){
    prop(q,img,280,1200,434,753);prop(q,art,800,1200,434,753)
   }else prop(q,art,540,1240,726,839+44*u)
  }
  if(!clean){
   capsule(q,'BẢN BỐ CỤC',540,124,39,mint,ink)
   caption(q,s.focus||s.view,226,71,white,age)
   if(s.point)leader(q,s.point,[274,500],s.label,age)
  }
 }
}
