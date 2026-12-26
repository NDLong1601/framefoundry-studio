// Căn hộ buổi sáng. Tọa độ thế giới trước khi trừ S, chân nhân vật ở y=1380.
import {sat, sin, cos, group, grad, path, box, circle, oval, stroke} from './lab.js'
import {fresh} from './style.js'

export const windowAnchor = (open=0) => [1440-180*sat(open),878]
const trim=fresh?'#86646a':'#74535a'
const nha=fresh?{
  tuong:['#ffbca8','#ffe0c8','#fff5dd'],vom:['#8cd7d0','#c2f1df','#e9fbdc'],
  san:['#e9b698','#ffe0ae','#e4a089'],tham:'#ffac8d',troi:['#7ed8f7','#c5f6fb','#fff7d7'],
  rem:['#ce6781','#ffaf97','#f8858d','#ffbd9e']
}:{
  tuong:['#e79283','#ffcfac','#fff0cb'],vom:['#64b9b6','#a6ded0','#cef3d6'],
  san:['#d39173','#f8c58a','#c17563'],tham:'#ed896b',troi:['#4fc8ed','#b5f3fa','#fff5cf'],
  rem:['#b44864','#ff8271','#df5369','#ff9b79']
}

// Giữ sắc vàng đến biên sáng kể cả khi canvas trộn màu ở alpha thấp.
function daylight(q,x,y,r,color){
  const g=q.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,color.slice(0,7)+'00')
  circle(q,x,y,r,g)
}

function foliage(q,t,k){
  for(let i=0;i<7;i++){
    const a=(i-3)*.39+(.025+k*.12)*sin(t*2+i*.7)
    group(q,0,0,i%2?.86:1,()=>{
      path(q,'M0 0Q-10 -90 10 -199',null,'#22605c',6)
      path(q,'M0 -60C-78 -96 -59 -209 16 -254C68 -171 48 -100 0 -60Z',
        grad(q,0,-240,30,-68,i%2?'#a6df8b':'#61c6a7','#168c7e','#175461'))
      path(q,'M0 -60Q-5 -136 14 -238Q8 -152 0 -60','#ddffb9a8')
    },a)
  }
}

function shelf(q,t){
  // Tâm mặt kệ là điểm đặt sản phẩm (640,1080).
  group(q,640,1080,1,()=>{
    path(q,'M-190 8H190L139 87H-226Z',grad(q,0,18,0,87,'#8b385748','#73224b00'))
    for(const x of [-120,120])group(q,x,0,1,()=>{
      path(q,'M-18 20H20V83H3L-18 54Z','#974d49',trim,4)
      box(q,4,21,16,61,3,'#d57a50')
      circle(q,12,68,4,'#f8bf72')
    })
    box(q,-189,5,378,24,8,grad(q,0,6,0,29,'#ef9b55','#b96049'),trim,5)
    path(q,'M-164 -12H164L189 9H-189Z','#ffcf8d',trim,4)
    stroke(q,[[-179,10],[179,10]],'#ffe9a7',4)
    oval(q,0,1,77,7,'#9b4e4138')
  })
  group(q,70,1240,1,()=>{
    oval(q,-2,4,166,22,'#72285026')
    group(q,0,-150,1.02,()=>foliage(q,t,0))
    path(q,'M-93 -158H93L68 -8Q0 18 -68 -8Z',grad(q,-83,0,85,0,'#c85948','#f58b59','#ffd28a'),trim,6)
    for(const y of [-107,-86])path(q,`M-82 ${y}Q0 ${y+20} 82 ${y}`,null,'#fff4bf',6)
    box(q,-100,-169,200,32,12,'#fda266',trim,5)
  })
}

function skyline(q,t,S,u){
  box(q,980,340,960,780,0,grad(q,0,350,0,970,...nha.troi))
  // Các lớp xa trôi chậm hơn khung cửa.
  group(q,.8*(S-700),0,1,()=>{
    daylight(q,1530,477,158+120*u,'#fff4a4')
    circle(q,1530,477,62,'#fff7cc')
    for(let i=0;i<6;i++)group(q,530+i*360+48*sin(t*.27+i),503+(i%3)*76,.8,()=>{
      path(q,'M-120 0Q-129 -36 -70 -40C-57 -117 43 -90 47 -42Q105 -47 125 0Z','#ffffffbf')
    })
    path(q,'M300 906Q720 580 1000 765T1470 768T1940 750T2680 730V1120H300Z','#88ced1')
  })
  for(let i=0;i<13;i++){
    const x=467+i*138+.52*(S-700),y=770+61*sin(i*2.3)
    if(x<850||x>1900)continue
    box(q,x,y,128,390,5,i%2?'#f9d5b0':'#ffe5c7')
    box(q,x+92,y,36,390,0,'#975e8e33')
    path(q,`M${x-8} ${y+3}l22 -31h103l19 31Z`,'#e28973')
    for(let r=0;r<3;r++)for(let c=0;c<2;c++)box(q,x+12+41*c,y+19+71*r,26,44,8,'#619ba9')
  }
  for(let i=0;i<15;i++){
    const x=818+i*88+.27*(S-700)+(6+9*u)*sin(t*1.7+i*.7),y=995+23*cos(i*2)
    circle(q,x,y,80,i%2?'#54b593':'#78c795')
    circle(q,x-12,y-37,32,'#b8e68b80')
  }
}

function sill(q){
  // Mặt bệ liền với bậu cửa, vươn ra trước rèm. Điểm đặt chậu ở (1034,1064).
  path(q,'M920 1089H1916L1850 1164H871Z',grad(q,0,1089,0,1164,'#93373a46','#93373a00'))
  for(const x of [977,1419,1850])group(q,x,1100,1,()=>{
    path(q,'M-29 0H30V59H13Q4 25 -29 25Z','#b7614b',trim,5)
    box(q,10,0,17,54,3,'#df8853')
    circle(q,19,39,4,'#ffdc90')
  })
  box(q,910,1076,1008,31,9,grad(q,0,1076,0,1107,'#f7a962','#bd6046'),trim,5)
  path(q,'M914 1079Q906 1075 919 1068L957 1049H1889L1915 1071Q1921 1079 1909 1080Z',
    grad(q,0,1049,0,1080,'#f9bd74','#ffdf9a'),trim,4)
  stroke(q,[[920,1079],[1909,1079]],'#fff0ba',4)
  oval(q,1034,1065,80,9,'#a3483d3d')
}

function breeze(q,t,u){
  if(!u)return
  group(q,0,0,1,()=>{
    q.globalAlpha*=u
    daylight(q,1670,483,329,'#fff9cd95')
    path(q,'M1681 362H1821L1089 1091L927 1091Z',
      grad(q,1730,369,1034,1091,'#ffffd801','#fffcbd5a','#ffef9f05'))
    path(q,'M1818 411L1836 450L1210 1080L1112 1080Z',
      grad(q,1835,436,1152,1080,'#fffcd000','#fffdda68','#fff6d000'))
    daylight(q,1034,958,213,'#fff6ad8c')
    for(let i=0;i<5;i++){
      const p=(t*.46+i*.2)%1
      const x=1833-576*p, y=690+60*sin(p*7+i)+53*i
      group(q,x,y,1,()=>{
        q.globalAlpha*=sin(Math.PI*p)
        path(q,'M-26 0Q0 -30 26 0Q7 28 -26 0',i%2?'#84ca54':'#42b481','#31765c',3)
        stroke(q,[[-22,0],[13,-2]],'#dcffa2',3)
      },.79*sin(t*3+i)+p*3)
    }
  })
}

function windowView(q,t,S,u){
  const [x,y]=windowAnchor(u)
  box(q,981,346,908,780,42,'#9d52612b')
  box(q,1000,325,892,762,34,'#fff6dc',trim,7)
  box(q,1023,349,846,719,19,'#905a51')
  q.save()
  q.beginPath();q.roundRect(1034,359,824,700,12);q.clip()
  skyline(q,t,S,u)
  // Vách kính cố định và cánh trượt độc lập. Khe thoáng mở về bên phải.
  box(q,1034,359,406,700,0,'#c0ecfe45')
  path(q,'M1034 777L1250 359H1357L1034 1000Z','#ffffff39')
  box(q,1425,359,27,700,0,'#f1d4bb','#a17b69',4)
  group(q,x,0,1,()=>{
    box(q,0,352,418,720,0,grad(q,0,368,370,1050,'#d5faff65','#8bcbeb55'))
    path(q,'M19 765L210 356H291L19 935ZM19 976L315 356H344L19 1041Z','#ffffff40')
    for(const a of [0,407])box(q,a-14,349,28,724,3,'#fff3d6','#8a6258',4)
    box(q,13,573,380,17,0,'#fff1d5','#a6775e',3)
  })
  box(q,1030,573,Math.max(0,x-1044),17,0,'#fff1d5','#a6775e',3)
  q.restore()
  breeze(q,t,u)
  group(q,x,y,1,()=>{
    box(q,-20,-72,40,144,17,'#4e3950','#372d47',4)
    box(q,-12,-61,24,122,11,'#c97b40')
    box(q,-10,-57,20,107,9,grad(q,-9,0,10,0,'#ffb445','#ffeeb0','#f49543'))
  })
  box(q,766,292,1219,24,12,'#875656',trim,5)
  for(const side of [-1,1])group(q,side<0?857:1908,306,-side,()=>{
    const d=side<0?(3+u*12)*sin(t*2.4+side)-u*16:(3+u*34)*sin(t*2.4+side)+u*32
    path(q,`M-63 0H148C139 215 34 305 33 475Q34 622 ${84+d} 824Q${21+d} 862 ${-82+d} 825Q-32 618 -63 0Z`,
      grad(q,-74,0,136,0,...nha.rem),trim,5)
    path(q,`M96 3Q76 163 8 455Q48 165 42 3ZM-10 512Q2 705 ${43+d} 837L${14+d} 842Q-17 692 -10 512Z`,'#ffd7a76f')
    box(q,-61,468,111,32,10,'#ffce70',trim,4)
  },0,1)
  sill(q)
}

export function apartment(q,t,S,{open=0}={}){
  globalThis.__world?.push(S)
  const u=sat(open)
  group(q,-S,0,1,()=>{
    q.lineJoin='round';q.lineCap='round'
    box(q,-440,-400,3050,1630,0,grad(q,0,10,500,1260,...nha.tuong))
    path(q,'M-225 1200V595A521 521 0 0 1 817 595V1200Z',grad(q,0,150,770,1110,...nha.vom))
    path(q,'M-197 1200V595A493 493 0 0 1 789 595V1200',null,'#ffffdb77',5)
    stroke(q,[[102,-500],[102,290]],trim,7)
    box(q,81,253,42,48,10,'#b86e47',trim,5)
    circle(q,102,360,34,'#fff8bf')
    daylight(q,102,375,210,'#fff597aa')
    path(q,'M-16 357Q1 277 102 277Q203 277 220 357Z',grad(q,0,0,220,0,'#e97c42','#ffbb51','#ffe2a0'),trim,6)
    box(q,-440,1185,3050,45,0,'#fff2d6',trim,4)
    box(q,-440,1230,3050,1170,0,grad(q,0,1230,0,1920,...nha.san))
    const lines=[1230,1281,1351,1453,1600,1808,2110,2400]
    for(let i=1;i<lines.length;i++){
      const a=lines[i-1],b=lines[i]
      box(q,-440,a,3050,4,0,'#934b5250')
      box(q,-440,a+4,3050,3,0,'#ffe7ac88')
      for(let x=-420+(i%3)*197;x<2620;x+=605)stroke(q,[[x,a],[x+(x-990)*(b-a)/1800,b]],'#91424d3d',4)
    }
    oval(q,985,1414,939,128,'#ae595346')
    oval(q,985,1404,939,128,nha.tham,'#a45052',5)
    for(const r of [838,877,896])oval(q,985,1404,r,r*.134,null,'#ffd89e',5)
    path(q,'M1080 358H1795L1075 1230L665 1714H-360L330 1230Z',grad(q,1050,500,350,1680,'#fffada00','#fffbd43a','#ffefb76b'))
    windowView(q,t,S,u)
    if(S<940)shelf(q,t)
    daylight(q,1590,655,591,'#fff8c324')
  })
}

export function apartmentFront(q,t,S,{open=0}={}){
  const u=sat(open)
  for(const [x,y,k] of [[-23,1940,1.48],[1160,2080,1.39],[2424,1930,1.54]]){
    const screen=x-S*1.31
    if(screen>-425&&screen<1505)group(q,screen,y,k,()=>foliage(q,t,u))
  }
}
