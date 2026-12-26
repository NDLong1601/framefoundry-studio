// node tests/contact.mjs [thư mục lib của phim]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const lib=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../film/lib/',import.meta.url)
const {stance,swing,person}=await import(new URL('body.js',lib))
const {contact,palmAt,carry}=await import(new URL('contact.js',lib))
const times=[.2,.85,2,2.65]
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
let samples=0,maxError=0,maxJump=0
for(const mode of ['walk','stand','run'])for(const dir of [-1,1])for(const side of [-1,1]){
 for(const opt of [{},{pose:'push'},{angle:0}]){
  let prev
  for(let i=0;i<=720;i++){
   const t=i/240,o={x:520+30*t,ground:1320,k:.63,look:'nu-cong-so',mode,c:t*1.5,t,dir},S=stance(o)
   const target=[o.x+side*(260+20*Math.sin(t*2)),726+80*Math.cos(t*2)]
   const hand=contact(S,side,o,t,times,target,opt),p=palmAt(S,side,o,hand)
   if(t<=times[0]||t>=times[3])assert.deepEqual(hand,swing(S,side,o))
   if(t>=times[1]&&t<=times[2]){
    assert.equal(hand.pose[1],opt.pose==='push'?'flat':'grip')
    assert.equal(hand.pose[2],1)
    maxError=Math.max(maxError,dist([p.x,p.y],target))
    samples++
   }
   if(prev)maxJump=Math.max(maxJump,S.k*dist(prev.W,p.j.W),S.k*dist(prev.E,p.j.E))
   assert.ok(Math.abs(p.bend)<Math.PI/3)
   prev=p.j
  }
 }
}
assert.ok(samples>0&&maxError<1e-7)
assert.ok(maxJump<9,'Khuỷu hoặc cổ tay nhảy '+maxJump+' px trong 1/240 giây')

// So với toạ độ thật do actor() truyền cho drawHand(), không chỉ so hai mục tiêu.
globalThis.Path2D=class {}
const moves=[],grad=()=>({addColorStop(){}})
const q=new Proxy({translate:(x,y)=>moves.push([x,y]),createLinearGradient:grad,createRadialGradient:grad},
 {get:(o,k)=>o[k]??(()=>{})})
const o={x:520,t:1,k:.57,ground:1350,look:'nam-polo',mode:'walk',c:1.2,dir:-1,lean:.12,farArm:0,auto:0}
const S=stance(o)
o.left=contact(S,-1,o,o.t,times,[340,790],{pose:'push'})
o.right=contact(S,1,o,o.t,times,[727,830],{angle:.6,lock:1})
const {A}=person(q,o.t,o)
for(const [side,hand,arm] of [[-1,o.left,A.L],[1,o.right,A.R]]){
 moves.length=0
 arm.hand('all')
 const p=palmAt(S,side,o,hand)
 assert.ok(dist(moves[0],[p.x,p.y])<1e-7)
 assert.ok(p.error<1e-7)
}
assert.ok(Math.abs(A.R.j.th-.6)<1e-7)
const far=contact(S,1,o,1,times,[1500,300]),miss=palmAt(S,1,o,far)
assert.ok(miss.error>100&&miss.over>100)
assert.throws(()=>contact(S,1,o,1,[0,2,1,3],[530,700]),RangeError)
assert.throws(()=>contact(S,0,o,1,times,[530,700]),RangeError)
assert.throws(()=>contact(S,1,o,1,times,[NaN,700]),RangeError)
for(const [pose,expected] of [['grip',['fore','palm','prop','fingers']],['nam',['fore','back','prop','thumb']],['push',['fore','prop','all']]]){
 const log=[],arm={fore:()=>log.push('fore'),hand:part=>log.push(part)}
 carry(arm,contact(S,1,o,1,times,[727,830],{pose}),()=>log.push('prop'))
 assert.deepEqual(log,expected)
}
console.log('Đạt',samples,'mẫu giữ vật. Sai lệch lớn nhất',maxError,'px. Bước khuỷu/cổ tay',maxJump.toFixed(3),'px/khung ở 240 fps.')
