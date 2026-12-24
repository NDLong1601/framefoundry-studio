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
// ---------- tóc nam: mỗi phong cách một dáng tóc, nhìn bóng đen cũng phân biệt được
const shade=(q,d)=>path(q,d,'#bd364648')
// vuốt ngược, phồng phía trước, trán lộ hẳn
function slick(q,p){
 shade(q,'M-196 -30C-190 -100 -150 -130 -70 -136C30 -150 130 -130 190 -80L196 -120L160 -190H-170Z')
 mass(q,'M-212 36C-236 -20 -244 -110 -224 -176C-236 -250 -176 -296 -112 -300C-84 -352 -6 -376 60 -360C116 -378 206 -350 222 -288C262 -250 264 -160 244 -90C242 -40 232 0 222 36C214 -10 210 -50 192 -90C170 -124 130 -140 84 -146C20 -156 -60 -150 -112 -134C-160 -118 -186 -90 -196 -56C-204 -26 -206 6 -212 36Z',p,-340,20)
 path(q,'M-196 -56C-186 -90 -160 -118 -112 -134C-60 -150 20 -156 84 -146C130 -140 170 -124 192 -90C196 -150 176 -196 150 -222C120 -190 60 -186 0 -196C-70 -200 -150 -180 -196 -56Z',p.glint)
 for(const d of ['M-150 -112C-176 -190 -130 -262 -52 -290','M-92 -138C-122 -212 -64 -290 26 -322','M-24 -150C-52 -222 10 -296 104 -326','M48 -150C28 -218 82 -278 168 -300','M118 -138C110 -190 146 -232 206 -240'])path(q,d,null,deep,9)
 for(const d of ['M-122 -128C-150 -204 -94 -276 -12 -308','M8 -154C-16 -222 44 -290 134 -314'])path(q,d,null,'#de7597',8)
 path(q,'M-224 -176C-236 -250 -176 -296 -112 -300C-84 -352 -6 -376 60 -360C-20 -346 -70 -314 -92 -272C-150 -262 -190 -210 -196 -150C-206 -130 -212 -100 -218 -70C-228 -110 -230 -146 -224 -176Z','#af537d')
 path(q,'M60 -360C116 -378 206 -350 222 -288C262 -250 264 -160 244 -90C240 -50 234 -20 226 10C234 -90 232 -180 190 -244C176 -300 120 -340 60 -360Z','#ffb055');path(q,'M150 -350C196 -340 218 -314 222 -288C256 -254 262 -190 252 -130C246 -196 228 -240 204 -262C200 -300 180 -330 150 -350Z','#fff693')
}
// xoăn bồng
function curls(q,p){
 shade(q,'M-204 -30C-190 -96 -110 -98 -60 -78C0 -56 90 -66 140 -92C180 -100 200 -60 206 -40L214 -190H-214Z')
 mass(q,'M-222 20C-290 -60 -286 -220 -176 -286C-90 -346 100 -350 186 -288C288 -220 290 -60 230 20C214 -40 190 -96 150 -120C60 -96 -70 -96 -150 -122C-196 -90 -210 -40 -222 20Z',p,-330,20)
 const C=[[-236,-16,40],[-262,-86,46],[-262,-164,50],[-214,-232,56],[-142,-288,58],[-52,-316,60],[44,-320,60],[136,-292,58],[210,-236,56],[262,-166,50],[266,-88,46],[242,-16,40],[-150,-200,56],[-60,-236,60],[40,-240,60],[136,-204,56],[-196,-112,46],[-112,-122,48],[-24,-140,54],[66,-134,50],[148,-114,46],[206,-120,44]]
 C.forEach(([x,y,r],i)=>{const lit=x>120&&y<-60,m=i%2?-1:1;circle(q,x,y,r,grad(q,x-r,y-r,x+r*.7,y+r,p.glint,p.hair,deep));group(q,x,y,r/50,()=>{curl(q,'M-34 12C-40 -26 2 -44 28 -22',lit?'#ffb055':i%3?'#93517f':'#de7597',lit?11:8);curl(q,'M-14 14C-14 -8 10 -12 18 4',lit?'#ffb05590':'#93517f',7)},m*.25+i%3*.3,r/50)})
 path(q,'M170 -330C240 -300 292 -240 308 -160C280 -220 236 -276 170 -330Z','#fff693')
}
// đầu đinh, hai bên cạo sát
function crew(q,p){
 path(q,'M-212 24C-230 -90 -200 -214 -120 -232H130C206 -214 236 -90 222 24C212 -20 206 -60 190 -96C120 -140 -110 -140 -178 -96C-198 -60 -204 -20 -212 24Z',grad(q,-220,0,230,0,'#7a3a5c','#93506a','#c9825f'))
 mass(q,'M-206 -140C-226 -190 -220 -240 -192 -272L-176 -262L-152 -312L-124 -290L-92 -344L-62 -312L-22 -362L10 -322L56 -364L82 -318L126 -346L144 -298L186 -308L190 -266C226 -236 232 -190 212 -140C120 -176 -110 -176 -206 -140Z',p,-350,-120)
 path(q,'M-150 -190L-112 -286L-78 -210L-26 -308L6 -214L62 -310L84 -210L124 -286L146 -190Z',p.glint)
 path(q,'M-206 -140C-226 -190 -220 -240 -192 -272L-176 -262L-152 -312L-124 -290L-92 -344L-84 -322L-128 -246L-154 -266L-176 -200Z','#af537d')
 path(q,'M56 -364L82 -318L126 -346L144 -298L186 -308L190 -266C226 -236 232 -190 212 -140L190 -148C200 -190 190 -226 166 -246L160 -272L132 -262L116 -306L78 -286L48 -350Z','#ffb055');path(q,'M126 -346L144 -298L186 -308L190 -266C216 -244 228 -210 222 -172C212 -212 196 -232 174 -248L166 -280L136 -274L122 -330Z','#fff693')
}
// rẽ giữa, mái dài chấm gò má, gáy ngắn
function curtain(q,p){
 shade(q,'M12 -240C-20 -160 -90 -100 -170 -50L-196 20L-210 -160L0 -230L214 -160L204 20L180 -46C110 -94 46 -156 12 -240Z')
 for(const s of [-1,1])group(q,6,0,s,()=>{
  mass(q,'M-6 -296C40 -350 170 -344 226 -262C280 -184 274 -90 236 -14C234 6 226 22 210 36C210 18 206 6 198 -6C190 10 176 22 156 28C170 -4 166 -30 148 -52C104 -92 30 -140 -6 -250Z',p,-330,40)
  path(q,'M-2 -252C40 -150 130 -110 164 -56C182 -28 178 4 168 20C200 -10 206 -60 176 -104C140 -160 52 -186 -2 -252Z',s>0?'#93517f':p.glint)
  curl(q,'M40 -296C120 -300 188 -246 214 -160',s>0?'#ffb055':'#de7597',s>0?15:9);curl(q,'M60 -240C120 -224 170 -180 194 -124',deep,8)
  path(q,'M226 -262C280 -184 274 -90 236 -14C238 -90 240 -180 200 -256Z',s>0?'#ffb055':'#af537d')
 },0,1)
}
// mái ngang dày dưới mũ
function fringe(q,p){
 shade(q,'M-206 -70L-190 -92L206 -88L214 -150H-214Z')
 mass(q,'M-214 40C-246 -40 -248 -160 -200 -220H206C258 -160 254 -40 224 40C220 10 214 -20 204 -44L186 -104L158 -86L128 -108L92 -84L58 -108L18 -86L-20 -108L-58 -84L-96 -108L-130 -86L-164 -104L-190 -72C-204 -30 -210 10 -214 40Z',p,-230,40)
 for(let i=0;i<7;i++)curl(q,`M${-150+i*50} -150L${-146+i*48} -118`,i===5?'#ffb055':i%2?p.glint:'#de7597',9)
 path(q,'M214 -190C254 -130 250 -40 226 30C226 -40 230 -120 206 -170Z','#ffb055')
}
const pearl=(q,s)=>{const x=s*203;circle(q,x,96,15,'#b98a9c');circle(q,x-1,94,13,'#fff4ec');circle(q,x-5,89,4,white)}
// ---------- đồ đội
function headband(q,c,c2){ // ôm sát chân tóc, mái vẫn xoã xuống dưới băng
 path(q,'M-224 -76C-196 -158 -100 -176 4 -176C110 -176 204 -160 232 -80L236 -130C206 -212 112 -230 4 -230C-104 -230 -204 -208 -228 -126Z',grad(q,-240,0,240,0,c2,c,c));path(q,'M-226 -102C-200 -184 -102 -204 4 -204C110 -204 206 -188 234 -106',null,white,10);path(q,'M-224 -76C-196 -158 -100 -176 4 -176C110 -176 204 -160 232 -80',null,'#27184966',5)
}
function spaBand(q){ // băng đô bông có nơ
 path(q,'M-240 -40C-222 -140 -118 -182 4 -182C126 -182 224 -140 242 -38L254 -104C236 -204 128 -250 4 -250C-122 -250 -232 -204 -252 -104Z',grad(q,-240,0,240,0,'#e8789c','#ffa9bf','#ffd3dc'));for(let i=0;i<13;i++){const a=PI*(1.1+.8*i/12);circle(q,4+238*cos(a),-8+208*sin(a),5,'#ffffff90')}
 for(const s of [-1,1])group(q,4,-236,s,()=>{path(q,'M0 4C30 -66 96 -92 122 -58C140 -22 92 24 0 14Z',grad(q,0,-60,120,10,'#ff9ab4','#ffd3dc'),'#d9628a',5);path(q,'M22 -8Q58 -40 88 -44',null,'#d9628a',5)},0,1);oval(q,4,-228,24,22,'#ff9ab4','#d9628a',5)
}
function toque(q){ // mũ đầu bếp
 for(const [x,y,r] of [[-150,-330,86],[156,-332,86],[-60,-388,96],[70,-392,96],[4,-340,120]])circle(q,x,y,r+4,'#9087c4')
 for(const [x,y,r,c] of [[-150,-330,86,'#d9d4f2'],[156,-332,86,'#fff3cf'],[-60,-388,96,'#efeafd'],[70,-392,96,'#fffdf4'],[4,-340,120,'#fbf8ff']])circle(q,x,y,r,c)
 for(const x of [-110,-40,34,108])curl(q,`M${x} -270Q${x*1.15} -320 ${x*1.3} -356`,'#b9b0dc',7)
 path(q,'M-232 -128C-150 -172 156 -172 240 -128L228 -262C150 -296 -140 -296 -222 -262Z',grad(q,-230,0,236,0,'#b9b0dc','#f6f3ff','#fffdf4'),'#9087c4',4);path(q,'M-230 -148C-150 -190 156 -190 238 -148L236 -174C156 -214 -148 -214 -228 -174Z','#ff6b3d')
}
function headphones(q){
 path(q,'M-262 6C-292 -232 -150 -352 4 -352C160 -352 300 -232 270 6L238 6C256 -190 140 -308 4 -308C-130 -308 -246 -190 -230 6Z',grad(q,-260,0,260,0,'#24215c','#4a50c4','#8f9bff'),deep,5);path(q,'M-120 -316C-40 -346 60 -344 130 -314',null,'#c9d0ff',9)
 for(const s of [-1,1])group(q,s*240+4,40,1,()=>{box(q,-40,-78,80,156,38,s<0?'#24215c':'#4a50c4',deep,5);box(q,(s<0?-34:-14),-60,48,120,24,s<0?'#d9542f':'#ff8b3d');circle(q,s<0?-10:10,0,13,'#ffe45c')})
}
const glasses=q=>{for(const s of [-1,1]){path(q,`M${s*146} -4L${s*204} -14`,null,'#3a2148',11);group(q,s*85,13,1,()=>{box(q,-67,-60,134,120,44,'#ffffff1c','#3a2148',11);path(q,'M-40 -30L-14 -46M-46 0L4 -44',null,'#ffffff8c',7)})}path(q,'M-20 4Q0 -12 20 4',null,'#3a2148',11)}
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
function chef(q,p){body(q,p);neck(q);path(q,'M-40 214C30 236 60 214 84 196Q232 226 226 345L252 800H30C40 600 20 400 -40 214Z',p.light);path(q,'M-40 214C20 400 40 600 30 800',null,p.trim,6)
 for(let i=0;i<4;i++)for(const x of [-34+i*12,118+i*6])circle(q,x,372+i*74,13,'#ff6b3d','#a82f4f',4)
 path(q,'M-100 186C-60 262 50 268 92 184L100 218C60 300 -60 298 -108 218Z','#ff6b3d','#a82f4f',4);for(const [a,x] of [[.35,-26],[-.25,14]])group(q,x,276,1,()=>path(q,'M-20 0H20L30 84L0 70L-28 86Z','#e8542f','#a82f4f',4),a);circle(q,-4,272,24,'#ff8b5a','#a82f4f',4)}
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
 'nam-cong-so':nam({coat:'#f3f1fb',shade:'#8d86bd',light:'#ffffff',shirt:'#ffffff',trim:'#c9c4e4',fold:'#a9a3d077',torso:'shirt',front:slick,specs:glasses}),
 'nam-polo':nam({coat:'#1fa58f',shade:'#0d5560',light:'#7af0cf',shirt:'#fff2d4',trim:'#ffb03d',short:1,torso:'polo',front:curls}),
 'nam-the-thao':nam({coat:'#ff6b3d',shade:'#a82f4f',light:'#ffb14a',shirt:white,trim:'#fff2d4',side:'#3a1f5c',side2:'#5a3390',short:1,torso:sport,front:crew,over:q=>headband(q,'#ff6b3d','#a82f4f')}),
 'nam-duong-pho':nam({coat:'#ffc247',shade:'#c4632f',light:'#fff08a',shirt:'#3f44a6',trim:'#3f44a6',torso:hoodie,front:curtain,over:headphones}),
 'nam-bep':nam({coat:'#f4f1ff',shade:'#9087c4',light:white,shirt:'#ff8b5a',trim:'#b9b0dc',torso:chef,front:fringe,over:toque}),
 'nu-o-nha':nu({coat:'#ffe3ea',shade:'#b7689a',light:'#fff8f6',shirt:'#ff9ab4',trim:'#ffc3d0',torso:spaRobe,back:(q,p)=>bun(q,p,30,-338,86),front:swept,over:spaBand,hatHair:{behind:longBack,front:(q,p,w)=>{strand(q,p,-1,w);strand(q,p,1,w);parted(q,p)}}}),
 'nu-cong-so':nu({coat:'#7a5bd6',shade:'#3d2a86',light:'#b79bff',shirt:'#fff4ec',trim:'#ffd36a',torso:blazer,fold:'#2a1c6677',behind:(q,p,w)=>{mass(q,'M-238 -110C-300 20 -276 130 -258 196C-200 246 -120 236 -60 220H70C130 236 214 246 266 196C286 130 304 20 246 -110Z',p,-160,230)},
  front:(q,p,w)=>{for(const s of [-1,1])group(q,0,0,s,()=>{mass(q,'M196 -120C262 -50 268 90 250 184C234 226 180 224 170 188C190 100 196 10 176 -70Z',p,-160,220);curl(q,'M226 -20C240 60 236 120 224 184',s>0?'#ffb055':p.edge,12)},0,1);parted(q,p)},ear:1}),
 'nu-dao-pho':nu({coat:'#ff8f7a',shade:'#b04a72',light:'#ffc78a',shirt:'#fff4ec',trim:'#ffe3c2',torso:cardigan,behind:longBack,front:(q,p,w)=>{strand(q,p,-1,w);strand(q,p,1,w);parted(q,p)},over:beret,ear:1}),
 'nu-the-thao':nu({coat:'#19b8c4',shade:'#12607f',light:'#8df3e2',shirt:white,trim:'#ffe45c',side:'#174a72',short:1,torso:zipTop,back:tail,hatBack:1,hatHair:{front:(q,p,w)=>{strand(q,p,-1,w);parted(q,p)}},front:(q,p)=>{swept(q,p);group(q,104,-262,1,()=>oval(q,0,0,34,24,'#ffe45c','#a8702a',4,.5))}}),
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
