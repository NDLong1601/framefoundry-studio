// Chân, bước, bánh xe tính bằng số: node .agents/skills/science-product-video/tests/chan.mjs <thư mục chứa film/lib dạng .mjs hoặc type module>
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const at=resolve(process.argv[2]),nap=f=>import(pathToFileURL(resolve(at,f)).href)
const {stance,REACH,BONE}=await nap('body.js'),{journey}=await nap('world.js'),{BIKE,spin}=await nap('ride.js')
let bad=0;const ok=(n,v,lim)=>{const g=v<=lim;if(!g)bad++;console.log(g?'ĐẠT':'HỎNG',n,+v.toFixed(3),'<=',lim)}
const k=.58,dt=1/240
for(const [ten,A] of [['đi đều',[[0,'walk',1.6]]],['chạy đều',[[0,'run',2.8]]],['đứng>đi>chạy',[[0,'stand'],[.5,'walk',1.7],[1.63,'run',2.9]]],['đi chậm>nhanh',[[0,'walk',.8],[1.1,'walk',2.1]]]])for(const dir of [1,-1]){
 let slip=0,bone=0,over=0,back=0,low=0,jump=0,air2=0,P=null,hj=0,hp
 for(let t=0;t<3;t+=dt){const j=journey(t,A,k),S=stance({...j,x:540,ground:1340,k,dir,t,soft:0});if(S.legs.every(g=>g.air))air2++
  const W=S.legs.map(g=>{const p=S.X(g.A);return {x:p[0]+dir*j.S,y:p[1],air:g.air||j.mode==='stand',side:g.side}})
  for(const g of S.legs){const d=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);if(j.mode!=='stand'&&g.over<=0){bone=Math.max(bone,Math.abs(d(g.R,g.K)-BONE),Math.abs(d(g.K,g.A)-BONE));const m=[(g.R[0]+g.A[0])/2];back=Math.max(back,-(g.K[0]-m[0])*dir)}over=Math.max(over,g.over);low=Math.max(low,S.X(g.A)[1]+59*k)}
  if(hp!==undefined)hj=Math.max(hj,Math.abs(S.hip[1]-hp)*k);hp=S.hip[1];if(P)W.forEach((w,i)=>{const p=P[i];if(!w.air&&!p.air)slip=Math.max(slip,Math.abs(w.x-p.x)/dt);jump=Math.max(jump,Math.hypot(w.x-dir*j.S-p.sx,w.y-p.y))});P=W.map(w=>({...w,sx:w.x-dir*j.S}))}
 ok(`${ten} dir ${dir}: chân chống trượt (px/giây)`,slip,1);ok('  xương dài ra',bone,.01);ok('  chân với hụt',over,.01);ok('  hông giật trong 1/240 giây (px)',hj,9);ok('  gối gập ngược',back,1);ok('  đế thấp nhất',low,1440);ok('  bàn chân nhảy trong 1/240 giây',jump,26);if(ten==='chạy đều')ok('  có lúc hai chân rời đất',air2?0:1,0)}
for(const n of ['scooter','bike']){let e=0,s0;for(let S=0;S<4000;S+=7){const a=spin(n,S,.6);if(s0!==undefined)e=Math.max(e,Math.abs((a-s0)*BIKE[n].R*.6-7));s0=a}ok(n+': bánh lăn lệch so với đất (px)',e,.001)}
process.exit(bad?1:0)
