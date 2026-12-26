// All poses are functions of the voice clock. Local projects may replace individual shots.
import {cosmetic} from './cosmetic.js'
import {beverage} from './beverage.js'
import {perform} from './blocking.js'
import {product} from './framing.js'
import {group,step,box} from './lab.js'

export async function build(ctx){
 if(ctx.plan.version<8)return classic(ctx)
 const {direct}=await import('./direction8.js')
 return direct(ctx,classic(ctx))
}

function classic(ctx){
 const {q,plan}=ctx
 if(plan.material==="lip")return cosmetic(ctx)
 const cup=ctx.cup=beverage(ctx)
 return ({t,s,u,age,clean})=>{
  const {camera,event,move}=s
  const lead=s.leadIn ? .36 : 0
  const progress=(u-lead)/(1-lead)
  const dir=s.side==='left'?1:-1
  const pan=move==='pan'?dir*(u-.5)*121:0
  const scale=1+(move==='pull'?.081*(1-u):move==='push'?.09*step(0,1,u):0)
  group(q,540,920,scale,()=>{
   q.translate(-540,-920)
   if(lead&&u>=lead&&event==='store')cup.cold(1.4+progress)
   else if((camera==='overhead'||lead&&u>=lead&&event==='pour')&&(plan.drink==='coffee'||event==='ice'))cup.brew(progress*1.4,event==='ice')
   else if(camera==='inside'){
    cup.cold(1.4+u,event==='resist')
    if(event==='resist')cup.currents(t,541,776,289)
   }
   else if(camera==='imagine'&&s.iced)cup.dream(2.4+u*2.16)
   else if(camera==='cutaway')cup.section(t,u,clean)
   else if(plan.lid&&event==='open'&&camera==='reaction')cup.reaction(4.56+u*2.25)
   else if(plan.lid&&event==='hot'&&camera==='insert')cup.seal(t,u)
   else if(['wide','tracking','reaction','medium'].includes(camera))perform(ctx,s,t,u,age,pan)
   else product(ctx,s,t,u,age,pan,clean)
  })
  if(s.transition==='flash'&&age<.19)box(q,0,0,1080,1920,0,'rgba(255,250,214,'+.84*(1-step(0,.19,age))+')')
 }
}
