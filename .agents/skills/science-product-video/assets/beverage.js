import {box,circle,oval,grad,glow,step,group,sin,cos,PI,stroke,txt,arrow,white,ink,spark,path,photo,rng} from './lab.js'
import {actor,transform} from './character.js'
import {room} from './room2d.js'
import {rays} from './cinema.js'
import {flowState,paintPour,pitcher,steam} from './pour.js'
const cocoa='#461c23',cream='#ffde90',gold='#ffa132'
export function beverage({q,img,plan}){
 const water=plan.drink==='water'
 const B=(...a)=>box(q,...a),C=(...a)=>circle(q,...a),O=(...a)=>oval(q,...a),P=(...a)=>path(q,...a),G=(...a)=>grad(q,...a),L=(...a)=>stroke(q,...a),D=(...a)=>group(q,...a),S=(...a)=>spark(q,...a)
 const ground=(...a)=>B(-400,-400,2100,2900,0,G(0,0,760,1930,...a))
 const halo=(x,y,r,c)=>glow(q,x,y,r,c)
 const silver=()=>G(-300,-260,283,213,'#83aabc','#fff7d9','#6588a4','#dce1ed','#8696ba')
 function bean(x,y,k,a){
  D(x,y,k,()=>{
   O(-3,14,46,68,'#2f10236b')
   O(0,0,45,65,G(-44,22,36,-35,'#4c1e2d','#722e24','#bc5f2d'),cocoa,4)
   P('M-8 -63 C34 -9 -32 21 5 62',null,'#331325',9)
   P('M-24 -38 Q-43 -4 -24 18M13 -40L23 -27',null,'#e19c56',6)
  },a)
 }
 function brew(t,ice=false){
  ground('#e69256','#ffbd66','#c66542')
  D(105,1663,1,()=>{
   B(-392,-306,1590,916,35,'#257578')
   for(let i=-4;i<15;i++)B(i*121,-303,43,930,0,'#9fe7c238')
   for(let i=-2;i<6;i++)B(-380,i*121,1660,43,0,'#fff1b33f')
   L([[-380,-278],[1240,-278]],'#ffdf9e',6)
  },-.23)
  const rnd=rng(17)
  for(let i=0;i<27;i++){
   const x=rnd()*1180,y=rnd()*2010
   if(Math.hypot(x-523,y-851)>536){
    if(water)cube(x,y,.44+.31*rnd(),rnd()*5)
    else bean(x,y,.63+.52*rnd(),rnd()*5)
   }
  }
  D(503,864,.94+.14*step(0,1.4,t),()=>{
   O(64,117,481,474,'#3b173665')
   C(0,0,462,G(-286,-375,151,413,'#594b58','#211f30','#0e1321'),ink,16)
   C(0,0,420,silver());C(0,0,388,'#171121')
   if(!ice){
    const flow=flowState(true,t)
    const radius=336+23*flow.volume
    pitcher(q,flow)
    paintPour(q,flow,radius,1)
    return
   }
   C(0,0,357,water?G(-180,150,219,-168,'#254771','#30a7c4','#90ebea'):G(-180,150,219,-168,'#34121a','#8f3920','#f4a03f'))
   q.save();q.clip()
   for(let i=0;i<7;i++){
    const R=332-i*43+13*sin(6*t+i)
    q.beginPath()
    for(let j=0;j<=50;j++){
     let a=j*.105+t*1.9+i*2.5,r=R+sin(3*a-6*t)*11-j*.81
     q.lineTo(r*cos(a),r*sin(a))
    }
    q.strokeStyle=water?'#e7ffff7a':i%2?'#461420b5':'#ffb452bc';q.lineWidth=17-i*1.4;q.stroke()
   }
   for(let i=0;i<118;i++){
    const a=rnd()*6.283+t*.53,r=321+rnd()*33
    C(cos(a)*r,sin(a)*r,2+rnd()*8,'#ffdf949e')
   }
   for(let j=0;j<3;j++){
    const u=(t*1.8+j/3)%1
    O(12,1,21+131*u,20+98*u,null,'#ffdf99'+Math.floor(215*(1-u)).toString(16).padStart(2,'0'),9)
   }
   q.restore()
  },-.05)
  if(ice){
   for(let i=0;i<3;i++){
    const f=step(.16+i*.18,.84+i*.18,t),x=491+161*sin(i*9.4+4*i),y=-249+f*f*(1050+123*cos(8*i))
    cube(x,y,1.83-.92*f,i*3+f*1.29)
    if(f>.94)O(x,y+31,96+94*(f-.94)*13,66,null,'#ffedb983',8)
   }
  }
  halo(54,55,676,'#fffdaa58')
 }
 function bottle(x,y,k,c){
  D(x,y,k,()=>{
   B(-98,-390,196,390,54,c,ink,7);B(-73,-433,146,71,18,'#e6774d',ink,7)
   B(-94,-272,188,165,12,white)
   C(0,-190,51,'#f0ab47');P('M0 -239Q23 -284 62 -252Q52 -230 0 -239','#32b886')
   B(-73,-333,20,286,12,'#ffffff46')
  })
 }
 function shelf(y){
  P('M0 '+(y-135)+'h1080v196H0Z',G(0,y-123,0,y+65,'#8bc7d5','#dff7e4','#72b9ce'))
  B(0,y+24,1080,52,11,'#569cc0',ink,5)
  B(0,y+23,1080,13,5,'#c9ffff')
 }
 function cold(t,still=false){
  const f=still?1:t-1.4,v=step(0,.62,f),a=step(.58,.94,f)
  ground('#1c638f','#58b6c8','#214574')
  halo(479,434,906,'#e3ffffda')
  B(104,208,872,908,89,null,'#f7fffe4d',18)
  for(let x=318;x<802;x+=86)B(x,323,48,305,22,'#34799838')
  shelf(1154)
  bottle(10,1161,1.62,'#ffa63d');bottle(1042,1132,1.42,'#73db95')
  shelf(172);bottle(192,170,1.7,'#6ee4ab');bottle(779,164,1.55,'#ff784d')
  const y=1164-214*(1-v),x=541-48*(1-v),h=Math.min(812+177*(1-v),578*img.height/img.width)
  O(x,1154,246,29,'#2d426b61')
  photo(q,img,x,y,h)
  D(x+h*img.width/img.height*.398+584*a,y-h*.28-207*a,Math.min(1,h/570),()=>{
   P('M650 -173L294 -80Q155 -147 0 -82L-78 59Q10 155 208 98L650 234Z','#f99460',cocoa,8)
   for(let i=0;i<4;i++)B(-84-48*sin(i),-105+i*51,219,63,33,'#ffb675','#aa503c',5)
   B(199,-162,1150,351,53,q.sceneDirection.cast.profile.colors[2],ink,9);B(174,-135,87,300,23,cream)
  },-.08)
  for(let i=0;i<5;i++){
   const xx=i*248+38,rr=168+i%2*29
   C(xx,1740+cos(i)*103,rr,G(xx,1479,xx+26,1832,'#f5ff9b','#7fc349','#287865'),ink,7)
   P('M'+xx+' 1651q-189 -228 -246 -72q79 122 246 72','#3b9565',ink,5)
  }
  B(0,1600,1080,330,0,'#66c6e04d');B(0,1581,1080,31,9,'#defaf7ac')
  L([[263,1908],[536,1602]],'#ffffff27',84)
  B(0,0,1080,1920,0,'rgba(9,28,67,'+(.6*(1-step(0,.2,f)))+')')
 }
 function cube(x,y,k,a){
  D(x,y,k,()=>{
   B(-88,-88,176,176,32,G(-90,-90,90,90,'#effffc','#82ebff','#49adc8'),white,9)
   P('M-84 64L-42 23H32L74 71Z','#418eb2a0')
   P('M-60 22V-56H57L26 -24H-23V27Z','#ffffffb8')
   C(28,18,11,'#efffff');C(5,-2,6,white)
  },a)
 }
 function dream(t){
  const f=t-2.4,j=step(1.04,1.4,f),rise=step(0,.56,f)
  ground('#28779b','#72dfd6','#ffdc8d','#ff8a54')
  D(541,788,1,()=>{
   for(let i=0;i<18;i++)D(0,0,1,()=>P('M0 0L-135 -1600H138Z','#fff9bc44'),i*PI/9+.043*t)
   C(0,0,458,'#ffe68c');halo(0,0,806,'#ffffcf9c')
  })
  D(539,1272+99*(1-rise),.93+.07*rise,()=>{
   L([[53,-356],[154,-944],[342,-1078]],ink,65)
   L([[53,-356],[154,-944],[342,-1078]],'#fa6357',48)
   L([[144,-934],[338,-1073]],cream,13)
   P('M-294 -662L-217 -47Q0 57 217 -47L294 -662Z',G(-333,-600,266,-50,'#f1ffffba','#51b5c388','#acf5ffba'),ink,14)
   const level=-448-66*j+8*sin(t*7)
   P('M-260 '+level+'L-192 -75Q0 -4 192 -75L259 '+level+'Z',G(-265,level,150,0,'#76331a','#4e1824','#9c482b'))
   O(0,level,263,77,'#ac541d','#f8bd66',18)
   cube(-119,level-32,1.04,.4);cube(96,level-68,1.1,.67)
   if(f>=.48)cube(-6,-1509+992*step(.48,1.39,f)+27*sin(j*PI),.91,-.57+1.96*j)
   const splash=step(1.29,1.47,f)*(1-step(1.51,1.91,f))
   for(let i=-3;i<=3;i++){
    D(i*47,level+36,splash,()=>{
     P('M-27 0Q0 -91 -56 -198Q34 -122 25 0Z','#d87925')
     O(-58,-251,16,29,'#fca438',cream,3)
    },i*.42)
   }
   O(0,-662,294,75,null,'#effffe',15)
   L([[-239,-615],[-182,-190]],'#fffbdf72',23)
   L([[241,-584],[186,-145]],'#fffbdf66',13)
   for(let i=0;i<15;i++)C(175*sin(8*i),-402+((i*51+t*15)%286),6+i%4,'#fff6ce7a')
   for(let i=0;i<7;i++)S(411*sin(i*4.35),-1032+i*147,29+11*sin(t*6+i),white,.2)
  })
  cube(52,1671-67*f,1.9,.56-.14*f);cube(1014,1851-48*f,2.28,.41+.15*f)
  bean(796,1628,1.12,t);bean(353,1831,1.41,-.57*t)
  halo(487,189,454,'#ffffde99')
 }
 function reaction(t){
  const f=t-4.56, lift=step(.44,.95,f),look=step(.83,1.32,f),pause=step(1.47,1.87,f)
  room(q,t,{pan:56*f,night:false,bench:false})
  const beat=sin(t*3.41)
  q.sceneDirection.authored=q.sceneDirection.s.mood
  const x=308-7*lift+6*beat,y=1383-18*lift
  const h=563,w=h*img.width/img.height
  const cut=plan.lid*img.height, rim=y-h*(1-plan.lid)
  // Clear the rim before moving sideways. Both hands remain in the same shot.
  const away=step(.74,1.37,f),lower=step(1.2,1.82,f)
  const lidX=x+408*away,lidY=rim-93*lift+224*lower
  const tilt=.148*away+.045*sin(PI*lift)
  const [wx,wy]=transform(lidX,lidY,1,tilt,w*.39,-h*plan.lid*.42)
  const zoom=1+.025*step(1.32,2.2,f)
  D(538,790,zoom,()=>{
   q.translate(-538,-790)
   const headX=652-78*away,headY=429+8*beat+32*look,k=1.36
   const waist=headY+718*k,body=q.sceneDirection.cast.profile.body*k
   // The shot extends below the jacket. Continue the hips and trousers into the crop.
   B(headX-204*body,waist,408*body,269,58,'#23315a',ink,11)
   for(const side of [-1,1]){
    const xx=headX+side*118*body
    L([[xx,waist+159],[xx+side*32,waist+675]],ink,173*body)
    L([[xx,waist+150],[xx+side*32,waist+675]],G(xx-81,waist,xx+83,waist,'#202946','#354b79','#1a244b'),156*body)
    L([[xx-50,waist+171],[xx-50+side*32,waist+675]],'#708cba82',14)
   }
   const front=actor(q,t,{x:headX,y:headY,k,turn:-.44,nod:.4*lift,tilt:-.09*look+.17*pause,
    dy:.73,dx:-.82,frown:pause*.89,startle:look*(1-pause),joy:.8*(1-look),defer:true,
    left:{x:x-w*.39,y:y-143,mode:'grip',elbow:[224,1154],scale:1.19},
    right:{x:wx,y:wy,mode:'grip',elbow:[772+159*away,1106+92*lower],angle:tilt,scale:1.12,near:true}})
   // Use only the original tumbler body. Its lid rises on a separate path.
   q.drawImage(img,0,cut,img.width,img.height-cut,x-w/2,rim,w,y-rim)
   O(x,rim,w*.493,55,'#383645',ink,10)
   O(x,rim,w*.45,44,'#24212a','#dedbc9',8)
   O(x,rim+6,w*.404,31,'#7d3c21')
   D(lidX,lidY,1,()=>{
    q.drawImage(img,0,0,img.width,cut*1.07,-w/2,-h*plan.lid,w,h*plan.lid+8)
    O(0,5,w*.49,27,'#20202d')
   },tilt)
   front()
   if(look>.25)rays(q,244,455,Math.max(0,f-.94),gold,-2.44)
  })
  if(f>1.3){
   D(135+14*beat,469,step(1.31,1.58,f),()=>{
    q.font='243px Display';q.textAlign='center';q.lineWidth=23;q.strokeStyle=ink;q.strokeText('?',0,0)
    q.fillStyle=cream;q.fillText('?',0,0)
   },-.18+.14*beat)
  }
  halo(123,1822,521,'#ffb34e38')
 }
 function currents(t,x,y,r){
  for(let i=0;i<5;i++){
   for(const sign of [-1,1]){
    const phase=(t*1.17+i*.37)%1,xx=x+sign*(r+280*(1-phase)),yy=y-315+148*i
    D(xx,yy,sign,()=>{
     q.globalAlpha=Math.min(1,phase*6,(1-phase)*5)
     P('M180 -27Q122 -54 57 -12T-10 -12',null,'#55ffff',18)
     arrow(q,51,0,-7,-15,white,10)
    },0,1)
   }
  }
  for(let j=0;j<12;j++){
   const X=x+(j%2?1:-1)*(r+64+71*sin(t+j*34)),Y=(j*235+t*79)%2040-56
   D(X,Y,1,()=>{for(let m=0;m<3;m++)D(0,0,1,()=>L([[-24,0],[24,0]],'#edffffbb',6),m*PI/3)},t*.43)
  }
 }
 function section(t,u,clean){
  ground('#143668','#258ab4','#65d6d4')
  for(let i=0;i<20;i++){
   L([[0,i*111],[1080,i*111]],'#d2ffff28',3)
   L([[i*111,0],[i*111,1920]],'#d2ffff28',3)
  }
  halo(534,820,734,'#faffd785')
  const x=526,y=1270,h=975,w=h*img.width/img.height,z=step(.03,.35,u)
  photo(q,img,x,y,h)
  q.save()
  B(x+w/2-w*z,244,w*z,1092,4,'#00000000');q.clip()
  D(x,793,1,()=>{
   const d='M-295 -459H295L270 109L212 396Q201 481 0 483Q-207 484 -216 387L-275 109Z'
   P(d,silver(),ink,12)
   P('M-241 -395L232 -395L214 101L162 375Q0 459 -167 372L-218 102Z','#293653',ink,9)
   P('M-228 -211L224 -211L204 92L154 357Q0 431 -158 354L-204 92Z',G(0,-216,0,395,'#fd9a35','#be481b','#6d2832'))
   O(0,-213,225,39,'#9c401d','#ffbd67',12)
   B(-303,-489,606,115,43,'#273149',ink,10)
   B(-260,-467,492,24,12,'#566485')
   for(let i=0;i<29;i++)C(145*sin(i*65),-136+(i*43-t*38+3000)%476,2+i%9,'#ffe89183')
   for(let i=0;i<3;i++){
    const a=t*4+i*1.82
    P('M'+(i*97-92)+' -268q'+(41*cos(a))+' -19 0 -64',null,'#ffd09899',11)
   }
   for(const sign of [-1,1])D(0,0,sign,()=>{
    for(let i=0;i<4;i++){
     const ym=-118+i*119
     arrow(q,98+15*sin(t*5+i),ym,178,ym,'#ffdd70',10)
     arrow(q,224-i*10,ym,248-i*10,ym,'#ffe194b0',5)
    }
   },0,1)
  })
  q.restore()
  if(z>0&&z<1)L([[x+w/2-w*z,318],[x+w/2-w*z,1250]],white,11)
  currents(t,526,819,319)
  cube(48,1747+19*sin(t),2.06,.49);cube(924,1701,1.34,t*.17)
  if(water)cube(401,1861,1.1,.22)
  else{bean(600,1844,1.62,.74);bean(302,1674,1.09,t*.35)}
  if(!clean)txt(q,'Nhiệt truyền chậm hơn',524,199,62,white,854)
 }
 function seal(t,u){
  ground('#f7814e','#ffda83','#ee6451')
  const x=518,y=1315,h=1052,w=h*img.width/img.height,top=y-h*(1-plan.lid),cut=img.height*plan.lid
  halo(520,795,750,'#fff7ac')
  const rise=1-step(.54,.83,u)
  // The meniscus rises behind the near rim. The free jet is never masked
  // by the cup ellipse until it reaches the surface.
  const flow=flowState(false,u*1.77)
  const level=top+43-36*flow.volume
  const radius=.454*w
  steam(q,x,level-15,u*2,1-step(.55,.81,u))
  q.drawImage(img,0,cut,img.width,img.height-cut,x-w/2,top,w,y-top)
  O(x,top,w/2,73,'#211925','#3b3647',12)
  O(x,top,w*.469,63,G(x-w*.47,top,x+w*.47,top,'#aaa194','#403a36','#ac9780','#5e504b'))
  O(x,top,w*.456,59,'#321815')
  D(x,level,1,()=>{
   pitcher(q,flow)
   // Occlude the lower part of a partially filled cup behind the front lip.
   q.save()
   q.beginPath()
   q.ellipse(0,top-level,radius,59,0,0,PI)
   q.lineTo(-1400,-1600);q.lineTo(1300,-1600);q.closePath();q.clip()
   paintPour(q,flow,radius,59/radius)
   q.restore()
  })
  const yy=y-h-rise*621
  if(rise===0)photo(q,img,x,y,h)
  else{
   const bottom=yy+h*plan.lid
   q.drawImage(img,0,0,img.width,cut,x-w/2,yy,w,h*plan.lid)
   O(x,bottom-9,w*.497,49,G(x-w/2,bottom,x+w/2,bottom,'#29252c','#111219','#2d2829','#0c0b11'))
   O(x,bottom-2,w*.444,34,'#100e15','#51444a',5)
   if(rise<.11){
    q.save();q.globalAlpha=1-step(0,.11,rise)
    photo(q,img,x,y,h)
    q.restore()
   }
  }
  if(u<.99)D(x+269+step(.825,.977,u)*564,yy+63,1,()=>{
   B(-36,-104,649,212,99,'#ffad75',ink,8)
   for(let j=0;j<3;j++)B(-176+21*j,-124+j*61,278,79,38,'#ffb677','#a64e44',6)
   B(140,-147,451,309,47,q.sceneDirection.cast.profile.colors[2],ink,9)
   B(142,-143,64,300,16,cream)
  })
  if(u>.82)rays(q,251,469,(u-.82)*2,gold,-.8)
  for(let j=0;j<6;j++)bean(56+j*196,1731+92*sin(21*j),1.28+.46*sin(j),.26*t+5*j)
 }
 return {brew,cold,dream,reaction,section,seal,currents,cube,bean}
}
