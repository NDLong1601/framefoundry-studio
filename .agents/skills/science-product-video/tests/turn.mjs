// node tests/turn.mjs [thư mục chứa body.js của phim]
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'

const lib=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../film/lib/',import.meta.url)
const load=file=>import(new URL(file,lib))
const {stance,swing,person,route}=await load('body.js')
const {LOOKS}=await load('cast.js')
const {shoulder,wristOn}=await load('rig.js')
const {wristPoint}=await load('arm.js')
const {palmAt,contact}=await load('contact.js')
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const looks=Object.keys(LOOKS),sides=[-1,1],k=.59,ground=1360
assert.equal(looks.length,12)

// Đo cả tọa độ thực tế truyền vào drawHand khi kịch bản tự vẽ tay sau vật.
globalThis.Path2D=class {}
const moves=[],grad=()=>({addColorStop(){}})
const q=new Proxy({globalAlpha:1,translate:(x,y)=>moves.push([x,y]),createLinearGradient:grad,createRadialGradient:grad},
 {get:(o,key)=>o[key]??(()=>{})})
let arms=0,locks=0,slip=0,error=0,stepMax=0,gap=Infinity
for(const look of looks)for(const dir of sides)for(const mode of ['walk','run']){
 const half=[]
 for(let i=0;i<=96;i++){
  const c=i/96,o={look,mode,dir,x:540,ground,k,c,t:c},S=stance(o),flat=stance({...o,profile:0})
  const at=look+' '+mode+' '+dir+' @ '+c
  assert.ok(S.profile*dir>.99&&S.headYaw*dir>.8&&S.pelvis*dir>.65&&S.chest*dir>.67,at)
  assert.ok(Math.abs(S.lean)<.15,at+' chúi quá sâu')
  assert.equal(Math.abs(flat.chest)+Math.abs(flat.pelvis)+Math.abs(flat.headYaw),0)
  const width=S=>dist(...sides.map(s=>shoulder({...S,look},s)))
  assert.ok(width(S)<.82*width(flat),at+' vai chưa thu vào khi xoay')
  const hands=[],stride={}
  for(const s of sides){
   const h=swing(S,s,o),p=palmAt(S,s,o,h),leg=S.legs.find(g=>g.side===s)
   assert.ok(!p.over&&p.error<.001,at+' tay rảnh vượt tầm')
   if(s===dir)assert.ok((p.x-o.x)*dir>190*k,at+' tay xa khuất sau thân')
   hands.push([p.x,p.y])
   stride[s]=[leg.A[0],p.x]
   arms++
  }
  gap=Math.min(gap,dist(...hands))
  if(i===0||i===48)half.push({stride,S})
  if(i===20){
   const held={...o,auto:0,farArm:0}
   for(const s of sides)held[s<0?'left':'right']=contact(S,s,o,c,[-1,0,1,2],[o.x+s*175,845],{angle:1.8*s,lock:1})
   const {A}=person(q,c,held)
   for(const s of sides){
    const arm=s<0?A.L:A.R,h=s<0?held.left:held.right,p=palmAt(S,s,o,h)
    assert.equal(arm.behind,s===dir?1:0,at+' sai lớp gần xa')
    assert.ok(dist(p.j.A,arm.j.A)<1e-7&&dist(p.j.W,arm.j.W)<1e-7,at+' sai khớp vai hoặc cổ tay')
    const w=wristOn({...o,...S.o},s,h),point=wristPoint(arm.j)
    assert.ok(dist([w.x,w.y],[S.o.x+k*point[0],S.o.y+k*point[1]])<1e-7)
    assert.ok(Math.abs(w.a-point[2])<1e-7)
    arm.fore();moves.length=0;arm.hand('all')
    assert.ok(dist(moves[0],h.anchor)<1e-7,at+' bàn tay vẽ lệch khỏi vật')
   }
  }
 }
 const [a,b]=half
 assert.ok((a.S.chest-b.S.chest)*dir>.25&&(b.S.pelvis-a.S.pelvis)*dir>.25,'Vai và hông phải xoay ngược pha')
 for(const s of sides){
  const [x,h]=a.stride[s],[X,H]=b.stride[s]
  assert.ok((x-X)*s>250&&(H-h)*s>100,'Tay phải vung ngược chân cùng bên')
 }
}
assert.ok(gap>60,'Hai tay rảnh chồng lên nhau')

// Giữ vật xuyên suốt hai lần khởi hành và hai lần dừng, kể cả khi đổi hướng.
const marks=[[0,480],[.5,480],[2.3,1120],[3,1120],[4.8,480],[5.4,480]]
for(const look of looks){
 const last={}
 for(let i=0;i<=540;i++){
  const t=i/100,o={...route(t,marks,{k}),look,ground},S=stance(o)
  if(S.mode==='stand')assert.equal(Math.abs(S.chest)+Math.abs(S.pelvis)+Math.abs(S.headYaw),0)
  for(const g of S.legs){
   const s=g.side,target=[S.x+s*175,845+6*Math.sin(t)],angle=s*1.8
   const h=contact(S,s,o,t,[-1,0,5.4,6],target,{angle,lock:1}),p=palmAt(S,s,o,h)
   assert.ok(!p.over&&Math.abs(p.bend)<Math.PI/3)
   assert.ok(Math.abs(p.j.th-angle)<1e-7,'Đổi góc tay khi giữ vật')
   error=Math.max(error,dist([p.x,p.y],target))
   const old=last[s],foot=S.X(g.A)
   if(old){
    if(!old.air&&!g.air)slip=Math.max(slip,dist(foot,old.foot))
    for(const joint of ['A','E','W'])stepMax=Math.max(stepMax,k*dist(p.j[joint],old.j[joint]))
   }
   last[s]={j:p.j,foot,air:g.air}
   locks++
  }
 }
}
assert.ok(slip<1e-7&&error<1e-7&&stepMax<8)
console.log('Đạt',looks.length,'dáng,',arms,'tay rảnh,',locks,'lượt giữ. Trượt chân',slip,'px, lệch tay',error,'px. Bước khớp tay lớn nhất',stepMax.toFixed(3),'px ở 100 Hz.')
