import {PI,step,sat,mix,sin,cos} from './stage.js'
export const ink='#082539',ice='#effff9',mint='#66f1d5',gold='#ffc452',coral='#ff7249'
export function rect(q,x,y,w,h,r,c){
 q.fillStyle=c;q.beginPath();q.roundRect(x,y,w,h,r);q.fill()
}
export function enter(age){
 const x=sat(age/.34)
 return 1+(x-1)**2*(2.6*(x-1)+1.6)
}
export function wash(q,h=620){
 const g=q.createLinearGradient(0,0,0,h)
 g.addColorStop(0,'#001b32df');g.addColorStop(.56,'#0627397a');g.addColorStop(1,'#08233600')
 q.fillStyle=g;q.fillRect(0,0,1080,h)
}
export function gleam(q,x,y,r,alpha=1,color='255,246,184'){
 q.save();q.globalCompositeOperation='screen'
 const g=q.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba('+color+','+.51*alpha+')');g.addColorStop(.39,'rgba('+color+','+.145*alpha+')');g.addColorStop(1,'rgba('+color+',0)')
 q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2);q.restore()
}
export function star(q,x,y,r,c=gold,n=5){
 q.save();q.translate(x,y);q.fillStyle=c;q.beginPath()
 for(let i=0;i<n*2;i++){const a=PI*i/n-PI/2,l=i%2?r*(n===4?.24:.5):r;q.lineTo(cos(a)*l,sin(a)*l)}
 q.closePath();q.fill();q.restore()
}
export function shine(q,x,y,w,h,t,r=24){
 if(t<=0||t>=1)return
 q.save();q.beginPath();q.roundRect(x,y,w,h,r);q.clip()
 const a=x-w*.34+t*w*1.73
 const g=q.createLinearGradient(a-87,y,a+131,y+66)
 for(const [k,c] of [[0,'#ffffff00'],[.45,'#ffffff52'],[.69,'#ffffff10'],[.73,'#ffffff47'],[1,'#ffffff00']])g.addColorStop(k,c)
 q.fillStyle=g;q.fillRect(x,y,w,h);q.restore()
}
export function ribbon({q,text},msg,x,y,age,{size=72,max=838,fill=mint,fg=ink,tilt=-.045,small=false}={}){
 q.save();q.font=size+'px Viet';const w=Math.min(q.measureText(msg).width,max)+size*1.32,h=size*1.51
 const k=enter(age);q.translate(x+(1-k)*-153,y+26*(1-k));q.rotate(tilt-(1-k)*.09)
 q.globalAlpha*=step(-.06,.092,age);q.scale(.81+.19*k,.76+.24*k)
 q.transform(1,0,-.113,1,0,0)
 rect(q,-w/2+3,-h/2+9,w,h,small?14:22,'#04253599')
 rect(q,-w/2,-h/2,w,h,small?14:22,fill)
 text(msg,0,1,size,fg,w-size*1.28)
 shine(q,-w/2,-h/2,w,h,(age-.27)/.78)
 q.restore()
}
export function headline(ctx,phrase,age,y=271,sz=97,max=945){
 const {q,text}=ctx;q.save()
 const f=enter(age);q.translate(540,y+(1-f)*-63);q.globalAlpha*=step(-.1,.105,age)
 q.shadowColor='#002039cc';q.shadowBlur=12;q.shadowOffsetY=8
 q.transform(1,0,-.096,1,0,0);text(phrase,0,0,sz,'#fffffa',max)
 q.restore()
}
export function pin(ctx,x,y,tx,ty,label,age,color=mint){
 const {q,text}=ctx;const k=step(0,.204,age);if(k<=0)return
 q.save();q.strokeStyle=color;q.lineWidth=6;q.lineJoin='round';q.beginPath();q.moveTo(x,y);q.lineTo(mix(x,tx,k),mix(y,ty,k));q.stroke()
 q.beginPath();q.arc(x,y,21*k,0,PI*2);q.fillStyle=ink;q.fill();q.stroke()
 q.beginPath();q.arc(x,y,8*k,0,PI*2);q.fillStyle=color;q.fill()
 ribbon(ctx,label,tx,ty,age-.094,{size:53,fill:color,tilt:0,small:true})
 q.restore()
}
export function steps(ctx,stage,age){
 const {q,text}=ctx
 wash(q,432)
 const labels=['Xịt','Chà','Lau']
 for(let i=0;i<3;i++){
  const x=246+i*289,y=203+(i===stage? -13*enter(age):0)
  const current=stage===i,c=current?ink:ice
  rect(q,x-132,y-56,264,112,49,current?mint:'#082539cd')
  rect(q,x-116,y-41,82,82,41,current?ink:'#275665')
  text(i<stage?'✓':String(i+1),x-75,y,42,current?mint:ice,68)
  text(labels[i],x+44,y,54,c,133)
  if(current)shine(q,x-132,y-56,264,112,age/.68,48)
 }
 text('MINH HỌA',540,315,38,ice)
}
export function offer(ctx,kind,value,age){
 const {q,text}=ctx;wash(q,489)
 const f=enter(age)
 q.save();q.translate(540,246-(1-f)*123);q.rotate(-.025+.024*(1-f))
 q.globalAlpha*=step(-.05,.079,age)
 rect(q,-369,-113,738,237,39,'#082539ec')
 rect(q,-366,-116,732,223,38,gold)
 rect(q,-231,-151,462,66,27,ink)
 text(kind==='price'?'GIÁ THAM KHẢO':'ĐIỂM THAM KHẢO',0,-117,39,ice,416)
 if(kind==='rating'){
  text(value,-187,3,103,ink,259)
  const score=Math.max(0,Math.min(5,Number(value.replace(',','.'))))
  for(let i=0;i<5;i++){
   const k=enter(age-.06*i);star(q,-19+i*75,6,k*38,ink)
   if(score<i+1){
    const fraction=sat(score-i),x=-19+i*75
    q.save();q.beginPath();q.rect(x+80*fraction-40,-53,90,118);q.clip()
    star(q,x,6,k*38,'#d99830');q.restore()
   }
  }
 }else{
  text(value,0,1,110,ink,653)
 }
 shine(q,-366,-116,732,223,(age-.37)/.79,38);q.restore()
}
export function labelCard(ctx,shot,t){
 if(!shot)return
 const age=t-shot.start
 if(shot.kind==='price'||shot.kind==='rating'){
  if(shot.value?.match(/^\d+[\d.,]*\s*(đồng|đ|sao)$/i)){
   offer(ctx,shot.kind,shot.value.replace('đồng','đ').replace(' sao',''),age)
   return
  }
 }
 if(shot.value||shot.label)ribbon(ctx,shot.value||shot.label,540,224,age,{size:67,fill:shot.kind==='warning'?gold:mint})
}
