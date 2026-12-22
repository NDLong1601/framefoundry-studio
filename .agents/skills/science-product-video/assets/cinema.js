import {ink,white,mint,orange,hot,cyan,navy,sin,cos,PI,tau,abs,sqrt,sat,mix,step,arc,pop,rng,group,shadow,grad,fill,path,box,oval,circle,stroke,glow,fade,txt,capsule,spark,leader,lens,drop,arrow,photo,section,ripple,bubble} from './lab.js'

export function spotlight(q,x,y,a,r=472){
 if(a<=0)return
 q.save();q.globalAlpha=sat(a)
 const g=q.createRadialGradient(x,y,0,x,y,r*1.82)
 g.addColorStop(.23,'#27154500');g.addColorStop(.57,'#1e144c36');g.addColorStop(1,'#170e459a')
 q.fillStyle=g;q.fillRect(-480,-410,2130,2820);q.restore()
}
export function rays(q,x,y,t,c=orange,ang=-1.1){
 group(q,x,y,1,()=>{
  for(let j=-1;j<2;j++){
   let a=t-(j+1)*.045,h=pop(a,.21)*(1-step(.45,.762,a))
   if(h<=0)continue
   group(q,0,0,h,()=>path(q,'M-7 -33L-21 -109Q-5 -125 18 -106L7 -34Z',c,'#421944',5),ang+PI/2+j*.57)
  }
 })
}
export function caption(q,v,y=186,size=92,c=white,t=.5,max=950){
 group(q,540,y+24*(1-step(0,.237,t)),.965+.035*pop(t),()=>{
  q.font=size+'px Display';q.textAlign='center';q.textBaseline='middle';q.strokeStyle='#281643';q.lineWidth=19
  q.strokeText(v,0,7,max);q.strokeText(v,0,0,max)
  txt(q,v,0,0,size,c,max,'Display')
 })
}
export function halo(q,x,y,t,d=104){
 q.save();q.translate(x,y);q.rotate(-.16)
 for(let i=0;i<2;i++){
  const p=(t*1.32+i*.5)%1
  if(p<0)continue
  q.globalAlpha=(1-p)*.89
  oval(q,0,0,d*(.76+.79*p),d*(.39+.55*p),null,'#fff59b',8)
 }
 q.restore()
}
export function focusRing(q,x,y,r,t,c=mint){
 if(r<1)return
 group(q,x,y,1,()=>{
  circle(q,0,0,r,null,'#191238',16);circle(q,0,0,r,null,c,8)
  for(let j=0;j<4;j++){
   q.beginPath();q.arc(0,0,r+19,t+j*PI/2,t+j*PI/2+.75);fill(q,null,c,5)
  }
 })
}
export function paperGrain(q,w){
 const tile=document.createElement('canvas');tile.width=tile.height=224
 const ctx=tile.getContext('2d'),im=ctx.createImageData(224,224),r=rng(431)
 for(let i=0;i<im.data.length;i+=4){
  const k=r()>.56?255:0
  im.data[i]=im.data[i+1]=im.data[i+2]=k;im.data[i+3]=r()*13
 }
 ctx.putImageData(im,0,0)
 const pat=q.createPattern(tile,'repeat')
 return ()=>{q.save();q.setTransform(1,0,0,1,0,0);q.fillStyle=pat;q.fillRect(0,0,w,w*16/9);q.restore()}
}
export function sweep(q,age,color='#feecd5',speed=.37){
 if(age<0||age>speed)return
 const k=step(0,speed,age),x=mix(-839,1511,k)
 path(q,'M'+x+' 0l-497 1920h1117L'+(x+658)+' 0Z',grad(q,x-430,0,x+393,0,'#ffffff00',color,'#ffffff00'))
}