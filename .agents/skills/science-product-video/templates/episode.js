// Science V5. Use the original pixels for a close-up. Author material changes separately.
import {actor} from './character.js'
import {room,lightPass,pot,desk} from './room2d.js'
import {caption,focusRing,rays,spotlight} from './cinema.js'
import {box,circle,grad,glow,group,ink,lens,mint,orange,oval,photo,step,stroke,white} from './lab.js'

function set(q,t,place,pan,p){
 if(place==='home'||place==='evening'){
  room(q,t,{pan,night:place==='evening',bench:false})
  return
 }
 const lab=place==='workshop', airy=place==='terrace'
 const wall=lab?['#152946','#196384','#72c0b9']:airy?['#5478af','#ffcb99','#ffaf69']:['#442564','#92558b','#fab18a']
 box(q,0,0,1080,1920,0,grad(q,0,0,700,1600,...wall))
 group(q,pan*.42,0,1,()=>{
  glow(q,807,354,740,'#fff6ae8c')
  if(lab){
   for(let j=0;j<13;j++)for(let i=0;i<13;i++)circle(q,i*96,j*96,4,'#07163044')
   for(let j=0;j<2;j++){
    const x=48+728*j
    box(q,x-47,756,340,36,12,ink)
    for(let i=0;i<3;i++){
     const h=151+i*43
     box(q,x+i*83,756-h,68,h,16,'#a6eadaaa',white,4)
     box(q,x+i*83,755-h,68,25,7,p.colors[5])
     box(q,x+9+i*83,695,50,48,9,[orange,mint,'#fa7772'][i])
    }
   }
  }else if(airy){
   circle(q,799,403,164,'#ffefd0')
   for(let i=0;i<15;i++){
    const y=720+127*Math.sin(i*1.9)
    box(q,i*85-58,y,102,580,7,'#644877aa')
    for(let j=0;j<4;j++)box(q,i*85-43,y+26+j*60,55,17,3,'#ffeab08c')
   }
   for(let i=0;i<10;i++)box(q,i*128-40,960,17,340,8,ink)
   box(q,-80,946,1240,43,14,ink)
  }else{
   for(let i=0;i<3;i++){
    const x=192+i*352
    box(q,x-121,370,242,327,9,white)
    box(q,x-110,381,220,305,5,p.colors[i+1])
    circle(q,x,518,78,p.colors[6]);circle(q,x+43,460,43,p.colors[3])
   }
   pot(q,947,1109,1,t)
  }
 })
}
function counter(q,t,place,pan) {
 if(place==='home'||place==='evening') return desk(q,t,pan,1245)
 const lab=place==='workshop'
 box(q,0,1215,1080,680,0,grad(q,0,1240,0,1840,lab?'#83c9c0':'#f8b275',ink))
 box(q,0,1215,1080,11,0,'#fff8dc90')
}

export function build({q,img,photos,plan}){
 const p=plan.character.profile
 return ({s,t,age,u,clean,cover})=>{
  const art=photos[s.photo]||img
  const ease=step(0,1,u), tempo=t*p.tempo
  const pan=s.move==='slide'?(ease-.5)*140:0
  const scale=1+.105*(s.move==='pull'?1-ease:s.move==='push'?ease:0)
  const host=s.stage==='actor'||s.stage==='room'
  const detail=['macro','section'].includes(s.stage)
  const right=s.side==='right', alert=['problem','caution'].includes(s.view)
  const x=(host?(right?255:825):detail?236:540)+pan*.4,y=1288
  const h=Math.min((host?367:detail?338:741)*art.height/art.width,host?635:827)*scale
  const w=h*art.width/art.height, target=y-h*(s.fraction??.5)
  if(detail){
   box(q,0,0,1080,1920,0,grad(q,84,200,968,1700,ink,p.colors[3],ink))
   for(let j=0;j<25;j++){
    box(q,j*78,0,2,1920,0,'#ffffff10');box(q,0,j*78,1080,2,0,'#ffffff10')
   }
   glow(q,700,700,650,'#91ebf98c')
  }else{
   set(q,t,s.place,pan,p)
   if(host){
    const reach=step(0,.52,age), beat=Math.sin(tempo*3.8)
    const show=s.mood==='joy', study=s.mood==='focus'
    const lift=show?68:study?-48:0
    const dx=alert?-13*reach:12*reach
    group(q,right?1080:0,0,right?-1:1,()=>{
     actor(q,t,{x:342+dx,y:643+beat*11-(show?34*reach:0),k:.84*scale,lean:.015*beat,turn:.52*reach,
      dx:.15+(show?.1:.68)*reach,dy:(study?.64:show?.04:.45)*reach,nod:(study?.75:.4)*reach,tilt:.04*beat+(alert?-.135:.04),
      left:{x:142,y:1048-(146+lift)*reach+beat*14,elbow:[135,1130],mode:alert?'open':show?'up':p.gesture,angle:-.18},
      right:{x:497+50*reach,y:1030-(57+lift)*reach+beat*9,elbow:[472,1144],mode:alert?'open':'point',angle:1.28}})
     if(alert)rays(q,117,449,age+.06,orange,-2.3)
    },0,1)
   }else spotlight(q,x,y-h*.52,.64,565)
   counter(q,t,s.place,pan)
   if(['home','evening'].includes(s.place))lightPass(q,t,pan,s.place==='evening',false)
  }
  oval(q,x,y,w*.54,24,'#10143b75')
  photo(q,art,x,y,h)
  if(detail){
   const X=697+pan*.32,Y=764,r=304*step(-.22,.26,age)
   stroke(q,[[x,target],[X,Y]],mint,6)
   lens(q,X,Y,r,()=>{
    box(q,-r,-r,2*r,2*r,0,'#fff2d8')
    const k=2.5*r*scale/Math.min(art.width,art.height)
    q.drawImage(art,-art.width*k/2,-art.height*k*(1-(s.fraction??.5)),art.width*k,art.height*k)
   })
   focusRing(q,X,Y,r+8,age);focusRing(q,x,target,49,age,orange)
  }else if(alert||s.view==='locate')focusRing(q,x,target,Math.min(88,w*.4),age,orange)
  if(!clean&&s.title)caption(q,s.title,175,cover?93:78,white,cover?1:age+.09,920)
 }
}
