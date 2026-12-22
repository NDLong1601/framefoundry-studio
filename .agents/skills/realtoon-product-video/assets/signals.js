import {T,step,sat,mix,bump,PI,tau,sin,cos} from './stage.js'
import {rect,ink,ice,gold,mint,enter,star,gleam} from './motion.js'
export const alert='#ef4243',sky='#4bbcef',amber='#ffae2b'
export function anchor(o,cam,x=0,y=0,z=0){
 const p=o.localToWorld(new T.Vector3(x,y,z)).project(cam)
 return [540*(1+p.x),960*(1-p.y)]
}
export function iris(q,[x,y],k,r=441,color='6,15,36'){
 if(k<=0)return
 const R=r*(1.34-.34*k),g=q.createRadialGradient(x,y,0,x,y,R*1.66)
 g.addColorStop(.32,'rgba('+color+',0)');g.addColorStop(.71,'rgba('+color+','+.31*k+')')
 g.addColorStop(1,'rgba('+color+','+.69*k+')')
 q.fillStyle=g;q.fillRect(0,0,1080,1920)
}
export function path(q,points,w,c){
 q.beginPath();q.lineJoin=q.lineCap='round'
 for(const [x,y] of points)q.lineTo(x,y)
 q.strokeStyle=c;q.lineWidth=w;q.stroke()
}
export function ring(q,[x,y],r,c,w=6,ys=1){
 if(r<=0)return
 q.beginPath();q.ellipse(x,y,r,r*ys,0,0,tau);q.lineWidth=w;q.strokeStyle=c;q.stroke()
}
export function alertPoint(ctx,point,label,age,{loc=[540,420],color=alert,sub='',hold=3,dot=true,size=57}={}){
 if(age<=0||age>hold)return
 const {q,text}=ctx,[x,y]=point,fade=1-step(hold-.15,hold,age)
 q.save();q.globalAlpha*=fade
 const p=age*1.77%1
 q.save();q.globalAlpha*=1-p
 ring(q,point,26+99*p,color,10-6*p);q.restore()
 ring(q,point,(31+6*sin(age*11))*step(0,.12,age),'#061b30',13)
 ring(q,point,(31+6*sin(age*11))*step(0,.12,age),color,7)
 if(dot){rect(q,x-14,y-14,28,28,14,ice);rect(q,x-10,y-10,20,20,10,color)}
 if(label){
  q.font=size+'px Viet'
  const w=Math.min(675,q.measureText(label).width+68)
  const X=Math.max(w/2+56,Math.min(1004-w/2,loc[0])),Y=loc[1],s=x>X?1:-1
  const left=X+s*(w/2-5),k=step(.064,.323,age)
  const dx=Math.min(w/2+67,Math.abs(x-X)*.68),bend=X+s*dx
  const pts=[[x,y],[mix(x,bend,k),mix(y,Y,k)],[mix(x,left,k),mix(y,Y,k)]]
  if(k>0){path(q,pts,15,ink);path(q,pts,7,ice)}
  if(age>.21){
   q.translate(X,Y);const scale=enter(age-.21);q.scale(scale,scale)
   const dark=color===gold||color===mint||color===amber
   rect(q,-w/2-6,-size*.79-6,w+12,size*1.58+15,32,ink)
   rect(q,-w/2,-size*.79,w,size*1.58,26,color)
   q.shadowColor=dark?'transparent':'#4d1822';q.shadowOffsetY=3
   text(label,0,1,size,dark?ink:ice,w-48)
   if(sub){q.shadowColor=ink;q.shadowBlur=12;text(sub,0,size*1.38,38,ice,500)}
  }
 }
 q.restore()
}
export function droplet(q,x,y,r,c='#56c9fe'){
 q.save();q.translate(x,y);q.scale(r,r)
 q.beginPath();q.moveTo(0,-1.9);q.bezierCurveTo(-.23,-1.2,-1,-.55,-1,.07)
 q.bezierCurveTo(-1,1.43,1,1.43,1,.04);q.bezierCurveTo(1,-.55,.26,-1.1,0,-1.9)
 q.fillStyle=c;q.fill();q.strokeStyle=ink;q.lineWidth=.108;q.stroke()
 path(q,[[-.57,-.17],[-.56,.15],[-.39,.41]],.19,ice)
 q.restore()
}
export function sweat(q,[x,y],age,n=3){
 for(let i=0;i<n;i++){
  const u=(age-i*.136)/.726
  if(u<0||u>=1)continue
  q.save();q.globalAlpha*=1-step(.66,1,u)
  droplet(q,x+(i-1)*41+16*sin(4*u),y+132*u*u+22*(i%2),(.76+.26*sin(i*4))*21*enter(u*.84))
  q.restore()
 }
}
export function accents(q,x,y,age,col=gold,angle=-1.24){
 q.save();q.translate(x,y)
 for(let i=0;i<3;i++){
  const t=age-i*.036,h=enter(t)*(1-step(.47,.72,t)),a=angle+(i-1)*.53
  if(h<=0)continue
  const l=(i===1?94:59)*h,P=[[cos(a)*41,sin(a)*41],[cos(a)*(41+l),sin(a)*(41+l)]]
  path(q,P,26,ink);path(q,P,15,col)
 }
 q.restore()
}
export function trace(q,point,age,{color=sky,rx=144,ry=.26}={}){
 for(let i=0;i<2;i++){
  const u=sat((age-i*.09)/.51);if(u===0)continue
  q.save();q.globalAlpha*=1-u
  ring(q,point,rx*u,color,9,ry);ring(q,point,rx*u+5,ice,4,ry);q.restore()
 }
}
export function clockDial(q,x,y,age){
 q.save();q.translate(x,y);const h=enter(age+.06);q.scale(h,h)
 rect(q,-130,-130,260,260,130,ink);rect(q,-119,-119,238,238,119,'#ffefc9')
 for(let j=0;j<12;j++){
  const a=tau*j/12;path(q,[[sin(a)*87,-cos(a)*87],[sin(a)*102,-cos(a)*102]],j%3===0?10:5,ink)
 }
 const a=step(0,1.12,age)*tau*2.35
 for(const [b,r,w,c] of [[a*.19-1.27,61,17,ink],[a,87,10,alert]])path(q,[[0,0],[sin(b)*r,-cos(b)*r]],w,c)
 rect(q,-12,-12,24,24,12,ink);q.restore()
}
export function mark(ctx,point,age,ok=true){
 const {q}=ctx,[x,y]=point,c=ok?mint:gold
 q.save();q.translate(x,y);const k=enter(age);q.scale(k,k)
 rect(q,-67,-67,134,134,67,ink);rect(q,-58,-58,116,116,58,c)
 if(ok)path(q,[[-28,0],[-7,22],[29,-23]],16,ink)
 else{path(q,[[0,-30],[0,5]],15,ink);rect(q,-8,19,16,16,8,ink)}
 q.restore()
}
export function arrow(q,x,y,age){
 const u=step(0,.39,age);if(!u)return
 q.save();q.translate(x,y+17*sin(age*8));q.rotate(.47)
 const pts=[[0,0],[0,133*u],[-39*u,94*u],[0,133*u],[39*u,94*u]]
 path(q,pts,35,ink);path(q,pts,21,gold);q.restore()
}
// Bind optional object-local targets in story.js. Unbound effects never guess a symptom location.
export function signal(ctx,s,pt,age){
 if(!pt||!s||s.effect==='none')return
 const {q}=ctx,[x,y]=pt,fx=s.effect,k=step(0,.18,age)*(1-step(1.22,1.52,age))
 if(['spot','wet','pulse','stress','caution','itch'].includes(fx)){
  const c=fx==='wet'?sky:fx==='caution'||fx==='stress'?gold:alert
  iris(q,pt,k*.88)
  alertPoint(ctx,pt,s.label,age,{color:c,hold:1.63,loc:[x<540?746:343,Math.max(224,y-349)]})
  if(fx==='stress')sweat(q,pt,age)
  if(fx==='wet')trace(q,pt,age)
  if(fx==='itch')accents(q,x,y,age,c)
 }else if(fx==='check')mark(ctx,pt,age)
 else if(fx==='clock')clockDial(q,x,y,age)
 else if(fx==='cross'){
  for(let i=0;i<2;i++){const a=i?1:-1,u=step(.15*i,.21+.15*i,age)
   const p=[[x-a*78,y-78],[x+a*(u*156-78),y-78+156*u]]
   path(q,p,39,ink);path(q,p,24,alert)}
 }else if(['odor','heat','cold'].includes(fx)){
  const c=fx==='heat'?'#ff864d':fx==='cold'?'#a1f2ff':'#c3ef6d'
  for(let j=0;j<4;j++){
   const u=(age+j*.27)%1
   q.save();q.globalAlpha=.85*sin(PI*u)
   if(fx==='cold')star(q,x+(j-1.5)*58,y+130*u,32,c,6)
   else path(q,Array.from({length:28},(_,i)=>[x+(j-1.5)*46+14*sin(u*7+i*.31),y-6*i-u*134]),9,c)
   q.restore()
  }
 }else if(fx==='reveal')gleam(q,x,y,227,k)
}
