// Object-space simulation. Rebuild from a fixed clock so a random seek equals linear playback.
export function camera(x,y,k,cx,cy){
 const X=x-cx*k,Y=y-cy*k
 return {X,Y,k,point:(u,v)=>[X+u*k,Y+v*k],
  draw(q,paint){q.save();q.translate(X,Y);q.scale(k,k);paint();q.restore()}}
}
// Independent projection through the actual current canvas transform, in design pixels.
export function screen(q,x,y){
 const {x:u,y:v}=q.getTransform().transformPoint({x,y})
 return [u*1080/q.canvas.width,v*1080/q.canvas.width]
}
export function contactTrack(points,start,end,sample,hz=120){
 const hits=points.map(()=>({})),path=[]
 for(let i=Math.ceil(start*hz);i<=Math.floor(end*hz);i++){
  const time=i/hz,tools=sample(time)
  for(const {id,x,y,rx,ry,shape='box'} of tools){
   if(!id||![x,y,rx,ry].every(Number.isFinite)||rx<=0||ry<=0)throw Error('Invalid tool footprint')
   path.push({id,x,y,rx,ry,shape,time})
   points.forEach(([u,v],j)=>{
    const a=(u-x)/rx,b=(v-y)/ry
    if((shape==='ellipse'?a*a+b*b<=1:Math.max(Math.abs(a),Math.abs(b))<=1)&&hits[j][id]===undefined)hits[j][id]=time
   })
  }
 }
 return {hits,path}
}
