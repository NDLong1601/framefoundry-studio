import {box,circle,oval,path,stroke,grad,glow,group,sin,cos,ink,white,rng} from './lab.js'
import {room,pot} from './room2d.js'

// Pan distant buildings more slowly than the floor. Floor offset is shared with planted feet.
export function location(q,s,t,pan=0,track=0){
 const B=(...a)=>box(q,...a),C=(...a)=>circle(q,...a),O=(...a)=>oval(q,...a),P=(...a)=>path(q,...a),L=(...a)=>stroke(q,...a),G=(...a)=>grad(q,...a)
 const outdoor=['street','park'].includes(s.place), park=s.place==='park'
 const wall=pan+track*.54
 if(outdoor){
  B(-400,-400,1900,2520,0,G(0,0,0,1350,'#429bd5','#afecec','#ffe19e'))
  C(278+wall*.15,372,175,'#fff5bb');glow(q,286,357,493,'#fff6afa1')
  const r=rng(481)
  for(let i=-4;i<13;i++){
   const x=i*185+wall*.25,h=265+r()*493
   B(x,1223-h,178,h,7,i%2?'#6ab2bf':'#90c6cd')
   for(let j=0;j<3;j++)for(let n=0;n<4;n++)B(x+33+j*46,1248-h+n*62,20,35,3,'#fff1c073')
  }
  for(let i=-3;i<7;i++){
   const x=i*442+wall*.6,y=764+sin(i*14)*118
   B(x-43,y,86,1406-y,20,'#754236')
   L([[x,y+346],[x+131,y+148]],'#754236',52)
   for(let j=0;j<6;j++)C(x+129*sin(j*4),y+107*cos(j*4),165,j<3?'#267e73':'#4aa76c')
   C(x-48,y-119,129,'#9bcc62')
  }
  if(!park)group(q,850+wall,0,1,()=>{
   B(-220,-100,1550,1515,7,'#e78250',ink,9)
   for(let i=0;i<3;i++){
    const x=-139+i*466
    B(x,492,425,860,30,'#ffdea0',ink,9)
    B(x+23,515,379,816,23,G(x,555,x,1297,'#263450','#468f9d'),ink,6)
    P('M'+(x+38)+' 1109l335 -433v177l-335 412Z','#ffffff21')
    B(x,826,425,27,3,'#fcb36e');B(x+92,492,25,860,3,'#ffbb72')
   }
   for(let i=0;i<12;i++){
    const x=-290+i*136,c=i%2?'#fff4c9':'#eb4e48'
    P('M'+x+' 411l79 -227h136l-79 227Z',c)
    B(x,385,136,110,50,c,ink,6);B(x,376,136,43,0,c)
   }
   // Hanging cafe sign
   L([[-131,441],[-131,605]],ink,17)
   C(-131,687,112,'#19445a','#ffc367',15)
   O(-68,676,25,23,null,white,12)
   B(-187,648,109,71,28,white);B(-196,729,129,9,4,white)
  })
  B(-300,1321,1800,94,22,'#1b6262')
 }else if(s.place==='bath'){
  B(-300,-300,1800,2500,0,G(0,0,0,1400,'#8cebd9','#49a6b9'))
  for(let i=-2;i<10;i++)for(let j=-2;j<9;j++)B(i*172+pan,j*172,171,171,9,null,'#eefbe78c',6)
  B(127+pan,182,630,858,314,G(138,221,544,1117,'#4986b3','#b8fff4'),white,22)
  L([[254+pan,600],[495+pan,293]],'#ffffff66',41)
  B(761+pan,749,442,35,13,ink)
  B(828+pan,754,182,402,23,'#ff8f5c')
  B(828+pan,1078,182,27,2,white)
 }else{
  room(q,t,{pan,night:s.light==='night',bench:false})
  if(s.place==='home')group(q,(s.side==='left'?904:129)+pan,0,1,()=>{
   B(-216,255,433,1147,64,'#155672',ink,12)
   for(const [y,h] of [[248,385],[647,725]]){
    B(-213,y,405,h,51,G(-216,y,182,y,'#adf7db','#4ebcb4','#228da0'),ink,9)
    B(-185,y+43,17,h-79,9,'#cdffde8c')
    B(-148,y+(y===248?171:56),35,163,16,'#ffcd82',ink,7)
   }
   group(q,52,422,1,()=>{
    B(-83,-95,166,191,4,'#ffedc2')
    B(-68,-76,136,132,3,'#ff9b64');C(28,-39,24,'#fff89b')
    P('M-68 56L-32 -21L13 25L41 1L68 56Z','#225371')
    C(0,-91,19,'#fe634c',ink,6)
   },.18)
   pot(q,57,253,.87,t)
  })
  else for(let i=-1;i<8;i++){
   const x=i*214+pan
   B(x,828,208,560,12,'#344476',ink,8)
   for(let j=0;j<5;j++)B(x+30+j*29,860,27,126+21*sin(i*j),5,['#f37252','#ffcb72','#38b6aa'][j%3])
  }
 }
 const floor=outdoor?'#b97057':s.place==='bath'?'#4594a8':'#aa4f51'
 B(-400,1386,2000,850,0,G(0,1386,0,2080,park?'#98c66f':s.place==='bath'?'#bbeedb':'#ffcf89',floor))
 B(-300,1386,1800,20,4,'#fff1c1')
 for(let j=0;j<5;j++){
  const y=1418+j*74+j*j*25
  L([[-300,y],[1400,y]],'#6123493d',6)
  const pitch=218+j*53,offset=track+pan
  for(let i=-6;i<10;i++){
   const x=i*pitch+offset%pitch+j*145
   L([[x,y],[x+(x-540)*(track?0:.095),y+99+j*50]],'#542d5247',5)
  }
 }
 if(!outdoor&&s.pose!=='walk'){
  O(503+pan,1697,698,196,'#92375450')
  O(509+pan,1670,688,189,s.place==='bath'?'#fca768':'#27888d',ink,7)
  O(509+pan,1670,645,166,null,'#ffe6a7',10)
  O(509+pan,1670,566,143,null,'#ffffff40',6)
 }
 for(let i=0;i<3;i++)P('M'+(389+396*i)+' 0h152l-887 2040h-328Z','#fff9aa16')
 glow(q,134,176,646,'#ffed9f5e')
}
export function foreground(q,s,t,pan){
 const x=s.side==='left'?1059:18
 group(q,x+pan*1.45,2022,1.54,()=>{
  for(let j=-3;j<=3;j++)group(q,0,0,1,()=>{
   path(q,'M0 0Q-138 -137 0 -316Q110 -176 0 0Z',j%2?'#135368':'#1d8078')
   path(q,'M0 0Q-138 -137 0 -316Z','#80e69954')
   path(q,'M0 -32L-6 -249',null,'#9bf1ba75',4)
  },j*.39+.07*sin(t*2+j))
 })
}
