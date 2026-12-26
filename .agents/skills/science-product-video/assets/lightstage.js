import {group,grad,box,stroke,circle,path,oval,step,spark,rng,glow,sin,cos,PI} from './lab.js'
export function bloom(q,x,y,r,c){
 const g=q.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');circle(q,x,y,r,g)
}
export function night(q,t,offset=0,empty=false){
 box(q,-250,-250,1580,2460,0,grad(q,0,0,540,1920,'#080b25','#261654','#12082d','#080520'))
 bloom(q,820+offset,793,820,'#e038917e')
 bloom(q,200+offset,710,692,'#3459eba0')
 const r=rng(422)
 if(!empty){
  group(q,540+offset+25*sin(t*.64),894,1,()=>{
   box(q,-450,-752,900,1582,423,grad(q,-270,-800,130,630,'#110e35','#402a8e','#df5487','#33215c'),'#8b6fd0',12)
   box(q,-426,-728,852,1534,403,null,'#edaaa0',4)
   q.save();q.clip()
   bloom(q,268,108,336,'#ff916965')
   circle(q,256,89,104,grad(q,0,-20,0,220,'#ffdda4','#ff8792'))
   for(let j=0;j<2;j++)for(let i=0;i<14;i++){
    const x=-580+i*87+26*sin(j+t*.61),y=r()*164+98*j
    box(q,x,y,89,622,1,j?'#201345':'#563079')
    for(let k=0;k<18;k++){
     const light=r()
     if(light<.38)continue
     box(q,x+10+(k%3)*24,y+19+Math.floor(k/3)*38,10,17,2,light<.77?'#dc79ce8c':'#ffe393bd')
    }
   }
   q.restore()
   for(const side of [-1,1]){
    for(let i=0;i<6;i++){
     const x=side*465,y=-304+i*166
     bloom(q,x,y,96,'#ff91ad86');circle(q,x,y,21,'#ffdfbd')
    }
   }
  })
 }
 for(let j=0;j<42;j++){
  const x=r()*1220-80+offset*.34,y=(r()*2100+2120-12*t)%2100-90
  circle(q,x,y,1+3*r(),'#f7d6fe92')
  if(j%10===1)spark(q,x,y,12+5*sin(j+t*2),'#ffdeb8')
 }
}
export function foreground(q,s,t,pan){
 for(const side of [-1,1]){
  group(q,540+side*593+pan*.3,1958,side,()=>{
   for(let i=0;i<7;i++){
    const h=306+156*sin(i*2+1)
    group(q,0,0,1,()=>{
     path(q,'M0 0 Q-151 -165 -44 '+(-h)+' Q62 -261 0 0',grad(q,-34,-h,0,0,i%2?'#2588a6':'#8662db','#19183e','#0d0829'))
     path(q,'M0 0 Q-60 -175 -44 '+(-h),null,'#68edda40',3)
    },-.22*i+.04*sin(t+i))
   }
  },0,1)
 }
}
export function location(q,s,t,pan){
 night(q,t,pan*.65)
 box(q,-60,1226,1220,810,0,grad(q,0,1226,0,1910,'#93508c','#391f62','#171033'))
 stroke(q,[[0,1224],[1080,1224]],'#ffbe94',9)
 for(let i=-6;i<=6;i++)stroke(q,[[540+i*107,1226],[540+i*400,1950]],'#ff90c533',5)
 for(const y of [1300,1460,1730])stroke(q,[[0,y],[1080,y]],'#ff97d547',4)
 oval(q,540,1660,550,170,'#26124f','#9870cc',11)
 oval(q,540,1660,498,135,null,'#5c4295',4)
}
export function drop(q,x,y,r,t,c){
 group(q,x,y,r/100,()=>{
  const g=q.createRadialGradient(-33,-33,7,0,0,103)
  g.addColorStop(0,'#fff6f263');g.addColorStop(.58,c+'57');g.addColorStop(.87,c+'b3');g.addColorStop(1,'#ffcbc2')
  circle(q,0,0,100,g)
  path(q,'M-87 4 Q-77 -78 7 -85 Q-52 -62 -87 4','#fff2ddde')
  path(q,'M22 81 Q71 57 82 13 Q78 64 22 81','#ffe0c6ae')
  oval(q,41,61,19,8,'#fff0dfc6',-.68)
 },.22*sin(t))
}
export function cosmos(q,t){
 night(q,t,0,true)
 group(q,500,906,1,()=>{
  for(let i=0;i<4;i++)oval(q,0,0,587+i*74,379+i*87,null,i===0?'#ffc0ba7f':'#a483f24e',i===0?3:2,-.6)
  for(let i=0;i<31;i++){
   const a=PI*2*i/31+.12*t
   group(q,0,0,1,()=>stroke(q,[[0,541],[0,i%4===0?574:555]],'#fbb8ce95',2),a)
  }
 },.14*sin(t))
}
