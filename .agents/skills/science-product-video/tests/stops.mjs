// node .agents/skills/science-product-video/tests/stops.mjs [thư mục chứa body.js]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const source=process.argv[2]?pathToFileURL(resolve(process.argv[2],'body.js')):new URL('../film/lib/body.js',import.meta.url)
const {route,stance,swing,ANKLE,BONE}=await import(source)
const {LOOKS}=await import(new URL('./cast.js',source))
const {palmAt}=await import(new URL('./contact.js',source))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const ground=1330
let slip=0,over=0,jump=0,back=0,hand=0,hip=0,tests=0
function check(stops,k,look,hz){
 const frame=t=>{
  const p=route(t,stops,{k}),camera=157*Math.sin(t*.8)
  const o={...p,x:p.x-camera,ground,look},S=stance(o)
  const world=P=>{const [x,y]=S.X(P);return [x+camera,y]}
  const foot=s=>{
   const g=S.legs.find(l=>l.side===s),w=swing(S,s,o)
   const A=world(g.A),R=world(g.R),K=world(g.K)
   if(!g.air)assert.ok(Math.abs(A[1]+k*ANKLE-ground)<1e-7)
   assert.ok(A[1]+k*ANKLE<=ground+1e-7)
   back=Math.max(back,(.5*(R[0]+A[0])-K[0])*p.dir)
   over=Math.max(over,g.over,dist(g.R,g.K)-BONE,dist(g.K,g.A)-BONE)
   return {A,R,K,air:g.air,yaw:g.yaw,pitch:g.pitch,palm:[w.x+camera,w.y]}
  }
  return {x:p.x,mode:p.mode,dir:p.dir,feet:[foot(1),foot(-1)],H:world(S.hip),face:[S.o.x+camera,S.o.y]}
 }
 let prev,landings=0
 for(let i=-2;i<(stops.at(-1)[0]+.2)*hz;i++){
  const t=i/hz,F=frame(t)
  const j=stops.findLastIndex(([a])=>a<=t)
  const x=stops[Math.max(j,0)][1],to=stops[j+1]?.[1]??x
  if(to===x){
   assert.equal(F.mode,'stand')
   assert.equal(F.x,x)
   assert.ok(Math.abs(F.face[0]-x)<1e-7)
   assert.ok(!F.feet.some(f=>f.air))
  }else{
   assert.equal(F.dir,Math.sign(to-x))
   assert.ok((F.x-x)*F.dir>=-1e-7&&(to-F.x)*F.dir>=-1e-7)
  }
  assert.ok(F.feet.some(f=>!f.air))
  if(prev){
   hip=Math.max(hip,Math.abs(F.H[1]-prev.H[1])*hz)
   F.feet.forEach((g,j)=>{
    const p=prev.feet[j]
    if(!g.air&&!p.air){
     slip=Math.max(slip,dist(g.A,p.A)*hz)
     assert.ok(Math.abs(p.yaw-g.yaw)<1e-7&&Math.abs(p.pitch-g.pitch)<1e-7)
    }
    if(p.air&&!g.air){
     assert.equal(F.mode,'walk','Chân phải chạm đất khi phim vẫn ghi được tiếng bước')
     landings++
    }
    hand=Math.max(hand,dist(g.palm,p.palm)*hz)
    jump=Math.max(jump,dist(g.A,p.A)*hz)
   })
  }
  prev=F
 }
 for(const [t,x] of stops){
  const a=frame(t-1e-7),b=frame(t+1e-7)
  assert.ok(Math.abs(frame(t).x-x)<1e-8)
  assert.ok(dist(a.face,b.face)<.001)
  for(let j=0;j<2;j++)for(const key of ['A','R','K','palm']){
   assert.ok(dist(a.feet[j][key],b.feet[j][key])<.001,'Bị giật tại '+t+' ở '+key)
  }
 }
 assert.ok(landings>=2*stops.slice(1).filter(([,x],i)=>x!==stops[i][1]).length)
 tests++
}
for(const hz of [30,240]){
 check([[0,1190],[.55,1190],[1.5,855],[3.5,855],[4.44,1160],[9,1160]],.58,'nu-cong-so',hz)
 check([[0,855],[.9,1190],[1.8,855]],.58,'nam-polo',hz)
 for(const k of [.50,.58,.62])for(const d of [250,305,335,377,480,620,710,830,1000]){
  const t=d/410
  check([[0,115],[t,115+d],[t+.5,115+d],[2*t+.5,115]],k,'nu-dao-pho',hz)
 }
}
assert.throws(()=>route(0,[[0,0],[0,17]]),RangeError)
assert.throws(()=>route(0,[[0,0]],{k:0}),RangeError)
// Tay rảnh từng duỗi quá tầm trong 28 khung đầu của mẫu tương tác khi đi trái.
// Đo lại từ vai bằng bộ giải của nhân vật, kể cả lúc đổi chiều và thân nghiêng.
let arms=0,palmError=0
const walk=[[-.22,1190],[1.08,855],[2.56,855],[4.04,1210],[8,1210]]
for(const look of Object.keys(LOOKS))for(let i=0;i<240;i++){
 const t=i/30,p=route(t,walk),o={...p,look,ground:1380,lean:p.lean-.135*Math.sin(2*t)},S=stance(o)
 for(const side of [-1,1]){
  const hand=swing(S,side,o),arm=palmAt(S,side,o,hand)
  assert.equal(arm.over,0,look+' vượt tầm tại '+t+' tay '+side)
  palmError=Math.max(palmError,arm.error)
  arms++
 }
}
console.log({tests,slip,over,back,jump,hand,hip,arms,palmError})
assert.ok(arms>=5760&&palmError<.01)
assert.ok(slip<1e-6&&over<1e-6&&back<1e-5)
assert.ok(jump<3100&&hand<3000&&hip<1100)
