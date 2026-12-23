// Hai nhân vật, một nam một nữ, mỗi người nhiều phong cách. Gương mặt và màu tóc giữ nguyên để người xem nhận ra; kiểu tóc, trang phục, phụ kiện thay đổi.
// Dùng: actor(q,t,{...pose(t),look:'nu-cong-so',left,right}). Thông tin chọn vai nằm ở film/cast.json.
import {white,sin,cos,abs,PI,mix,group,grad,path,box,oval,circle,stroke,spark} from './lab.js'
const deep='#271849',NAM={hair:'#392457',glint:'#74457a',edge:'#af537d'},NU={hair:'#5b1f3c',glint:'#a3405c',edge:'#d9667a',fem:1,sh:164,slim:.86,hand:.92}
const NECK='M-66 128H62L72 214L4 268L-72 214Z',neck=(q,low=0)=>{path(q,low?'M-66 128H62L78 '+(206+low*.3)+'Q0 '+(262+low)+' -78 '+(206+low*.3)+'Z':NECK,grad(q,-60,140,60,240+low,'#c9485a','#f58a5c','#ffb56f'));path(q,'M-66 150Q0 224 64 150L70 206Q0 250 -72 206Z','#a53a55a0')}
const BODY='M-244 800L-222 345Q-232 232 -86 198L78 196Q232 226 226 345L252 800Z'
const body=(q,p,c1=p.coat)=>path(q,BODY,grad(q,-226,430,226,330,p.shade,mix2(p.shade,c1),p.coat,p.light))
const hex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),mix2=(a,b,u=.7)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(mix(v,B[i],u)).toString(16).padStart(2,'0')).join('')}
const narrow=(q,fn)=>group(q,0,0,.87,fn,0,1)
// ---------- tóc: khối chính, mảng sáng, viền nắng bên phải
const mass=(q,d,p,y0=-290,y1=60)=>path(q,d,grad(q,-120,y0,40,y1,p.glint,p.hair,deep))
const sheen=(q,...L)=>L.forEach(d=>path(q,d,null,'#de7597',9))
const curl=(q,d,c,w)=>{q.lineCap='round';path(q,d,null,c,w)}
// mái rẽ lệch, để lộ trán và tai
function parted(q,p){
 mass(q,'M-212 78C-262 0 -276 -146 -204 -222C-146 -292 -46 -312 22 -294C136 -304 238 -232 248 -122C256 -50 240 26 222 78C216 14 206 -34 178 -74C150 -116 92 -142 46 -196C22 -128 -62 -84 -128 -66C-178 -48 -198 12 -212 78Z',p)
 path(q,'M46 -196C22 -128 -62 -84 -128 -66C-160 -56 -182 -30 -196 4C-196 -60 -168 -104 -112 -124C-40 -146 12 -168 46 -196Z',p.glint)
 path(q,'M-196 -206C-140 -282 -48 -302 18 -286C-52 -278 -128 -250 -168 -190C-190 -160 -206 -120 -208 -84C-222 -130 -222 -170 -196 -206Z',p.edge)
 path(q,'M60 -292C152 -292 232 -228 246 -122C252 -62 240 0 226 48C228 -40 222 -120 186 -178C154 -232 108 -270 60 -292Z','#ffb055')
 path(q,'M122 -272C188 -246 236 -184 244 -116C246 -92 244 -70 242 -50C234 -140 190 -220 122 -272Z','#fff693')
 sheen(q,'M-150 -176Q-112 -226 -52 -242','M84 -214Q132 -186 158 -138')
}
// tóc vén gọn lên đỉnh, chân tóc thấy rõ
function swept(q,p){
 mass(q,'M-216 34C-262 -120 -196 -296 4 -302C196 -300 270 -124 226 36C220 -34 200 -92 150 -128C96 -164 60 -150 22 -178C-20 -140 -84 -150 -138 -118C-184 -88 -206 -30 -216 34Z',p)
 path(q,'M22 -178C-20 -140 -84 -150 -138 -118C-184 -88 -206 -30 -216 34C-222 -20 -216 -80 -190 -124C-140 -186 -40 -196 22 -178Z',p.glint)
 path(q,'M-212 -50C-226 -170 -130 -280 -8 -292C-90 -262 -150 -214 -170 -146C-190 -122 -202 -88 -212 -50Z',p.edge)
 path(q,'M60 -294C176 -274 254 -160 232 0C222 -100 170 -222 60 -294Z','#ffb055');path(q,'M140 -260C212 -210 246 -120 234 -24C222 -120 188 -202 140 -260Z','#fff693')
 sheen(q,'M-104 -186Q-72 -244 -20 -276','M34 -204Q36 -246 14 -278','M-168 -140Q-166 -178 -146 -206')
}
const bun=(q,p,x,y,r)=>{circle(q,x,y,r+5,deep);circle(q,x,y,r,p.hair);oval(q,x-r*.18,y-r*.2,r*.74,r*.7,p.glint);curl(q,`M${x-r*.7} ${y+r*.2}Q${x-r*.1} ${y+r*.75} ${x+r*.66} ${y+r*.1}`,p.hair,r*.16);curl(q,`M${x-r*.5} ${y-r*.3}Q${x} ${y-r*.8} ${x+r*.5} ${y-r*.36}`,'#de7597',8);curl(q,`M${x+r*.55} ${y-r*.72}Q${x+r*1.02} ${y-r*.2} ${x+r*.82} ${y+r*.42}`,'#ffb055',12)}
const longBack=(q,p,w)=>{const s=w*90;mass(q,`M-236 -110C-330 60 -262 190 -${300-s} 330C-${318-s} 430 -210 474 -120 436C-30 470 60 470 128 438C220 476 ${322+s} 424 ${300+s} 326C262 190 334 60 246 -110Z`,p,-160,420);for(const [x,X] of [[-250,-236],[-190,-180],[196,190],[256,246]])curl(q,`M${x} 90C${x-36} 200 ${X+30} 280 ${X-16+s} 400`,p.glint,12)}
const strand=(q,p,s,w)=>{const S=w*60;group(q,0,0,s,()=>{mass(q,`M206 -40C262 30 218 128 262 214C292 280 ${246+S*s} 352 ${268+S*s} 408C212 424 164 372 182 304C196 242 158 196 172 118C182 60 190 10 206 -40Z`,p,-60,400);curl(q,`M218 60C234 140 206 190 230 268C240 316 222 344 ${234+S*s} 380`,s>0?'#ffb055':p.edge,s>0?13:10)},0,1)}
function tail(q,p,w){group(q,96,-236,1,()=>{mass(q,'M-34 14C10 -118 210 -122 236 28C252 134 196 186 232 292C158 280 104 214 116 124C124 62 70 34 -34 14Z',p,-90,260);curl(q,'M60 -46C160 -50 190 24 180 106C174 160 182 200 194 236',p.glint,15);curl(q,'M130 -70C206 -44 226 30 214 100','#ffb055',13);curl(q,'M20 -30C70 -62 110 -58 138 -36','#de7597',8)},w*1.6)}
const pearl=(q,s)=>{const x=s*203;circle(q,x,96,15,'#b98a9c');circle(q,x-1,94,13,'#fff4ec');circle(q,x-5,89,4,white)}
// ---------- đồ đội
function headband(q,c,c2){ // ôm sát chân tóc, mái vẫn xoã xuống dưới băng
 path(q,'M-250 -92C-196 -158 -100 -176 4 -176C110 -176 204 -160 250 -96L252 -146C206 -212 112 -230 4 -230C-104 -230 -204 -208 -252 -142Z',grad(q,-240,0,240,0,c2,c,c));path(q,'M-251 -118C-200 -184 -102 -204 4 -204C110 -204 206 -188 251 -122',null,white,10);path(q,'M-250 -92C-196 -158 -100 -176 4 -176C110 -176 204 -160 250 -96',null,'#27184966',5)
}
function bandana(q){ // khăn bếp buộc sau gáy
 for(const [x,y,r] of [[-300,-70,.5],[-286,-30,1.1]])group(q,-236,-104,1,()=>path(q,'M0 0C-40 -26 -84 -20 -104 12C-76 26 -34 26 0 0Z','#1c6b62',deep,4),-r)
 path(q,'M-248 -96C-260 -240 -150 -330 4 -332C160 -332 262 -240 248 -98C196 -166 106 -184 4 -184C-100 -184 -196 -164 -248 -96Z',grad(q,-240,-200,240,-240,'#1c6b62','#2f9e7f','#63cf9f'));path(q,'M-248 -96C-196 -164 -100 -184 4 -184C106 -184 196 -166 248 -98L250 -130C200 -200 108 -216 4 -216C-102 -216 -200 -198 -250 -128Z','#ffd36a')
 for(const [x,y] of [[-150,-250],[-70,-290],[-60,-240],[30,-262],[110,-292],[120,-236],[190,-232]])circle(q,x,y,10,'#fff2d4');path(q,'M130 -308C214 -272 250 -200 246 -140C222 -216 184 -270 130 -308Z','#c7f7c9')
}
function spaBand(q){ // băng đô bông có nơ
 path(q,'M-240 -40C-222 -140 -118 -182 4 -182C126 -182 224 -140 242 -38L254 -104C236 -204 128 -250 4 -250C-122 -250 -232 -204 -252 -104Z',grad(q,-240,0,240,0,'#e8789c','#ffa9bf','#ffd3dc'));for(let i=0;i<13;i++){const a=PI*(1.1+.8*i/12);circle(q,4+238*cos(a),-8+208*sin(a),5,'#ffffff90')}
 for(const s of [-1,1])group(q,4,-236,s,()=>{path(q,'M0 4C30 -66 96 -92 122 -58C140 -22 92 24 0 14Z',grad(q,0,-60,120,10,'#ff9ab4','#ffd3dc'),'#d9628a',5);path(q,'M22 -8Q58 -40 88 -44',null,'#d9628a',5)},0,1);oval(q,4,-228,24,22,'#ff9ab4','#d9628a',5)
}
function cap(q,t){ // mũ lưỡi trai, lưỡi lệch sang phải màn hình
 path(q,'M-244 -108C-250 -250 -146 -338 6 -338C158 -338 250 -250 246 -108C150 -152 -146 -152 -244 -108Z',grad(q,-240,-220,240,-240,'#24215c','#3f44a6','#5d6bd8'));path(q,'M6 -338C20 -270 20 -200 12 -141',null,'#24215c',6);path(q,'M-120 -318C-150 -250 -154 -190 -148 -132M130 -318C160 -250 164 -190 158 -132',null,'#24215c80',5)
 circle(q,6,-338,15,'#ffb03d');path(q,'M150 -322C222 -280 250 -210 246 -118C232 -200 206 -268 150 -322Z','#aab6ff')
 path(q,'M-60 -168C60 -200 226 -186 322 -92C334 -72 314 -62 290 -70C190 -108 40 -118 -56 -108C-80 -122 -82 -156 -60 -168Z',grad(q,-60,0,320,0,'#d9542f','#ff8b3d','#ffc25a'),'#7a2536',6)
 group(q,-34,-226,1,()=>{circle(q,0,0,40,'#ffb03d');spark(q,0,0,30,'#24215c',.2)})
}
function beret(q){path(q,'M-262 -150C-312 -262 -150 -372 40 -350C214 -336 268 -230 236 -158C130 -208 -130 -206 -262 -150Z',grad(q,-240,-160,220,-300,'#a82a4a','#ef5a5a','#ff9a6a'),'#7a1c3e',5);path(q,'M-240 -164C-120 -214 128 -214 226 -168',null,'#7a1c3e',12);curl(q,'M10 -352Q12 -384 34 -392','#a82a4a',14);path(q,'M120 -330C204 -306 244 -246 234 -184C212 -250 176 -296 120 -330Z','#ffd08a')}
// ---------- trang phục (thân trước; tay áo lấy màu từ bảng màu)
function sport(q,p){body(q,p);neck(q);path(q,'M-222 345Q-232 232 -86 198L-60 214Q-120 300 -150 470L-236 640Z',p.side);path(q,'M226 345Q232 226 78 196L56 214Q122 300 150 470L242 640Z',p.side2)
 path(q,'M-86 198L-66 190Q0 268 60 190L80 196Q10 312 -86 198Z',p.trim);path(q,'M-216 520L-40 430L232 540V578L-40 468L-220 560Z',p.trim);group(q,110,356,1,()=>spark(q,0,0,26,p.trim,.3))}
function zipTop(q,p){body(q,p);neck(q);path(q,'M-96 196L-70 150Q0 236 66 150L88 194Q60 300 4 330Q-58 300 -96 196Z',p.side);path(q,'M-64 166Q0 244 60 166L66 200Q4 272 -70 202Z','#f58a5c');stroke(q,[[4,310],[4,800]],p.trim,9);box(q,-6,318,20,34,6,'#fff2d4');for(const s of [-1,1])path(q,`M${s*214} 360Q${s*120} 480 ${s*150} 800H${s*240}Z`,s<0?p.shade:p.side);path(q,'M-226 566Q0 610 234 558V584Q0 638 -228 592Z',p.trim)}
function hoodie(q,p){path(q,'M-196 262C-232 170 -130 126 0 132C130 126 228 166 192 262C120 330 -120 330 -196 262Z',p.shade,deep,4);body(q,p);path(q,'M-150 214C-120 160 -60 150 -4 268C56 150 116 160 146 212C120 300 40 350 -4 356C-50 350 -126 300 -150 214Z',p.light);path(q,'M-104 196C-70 160 -30 210 -4 272C24 208 64 160 100 194C76 270 30 312 -4 322C-36 312 -82 270 -104 196Z','#c9485a');path(q,'M-66 140H62L58 206L0 270L-62 206Z','#f58a5c')
 for(const s of [-1,1]){curl(q,`M${-4+s*46} 312Q${-4+s*56} 372 ${-4+s*44} 430`,'#fff2d4',10);box(q,-12+s*44,424,16,28,6,p.trim)}
 path(q,'M-140 560H132L172 690H-180Z',p.shade);path(q,'M-128 572H120L150 672H-160Z',p.coat);group(q,0,506,1,()=>{box(q,-92,-30,184,52,26,p.trim);for(let i=-2;i<3;i++)spark(q,i*32,-4,15,white,i)})}
function apron(q,p){body(q,p);neck(q);path(q,'M-86 198Q0 292 78 196L92 206Q0 330 -102 208Z',p.trim)
 for(const s of [-1,1])path(q,`M${s*76} 200L${s*100} 206L${s*124} 372L${s*98} 372Z`,p.ap2);path(q,'M-134 360Q0 392 130 360L196 520L216 800H-214L-196 520Z',grad(q,-200,560,200,460,p.ap2,p.ap,p.ap));path(q,'M-134 360Q0 392 130 360L136 384Q0 416 -140 384Z',p.ap3)
 path(q,'M-96 548H90V640Q90 676 56 676H-62Q-96 676 -96 640Z',p.ap2);path(q,'M-96 548H90V570H-96Z',p.ap3);group(q,-2,466,1,()=>{path(q,'M0 34C-62 -6 -34 -50 0 -20C34 -50 62 -6 0 34Z',p.ap3)})}
function blazer(q,p){path(q,'M-120 190H112L60 640H-60Z','#fff4ec');neck(q,16);body2(q,p,-1);body2(q,p,1)
 for(const s of [-1,1]){path(q,`M${s*74} 184L${s*128} 214L${s*150} 330L${s*104} 346L${s*122} 384L${s*4} 566Q${s*24} 360 ${s*74} 184Z`,s<0?mix2(p.shade,p.coat,.45):p.light,p.shade,4)}
 circle(q,4,606,13,'#ffd36a','#a8702a',3);path(q,'M88 470L170 452L174 474L92 492Z',p.shade);group(q,-108,400,1,()=>{circle(q,0,0,17,'#ffd36a','#a8702a',3);circle(q,0,0,7,'#ff6d7a')})}
const body2=(q,p,s)=>path(q,s<0?'M-86 198Q-232 232 -222 345L-244 800H4V566Q-60 380 -86 198Z':'M78 196Q232 226 226 345L252 800H4V566Q70 380 78 196Z',s<0?grad(q,-226,430,0,400,p.shade,p.coat):grad(q,0,420,226,330,p.coat,p.light))
function cardigan(q,p){path(q,'M-140 190H130L80 800H-84Z',grad(q,0,200,0,800,'#fff8ec','#f2d8d8'));neck(q,34);path(q,'M-80 214Q0 306 80 214L88 228Q0 330 -90 228Z','#ffd3b0');body3(q,p,-1);body3(q,p,1);for(const s of [-1,1]){path(q,`M${s*80} 190L${s*122} 206Q${s*92} 420 ${s*96} 800H${s*62}Q${s*56} 420 ${s*80} 190Z`,p.trim);for(let i=0;i<4;i++)if(s>0)circle(q,78,430+i*92,11,'#fff4ec','#b8506a',3)}
 for(let i=0;i<5;i++)for(const s of [-1,1])curl(q,`M${s*(118+i*22)} ${330+i*6}V800`,'#00000012',6);circle(q,0,330,14,'#ffd36a','#a8702a',3);path(q,'M-66 226Q0 300 -2 318M66 226Q4 300 2 318',null,'#ffd36a',4)}
const body3=(q,p,s)=>path(q,s<0?'M-86 198Q-232 232 -222 345L-244 800H-70Q-70 420 -86 198Z':'M78 196Q232 226 226 345L252 800H76Q70 420 78 196Z',s<0?grad(q,-226,430,-60,400,p.shade,p.coat):grad(q,60,420,226,330,p.coat,p.light))
function dress(q,p){body(q,p);neck(q);path(q,'M-88 200Q-70 176 -62 158Q0 226 58 158Q68 178 82 198Q60 262 -4 270Q-66 262 -88 200Z',p.trim);path(q,'M-88 200Q-66 262 -4 270Q60 262 82 198',null,white,5)
 group(q,-4,292,1,()=>{for(const s of [-1,1])path(q,`M0 0C${s*24} -40 ${s*84} -44 ${s*88} -6C${s*88} 32 ${s*30} 30 0 8Z`,s<0?p.shade:p.light,deep+'88',3);for(const s of [-1,1])path(q,`M${s*4} 6L${s*44} 108L${s*14} 98L0 20Z`,s<0?p.shade:p.light);circle(q,0,2,15,p.trim,'#a8702a',3)})
 path(q,'M-222 556Q0 606 236 548L238 590Q0 650 -226 598Z',p.trim);for(let i=0;i<16;i++)spark(q,-190+(i*83%390),400+(i*61%150),7+i%3*4,'#ffffffb0',i)}
function spaRobe(q,p){body(q,p);neck(q,34);path(q,'M-128 190L-74 182Q-52 330 34 474L22 560L-30 560Q-128 380 -128 190Z',p.shirt);path(q,'M122 188L72 180Q58 330 -34 520L-20 600L36 560Q128 380 122 188Z',p.trim);path(q,'M-228 560Q0 610 236 552L240 626Q0 684 -234 634Z',p.shirt);path(q,'M-228 560Q0 610 236 552L237 570Q0 628 -229 578Z',white);for(let i=0;i<9;i++)stroke(q,[[-190+i*47,700-(i%3)*60],[-182+i*47,716-(i%3)*60]],'#c98aa066',7)}
// ---------- bảng phong cách: torso 'robe' | 'shirt' | 'polo' lấy trang phục gốc trong rig.js
const nam=o=>({...NAM,who:'nam',...o}),nu=o=>({...NU,who:'nu',...o})
export const LOOKS={
 'nam-o-nha':nam({coat:'#fff0d6',shade:'#a8688f',light:'#fffdf0',shirt:'#ff7a45',trim:'#ffd36a',torso:'robe'}),
 'nam-cong-so':nam({coat:'#f3f1fb',shade:'#8d86bd',light:'#ffffff',shirt:'#ffffff',trim:'#c9c4e4',fold:'#a9a3d077',torso:'shirt'}),
 'nam-polo':nam({coat:'#1fa58f',shade:'#0d5560',light:'#7af0cf',shirt:'#fff2d4',trim:'#ffb03d',short:1,torso:'polo'}),
 'nam-the-thao':nam({coat:'#ff6b3d',shade:'#a82f4f',light:'#ffb14a',shirt:white,trim:'#fff2d4',side:'#3a1f5c',side2:'#5a3390',short:1,torso:sport,over:q=>headband(q,'#ff6b3d','#a82f4f')}),
 'nam-duong-pho':nam({coat:'#ffc247',shade:'#c4632f',light:'#fff08a',shirt:'#3f44a6',trim:'#3f44a6',torso:hoodie,over:cap}),
 'nam-bep':nam({coat:'#f4f1ff',shade:'#9087c4',light:white,shirt:'#ffd36a',trim:'#c9c4e4',short:1,torso:apron,ap:'#2f9e7f',ap2:'#1c6b62',ap3:'#ffd36a',over:bandana}),
 'nu-o-nha':nu({coat:'#ffe3ea',shade:'#b7689a',light:'#fff8f6',shirt:'#ff9ab4',trim:'#ffc3d0',torso:spaRobe,back:(q,p)=>bun(q,p,30,-338,86),front:swept,over:spaBand}),
 'nu-cong-so':nu({coat:'#7a5bd6',shade:'#3d2a86',light:'#b79bff',shirt:'#fff4ec',trim:'#ffd36a',torso:blazer,fold:'#2a1c6677',behind:(q,p,w)=>{mass(q,'M-238 -110C-300 20 -276 130 -258 196C-200 246 -120 236 -60 220H70C130 236 214 246 266 196C286 130 304 20 246 -110Z',p,-160,230)},
  front:(q,p,w)=>{for(const s of [-1,1])group(q,0,0,s,()=>{mass(q,'M196 -120C262 -50 268 90 250 184C234 226 180 224 170 188C190 100 196 10 176 -70Z',p,-160,220);curl(q,'M226 -20C240 60 236 120 224 184',s>0?'#ffb055':p.edge,12)},0,1);parted(q,p)},ear:1}),
 'nu-dao-pho':nu({coat:'#ff8f7a',shade:'#b04a72',light:'#ffc78a',shirt:'#fff4ec',trim:'#ffe3c2',torso:cardigan,behind:longBack,front:(q,p,w)=>{strand(q,p,-1,w);strand(q,p,1,w);parted(q,p)},over:beret,ear:1}),
 'nu-the-thao':nu({coat:'#19b8c4',shade:'#12607f',light:'#8df3e2',shirt:white,trim:'#ffe45c',side:'#174a72',short:1,torso:zipTop,back:tail,front:(q,p)=>{swept(q,p);group(q,104,-262,1,()=>oval(q,0,0,34,24,'#ffe45c','#a8702a',4,.5))}}),
 'nu-bep':nu({coat:'#fff0c9',shade:'#c98a5a',light:'#fffbe8',shirt:'#ff8a6a',trim:'#ffcf7a',short:1,torso:apron,ap:'#ef5a6a',ap2:'#b0365c',ap3:'#fff0c9',back:(q,p)=>bun(q,p,-128,-262,84),front:parted}),
 'nu-da-tiec':nu({coat:'#c22a63',shade:'#65175a',light:'#ff7a8a',shirt:'#ffd36a',trim:'#ffd36a',torso:dress,behind:longBack,front:(q,p,w)=>{strand(q,p,1,w);parted(q,p);group(q,-178,-70,1,()=>{for(const [x,y,r] of [[0,0,17],[26,-24,12],[-14,28,11]]){circle(q,x,y,r+3,'#a8702a');circle(q,x,y,r,'#ffe9b0');circle(q,x-r*.3,y-r*.3,r*.3,white)}})},pearl:1})
}
export const wrapTorso=(q,p,o)=>p.fem?narrow(q,()=>p.torso(q,p,o)):p.torso(q,p,o)
export {pearl}
// ---------- mắt, mày, môi của nhân vật nữ
export function lashes(q,s,h,shut){ // s = bên nào của mặt; mi cong ra phía ngoài
 group(q,0,0,s,()=>{q.lineCap='round';if(shut){curl(q,'M34 2L52 14','#271849',8);curl(q,'M22 9L34 24','#271849',7);return}
  path(q,`M-44 ${-h*.38}Q-6 ${-h*1.56} 40 ${-h*.62}L62 ${-h*.98}Q56 ${-h*.4} 46 ${-h*.18}Q14 ${-h*1.22} -44 ${-h*.38}Z`,'#271849');curl(q,`M27 ${-h*.86}L44 ${-h*.98-15}`,'#271849',7)},0,1)}
export function lips(q,joy,frown,startle){
 if(startle>.45)return oval(q,0,3,19+10*startle,16+23*startle,null,'#e2455f',7)
 if(joy>.54){path(q,'M-54 -8Q-18 -14 2 -5Q22 -16 56 -18Q38 47 0 42Q-40 41 -54 -8Z',null,'#e2455f',8);return}
 if(frown>.45){path(q,`M-30 6Q2 ${10-34*frown} 33 3`,null,'#e2455f',13);path(q,`M-30 7Q2 ${11-34*frown} 33 4`,null,'#8a1f45',4);return}
 const b=18-44*frown;path(q,`M-32 2Q-14 ${-11+b*.1} 0 ${-3+b*.1}Q14 ${-12+b*.1} 33 -1Q20 ${8+b*.9} 0 ${9+b*.9}Q-20 ${8+b*.9} -32 2Z`,'#e2455f');path(q,`M-32 2Q0 ${3+b*.55} 33 -1`,null,'#8a1f45',5);oval(q,6,6+b*.6,9,3.5,'#ffb0a8')
}
