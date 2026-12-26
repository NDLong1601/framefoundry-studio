// node tests/arm-projection.mjs [thư mục chứa arm.js của phim]
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const lib=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../film/lib/',import.meta.url)
const {solve,UPPER,FORE,HAND}=await import(new URL('arm.js',lib))
const {LOOKS}=await import(new URL('cast.js',lib))
const {palmAt}=await import(new URL('contact.js',lib))
const {transform}=await import(new URL('rig.js',lib))
const xy=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])

// Đọc đúng đường đi trong mẫu. Thay riêng mốc lời để chạy được khi không có tệp ghi âm.
const cue={unwrap:2.76,walk:7.72,cat:8.56,choose:9.16,show:11.04,pink:12.04}
const inline=src=>'data:text/javascript;base64,'+Buffer.from(src).toString('base64')
const src=readFileSync(new URL('../film/examples/ban-chai-voice/blocking.js',import.meta.url),'utf8')
const {stage}=await import(inline(src.replace(/from ['"]\.\/(\w+\.js)['"]/g,(_,name)=>{
 const url=name==='beats.js'?inline('export const cue='+JSON.stringify(cue)):new URL(name,lib).href
 return 'from '+JSON.stringify(url)
})))

let minUpper=1,minFore=1,maxSlip=0,maxStep=0
function bones({A,E,W},at){
 for(const [a,b,len] of [[A,E,UPPER],[E,W,FORE]]){
  const d=Math.hypot(xy(a,b),a[2]-b[2])
  assert.ok(Math.abs(d-len)<1e-6,at+' thay đổi chiều dài xương')
 }
 const up=xy(A,E)/UPPER,fore=xy(E,W)/FORE
 minUpper=Math.min(minUpper,up)
 minFore=Math.min(minFore,fore)
 assert.ok(up>=.4&&fore>=.4,at+' hình chiếu bắp tay '+up.toFixed(3)+', cẳng tay '+fore.toFixed(3))
}

// Render song song có thể bắt đầu từ giữa cảnh. Tư thế phải độc lập với thứ tự tính.
const looks=['nu-o-nha',...Object.keys(LOOKS).filter(look=>look!=='nu-o-nha')]
assert.ok(LOOKS['nu-o-nha'])
assert.equal(looks.length,12)
function frame(n){
 const {body,o,b}=stage(n/30)
 return [-1,1].map(side=>{
  const h=side<0?o.left:o.right
  const p=palmAt(body,side,o,h)
  const at=film.look+' '+side+' @ '+(n/30).toFixed(3)+'s'
  bones(p.j,at)
  if(h.anchor)assert.ok(xy([p.x,p.y],h.anchor)<.5,at+' trượt điểm nắm')
  if(side<0&&n>=102&&n<=154){
   assert.equal(h.pose[1],'grip',at)
   const slip=xy([p.x,p.y],b)
   assert.ok(slip<.5,at+' tay lệch cán '+slip+' px')
   maxSlip=Math.max(maxSlip,slip)
  }
  return p.j
 })
}
for(const look of looks){
 globalThis.film={look}
 const samples=new Map([132,112,120].map(n=>[n,frame(n)]))
 let last
 // Hai đoạn có diễn viên. Bỏ khoảng chỉ có kính lúp và cảnh cận màn hình.
 for(let n=0;n<358;n++){
  if(n>=163&&n<227)continue
  const arms=frame(n)
  if(samples.has(n))assert.deepEqual(arms,samples.get(n))
  // Tay đang giữ bàn chải chỉ xoay nhẹ sau khi tách vỉ. Bắt cả lỗi lật khuỷu.
  if(last&&n>=105&&n<=154)for(const key of ['E','W']){
   const step=xy(arms[0][key],last[key])/UPPER
   assert.ok(step<.2,look+' khớp '+key+' nhảy '+step.toFixed(3)+' chiều dài bắp tay ở khung '+n)
   maxStep=Math.max(step,maxStep)
  }
  last=arms[0]
 }
}

// Giữ ca lỗi cũ ngay cả khi đường đi của mẫu đổi. Tọa độ tương đối so với vai ở khung 132.
// Quét thêm từ cổ tay sát mặt phẳng vai tới tay gần máy hơn, khóa cả góc và điểm nắm.
function mirror(x,y,z,angle,pole){
 const pair=[-1,1].map(s=>{
  const t=[x*s,y,z],at='tay '+s+' z='+z
  const j=solve([0,0],t,s,{angle:angle*s,lock:1,pole:[pole[0]*s,pole[1],pole[2]],grip:1})
  bones(j,at)
  assert.ok(Math.abs(j.th-angle*s)<1e-7,at)
  const center=transform(j.W[0],j.W[1],1,j.th,-s*22,-HAND)
  assert.ok(xy(center,t)<1e-6,at+' tuột vật')
  return j.E
 })
 const [l,r]=pair
 assert.ok(Math.hypot(l[0]+r[0],l[1]-r[1],l[2]-r[2])<1e-6,'Lệch đối xứng ở z='+z)
}
mirror(168.543,152.693,86,2.33334,[.64,.79,1.15])
for(let z=0;z<=48;z++)mirror(245,0,z,1.1,[.7,.3,1.5])

// Cổ tay đi qua trục gợi hướng khuỷu. Phép chiếu pole lên mặt phẳng khuỷu
// bằng 0 ngay giữa quãng, vẫn phải giữ độ dài xương và cùng phía gập.
for(const s of [-1,1]){
 let last
 for(const y of [-.01,0,.01]){
  const j=solve([0,0],[210*s,100+y,0],s,{angle:0,lock:1,pole:[210*s,154,0]})
  bones(j,'tay '+s+' qua trục pole')
  if(last)assert.ok(xy(last,j.E)<1,'Khuỷu lật khi pole song song với đường vai–cổ tay')
  last=j.E
 }
}
console.log('Đạt',looks.length,'tạo hình. Hình chiếu nhỏ nhất',minUpper.toFixed(3),minFore.toFixed(3),
 'lệch cán',maxSlip.toFixed(3),'px, bước khớp lớn nhất',maxStep.toFixed(3),'lần bắp tay.')
