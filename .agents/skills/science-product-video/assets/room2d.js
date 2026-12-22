import {ink,white,mint,orange,hot,cyan,navy,sin,cos,PI,tau,abs,sqrt,sat,mix,step,arc,pop,rng,group,shadow,grad,fill,path,box,oval,circle,stroke,glow,fade,txt,capsule,spark,leader,lens,drop,arrow,photo,section,ripple,bubble} from './lab.js'

export function pot(q,x,y,k,t=0,clay='#e96464'){
 group(q,x,y,k,()=>{
  oval(q,0,0,117,22,'#17083650')
  for(let i=0;i<11;i++){
   const a=(i-5)*.275+.045*sin(t*2+i),h=136+108*cos(i*17)**2
   group(q,0,-99,h/210,()=>{
    path(q,'M0 3Q-71 -93 0 -223Q73 -106 0 3Z',['#0d696e','#26a892','#236487','#47c6a9'][i%4])
    path(q,'M0 3L0 -223Q61 -118 0 3Z',i%2?'#86df997e':'#86f1de54')
    path(q,'M-4 -39L0 -169',null,'#abf19671',4)
   },a)
  }
  path(q,'M-92 -127L92 -127L74 -22Q67 4 26 4H-26Q-63 4 -73 -22Z',grad(q,-84,-18,68,-45,'#853772',clay,'#ffb15f'))
  box(q,-101,-142,202,32,12,clay)
  box(q,-92,-142,172,7,4,'#ffd97f')
  path(q,'M-50 -82Q0 -48 57 -82L51 -63Q3 -30 -43 -63Z','#ffc566')
 })
}
function city(q,t,x,y,k,night){
 group(q,x,y,k,()=>{
  box(q,-1135,-1038,2270,1838,0,grad(q,0,-788,0,479,...(night?['#18144c','#773f97','#eb7798']:['#2377ca','#6ae3fc','#ffd898'])))
  glow(q,270,-202,557,night?'#cac4ff75':'#fff086')
  circle(q,270,-202,134,night?'#fff4d7':'#fff8b9')
  if(night)circle(q,217,-250,124,'#523686')
  const r=rng(454)
  for(let j=0;j<6;j++){
   group(q,(j*483+t*14)%1827-967,32-j*97,.75+r()*.86,()=>{
    path(q,'M-200 0Q-180 -33 -104 -27Q-89 -69 -49 -53Q-8 -134 72 -48Q132 -59 137 -22Q205 -32 226 0Z',night?'#efb4ff64':'#fff6cbd6')
    box(q,165,21,151,12,6,night?'#ba85cd':'#fff0bd')
   })
  }
  for(let z=0;z<2;z++)for(let i=-9;i<10;i++){
   const X=i*132+z*59,Y=(z?191:14)+r()*217,c=night?(z?'#343572':'#594885'):(z?'#418bb9':'#78bcd5')
   box(q,X,Y,129,704,4,c)
   box(q,X+96,Y,33,704,0,'#38247b28')
   if(i%2)box(q,X+17,Y-23,59,24,2,c)
   for(let m=0;m<3;m++)for(let n=0;n<7;n++)if(r()>.2)box(q,X+15+24*m,Y+22+n*46,12,23,2,night?'#ffd190':'#fdfabe60')
  }
  for(let j=0;j<4;j++){
   const xx=180-(t*32+j*68)%503,yy=-210+sin(j*15)*69
   group(q,xx,yy,1,()=>{
    const v=sin(t*6+j)*13
    path(q,'M-19 '+v+'Q-6 -11 0 0Q4 -11 19 '+v,null,'#3765a4',5)
   })
  }
 })
}
function print(q,x,y,k){
 group(q,x,y,k,()=>{
  box(q,-152,-170,304,414,15,'#27194b80')
  box(q,-147,-199,294,414,9,'#724379');box(q,-135,-191,270,389,5,'#ffd8a1')
  box(q,-117,-170,234,349,4,grad(q,0,-170,0,160,'#282165','#874198','#fc837a'))
  circle(q,24,-50,70,'#ffbe54');circle(q,48,-72,19,'#ffe47d')
  path(q,'M-117 52L-35 -16L44 64L117 22V172H-117Z','#944088')
  path(q,'M-117 66L20 106L117 55V179H-117Z','#482367')
  path(q,'M-117 150Q-43 79 117 166V179H-117Z','#1e234e')
  spark(q,-78,-103,13);spark(q,77,-128,9)
 },-.04)
}
function books(q,x,y,k){
 group(q,x,y,k,()=>{
  for(let j=0;j<5;j++){
   const dx=14*sin(j*34),Y=-j*37
   box(q,-112+dx,Y-36,224,36,9,['#f26767','#b056aa','#ffb04c','#16c9af','#6651c5'][j])
   box(q,-87+dx,Y-31,194,22,5,'#ffd9be')
   box(q,-71+dx,Y-26,175,7,1,'#db927b')
  }
 })
}
export function room(q,t,{pan=0,night=false,light=1,bench=true,shelf=false}={}){
 if(q.sceneDirection?.s.light)night=q.sceneDirection.s.light==='night'
 box(q,-560,-650,2300,3440,1,grad(q,-10,215,1095,948,'#31256a','#764383','#e48489'))
 group(q,pan*.36,0,1,()=>{
  const frame='M375 -157H1559V1162H439Q363 1162 363 1087V-152Z'
  box(q,298,-339,1358,1529,83,'#422663')
  box(q,325,-310,1358,1461,76,'#ffc376')
  const mask=path(q,frame,'#ffdfaa')
  q.save();q.clip(mask);city(q,t,710-pan*.238,668,1.17,night);q.restore()
  box(q,778,-182,37,1371,8,'#f7ac79')
  box(q,788,-182,19,1371,8,'#fff6bf')
  box(q,347,235,1113,29,9,'#ffdeb0')
  for(let j=0;j<3;j++){
   path(q,'M'+(718+82*j)+' -124l-357 845v-179l317 -666Z','#fffff425')
  }
  box(q,260,1127,1301,68,18,'#673e81');box(q,252,1116,1307,35,14,'#ffd480')
  group(q,258,0,1,()=>{
   const w=40*sin(t*1.6)
   path(q,'M0 -200H296Q294 404 115 677Q267 884 '+(199+w)+' 1106L31 1086Z',grad(q,56,140,204,229,'#5541a9','#ae77d8','#5a4cb6'))
   path(q,'M244 -200Q259 387 111 656Q188 479 180 -178Z','#d399ec')
   path(q,'M113 683Q149 923 '+(133+w)+' 1095L80 1088Z','#302b7c')
   path(q,'M296 -156Q294 425 115 677Q267 884 '+(199+w)+' 1106',null,'#ffb981',11)
   box(q,10,653,129,49,18,'#f4775b');box(q,8,656,124,12,6,orange)
  })
  print(q,91,424,.93)
  box(q,-185,906,482,57,15,'#332567')
  box(q,-151,900,469,16,6,'#aa6589')
  books(q,108,893,.91)
  pot(q,985,1115,.896,t)
  pot(q,168,1285,1.1,t)
  for(let j=0;j<9;j++){
   const x=15+148*j,y=37+121*sin(PI*j/9)
   if(j<8)stroke(q,[[x,y],[x+148,37+121*sin(PI*(j+1)/9)]],'#251f4d',5)
   box(q,x-7,y,14,23,4,'#44244c')
   circle(q,x,y+32,16,'#fff5aa');glow(q,x,y+32,69,'#ffb25696')
  }
 })
 if(!night){
  glow(q,917,364,610,'#fff6c6a1')
  for(let i=0;i<3;i++){
   path(q,'M'+(950+241*i)+' -156l-1307 2098h'+(i===1?221:107)+'l1249 -2098Z','#ffef9415')
  }
 }
 if(bench)desk(q,t,pan)
}
export function desk(q,t,pan=0,y=1281){
 group(q,0,y,1,()=>{
  box(q,-721,-28,2444,1000,1,grad(q,-638,102,1250,-40,'#361e5e','#854775','#dd795f','#ffba67'))
  for(let i=0;i<19;i++){
   const x=pan+100*i-480
   path(q,'M'+x+' -27l'+(x-540)*.37+' 430',null,'#ffbb7535',4)
  }
  box(q,-725,-30,2498,18,0,'#ffce86')
  box(q,-725,282,2498,418,0,grad(q,0,269,0,665,'#613260','#2d2156'))
  box(q,-725,275,2498,11,0,'#ffb061')
 })
}
export function lightPass(q,t,pan=0,night=false,front=true){
 if(q.sceneDirection?.s.light)night=q.sceneDirection.s.light==='night'
 const r=rng(157)
 if(!night){
  glow(q,1031,412,659,'#ffdf7147')
  path(q,'M1162 77L191 1560H346L1280 175Z','#ffe39110')
 }
 for(let i=0;i<41;i++){
  const x=1064*r()+17*sin(t+i),y=(r()*1680-24*t+1890)%1890
  circle(q,x,y,1.5+3*r(),'#fff4a5a1')
 }
 if(front){
  group(q,pan*1.5-61,1639,1.25,()=>{
   for(let j=0;j<7;j++){
    group(q,0,0,1,()=>{
     path(q,'M0 0Q-144 -176 0 -338Q128 -205 0 0Z',j%2?'#191945':'#22265c')
     path(q,'M0 0L0 -333Q123 -191 0 0Z','#265492')
    },-.38+.38*j+.045*sin(t*1.1+j))
   }
  })
  books(q,1064+pan*1.6,1594,1.31)
 }
 fade(q,1421,1920,'#150f40e3')
}