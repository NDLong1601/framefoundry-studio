// node tests/interact.mjs [thư mục lib] — chạy trực tiếp blocking() của hai bài tập.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const lib=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../film/lib/',import.meta.url)
const {LOOKS}=await import(new URL('cast.js',lib))
const {palmAt}=await import(new URL('contact.js',lib))
const {ANKLE,swing}=await import(new URL('body.js',lib))
const {windowAnchor}=await import(new URL('apartment.js',lib))
// Tệp mẫu chỉ có words.js sau khi tạo phim. Cấp thời lượng mẫu và định tuyến
// các import còn lại về bộ khung, không ghi gì vào dự án hay thư mục mẫu.
function scene(name,duration){
 const source=readFileSync(new URL('../film/starter/'+name+'/story.js',import.meta.url),'utf8')
  .replace("from './words.js'","from 'data:text/javascript,export const D="+duration+",CAP=[],WORDS=[]'")
  .replaceAll("from './","from '"+lib.href)
 return import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'))
}
const {blocking}=await scene('tuong-tac',8)
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const fps=120,looks=Object.keys(LOOKS)
assert.equal(looks.length,12)
let error=0,slip=0,jump=0
for(const look of looks){
 globalThis.film={look}
 const phases=[],prev={}
 let lastOpen=0,lastX,lastPot,carried=0,placed=false
 for(let i=0;i<=8*fps;i++){
  const {u,S,o,scroll,pot,handle,hold,slide,open}=blocking(i/fps)
  const at=look+' @ '+u.toFixed(3)+'s',X=S.x+scroll,base=[pot[0]+scroll,pot[1]+66]
  const phase=S.mode==='stand'?0:S.dir
  if(phase!==phases.at(-1))phases.push(phase)
  if(i&&phase)assert.ok((X-lastX)*phase>=-1e-6,at+' đi ngược hướng')
  if(!phase)assert.ok(S.legs.every(g=>!g.air),at+' dừng nhưng chân còn nhấc')
  for(const g of S.legs){
   const s=g.side,foot=S.X(g.A),old=prev[s],left=s===-1
   const h=left?o.left:o.right,[a,b,c,d]=left?hold:slide
   const p=palmAt(S,s,o,h)
   assert.ok(p.over<.001,at+' tay với quá tầm')
   if(!g.air){
    assert.ok(Math.abs(foot[1]+S.k*ANKLE-S.ground)<.001,at+' chân không chạm sàn')
    if(old&&!old.air)slip=Math.max(slip,Math.abs(foot[0]+scroll-old.x))
   }
   if(u>=b&&u<=c){
    assert.equal(h.grip,1,at+' buông tay sớm')
    error=Math.max(error,dist([p.x,p.y],left?pot:handle))
   }
   if(u<=a||u>=d)assert.deepEqual(h,swing(S,s,o),at+' chưa trả tay về dáng tự do')
   if(old)jump=Math.max(jump,S.k*dist(old.j.E,p.j.E),S.k*dist(old.j.W,p.j.W))
   assert.ok(Math.abs(p.bend)<Math.PI/3,at+' cổ tay gập quá 60 độ')
   prev[s]={x:foot[0]+scroll,air:g.air,j:p.j}
  }
  if(u<=hold[1])assert.ok(dist(base,[640,1080])<.001,at+' chậu rời kệ trước khi cầm')
  if(phase===1&&u<hold[2]){
   assert.ok(o.left.grip===1&&base[1]<1020,at+' chậu chưa nhấc khỏi kệ')
   carried+=X-lastX
  }
  if(u>=hold[2]){
   assert.ok(base[0]>=970+63&&base[0]<=1914-63&&Math.abs(base[1]-1064)<.001,at+' chậu trượt khỏi bệ')
   if(placed)assert.ok(dist(lastPot,base)<.001,at+' chậu còn đi theo tay')
   placed=true
  }
  assert.ok(open>=lastOpen&&open<=1,at+' cửa trượt sai hướng')
  if(open>lastOpen)assert.ok(!phase&&o.right.grip===1&&o.left.grip===1,at+' cửa trượt khi chưa cầm chắc')
  assert.ok(dist([handle[0]+scroll,handle[1]],windowAnchor(open))<.001,at+' lệch tay nắm')
  lastOpen=open;lastPot=base;lastX=X
 }
 assert.deepEqual(phases,[-1,0,1,0,1,0],look+' đi lấy đồ, đổi hướng, mang đến cửa rồi bước sang bên')
 assert.ok(carried>250&&placed&&lastOpen===1,look+' chưa mang chậu tới cửa, mở cửa và đặt chậu')
}
const {blocking:pour}=await scene('rot-nuoc',7)
for(const look of looks){
 globalThis.film={look}
 let previous=0,pressed=false,leaving=false
 for(let i=0;i<7*fps;i++){
  const {u,S,o,scroll,down,fill,cup,button,handle,push}=pour(i/fps)
  const left=palmAt(S,-1,o,o.left),right=palmAt(S,1,o,o.right)
  const at=look+' @ '+u.toFixed(3)+'s'
  assert.ok(left.over<.001&&right.over<.001,at+' tay vượt tầm')
  error=Math.max(error,dist([left.x,left.y],handle))
  if(down>0){
   assert.ok(o.right.anchor&&S.mode==='stand',at+' nút lún khi chưa dừng hoặc chưa chạm')
   error=Math.max(error,dist([right.x,right.y],button))
   pressed=true
  }
  assert.ok(fill>=previous&&fill<=1,at+' nước tràn hoặc tụt')
  if(fill>previous)assert.ok(pressed&&Math.abs(cup[0]+scroll-1080)<.001,at+' cốc lệch khỏi vòi')
  if(u>push[3]&&S.mode==='walk'){
   assert.ok(fill===1&&!down&&!o.right.anchor,at+' mang cốc đi trước khi dứt nước')
   leaving=true
  }
  previous=fill
 }
 assert.ok(leaving,look+' chưa mang cốc đi')
}
assert.ok(error<.001,'Tay lệch điểm bám '+error+' px')
assert.ok(slip<.001,'Chân chống trượt '+slip+' px')
assert.ok(jump<15,'Khuỷu hoặc cổ tay nhảy '+jump+' px ở 120 fps')
console.log('Đạt',looks.length,'dáng. Lệch tay',error.toFixed(4),'px, trượt chân',slip.toFixed(4),'px, bước tay lớn nhất',jump.toFixed(2),'px ở',fps,'fps.')
