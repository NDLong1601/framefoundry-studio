import {schedule} from './schedule.js'
if(!window.gsap)await new Promise((ok,fail)=>{
 const script=document.createElement('script')
 script.src=new URL('./gsap.min.js',import.meta.url).href
 script.onload=ok;script.onerror=()=>fail(Error('Missing local GSAP build'))
 document.head.append(script)
})
import {group,grad,box,stroke,circle,step,spark,txt} from './lab.js'
const {gsap}=window
const paper='#fff6ea',pink='#ff96b8',citrus='#ffb569',mint='#73ffdd',ink='#100d2b'
export function typography({q,plan,words}){
 const end=plan.shots.at(-1).end
 const mark=i=>typeof i==='string'?plan.marks[i]:i
 const input=(plan.titles||[]).map(c=>({...c,at:mark(c.at),until:c.until==null?null:mark(c.until)}))
 const selected=schedule(input,words,end)
 window.motionReview={version:gsap.version,selected,omitted:input.filter(c=>
  !selected.some(d=>c.at===d.at&&c.text===d.text))}
 const cues=selected.map(c=>{
  const start=c.s,stop=c.e
  if(!(stop>start+.42&&stop<=end && c.y>=180&&c.y<1270&&c.x>70&&c.x<950&&c.text))throw Error('Check title timing or placement '+c.text)
  const state={size:.76,y:48,alpha:0,line:0,shine:0}
  // Absolute time makes every worker and every seek reproduce the same state.
  const tl=gsap.timeline({paused:true})
   .to(state,{size:1,y:0,duration:.33,ease:'back.out(1.48)'},0)
   .to(state,{alpha:1,duration:.1,ease:'power2.out'},0)
   .to(state,{line:1,duration:.33,ease:'power3.out'},.12)
   .to(state,{shine:1,duration:.52,ease:'sine.inOut'},.2)
   .to(state,{alpha:0,y:-29,duration:.14,ease:'power2.in'},stop-start-.14)
  return {c,start,stop,state,tl}
 })
 return ({t,clean,cover})=>{
  if(clean||cover)return
  for(const {c,start,stop,state:m,tl} of cues){
   if(t<start||t>=stop)continue
   tl.time(t-start+(start===0?.12:0),true)
   const {text,style,accent}=c
   const tone=c.color||plan.art?.accent||pink
   group(q,c.x,c.y+m.y,m.size,()=>{
    q.globalAlpha=m.alpha
    function line(s,x,y,size,color,max){
     q.save();q.shadowColor='#100725bd';q.shadowBlur=14;q.shadowOffsetY=9
     txt(q,s,x,y,size,color,max,'Viet')
     q.restore()
    }
    function plate(s,w,h,color,size){
     box(q,-w/2,-h/2,w,h,25,ink+'f5',color,4)
     line(s,0,2,size,color,w-45)
    }
    if(style==='hook'){
     line(text,0,-58,91,paper,706)
     group(q,0,59,1,()=>{
      line(accent,0,0,154,grad(q,0,-70,0,70,'#fff1c2',tone),790)
      stroke(q,[[-295,89],[-295+578*m.line,89]],tone,7)
      spark(q,-295+578*m.line,88,19,mint)
     },-.045)
    }else if(style==='hit'){
     plate(text,735,168,tone,102)
     for(const side of [-1,1])for(let i=-1;i<=1;i++)
       stroke(q,[[side*391,i*27],[side*(391+m.line*43),i*48]],citrus,8)
    }else if(style==='shade'){
     const color=c.color||(c.x<510?pink:citrus)
     line(text,0,0,130,color,365)
     stroke(q,[[-97,83],[-97+194*m.line,83]],color,7)
    }else if(style==='choice'){
     line(text,-204,0,136,pink,318);line(accent,205,0,136,citrus,318)
     stroke(q,[[27,-66*m.line],[-27,66*m.line]],paper,7)
    }else if(style==='brand'){
     line(text,0,0,123,paper,823)
     stroke(q,[[-326,90],[-326+652*m.line,90]],pink,4)
     spark(q,-326+652*m.shine,90,28,paper)
    }else if(style==='finish'){
     const dir=c.x<540?1:-1,color=dir>0?mint:citrus
     plate(text,dir>0?514:391,136,color,78)
     const x=dir*135*m.line,y=71+108*m.line
     stroke(q,[[0,68],[0,y],[x,y]],color,4);circle(q,x,y,9,color)
    }else if(style==='tag'){
     const w=c.width||510
     plate(text,w,119,tone,c.size||67)
     const [x,y]=c.to
     const dx=(x-c.x)*m.line,dy=(y-c.y-61)*m.line+61
     stroke(q,[[0,60],[0,dy],[dx,dy]],tone,4)
     circle(q,dx,dy,8,tone)
    }else plate(text,c.width||615,c.height||140,c.color||mint,c.size||84)
   },style==='hit'?-.052:0)
  }
 }
}
