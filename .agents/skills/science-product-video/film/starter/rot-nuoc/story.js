// Bếp buổi sáng. Thử nhịp đi, đưa cốc, ấn nút, nhả nước rồi đi tiếp.
// Thay dáng máy, cốc và mốc thao tác theo lời đọc, giữ cùng một điểm dưới vòi.
export const DRAFT=true
import {sin,PI,mix,sat,step,group,grad,path,box,circle,oval,stroke,white,spark} from './lab.js'
import {K,exposer} from './motion.js'
import {titles,subs} from './style.js'   // kiểu chữ, phụ đề theo film.json kieu
import {person,stance,route} from './body.js'
import {contact,carry} from './contact.js'
import {world} from './world.js'
import {blink} from './act.js'
import {D,CAP,WORDS} from './words.js'

const routeX=[[-.25,388],[1.56,840],[5.45,840],[7.55,292]],push=[1.78,2.5,4.72,5.43],hold=[-1,-.5,8,9]
const start=push[1]+.13,stop=push[2]-.11,delay=.21
export const HIT=D*2.66/7.2,COVER=D*.55
export function blocking(t){
 const u=t*7.2/D,p=route(u,routeX,{k:.6}),scroll=K(u,[0,140],[1.84,450],[3.6,505],[5.14,472],[7.2,-40])
 const ready=step(1.17,2.08,u)*step(5.38,4.94,u)
 const down=step(push[1],push[1]+.19,u)*step(push[2],push[2]-.18,u)
 const o={...p,x:p.x-scroll,t:u,ground:1370,look:film.look,auto:0,farArm:0,
  lean:p.lean+.065*ready+.02*sin(3*u)*down,turn:.76-1.38*step(4.97,5.66,u),dx:.82-1.5*step(4.97,5.66,u),
  tilt:.06*sin(3*u),dy:.73-.74*step(2,2.35,u)*step(3,2.66,u),nod:.45*ready+.13*sin(4*u),
  joy:.18+.75*step(4.3,5.6,u),close:blink(u,2.37,.24)}
 const S=stance(o),sway=9*sin(4*PI*p.c)*p.stepPlan.weight
 // Hứng sát miệng vòi lúc đầu để nước khỏi bắn, hạ cốc dần khi nặng tay.
 const lower=K(u,[2.28,900],[2.65,907],[4.56,957],[4.86,962])
 const cup=[mix(p.x+90,1080,ready)-scroll,mix(898+sway+10*sin(u*5),lower,ready)]
 const handle=[cup[0]-79,cup[1]+7],button=[1196-scroll,704+13*down]
 o.left=contact(S,-1,o,u,hold,handle,{z:70})
 o.right=contact(S,1,o,u,push,button,{pose:'push',z:60,pole:[0,-.46,1.5]})
 const fill=sat((u-start-delay)/(stop-start))
 return {u,o,S,scroll,down,cup,handle,button,hold,push,fill}
}
const edge='#223653',teal='#097e90'
// Máy đặt dưới sàn, gốc ngang ở tâm vòi. Cả nút và tay phải dùng cùng hành trình 13 px.
function cooler(q,{u,down,button,scroll}){
 const X=1080-scroll
 group(q,X,0,1,()=>{
  oval(q,74,1342,231,26,'#682e4c44')
  for(const x of [-52,189])box(q,x,1310,42,39,10,edge)
  // Bình úp, mặt nước và bọt khí.
  box(q,-41,378,221,211,59,grad(q,-41,0,180,0,'#56b5de','#c6ffff','#258ac9'),edge,7)
  const level=417+19*step(start,stop,u)
  box(q,-32,level,203,556-level,27,'#1c9edf')
  oval(q,69,level,99,14,'#69e8fc')
  for(let i=0;i<5;i++){
   const v=(i/5+u*.33+step(2.7,4.55,u)*1.9)%1
   circle(q,48+14*i+10*sin(i+u*4),546-(535-level)*v,3+7*sin(PI*v),'#c8fbffbb')
  }
  for(const y of [410,500,535])box(q,-45,y,228,14,6,'#cffbff99',edge,3)
  box(q,-12,428,14,59,7,'#ffffff99')
  box(q,13,561,115,53,14,edge)
  // Vỏ máy, hốc vòi tối làm nền cho cốc.
  box(q,-111,595,376,730,37,grad(q,-110,0,265,0,'#bbd4e8','#fcffff','#f3ffff','#84b2d2'),edge,8)
  box(q,-89,648,241,410,28,grad(q,32,663,32,1055,'#152e51','#346482'),edge,6)
  box(q,-92,647,248,104,21,'#5385a2',edge,6)
  box(q,-27,717,54,57,13,'#bcdcf2',edge,6)
  box(q,-23,758,46,20,6,edge)
  box(q,-85,1039,233,23,10,'#588ba2',edge,5)
  for(let i=0;i<9;i++)box(q,-70+i*24,1045,15,9,4,edge)
  for(let i=0;i<5;i++)box(q,-7,1168+i*21,154,10,5,'#8cadc3')
  box(q,184,654,44,196,18,edge)
  for(let i=0;i<5;i++)circle(q,206,681+i*34,9,down>i/6?'#82ffe4':'#47708a')
  box(q,74,667,84,89,32,edge)
  const by=button[1]
  circle(q,116,by,40,down>.45?'#64ffc7':'#ffb552',edge,5)
  path(q,'M116 '+(by-23)+' q-34 43 0 43 q34 0 0 -43',teal)
 })
}

// Nước mất 0,21 giây để rơi. Đuôi dòng chảy rơi nốt sau khi nhả nút.
function stream(q,u,x,y){
 const top=778,h=y-top
 const a=sat((u-stop)/delay)**2,b=sat((u-start)/delay)**2
 if(b<=a)return
 const ya=top+h*a,yb=top+h*b
 for(const [off,w,c] of [[0,22,'#1769ae'],[0,16,'#52dcff'],[-4,4,'#ebffff']])
  stroke(q,[[x+off,ya],[x+off,yb]],c,w)
 for(let i=0;i<4;i++){
  const v=(i*.25+u*3.6)%1
  if(v>a&&v<b)circle(q,x+3,top+h*v,3,'#f0ffff')
 }
}
function glass(q,{u,cup:[x,y],fill}){
 const flow=step(start+.16,start+.24,u)*step(stop+.31,stop+.14,u)
 const water=55-100*fill,rock=3*sin(15*u)*step(4.85,5.55,u)
 // Tay nắm bên trái. Mép sau và mặt nước nằm sau thành trước của cốc.
 group(q,x,y,1,()=>{
  for(const [w,c] of [[27,edge],[18,'#cdf8ff'],[6,'#ffffff']])path(q,'M-45 -39H-73Q-91 -39 -91 -19V27Q-91 47 -70 47H-42',null,c,w)
  path(q,'M-61 -71L-49 52Q-47 70 -29 70H29Q47 70 49 52L61 -71Z','#c3f6ff77',edge,7)
  oval(q,0,-71,61,11,'#dcfaff66','#dcffff',5)
 })
 stream(q,u,x,y+water)
 group(q,x,y,1,()=>{
  if(fill>0){
   q.save()
   const W=44+9*fill
   q.clip(new Path2D('M-56 -64L-44 54Q-42 63 -30 63H30Q42 63 44 54L56 -64Z'))
   group(q,0,water,1,()=>{
    box(q,-80,0,160,145,0,grad(q,0,0,0,130,'#39dcff','#137ed9'))
    oval(q,0,0,W,9,'#94f6fe')
    for(let i=0;i<9;i++){
     const v=(u*1.6+i*.29)%1
     circle(q,-32+i*8,(55-water)*v,1.8+2.9*sin(v*PI),'#d8fffb')
    }
   },rock*.017)
   q.restore()
   if(flow)for(let i=0;i<6;i++){
    const v=(u*3+i/6)%1
    circle(q,(i%2?1:-1)*v*42,water-26*sin(v*PI),4*flow,'#c8feff')
   }
  }
  path(q,'M-60 -72Q0 -50 60 -72',null,'#f0ffff',5)
  stroke(q,[[-42,-37],[-38,5]],'#ffffffbb',8)
  stroke(q,[[41,-43],[34,42]],'#ffffff99',4)
  path(q,'M-41 56Q0 66 41 56',null,'#dcffff',6)
  if(u>4.8)spark(q,54,-69,13+7*sin(8*u),white,u)
 })
}
export function draw(q,t,clean=false){
 t=Math.max(0,Math.min(D-.001,t))
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineJoin=q.lineCap='round'
 const scene=blocking(t),{u,o,scroll}=scene
 const pour=u>=2.72&&u<4.57,press=u>=1.59&&u<5.5
 q.save()
 if(pour){
  // Theo dòng nước từ đầu vòi tới sát miệng cốc.
  const z=K(u,[2.72,2.36],[3.68,2.91],[4.57,2.48])
  q.translate(540,960);q.scale(z,z)
  q.translate(-scene.cup[0]-K(u,[2.72,60],[3.9,40],[4.57,56]),-K(u,[2.72,775],[3.89,884],[4.57,825]))
 }else{
  const z=press?K(u,[1.59,1.41],[2.72,1.8],[4.57,1.75],[5.5,1.4]):K(u,[0,1.2],[1.1,1],[1.59,1.09],[5.5,1.14],[6.16,1],[7.2,1.22])
  q.translate(540,290);q.scale(z,z);q.translate(-540,-290)
 }
 world(q,u,scroll,[['bep',0]])
 cooler(q,scene)
 const {A}=person(q,u,o)
 A.R.fore();A.R.hand('all')
 carry(A.L,o.left,()=>glass(q,scene))
 q.restore()
 if(!clean)letters(q,t)
}
export function letters(q,t){
 titles(q,t,[
  ['KHÁT QUÁ!',258,103,white,-.2],['ĐƯA CỐC VÀO',258,90,'#fff08a',D*1.27/7.2],
  ['NHẤN GIỮ NÚT',258,90,white,D*2.47/7.2],['SẮP ĐẦY RỒI!',258,92,'#fff08a',D*3.63/7.2],
  ['NHẢ TAY NÀO',258,90,white,D*4.58/7.2],['ĐỦ RỒI, ĐI THÔI!',258,86,'#fff08a',D*5.57/7.2]])
 subs(q,t,CAP,WORDS,1190)
}
export const expose=exposer(draw,letters,[[0,D]])
