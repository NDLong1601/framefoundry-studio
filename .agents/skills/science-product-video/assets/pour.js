// World coordinates use the cup centre and liquid plane as origin. A falling
// parcel retains the spout position and discharge speed at its own release time.
import {sin,cos,PI,step,sat,mix,oval,group,rng,grad,path,stroke} from './lab.js'
const {sqrt,exp,abs,max,min,hypot}=Math
const tau=2*PI, gravity=15800
export function flowState(overhead,time,impactOnly=false){
 const stop=overhead?.905:.795
 const height=overhead?400:479+36*(1-step(0,1.06,time))
 const speed=overhead?660:473
 const flight=overhead?.19:(sqrt(speed*speed+2*gravity*height)-speed)/gravity
 const start=overhead?-.155:-.169
 const out=t=>step(start,start+.085,t)*(1-step(stop-.154,stop,t))
 function spout(e){
  const retreat=step(stop+.045,stop+.31,e)
  if(overhead)return {x:226+37*sin(4.6*e)+310*retreat,y:-403+16*sin(5*e)-465*retreat}
  return {x:-291+11*sin(e*5.3)-406*retreat,y:-height+6*sin(4.2*e)-199*retreat}
 }
 function parcel(e,age){
  const p=spout(e),ratio=age/flight
  const dy=speed*age+.5*gravity*age*age
  const vx=(overhead?-1180:1240)*(1+.047*sin(e*9.6)+.019*cos(e*16)-.16*step(stop-.12,stop,e))
  const x=p.x+vx*age+ratio*(2.6*sin(e*68)+1.5*cos(e*113))
  const y=overhead?p.y+(1850+103*cos(e*9.2))*age+dy*.12:p.y+dy
  const v0=hypot(vx,speed),v=hypot(vx,speed+gravity*age)
  const wobble=1+.064*sin(e*49)+.031*cos(e*106)+.024*sin(e*138)
  const r=(overhead?44:39)*sqrt(out(e)*v0/v)*wobble
  return {x,y,r,e,age}
 }
 // Solve for the actual intersection including the moving lip.
 let hit=flight
 if(!overhead)for(let i=0;i<3;i++)hit-=parcel(min(stop,time-hit),hit).y/(speed+gravity*hit)
 const impact=parcel(min(stop,time-hit),hit)
 if(impactOnly)return {impact}
 const strength=out(time-hit)
 // Integrate the smooth opening/closing ramps to conserve the visible fill.
 const integral=z=>z*z*z*(1-.5*z)
 const elapsed=time-hit
 const open=.085, close=.154
 const poured=open*integral(sat((elapsed-start)/open))+max(0,elapsed-start-open)
   -close*integral(sat((elapsed-stop+close)/close))-max(0,elapsed-stop)
 const volume=sat(poured/(stop-start-(open+close)/2))
 const head=spout(time)
 const points=[]
 const first=max(0,time-stop),last=min(hit,time-start)
 if(last>first){
  for(let i=0;i<=88;i++){
   const age=mix(first,last,i/88)
   points.push(parcel(time-age,age))
  }
 }
 const drops=[]
 for(const [offset,r] of [[.013,12],[.047,8]]){
  const e=stop+offset,age=time-e
  if(age>0&&age<hit){
   const p=parcel(e,age)
   drops.push({...p,r})
  }
 }
 return {points,drops,hit,impact,strength,volume,head,time,stop,overhead,start}
}

function bead(q,x,y,r,stretch,angle){
 group(q,x,y,r,()=>{
  oval(q,0,0,1,stretch,grad(q,-1,0,1,0,'#572010','#b64610','#f8a344','#6e230b'))
  oval(q,-.4,-stretch*.29,.26,.39*stretch,'#ffedbe')
  oval(q,.46,stretch*.45,.22,.22,'#ffe7a5b5')
 },angle)
}

// Draw a continuous refracting ribbon. Bands follow the cross-section, and the
// high-frequency highlights travel with the liquid instead of sliding with the camera.
function pointsAtLip(pts,p,r){
 const tx=-p.ny,ty=p.nx
 const start=[]
 for(let j=10;j>0;j--){
  const t=j/10
  start.push({...p,x:p.x-tx*t*r*1.9-p.nx*t*t*r*.51,
    y:p.y-ty*t*r*1.9-p.ny*t*t*r*.51,r:r*(1+.16*t*t),e:p.e+t*.043})
 }
 pts.unshift(...start)
}

function stream(q,f){
 const pts=f.points
 if(pts.length){
  for(const [i,p] of pts.entries()){
   const a=pts[max(i-1,0)],b=pts[min(i+1,pts.length-1)]
   const length=hypot(b.x-a.x,b.y-a.y)||1
   p.nx=(b.y-a.y)/length;p.ny=(a.x-b.x)/length
   p.warp=.083*sin(39*p.e)+.057*sin(p.e*85)+.022*cos(150*p.e)
   p.glint=sin(42*p.e)+.6*sin(78*p.e+.87)+.34*sin(148*p.e+1.8)
  }
  const lip=pts[0],tip=pts.at(-1)
  const join=lip.age===0&&lip.r>.3
  const fill=color=>{
   if(!join)return color
   const k=lip.r
   const g=grad(q,lip.x+lip.ny*1.77*k,lip.y-lip.nx*1.77*k,
     lip.x-lip.ny*.38*k,lip.y+lip.nx*.38*k,'#85300500','#95360830',color)
   return g
  }
  const side=(p,s)=>{
   const k=p.r*(s+p.warp*(1-s*s)+.07*sin(s*5)*p.glint*(1-abs(s)))
   q.lineTo(p.x+p.nx*k,p.y+p.ny*k)
  }
  function band(lo,hi,color,begin=0,end=pts.length-1){
   q.beginPath()
   for(let i=begin;i<=end;i++)side(pts[i],lo)
   for(let i=end;i>=begin;i--)side(pts[i],hi)
   q.closePath();q.fillStyle=fill(color);q.fill()
  }
  // Curl the sheet of liquid over the lip, without a square seam at the source.
  if(join){
   const k=lip.r
   pointsAtLip(pts,lip,k)
  }
  if(tip.r>.5){
   // Curve the jet below the liquid surface. The downstream foam hides the tip.
   for(let j=1;j<=7;j++){
    const t=j/7,len=f.overhead?.63:.245
    pts.push({...tip,x:tip.x-tip.ny*t*tip.r*len,y:tip.y+tip.nx*t*tip.r*len,
      r:tip.r*sqrt(1-t*t),e:tip.e-.008*t})
   }
  }
  band(-1,1,'#351408')
  band(-.98,.91,'#692107')
  band(-.91,.58,'#401405')
  band(-.85,.42,'#782206')
  band(-.73,.1,'#a93606')
  band(-.68,-.28,'#bc4b0c')
  band(-.45,-.16,'#da651951')
  band(.02,.45,'#3e0f049d')
  band(.38,.72,'#2d0b029c')
  band(.74,.97,'#e4640f90')
  band(.8,.87,'#ffa43480')
  band(-.97,-.93,'#ffd48e84')
  band(-.84,-.58,'#ffb34382')
  band(-.76,-.64,'#ffdda952')
  band(-.21,.01,'#ffaf332d')
  for(const [a,b,freq,phase] of [[-.83,-.54,46,0],[-.51,-.44,74,.8],[.24,.36,58,.62],[.83,.96,38,1.7]]){
   q.beginPath()
   const head=[],tail=[]
   for(const p of pts){
    const e=p.e
    const shine=sat(.24+.48*sin(e*freq+phase)+.21*sin(e*153+phase))
    const offset=(a+b)*.5+.21*p.warp+.077*p.glint
    const radius=shine*(b-a)*.61
    for(const sign of [-1,1]){
     const x=p.r*(offset+sign*radius)
     ;(sign===1?head:tail).push([p.x+p.nx*x,p.y+p.ny*x])
    }
   }
   for(const pt of head)q.lineTo(...pt)
   for(const pt of tail.reverse())q.lineTo(...pt)
   q.closePath();q.fillStyle=fill('#fff7cdcf');q.fill()
  }
 }
 if(pts.length&&f.time<f.start+f.hit){
  const tip=pts.at(-1)
  bead(q,tip.x,tip.y,8,1.5,f.overhead?.62:-.31)
 }
 for(const p of f.drops)bead(q,p.x,p.y,p.r,1.54,f.overhead?.61:-.31)
}

// Smooth periodic noise for ripples and the broken foam line along the meniscus.
const seed=rng(1181),field=Float32Array.from({length:65536},()=>seed()-.5)
function noise(x,y){
 const ix=Math.floor(x),iy=Math.floor(y),u=x-ix,v=y-iy
 const a=ix&255,b=(ix+1)&255,c=(iy&255)<<8,d=((iy+1)&255)<<8
 const tx=u*u*(3-2*u)
 return mix(mix(field[a+c],field[b+c],tx),mix(field[a+d],field[b+d],tx),v*v*(3-2*v))
}

function rippleField(q,f,R,aspect){
 // Height on a circular plane, then project the same surface into the sloping view.
 const n=min(720,max(284,Math.ceil(R*2*q.canvas.width/1080)))
 const m=Math.ceil(n*aspect),pitch=2*R/n
 const canvas=document.createElement('canvas')
 canvas.width=n;canvas.height=m
 // Keep this intermediate surface on the same raster path as the main stage.
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const pixels=ctx.createImageData(n,m),data=pixels.data
 const {time:t,impact:jet,stop,hit}=f
 const fade=1-step(stop+hit,stop+hit+.52,t)
 const churn=step(.005,.22,t)*fade
 const factor=step(.005,.1,t)*fade
 const cols=n+2
 const heights=new Float32Array(cols*(m+2))
 const foam=new Float32Array(heights.length)
 for(let j=0;j<m+2;j++){
  const y=(j-.5)*2*R/m-R
  for(let i=0;i<n+2;i++){
   const x=(i-.5)*pitch-R,idx=j*cols+i
   const rho=sqrt(x*x+y*y)
   if(rho>R+pitch*8)continue
   const dx=x-jet.x,dy=y-jet.y
   const dist=sqrt(dx*dx+dy*dy)
   const u=x*.015,v=y*.015
   const micro=noise(u*3.8-t*2.8,v*3.8+t*2.1)
   const fold=noise(u-.57*t,v+.31*t)+.28*micro
   const swell=(dist+16*fold+4*micro)*.105-t*35
   const ring=sin(swell)+.46*sin(swell*1.81+t*9+fold*4)+.18*sin(2.48*swell+micro*3)
   const rim=step(R-18,R,rho)
   const near=exp(-dist*.009)
   heights[idx]=rim*4+fold*2+factor*(ring*(1.07+near*4.4)+micro*(1+near*10))
     -f.strength*19*exp(-dist*dist/1030)
   const swirl=(1-rho/R)*.94+t*.23
   const a=u*cos(swirl)-v*sin(swirl),b=u*sin(swirl)+v*cos(swirl)
   const cream=noise(a*1.8+fold*1.4,b*1.8)+.49*micro+.16*noise(u*13,v*13)
   foam[idx]=sat(.055+.63*cream+step(R-53,R-4,rho)*.89
     +churn*exp(-(((dist-69)/47)**2))*(.33+cream))*step(19,48,dist)
  }
 }
 const sy=aspect<.5?.31:.78
 for(let j=0;j<m;j++){
  const y=(j+.5)*2*R/m-R
  for(let i=0;i<n;i++){
   const x=(i+.5)*pitch-R
   const rho=sqrt(x*x+y*y)/R
   if(rho>1)continue
   const k=(j+1)*cols+i+1,off=(j*n+i)*4
   const dx=(heights[k-1]-heights[k+1])/(2*pitch)
   const dy=(heights[k-cols]-heights[k+cols])*aspect/(2*pitch)
   const nz=1/sqrt(1+dx*dx+dy*dy)
   const a=dx*nz,b=dy*nz
   const highlight=sat((.32*a-.38*b+.869*nz))
   const spec=highlight**46*208+highlight**12*29
   const windowX=x/R+1.18*a,windowY=y/R+1.24*b
   const reflection=step(.46,.61,-windowY)*(1-step(.79,.96,-windowY))*
     step(-.91,-.78,windowX)*(1-step(.03,.16,windowX))
   const light=sat(.45-.23*rho-.21*x/R+.18*b+.06*heights[k]/6)
   const shade=1-.64*step(.91,1,rho)
   const froth=foam[k],gloss=(spec+reflection*(96-sy*50))*(1-froth*.69)
   const bubbles=(field[(k*7)&65535])*froth*47
   data[off]=shade*(47+light*110+froth*148+bubbles)+gloss
   data[off+1]=shade*(10+light*43+froth*117+bubbles)+gloss*.89
   data[off+2]=shade*(4+light*13+froth*69+bubbles*.6)+gloss*.75
   data[off+3]=255
  }
 }
 ctx.putImageData(pixels,0,0)
 q.drawImage(canvas,-R,-R*aspect,2*R,2*R*aspect)
}

function bubbles(q,f,radius,aspect){
 const rand=rng(312)
 const {time:t,impact,stop,hit}=f
 group(q,0,0,1,()=>{
  for(let i=0;i<475;i++){
   const edge=i<295
   const born=.038+rand()*(stop+hit-.07)
   const age=t-born
   const angle=rand()*tau+.24*t
   const radius0=rand()**2
   const radiusB=1.4+rand()**3*8.2
   const r=edge?radius-8-40*radius0:49+54*radius0+age*(115+radius0*65)
   if(!edge&&age<0)continue
   const x=r*cos(angle)+(edge?0:impact.x*.7)
   const y=r*sin(angle)+(edge?0:impact.y*.65)
   const size=radiusB*(edge?.85:(1-step(.37,.95,age))*step(0,.09,age))
   if(size<.4)continue
   oval(q,x,y,size,size,'#602107ac','#f0aa55ce',1.54)
   oval(q,x-.21*size,y-.4*size,size*.42,size*.24,'#ffedb7dd')
  }
  for(let i=0;i<8;i++){
   const birth=i<6?-.52+i*.116:i===6?.013:.047
   const age=t-(stop+hit+birth)
   if(age<0||age>.76)continue
   const k=age/.76
   q.globalAlpha=(1-k)*(i<6?.43:.74)
   const r=(i<6?24:6)+310*k
   for(let j=0;j<3;j++){
    q.beginPath()
    q.arc(impact.x,impact.y,r,2.09*j+age,2.09*j+.91+age)
    q.strokeStyle='#ffd183';q.lineWidth=4*(1-k);q.stroke()
   }
  }
 },0,aspect)
}

function splash(q,f,aspect,front){
 const rand=rng(4327),t=f.time
 for(let i=0;i<90;i++){
  const born=.055+rand()*(f.stop+f.hit-.06)
  const age=t-born,angle=rand()*tau
  const life=.078+rand()**2*.147,v=235+rand()*378
  const size=2+rand()**2*5.3
  if((sin(angle)>0)!==front||age<0||age>life)continue
  const p=flowState(f.overhead,born,true).impact
  const radius=23+v*age
  const z=.5*gravity*age*(life-age)
  const x=p.x+radius*cos(angle)
  const y=(p.y+radius*sin(angle))*aspect-z*(f.overhead?.16:1)
  bead(q,x,y,size*(1-.3*age/life),1.32,-cos(angle)*.68)
 }
 // Broken rim of the cavity, only while the jet is hitting the liquid.
 const a=f.strength
 if(a<.005)return
 group(q,f.impact.x,f.impact.y*aspect,1,()=>{
  const r=f.impact.r
  if(!front){
   const spot=q.createRadialGradient(0,0,3,0,0,2.05*r+3)
   spot.addColorStop(0,'#1d0903');spot.addColorStop(.65,'#351304a1');spot.addColorStop(1,'#5c200500')
   oval(q,0,0,r*2.1,r*2.1*aspect,spot)
  }
  // Uneven thin sheet displaced by the jet, with broken specular glints.
  const start=front?0:PI, edge=[],foot=[]
  for(let i=0;i<=48;i++){
   const phi=start+PI*i/48
   const ripple=.51+.23*sin(7*phi+24*t)+.15*cos(11*phi-17*t)+.11*sin(18*phi+14*t)
   const rad=r*(1.23+.52*ripple)
   const lift=a*(4+25*ripple**3)*(f.overhead?.22:1)
   edge.push([rad*cos(phi),rad*sin(phi)*aspect-lift])
   foot.push([(rad+15)*cos(phi),(rad+15)*sin(phi)*aspect+4])
  }
  q.beginPath()
  for(const pt of edge)q.lineTo(...pt)
  for(const pt of foot.reverse())q.lineTo(...pt)
  q.closePath()
  q.fillStyle=grad(q,0,-23,0,22,'#ffbc64d9','#b75316b0','#7e2f0600')
  q.fill()
  stroke(q,edge,'#fca33c9b',2.5)
  for(let i=0;i<47;i++)if(sin(i*.39+t*18)+cos(i*.97-t*28)>.44)
   stroke(q,[edge[i],edge[i+1]],'#fff1bdc9',2.4)
  const sparkle=rng(front?950:401)
  for(let i=0;i<78;i++){
   const ang=start+PI*sparkle()
   const rad=r+sparkle()*59
   const v=sin(ang*18+21*t+i)
   const x=rad*cos(ang),y=rad*sin(ang)*aspect-(1+v)*4
   oval(q,x,y,1+sparkle()*3,1+v*.74,'#ffcf7ca8')
  }
 })
}

// The falling core is visible above the liquid plane, with only the landing
// point projected. Draw the far droplets first to keep the contact occlusion.
export function paintPour(q,f,R,aspect){
 q.save()
 oval(q,0,0,R,R*aspect,'#632608')
 q.clip()
 rippleField(q,f,R,aspect)
 bubbles(q,f,R,aspect)
 q.restore()
 splash(q,f,aspect,false)
 stream(q,f)
 splash(q,f,aspect,true)
}

export function steam(q,x,y,t,fade){
 if(fade<=0)return
 for(let i=0;i<5;i++){
  const phase=(t*.83+i*.371)%1
  const r=x+(i-2)*93
  group(q,r,y,1,()=>{
   for(let k=0;k<4;k++){
    q.beginPath()
    for(let n=0;n<=44;n++){
     const h=n/44
     q.lineTo(23*sin(7*h-3*t+i)+h*47*sin(h*11-t*4+2*i)+k*2, -h*373)
    }
    q.strokeStyle=grad(q,0,0,0,-373,'#fff5d100','#fff9ec8f','#fffef6a7','#fffdee00')
    q.globalAlpha=fade*(.033+.02*sin(phase*tau))*(k+1)
    q.lineWidth=53-k*13;q.stroke()
   }
  })
 }
}

// A rolled metal lip gives the stream a continuous origin in both views.
export function pitcher(q,f){
 const {x,y}=f.head
 group(q,x,y,1,()=>{
  path(q,'M-524 -453L-413 -12Q-206 53 -67 38Q-13 40 34 -10L-24 -231L-129 -481Z',
    grad(q,-338,-170,12,-35,'#6e2024','#d34a36','#ff9054','#932c28'),'#361829',9)
  path(q,'M-408 -239L-391 -14Q-113 51 -46 11Q-12 -1 25 -35L-44 -144L-183 -229Z',
    grad(q,-266,-157,-196,32,'#6f5064','#fff5ca','#768696','#c9d5cc','#fff9dc'),'#482132',6)
  path(q,'M-376 -157L-378 -33Q-238 -4 -94 -2Q-44 -7 0 -33L-64 -137Z',
    grad(q,-147,-151,-143,-12,'#351728','#873909','#bd581b'))
  path(q,'M-299 0Q-125 42 -63 17',null,'#fff1ce',7)
 },f.overhead?1.07:.13)
}
