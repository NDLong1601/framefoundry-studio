import assert from 'node:assert/strict'
import {schedule} from '../assets/schedule.js'
const W = [0,.4,1,2,3,4].map(s=>({s}))
const C = (at,until,priority,text,group)=>({at,until,priority,text,group})
const x=[C(0,null,1,'A'),C(3,4,2,'B')],copy=structuredClone(x)
assert.deepEqual(schedule(x,W,6).map(c=>[c.s,c.e]),[[0,2],[2,3]])
assert.deepEqual(x,copy)
assert.equal(schedule([C(0,null,3,'A','g'), C(0,null,2,'B','g'), C(0,null,1,'C','g')],W,6).length,2)
assert.deepEqual(schedule([C(0,1,1,'Son'),C(2,3,5,' son '),C(5,null,9,'Cuối')],W,4.5).map(c=>c.text),[' son '])
const ten=Array.from({length:11},(_,s)=>({s}))
assert.deepEqual(schedule(ten.slice(0,-1).map(({s})=>C(s,s+1,s,String(s))),ten,10).map(c=>c.at),[2,3,4,5,6,7,8,9])
for(const c of [C(-1,1,1,'bad'),C(1,0,1,'bad'),C(0,10,1,'late')])
 assert.throws(()=>schedule([c],W,6),/Invalid motion cue/)
console.log('V8 motion schedule passed')
