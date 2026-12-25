// Xe máy, xe đạp nhìn ngang, vẽ tách lớp: phần sau chân, rồi chân gần, người, tay nắm ghi-đông. Đơn vị mặt, gốc ở mặt đất giữa hai bánh.
import {white,sin,cos,PI,tau,abs,sat,mix,group,grad,path,box,oval,circle,stroke,glow} from './lab.js'
import {person,stance} from './body.js'
const E='#5a0c34'
export const BIKE={
 scooter:{R:118,rear:-292,front:338,hipUp:548,hipX:-150,bar:[196,-668],k:.62},
 bike:{R:172,rear:-292,front:330,hipUp:640,hipX:-104,bar:[196,-742],crank:[-6,-176],cr:92,k:.58}
}
// đùi đĩa và bàn đạp quay theo bánh, bàn đạp luôn nằm ngang dưới đế giày
const dui=(q,B,A,xa)=>{const [x,y]=B.crank,X=x+B.cr*cos(A),Y=y+B.cr*sin(A);stroke(q,[[x,y],[X,Y]],E,30);stroke(q,[[x,y],[X,Y]],xa?'#8f86a8':'#e8e2f4',15);box(q,X-62,Y-4,124,28,9,xa?'#c98a3a':'#ffb03a',E,8);circle(q,X,Y+9,8,E)}
// góc bánh xe từ quãng đường px: lăn không trượt
export const spin=(kind,S,k=BIKE[kind].k)=>S/(BIKE[kind].R*k)
const wheel=(q,x,R,a,kind)=>group(q,x,-R,1,()=>{circle(q,0,0,R,'#1f1636');circle(q,0,0,R*(kind==='bike'?.87:.66),kind==='bike'?'#ffffff00':'#efeaf8',kind==='bike'?'#d8d0ea':'#8f86a8',6);q.rotate(a);const n=kind==='bike'?10:5;for(let i=0;i<n;i++)stroke(q,[[0,0],[R*(kind==='bike'?.86:.6)*cos(i*tau/n),R*(kind==='bike'?.86:.6)*sin(i*tau/n)]],kind==='bike'?'#e8e2f4':'#8f86a8',kind==='bike'?4:13);circle(q,0,0,R*(kind==='bike'?.11:.2),'#ffd36a','#1f1636',6);circle(q,R*.42,0,kind==='bike'?9:0,'#ffd36a')})
// nhún: gờ đường mỗi `gap` px, tắt dần như lò xo
export const bump=(S,gap=1150)=>{const u=((S%gap)+gap)%gap/gap;return S<=0?0:14*Math.exp(-u*9)*sin(u*46)}
function scooter(q,a,c=['#ff9ab4','#f0507f','#a8245c'],t=0,v=0){
 wheel(q,-292,118,a,'scooter');wheel(q,338,118,a,'scooter')
 path(q,'M336 -118L262 -470',null,E,42);path(q,'M336 -118L262 -470',null,'#d8d0ea',24);path(q,'M212 -168C228 -300 440 -300 462 -150Q400 -214 336 -214Q268 -214 212 -168Z',c[1],E,10)
 // sàn để chân, thân sau, yên
 path(q,'M-110 -212C-60 -150 60 -148 196 -160L214 -108C120 -92 -60 -92 -150 -108Z','#4a3a6a',E,10)
 path(q,'M-452 -330C-420 -430 -210 -440 -70 -430C-28 -380 -40 -260 -84 -150H-190C-200 -240 -384 -250 -404 -170C-470 -190 -480 -260 -452 -330Z',grad(q,-300,-430,-220,-130,...c),E,10);path(q,'M-420 -340C-360 -392 -240 -394 -130 -388',null,'#ffffff99',14)
 path(q,'M-436 -410C-380 -470 -300 -452 -220 -462C-140 -474 -70 -470 -42 -440L-60 -402C-200 -388 -330 -388 -430 -386Z','#3a2140',E,9);path(q,'M-380 -434C-300 -444 -200 -446 -110 -452',null,'#8a6a9a',9);circle(q,-466,-300,24,'#ffd36a',E,7)
 if(v>0)for(let i=0;i<3;i++){const u=(t*3+i/3)%1;q.globalAlpha=.55*(1-u);circle(q,-500-150*u,-130-30*u,14+30*u,'#ffffff');q.globalAlpha=1}
 // yếm trước, đèn, ghi-đông
 path(q,'M176 -150C206 -300 196 -420 214 -548C236 -600 300 -596 306 -540C318 -420 300 -280 250 -150Z',grad(q,190,-560,310,-200,...c),E,10);path(q,'M272 -540C282 -420 268 -300 240 -200',null,'#ffffff88',12)
 path(q,'M250 -560L214 -664',null,E,34);path(q,'M250 -560L214 -664',null,'#d8d0ea',16);circle(q,304,-610,48,'#fff8d8',E,10);if(v>0)glow(q,320,-610,170,'#fff0a066');path(q,'M262 -690L300 -770',null,E,10);oval(q,306,-792,38,28,'#d8f4ff',E,8,.3)
}
function bike(q,a,c=['#7af0dc','#2fb8a8','#167a78'],crank){
 wheel(q,-292,172,a,'bike');wheel(q,330,172,a,'bike');const F=[[-292,-172],[-6,-176],[210,-560],[-86,-520]],line=(p,w,k)=>stroke(q,p,k,w)
 for(const [w,k] of [[34,E],[18,c[1]]]){line([F[0],F[1],F[2],F[3],F[0]],w,k);line([F[1],[-112,-600]],w,k);line([[330,-172],[196,-660]],w,k)}
 path(q,'M-196 -636C-150 -662 -70 -650 -30 -624C-60 -596 -130 -596 -186 -604Z','#3a2140',E,8);path(q,'M196 -660C190 -730 214 -748 150 -748',null,E,26);path(q,'M196 -660C190 -730 214 -748 150 -748',null,'#d8d0ea',11)
 // xích, đùi đĩa có răng
 stroke(q,[[-292,-200],[-6,-250]],E,13);stroke(q,[[-292,-144],[-6,-102]],E,13);stroke(q,[[-292,-200],[-6,-250]],'#d8d0ea',5);stroke(q,[[-292,-144],[-6,-102]],'#d8d0ea',5);circle(q,-292,-172,30,'#d8d0ea',E,7)
 group(q,-6,-176,1,()=>{for(let i=0;i<16;i++)circle(q,76*cos(i*tau/16),76*sin(i*tau/16),9,E);circle(q,0,0,74,'#ffd36a',E,8);for(let i=0;i<5;i++)circle(q,42*cos(i*tau/5),42*sin(i*tau/5),13,'#a8503a',E,5);circle(q,0,0,17,E)},crank||0)
}
// Mũ bảo hiểm mặc định, gốc trùng tâm mặt: phim chưa tự vẽ mũ thì người ngồi trên xe luôn được đội mũ này
export const mu=(q,c=['#ffd98a','#ff9a3d','#c2542a'])=>{for(const [w,k] of [[16,E],[8,'#fff4ec']])for(const s of [-1,1])path(q,`M${s*222} -80Q${s*226} 110 ${s*30} 214`,null,k,w);box(q,-32,198,64,32,10,'#ffd36a',E,6);path(q,'M-252 -72C-272 -300 -120 -376 6 -376C150 -376 282 -300 262 -68Q120 -122 6 -120Q-120 -122 -252 -72Z',grad(q,-200,-320,230,-80,...c),E,9);path(q,'M-60 -372Q0 -382 66 -370L78 -126Q0 -124 -66 -126Z','#fff4ec');path(q,'M-160 -306Q-96 -352 -76 -352Q-140 -296 -172 -200Z','#ffffff99');path(q,'M-258 -84Q0 -150 266 -80L276 -44Q0 -112 -266 -48Z','#fff4ec',E,8);for(const s of [-1,1])circle(q,s*218,-96,15,'#ffd36a',E,5)}
// giỏ trước xe đạp hoặc móc trước xe máy: fn(q) vẽ bạn diễn, gốc ở đáy giỏ
const basket=(q,fn)=>group(q,330,-520,1,()=>{fn?.(q);path(q,'M-112 -130H112L86 0H-86Z','#e8a870',E,9);for(let i=-3;i<4;i++)stroke(q,[[i*32,-124],[i*25,-6]],'#a8603f',7);for(const y of [-92,-50])stroke(q,[[-102,y],[102,y]],'#a8603f',7);box(q,-122,-142,244,24,12,'#ffd0a0',E,7)})
// Người ngồi sau: đủ chân tay, ôm eo người lái, tự đội mũ. sau={look,...biểu cảm}
function sau(q,t,kind,o){const B=BIKE[kind],hx=B.hipX-(kind==='bike'?210:240),tay=dx=>({x:B.hipX+dx,y:-B.hipUp-200,z:120,pose:['relax','relax',0],angle:.2,aim:1,lock:0,grip:0,pole:[-.5,.8,.1]})
 const L=globalThis.__leg,n=L?.length;person(q,t,{mode:'ride',x:hx,k:.96,ground:0,dir:1,hipUp:B.hipUp+14,lean:.03,feet:{near:[170,1339-215,.1],far:[200,1339-222,.1]},left:tay(-20),right:tay(20),hat:g=>mu(g,o.cMu||['#a8f0e4','#2fb8a8','#167a78']),...o});if(L)L.length=n}
/* Người lái. o: mọi thứ của person() cộng {kind, S (px đã đi), v (px mỗi giây), c: 3 màu xe, cart(q): bạn trong giỏ, sau:{look}: người ngồi sau ôm eo, rider(q): con vật hay món đồ ngồi sau, gốc ở mặt đất giữa hai bánh}
   Trả về {S,A,head}: head = chỗ đặt mũ bảo hiểm {x,y,k,a} trên sân khấu. Ngồi trên xe là tự đội mũ, trừ khi ghi dungXe:true. Phim tự vẽ mũ (vd. đang đội dở) thì ghi hatOn:1. Xe dừng thì cho chong đi từ 0 tới 1 (step) để hai chân đặt xuống đất. Xe đỗ để quay cảnh nói chuyện, đầu trần: dungXe:true và chong:1. */
// Tính trước tư thế ngồi: chỗ tay lái `bar`, chỗ mặt `head`, để đặt mũ và tay trước khi vẽ
export function seat(t,o){
 const B=BIKE[o.kind||'scooter'],kind=o.kind||'scooter',k=o.k||B.k,ground=o.ground,dir=o.dir||1,S=o.S||0,v=o.v||0,a=spin(kind,S,k),nh=-Math.max(-6,bump(S))*sat(v/300)+(v>0?2.4*sin(t*46):0),X=o.x,ph=S/(k*760)*tau
 const w=(x,y)=>[X+dir*k*x,ground+k*y],feet={}
 if(kind==='bike'){for(const [n,g] of [['near',0],['far',PI]]){const A=ph+g,py=B.crank[1]+B.cr*sin(A),px=B.crank[0]+B.cr*cos(A);feet[n]=[dir*(px-16-B.hipX),1339+py-59,dir*.16*cos(A)]}}
 else{feet.near=[dir*(66-B.hipX-14),1339-212,0];feet.far=[dir*(112-B.hipX-14),1339-216,0]}
 // chong 0 tới 1: hai bàn chân nhấc khỏi xe rồi đặt xuống đất hai bên, gối hơi chùng. Xe đứng yên một chỗ, chỉ chân động
 const g=sat(+o.chong||0),ha=(p,x,y,u)=>[mix(p[0],x,u),mix(p[1],y,u)-46*sin(PI*u),mix(p[2]||0,0,u)]
 if(g>0){feet.near=ha(feet.near,dir*46,1339-59,sat(g/.8));feet.far=ha(feet.far,dir*104,1339-59-18,sat((g-.2)/.8))}
 const po={mode:'ride',...o,x:X+dir*k*B.hipX,k,dir,hipUp:mix(B.hipUp,Math.min(B.hipUp,548),g),feet,ground:ground+nh*k,lean:o.lean??dir*(.12+.02*sat(v/1800))}
 const T=w(...B.bar)
 if(!o.hatOn&&!o.dungXe&&!o.hat)po.hat=g=>mu(g,o.cMu)
 const bar=[T[0],T[1]+nh*k],so=stance({...po,t}).o;
 return {B,kind,k,ground,dir,S,v,a,nh,X,ph,w,po,bar,head:{x:so.x+(po.turn??dir*.75)*15*k,y:so.y+(o.nod||0)*21*k,k,a:o.tilt||0}}
}
export function ride(q,t,o){
 const {B,kind,k,ground,dir,S,v,a,nh,X,ph,w,po,bar,head}=seat(t,o),T=bar,hand=(dx,z)=>({x:T[0]+dir*dx*k,y:T[1]-10*k,z,pose:['fist','fist',0],angle:dir*.9,aim:1,lock:0,grip:0,pole:[-dir*.7,.9,.1]})
 const far=dir>0?'right':'left',near=dir>0?'left':'right';if(!o[far])po[far]=hand(22,0);if(!o[near])po[near]=hand(-8,40)
 const frame=(dx,dy)=>group(q,X,ground+dy*k,k,()=>{q.scale(dir,1);(kind==='bike'?bike:scooter)(q,a,o.c,kind==='bike'?ph:t,v)
  if(kind==='bike'){const A=ph+PI;dui(q,B,A,1)}
  if(o.cart)basket(q,o.cart)
  o.rider?.(q);if(o.sau){const A=globalThis.__arm,n=A?.length;sau(q,t,kind,o.sau);if(A)A.length=n}})
 oval(q,X,ground+4,430*k,20*k,'#1a0a2a55')
 const xa=s=>Math.hypot(po[s].x-bar[0],po[s].y-bar[1])/k
 globalThis.__ride?.push({kind,v,S,x:X,ground,k,mu:!!(o.hatOn||po.hat),dung:!!o.dungXe,tu:!!o.hatOn,tay:[xa('left'),xa('right')]})
 const r=person(q,t,{...po,auto:0,between:()=>{frame(0,nh)}})
 if(kind==='bike')group(q,X,ground+nh*k,k,()=>{q.scale(dir,1);dui(q,B,ph)})
 const n=dir>0?r.A.L:r.A.R;if(o.auto!==0){n.fore();n.hand('all')}
 return {...r,near:n,head,bar}
}
