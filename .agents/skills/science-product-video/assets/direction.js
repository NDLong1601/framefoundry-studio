// One stage map per authored beat. A reroute must have an actual renderer.
export function direct(q,plan,table){
 const routes=new Map()
 for(const scene of plan.shots){
  const entry=table[scene.at], draw=entry?.[scene.stage]
  if(typeof draw!=='function') throw Error('No '+scene.stage+' renderer for '+scene.at)
  routes.set(scene,draw)
 }
 return frame=>{
  const entry=table[frame.s.at]
  q.sceneDirection.authored=entry.mood // original expression curves for this mood only
  routes.get(frame.s)(frame)
 }
}
