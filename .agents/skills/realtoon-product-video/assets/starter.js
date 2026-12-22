import {anchor,signal,arrow} from './signals.js'
import {labelCard} from './motion.js'
import {crop} from './texture.js'
// Blocking pass only. Replace with the actual demonstration and scene cuts.
import {box, round, cyl, shade, fabric, image, step, sin} from './stage.js'
import {host} from './host.js'
export function build({scene, img, words, view, active, cam, plan}){
 const actor=host(scene)
 box(scene,'#176776',0,3,-4,26,20,.1)
 for(let i=-20;i<=20;i++)round(scene,'#287980',i*.39,3,-3.92,.28,20,.18,.08)
 box(scene,fabric('#be8461','wood'),0,-.21,0,21,.42,15)
 const disk=cyl(scene,'#df9133',0,1.9,-3.64,2.05,.08,2.05,84)
 disk.rotation.x=Math.PI/2
 const stand=cyl(scene,'#ffefda',0,.151,.15,1.41,.3)
 cyl(stand,'#ffac2e',0,-.044,0,1.418,.057)
 shade(scene,0,0,.15,4,3)
 const height=Math.min(2.84,2.54*img.height/img.width)
 const art=image(stand,img,height,0,.15,0)
 shade(stand,0,.15,0,Math.min(3,1.71*height*img.width/img.height),.73)
 // Replace / extend with points on the real props. Local coordinates move with the rig.
 const targets={brow:[actor.head,.77,.22,.68],chest:[actor.body,0,1.22,.72],product:[art,0,0,0]}
 return t=>{
  const shot=active(t)
  const u=t/Math.max(words.at(-1).e,.5), close=shot?.camera==='pack'?1:step(.19,.28,u)-step(.7,.78,u)
  actor.person.position.set(.753+3.5*close,0,-1.73)
  actor.pose(t,{mood:.8,lookX:-.55,lookY:-.47,raise:.7+.3*sin(t*2),tilt:.09*sin(t*3)})
  stand.position.x=-.497*(1-close)
  art.rotation.y=.046*sin(t*1.57)
  if(shot?.camera==='macro')actor.person.position.x+=4
  view(.49*sin(1.51*t),2.92-.92*close,11.64-3.01*close,0,1.45+.118*close,0)
  return ctx=>{
   if(shot?.texture||shot?.photo){
    const frame=ctx.macro(shot,t)
    if(frame)crop(ctx.q,frame,0,0,1080,1920)
    ctx.pill('MINH HỌA',1324,39)
   }
   if(ctx.cover||!shot)return
   const age=t-shot.start,target=targets[shot.target],fx=shot.effect
   let pt=fx==='clock'?[788,492]:null
   if(target&&!shot.texture&&!shot.photo){
    const [obj,...local]=target,[x,y]=anchor(obj,cam,...local)
    if(x>=76&&x<=1004&&y>=120&&y<=1360)pt=[x,y]
   }
   if(fx==='cart'&&shot.side==='left')arrow(ctx.q,175,1190,age)
   else if(fx==='cart'&&shot.side==='right'){
    ctx.q.save();ctx.q.translate(1080,0);ctx.q.scale(-1,1);arrow(ctx.q,175,1190,age);ctx.q.restore()
   }else signal(ctx,shot,pt,age)
   if(!pt||!['spot','wet','pulse','stress','caution','itch'].includes(fx))labelCard(ctx,shot,t)
  }
 }
}
