// Run from the repository root with node .agents/skills/science-product-video/tests/gait.mjs
import assert from 'node:assert/strict'
import {stride,legPose,freeArm} from '../assets/kinematics.js'

const eq=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`)
for(const dir of [-1,1]){
 for(const side of [-1,1]){
  let last,stanceX
  for(let frame=0;frame<=240;frame++){
   const cycle=frame/120,bob=12*Math.cos(4*Math.PI*cycle)/.866
   const {root,knee,ankle,stance,pitch}=legPose({
    cycle,dir,side,walk:true,drop:0,seated:false,hip:-dir*30,bob
   })
   // Positive forward bend in both directions; the supporting foot and floor share a velocity.
   const [x,y]=ankle
   const bend=(knee[0]-root[0])*(y-root[1])-(knee[1]-root[1])*(x-root[0])
   assert.ok(dir*bend>=-1e-6)
   if(stance){
    const footX=x+dir*4*stride*cycle
    if(stanceX!==undefined)eq(footX,stanceX)
    stanceX=footX
    eq(pitch,0)
    eq(y+bob,1280-(side===dir?26:0))
   }else{
    stanceX=undefined
    assert.ok(y+bob<1280-(side===dir?26:0)+1e-6)
   }
   if(last)assert.ok(Math.hypot(x-last[0],y-last[1])<13)
   last=ankle
  }
  for(const drop of [0,.25,.5,.75,1]){
   const pose=legPose({cycle:0,dir,side,walk:false,drop,seated:false,hip:0,bob:0})
   assert.ok(side*pose.knee[0]>0)
   assert.ok(Math.abs(pose.knee[0]-pose.ankle[0])<60)
  }
 }
 const arm=phase=>freeArm(dir,phase,true,false,0,false,0)
 assert.ok((arm(0).x-arm(.5).x)*dir>0)
 for(let i=0;i<100;i++){
  const wrist=arm(i/100)
  eq(Math.hypot(wrist.x-wrist.elbow[0],wrist.y-wrist.elbow[1]),173)
 }
}
console.log('Both directions: stance, swing, knee, opposite arm and squat OK')
