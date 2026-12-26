import {group,grad,oval,circle,path,stroke,box,sin,cos,spark,step} from './lab.js'
import {lacquer,rose} from './lip.js'
const line='#422335'
function eyes(q,x,dir,t,look,blink,worry,spike){
 group(q,x,-20,dir,()=>{
  path(q,'M-65 '+(-89-worry*26)+' Q-4 '+(-129-worry*9)+' 82 '+(-89+worry*21),null,line,13)
  if(blink>.44){path(q,'M-69 3Q0 43 81 -7',null,line,10);return}
  group(q,0,0,1,()=>{
   const outline='M-67 7 Q-8 -97 69 -39 Q84 54 -10 46 Q-58 42 -67 7'
   const eye=path(q,outline,'#fff5df',line,4)
   q.save();q.clip(eye)
   const a=look*dir*27,b=6+worry*8
   circle(q,a,b,48,grad(q,0,-39,0,46,'#251528','#482e42','#d78747'),line,6)
   circle(q,a,b-6,29,'#25172c')
   circle(q,a-dir*15,b-22,13,'#fff')
   circle(q,a+dir*17,b+14,6,'#ffe6ab')
   q.restore()
   path(q,'M-67 7 Q-14 -106 67 -48 L99 -58 L72 -23 Q8 -83 -67 7',line)
   if(!spike)stroke(q,[[56,-38],[76,-68]],line,6)
  },0,(1-blink*.97)*(spike?.86:1))
 },worry*.15*dir,1)
}

export function portrait(q,p,t,x,y,k,o={}){
 const {look=0,concern=0,smile=0,press=0,lick=0,headOnly=false,split=null,shade=rose,wet=.68,tilt=0}=o
 const [hair,shine,cloth,shadow,light,cream,accent]=p.colors
 const spike=p.hair==='spike',curl=p.hair==='curl',beret=p.hair==='beret'
 const skin=spike?['#ffdcb0','#c58463','#8b4844']:['#fff0c4','#ffbe91','#c96860']
 const blink=o.blink??Math.pow(Math.max(0,cos(2.63*t+.38)),70)
 group(q,x,y,k,()=>{
  const h=grad(q,-345,-250,244,350,shine,hair,line)
  if(!spike)box(q,-360,-389,720,curl?664:headOnly?788:1560,315,h,line,7)
  if(!headOnly){
  path(q,'M-695 1740L-539 569 Q-496 378 -140 342L132 342Q478 373 537 590L718 1740Z',grad(q,-525,386,420,824,light,cloth,shadow),line,8)
  if(beret)for(let j=0;j<6;j++)path(q,'M-505 '+(530+j*110)+'q435 90 1020 0',null,cream,46)
  if(curl){
   box(q,-313,530,626,1102,100,cream)
   for(const a of [-1,1])stroke(q,[[a*222,398],[a*222,623]],cream,63)
   spark(q,0,749,106,accent,.12)
  }
  if(spike)path(q,'M-460 557L287 490L-113 756L46 708L-316 980L-143 798L-302 834L-39 611Z',accent)
  path(q,'M-110 224L-124 377Q0 525 124 377L110 224Z',grad(q,0,235,0,446,skin[2],skin[1]),line,5)
  }
  group(q,0,6*sin(t*3),1,()=>{
   for(const a of [-1,1]){
    oval(q,a*296,45,54,77,skin[1],line,6)
    if(!spike)circle(q,311*a,117,21,'#ffdb73','#a45036',5)
   }
   path(q,'M-294 -76C-290 -354 231 -420 293 -138 C335 131 213 287 32 330 Q0 340 -41 329 C-239 271 -311 102 -294 -76',grad(q,-203,-195,191,284,skin[0],skin[1],skin[1],skin[2]),line,7)
   for(const a of [-1,1]){
    const g=q.createRadialGradient(179*a,79,1,179*a,79,91)
    g.addColorStop(0,spike?'#ed585636':'#ed585676');g.addColorStop(1,'#eb406300')
    circle(q,a*179,79,91,g)
    for(let j=0;j<4;j++)circle(q,a*(143+j*19),68+14*sin(j*2),3.3,'#8c403aaa')
   }
   group(q,look*18,0,1,()=>{
    for(const a of [-1,1])eyes(q,124*a,a,t,look,blink,concern,spike)
    path(q,'M-9 33Q-42 87 -8 91Q27 90 31 78Q7 84 -9 33','#ad483f66')
    oval(q,-8,70,12,7,'#ffddaf')
    lacquer(q,0,167,.32,t,{color:shade,wet,press,lick,smile,split})
   })
   if(p.hair==='bun'){
    for(const side of [-1,1])circle(q,124*side,-17,102,'#fff3ea11',hair,11)
    stroke(q,[[-22,-24],[22,-24]],hair,9)
   }
   if(spike){
    path(q,'M-282 -63L-389 -404L-176 -328L-123 -491L14 -373L137 -513L160 -363L352 -402L285 -50L242 -202Q-39 -236 -282 -63',h,line,8)
    path(q,'M-314 -266Q-55 -344 304 -271L287 -165Q18 -235 -293 -150Z',grad(q,-280,-172,281,-214,accent,'#fff493',accent),line,6)
    path(q,'M-23 -211L55 -272L22 -233L62 -237L-10 -184L13 -217Z',line)
   }else if(curl){
    for(let j=-4;j<=4;j++){
     const xx=j*73,yy=-273+j*j*10+24*sin(j*2+t*.7)
     circle(q,xx,yy,103,hair)
     path(q,'M'+(xx-52)+' '+yy+'q20 -82 103 -40q-88 -2 -87 61Z',shine)
    }
    group(q,234,-212,1,()=>{
     for(let j=0;j<6;j++)oval(q,46*cos(j*1.047),46*sin(j*1.047),39,39,'#fff3de')
     circle(q,0,0,37,'#ffac35')
    },t*.1)
   }else{
    path(q,'M-306 21Q-139 -52 102 -251Q174 -131 302 -116Q283 -408 -19 -368Q-337 -399 -306 21',h)
    path(q,'M-264 -89 Q-127 -285 72 -266 Q-86 -229 -264 -89',shine)
    if(['bun','panda'].includes(p.hair))for(const a of [-1,1]){
     circle(q,253*a,-317,p.hair==='panda'?111:88,hair,line,6)
     if(p.hair==='panda')circle(q,253*a,-317,56,cream)
    }
    if(['cap','beanie'].includes(p.hair)){
     box(q,-328,-421,656,236,116,cloth,line,7)
     box(q,-351,-259,p.hair==='cap'?812:702,87,40,accent,line,5)
    }
    if(p.hair==='phones')for(const a of [-1,1])oval(q,327*a,4,76,132,cloth,accent,16)
    if(p.hair==='robot')box(q,-284,-153,568,223,93,'#54cee82c',shadow,12)
    if(beret)group(q,-22,-350,1,()=>{
     stroke(q,[[40,-94],[66,-178]],accent,27)
     oval(q,0,0,378,147,grad(q,0,-147,0,148,'#ff9792',accent,'#a51c4b'),line,8)
     spark(q,233,20,40)
    },-.21+.025*sin(t*3))
   }
  },tilt+.016*sin(t*2.4))
 })
}


// Project the mouth centre through the exact face transform (including breathing).
export function mouthPoint(x,y,k,t,look,tilt){
 const a=tilt+.016*sin(t*2.4)
 return [x+k*(18*look*cos(a)-167*sin(a)),y+k*(6*sin(t*3)+18*look*sin(a)+167*cos(a))]
}
