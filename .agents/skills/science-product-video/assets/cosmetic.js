import {group,grad,oval,circle,box,stroke,path,sin,cos,step,mix,spark,rng,PI} from './lab.js'
import {portrait,mouthPoint} from './portrait.js'
import {lacquer,brush,strokeAt,imprint,rose,apricot,tea} from './lip.js'
import {perform} from './blocking.js'
const milk='#fff3de',ink='#442439'
const themes={
 finish:['#621433','#ea6f70','#ffdbab','#a82350'],
 compare:['#593565','#a47fb2','#ffe1bd','#81456a'],
 transfer:['#163655','#39a6a2','#fddd9e','#14435a']
}

function light(q,x,y,r,c){
 const g=q.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');circle(q,x,y,r,g)
}

function set(q,theme,t){
 if(q.artV8)return q.artV8(q,t)
 const [a,b,c,d]=theme
 box(q,-180,-260,1440,2420,0,grad(q,0,0,460,1910,a,b,c,d))
 if(theme===themes.transfer){
  const dx=38*sin(t*.65)
  box(q,0,0,1080,1920,0,grad(q,0,0,0,1830,'#194065','#68d2c7','#ffe599','#b15b42'))
  circle(q,814+dx,418,151,'#fff7bc')
  const rand=rng(372)
  for(let i=0;i<14;i++){
   const x=i*100-160+dx,y=584+rand()*418
   box(q,x,y,135,970,0,i%2?'#386076':'#317078')
   for(let j=0;j<7;j++)box(q,x+30,y+55+j*88,42,59,4,'#f6df935a')
  }
  for(let j=0;j<6;j++)box(q,j*250-58+dx,-5,251,204,69,j%2?'#dd553a':'#ffe2b3')
  for(const x of [133,883])stroke(q,[[x+dx,160],[x+dx,1455]],'#124056',25)
  for(let j=0;j<9;j++)box(q,-15,1368+79*j,1110,80,0,j%2?'#71343a':'#813c3b','#b75e42',5)
  oval(q,526,1148,870,399,grad(q,0,1091,0,1590,'#ffe1a1','#c3734b'))
  light(q,842,480,592,'#ffdb8b66')
  return
 }
 if(theme===themes.compare){
  const pan=33*sin(.84*t)
  for(let j=0;j<12;j++)for(let i=-1;i<8;i++)
   box(q,i*172+pan,j*172,172,172,0,(i+j)%2?'#ecb0be':'#ffd5c4')
  group(q,540,874,1,()=>{
   for(let j=0;j<18;j++)oval(q,484*cos(j*PI/9),613*sin(j*PI/9),170,186,'#9163aa')
   oval(q,0,0,594,720,grad(q,120,-580,0,620,'#754690','#d59dd2'))
   for(let j=0;j<17;j++)spark(q,490*cos(j*PI/8),622*sin(j*PI/8),19+9*sin(t*2+j),milk)
  },sin(.7*t)*.12)
  return
 }
 group(q,540+38*sin(.8*t),0,1,()=>{
  box(q,-411,93,822,1611,397,grad(q,0,80,0,1720,b,c,milk),milk,8)
  box(q,-433,71,866,1658,419,null,'#ffdfa7ad',3)
  for(const x of [-177,177])stroke(q,[[x,143],[x,1543]],'#fff5e446',12)
  stroke(q,[[-400,557],[400,557]],'#fff5e446',12)
 })
 light(q,779,376,572,'#fff6d9c4')
 const r=rng(751)
 for(let i=0;i<24;i++){
  const x=r()*1170-45+22*sin(i+t),y=(r()*2100-22*t+2100)%2100
  circle(q,x,y,7+44*r(),'#fff2cf48')
 }
 for(const side of [-1,1]){
  group(q,540+side*490,1920,side,()=>{
   for(let j=0;j<6;j++){
    group(q,0,0,1,()=>{
     path(q,'M0 0Q-282 -287 -42 -673Q122 -372 0 0',grad(q,0,-621,0,-20,j%2?b:c,d))
     stroke(q,[[0,0],[-46,-587]],'#ffe7c276',4)
    },-.36*j+.44+.025*sin(2*t+j))
   }
  },0,1)
 }
}

function product(q,img,x,y,h,angle){
 const w=h*img.width/img.height
 group(q,x,y,1,()=>{
  q.shadowColor='#4b0a2873';q.shadowBlur=24;q.shadowOffsetY=15
  q.drawImage(img,-w/2,-h/2,w,h)
 },angle)
}

function smear(q,x,y,width,angle,color,amount=1,gloss=true){
 group(q,x,y,width/650,()=>{
  const r=rng(174)
  q.beginPath();q.rect(-326,-160,651*amount,320);q.clip()
  path(q,'M-311 -27 Q-246 -134 245 -76L311 -16L258 45Q-52 51 -274 81Q-337 44 -311 -27',grad(q,0,-79,0,71,color,'#ffc4aa',color,color,ink))
  for(let j=0;j<75;j++){
   const dy=r()*125-62
   path(q,'M'+(-301+55*r())+' '+dy+'q226 -19 '+(471+130*r())+' '+(-r()*24),null,j%3?color:'#ffcbad77',1+r()*3)
  }
  if(gloss)path(q,'M-273 -1 Q-81 -62 167 -45Q60 -18 -273 -1','#fff6dbe0')
 },angle)
}

function rim(q,x,y,k,angle,mark,t){
 group(q,x,y,k,()=>{
  const glass='M-188 0L-131 358Q0 421 131 358L188 0Z'
  path(q,glass,grad(q,-170,0,170,0,'#fff7d8','#fff5d5a6','#ffc796b0','#fffbeb'),milk,6)
  q.save();q.clip(new Path2D(glass))
  group(q,0,92,1,()=>{
   box(q,-272,0,544,445,0,grad(q,0,0,23,342,'#f3b275','#c76d40','#733229'))
   oval(q,0,0,263,42,'#ffdeae')
  },-angle*.88)
  for(let i=0;i<16;i++){
   const xx=(i%6-2.5)*47+(i>11?40:0),yy=341-45*Math.floor(i/6)+12*cos(i)
   circle(q,xx,yy,22,'#3b1a25');circle(q,xx-6,yy-8,6,'#d19167')
  }
  path(q,'M-168 0L-112 376L-71 387L-101 0','#fffede49')
  stroke(q,[[146,54],[104,323]],'#fffde5ae',11)
  q.restore()
  oval(q,0,0,188,58,'#fff3d9d9',milk,8)
  oval(q,0,0,176,48,grad(q,0,-44,0,48,'#996552','#e7b28c','#ffeac7'))
  if(mark)imprint(q,-37,48,.235,mark,t)
 },angle)
}

function grip(q,x,y,k){
 const warm=q.sceneDirection?.cast?.profile?.hair==='spike'
 const skin=warm?'#bc785c':'#ed9b77', shade=warm?'#daa079':'#ffdab2'
 group(q,x,y,k,()=>{
  path(q,'M40 -63Q164 -61 155 65L827 1260L604 1345L55 124Q-13 85 40 -63',skin,ink,5)
  for(let j=0;j<4;j++){
   box(q,-50+j*7,-59+41*j,165-j*12,45,22,grad(q,0,41*j-55,0,41*j-18,shade,skin),'#974745',3)
   oval(q,-24+j*7,-39+41*j,16,12,warm?'#d58677':'#f2a193')
  }
 })
}
function handset(q,x,y,k,t,u,match){
 group(q,x,y,k,()=>{
  box(q,-204,-375,408,750,63,ink,'#f5c790',10)
  box(q,-186,-356,372,712,48,'#fff6e5')
  box(q,-53,-343,106,21,20,ink)
  if(match){
   box(q,-169,-270,338,376,32,'#ffd1ac')
   lacquer(q,0,-66,.5,t,{color:rose})
   smear(q,0,203,302,-.15,rose)
  }else{
   q.save();q.beginPath();q.rect(-180,-291,360,609);q.clip()
   for(let j=0;j<5;j++){
    const y=-220+j*246-374*step(.11,.82,u)
    box(q,-160,y-55,320,213,31,j%2?'#ffcfae':'#edd0ce')
    lacquer(q,-14,y+9,.33,t,{color:j%2?tea:rose})
    for(let z=0;z<4;z++)spark(q,-99+43*z,y+104,19,'#b3434e')
   }
   q.restore()
  }
  grip(q,170,119,1.22)
 },-.13+.043*sin(3*t))
}

function macro(q,t,u,s){
 const kind=s.event,dry=['dry','fracture','matte'].includes(kind)
 const swipe=['apply','matte'].includes(kind)
 const color=dry?'#9b3549':rose
 const warm=q.sceneDirection?.cast?.profile?.hair==='spike'
 const strokeMask=swipe?strokeAt(u,s.contact):null
 const amount=kind==='fracture'?step(.07,.69,u):kind==='dry'?.64+.27*u:kind==='matte'?.41:kind==='layers'?0:.14
 const wet=dry?0:kind==='layers'?1-.97*step(.32,.86,u):kind==='silk'?.67+.33*u:.88
 if(q.artV8)q.artV8(q,t,true)
 else{
 box(q,0,0,1080,1920,0,warm?grad(q,0,0,923,1888,'#914948','#cc8c69','#be7e5c','#904748'):grad(q,0,0,923,1888,'#d76d64','#ffd3a3','#f2a178','#bc5e56'))
 light(q,223,685,720,warm?'#ffedbd57':'#ffedbdc9')
 const r=rng(7)
 for(let j=0;j<470;j++)circle(q,r()*1080,r()*1920,r()*3,'#af52411a')
 }
 const scale=kind==='fracture'?1.63+1.27*step(.04,1,u):1.48+.18*(s.move==='push'?u:1-u)
 const layer=kind==='layers'
 const y=layer?679:898+24*sin(t*2.3)
 group(q,540,y,scale,()=>{
  if(!q.artV8){
  path(q,'M-28 -486Q-26 -363 -105 -297Q-154 -233 -63 -214Q-9 -177 68 -214Q116 -219 124 -247Q54 -222 15 -372L8 -493Z',grad(q,0,-451,0,-201,'#b9634b00','#b9634b19','#b9634b61'))
  oval(q,-29,-270,36,17,'#ffefc584')
  }
  lacquer(q,0,0,1,t,{color,dry:amount,strokeMask,wet})
  if(swipe){
   const {tip,down}=strokeMask
   brush(q,tip.x,tip.y,1,color,down)
   q.record?.({kind:'lip',x:tip.x,y:tip.y,side:tip.side,down})
  }
 })
 if(layer){
  const y=1150
  path(q,'M87 1146Q263 1094 505 1142T993 1134L993 1290Q815 1334 502 1291T87 1299Z',grad(q,0,1113,0,1302,rose,'#e57f72','#feaa84'))
  stroke(q,Array.from({length:65},(_,i)=>[90+14*i,y-31*cos(i*.104-2)]),'#852146',27)
  group(q,0,-81*(1-wet),1,()=>{
   q.globalAlpha=wet
   stroke(q,Array.from({length:65},(_,i)=>[90+14*i,y-33-31*cos(i*.104-2)]),'#fff4d5',25)
   spark(q,650,1059,34)
  })
 }
}

function hero(ctx,s,t,u){
 const {q,img,plan}=ctx, end=s.event, theme=themes[plan.route]
 set(q,theme,t)
 const a=step(0,s.contact+.15,u)
 const ease=step(.02,.89,u)
 if(end==='cafe'){
  // Match the opening rim from a reverse angle. Keep the tube opposite
  // the glass and pull out to show the mark, with its own reflection.
  if(q.artV8){
   const f=step(.03,.9,u)
   const y=1237, x=270+44*f
   box(q,-20,y-83,1140,827,0,grad(q,0,y-83,0,1920,'#faad77','#985242','#3c1b34'))
   for(let i=0;i<7;i++)stroke(q,[[-20,1250+i*105],[1100,1174+i*102]],'#ffdcac78',3)
   oval(q,806,1274,369,69,'#380e277a')
   const scale=1.91-.34*f
   rim(q,849-98*f,1269-378*scale,scale,0,1,t)
   const a=-stickAxis(img).rotation+.1-.21*f
   oval(q,x,1298,151,27,'#340e2f80')
   group(q,x,1304,1,()=>{
    q.scale(1,-1);q.globalAlpha=.17
    product(q,img,0,-383,787,a)
   })
   product(q,img,x,909,787,a)
   spark(q,x+74,552,20+14*sin(t*5))
   return
  }
  // Return to the same glass, finish on the mark and label.
  group(q,0,0,1,()=>{
   q.translate(465,887);q.scale(1+.23*ease,1+.23*ease);q.translate(-465,-887)
   box(q,-25,1168,1130,790,0,grad(q,0,1168,0,1920,'#ffe6af','#d29562','#914346'))
   for(let i=0;i<6;i++)stroke(q,[[0,1253+122*i],[1080,1253+122*i]],'#aa66546b',4)
   oval(q,350,1262,287,50,'#4a1a2950')
   rim(q,350,699,1.45,0,1,t)
   light(q,298,766,89,'#ffedc85a')
   oval(q,758,1270,119,23,'#41193444')
   product(q,img,758,850,842,-.66)
  })
  return
 }
 if(end==='duo'){
  const split={x:310*(1-step(.03,.54,u)),color:apricot}
  portrait(q,plan.character.profile,t,485,628,1.02+.14*ease,{look:.21*(1-ease),smile:.63,shade:rose,split})
  smear(q,295,1166,384,-.18,rose)
  smear(q,687,1166,384,-.18,apricot,a)
  product(q,img,882,973,672,-.51-.11*a)
  return
 }
 if(end==='fan'){
  // A mirror close-up echoes the dry opening. The skin folds stay in place.
  const press=step(.01,.18,u)*(1-step(.18,.33,u))
  group(q,511,q.artV8?712:615,(q.artV8?1.18:1.42)+.08*ease,()=>{
   oval(q,0,0,323,283,grad(q,0,-275,0,270,'#ffdda4','#fbb18b','#db7764'),milk,8)
   q.clip()
   lacquer(q,0,0,.93,t,{color:rose,press,dry:.21,wet:.32+.65*step(.31,.66,u),smile:.8*ease})
  })
  for(let j=0;j<5;j++){
   const f=step(.11+j*.071,.48+j*.071,u)
   smear(q,424+59*j,1008+69*j,584,-.26+.045*j,[tea,apricot,'#d74756',rose,'#893454'][j],f)
  }
  product(q,img,862,1093,578,-.79+.18*a)
  return
 }
 oval(q,540,1355,482,97,'#461a384f')
 box(q,104,1252,872,103,48,grad(q,104,0,976,0,'#8a3648','#ffe7be','#d69a6a','#af5047'))
 oval(q,540,1256,436,81,milk,'#f8d490',6)
 oval(q,540,1258,180,29,'#66204436')
 const angle=-.42+.115*sin(t*1.75)+.23*(1-a)
 const h=883,foot=(cos(angle)-sin(angle)*img.width/img.height)*h*.5
 product(q,img,546,1257-foot,h,angle)
 spark(q,655+64*sin(t*2),371,28+18*cos(t*5),milk,t*.5)
}

// Infer the actual centreline from the transparent product cutout. Ignore margins.
// Samples are relative to the image centre, in units of image height.
export function stickAxis(img){
 const c=document.createElement('canvas')
 c.width=Math.max(1,Math.round(180*img.width/Math.max(img.width,img.height)))
 c.height=Math.max(1,Math.round(180*img.height/Math.max(img.width,img.height)))
 const q=c.getContext('2d')
 q.drawImage(img,0,0,c.width,c.height)
 const alpha=q.getImageData(0,0,c.width,c.height).data
 function centre(y){
  const row=Math.floor(c.height*y)
  let sum=0,n=0
  for(let x=0;x<c.width;x++){
   if(alpha[4*(row*c.width+x)+3]>127){sum+=x+.5;n++}
  }
  return n?(sum/n-c.width*.5)/c.height:0
 }
 return {rotation:Math.atan2(centre(.24)-centre(.76),.52),x:centre(.76),y:.26}
}

export function cosmetic(ctx){
 const {q,img,plan}=ctx,p=plan.character.profile
 const theme=themes[plan.route],stick=stickAxis(img)
 return ({s,t,u,age,cover})=>{
  const e=s.event
  // Alternate takes change the composition without changing the spoken subject.
  if(!cover&&s.take===1){
   set(q,theme,t)
   if(s.view==='offer'){
    const x=338+38*sin(t*2)
    portrait(q,p,t,x,724,.94,{smile:1,look:1})
    product(q,img,802,839,729,-.83+.23*u)
    grip(q,850,1096,1.05)
    return
   }
   if(s.at===0){
    portrait(q,p,t,548,655,1.06,{look:.6*sin(t*2),concern:1})
    if(e==='rim')rim(q,773,1026,1.15,-.11,1,t)
    else if(e==='match')handset(q,335,1049,.88,t,u,true)
    else if(e==='dry')smear(q,540,1220,585,-.1,tea,u,false)
    return
   }
  }
  if(!cover&&s.take===2){
   set(q,theme,t)
   if(s.view==='offer'){
    smear(q,540,615,990,.45,rose,step(0,.5,u))
    smear(q,540,1067,990,.45,apricot,step(.14,.7,u))
    product(q,img,540,840,798,.21-.28*u)
    return
   }
   if(s.at===0){
    if(e==='rim')rim(q,540,620,1.36,.12,1,t)
    else if(e==='match')handset(q,513,855,1.38,t,u,true)
    else macro(q,t,u,{...s,event:'fracture'})
    return
   }
  }
  if(cover||['tube','fan','duo','cafe'].includes(e)){
   hero(ctx,cover?{event:{finish:'fan',compare:'duo',transfer:'cafe'}[plan.route],contact:.38}:s,t,cover?.91:u)
   return
  }
  if(e==='phone'&&plan.route==='transfer'){
   set(q,theme,t)
   const scroll=step(.05,.89,u)
   handset(q,494+52*scroll,839-46*scroll,1.46,t,u,false)
   for(let i=0;i<3;i++){
    const f=step(i*.19,.5+i*.19,u)
    group(q,227+299*i,1331-440*f,.44+.41*f,()=>{
     q.globalAlpha=sin(PI*f)
     path(q,'M0 104 C-247 -55 -51 -145 0 -54 C49 -145 238 -55 0 104',rose,milk,7)
    })
   }
   return
  }
  if(e==='walk'||e==='ready'||e==='present'){
   // The same words about everyday use need not send every cast member on a walk.
   const pan=e==='ready'?83-151*step(0,1,u):e==='present'?-86+78*step(.11,.97,u):0
   perform(ctx,{...s,stick},t,u,age,pan);return
  }
  if(['apply','dry','matte','fracture','layers','silk'].includes(e)){macro(q,t,u,s);return}
  set(q,theme,t)
  const ease=step(.07,.91,u), beat=sin(PI*ease)
  if(['pink','peach'].includes(e)){
   for(const side of [-1,1]){
    const active=(e==='pink')===(side===-1)
    const shade=side===-1?rose:apricot
    const x=540+side*258
    group(q,x,0,1,()=>{
     // Fixed lighting and pose across both panels. Emphasis stays outside the face.
     box(q,-245,228,490,1116,232,grad(q,0,210,0,1410,milk,'#ffe5c7','#edab99'),active?'#fff5bd':'#ffffff99',active?16:4)
     q.clip()
     portrait(q,p,t,0,665,.65,{shade,look:.23*sin(t*1.5),smile:.5,wet:.81,tilt:.025*sin(t*2)})
     box(q,-254,1041,508,312,47,'#fff4de')
     smear(q,0,1152,386,-.16,shade)
     if(active){
      spark(q,108,1037,32+10*sin(t*4))
      stroke(q,[[-142,1252],[-142+284*step(.01,.32,u),1252]],shade,17)
     }
    })
   }
   return
  }
  if(e==='veil'){
   smear(q,540,627,949,-.29,rose,1,true)
   smear(q,535,1050,942,-.29,'#903044',step(.13,.7,u),false)
   spark(q,213+530*ease,678-165*ease,44)
   return
  }
  if(e==='rim'){
   const zoom=s.at===0?3.45-1.46*ease:1.91+1.9*ease
   oval(q,513,1500,500,100,'#3d19344f')
   rim(q,562,701-84*ease,zoom,-.12+.11*ease,1,t)
   return
  }
  if(e==='mask'){
   group(q,540,820,1+.13*ease,()=>{
    for(const j of [-1,1])oval(q,j*341,0,147,180,null,milk,17)
    box(q,-337,-218,674,436,32,grad(q,0,-222,0,220,'#efffff','#8bc7d3'),milk,7)
    for(let j=-1;j<2;j++)stroke(q,[[-310,96*j],[310,96*j]],'#f7fffbbf',13)
    imprint(q,0,-6,.49,.84*step(.23,.5,u),t)
   },-.18+.32*ease)
   return
  }
  const phone=e==='phone'||e==='match', sip=e==='sip', tone=e==='tone'
  const tense=['worry','lick','press','match'].includes(e)
  const focus=step(0,.19,u)-step(.56,.82,u)
  const look=phone?.92*focus:sip?.71*(1-step(.09,.44,u)):tense?.94*cos(PI*ease):sin(t*2)*.38
  const x=phone?377:tone?(s.toneIndex?545-125*ease:420+125*ease):540+28*sin(t*1.6)
  const y=sip?(q.artV8?653:553):phone?619:(q.artV8?864:709)+26*cos(t*2)
  const k=sip?1.04:phone?.99:tone?(s.toneIndex?1.23-.27*ease:1.03+.2*ease):e==='smile'?1.08-.09*ease:(q.artV8?1.06:1.27)+.14*ease
  const amount=sip?step(.08,.52,u)*(1-step(.65,.97,u)):0
  const tilt=tone?.045*sin(t*1.5):sip?-.06*amount:phone?.112*step(.16,.45,u)-.08*step(.7,.96,u):.091*(ease-.52)
  portrait(q,p,t,x,y,k,{shade:tone?(s.toneIndex?rose:tea):plan.route==='compare'?apricot:rose,
    look,tilt,smile:tense||sip?0:tone?.57+.36*beat:step(.12,.59,u),
    concern:tense?.24+.76*beat:0,press:sip?.4*amount:e==='press'?beat:tense?.45*ease:0,lick:e==='lick'?beat:0,
    wet:tense?.16:plan.route==='transfer'&&e==='smile'?.11:.78})
  if(phone)handset(q,763+65*(1-ease),1000+135*(1-ease),.91,t,u,e==='match')
  if(sip){
   const [mx,my]=mouthPoint(x,y,k,t,look,tilt)
   const angle=-.24*amount,scale=1.11
   const xx=mix(745,mx+scale*(37*cos(angle)+48*sin(angle)),amount)
   const yy=mix(962,my+scale*(37*sin(angle)-48*cos(angle)),amount)
   const mark=step(.57,.71,u)
   rim(q,xx,yy,scale,angle,mark,t)
   grip(q,xx+141,yy+164,1.07)
   q.record?.({kind:'sip',amount,mark,mouth:[mx,my],rim:[xx-scale*(37*cos(angle)+48*sin(angle)),yy+scale*(48*cos(angle)-37*sin(angle))]})
  }
  if(tone&&s.toneIndex){
   const f=step(.04,.48,u)
   smear(q,303,q.artV8?1200:1119,461,-.21,tea,1)
   smear(q,691,q.artV8?1304:1243,514,-.21,rose,f)
  }else if(tone||e==='smile'){
   const xx=q.artV8?883-20*ease:800-29*ease,yy=q.artV8?1213-83*ease:1178-141*ease
   const angle=-stick.rotation+(q.artV8?.11+.09*ease:-.41+.27*ease)
   const ax=xx+502*(stick.x*cos(angle)-stick.y*sin(angle))
   const ay=yy+502*(stick.x*sin(angle)+stick.y*cos(angle))
   product(q,img,xx,yy,502,angle)
   grip(q,ax-6,ay-6,.84)
  }
 }
}
