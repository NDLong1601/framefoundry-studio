// Work in object coordinates. The drawing and the sampler share the endpoint arrays.
export function segmentDistance(x,y,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1]
 const k=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)))
 return Math.hypot(x-a[0]-k*dx,y-a[1]-k*dy)
}
export function sweep(points,begin,end,pose,hz=120){
 const hits=points.map(()=>null),samples=[]
 let prev=null
 for(let i=Math.ceil(begin*hz);i<=Math.floor(end*hz);i++){
  const time=i/hz,p=pose(time)
  if(!p.active){prev=null;continue}
  const tips=p.tips
  if(!tips?.length||!(p.radius>0))throw Error('Missing tips or radius')
  if(!prev)prev=tips
  samples.push({time,tips,r:p.radius})
  points.forEach(([x,y,R],n)=>{
   if(hits[n])return
   for(let j=0;j<tips.length;j++){
    if(segmentDistance(x,y,prev[j],tips[j])<=R+p.radius){
     hits[n]={time,j,dx:tips[j][0]-prev[j][0],dy:tips[j][1]-prev[j][1]}
     break
    }
   }
  })
  prev=tips
 }
 return {hits,samples}
}
// Sample the visible material before other layers are composited, then verify it against decoded video.
export function patch(q,x,y,w,h,n=22,m=12){
 const k=q.canvas.width/1080
 const rect=[Math.round((x-w/2)*k),Math.round((y-h/2)*k),Math.round(w*k),Math.round(h*k)]
 const c=document.createElement('canvas');c.width=n;c.height=m
 const ctx=c.getContext('2d')
 ctx.imageSmoothingQuality='high'
 ctx.drawImage(q.canvas,...rect,0,0,n,m)
 const pixels=ctx.getImageData(0,0,n,m).data
 return {rect,n,m,rgb:btoa(String.fromCharCode(...pixels.filter((v,i)=>i%4!==3)))}
}
