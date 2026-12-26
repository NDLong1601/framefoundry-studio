import {group,grad,box,stroke,circle,path,oval,step,spark,rng,glow,sin,cos,PI,mix} from './lab.js'
import {night,location,foreground,bloom,drop,cosmos} from './lightstage.js'
import {perform} from './blocking.js'
import {portrait} from './portrait.js'
import {lacquer,rose,apricot} from './lip.js'
import {stickAxis} from './cosmetic.js'
import {typography} from './kinetic.js'
const pink='#fc85b0',warm='#ffad78',ice='#67ffeb',dark='#100b2e',cream='#fff1de'
function swatch(q,x,y,k,rotation,color,wet=1,f=1){
 group(q,x,y,k,()=>{
  const r=rng(505),c=color===apricot?'#ff996c':'#ef5184'
  const shape='M-302 -26C-267 -118 -10 -56 214 -76L308 -47Q298 13 210 65L-172 74 Q-325 74 -302 -26Z'
  q.beginPath();q.rect(-320,-140,644*f,280);q.clip()
  const m=path(q,shape,grad(q,0,-77,12,85,c,color,color,'#77153a'))
  q.clip(m)
  for(let j=0;j<76;j++){
   const y=r()*167-86
   path(q,'M-326 '+y+'q268 '+(-24+r()*50)+' 650 -18',null,j%4?'#fff2be26':'#63183449',r()*3+.6)
  }
  if(wet){
   path(q,'M-260 -19Q-175 -64 167 -47 Q-25 -22 -260 -19',cream+'cb')
   path(q,'M88 31 Q189 25 267 -5 Q225 34 88 31','#ffcab588')
   for(let i=0;i<42;i++)circle(q,r()*501-227,r()*64-42,r()*3.4,cream+'aa')
  }
 },rotation)
}
function hand(q,x,y,k){
 group(q,x,y,k,()=>{
  path(q,'M45 -44Q142 -69 152 54L827 1150L569 1289L57 134Z',grad(q,0,0,258,61,'#ffca9f','#ec8f72'),'#70274a',5)
  for(let i=0;i<4;i++){
   box(q,-64+6*i,-61+39*i,171-11*i,47,23,grad(q,0,39*i-59,0,39*i-21,'#ffddb1','#eb917c'),'#983b4d',3)
   oval(q,-38+i*6,-40+39*i,14,12,'#da5b73')
  }
 })
}
function phone(q,t,x,y,k,r,scroll=null){
 group(q,x,y,k,()=>{
  box(q,-211,-390,422,785,58,'#100f2c','#ffcbad',10)
  box(q,-190,-367,380,738,48,grad(q,0,-350,0,360,'#fce6eb','#f7b796'))
  q.save();q.clip()
  if(scroll===null){
   lacquer(q,0,-36,.54,t,{color:rose,wet:1})
   swatch(q,0,170,.48,-.1,rose)
   spark(q,137,-116,23,cream)
  }else{
   for(let i=0;i<5;i++){
    const c=i%2?rose:apricot
    const z=-194+300*i-scroll*590
    box(q,-171,z-130,342,266,29,'#fff5e6')
    lacquer(q,0,z-24,.45,t,{color:c})
    swatch(q,0,z+81,.38,-.05,c)
   }
  }
  path(q,'M-269 79L143 -422H283L-231 224Z','#fffaff43')
  q.restore()
  box(q,-61,-353,122,29,18,dark)
  box(q,-65,336,130,9,4,dark)
  hand(q,192,93,1.12)
 },r)
}
function product(q,img,x,y,h,angle){
 const w=img.width/img.height*h
 group(q,x,y,1,()=>{
  q.shadowColor='#19032291';q.shadowBlur=29;q.shadowOffsetY=17
  q.drawImage(img,-w/2,-h/2,w,h)
 },angle)
}
function closeUp(q,p,t,x,y,k,opt){
 bloom(q,x+210,y-184,446,'#ff9e9570')
 portrait(q,p,t,x,y,k,opt)
 bloom(q,x-326*k,y-218*k,221*k,'#8a6cff4a')
}
function duo(q,p,t,age,phase,focus){
 for(const side of [-1,1]){
  const x=521+side*237
  const c=side<0?rose:apricot,hl=side<0?pink:warm
  const active=side===-1?1-focus:focus
  const slide=(1-step(0,.3,age))*side*319
  group(q,x+slide,0,1,()=>{
   box(q,-214,464,428,638,201,grad(q,0,454,0,1105,'#ab77ae','#ffbfab','#532669'),null,0)
   q.save();q.clip()
   portrait(q,p,t,0,754,.64,{look:.16*sin(t*2),tilt:.036*cos(t*2.5),shade:c,wet:.83,smile:.77,blink:0})
   q.restore()
   box(q,-214,464,428,638,201,null,'#cbaae7b9',3)
   q.save();q.globalAlpha=active;q.shadowBlur=13;q.shadowColor=hl
   box(q,-214,464,428,638,201,null,hl,9)
   q.restore()
   swatch(q,0,1235,.616,-.15,c,1,step(.14,.71,age))
   group(q,0,0,1,()=>{
    q.globalAlpha=active
    spark(q,113*sin(phase*2.4),1202,28+6*sin(phase*5),cream)
   })
  })
 }
}
function reflection(q,t,e){
 const split=e==='pink'||e==='peach'||e==='duo'
 const left=split?304:437+80*sin(t*1.4)
 const right=split?770:675
 q.save()
 q.beginPath();q.rect(0,1516,1080,430);q.clip()
 // The curved lower edge of the mirror carries the two swatch reflections.
 const floor='M-48 1660Q477 1487 1127 1633L1127 1950H-48Z'
 path(q,floor,grad(q,0,1565,0,1950,'#734982','#3f215d','#170d31','#0e0824'),'#cb89ad',4)
 q.clip(new Path2D(floor))
 bloom(q,left,1550,370,'#ff659d90');bloom(q,right,1550,280,'#ffad6466')
 for(const [x,c] of [[left,'#ff759f'],[right,'#ffba70']]){
  for(let i=0;i<23;i++){
   const y=1592+i*8
   oval(q,x+18*sin(i*2+t*2),y,94+39*cos(i)-i*3,2.5,c+'44')
  }
 }
 q.restore()
 for(const a of [-1,1])group(q,540+a*567,1935,a,()=>{
  for(let i=0;i<4;i++){
   const bend=8*sin(i+t)
   group(q,-i*64,0,1,()=>{
    const c=a===-1?'#983e95':'#462f92'
    path(q,'M-78 64Q-64 -104 -175 -198 Q48 -173 78 68',grad(q,-160,-180,0,-24,c,'#191239'))
    stroke(q,[[-132,-174],[-75,-101]],'#ca92de49',4)
   },.25*i+.008*bend)
  }
 },0,1)
}
// Highlight product texture under a moving back light. Leave the upper third for type.
function backdrop(q,t,palette,cafe,macro=false){
 const [night,base,honey,pearl,edge]=palette
 box(q,-100,-150,1280,2220,0,grad(q,0,0,320,1920,night,base,night))
 const dx=36*sin(.82*t)
 bloom(q,325+dx,885,935,honey+'81')
 bloom(q,1056,1093,688,edge+'5a')
 if(cafe&&!macro){
  for(let i=0;i<4;i++){
   const x=-200+399*i+dx
   box(q,x,78,352,1314,170,grad(q,x,104,x,1392,'#101632','#295261','#eba059'),honey+'55',6)
   for(let j=0;j<6;j++){
    const h=270+180*cos(j*7+i*14)
    box(q,x+j*56,1330-h,56,h,3,night+'91')
    for(let k=0;k<4;k++)box(q,x+j*56+12,1342-h+32*k,22,12,3,pearl+'73')
   }
  }
  box(q,0,0,1080,1920,0,grad(q,0,0,0,1810,night+'f6',night+'22',night+'99'))
 }else{
  for(let i=0;i<3;i++)oval(q,533+dx,901,464+58*i,666+49*i,null,pearl+(i?'33':'89'),i?3:6,-.29)
  bloom(q,724,552,377,honey+'62')
 }
 const r=rng(602)
 for(let j=0;j<34;j++){
  const x=r()*1280-100+19*cos(t+j),y=393+r()*1400+26*sin(t*.91+j),d=8+34*r()
  const c=j%3?pearl:edge
  bloom(q,x,y,d*2,c+'62')
  circle(q,x,y,d*.77,c+'23')
 }

 path(q,'M-20 1630Q407 1470 1110 1570V2010H-20Z',grad(q,0,1510,0,1910,honey,base,night),pearl+'ae',5)
 for(let j=0;j<12;j++)oval(q,334+117*sin(j+t),1596+j*18,171-9*j,3,pearl+'57')
 bloom(q,1086,1710,422,edge+'84')
}
export function direct(ctx,classic){
 const {q,img,plan,at}=ctx
 const type=typography(ctx),lip=plan.material==='lip',compare=plan.route==='compare'
 const art=plan.art
 if(!lip){
  ctx.stageLight=(q,t)=>backdrop(q,t,art.palette,false)
  return frame=>{classic(frame);type(frame)}
 }
 const stick=stickAxis(img)
 const p=plan.character.profile
 if(art.colors)p.colors=art.colors
 if(compare)ctx.world={location,foreground}
 else q.artV8=(q,t,m)=>backdrop(q,t,art.palette,plan.route==='transfer',m)
 const {gsap}=window
 const focus={bias:0,spin:0,change:0,rack:0,raise:0,scroll:0}
 const tl=gsap.timeline({paused:true})
 const pinkTime=plan.shots.find(s=>s.event==='pink')?.start
 for(const s of plan.shots){
  const animate=(key,ease,duration,time)=>tl.fromTo(focus,{[key]:0},{[key]:1,duration,ease,immediateRender:false},Math.max(time,0))
  if(s.event==='match')animate('raise','back.out(1.3)',.57,at(s.raiseAt??s.at)-.18)
  if(s.event==='worry')animate('rack','power3.inOut',.48,at(s.rackAt??s.at)-.31)
  if(s.event==='tube')animate('spin','power4.out',.82,s.start)
  if(s.event==='phone')animate('scroll','power2.inOut',Math.min(1.89,s.end-s.start),s.start+.22)
  if(s.event==='peach')animate('bias','power3.inOut',.43,at(s.focusAt??s.at)-.18)
  if(s.event==='duo')animate('change','expo.out',.72,s.start)
 }
 window.gsap.ticker.sleep()
 return frame=>{
  const {t,s,u,age,cover,clean}=frame
  tl.time(t,true)
  const e=cover?'tube':s.event
  const travel=step(.04,.91,u)
  const custom=compare&&['match','worry','phone','pink','peach','smile','ready','duo'].includes(e)
  if((!custom&&!['tube','veil'].includes(e))||(!cover&&s.take)){
   classic(frame)
   type(frame)
   return
  }
  q.save()
  if(e==='match'){
   night(q,t,30-81*travel)
   closeUp(q,p,t,400-20*travel,926,.93+.09*travel,{shade:apricot,look:focus.raise*.87,tilt:-.1+.15*travel,smile:.51*(1-travel),concern:.74*travel})
   phone(q,t,818+36*(1-focus.raise),1191+482*(1-focus.raise),.738,-.125+.036*travel)
   foreground(q,s,t,0)
  }else if(e==='worry'){
   const z=focus.rack
   night(q,t,-69)
   closeUp(q,p,t,369+146*z,916-40*z,1.02+.115*z+.024*sin(5*t),{look:.96-1.5*step(.02,.34,u)+.55*step(.54,.86,u),concern:.55+.44*sin(PI*travel),tilt:-.067*z+.05*sin(3*t),shade:apricot,press:.84*step(.52,.7,u),wet:.3})
   phone(q,t,818+555*z,1191+934*z,.738,-.089+.29*z)
   if(u>.58){
    const m=step(.58,.81,u)
    swatch(q,293,1320-130*m,.64,-.095,rose,1,m)
    swatch(q,726,1320-130*m,.64,-.095,apricot,1,m)
   }
   foreground(q,s,t,0)
  }else if(e==='tube'||e==='duo'){
   const closing=e==='duo',f=cover?1:closing?focus.change:focus.spin
   if(compare)cosmos(q,t);else q.artV8(q,t)
   const y=907+12*sin(t*2.87)
   bloom(q,487,y,514,'#fd6584cb')
   group(q,522,y,1,()=>{
    oval(q,0,0,476,140,null,'#ffb3c67d',4,-.39)
    oval(q,0,0,477,141,null,'#ffe8be4f',2,-.46)
    for(let i=0;i<11;i++){
     const a=2*PI*i/11+t*.35
     const x=435*cos(a),h=390*sin(a)-x*.21
     const k=step(112,182,Math.abs(x));if(k>.002)drop(q,x,h,(19+i%4*13)*k,t+i,i%2?pink:warm)
    }
   })
   if(closing){
    swatch(q,341,802,.85,-.43,rose,1,step(.02,.31,u))
    swatch(q,668,1051,.88,-.43,apricot,1,step(.17,.47,u))
   }
   product(q,img,507,y+(1-f)*378,746+44*f,-stick.rotation+.18+.112*sin(t*2)+(1-f)*1.15)
   spark(q,604+41*sin(t*2),546,26+15*cos(9*t),cream)
   if(s.measure&&!closing&&!cover&&!clean){
    const d=step(at(s.measure.at)-.2,at(s.measure.at)+.06,t)
    q.save();q.globalAlpha=d
    stroke(q,[[628,1047],[719,1094],[778,1094]],ice,4);circle(q,628,1047,8,ice)
    box(q,731,1043,156,102,18,dark,ice,3)
    q.font='60px Viet';q.textAlign='center';q.textBaseline='middle';q.fillStyle=ice;q.fillText(s.measure.label,809,1092)
    q.restore()
   }
  }else if(e==='phone'){
   night(q,t,100*travel)
   phone(q,t,510,857,1.35,-.19+.28*travel,focus.scroll)
   const X=499+54*travel,Y=958+26*cos(PI*4*focus.scroll)
   group(q,X,Y,1,()=>{
    q.save()
    circle(q,0,0,188,null);q.clip()
    const scale=q.canvas.width/1080
    q.drawImage(q.canvas,(X-113)*scale,(Y-113)*scale,226*scale,226*scale,-188,-188,376,376)
    q.restore()
    stroke(q,[[126,123],[312,332]],dark,60)
    stroke(q,[[126,123],[312,332]],'#a586ee',36)
    circle(q,0,0,191,'#ffecd911',dark,19)
    circle(q,0,0,184,null,ice,8)

    path(q,'M-154 -41Q-99 -178 55 -147 Q-97 -143 -154 -41','#fffbecb3')
   })
  }else if(e==='pink'||e==='peach'){
   if(compare)cosmos(q,t);else q.artV8(q,t)
   duo(q,p,t,t-(pinkTime??s.start),t-(pinkTime??s.start),focus.bias)
  }else if(e==='smile'){
   night(q,t,-34*travel)
   closeUp(q,p,t,468,733,1.21-.23*travel,{look:.69*(1-travel),smile:travel,shade:apricot,tilt:.07*travel})
   const x=772,y=1222-224*travel,a=-stick.rotation-.33+.17*travel
   product(q,img,x,y,515,a)
   hand(q,x+515*(stick.x*cos(a)-stick.y*sin(a)),y+515*(stick.x*sin(a)+stick.y*cos(a)),.82)
   foreground(q,s,t,0)
  }else if(e==='ready'){
   perform(ctx,{...s,stick},t,u,age,70-119*travel)
  }else if(e==='veil'){
   if(compare)cosmos(q,t);else q.artV8(q,t)
   for(const i of [0,1]){
    const f=i?step(.11,.5,u):step(0,.24,u)
    const y=i?1190:628
    swatch(q,506,y,1.28,-.115,i?'#842b44':rose,!i,f)
    if(!i)spark(q,233+554*travel,y-7-65*travel,24+14*sin(t*4))
   }
  }
  if(compare&&['pink','peach','tube','duo','veil'].includes(e))reflection(q,t,e)
  box(q,0,1310,1080,610,0,grad(q,0,1310,0,1920,'#0e092600','#10082b48','#08071973'))
  q.restore()
  type(frame)
  if(!cover&&['tube','pink','veil','duo'].includes(e)&&age<.21){
   const x=step(0,.21,age)*1980-733
   path(q,'M'+x+' -30l-670 2100h346l670 -2100Z',grad(q,x-600,1450,x+229,20,'#ff777d18','#ff9f8cc2','#ffecc590'))
  }
 }
}
