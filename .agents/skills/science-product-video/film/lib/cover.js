// Ảnh bìa Science: mỗi loại là một khung cảnh vẽ riêng, có nhân vật của phim, ảnh thật của sản phẩm và tiêu đề hai tầng.
// Chữ và sản phẩm nằm trong vùng y 240-1680, là phần lưới trang cá nhân TikTok (3:4) giữ lại.
import {actor} from './rig.js'
import {white,sin,cos,PI,mix,sat,rng,group,shadow,grad,path,box,oval,circle,stroke,spark,txt} from './lab.js'
const W=1080,H=1920,FLOOR=1530,tau=PI*2,gold=['#fff3b0','#ffc93d','#d9822b']
const glow=(q,x,y,r,c)=>{const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}   // tan về trong suốt cùng màu, không ra quầng xám
const sky=(q,...c)=>box(q,0,0,W,H,0,grad(q,0,0,0,1650,...c))
const line=(q,d,c,w)=>{q.lineCap=q.lineJoin='round';path(q,d,null,c,w)}
const some=(n,seed,fn)=>{const r=rng(seed);for(let i=0;i<n;i++)fn(r()*W,r()*H,r,i)}
// vùng để trống cho chữ và mặt nhân vật: hạt bay không rơi vào đây
const clear=(x,y)=>(y>230&&y<700&&x>60&&x<1020)||(y>=700&&y<1500&&x>120&&x<960)
const rays=(q,x,y,c,n=18,R=1700,a=0)=>{q.fillStyle=c;for(let i=0;i<n;i++){const u=a+tau*i/n,d=PI/n*.5;q.beginPath();q.moveTo(x,y);q.lineTo(x+R*cos(u-d),y+R*sin(u-d));q.lineTo(x+R*cos(u+d),y+R*sin(u+d));q.fill()}}
const hill=(q,y,h,c,k=1)=>path(q,`M-20 ${y}Q${270*k} ${y-h} 540 ${y-h*.3}T1100 ${y-h*.7}V1940H-20Z`,c)
const cloud=(q,x,y,k,c,e)=>group(q,x,y,k,()=>{q.beginPath();for(const [a,b,r] of [[-90,6,46],[-34,-26,64],[44,-18,56],[98,10,40]]){q.moveTo(a+r,b);q.arc(a,b,r,0,tau)}q.roundRect(-134,4,270,48,24);q.fillStyle=c;q.fill();if(e)line(q,'M-86 -30A52 52 0 0 1 -20 -78',e,8)})
const flower=(q,x,y,r,c,mid='#ffd34d',n=5,a=0,dark)=>group(q,x,y,r/50,()=>{for(let i=0;i<n;i++)group(q,0,0,1,()=>{path(q,'M0 4C-34 -10 -32 -52 -8 -54Q0 -46 8 -54C32 -52 34 -10 0 4Z',c,dark||'#00000022',3);line(q,'M0 -8V-30','#ffffff66',4)},tau*i/n);circle(q,0,0,12,mid);circle(q,-3,-3,4,'#ffffffb0')},a)
const leaf=(q,x,y,r,c,a)=>group(q,x,y,r/50,()=>{path(q,'M0 50C-40 18 -34 -26 0 -54C34 -26 40 18 0 50Z',c);line(q,'M0 44V-34','#ffffff55',4)},a)
const maple=(q,x,y,r,c,a)=>group(q,x,y,r/50,()=>{path(q,'M0 -54L12 -30L30 -38L26 -12L52 -14L40 4L48 14L16 26L4 28L6 56H-6L-4 28L-16 26L-48 14L-40 4L-52 -14L-26 -12L-30 -38L-12 -30Z',c);line(q,'M0 26V-30M0 12L30 -4M0 12L-30 -4','#ffffff44',3)},a)
const flake=(q,x,y,r,c,a=0,w=7)=>group(q,x,y,r/50,()=>{for(let i=0;i<6;i++)group(q,0,0,1,()=>line(q,'M0 0V-48M0 -28L-14 -42M0 -28L14 -42',c,w),tau*i/6)},a)
const heart=(q,x,y,r,c,a=0,e)=>group(q,x,y,r/50,()=>{path(q,'M0 46C-70 0 -58 -50 -26 -48C-8 -46 0 -32 0 -24C0 -32 8 -46 26 -48C58 -50 70 0 0 46Z',c,e,5);line(q,'M-36 -14Q-36 -30 -24 -32','#ffffffb0',7)},a)
const star=(q,x,y,r,c,a=0,e,w=5)=>group(q,x,y,1,()=>{q.beginPath();for(let i=0;i<10;i++){const R=i%2?r*.45:r,u=-PI/2+PI*i/5;q.lineTo(R*cos(u),R*sin(u))}q.closePath();q.lineJoin='round';q.fillStyle=c;q.fill();if(e){q.strokeStyle=e;q.lineWidth=w;q.stroke()}},a)
const firework=(q,x,y,r,c,n=16)=>{for(let i=0;i<n;i++){const a=tau*i/n;for(const [u,v,w] of [[.3,.62,6],[.7,.92,9]])stroke(q,[[x+r*u*cos(a),y+r*u*sin(a)],[x+r*v*cos(a),y+r*v*sin(a)]],c,w);circle(q,x+r*cos(a),y+r*sin(a),i%2?9:5,c)}glow(q,x,y,r*.8,c+'66')}
const gift=(q,x,y,w,h,c,c2,r)=>{box(q,x-w/2,y,w,h,10,grad(q,x-w/2,0,x+w/2,0,c2,c,c));box(q,x-w*.09,y,w*.18,h,0,r);box(q,x-w/2-14,y-16,w+28,h*.24+16,10,grad(q,x-w/2,0,x+w/2,0,c2,c,c),'#00000022',4);box(q,x-w*.09,y-16,w*.18,h*.24+16,0,r)}
const bow=(q,x,y,k,c,c2)=>group(q,x,y,k,()=>{for(const s of [-1,1])group(q,0,0,s,()=>{path(q,'M0 0L62 92L34 88L18 112L-4 20Z',c2);path(q,'M0 6C30 -70 112 -88 124 -44C134 2 74 34 0 14Z',c,c2,5);path(q,'M24 -2C50 -34 86 -42 96 -26',null,c2,6)},0,1);box(q,-20,-16,40,40,12,c,c2,5)})
const lantern=(q,x,y,k,c='#e8343a',c2='#9c1426',v)=>group(q,x,y,k,()=>{line(q,'M0 -400V-86','#ffd36a',5);box(q,-34,-92,68,22,6,gold[1]);oval(q,0,0,92,76,grad(q,-90,0,90,0,c2,c,'#ff8a5c'));for(const a of [30,64])oval(q,0,0,a,76,null,'#ffd36a88',4);box(q,-34,70,68,20,6,gold[1]);for(let i=-2;i<3;i++)line(q,`M${i*12} 92V${150-Math.abs(i)*8}`,'#ffc93d',5);if(v){q.font='54px Display';txt(q,v,0,6,54,'#ffe9a0',120,'Display')}})
const coin=(q,x,y,r,a=0)=>group(q,x,y,1,()=>{oval(q,4,6,r,r,'#a85a12');circle(q,0,0,r,grad(q,-r,-r,r,r,...gold));circle(q,0,0,r*.74,null,'#c9761e',r*.08);txt(q,'₫',0,r*.06,r*1.05,'#a85a12',r*2)},a)
const bill=(q,x,y,k,a)=>group(q,x,y,k,()=>{box(q,-90,-44,180,88,10,grad(q,-90,-44,90,44,'#2f9e6b','#7be3a0'),'#1c6b4a',5);oval(q,0,0,30,30,'#d7ffe0','#1c6b4a',4);txt(q,'₫',0,2,34,'#1c6b4a');for(const s of [-1,1])circle(q,s*64,0,9,'#d7ffe0')},a)
const balloon=(q,x,y,k,c,c2,a=0)=>group(q,x,y,k,()=>{line(q,'M0 74Q24 160 -8 250',white,4);path(q,'M0 76C-84 30 -78 -76 0 -80C78 -76 84 30 0 76Z',grad(q,-70,60,60,-60,c2,c));path(q,'M-12 88L0 72L12 88Z',c2);line(q,'M30 -48Q48 -30 48 -4','#ffffffa8',10)},a)
const confetti=(q,seed,cols,n=70)=>some(n,seed,(x,y,r,i)=>{const a=r()*6,k=.6+r()*.8;if(clear(x,y))return;group(q,x,y,k,()=>i%4?box(q,-14,-7,28,14,3,cols[i%cols.length]):line(q,'M-22 0Q-11 -20 0 0T22 0',cols[i%cols.length],8),a)})
const palm=(q,x,y,k,s)=>group(q,x,y,k*s,()=>{for(const [a,l] of [[-2.7,1],[-2.2,1.1],[-1.6,1.15],[-1,1.1],[-.4,1],[.15,.9],[.7,.8]])group(q,0,0,l,()=>{path(q,'M0 0C90 -70 210 -70 300 20C250 6 236 14 214 34C196 10 176 8 150 30C134 6 112 4 84 22C62 4 34 4 0 0Z',grad(q,0,0,300,0,'#0b6b5c','#22b07a'));line(q,'M10 -2C100 -44 200 -40 280 10','#7be3a0',5)},a)},0,k)
const pine=(q,x,y,k,c1,c2,snow)=>group(q,x,y,k,()=>{box(q,-26,-20,52,70,8,'#6b3a2a');for(const [b,w,h] of [[0,210,220],[-140,168,200],[-262,120,180]]){path(q,`M0 ${b-h}Q${w*.35} ${b-h*.4} ${w} ${b}Q${w*.5} ${b+26} 0 ${b+18}Q${-w*.5} ${b+26} ${-w} ${b}Q${-w*.35} ${b-h*.4} 0 ${b-h}Z`,grad(q,-w,0,w,0,c1,c2));if(snow)path(q,`M0 ${b-h}Q${w*.2} ${b-h*.56} ${w*.42} ${b-h*.4}Q${w*.2} ${b-h*.36} 0 ${b-h*.5}Q${-w*.2} ${b-h*.36} ${-w*.42} ${b-h*.4}Q${-w*.2} ${b-h*.56} 0 ${b-h}Z`,'#f4fbff')}})
const pumpkin=(q,x,y,k,face)=>group(q,x,y,k,()=>{for(const [a,w] of [[-104,70],[104,70],[-56,84],[56,84],[0,84]])oval(q,a,0,w,104,grad(q,a-w,60,a+w,-60,'#b8401c','#ff8a2b','#ffc04d'),'#a83a18',5);path(q,'M-16 -96Q-26 -150 16 -166L32 -146Q12 -134 16 -96Z','#4c7a35');if(face){const c='#ffe45c';glow(q,0,10,190,'#ffcf4055');for(const s of [-1,1])path(q,`M${s*74} -10L${s*26} -16L${s*48} -58Z`,c);path(q,'M-92 26Q0 62 92 26Q70 84 40 82L30 62L12 86L-8 64L-26 86L-44 68Q-76 66 -92 26Z',c)}})
const bat=(q,x,y,k,a)=>group(q,x,y,k,()=>path(q,'M0 -8L10 -26L16 -8C40 -34 84 -34 112 -4C88 -8 76 2 72 18C58 4 44 8 36 24C26 14 10 18 0 36C-10 18 -26 14 -36 24C-44 8 -58 4 -72 18C-76 2 -88 -8 -112 -4C-84 -34 -40 -34 -16 -8L-10 -26Z','#1b0c33'),a)
const bag=(q,x,y,k,c,c2,v,a=0)=>group(q,x,y,k,()=>{line(q,'M-44 -100C-44 -186 44 -186 44 -100',c2,12);path(q,'M-104 -106H104L118 120H-118Z',grad(q,-110,0,110,0,c2,c,c));path(q,'M64 -106H104L118 120H70Z','#ffffff22');if(v)txt(q,v,0,14,v.length>2?66:92,white,190,'Display')},a)
const bulbs=(q,y,cols)=>{line(q,`M-20 ${y}Q180 ${y+110} 380 ${y+10}T740 ${y+10}T1100 ${y}`,'#1b3a2f',7);for(let i=0;i<13;i++){const x=20+i*86,Y=y+46+30*sin(i*1.75);glow(q,x,Y+20,70,cols[i%cols.length]+'88');oval(q,x,Y+20,16,23,cols[i%cols.length]);box(q,x-8,Y-8,16,14,4,'#1b3a2f')}}
const podium=(q,x,y,w,c,c2,c3)=>{oval(q,x,y+168,w*.62,40,'#00000040');for(const [d,k,t] of [[84,1.16,76],[0,1,92]]){box(q,x-w*k/2,y+d,w*k,t,0,grad(q,x-w*k/2,0,x+w*k/2,0,c2,c,c));oval(q,x,y+d+t,w*k/2,w*.075,grad(q,x-w*k/2,0,x+w*k/2,0,c2,c,c));oval(q,x,y+d,w*k/2,w*.075,c3)}}
const lotus=(q,x,y,k)=>group(q,x,y,k,()=>{for(const [a,c] of [[-1.25,'#c9447c'],[1.25,'#ff9dbb'],[-.85,'#e0608f'],[.85,'#ffb3c8'],[-.42,'#f27ba2'],[.42,'#ffc6d4'],[0,'#ffd9e2']])group(q,0,20,1,()=>{path(q,'M0 0C-60 -50 -44 -140 0 -190C44 -140 60 -50 0 0Z',c,'#b8386e',4);line(q,'M0 -30V-120','#ffffff66',5)},a)})
// ---------- đồ đội theo dịp
const noi=(q,c)=>path(q,'M-262 -150C-190 -206 190 -208 266 -152C274 -112 250 -92 214 -104C120 -146 -120 -146 -212 -102C-250 -92 -272 -112 -262 -150Z',c)
const HAT={
 noel(q){path(q,'M-240 -150C-220 -300 -90 -420 60 -424C190 -426 300 -330 322 -196C326 -160 296 -150 276 -168C262 -214 236 -250 206 -262C226 -220 238 -180 240 -150Z',grad(q,-240,0,300,0,'#9c1426','#e8343a','#ff7a5c'),'#7a1020',5);line(q,'M120 -380Q180 -330 206 -262','#9c1426',8);circle(q,300,-170,46,'#fffaf0','#e0d3d8',5);noi(q,grad(q,-260,0,260,0,'#d9cfe6','#fffaf0','#fffaf0'));for(let i=0;i<8;i++)circle(q,-214+i*62,-150-22*sin(PI*i/7),24,'#ffffff66')},
 halloween(q){path(q,'M-170 -190C-110 -300 -70 -420 30 -500C90 -520 130 -470 170 -486C120 -430 150 -300 190 -186Z',grad(q,-170,0,190,0,'#2a1052','#5b2a9c','#8c4fd0'),'#1b0c33',5);path(q,'M-168 -196C-60 -240 90 -240 188 -192L182 -240C90 -284 -40 -284 -146 -240Z','#ff8a2b');box(q,-8,-276,60,54,8,null,'#ffe45c',11);path(q,'M-340 -140C-250 -250 260 -254 350 -142C250 -178 -240 -176 -340 -140Z',grad(q,-340,0,350,0,'#1b0c33','#4b2288','#7a45bf'),'#1b0c33',5)},
 he(q){path(q,'M-172 -190C-180 -330 -90 -388 4 -388C100 -388 190 -330 180 -190Z',grad(q,-170,0,180,0,'#d9963c','#ffd77a','#fff0b8'),'#b8742a',5);for(let i=0;i<5;i++)line(q,`M${-120+i*60} -200Q${-110+i*56} -300 ${-70+i*36} -372`,'#c9853a66',5);path(q,'M-176 -178C-70 -224 90 -224 186 -176L184 -232C90 -276 -70 -276 -174 -232Z','#ff604f');path(q,'M-350 -128C-250 -240 262 -240 356 -128C260 -176 -240 -178 -350 -128Z',grad(q,-340,0,350,0,'#d9963c','#ffd77a','#fff0b8'),'#b8742a',5);flower(q,150,-206,50,'#ffffff')},
 dong(q){path(q,'M-236 -140C-250 -300 -120 -384 4 -384C130 -384 254 -300 244 -140Z',grad(q,-240,0,240,0,'#1f5fa8','#46a6ec','#a5dcff'),'#174a86',5);for(let i=-3;i<4;i++)line(q,`M${i*60} -176Q${i*56} -290 ${i*26} -366`,'#ffffff55',8);circle(q,4,-400,54,'#f4fbff','#a5c9e8',5);path(q,'M-256 -108C-180 -170 190 -170 262 -108L258 -184C180 -238 -170 -238 -252 -184Z','#f4fbff','#a5c9e8',5);for(let i=0;i<9;i++)line(q,`M${-216+i*55} ${-144-26*sin(PI*i/8)}V${-190-24*sin(PI*i/8)}`,'#a5c9e8',7)},
 tet(q){for(let i=0;i<4;i++){const y=-128-i*46,w=262-i*10;path(q,`M${-w} ${y}C-150 ${y-82} 160 ${y-82} ${w+6} ${y}L${w} ${y-52}C150 ${y-126} -140 ${y-126} ${-w+6} ${y-52}Z`,grad(q,-260,0,260,0,'#a8202c','#e8343a','#ff7a4d'),'#7a1020',4);line(q,`M${-w+16} ${y-30}C-140 ${y-100} 150 ${y-100} ${w-10} ${y-30}`,'#ffd36a',7)}circle(q,4,-232,34,gold[1],'#a85a12',5);flower(q,4,-232,30,'#fff3b0','#e8343a')},
 '1-6'(q){path(q,'M-120 -214L40 -500L176 -200Q20 -262 -120 -214Z',grad(q,-120,0,170,0,'#e0407c','#ff7aa5','#ffc0d0'),'#a82a5c',5);for(const [x,y,c] of [[-20,-270,'#ffe45c'],[60,-290,'#64f1d3'],[30,-370,white],[110,-240,'#ffe45c'],[-60,-236,'#64f1d3']])circle(q,x,y,17,c);for(let i=0;i<5;i++)path(q,`M40 -500L${-10+i*26} ${-566+Math.abs(i-2)*14}L${14+i*18} -548Z`,['#ffe45c','#64f1d3','#ff8a5c','#8ec5ff','#ffe45c'][i])},
 'trung-thu'(q){for(const s of [-1,1])group(q,4,0,s,()=>{path(q,'M96 -224C96 -330 130 -430 196 -448C240 -440 236 -330 200 -196Z','#fffaf0','#d9c3d8',5);path(q,'M126 -240C128 -320 152 -396 190 -414C210 -390 206 -310 184 -226Z','#ffb0c4')},0,1);path(q,'M-240 -120C-190 -250 190 -250 246 -120L250 -168C190 -300 -190 -300 -246 -168Z',grad(q,-240,0,240,0,'#c9851e','#ffd36a'),'#a85a12',4)},
 '20-10'(q){path(q,'M-330 -112C-220 -220 -90 -360 6 -440C100 -360 230 -220 340 -112C230 -168 -220 -168 -330 -112Z',grad(q,-330,0,340,0,'#c98a4a','#ffe3a6','#fff6d6'),'#a86a30',5);for(let i=0;i<4;i++)line(q,`M${-250+i*62} ${-164-i*62}Q6 ${-222-i*62} ${262-i*62} ${-164-i*62}`,'#c98a4a88',5);lotus(q,120,-190,.4)},
 xuan(q){for(let i=0;i<9;i++){const a=PI*(1.1+.8*i/8);leaf(q,4+246*cos(a),-20+230*sin(a)-10,40,'#3fae6a',a+PI/2+.6)}for(let i=0;i<7;i++){const a=PI*(1.13+.74*i/6);flower(q,4+248*cos(a),-20+232*sin(a),i%2?46:60,['#ff8fb4','#fff0f4','#ffc93d'][i%3],i%3===2?'#ff7a4d':'#ffd34d',5,i)}}
}
HAT['8-3']=q=>{for(const [x,y,r,c,a] of [[150,-214,66,'#ff7aa5',0],[214,-150,50,'#fff0f4',.4],[86,-258,46,'#ffc93d',.8]]){leaf(q,x+40,y+20,40,'#3fae6a',2);flower(q,x,y,r,c,'#ffd34d',6,a)}}
// ---------- từng loại bìa: s = khung cảnh sau lưng, g = nền trước che chân, d = bệ đỡ sản phẩm, f = hạt bay trước cùng
// Bìa nội dung. Giữ khu vực câu hỏi sáng và tạo tương phản riêng quanh ảnh hàng.
const palettes=[
 ['#fff5db','#ffd4d4','#4bd2be','#116887','#ffd888'],
 ['#edfff5','#b4efdb','#7293db','#345395','#ffc9be'],
 ['#fdf2ee','#e2deff','#f29bae','#a53d74','#ffe29e'],
 ['#ffecca','#ffdecb','#67bece','#315a92','#95f3e4']
]
function backdrop(q,P,scene=0){
 const [hi,lo,lake,deep,rim]=palettes[scene%palettes.length]||palettes[0]
 sky(q,hi,lo,hi)
 const X=540+(P-540)*.14
 for(const [r,c] of [[686,rim],[676,'#fffef0'],[661,grad(q,0,520,0,1520,lake,deep)]])box(q,X-r,1170-r*.87,2*r,1900,r,c)
 glow(q,P,1080,510,deep+'d9')
 for(let i=0;i<3;i++)oval(q,X,1135,543+i*42,412+19*i,null,'#fffcf133',5,-.38)
 for(const [x,y,r] of [[41,825,45],[142,690,18],[1008,776,33],[1035,1291,58],[63,1170,54],[1054,1005,10]])circle(q,x,y,r,'#ffffff22','#fffee880',4)
}
const T={
'noi-dung':{name:'Theo nội dung',badge:'',lead:'#17425f',punch:['#a12653','#ad1b51','#72224b'],ink:'#fffdf2',tag:['#133d56','#fffcf0'],bc:['#9c2852','#ffffff'],gesture:'show',
 s:backdrop,
 g(q){path(q,'M-10 1508 Q240 1576 623 1535 Q873 1509 1090 1546 V1930H-10Z',grad(q,0,1500,0,1920,'#dcfff5','#8fdfd5'),'#fffee7',12)},
 d:(q,x,y)=>podium(q,x,y,404,'#99edef','#357f96','#f2fffa'),
 f(q){for(const [x,y,r] of [[81,960,21],[1003,1201,26],[940,740,23],[155,1737,32],[66,1763,14],[972,1732,28]])spark(q,x,y,r,white,.12)}},
'co-ban':{name:'Cơ bản',badge:'XEM\nNGAY',lead:'#ffffff',punch:['#fff9c4','#ffd23d','#ff9a2b'],ink:'#1b0f4d',tag:['#64f1d3','#0c2a44'],bc:['#ff604f','#ffffff'],gesture:'point',
 s(q,P){sky(q,'#1d1658','#3b2a8c','#7a4bb5','#ff9a7a');rays(q,P,1150,'#ffffff12',20);for(const [r,c] of [[470,'#ffd36a'],[446,'#1b0f4d'],[432,'#2f9fc9']])circle(q,540,1080,r,c);q.save();q.beginPath();q.arc(540,1080,432,0,tau);q.clip();box(q,0,600,W,1000,0,grad(q,0,640,0,1500,'#1a5fa8','#46cce9','#b6f5e0'));some(26,5,(x,y,r)=>{const R=10+r()*34;circle(q,x,600+y*.5,R,'#ffffff22','#ffffff77',4)});q.restore()
  const mol=(x,y,k,c)=>group(q,x,y,k,()=>{for(const [a,b] of [[-70,-30],[60,-60],[30,74]]){line(q,`M0 0L${a} ${b}`,'#cfe9ff',12);circle(q,a,b,26,c);circle(q,a-8,b-8,7,'#ffffffaa')}circle(q,0,0,38,'#ffd36a');circle(q,-12,-12,10,'#ffffffaa')});mol(116,820,.9,'#ff8a5c');mol(986,770,.8,'#64f1d3')},
 g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#ffb877','#c9655a','#5a2a5e'));box(q,0,FLOOR-6,W,16,0,'#ffe0a8')},d:(q,x,y)=>podium(q,x,y,400,'#64d9ee','#2a6fb5','#c9fbff'),
 f:q=>some(26,8,(x,y,r,i)=>clear(x,y)||spark(q,x,y,14+r()*22,['#ffe28c','#64f1d3',white][i%3],r()))},
xuan:{name:'Mùa xuân',badge:'CHÀO\nXUÂN',lead:'#fffafc',punch:['#ffffff','#ffe3ec','#ff9dbd'],ink:'#8c1f55',tag:['#3fae6a',white],bc:['#ff5c93',white],hat:'xuan',gesture:'show',
 s(q,P){sky(q,'#ff9dbf','#ffc6d2','#ffe9d6','#d9f5c9');circle(q,860,420,190,'#fff6d688');circle(q,860,420,140,'#fff6d6');cloud(q,200,760,1,'#ffffffd0');cloud(q,960,860,.8,'#ffffffb0');hill(q,1330,220,'#a5dfa0');hill(q,1420,190,'#7fcf8a',1.4);line(q,'M-20 640C120 560 220 180 480 120C560 100 640 120 700 80M250 300C330 330 380 260 460 280M120 520C60 420 90 260 40 180','#7a4252',26);line(q,'M-20 632C120 552 220 172 480 112','#b06a70',8);some(46,3,(x,y,r)=>{const u=r(),X=mix(-10,720,u)+r()*90-40,Y=mix(620,90,Math.sqrt(u))+r()*110-60;flower(q,X,Y,34+r()*26,r()>.5?'#ffd9e4':'#ff8fb4','#ffcf4d',5,r()*6,'#d95c8a66')})},
 g:q=>{hill(q,1570,70,grad(q,0,1500,0,H,'#5fc27a','#2c8f68'));some(34,9,(x,y,r,i)=>{const Y=1590+y*.16;line(q,`M${x} ${Y}V${Y+60}`,'#1f7a55',7);i%2?flower(q,x,Y,30,'#fff0f4'):flower(q,x,Y,34,['#ff7aa5','#ffc93d'][i%4>>1],'#fff3b0',6)})},
 d(q,x,y){oval(q,x,y+166,250,40,'#1c6b4a66');path(q,`M${x-190} ${y}L${x-226} ${y+170}Q${x} ${y+220} ${x+226} ${y+170}L${x+190} ${y}Z`,grad(q,x-200,0,x+200,0,'#6b3a34','#b0704a','#d99a62'));for(let i=-3;i<4;i++)line(q,`M${x+i*52} ${y+40}L${x+i*60} ${y+160}`,'#6b3a3466',7);oval(q,x,y,190,34,'#ffdca0','#b0704a',7);oval(q,x,y,110,18,null,'#d99a62',6);flower(q,x-196,y+120,54,'#ff8fb4');flower(q,x+190,y+150,44,'#fff0f4')},
 f:q=>some(44,12,(x,y,r)=>clear(x,y)||group(q,x,y,.5+r()*.6,()=>path(q,'M0 0C-20 -30 10 -50 30 -30C36 -8 20 6 0 0Z','#ff9dbd'),r()*6))},
he:{name:'Mùa hè',badge:'HÈ\nTỚI',lead:'#fffdf0',punch:['#fffbd0','#ffe23d','#ffab1f'],ink:'#0a4a78',tag:['#ff604f',white],bc:['#ff7a2b',white],hat:'he',gesture:'cheer',flip:1,
 s(q){sky(q,'#1f9be0','#58c9f2','#b8f0f5','#ffeeb0');rays(q,200,330,'#ffffff24',22,1500);glow(q,200,330,420,'#fff3a0cc');circle(q,200,330,130,'#ffe45c');circle(q,200,330,104,'#fff3a0');cloud(q,860,800,1.1,'#ffffffe0');cloud(q,120,900,.8,'#ffffffc0');box(q,0,1130,W,500,0,grad(q,0,1130,0,1560,'#1aa5cf','#4fd9dc','#a5f3e4'));for(let i=0;i<12;i++)line(q,`M${(i*211)%1080} ${1170+i*28}q34 -16 68 0t68 0`,'#ffffff88',7);group(q,150,1140,1,()=>{path(q,'M-70 0H80L54 34H-46Z','#ff604f');path(q,'M0 -8V-190L84 -20Z',white);path(q,'M-10 -8V-150L-62 -20Z','#ffd36a')});palm(q,1080,180,1.35,-1)},
 g:q=>{path(q,'M-20 1600Q200 1500 480 1550T1100 1520V1940H-20Z',grad(q,0,1500,0,H,'#ffe6a6','#f5b764'));path(q,'M-20 1602Q200 1502 480 1552T1100 1522',null,white,22);star(q,930,1700,60,'#ff7a5c',.4,'#c94a3a');group(q,120,1740,1.1,()=>{for(let i=-3;i<4;i++)group(q,0,30,1,()=>path(q,'M0 0L-16 -84Q0 -100 16 -84Z',i%2?'#ffb3c0':'#ffd9dd','#e0708a',3),i*.28)});some(50,4,(x,y,r)=>circle(q,x,1640+y*.14,4,'#c9853a55'))},
 d(q,x,y){path(q,`M${x-280} ${y+190}Q${x-190} ${y-10} ${x} ${y-10}T${x+280} ${y+190}Z`,grad(q,x-240,0,x+240,0,'#e0a04a','#ffd98a','#fff0c0'));oval(q,x,y,150,24,'#fff3cc');group(q,x+215,y+130,.7,()=>{circle(q,0,0,80,white);for(let i=0;i<6;i++){q.beginPath();q.moveTo(0,0);q.arc(0,0,80,tau*i/6,tau*(i+1)/6);q.fillStyle=i%2?white:['#ff604f','#46a6ec','#ffd23d'][i/2];q.fill()}circle(q,0,0,16,white);circle(q,0,0,80,null,'#0a4a7844',5)})},
 f:q=>some(22,15,(x,y,r)=>clear(x,y)||circle(q,x,y,8+r()*14,'#ffffff44','#ffffffaa',4))},
thu:{name:'Mùa thu',badge:'DEAL\nTHU',lead:'#fff6dc',punch:['#fff3b0','#ffb52e','#ff7a1f'],ink:'#5c1e12',tag:['#2f7a4a',white],bc:['#d9401f','#fff3cc'],gesture:'point',
 s(q){sky(q,'#ff9a4d','#ffc06a','#ffe0a0','#f5a04d');circle(q,780,860,250,'#fff3cc99');circle(q,780,860,200,'#fff3cc');hill(q,1280,200,'#d9692b');hill(q,1400,170,'#b84a22',1.3);for(const [x,k,c] of [[60,1.3,'#e8542f'],[1010,1.4,'#f07a22'],[250,.8,'#ffa52e'],[840,.75,'#d9401f']])group(q,x,1430,k,()=>{path(q,'M-22 90L-14 -120L14 -120L24 90Z','#6b2f1e');line(q,'M0 -60L-60 -150M0 -90L64 -170','#6b2f1e',14);for(const [a,b,r] of [[-90,-190,84],[86,-206,88],[0,-280,110],[-50,-150,70],[60,-140,66]])circle(q,a,b,r,c);for(const [a,b] of [[-60,-250],[40,-300],[90,-230]])circle(q,a,b,30,'#ffffff30')});line(q,'M-20 90C160 60 300 120 420 60M1100 130C980 80 900 120 800 70','#6b2f1e',18);some(26,6,(x,y,r,i)=>maple(q,i%2?r()*440:640+r()*440,50+r()*150,40+r()*34,['#ff5c2b','#ffc93d','#d9301f','#ff8f2b'][i%4],r()*6))},
 g:q=>{hill(q,1580,60,grad(q,0,1500,0,H,'#c9582a','#6b2420'));some(46,7,(x,y,r,i)=>maple(q,x,1600+y*.16,34+r()*30,['#ff7a2b','#ffc93d','#e8402a','#ffa52e'][i%4],r()*6))},
 d(q,x,y){oval(q,x,y+170,270,36,'#3a120c66');pumpkin(q,x-150,y+110,.72);pumpkin(q,x+160,y+118,.66);box(q,x-190,y,380,96,16,grad(q,x-190,0,x+190,0,'#7a3a22','#c97a3d','#e8a05a'));for(const [a,b] of [[-150,30],[-20,62],[90,34]])line(q,`M${x+a} ${y+b}h80`,'#7a3a2288',7);oval(q,x,y+2,190,20,'#ffd08a','#b0683a',5)},
 f:q=>some(34,21,(x,y,r,i)=>clear(x,y)||maple(q,x,y,24+r()*30,['#ff5c2b','#ffd23d','#d9301f'][i%3],r()*6))},
dong:{name:'Mùa đông',badge:'ẤM\nÁP',lead:'#ffffff',punch:['#ffffff','#c4f0ff','#5cc0f5'],ink:'#0c2a66',tag:['#ff604f',white],bc:['#e8343a',white],hat:'dong',gesture:'show',flip:1,
 s(q){sky(q,'#0c1f5c','#1f4fa0','#4b9fd9','#c4ecfa');for(const [y,c] of [[330,'#64f1d355'],[420,'#8ea5ff44']])path(q,`M-20 ${y}C260 ${y-200} 520 ${y+190} 1100 ${y-120}V${y+80}C620 ${y+380} 300 ${y+40} -20 ${y+280}Z`,c);path(q,'M-20 1330L200 900L330 1080L560 780L760 1070L900 920L1100 1240V1500H-20Z','#3a78bd');path(q,'M200 900L330 1080L270 1060L220 1100L170 1040L120 1060ZM560 780L690 970L620 950L566 1010L510 940L440 948ZM900 920L1010 1090L940 1060L880 1090L840 1010Z','#f4fbff');for(const [x,k] of [[70,1],[1010,1.15],[260,.62],[830,.6]])pine(q,x,1500,k,'#174a66','#2f8a8c',1)},
 g:q=>{path(q,'M-20 1600Q180 1500 460 1560T1100 1530V1940H-20Z',grad(q,0,1500,0,H,'#ffffff','#a5d4f0'));path(q,'M-20 1760Q300 1690 600 1750T1100 1720V1940H-20Z','#8ec5ea88')},
 d(q,x,y){oval(q,x,y+176,250,34,'#1f4fa044');path(q,`M${x-200} ${y}H${x+200}L${x+226} ${y+176}H${x-226}Z`,grad(q,x-220,0,x+220,0,'#4b9fd9','#a5e3fa','#e3faff'));path(q,`M${x-200} ${y}L${x-120} ${y+176}M${x+60} ${y}L${x+10} ${y+90}L${x+70} ${y+176}M${x+200} ${y}L${x+130} ${y+110}`,null,'#ffffffaa',7);path(q,`M${x-214} ${y-6}Q${x} ${y-44} ${x+214} ${y-6}Q${x+222} ${y+46} ${x+180} ${y+30}Q${x+150} ${y+80} ${x+110} ${y+30}Q${x+40} ${y+56} ${x} ${y+30}Q${x-60} ${y+88} ${x-100} ${y+30}Q${x-160} ${y+54} ${x-190} ${y+34}Q${x-222} ${y+36} ${x-214} ${y-6}Z`,white)},
 f:q=>some(80,18,(x,y,r,i)=>clear(x,y)||(i%4?circle(q,x,y,5+r()*11,'#ffffffcc'):flake(q,x,y,26+r()*30,'#ffffffdd',r()*2)))},
tet:{name:'Tết Nguyên Đán',badge:'ĐÓN\nTẾT',lead:'#fff3b0',punch:['#fffbd0','#ffd84a','#f59a1f'],ink:'#7a0c1c',tag:['#ffd36a','#8c1220'],bc:['#ffd23d','#a8142a'],hat:'tet',gesture:'show',
 s(q,P){sky(q,'#a8101f','#d92a30','#f2553d','#ffb35c');rays(q,P,1120,'#ffd36a26',20);firework(q,540,800,170,'#ffd36a');firework(q,930,760,120,'#ffb3a0',12);circle(q,540,1140,430,'#ffd36a');circle(q,540,1140,412,'#c9202c');circle(q,540,1140,380,null,'#ffd36a88',6);for(const [x,s,c] of [[-10,1,'#ffd23d'],[1090,-1,'#ff8fae']])group(q,x,0,s,()=>{line(q,'M0 1500C60 1200 20 900 130 700C180 600 150 480 230 380M60 1100C140 1060 170 980 210 900M110 740C40 640 50 500 20 420','#5c1f1e',24);const r=rng(s+20);for(let i=0;i<34;i++){const u=r();flower(q,mix(20,210,1-u)+r()*110-50,mix(1420,380,1-u)+r()*90,28+r()*24,c,s>0?'#e8542f':'#ffe28c',5,r()*6)}},0,1);lantern(q,170,190,1.05,'#ff4a3d','#a8101f','LỘC');lantern(q,910,190,1.05,'#ff4a3d','#a8101f','XUÂN');lantern(q,330,70,.7);lantern(q,750,70,.7)},
 g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#b8182a','#7a0c1c'));box(q,0,FLOOR-8,W,20,0,'#ffd36a');for(let i=0;i<10;i++)for(let j=0;j<3;j++)group(q,i*120+(j%2)*60,1650+j*70,1,()=>{for(const R of [54,36,18]){q.beginPath();q.arc(0,0,R,PI,0);q.strokeStyle='#ffd36a55';q.lineWidth=5;q.stroke()}});group(q,120,1600,1.05,()=>{box(q,-90,-84,180,170,16,grad(q,-90,-80,90,80,'#2c7a3c','#5fb84a'),'#1c5a2c',5);line(q,'M-30 -84V86M30 -84V86M-90 -28H90M-90 30H90','#ffe9a0',8)});for(const [x,y] of [[240,1690],[300,1720],[210,1740],[960,1740],[900,1755]])coin(q,x,y,34)},
 d(q,x,y){oval(q,x,y+172,250,34,'#4a081266');box(q,x-205,y-70,410,240,18,grad(q,x-200,0,x+200,0,'#a8101f','#e8343a','#ff6b4d'),'#ffd36a',7);path(q,`M${x-205} ${y-60}Q${x} ${y+130} ${x+205} ${y-60}`,null,'#ffd36a',7)},
 cover(q,x,y){path(q,`M${x-205} ${y-20}Q${x} ${y+90} ${x+205} ${y-20}V${y+152}Q${x+205} ${y+170} ${x+187} ${y+170}H${x-187}Q${x-205} ${y+170} ${x-205} ${y+152}Z`,grad(q,x-200,0,x+200,0,'#b8182a','#f0403d','#ff7a55'),'#ffd36a',7);circle(q,x,y+92,54,gold[1],'#a85a12',6);txt(q,'LỘC',x,y+97,46,'#a8142a',100,'Display')},
 f:q=>some(46,27,(x,y,r,i)=>clear(x,y)||y<320||(i%3?flower(q,x,y,14+r()*16,i%2?'#ffd23d':'#ff9dbd','#e8542f',5,r()*6):spark(q,x,y,16+r()*20,'#fff3b0')))},
valentine:{name:'Valentine 14/2',badge:'QUÀ\nYÊU',lead:'#fff5f7',punch:['#ffffff','#ffd0dc','#ff7a9f'],ink:'#8c0f3f',tag:['#fff0f4','#c91f55'],bc:['#e8264f',white],gesture:'heart',
 s(q){sky(q,'#c9245c','#f0527f','#ff9aa8','#ffd9c9');heart(q,540,1080,520,'#ffffff22');heart(q,540,1080,440,grad(q,-50,-50,50,50,'#ff8fae','#e8315f'),0,'#ffd9e2');cloud(q,130,1330,1.2,'#ffe3e8');cloud(q,960,1300,1.3,'#ffe3e8');for(const [x,y,k,a] of [[110,800,.9,-.1],[980,760,1,.12],[70,1080,.6,.1]])group(q,x,y,k,()=>{line(q,'M0 70Q20 160 -6 240',white,4);heart(q,0,0,90,grad(q,-50,50,50,-50,'#c9143f','#ff6b86'))},a);line(q,'M-20 110Q270 230 540 130T1100 110',white,6);for(let i=0;i<9;i++)heart(q,60+i*120,150+34*sin(i*1.2+.6),40,['#fff0f4','#ffd23d','#ff5c86'][i%3],.1*(i%3-1))},
 g:q=>{path(q,'M-20 1590Q270 1500 540 1560T1100 1520V1940H-20Z',grad(q,0,1500,0,H,'#ffb3c0','#d93a68'));some(40,3,(x,y,r)=>heart(q,x,1640+y*.14,16+r()*20,'#ffffff44',r()));group(q,140,1660,1.1,()=>{box(q,-104,-68,208,136,12,'#fffaf5','#e08aa0',5);path(q,'M-104 -60L0 30L104 -60',null,'#e08aa0',7);heart(q,0,18,34,'#e8264f')},-.12)},
 d(q,x,y){oval(q,x,y+172,250,34,'#7a0c3044');gift(q,x,y+16,380,158,'#ff6b8f','#c91f55','#fff0f4');bow(q,x-150,y+120,.6,'#fff0f4','#e08aa0')},
 f:q=>some(40,31,(x,y,r,i)=>clear(x,y)||heart(q,x,y,14+r()*26,['#ffffffdd','#ff3f6e','#ffd0dc'][i%3],r()-.5))},
'8-3':{name:'Quốc tế Phụ nữ 8/3',badge:'QUÀ\n8/3',lead:'#fffaf0',punch:['#ffffff','#ffe0f0','#ff9acb'],ink:'#6b1a6b',tag:['#ffc93d','#6b1a4d'],bc:['#d93a9a',white],hat:'8-3',gesture:'show',flip:1,
 s(q){sky(q,'#7a3fb5','#c25cc0','#ff9ac4','#ffe0c9');rays(q,540,1150,'#ffffff1a',24);group(q,540,1250,1,()=>{path(q,'M-150 330L-430 -230H430L150 330Z',grad(q,-400,0,400,0,'#ffe3f0','#ffffff','#fff3d6'));path(q,'M-150 330L-330 -230M150 330L330 -230M0 330V-230',null,'#e8a5cc66',7)});const r=rng(8),C=['#ff5c93','#ffffff','#ffb52e','#ff9acb','#c95cd9'];for(let i=0;i<30;i++){const a=PI+PI*i/29,R=300+170*r();leaf(q,540+R*1.1*cos(a),1050+R*.72*sin(a),80,'#3fae6a',a+PI/2)}for(let i=0;i<34;i++){const a=PI+PI*r(),R=470*Math.sqrt(r());flower(q,540+R*1.05*cos(a),1040+R*.72*sin(a),58+r()*36,C[i%5],'#ffd34d',i%2?6:8,r()*6)}},
 g:q=>{hill(q,1580,60,grad(q,0,1500,0,H,'#4fb87a','#1f7a5c'));for(let i=0;i<20;i++){const x=i*58+(i%2)*10,y=1640+(i*37)%100;line(q,`M${x} ${y}V1920`,'#1c6b4a',9);path(q,`M${x-34} ${y-56}Q${x-40} ${y+18} ${x} ${y+20}Q${x+40} ${y+18} ${x+34} ${y-56}L${x+16} ${y-26}L${x} ${y-64}L${x-16} ${y-26}Z`,['#ff5c93','#ffc93d','#e0408a','#ffffff'][i%4],'#00000018',4)}},
 d(q,x,y){oval(q,x,y+172,250,34,'#1c4a3a66');gift(q,x,y+16,380,158,'#d966c9','#8c2f9c','#ffe28c');bow(q,x,y+110,.75,'#ffe28c','#d9962b')},
 f:q=>some(36,33,(x,y,r)=>clear(x,y)||group(q,x,y,.6+r()*.6,()=>path(q,'M0 0C-20 -30 10 -50 30 -30C36 -8 20 6 0 0Z',r()>.5?'#ffd0e6':'#ffffff'),r()*6))},
'30-4':{name:'Lễ 30/4 - 1/5',badge:'MỪNG\nLỄ',lead:'#fff6cc',punch:['#fffbd0','#ffe03d','#ffb01f'],ink:'#8c0f18',tag:['#ffe03d','#a8142a'],bc:['#ffd23d','#b0141f'],gesture:'cheer',
 s(q){sky(q,'#b8101c','#e0282a','#ff5a36','#ffb04d');rays(q,540,980,'#ffd23d38',24);star(q,540,980,440,grad(q,-300,-300,300,300,'#fff3a0','#ffd21f','#ffb01f'),0,'#ffef9a',10);for(const [x,y,r,c] of [[130,800,150,'#ffe28c'],[960,820,160,'#fff3cc'],[520,130,110,'#ffd36a']])firework(q,x,y,r,c);path(q,'M-20 1520V1330H60V1260H130V1380H190V1210H214V1160H236V1210H260V1390H330V1300H420V1430H640V1340H720V1240H800V1400H860V1180L890 1120L920 1180V1400H980V1290H1100V1520Z','#8c0f1899');const D=(x,y,k)=>group(q,x,y,k,()=>{path(q,'M-70 6C-40 -20 0 -20 20 0C40 -50 90 -60 120 -30C90 -30 70 -10 58 20C30 50 -20 46 -70 6Z',white);path(q,'M-10 -4C-40 -70 -10 -110 40 -120C40 -80 50 -40 30 0Z','#ffeef0');path(q,'M120 -30L140 -26L122 -18Z','#ffb01f')});D(150,1010,.9);D(900,640+400,.8)},
 g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#e0282a','#8c0f18'));box(q,0,FLOOR-8,W,20,0,'#ffe03d');for(let i=0;i<9;i++)star(q,60+i*120,1720,34,'#ffe03d66');lotus(q,110,1640,.85)},
 d:(q,x,y)=>{podium(q,x,y,400,'#ffd84a','#d9822b','#fff3b0');star(q,x,y+58,34,'#e0282a')},f:q=>confetti(q,41,['#ffe03d','#ffffff','#ff8a5c'],80)},
'1-6':{name:'Thiếu nhi 1/6',badge:'QUÀ\n1/6',lead:'#ffffff',punch:['#fffde0','#ffe13d','#ffae2b'],ink:'#1b4a9c',tag:['#ff5c93',white],bc:['#ff604f',white],hat:'1-6',gesture:'cheer',flip:1,
 s(q){sky(q,'#3aa0f0','#7accff','#c9f0ff','#fff3cc');const C=['#ff6b6b','#ffae40','#ffe45c','#6bd98a','#58b8ff','#a58aff'];C.forEach((c,i)=>{q.beginPath();q.arc(540,1330,590-i*46,PI,0);q.strokeStyle=c;q.lineWidth=47;q.stroke()});cloud(q,70,1310,1.4,white);cloud(q,1010,1310,1.4,white);group(q,880,250,1,()=>{path(q,'M-60 110L-40 170H40L60 110Z','#c97a3d');line(q,'M-60 110L-110 40M60 110L110 40','#8c5a30',5);path(q,'M0 110C-190 40 -160 -150 0 -156C160 -150 190 40 0 110Z','#ff7a5c');path(q,'M0 110C-90 40 -80 -150 0 -156C80 -150 90 40 0 110Z','#ffe45c')});for(const [x,y,k,c,d,a] of [[100,820,1,'#ff7aa5','#d93a78',-.1],[190,930,.8,'#ffe45c','#f09a2b',.08],[60,1000,.75,'#8ce0a5','#2f9e6b',0],[990,830,1,'#a58aff','#6b4ad9',.1],[1010,1010,.8,'#ff8a5c','#d9482b',-.06]])balloon(q,x,y,k,c,d,a)},
 g:q=>{hill(q,1580,60,grad(q,0,1500,0,H,'#8ce07a','#3fae6a'));const B=(x,y,k,c,d,v,a)=>group(q,x,y,k,()=>{box(q,-70,-70,140,140,18,c,d,8);txt(q,v,0,8,104,white,140,'Display')},a);B(110,1650,1,'#ff7aa5','#d93a78','A',-.12);B(250,1690,.85,'#58b8ff','#2a7ad0','B',.1);B(960,1720,.85,'#ffae40','#d9782b','C',.16)},
 d(q,x,y){oval(q,x,y+172,260,34,'#1c6b4a55');for(const [a,c,d] of [[-126,'#ff6b6b','#c93a4a'],[0,'#ffe45c','#e0a02b'],[126,'#58b8ff','#2a7ad0']]){box(q,x+a-64,y+46,126,126,14,c,d,7);star(q,x+a,y+110,38,'#ffffffcc')}box(q,x-200,y,400,50,14,'#a58aff','#6b4ad9',7)},
 f:q=>confetti(q,44,['#ff7aa5','#ffe45c','#64f1d3','#ffffff','#a58aff'],80)},
'trung-thu':{name:'Trung thu',badge:'TRĂNG\nRẰM',lead:'#fff3cc',punch:['#fffbd6','#ffd95c','#ffa52e'],ink:'#1c1450',tag:['#ff7a3d',white],bc:['#e8542f','#fff3cc'],hat:'trung-thu',gesture:'show',
 s(q){sky(q,'#120e42','#2a2470','#5a3f98','#c9689c');some(60,2,(x,y,r)=>circle(q,x,y*.7,2+r()*4,'#fff3cc'));glow(q,560,1000,640,'#ffe28c66');circle(q,560,1000,400,grad(q,300,1300,800,700,'#ffc95c','#fff0b0','#fffbe0'));for(const [x,y,r] of [[380,860,60],[760,1180,50],[700,790,36],[300,1080,34]])circle(q,x,y,r,'#f5c76a55');for(const [x,y,k] of [[90,1200,1.2],[1000,1080,1.2],[900,1330,1]])cloud(q,x,y,k,'#8a62b8','#d9b3e8');lantern(q,120,250,1,'#ff7a3d','#c9382b');line(q,'M-20 90Q300 130 560 60T1100 90','#ffd36a',6);
  group(q,930,152,.92,()=>{line(q,'M0 -300V-110','#ffd36a',6);circle(q,0,0,122,null,'#ffd36a',10);star(q,0,0,116,'#ff4a4a',0,'#ffe28c',9);circle(q,0,0,30,'#ffe28c')},.12)},
 g:q=>{for(const [x,y,k,c] of [[80,1620,1.7,'#6b4aa5'],[420,1660,1.8,'#7a55b0'],[820,1640,1.9,'#6b4aa5'],[1060,1660,1.5,'#7a55b0'],[240,1760,2,'#4b3588'],[660,1780,2.2,'#4b3588'],[1000,1790,2,'#4b3588']])cloud(q,x,y,k,c,'#c9a5e8aa');box(q,0,1800,W,130,0,'#4b3588')},
 d(q,x,y){oval(q,x,y+176,260,34,'#120e4266');const L=(k,a)=>{for(let i=0;i<11;i++){const u=(i-5)/5.4;circle(q,x+u*210*k,y+a+96,34,grad(q,x-200,0,x+200,0,'#a8501e','#e8963d','#ffcf7a'))}};box(q,x-214,y+16,428,150,40,grad(q,x-210,0,x+210,0,'#a8501e','#e8963d','#ffcf7a'));L(1,30);oval(q,x,y+18,214,44,'#ffc06a','#b8622b',6);oval(q,x,y+18,150,28,null,'#c97a33',7);txt(q,'NGUYỆT',x,y+112,50,'#8c3f14',260,'Display')},
 f:q=>some(30,47,(x,y,r)=>clear(x,y)||spark(q,x,y,12+r()*22,'#ffe9a0',r()))},
'20-10':{name:'Phụ nữ Việt Nam 20/10',badge:'QUÀ\n20/10',lead:'#fffaf0',punch:['#ffffff','#ffeccc','#ffb38a'],ink:'#7a2450',tag:['#1f8a7a',white],bc:['#ff6b7a',white],hat:'20-10',gesture:'show',
 s(q){sky(q,'#ff8a7a','#ffb38a','#ffe0b0','#a5dcc9');circle(q,540,960,330,'#fff3cc77');circle(q,540,960,270,'#fff3cc');path(q,'M-20 1290Q140 1080 300 1200Q470 1010 640 1190Q820 1040 1100 1260V1500H-20Z','#5fae9c99');box(q,0,1290,W,340,0,grad(q,0,1290,0,1600,'#4fb5a5','#1f7a7a'));for(let i=0;i<14;i++)line(q,`M${(i*173)%1080-40} ${1320+i*17}h${60+i*5}`,'#ffffff55',6);for(const [x,y,k] of [[80,1380,1],[980,1400,1.1]]){line(q,`M${x} ${y}V1560`,'#1c6b4a',14);lotus(q,x,y,k)}for(const [x,s] of [[-10,1],[1090,-1]])group(q,x,0,s,()=>{for(let i=0;i<7;i++){const y=70+i*95;line(q,`M0 ${y-40}Q90 ${y-20} ${170+i%3*30} ${y+30}`,'#2f8a5c',9);leaf(q,120+i%3*30,y+30,70,'#3fae6a',2);leaf(q,60,y-26,60,'#2f8a5c',1.2)}},0,1)},
 g:q=>{box(q,0,1600,W,330,0,grad(q,0,1600,0,H,'#1f7a7a','#0f4a55'));for(const [x,y,r] of [[120,1660,190],[470,1720,220],[960,1700,210],[700,1820,200],[240,1830,180]]){oval(q,x,y+12,r,r*.3,'#0f4a5588');oval(q,x,y,r,r*.3,grad(q,x-r,0,x+r,0,'#1f8a5c','#5fc27a'));for(let i=0;i<9;i++)line(q,`M${x} ${y}L${x+r*.9*cos(tau*i/9)} ${y+r*.26*sin(tau*i/9)}`,'#ffffff40',4)}lotus(q,130,1690,.75);path(q,'M330 1560Q440 1500 560 1560V1620H330Z','#00000000')},
 d(q,x,y){oval(q,x,y+176,290,42,'#0f4a5566');for(const [a,c] of [[-1.35,'#c9447c'],[1.35,'#ff9dbb'],[-1,'#e0608f'],[1,'#ffb3c8'],[-.62,'#f27ba2'],[.62,'#ffc6d4'],[-.22,'#ff9dbb'],[.22,'#ffd9e2']])group(q,x,y+190,1.35,()=>path(q,'M0 0C-56 -40 -44 -120 0 -160C44 -120 56 -40 0 0Z',c,'#b8386e',4),a)},
 cover(q,x,y){for(const [a,c] of [[-1.1,'#e0608f'],[1.1,'#ffb3c8'],[-.55,'#ff9dbb'],[.55,'#ffd0dc'],[0,'#ffe3ea']])group(q,x,y+196,1.05,()=>{path(q,'M0 0C-60 -36 -48 -100 0 -136C48 -100 60 -36 0 0Z',c,'#b8386e',5);line(q,'M0 -24V-86','#ffffff77',5)},a)},
 f:q=>some(26,49,(x,y,r)=>clear(x,y)||group(q,x,y,.6+r()*.6,()=>path(q,'M0 0C-20 -30 10 -50 30 -30C36 -8 20 6 0 0Z','#ffc6d4'),r()*6))},
halloween:{name:'Halloween',badge:'DEAL\nMA',lead:'#ffe9c9',punch:['#fff3a0','#ffa52e','#ff5c1f'],ink:'#1b0c33',tag:['#8ce05c','#1b0c33'],bc:['#7a35c9',white],hat:'halloween',gesture:'scare',flip:1,
 s(q){sky(q,'#1b0c40','#43207c','#8c3a9c','#ff7a4d');glow(q,540,980,620,'#ffc95c66');circle(q,540,980,360,'#ffdf8a');for(const [x,y,r] of [[400,860,50],[690,1110,60],[640,800,30]])circle(q,x,y,r,'#f0b85c88');group(q,150,1470,1.1,()=>{path(q,'M-130 60V-220L-150 -214L-60 -330L-50 -326V-420L-66 -414L-10 -500L46 -414L30 -420V-300L120 -210L104 -214V60Z','#22104a');for(const [x,y] of [[-86,-170],[56,-170],[-24,-360]])box(q,x,y,36,56,18,'#ffd23d');box(q,-36,-60,64,120,30,'#ffd23d')});group(q,1010,1480,1.2,()=>{line(q,'M0 60C-10 -100 10 -200 -20 -330M-6 -120C-60 -170 -110 -180 -130 -260M-4 -200C40 -250 60 -270 60 -350M-90 -210L-150 -210','#22104a',26)});for(const [x,y,k,a] of [[150,770,1,.1],[930,800,1.1,-.15],[830,190,.8,.1],[250,170,.9,-.1],[1000,1010,.6,.2]])bat(q,x,y,k,a);for(const s of [0,1])group(q,s*W,0,s?-1:1,()=>line(q,'M0 230L230 0M0 130L130 0M0 330L330 0M0 0L260 260M0 0L120 330M0 0L330 120','#ffffff55',4),0,1)},
 g:q=>{hill(q,1580,60,grad(q,0,1500,0,H,'#3a1c6b','#180a33'));for(const [x,y,k] of [[70,1670,1],[420,1740,.8]])group(q,x,y,k,()=>{path(q,'M-64 90V-20Q-64 -84 0 -84T64 -20V90Z','#7a6ba5','#3a2c66',6);txt(q,'RIP',0,-6,46,'#3a2c66',100,'Display')});for(let i=0;i<5;i++)cloud(q,i*260,1870,1.7,'#4a2a80')},
 d(q,x,y){oval(q,x,y+180,280,36,'#0c051f88');pumpkin(q,x,y+92,1.24,1);oval(q,x,y+6,120,20,'#ffb04d','#a83a18',5)},
 f:q=>some(28,52,(x,y,r,i)=>clear(x,y)||(i%4?spark(q,x,y,12+r()*18,['#ffa52e','#8ce05c'][i%2]):bat(q,x,y,.4,r()-.5)))},
'black-friday':{name:'Black Friday',badge:'SALE\nKHỦNG',lead:'#ffffff',punch:['#fffbd0','#ffd23d','#e8961f'],ink:'#0a0812',tag:['#e8264f',white],bc:['#e8264f',white],gesture:'point',
 s(q,P){sky(q,'#0c0a18','#1c1830','#2c2444','#4a3560');rays(q,P,1200,'#ffd23d1f',22);for(const [x,a] of [[160,.42],[920,-.42],[540,0]])group(q,x,-40,1,()=>{path(q,'M-40 0L-260 1700H260L40 0Z',grad(q,0,0,0,1600,'#ffe9a066','#ffe9a000'));box(q,-54,-10,108,70,14,'#3a3154','#ffd23d',5)},a);txt(q,'BLACK',540,900,330,'#ffffff0d',1060,'Display');txt(q,'FRIDAY',540,1200,330,'#ffffff0d',1060,'Display');for(const [x,y,k,v,a] of [[110,850,1,'-50%',-.2],[985,800,.9,'%',.2]])group(q,x,y,k,()=>{path(q,'M-100 -50H60L104 0L60 50H-100Z',gold[1],'#a8702a',5);circle(q,66,0,12,'#0c0a18');txt(q,v,-22,4,58,'#1b0c1c',130,'Display')},a);bag(q,95,1400,1.2,'#3a3154','#1c1830','%',-.06);bag(q,1000,1380,1.25,gold[1],'#d9822b','%',.05)},
 g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#2c2444','#0a0812'));box(q,0,FLOOR-8,W,16,0,'#ffd23d');for(const [x,y] of [[110,1700],[180,1735],[60,1745],[940,1740],[1010,1720]])coin(q,x,y,40)},
 d(q,x,y){oval(q,x,y+176,250,34,'#000000aa');gift(q,x,y+16,390,160,'#3a3154','#14101f','#ffd23d');bow(q,x,y+112,.75,'#ffd23d','#a8702a')},f:q=>confetti(q,55,['#ffd23d','#fff3b0','#e8264f'],70)},
noel:{name:'Giáng sinh',badge:'MÙA\nNOEL',lead:'#ffffff',punch:['#fffdf0','#ffe28c','#ffb52e'],ink:'#7a0f1f',tag:['#1f8a4c',white],bc:['#1f8a4c',white],hat:'noel',gesture:'show',
 s(q){sky(q,'#0c3a3a','#135c4a','#2f8a66','#a5dcb8');glow(q,760,1000,600,'#ffe28c55');some(50,2,(x,y,r)=>circle(q,x,y*.8,3+r()*5,'#ffffffaa'));for(const [X,k] of [[20,1.55],[1062,1.6]])group(q,X,1520,k,()=>{pine(q,0,0,1,'#0f5c3c','#37ad66',1);const C=['#ff4a4a','#ffd23d','#58b8ff','#ff8ad0'];for(const [x,y,i] of [[-140,-10,0],[-70,-40,1],[20,-14,2],[120,-20,3],[-100,-150,2],[10,-160,0],[96,-152,1],[-46,-270,3],[50,-280,2]]){circle(q,x,y,17,C[i]);circle(q,x-5,y-5,5,'#ffffffbb')}star(q,0,-446,50,'#ffe45c',0,'#ffb52e',6)});bulbs(q,40,['#ff5c5c','#ffd23d','#58d98a','#58b8ff'])},
 g:q=>{path(q,'M-20 1600Q180 1510 460 1560T1100 1530V1940H-20Z',grad(q,0,1500,0,H,'#ffffff','#b8dcec'));gift(q,120,1640,170,130,'#58b8ff','#2a6fc9','#ffffff');bow(q,120,1626,.55,'#ffffff','#a5c9e8');gift(q,262,1700,120,96,'#ffd23d','#d9822b','#e8343a')},
 d(q,x,y){oval(q,x,y+176,260,34,'#5c9cbd66');gift(q,x,y+16,390,160,'#f0403d','#a8101f','#ffe28c');bow(q,x,y+112,.8,'#ffe28c','#d9962b')},
 f:q=>some(90,58,(x,y,r,i)=>clear(x,y)||(i%5?circle(q,x,y,5+r()*11,'#ffffffe0'):flake(q,x,y,24+r()*26,'#ffffffdd',r()*2)))},
sale:{name:'Ngày sale',badge:'SALE\nSỐC',lead:'#ffffff',punch:['#ffffff','#fff06a','#ffc21f'],ink:'#3a0f6b',tag:['#ffe45c','#3a0f6b'],bc:['#ffe45c','#d91f5c'],gesture:'cheer',
 s(q,P){sky(q,'#ff3f7a','#ff5c8a','#ff8a6b','#ffc95c');rays(q,540,1050,'#ffffff24',16,1700,.1);circle(q,540,1080,440,'#ffffff30');circle(q,540,1080,360,'#ffffff30');for(const [x,y,k,c,d,v,a] of [[110,1330,1.35,'#58d9ea','#1f8ac9','%',-.1],[985,1330,1.3,'#a56bff','#6b35c9','%',.1],[80,930,.8,'#ffe45c','#f09a2b','-%',-.2],[1000,900,.8,'#ffffff','#ffc6d4','',.18]])bag(q,x,y,k,c,d,v,a);group(q,190,170,1,()=>{path(q,'M-90 -30L70 -90V90L-90 30Z',white,'#d91f5c',6);box(q,-130,-34,50,68,16,'#ffe45c','#d91f5c',6);line(q,'M96 -40L150 -70M104 0H166M96 40L150 70','#ffe45c',12)},-.15)},
 g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#7a35d9','#3a0f6b'));for(let i=0;i<14;i++)path(q,`M${i*160-80} ${FLOOR}h80l-150 400h-80Z`,'#ffffff14');box(q,0,FLOOR-8,W,18,0,'#ffe45c')},
 d:(q,x,y)=>podium(q,x,y,400,'#ffe45c','#f09a2b','#fffbd0'),f:q=>confetti(q,61,['#ffe45c','#58d9ea','#ffffff','#a56bff'],90)},
'sale-luong-ve':{name:'Sale lương về',badge:'LƯƠNG\nVỀ RỒI',lead:'#ffffff',punch:['#fffde0','#ffe45c','#ffb52e'],ink:'#0c4a3a',tag:['#ffd23d','#0c4a3a'],bc:['#ff604f',white],gesture:'cheer',flip:1,
 s(q){sky(q,'#0f7a5c','#1fae7a','#6be0a0','#e3ffc9');rays(q,540,1050,'#ffffff1f',20);circle(q,540,1060,420,'#ffffff26');txt(q,'₫',540,1080,900,'#ffffff1c',900);some(20,14,(x,y,r)=>{const X=x,Y=60+y*.72;if(clear(X,Y)&&Y<700)return;bill(q,X,Y,.75+r()*.6,r()*2-1)})},
 g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#138a62','#0a3f33'));box(q,0,FLOOR-8,W,16,0,'#ffd23d');for(const [x,n] of [[70,5],[150,3],[985,4],[1050,6]])for(let i=0;i<n;i++){oval(q,x,1780-i*34,56,20,'#c9761e');oval(q,x,1770-i*34,56,20,grad(q,x-50,0,x+50,0,...gold.slice(1).reverse(),'#fff3b0'),'#c9761e',4)}},
 d(q,x,y){oval(q,x,y+176,250,34,'#06302888');box(q,x-200,y+8,400,166,24,grad(q,x-200,0,x+200,0,'#7a3a22','#c9703d','#e89a5c'),'#5c2818',6);box(q,x-184,y+22,368,138,16,null,'#ffd9a0',5);box(q,x+96,y+62,116,60,28,'#e89a5c','#5c2818',6);circle(q,x+132,y+92,14,'#ffd23d');for(const a of [-90,-20,60])bill(q,x+a,y+2,.62,a/260);box(q,x-200,y+20,400,20,8,'#c9703d')},
 f:q=>some(26,64,(x,y,r)=>clear(x,y)||coin(q,x,y,18+r()*22,r()))},
'flash-sale':{name:'Flash sale',badge:'CHỚP\nNGAY',lead:'#1b0f2c',leadInk:'#ffffff',punch:['#ffffff','#fff06a','#ffb01f'],ink:'#a8101f',tag:['#1b0f2c','#ffe45c'],bc:['#1b0f2c','#ffe45c'],gesture:'point',flip:1,
 s(q){sky(q,'#ffe03d','#ffc21f','#ff8a1f','#ff5a2b');rays(q,540,1050,'#ffffff3a',14,1700,.12);for(let j=0;j<16;j++)for(let i=0;i<19;i++){const r=13-Math.abs(j-3)*1.1;if(r>1)circle(q,i*60+(j%2)*30,700+j*52,r,'#ffffff40')}path(q,'M640 640L250 1130H500L400 1560L860 990H600L760 640Z','#c92a10');path(q,'M620 620L230 1110H480L380 1540L840 970H580L740 620Z',grad(q,300,620,800,1500,'#fffde0','#ffe45c','#ffc21f'),'#ffffff',12);group(q,130,880,1,()=>{box(q,-18,-124,36,30,6,'#1b0f2c');circle(q,0,0,92,'#ffffff','#1b0f2c',14);for(let i=0;i<12;i++)group(q,0,0,1,()=>box(q,-4,-74,8,16,3,'#1b0f2c'),tau*i/12);q.beginPath();q.moveTo(0,0);q.arc(0,0,58,-PI/2,.5);q.fillStyle='#ff4a3d';q.fill();line(q,'M0 0V-56M0 0L34 20','#1b0f2c',10)},-.12)},
 g:q=>{path(q,'M-20 1560L140 1510L300 1570L480 1500L660 1560L840 1500L1100 1560V1940H-20Z',grad(q,0,1500,0,H,'#e8302a','#8c0f1f'));path(q,'M-20 1560L140 1510L300 1570L480 1500L660 1560L840 1500L1100 1560',null,'#ffffff',14)},
 d:(q,x,y)=>{podium(q,x,y,400,'#ff604f','#a8142a','#ffd0b0');path(q,`M${x+12} ${y+22}L${x-34} ${y+66}H${x-4}L${x-18} ${y+100}L${x+34} ${y+52}H${x+4}Z`,'#ffe45c')},
 f:q=>some(26,67,(x,y,r)=>clear(x,y)||path(q,`M${x+10} ${y-34}L${x-22} ${y+6}H${x}L${x-8} ${y+36}L${x+24} ${y-6}H${x+2}Z`,white,'#a8101f',5))}
}
const day=d=>({...T.sale,name:'Sale ngày đôi '+d,badge:'SALE\n'+d,punch:['#ffffff','#c9fbff','#46d9f0'],ink:'#1c0f5c',tag:['#ff3f7a',white],bc:['#ff3f7a',white],gesture:'show',
 s(q){sky(q,'#2a1580','#5a2fd0','#c23fd0','#ff6b9a');rays(q,540,1080,'#ffffff1a',18);group(q,540,1000,1,()=>{const [a,b]=d.split('.');q.lineJoin='round';for(const [v,y] of [[a,-150],[b,210]]){q.font='470px Display';q.textAlign='center';q.textBaseline='middle';q.lineWidth=50;q.strokeStyle='#ffffff';q.strokeText(v,0,y);txt(q,v,14,y+18,470,'#7a1fb5',1000,'Display');txt(q,v,0,y,470,grad(q,0,y-200,0,y+200,'#ffe45c','#ff7a5c','#ff3f7a'),1000,'Display')}},-.05);for(const [x,y,k,c,e,a] of [[80,860,.9,'#58d9ea','#1f8ac9',-.1],[1000,820,.95,'#ffe45c','#f09a2b',.1],[1020,1060,.75,'#ff7aa5','#d93a78',0],[60,1090,.75,'#a5ff8a','#3fae6a',.1]])balloon(q,x,y,k,c,e,a)},
 g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#3a1fa8','#1c0f5c'));for(let i=0;i<14;i++)path(q,`M${i*160-80} ${FLOOR}h80l-150 400h-80Z`,'#ffffff12');box(q,0,FLOOR-8,W,18,0,'#58f0ff')},
 d:(q,x,y)=>{podium(q,x,y,400,'#ff6b9a','#c91f6b','#ffd0e0');txt(q,d,x,y+58,60,white,300,'Display')},f:q=>confetti(q,71,['#ffe45c','#58f0ff','#ffffff','#ff7aa5'],90)})
export const THEMES=Object.keys(T)
export const themeOf=k=>T[k]||(/^sale-\d+\.\d+$/.test(k)?day(k.slice(5)):null)
// ---------- khung cảnh khác cho cùng một dịp, để nhiều bìa đăng gần nhau không giống hệt nhau
const gay=(q,x,y,k,a)=>group(q,x,y,k,()=>{const d='M0 180V-60C0 -150 120 -150 120 -60V-30';line(q,d,'#8c1220',52);line(q,d,'#fffaf0',42);q.setLineDash([26,30]);q.lineCap='butt';path(q,d,null,'#e8343a',42);q.setLineDash([]);q.lineCap='round'},a)
const vo=(q,x,y,k,c,a)=>group(q,x,y,k,()=>{path(q,'M-40 0H40V90Q46 120 90 126Q124 134 116 168Q108 190 60 186H-6Q-40 184 -40 140Z',c,'#00000030',5);box(q,-50,-26,100,48,20,'#fffaf0','#d9c3c8',4)},a)
const nha=(q,x,y,k,c)=>group(q,x,y,k,()=>{box(q,-90,-150,180,150,4,c);path(q,'M-116 -146L0 -256L116 -146Z','#f4fbff');box(q,50,-250,34,70,4,c);box(q,44,-262,46,20,8,'#f4fbff');for(const X of [-54,14])box(q,X,-112,42,50,6,'#ffe28c');box(q,-22,-52,40,52,8,'#7a4a2a');glow(q,0,-80,150,'#ffd36a55')})
const quaXanh=(q,x,y)=>{oval(q,x,y+176,260,34,'#00000044');gift(q,x,y+16,390,160,'#2fa866','#0f5c3c','#ffe28c');bow(q,x,y+112,.8,'#ffe28c','#d9962b')}
const CANH={noel:[{},
 {ten:'lò sưởi',ink:'#5c0f1a',punch:['#ffffff','#fff0b8','#ffcf4a'],bc:['#ffd23d','#8c1220'],tag:['#ffe28c','#7a0f1f'],
  s(q,P){sky(q,'#7a1826','#a8283a','#c9483f');for(let i=0;i<14;i++)box(q,i*84-20,0,34,1600,0,'#ffffff10');glow(q,540,1240,760,'#ffb52e88');box(q,190,900,700,660,14,'#b8573f');for(let r=0;r<11;r++)for(let c=0;c<7;c++)box(q,196+c*102-(r%2)*46,908+r*58,94,50,6,(r*3+c)%4?'#c96a4d':'#a84a36');q.save();q.beginPath();q.roundRect(300,1090,480,480,[230,230,0,0]);q.clip();box(q,280,1070,520,520,0,grad(q,0,1100,0,1560,'#2a0f1a','#7a2418'));for(const [x,h,c] of [[440,250,'#ff7a2b'],[560,330,'#ff5c2b'],[660,240,'#ff8f2b'],[540,210,'#ffd23d'],[620,150,'#ffe99a']])path(q,`M${x-80} 1560C${x-90} ${1560-h*.5} ${x-10} ${1560-h*.6} ${x} ${1560-h}C${x+20} ${1560-h*.6} ${x+90} ${1560-h*.5} ${x+80} 1560Z`,c);q.restore();
   box(q,130,850,820,64,14,grad(q,0,850,0,914,'#d99a62','#8c4f33'));for(let i=0;i<16;i++)leaf(q,150+i*52,846+(i%2)*14,44,i%2?'#1f8a4c':'#37ad66',1.2+i*.4);for(let i=0;i<8;i++)circle(q,176+i*104,852,15,['#ffd23d','#e8343a'][i%2]);vo(q,196,930,1,'#e8343a',.05);vo(q,846,930,1,'#1f8a4c',-.05);group(q,1010,1530,1.35,()=>{pine(q,0,0,1,'#0f5c3c','#37ad66');for(const [x,y,c] of [[-90,-20,'#ffd23d'],[-30,-120,'#ff4a4a'],[-110,-130,'#58b8ff'],[-20,-250,'#ffd23d']])circle(q,x,y,18,c);star(q,0,-446,50,'#ffe45c',0,'#ffb52e',6)});bulbs(q,40,['#ffd23d','#fffaf0','#ff8a5c','#58d98a'])},
  g:q=>{box(q,0,FLOOR,W,420,0,grad(q,0,FLOOR,0,H,'#a8623d','#5c2a1f'));for(let i=0;i<4;i++)line(q,`M0 ${FLOOR+70+i*90}H1080`,'#5c2a1f66',6);oval(q,540,1720,520,110,'#e8dcc8');oval(q,540,1720,440,84,null,'#c9202c',14);gift(q,120,1640,170,130,'#ffd23d','#d9822b','#e8343a');bow(q,120,1626,.55,'#e8343a','#9c1426')},
  d:quaXanh,f:q=>some(26,58,(x,y,r)=>clear(x,y)||spark(q,x,y,12+r()*20,'#ffe9a0',r()))},
 {ten:'làng tuyết',ink:'#1a1650',punch:['#ffffff','#ffeaa0','#ffb52e'],bc:['#e8343a',white],tag:['#e8343a',white],
  s(q,P){sky(q,'#141048','#2f2a86','#5a5cc4','#b8c9ff');some(80,2,(x,y,r)=>circle(q,x,y*.6,2+r()*4,'#ffffffd0'));const m=P>540?800:280;glow(q,m,860,460,'#fff0b088');circle(q,m,860,250,'#fff3c4');circle(q,m-70,800,36,'#f0d88a66');circle(q,m+80,930,50,'#f0d88a66');
   group(q,1080-m,140,.92,()=>{const c='#0c0a30';for(const X of [-250,-120]){oval(q,X,0,46,22,c);line(q,`M${X-26} 10L${X-54} 44M${X+26} 10L${X+50} 40M${X-40} -8L${X-62} -38`,c,10);circle(q,X-68,-44,16,c);line(q,`M${X-66} -56L${X-84} -88M${X-62} -56L${X-54} -90`,c,6)}line(q,'M-80 -4H40',c,5);path(q,'M40 -40Q60 20 190 14Q210 -10 200 -60Q160 -20 40 -40Z',c);circle(q,130,-66,30,c);path(q,'M106 -80L150 -128L160 -72Z',c);circle(q,186,-46,34,c);line(q,'M30 40H210Q236 38 232 10',c,9)},-.12);
   hill(q,1330,200,'#8ea5e8');hill(q,1450,150,'#c4d4fa',1.4);for(const [x,y,k,c] of [[90,1330,1,'#b8483f'],[330,1300,.72,'#c97a3d'],[985,1330,1.05,'#a83a5c'],[760,1296,.66,'#8c4f9c']])nha(q,x,y,k,c);for(const [x,k] of [[215,.5],[880,.55],[1050,.7],[20,.62]])pine(q,x,1480,k,'#1c4a7a','#3f8fb0',1)},
  g:q=>{path(q,'M-20 1590Q200 1510 480 1560T1100 1520V1940H-20Z',grad(q,0,1500,0,H,'#ffffff','#b8c4f5'));gift(q,130,1650,170,126,'#ff6b8f','#c91f55','#fff0f4');bow(q,130,1636,.55,'#fff0f4','#e08aa0')},
  f:q=>some(90,51,(x,y,r,i)=>clear(x,y)||(i%6?circle(q,x,y,5+r()*11,'#ffffffe0'):flake(q,x,y,24+r()*26,'#ffffffdd',r()*2)))},
 {ten:'kẹo gậy',ink:'#8c1220',punch:['#ffffff','#fff3b0','#ffc93d'],bc:['#ffd23d','#8c1220'],tag:['#1f8a4c',white],
  s(q,P){sky(q,'#ff5a4d','#ff7a5c','#ffb08a','#ffe0c4');rays(q,540,1120,'#ffffff30',20);circle(q,540,1120,450,'#fffaf0');circle(q,540,1120,418,'#2fa866');for(let i=0;i<24;i++){const a=tau*i/24;leaf(q,540+434*cos(a),1120+434*sin(a),64,i%2?'#1f8a4c':'#37ad66',a+.6);i%3||circle(q,540+434*cos(a+.1),1120+434*sin(a+.1),20,'#e8343a')}rays(q,540,1120,'#ffffff14',14,410);gay(q,70,1290,1.5,-.12);gay(q,1000,1290,1.5,.1);gay(q,-20,720,1,.25);group(q,1010,740,1,()=>{path(q,'M0 -84C44 -84 52 -30 36 -14C84 -16 96 26 58 34L40 30L44 78C40 104 8 100 4 70H-4C-8 100 -40 104 -44 78L-40 30L-58 34C-96 26 -84 -16 -36 -14C-52 -30 -44 -84 0 -84Z','#c97a3d','#fff3e0',7);for(const X of [-14,14])circle(q,X,-46,6,white);line(q,'M-14 -28Q0 -16 14 -28',white,5);for(const Y of [6,32])circle(q,0,Y,8,'#e8343a')},.14)},
  g:q=>{path(q,'M-20 1590Q200 1510 480 1560T1100 1520V1940H-20Z',grad(q,0,1500,0,H,'#ffffff','#ffd0c4'));gift(q,130,1650,170,126,'#58b8ff','#2a6fc9','#ffffff');bow(q,130,1636,.55,'#ffffff','#a5c9e8')},
  d:quaXanh,f:q=>confetti(q,57,['#ffffff','#ffe28c','#e8343a','#2fa866'],70)}
]}
// ---------- nhân vật: mỗi dáng là một việc đang làm, kèm nét mặt riêng. s = phía có sản phẩm (1 = bên phải)
// near = tay gần sản phẩm, far = tay kia; [lệch ngang, lệch dọc, kiểu tay, góc]. h = cách bày sản phẩm: dung (trên bệ), cam (cầm lên), om (ôm trước ngực)
export const DANG={
 moi:{near:[300,330,'open',1.05],far:[196,440,'fist',.5],mat:{joy:1}},
 chi:{near:[262,196,'one',.85],far:[196,440,'fist',.5],mat:{joy:1}},
 cam:{h:'cam',far:[250,120,'open',.15],mat:{joy:1}},
 khoe:{h:'cam',far:[240,250,'like',.1],mat:{joy:1,close:1}},
 om:{h:'om',mat:{joy:1}},
 khen:{near:[262,300,'like',.05],far:[176,474,'rest',0],mat:{joy:1,close:.0}},
 nho:{near:[300,340,'open',1.05],far:[252,40,'one',.05],mat:{joy:1,dy:-.3}},
 hai:{near:[196,440,'fist',.5],far:[250,150,'two',.15],mat:{joy:1,close:1}},
 suy:{near:[176,474,'rest',0],far:[54,276,'fist',-.35],mat:{joy:.25,frown:.25,dy:-.2,tilt:-.1}},
 ngac:{near:[196,150,'flat',-.12],far:[196,150,'flat',-.12],mat:{joy:0,startle:1,frown:.2}},
 ke:{near:[214,190,'flat',-.4],far:[196,440,'fist',.5],mat:{joy:.7,dx:-.2,tilt:.07}},
 dung:{near:[176,474,'rest',0],far:[190,250,'open',.0],mat:{joy:0,frown:.7}},
 heart:{near:[256,190,'open',.5],far:[176,474,'rest',0],mat:{joy:1}},
 scare:{near:[262,176,'soft',.35],far:[238,166,'soft',.25],mat:{joy:.9}}
}
const CU={point:'chi',show:'moi',cheer:'nho'}   // cử chỉ ghi sẵn trong từng loại bìa, dùng khi không chọn dáng
function limbs(D,s,x,y,tay){
 const mk=([X,Y,p,a],S,pole)=>({x:x+S*X,y:y+Y,z:150,aim:1,lock:0,grip:0,pose:[p,p,0],pole:[S*pole[0],pole[1],pole[2]],angle:S*a})
 const n=tay?.near||mk(D.near||[262,226,'open',.6],s,[.35,.9,-.35]),f=tay?.far||mk(D.far||[176,474,'rest',0],-s,[.8,.7,-.25])
 return s>0?{right:n,left:f}:{left:n,right:f}
}
// ---------- chữ
function fit(q,v,size,w){q.font=size+'px Display';const m=q.measureText(v).width;return m>w?size*w/m:size}
export function split(v){const w=v.trim().split(/\s+/);if(v.length<=11||w.length<2)return [v.trim()];let best=1e9,at=1;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' ').length,b=w.slice(i).join(' ').length,m=Math.max(a,b)+(a>b?.5:0);if(m<best){best=m;at=i}}return [w.slice(0,at).join(' '),w.slice(at).join(' ')]}
const rise=(q,v,size)=>{q.font=size+'px Display';return q.measureText(v).actualBoundingBoxAscent}   // dấu chồng như Ẫ, Ế cao hơn hẳn chữ thường
function letters(q,th,title){
 const [a,...r]=title.toUpperCase().split('\n').map(x=>x.trim()).filter(Boolean),lead=r.length?a:'',L=split(r.length?r.join(' '):a);q.textAlign='center';q.textBaseline='middle';q.lineJoin='round'
 const size=Math.min(L.length>1?166:210,...L.map(v=>fit(q,v,210,900))),s1=lead?fit(q,lead,96,860):0,up=L.map(v=>Math.max(0,rise(q,v,size)-size*.5)),h=size*Math.max(1.03,L[1]?.78+up[1]/size*.72:0),gap=lead?size*.04+Math.max(size*.09,up[0]-size*.12):0,total=s1*1.12+gap+h*L.length;let y=248+Math.max(0,(450-total)/2)
 if(lead){y+=s1*.56;q.font=s1+'px Display';q.lineWidth=s1*.3;q.strokeStyle=th.leadInk||th.ink;q.strokeText(lead,540,y);txt(q,lead,540,y,s1,th.lead,900,'Display');y+=s1*.56+gap}
 group(q,540,y,1,()=>{L.forEach((v,i)=>{const Y=h*(i+.53);q.font=size+'px Display';q.lineWidth=size*.3;q.strokeStyle=th.ink;q.strokeText(v,0,Y+size*.075);q.strokeText(v,0,Y)});L.forEach((v,i)=>{const Y=h*(i+.53);q.font=size+'px Display';q.lineWidth=size*.1;q.strokeStyle='#ffffff';q.strokeText(v,0,Y);txt(q,v,0,Y+size*.03,size,th.punch[2],1000,'Display');txt(q,v,0,Y,size,grad(q,0,Y-size*.42,0,Y+size*.4,...th.punch),1000,'Display')})},-.025)
 return {top:252,bottom:y+h*L.length+14,size,lead:s1}
}
function badge(q,x,y,v,[bg,c],k=1){group(q,x,y,k,()=>{q.beginPath();for(let i=0;i<32;i++){const R=i%2?92:106,a=tau*i/32;q.lineTo(R*cos(a),R*sin(a))}q.closePath();q.save();shadow(q,'#00000055',16,0,8);q.fillStyle=white;q.fill();q.restore();circle(q,0,0,86,bg);circle(q,0,0,76,null,c+'88',4);const L=v.split('\n');q.font='60px Display';const s=Math.min(L.length>1?56:70,...L.map(l=>{q.font='60px Display';return 60*134/q.measureText(l).width}));L.forEach((l,i)=>txt(q,l,0,(i-(L.length-1)/2)*s*.98+3,s,c,150,'Display'))},.14)}
// Cắt lề trong suốt; ảnh còn nền thì đặt trong thẻ bo góc để không lộ hình chữ nhật trắng.
export function cutout(im){
 const k=Math.min(1,900/Math.max(im.width,im.height)),w=Math.round(im.width*k),h=Math.round(im.height*k),c=document.createElement('canvas');c.width=w;c.height=h
 const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);const d=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=-1,y1=-1
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>24){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<0)throw Error('Ảnh sản phẩm trống')
 const solid=[[1,1],[w-2,1],[1,h-2],[w-2,h-2]].every(([x,y])=>d[(y*w+x)*4+3]>250),o=document.createElement('canvas'),b=solid?26:0;o.width=x1-x0+1+2*b;o.height=y1-y0+1+2*b
 const q=o.getContext('2d');if(solid){box(q,0,0,o.width,o.height,60,'#ffffff');q.beginPath();q.roundRect(b,b,o.width-2*b,o.height-2*b,40);q.clip()}
 q.drawImage(im,x0/k,y0/k,(x1-x0+1)/k,(y1-y0+1)/k,b,b,x1-x0+1,y1-y0+1)
 globalThis.registerCutout?.(o)
 return o
}
// Phần ảnh có hàng thật trong khung chữ nhật: dao, bút nằm chéo thì mỏng, không có chỗ cho tay ôm
const doc=im=>im.getContext('2d',{willReadFrequently:true}).getImageData(0,0,im.width,im.height).data
function day_(im){const d=doc(im);let n=0,a=0;for(let i=3;i<d.length;i+=4*7){n++;if(d[i]>60)a++}return a/n}
// Mép gần người của món hàng ở độ cao v (0 đỉnh, 1 đáy), trả về 0..1 theo bề ngang
function mep(im,v,s){const d=doc(im),y=Math.round(v*(im.height-1));for(let i=0;i<im.width;i++){const x=s>0?i:im.width-1-i;if(d[(y*im.width+x)*4+3]>120)return x/im.width}return .5}
// Chỗ đặt huy hiệu: đo trên chính hình người, mũ, tay áo và hàng vừa vẽ (thu nhỏ bốn lần), chỉ nhận chỗ trống hẳn.
// Thử cỡ đủ trước rồi nhỏ dần. Không có chỗ thì trả về null, không ép huy hiệu đè lên ai.
const NHO=4,CO=[1,.9,.8]
function choHuyHieu(ve,top,bottom,P,Ry){
 const w=W/NHO,h=H/NHO,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.scale(1/NHO,1/NHO);g.lineCap=g.lineJoin='round';ve(g)
 const a=g.getImageData(0,0,w,h).data,D=new Float32Array(w*h),r2=Math.SQRT2,y0=Math.ceil(top/NHO),y1=Math.floor(bottom/NHO)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)D[y*w+x]=y<y0||y>=y1||a[(y*w+x)*4+3]>90?0:1e6
 const m=(i,j,v)=>{if(D[j]+v<D[i])D[i]=D[j]+v}
 for(let y=1;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;m(i,i-w,1);if(x)m(i,i-1,1),m(i,i-w-1,r2);if(x<w-1)m(i,i-w+1,r2)}
 for(let y=h-2;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;m(i,i+w,1);if(x<w-1)m(i,i+1,1),m(i,i+w+1,r2);if(x)m(i,i+w-1,r2)}
 for(const k of CO){const r=106*k,can=(r+18)/NHO*1.04;let best=null
  for(let y=y0;y<y1;y+=2)for(let x=Math.ceil((r+14)/NHO);x<=(W-r-14)/NHO;x+=2)if(D[y*w+x]>=can){const u=Math.hypot(x*NHO-P,y*NHO-Ry);if(!best||u<best[0])best=[u,x*NHO,y*NHO,k]}
  if(best)return best}
 return null
}
// o: {theme,look,title,sub,badge,img,pose,side,thu}. thu = các [dáng, phía] thay thế khi dáng đầu không chừa chỗ cho huy hiệu.
export function cover(q,o){
 if(!o.theme||o.theme==='auto')o={...o,theme:'noi-dung'}
 if(o.theme==='noi-dung'&&!o.badge)o={...o,badge:''}
 const L=[[o.pose,o.side],...(o.badge===''?[]:o.thu||[])];let r
 for(const [pose,side] of L){r=bia(q,{...o,pose,side});if(r.badge||o.badge==='')return r}
 return bia(q,o)   // không dáng nào đủ chỗ: giữ dáng đầu, bỏ huy hiệu
}
function bia(q,o){
 const th0=themeOf(o.theme);if(!th0)throw Error('Không có loại bìa '+o.theme)
 const V=CANH[o.theme]||[{}],th={...th0,...V[(o.scene||0)%V.length]}
 const im=cutout(o.img),hep=im.width/im.height<.5,mong=day_(im)<.45&&im.width>im.height*.7,xin=o.pose==='om'&&hep?'khoe':o.pose,D=DANG[mong&&/^(cam|khoe|om)$/.test(xin)?'hai':xin]||DANG[CU[th.gesture]||th.gesture],h0=D.h||'dung',om=h0==='om',cam=h0==='cam'
 const s=o.side||(th.flip?-1:1),K=om?.86:.93,X=om?540:540-s*232,P=om?540:540+s*(cam?236:272),Y=om?985:1030,Py=1440
 const max=om?Math.min(600/im.width,440/im.height):cam?Math.min(440/im.width,600/im.height):Math.min(450/im.width,640/im.height),w=im.width*max,h=im.height*max
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round'
 th.s(q,P,o.scene);if(o.theme!=='noi-dung')glow(q,P,om?1330:Py-h/2,430,'#fff6cc99')
 // vật thấp, dáng ngang thì bay lên khỏi bệ để không lọt thỏm
 const lift=om||cam?0:Math.max(0,(430-h)*.75),foot=om?1590:cam?Math.min(1390,1110+h*.5):Py+(th.cover?30:6)-lift,top=foot-h,ng=om?0:s*(cam?.09:.045)
 // tay cầm thật vào hàng: vật hẹp thì nắm ngang thân, vật rộng thì giữ mép gần người
 const g=(x,y,S,a,p,pole)=>({x,y,z:215,aim:1,lock:0,grip:p==='grip'?1:0,pose:[p,p,0],pole,angle:a}),tay={},ve=(u,v)=>[P+u*cos(ng)-v*sin(ng),foot+u*sin(ng)+v*cos(ng)]
 if(cam){const v=Math.min(h*.36,190),m=mep(im,1-v/h,s)*w-w/2,[gx,gy]=ve(m-s*4,-v);tay.near=g(gx,gy,s,s*1.0,'nam',[s*.35,1,-.2])}
 if(om)for(const [k,S] of [['near',s],['far',-s]])tay[k]=g(540+S*(w/2-6),foot-Math.min(h*.3,120),S,-S*.35,'grip',[S*.9,.6,-.2])
 const F={joy:1,...D.mat},{dx,dy,tilt,...mat}=F,L=limbs(D,s,X,Y,tay)
 // vẽ người và hàng lên p; day = vẽ cả cảnh trước người (chỉ cho ảnh thật, không cho hình đo chỗ)
 const nguoi=(p,day)=>{
  const a=actor(p,.5,{x:X,y:Y,k:K,look:o.look,hat:/^nam/.test(o.look)&&/^(xuan|8-3)$/.test(th.hat)?null:HAT[th.hat],turn:om?s*.1:s*.35,dx:om?0:s*(dx??.7),dy:dy??(om?.5:.25),tilt:s*(tilt??-.05),lean:om?0:s*.02,...mat,...L})
  if(day){th.g(p);if(!om)th.d(p,540+s*272,Py)}
  const hang=()=>{if(lift&&day)oval(p,P,Py+4,w*.4,20,'#1b0f2c44');group(p,P,foot,1,()=>{p.save();if(day)shadow(p,'#1b0f2c77',30,8,16);p.drawImage(im,-w/2,-h,w,h);p.restore()},ng)}
  const giu=[a[s>0?'R':'L'],a[s>0?'L':'R']]   // [gần, xa]
  if(om){for(const v of giu){v.fore();v.hand('palm')}hang();for(const v of giu)v.hand('fingers')}
  else if(cam){giu[1].fore();giu[1].hand('all');giu[0].fore();giu[0].hand('all');hang();giu[0].hand('thumb')}
  else{for(const v of giu){v.fore();v.hand('all')}hang()}
  if(day&&!om&&!cam)th.cover?.(p,P,Py)
 }
 nguoi(q,1);th.f(q)
 const t=letters(q,th,o.title);let hh=null
 if(o.badge!==''){hh=choHuyHieu(nguoi,t.bottom+4,o.sub?1574:1660,P,top);if(hh)badge(q,hh[1],hh[2],(o.badge||th.badge).toUpperCase(),th.bc,hh[3])}
 if(o.sub){let z=50;q.font=z+'px Display';z=Math.min(z,z*820/q.measureText(o.sub).width);q.font=z+'px Display';const m=q.measureText(o.sub).width;q.save();shadow(q,'#00000044',14,0,6);box(q,540-m/2-36,1622-z*.74,m+72,z*1.48,z*.74,th.tag[0]);q.restore();txt(q,o.sub,540,1625,z,th.tag[1],900,'Display')}
 return {titleSize:t.size,leadSize:t.lead,titleBottom:t.bottom,productTop:top,look:o.look,pose:o.pose,side:s,badge:hh&&[Math.round(hh[1]),Math.round(hh[2]),hh[3]]}
}
