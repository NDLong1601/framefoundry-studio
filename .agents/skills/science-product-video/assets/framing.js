import {box,circle,oval,path,grad,group,stroke,glow,step,PI,sin,cos,txt,ink,white,spark,photo} from './lab.js'
import {location,foreground} from './locations.js'
import {palette} from './ensemble.js'

function wrist(q,p,x,y,k){
 const skin=['panda','robot'].includes(p.profile.hair)?p.shirt:'#ffb578'
 group(q,x,y,k,()=>{
  // First-person grip: the far fingers wrap behind the product, the thumb
  // crosses the near edge. Mirror the palm and sleeve together, never the label.
  path(q,'M34 -143Q78 -211 146 -184Q222 -160 237 -35Q310 33 347 185L747 765L194 1048L82 256Q-50 179 -15 25Z',skin,ink,9)
  path(q,'M65 -45Q61 -103 91 -137M96 -33Q112 -92 143 -111M136 0Q155 -43 192 -75',null,'#9d463d87',8)
  path(q,'M136 148Q19 188 -53 25L-139 -87Q-155 -128 -118 -151Q-85 -168 -40 -139L83 -52Q155 -22 163 28',skin,ink,9)
  path(q,'M-122 -97Q-129 -126 -98 -133L-46 -104Q-35 -79 -71 -55Z','#fff1cc88')
  path(q,'M26 130Q108 203 182 123',null,'#b454407a',9)
  group(q,203,364,1,()=>{
   box(q,-167,-101,417,1180,68,p.shade,ink,12)
   box(q,-127,-80,322,1043,69,p.coat)
   box(q,-174,-121,423,103,33,p.shirt,ink,9)
   box(q,-167,-108,409,23,7,p.trim)
   stroke(q,[[-82,54],[-82,799]],p.light,34)
  },-.41)
 },0,Math.abs(k))
}

function dial(q,x,y,k,hot,label,u,hours){
 group(q,x,y,k,()=>{
  const c=hot?'#ff7b41':'#17bfd8'
  circle(q,0,0,148,ink,white,10)
  circle(q,0,0,128,null,c,10)
  for(let i=0;i<12;i++)group(q,0,0,1,()=>stroke(q,[[0,-89],[0,-104]],white,6),i*PI/6)
  group(q,0,0,1,()=>stroke(q,[[0,8],[0,-78]],c,15),u*PI*(hours?hours/6:1.6))
  circle(q,0,0,13,white)
  box(q,-162,95,324,83,32,ink,c,7)
  txt(q,label,0,139,48,white,286)
 })
}

export function product(ctx,s,t,u,age,pan,clean){
 const {q,img,plan,photos}=ctx,p=palette(plan.character.profile),dir=s.side==='left'?1:-1
 const cam=s.camera,beat=step(.06,.58,u)
 const h=Math.min(cam==='low'?1100:921,774*img.height/img.width)
 const w=img.width*h/img.height
 const x=523+pan+dir*22*sin(t*2),y=1241+79*(1-beat)+12*cos(t*5)
 if(s.times&&cam==='split'){
  // A comparison of the two spoken claims. No fabricated measurements.
  for(const sign of [-1,1]){
   const hot=sign===-1,x=540+sign*270,active=hot?step(0,.31,u):step(.47,.8,u)
   const bg=hot?['#a32f55','#ffab4d','#ff7646']:['#11539f','#5be9ed','#1584b5']
   box(q,x-270,0,540,1920,0,grad(q,0,0,0,1920,...bg))
   for(let i=0;i<9;i++){
    const xx=x+211*cos(i*5.51),yy=(i*213+2100-t*78)%1980
    if(hot)circle(q,xx,yy,11+i*3,'#ffe4877e')
    else spark(q,xx,yy,22+19*sin(i+t),white,t*.4)
   }
   if(hot){
    for(let i=0;i<5;i++)path(q,'M'+(x-176+i*76)+' 1160q'+46*sin(i+t*5)+' -72 0 -190t0 -281',null,'#fffeba90',24)
    for(let i=0;i<4;i++)ctx.cup.bean(42+i*153,1710+83*sin(3+i*2),1.31,t*.45+i)
   }else{
    for(let i=0;i<3;i++)ctx.cup.cube(618+i*197,1711+111*sin(i*2),1.06,i+t*.5)
   }
   if(!clean)dial(q,x,374,1.03+.1*sin(active*PI),hot,s.times[hot?0:1],active,s.hours?.[hot?0:1])
  }
  photo(q,img,540,1245,614+49*step(.12,.86,u))
  return
 }
 if(cam==='insert'){
  box(q,0,0,1080,1920,0,grad(q,0,0,0,1920,'#5e52a5','#ffc379','#9d4461'))
  const height=Math.max(2260,1510*img.height/img.width)
  const pos=860+height*s.fraction
  photo(q,img,540+pan*2,pos,height,.026*sin(t*3))
  const r=289-91*beat,xx=348+359*beat
  circle(q,xx,841,r,null,'#0b173f88',19)
  circle(q,xx,841,r,null,'#7df9dc',9)
  for(let i=0;i<4;i++)group(q,xx,841,1,()=>stroke(q,[[r-32,0],[r+27,0]],white,9),PI*i/2)
  glow(q,xx,848,439,'#a3ffff3a')
  return
 }
 if(cam==='imagine'||cam==='split'||cam==='hero'||cam==='low'){
  const dreamy=cam==='imagine',low=cam==='low'
  if(ctx.stageLight&&!dreamy)ctx.stageLight(q,t)
  else{
  box(q,0,0,1080,1920,0,grad(q,0,0,291,1920,...(dreamy?['#6545ac','#f1a0b0','#fff0bf']:['#14799b','#99e6d5','#ffcb72','#e8744a'])))
  group(q,x,748,1,()=>{
   for(let j=0;j<18;j++)group(q,0,0,1,()=>path(q,'M0 0L-177 -1801H171Z','#fff3ac44'),PI*j/9+.061*t)
   circle(q,0,0,477,'#ffe8a8')
   glow(q,0,0,721,'#fffbde9a')
  })
  }
  if(cam==='split'){
   for(const sign of [-1,1]){
    const xx=530+sign*248,source=sign>0&&s.photo?photos[s.photo]:img
    box(q,xx-235,402,470,888,82,sign<0?'#127a92':'#ea7055',white,9)
    const hh=Math.min(644,415*source.height/source.width)
    photo(q,source,xx,837+hh*.5,hh)
    if(!clean&&s.labels)txt(q,s.labels[sign>0?1:0],xx,1220,46,white,422)
   }
  }else{
   const base=low?1360:1292
   box(q,-184,base,1458,826,10,ctx.stageLight?grad(q,0,base,0,1966,plan.art.palette[2],plan.art.palette[1],plan.art.palette[0]):grad(q,0,base,0,1966,'#e67a45','#a33b53'))
   oval(q,521,base,733,low?79:181,ctx.stageLight?plan.art.palette[3]:'#ffd48a',ink,10)
   oval(q,x,base,.58*w,59,'#571d3c6b')
   photo(q,img,x,base,h)
  }
  for(let i=0;i<16;i++)spark(q,533+466*cos(i*2.6),110+i*121,25+19*sin(i+t*5),white,t*.3)
  if(plan.drink==='coffee')for(let i=0;i<6;i++)ctx.cup.bean(47+i*205,1730+101*sin(i*7),1.07+.39*cos(i),i+t*.6)
  if(s.title&&!clean){
   box(q,291,146,483,138,54,ink,white,6)
   txt(q,s.title,533,220,86,white,434,'Display')
  }
  return
 }
 location(q,s,t,pan)
 if(cam==='shoulder'){
  const xx=540+dir*113
  photo(q,img,xx,y,h*.78)
  wrist(q,p,xx+dir*w*.32,y-h*.19,.83*dir)
  group(q,540-551*dir,743,dir,()=>{
   oval(q,-82,979,548,916,p.shade)
   oval(q,-53,888,473,786,p.coat)
   oval(q,-77,-90,469,621,p.hair,ink,17)
   oval(q,-65,-268,403,389,p.glint)
   oval(q,-92,-189,415,364,p.hair)
   oval(q,338,162,87,109,'#ffb874',ink,11)
   path(q,'M147 74Q331 223 282 620Q41 483 -85 353Z',p.hair)
  },0,1)
 }else{
  photo(q,img,x,y,h)
  wrist(q,p,x+dir*w*.43,y-h*.228,dir*Math.min(1.1,w/512))
 }
 foreground(q,s,t,pan)
 if(s.times&&!clean){
  const cold=u>.55
  dial(q,760,340,.94,!cold,s.times[cold?1:0],cold?step(.55,.88,u):step(0,.42,u))
 }
}
