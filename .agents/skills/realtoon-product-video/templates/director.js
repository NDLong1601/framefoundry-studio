// Local Three.js direction driven by validated scene parameters.
import {box,cyl,round,shade,fabric,image,step,sin} from './stage.js'
import {host} from './host.js'
import {headline,ribbon,gleam} from './motion.js'
import {alertPoint,anchor,iris,accents} from './signals.js'

export function build({scene,img,cam,view,plan}) {
  const actor=host(scene)
  box(scene,'#11536a',0,3,-5,30,22,.1)
  for(let i=-16;i<=16;i++)round(scene,'#267384',i*.53,3,-4.9,.45,20,.22,.07)
  const sun=cyl(scene,'#f5a952',.35,2.24,-4.66,2.55,.12,2.55,90)
  sun.rotation.x=Math.PI/2
  for(const x of [-3.5,3.5]){
    round(scene,'#eca567',x,1.92,-4,2.55,.15,1)
    for(let j=-1;j<=1;j++)cyl(scene,['#82e3c4','#fff5d7','#e96540'][1+j],x+j*.64,2.29,-4,.3,.62,.245)
  }
  box(scene,fabric('#d6976c','wood'),0,-.16,0,20,.32,16)
  const stand=cyl(scene,'#fff0d9',0,.141,.25,1.18,.28)
  cyl(stand,'#ffad34',0,-.02,0,1.2,.063)
  const h=Math.min(2.56,2.27*img.height/img.width)
  const art=image(stand,img,h,0,.14,0)
  shade(stand,0,.14,0,Math.min(2.35,h*img.width/img.height*1.4),.69)
  shade(scene,0,0,.25,3.2,2.2)
  return t=>{
    const s=plan.board.findLast(v=>v.start<=t)
    const age=t-s.start,u=step(s.start,s.end,t)
    const human=['actor','alert','result'].includes(s.shot)
    const near=s.shot==='detail',warn=s.shot==='alert'
    const distance=human?10.3:near?5.3:8.2
    const zoom=s.move==='push'?u:s.move==='pull'?1-u:0
    const pan=s.move==='slide'?(u-.5)*1.57:0
    const focus={top:.28,center:0,bottom:-.28}[s.focus]
    actor.person.visible=human
    actor.person.position.set(.54,0,-1.45)
    actor.pose(t,{mood:({concern:-.6,joy:.98,surprise:-.96,focus:0,curious:.26})[s.mood],
      raise:.27+.65*step(.16,.67,age),tilt:.092*sin(3*t),lookX:-.71,lookY:-.46})
    stand.position.x=human?-.51:0
    stand.scale.setScalar(human?.76:1)
    art.rotation.y=.042*sin(t*2)
    view(pan,2.51,distance-.74*zoom,0,near?.28+h*(.5+focus):1.63,.25)
    return ctx=>{
      const pt=anchor(art,cam,0,h*focus,0)
      if(warn||near){
        if(warn)iris(ctx.q,pt,.35*step(.01,.35,age),589)
        alertPoint(ctx,pt,s.title,age+.09,{loc:near?[540,275]:[731,1215],color:warn?'#ff6c45':'#5df4d8',hold:s.end-s.start+.2,size:54})
        if(warn)accents(ctx.q,...anchor(actor.head,cam,.85,.58,.54),age)
      }else if(s.shot==='product'){
        ribbon(ctx,s.title,540,230,age+.08,{fill:'#ffd464',size:66})
        gleam(ctx.q,pt[0]+168,pt[1]-153,133,.36*sin(3*t)+.4)
      }else headline(ctx,s.title,age+.1,168,84)
    }
  }
}
