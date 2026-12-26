// Phòng tắm Dencare. Móc, kệ, gương và vòi chung tọa độ thế giới với nhân vật.
import {group,path,box,circle,oval,stroke,grad,spark,mix,sat,sin,cos,PI} from './lab.js'

const green='#3a767e',bronze='#a46251',ivory='#fffdf2'
export const tap=(water=0)=>[2020+32*sat(water),839-54*sat(water)]
function brass(q,x,y,X,Y){
 return grad(q,x,y,X,Y,'#c17758','#ffb369','#ffe29a','#fffbdc','#f8bf78','#ca7956')
}
function haze(q,x,y,r,c){
 const g=q.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00')
 circle(q,x,y,r,g)
}
function bubble(q,t,x,y,r){
 group(q,x,y,r,()=>{
  circle(q,0,0,1,grad(q,-.2,-1,.5,1,'#ffffff4f','#79f0f619','#5fe8e759','#ffcbb98b'),'#efffff9d',.046)
  path(q,'M-.75 -.38Q-.64 -.78 -.17 -.84',null,'#fffff1dd',.12)
  circle(q,.19,-.8,.078,'#fff9e6')
  path(q,'M.24 .81Q.67 .72 .83 .23',null,'#ffeedfaa',.084)
 },.19*sin(t*1.8+x))
}
// Mỗi cuống được neo tại chậu, chỉ đầu lá rung.
function fern(q,t,bright=false){
 for(let j=0;j<7;j++){
  const i=[0,5,2,6,1,4,3][j],a=(i-3)*.4+sin(t*1.6+i*.86)*.038
  group(q,0,0,.72+.25*sin(i*2.2+.1)**2,()=>{
   path(q,'M0 0Q-10 -60 4 -162',null,'#278573',8)
   path(q,'M1 -64C-44 -114 -76 -204 -20 -289Q0 -319 58 -359C79 -278 93 -222 66 -165Q41 -127 1 -64Z',
    grad(q,-20,-330,54,-70,...(bright?['#effa9b','#8ed684','#30957d']:['#9ce195','#43b98e','#1c837c'])),'#277464',4)
   path(q,'M1 -70Q-15 -207 54 -341Q10 -202 1 -70','#e0fa9493')
   for(let r=0;r<3;r++){
    const h=-140-45*r,X=4+7*r
    path(q,`M${X} ${h}q13 -23 47 -36M${X} ${h}q-20 -42 -34 -50`,null,'#e7f9ae56',4)
   }
  },a)
 }
}
function potted(q,t,x,y,k){
 group(q,x,y,k,()=>{
  oval(q,21,0,149,19,'#30737829')
  group(q,0,-167,1.11,()=>fern(q,t,true))
  path(q,'M-106 -183H106L86 -31Q82 2 56 2H-56Q-82 2 -86 -31Z',
   grad(q,-104,0,104,0,'#ef9e77','#ffd190','#ffaf90','#e07c75'),bronze,5)
  for(let i=-4;i<5;i++)stroke(q,[[21*i,-143],[17*i,-26]],'#ffeea76b',6)
  box(q,-113,-187,226,36,14,'#ffe2a4',bronze,5)
  stroke(q,[[-98,-178],[45,-178]],'#ffffc9',5)
 })
}
function arch(q,x,y,w,h){
 return new Path2D(`M${x} ${y+h}V${y+w/2}a${w/2} ${w/2} 0 0 1 ${w} 0V${y+h}Z`)
}
function sunlight(q,t,S){
 // Ngoài cửa vòm, đồi và ngọn cây trôi chậm hơn khung cửa.
 const frame=arch(q,-15,103,544,842)
 q.fillStyle='#4387843c';q.save();q.translate(16,23);q.fill(frame);q.restore()
 q.fillStyle=ivory;q.fill(frame);q.lineWidth=6;q.strokeStyle='#5d9295';q.stroke(frame)
 q.save()
 const pane=arch(q,10,131,494,778)
 q.clip(pane)
 box(q,-30,76,620,880,0,grad(q,0,110,0,817,'#8adafa','#cff7ff','#fff9ce'))
 const sun=218+.54*(S-80)
 haze(q,sun,390,265,'#ffe691bc');circle(q,sun,390,74,'#fffbcc')
 for(let i=-2;i<3;i++)group(q,342+i*425+.64*S+40*sin(t*.13+i*1.7),427+74*cos(i*3.5),.86,()=>{
  path(q,'M-184 18Q-160 -8 -123 1Q-105 -62 -50 -46C-16 -133 89 -86 88 -20Q128 -28 146 15Z','#fffef1c7')
 })
 for(const [v,y,c] of [[.41,646,'#94d7d4'],[.28,742,'#68c6bd']]){
  group(q,v*S-229,y,1,()=>path(q,'M-884 0Q-674 -201 -441 -35T-16 -21T334 17T731 -23T1112 0V440H-884Z',c))
 }
 for(let i=-4;i<10;i++){
  const x=i*100+.14*S+sin(t*1.4+i)*6,y=837+59*cos(i*3)
  circle(q,x,y,92,i%2?'#6ccd9b':'#9adf9b')
  circle(q,x-31,y-44,46,'#d0ee9f')
 }
 path(q,'M-45 730L236 80H335L-28 893ZM41 873L390 95H418L78 873Z','#fffee646')
 for(const x of [133,366])box(q,x,90,18,840,2,ivory,'#7fada9',3)
 for(const y of [413,724])box(q,-5,y,549,17,3,ivory,'#7fada9',3)
 q.restore()
 q.lineWidth=6;q.strokeStyle='#79a6a1';q.stroke(pane)
 box(q,-58,924,627,34,12,'#d28b65',bronze,4)
 box(q,-58,911,627,29,11,grad(q,-10,0,569,0,'#ffe3b0','#ffc78a','#ffd099'),bronze,4)
 stroke(q,[[-40,919],[552,919]],'#fff2c9',5)
 haze(q,sun,390,339,'#fff6af65')
}
function towel(q,t,x,w,h,cream){
 const C=cream?['#ffebc5','#fffef2','#f7cfab','#fff0c9']:['#ffc199','#ff9c89','#f17b78','#ffa68e']
 const trim=cream?'#c98963':'#bc6564'
 group(q,x,608,1,()=>{
  const W=w/2
  q.transform(1,0,.031*sin(t*1.95+x),1,0,0)
  box(q,-W+12,18,w,h,18,'#39848132')
  path(q,`M${-W} 2q0 -14 14 -14h${w-28}q14 0 14 14V${h}q-25 -6 -42 0t-44 0H${-W}Z`,grad(q,-W,0,W,0,...C),trim,4)
  box(q,-W+6,-5,w-12,8,4,'#fffbd998')
  for(const y of [h-42,h-31])stroke(q,[[-W+4,y],[W-6,y]],cream?'#cb9168':'#ffe7a5',5)
  for(let i=0;i<10;i++){
   const u=(i+.5)/10
   stroke(q,[[w*(u-.5),h+1],[w*(u-.5)+3,h+11+3*sin(5*u+t)]],trim,3)
  }
  path(q,`M${W-34} 6Q${W-21} 35 ${W-23} ${h-57}`,null,'#87464436',6)
 },0)
}
function rail(q,t){
 for(const x of [582,868]){
  circle(q,x+8,613,25,'#3c888334')
  circle(q,x,604,22,brass(q,x-20,590,x+20,616),bronze,4)
 }
 box(q,564,598,323,19,9,brass(q,0,598,0,617),bronze,3)
 towel(q,t,666,142,319,false)
 towel(q,t+.3,791,111,232,true)
}
function sconce(q,t,x){
 stroke(q,[[x,-360],[x,238]],green,6)
 box(q,x-15,190,30,58,7,brass(q,x-15,0,x+15,0),bronze,4)
 circle(q,x,296,76,grad(q,x-76,251,x+71,343,'#fff3a6','#fffde0','#ffe19b'),'#bb8050',4)
 path(q,`M${x-69} 262q69 -94 138 0Z`,brass(q,x-63,220,x+60,237),bronze,4)
 haze(q,x,296,201+8*sin(2*t),'#ffeea574')
}
function hookPanel(q,S){
 box(q,919,-390,353,1531,163,'#347e8b42')
 box(q,895,-406,353,1530,163,grad(q,895,0,1248,0,'#c08558','#ffce88','#fffad6','#f7ba7d'),bronze,4)
 box(q,905,-417,333,1530,156,grad(q,971,40,1135,1076,'#b9f7e1','#6bd7d2','#54bbca','#4c9fbd'))
 // Tia cửa sổ lướt trên lớp men, nằm sau móc và vỉ thật.
 q.save();q.clip()
 const u=(S-142)*.12
 q.translate(u,0)
 path(q,'M845 562L1340 233V330L845 659ZM845 689L1340 360V382L845 711Z',
  grad(q,895,510,1282,420,'#ffffeb43','#fffef41c','#ffffff04'))
 path(q,'M834 1238L1344 860V933L834 1311Z',grad(q,981,992,1293,972,'#ffffff00','#edffff31'))
 q.restore()
 stroke(q,[[919,0],[919,952]],'#d6fffa58',4)
 stroke(q,[[1224,0],[1224,952]],'#23768b35',4)
 // Chừa khoảng dưới móc để treo vỉ bàn chải.
 group(q,1060,572,1,()=>{
  oval(q,12,-27,42,48,'#23688c50')
  circle(q,0,-44,39,brass(q,-28,-64,30,-22),bronze,4)
  circle(q,0,-44,28,'#a5674c','#fbde90',4)
  path(q,'M-13 -44A13 13 0 0 1 13 -44V-8Q12 11 -9 10H-33V-8H-14Z',brass(q,-13,0,12,0),bronze,3)
  box(q,-39,-18,17,32,7,'#ffc36e',bronze,4)
 })
}
function mirror(q,t,S){
 const x=1957,y=449,r=344
 circle(q,x+15,y+23,r+6,'#33809935')
 circle(q,x,y,r,brass(q,x-r,y-r,x+r,y+r),bronze,6)
 circle(q,x,y,r-9,null,'#ffe9a6',3)
 circle(q,x,y,r-23,grad(q,x-250,y-250,x+168,y+299,'#70bcd5','#b4eff3','#e5faff','#8cd5de'),'#b8764c',5)
 q.save();q.beginPath();q.arc(x,y,r-27,0,PI*2);q.clip()
 group(q,x+.35*(S-1050),y,1,()=>{
  q.globalAlpha*=.68
  box(q,-416,-413,373,920,0,'#ffffd77b')
  for(const u of [-224,-79])box(q,u,-371,19,780,0,'#ffffdb7b')
  for(const v of [-133,89])box(q,-430,v,391,19,0,'#ffffdb7b')
  group(q,231,399,.92,()=>fern(q,t+.31))
 })
 path(q,'M1540 753L1901 73H2004L1650 790ZM1690 790L2034 83H2068L1725 790ZM2115 802L2355 318V414L2166 786Z','#ffffff54')
 q.restore()
 const shine=1.25+.04*sin(t*2)
 spark(q,x+r*cos(shine),y-r*sin(shine),24+8*sin(3*t),'#fffde0',.29)
}
function shelf(q){
 path(q,'M1467 1044H1682L1736 1138H1509Z',grad(q,0,1040,0,1144,'#3e788b55','#6198a800'))
 for(const x of [1499,1650]){
  path(q,`M${x} 1046v53h17l11 -53Z`,brass(q,x,0,x+26,0),bronze,4)
  circle(q,x+9,1087,3,'#ffe9a8')
 }
 box(q,1466,1030,218,28,7,grad(q,0,1030,0,1058,'#ffb479','#d28157'),bronze,4)
 path(q,'M1466 1034L1480 1020H1672L1684 1034Z','#ffdbac',bronze,3)
 stroke(q,[[1470,1035],[1680,1035]],'#fff2c3',4)
 path(q,'M1479 1047q40 -5 80 0t97 -1',null,'#8c492f78',3)
}
function stream(q,t,u){
 if(!u)return
 group(q,1950,846,1,()=>{
  q.globalAlpha*=sat(u*3)
  const width=11*u+2
  path(q,`M${-width} 2Q-6 64 ${-width*.64} 134Q0 154 ${width*.64} 134Q6 61 ${width} 2Z`,grad(q,-width,0,width,0,'#41bdce','#bcfbff','#6ddcfa','#2eaac6'),'#258fa8',2)
  q.save();q.beginPath();q.rect(-13,1,26,133);q.clip()
  for(let i=0;i<3;i++){
   const p=((t*2.94+i/3)%1+1)%1
   stroke(q,[[-3,p*170-21],[-3,p*170]],'#ffffff',3)
  }
  q.restore()
  for(let i=0;i<9;i++){
   const v=((t*2.54+i*.211)%1+1)%1,side=i%2?-1:1
   oval(q,v*(35+i*6)*u*side,135-sin(v*PI)*(21+5*i)*u,2+i%3,4+i%4,'#79e6ed','#2e9bb7',1.5,side*v)
  }
  oval(q,0,137,32,5,'#f3ffff')
  for(let i=0;i<2;i++){
   const p=((t*1.85+i*.5)%1+1)%1
   oval(q,0,137,71*p,12*p,null,'#dfffff',4*(1-p))
  }
 })
}
function basin(q,t,u){
 // Chừa khoảng giữa đáy bồn treo tường và chân tường để lộ ống thoát.
 oval(q,2018,1249,272,29,'#488d9729')
 path(q,'M1706 1023L2233 993L2340 1198H1880Z',grad(q,1850,1030,1910,1200,'#44849658','#629ca108'))
 for(const a of [1780,2158])group(q,a,1072,1,()=>{
  path(q,'M-28 0h76v71H18L-28 18Z','#acb89b',green,4)
  circle(q,31,53,5,'#fff9d0')
 })
 circle(q,2099,1150,40,brass(q,2058,0,2139,0),bronze,5)
 const pipe='M1963 1091V1163a41 41 0 0 0 82 0v-4q0 -9 10 -9h43'
 path(q,pipe,null,bronze,39);path(q,pipe,null,'#db8b51',31)
 path(q,pipe,null,'#ffd995',16)
 path(q,'M1958 1100V1165A47 47 0 0 0 2049 1170',null,'#fff4c3',4)
 for(const y of [1120,1156])box(q,1939,y,48,17,4,brass(q,1939,0,1987,0),bronze,3)
 path(q,'M1697 1001Q1708 1116 1840 1124Q1954 1139 2113 1123Q2235 1110 2247 1001Z',
  grad(q,1699,980,2247,1019,'#b4dcda','#ffffff','#fffef7','#cdf2ec','#88c6cd'),green,6)
 path(q,'M1719 1036C1849 1078 2099 1077 2227 1035C2158 1112 1793 1123 1719 1036Z','#54adbb38')
 oval(q,1972,996,277,62,'#fffef0',green,6)
 oval(q,1972,998,243,42,grad(q,1950,957,1950,1038,'#6ab4bf','#a5e4e1','#e6ffff'),'#6aa8a8',4)
 oval(q,1973,1008,40,10,'#417678','#d6f5ec',3)
 oval(q,1973,1006,31,7,'#fff6cc')
 // Tay gạt có điểm chạm trùng với tâm nút đồng.
 oval(q,2067,947,68,13,'#83ac9e85')
 box(q,2011,919,99,30,11,brass(q,2011,0,2110,0),bronze,4)
 box(q,2028,834,67,100,14,brass(q,2028,0,2095,0),bronze,5)
 box(q,2023,835,76,25,11,brass(q,2022,0,2098,0),bronze,4)
 const spout='M2065 890C2011 890 2014 814 1971 814Q1950 814 1950 846'
 path(q,spout,null,bronze,32)
 path(q,spout,null,'#e89d4f',24)
 path(q,'M2065 886C2014 886 2016 810 1971 810Q1946 810 1946 840',null,'#ffefb0',7)
 box(q,1931,837,38,15,5,brass(q,1931,0,1969,0),bronze,3)
 stream(q,t,u)
 const [x,y]=tap(u)
 for(const [w,c] of [[27,bronze],[19,'#ed9949'],[9,'#ffda8a']])stroke(q,[[2075,835],[x,y]],c,w)
 circle(q,2075,835,11,'#cc7a3a',bronze,3)
 circle(q,x,y,17,'#ff936d',bronze,4);circle(q,x-4,y-6,5,'#fff5bf')
}
function room(q,t,S){
 box(q,-590,-511,3780,1850,0,grad(q,-70,190,2490,1040,'#fffce3','#baf0df','#9fe6df','#a0dff0'))
 // Gạch men theo mảng dọc, tông men thay đổi rất nhẹ.
 const x0=195*Math.floor((S-280)/195)
 for(let k=0;k<10;k++)for(let i=-2;i<5;i++){
  const x=x0+195*k,y=174+i*271
  box(q,x+2,y+2,191,267,10,grad(q,x,y,x+76,y+255,'#fff8da31','#efffff0c','#328b961c'))
  box(q,x+2,y+2,191,267,10,sin(x*1.4+i*13)>.1?'#2788940b':'#fffde717','#f1ffff92',3)
  stroke(q,[[x+12,y+19],[x+12,y+11],[x+123,y+11]],'#fafefa75',3)
 }
 box(q,-590,1182,3780,47,0,grad(q,0,1182,0,1229,'#ffebb8','#eab486','#b9775f'),bronze,4)
 box(q,-590,1224,3780,1210,0,grad(q,0,1224,480,1970,'#b3cfbe','#fff2d8','#ffe1c2','#e5b9a2'))
 const Y=[1224,1272,1335,1427,1554,1729,1970,2295]
 for(let j=0;j<Y.length-1;j++){
  const y=Y[j],next=Y[j+1],scale=(y-804)/420
  stroke(q,[[-500,y],[3200,y]],'#bc8f787a',4)
  stroke(q,[[-500,y+4],[3200,y+4]],'#ffffff94',3)
  for(let i=-7;i<=7;i++){
   const w=540+S,dx=343*i+1340-w,x=w+dx*scale,X=w+dx*((next-804)/420)
   if(x<S-530||x>S+1660)continue
   stroke(q,[[x,y],[X,next]],'#b287766e',4)
   if(j)group(q,x,y,scale,()=>path(q,'M-22 0L0 -9L22 0L0 9Z','#5cafacdc',ivory,2))
  }
 }
 path(q,'M-5 416H497L1030 1224L1970 2100H1038L476 1224Z',grad(q,151,475,1288,1754,'#fffbc000','#fffbd46d','#fff5a85c'))
 path(q,'M49 421H142L659 1224L1223 2100H1079L538 1224Z','#ffffe143')
 path(q,'M389 410H458L970 1224L1887 2060H1730L898 1224Z','#fffbd141')
 // Tấm thảm thấp, lộ sàn hai bên.
 group(q,1924,1413,1,()=>{
  oval(q,16,11,531,136,'#49868d4c')
  oval(q,0,0,531,136,grad(q,0,-133,50,133,'#5ab9b6','#9be1d4','#56b2bb'),green,5)
  for(const r of [466,490,503])oval(q,0,0,r,r*.247,null,'#efffdb',4)
  for(let i=-6;i<=6;i++){
   const w=435*Math.sqrt(1-(i/7)**2),y=i*14
   stroke(q,[[-w,y],[w,y]],'#16667922',5)
  }
 })
}
export function bath(q,t,S,{water=0}={}){
 globalThis.__world?.push(S)
 group(q,-S,0,1,()=>{
  q.lineCap=q.lineJoin='round'
  room(q,t,S)
  if(S<918){
   sunlight(q,t,S)
   potted(q,t,138,1306,1.04)
   rail(q,t)
   sconce(q,t,678)
  }
  if(S<1350)hookPanel(q,S)
  if(S>194){
   mirror(q,t,S)
   sconce(q,t,1450)
   shelf(q)
   potted(q,t,2432,1284,1.08)
   basin(q,t,sat(water))
  }
  for(let i=0;i<18;i++){
   const x=255+i*119+23*cos(t*.49+i),y=450+81*i+47*sin(t*.72+i*1.7)
   if(x>S-100&&x<S+1200&&y<1420)circle(q,x,y,2.5+1.5*cos(i+t*2),'#fff6caae')
  }
 })
}
export function bathFront(q,t,S){
 // Lá tiền cảnh và bọt xà phòng trôi dưới chân nhân vật.
 for(const [x,y,k] of [[37,2008,1.53],[1348,2225,1.54],[2875,2050,1.81]]){
  const X=x-S*1.29
  if(X>-600&&X<1680)group(q,X,y,k,()=>fern(q,t+.4))
 }
 for(let i=0;i<12;i++){
  const p=((i*.4167+t*.17)%1+1)%1,x=130+i*233+41*sin(t*.7+i)-S*1.19
  if(x<-62||x>1142)continue
  group(q,x,1969-547*p,1,()=>{
   q.globalAlpha*=sin(p*PI)
   bubble(q,t,0,0,21+14*cos(1.1*i))
   if(i%2)bubble(q,t,36,-45,11)
  })
 }
}
