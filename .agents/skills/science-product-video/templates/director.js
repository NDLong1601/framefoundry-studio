// Trusted V2 scene vocabulary. Text and camera choices are read only as plan data.
import {actor} from './character.js'
import {room, lightPass} from './room2d.js'
import {caption, focusRing, rays} from './cinema.js'
import {box, grad, glow, ink, lens, mint, orange, oval, photo, step, white} from './lab.js'

export function build({q,img,plan}) {
  const height = width => Math.min(width * img.height / img.width, 824)
  return ({s,t,u,age,clean}) => {
    const d = plan.board.findLast(v => v.start <= t)
    const progress = step(0,1,u)
    const offset = d.move==='slide' ? (progress-.5)*144 : 0
    const zoom = 1 + (d.move==='push'?progress:d.move==='pull'?1-progress:0)*.1
    const human = ['actor','alert','result'].includes(d.shot)
    const detail = d.shot==='detail'
    const x = (human ? 787 : detail ? 259 : 540) + offset*.5
    const y = 1324
    const h = Math.min(height(human ? 378 : detail ? 350 : 690)*zoom,human ? 640 : 890)
    const w = h*img.width/img.height
    const fy = {top:.79,center:.5,bottom:.21}[d.focus]
    if (detail) {
      box(q,0,0,1080,1920,0,grad(q,0,0,600,1920,'#18224a','#33467a','#19224d'))
      glow(q,710,838,744,'#439cacaa')
      for(let i=0;i<22;i++){
        box(q,0,i*92,1080,2,0,'#b3eaff12')
        box(q,i*92,0,2,1920,0,'#b3eaff12')
      }
    } else {
      room(q,t,{pan:offset})
      if(human) {
        const v=step(.02,.5,age), stop=d.shot==='alert'
        actor(q,t,{x:351+offset*.34,y:630+10*Math.sin(t*3),k:.94*zoom,
          lean:-.05,turn:.2+.32*v,nod:.22*v,tilt:.08*Math.cos(t*3),dx:.85,dy:.32+.22*v,
          left:{x:137,y:960-161*v,elbow:[105,1085],mode:stop?'open':'up',angle:-.23},
          right:{x:566,y:1037,elbow:[480,1163],mode:'point',angle:1.18}})
        if(stop)rays(q,152,442,age+.03,orange,-2.2)
      }
      lightPass(q,t,offset,false)
    }
    oval(q,x,y,w*.55,25,'#160f3277')
    photo(q,img,x,y,h)
    if(detail){
      const X=680+offset*.42,Y=745,r=315*step(-.27,.18,age)
      const targetY=y-h*fy
      q.beginPath();q.moveTo(x,targetY);q.lineTo(X,Y);q.strokeStyle=mint;q.lineWidth=6;q.stroke()
      lens(q,X,Y,r,()=>{
        box(q,-r,-r,2*r,2*r,0,'#f8ead4')
        const k=2.55*r*zoom/Math.min(img.width,img.height)
        q.drawImage(img,-img.width*k*.5,-img.height*k*(1-fy),img.width*k,img.height*k)
      })
      focusRing(q,X,Y,r+8,age)
      focusRing(q,x,targetY,60,age,orange)
    }else if(d.shot==='alert')focusRing(q,x,y-h*fy,80,age,orange)
    if(!clean)caption(q,d.title,184,85,white,age+.07,916)
  }
}
