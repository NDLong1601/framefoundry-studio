import assert from 'node:assert/strict'
import {flowState} from '../assets/pour.js'

// The renderer seeks arbitrary frames and renders out of order on multiple workers.
for(const overhead of [false,true]){
 let previous=0,tail=false,droplets=false
 for(let frame=0;frame<=160;frame++){
  const t=frame/100
  const f=flowState(overhead,t)
  assert.ok(f.volume>=previous-1e-8&&f.volume<=1)
  previous=f.volume
  assert.ok(f.points.every(p=>[p.x,p.y,p.r].every(Number.isFinite)&&p.r>=0))
  if(t>.18&&t<.61){
   assert.ok(f.points[0].r>f.points.at(-1).r)
   assert.ok(Math.hypot(f.impact.x,f.impact.y)<85)
   if(!overhead)assert.ok(Math.abs(f.impact.y)<.01)
  }
  if(t>f.stop&&f.strength>.1){
   tail=true
   assert.ok(f.points[0].age>0)
  }
  if(f.points.length===0&&f.drops.length)droplets=true
 }
 const end=flowState(overhead,1.4)
 assert.ok(tail&&droplets)
 assert.ok(end.volume>.999&&end.strength===0&&!end.points.length&&!end.drops.length)
 const sample=flowState(overhead,.42)
 flowState(overhead,.012)
 assert.deepEqual(sample,flowState(overhead,.42))
}
console.log('Both angles: fill, taper, contact, free tail, last drops and random seeks OK')
