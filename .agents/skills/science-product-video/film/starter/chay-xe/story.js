// <Tên hàng>, <số> giây: <bối cảnh thật>; <vật trên tay lúc mở đầu>; <việc xảy ra theo từng ý>. Bạn diễn: <ai>.
// Dòng trên hiện ra ở `film.py cast` để phim sau của cùng sản phẩm không lặp bối cảnh và bạn diễn. Viết lại nó trước tiên.
// Bố cục chay-xe: mở phim bằng cảnh lái xe trên phố, dừng lại, rồi vào cảnh bàn.
// Đây là khung chỉ chỗ, chưa phải phim. Vẽ lại bối cảnh, bạn diễn, đạo cụ, cận cảnh và thao tác theo đúng lời đọc rồi xoá dòng DRAFT.
export const DRAFT=true
import {ink,white,sin,cos,PI,tau,abs,sat,mix,step,pop,group,grad,path,box,oval,circle,stroke,txt} from './lab.js'
import {actor,transform} from './rig.js'
import {K,G,thump,look,project,drawn,exposer,into,scenes,wipe} from './motion.js'
import {titles,subs,gio,mau} from './style.js'   // kiểu chữ, phụ đề, mũi tên theo film.json kieu
import {OUT,bell,blink,photo,hits,stars,twinkle,heroBack,drop3} from './act.js'
import {E,bb,eyes,mouthy,chi,rays,vien} from './do.js'
import {ride,seat} from './ride.js'
import {world,front,wind,journey,matchFace} from './world.js'
import {D,CAP,WORDS,PAUSES,at} from './words.js'
// ---------- mốc: lấy từ lời bằng at('cụm từ'), đừng gõ số ước chừng. Mỗi ý một mốc, thường 12 đến 25 mốc một phim
const nghi=PAUSES.filter(([a,b])=>b-a>=.2&&a>D*.3&&a<D*.75).sort((x,y)=>y[1]-y[0]-x[1]+x[0])
export const HIT=nghi.length?nghi[0][0]+.06:D*.5     // cú nhấn lớn rơi vào khoảng nghỉ của giọng
const DEN=Math.min(4.6,HIT*.4),VO=HIT*.46,CAN=HIT*.58,Y2=HIT*.7,RA=HIT*.84,CTA=Math.max(HIT+1.5,D-3)
// ---------- toàn thân từ 0 tới DEN, sau đó máy tiến vào đúng khuôn mặt và gạt sang cảnh bàn
const T0=1120,T1=1330,TH=62,FL0=T1-8,HX=736          // mặt bàn cao: mép sau, mép trước, độ dày, chân sản phẩm, tâm sản phẩm
const n=(a,b,c,fn)=>Array.from({length:c},(_,i)=>[a+(b-a)*i/(c-1),fn(i)])   // các mốc cách đều, chỉ dùng tạm khi chưa có mốc lời
const GR=1340,KX=.6,KIND='scooter'                   // xe máy cỡ .6, xe đạp ('bike') cỡ .56
const W=[['pho',-9000]],DUNG=Math.max(DEN*.45,DEN-.75)      // giây xe dừng hẳn
const A=[[0,'ride',2400,2000],[DUNG*.6,'ride',0,0,DUNG*.4]],di=t=>journey(t,A,KX)   // [giây, 'ride', px mỗi giây, tốc độ lúc vào, số giây đổi tốc độ]
const mieng=t=>({joy:K(t,[0,.8],[DEN,.7]),close:blink(t,3.1,.7),wave:.05*sin(t*7)})
const xe=t=>{const j=di(t);return {kind:KIND,x:K(t,[0,500],[DUNG,540]),ground:GR,k:KX,S:j.S,v:j.v,look:film.look,nod:K(t,[0,0],[DUNG-.1,.1],[DUNG+.05,.5],[DUNG+.3,0]),chong:step(DUNG-.14,DUNG+.12,t),...mieng(t),
 cart:g=>{if(t<DUNG+.06)daocu(g,[0,-150,.05*sin(t*18),.8])}}}          // món đồ trong giỏ trước. Thêm người ngồi sau: sau:{look:'nu-dao-pho',joy:1}
const mat=t=>{const h=seat(t,xe(t)).head;return [h.x,h.y,KX]}
// Vật và tay của cảnh bàn, quy về khuôn mặt của cảnh toàn thân: hai cảnh cầm cùng một thứ ở cùng một chỗ nên nối liền được
const quy=(t,f,k)=>{const o=pose(t),l=limbs(t,o),c=vat(t),g=(x,y)=>[f[0]+(x-o.x)/o.k*k,f[1]+(y-o.y)/o.k*k],m=h=>{const [x,y]=g(h.x,h.y);return {...h,x,y}};return {vat:[...g(c[0],c[1]),c[2],c[3]*k/o.k],left:m(l.left),right:m(l.right)}}
// Trộn cả hướng khuỷu và góc cổ tay khi chuyển từ di chuyển sang thao tác.
const tron=(a,b,u)=>({...a,x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),
 pole:a.pole.map((v,i)=>mix(v,b.pole[i],u)),angle:mix(a.angle??0,b.angle??0,u),
 aim:a.angle==null?u:1,pose:[a.pose[0],b.pose[1],u],lock:0})
function duong(q,t){const o=xe(t),g=seat(t,o),b=quy(t,[g.head.x,g.head.y],KX),u=step(DUNG+.04,DEN-.08,t),gio=[g.X+KX*330,GR-KX*670]
 // chạy: hai tay giữ ghi-đông. Dừng hẳn: tay phải nhấc món đồ khỏi giỏ
 const lai=(dx,z)=>({x:g.bar[0]+dx*KX,y:g.bar[1]-10*KX,z,pose:['fist','fist',0],angle:.9,aim:1,lock:0,grip:0,pole:[-.7,.9,.1]})
 if(u>0){o.left=tron(lai(-8,40),b.left,u);o.right=tron(lai(22,0),b.right,u)}
 world(q,t,o.S,W);const r=ride(q,t,{...o,auto:0,farArm:0});if(t>=DUNG+.06){const c=b.vat;daocu(q,[mix(gio[0],c[0],u),mix(gio[1],c[1],u),c[2]*u,mix(.8*KX,c[3],u)])}
 r.A.R.fore();r.A.R.hand('all');r.near.fore();r.near.hand('all');wind(q,t,o.v);front(q,t,o.S,W)}
// ---------- diễn. P=[giây,[x,y,nghiêng,quay,gật,ngả,mắt x,mắt y]]: khoảng 0,3 giây một dáng, dáng sau ngược chiều dáng trước
const P=[...n(0,RA-.1,Math.max(4,Math.round(RA/.32)),i=>i%2?[344,734,-.05,.42,-.14,-.06,.9,-.3]:[362,752,.05,.4,.02,.06,.9,.1]),
 [HIT-.03,[326,740,-.06,.4,-.36,-.05,.9,-.9]],[HIT+.09,[296,712,-.12,.42,.18,-.13,.9,.6]],[HIT+.36,[318,756,.06,.42,.2,.08,.9,.5]],[HIT+.64,[304,740,-.03,.4,.02,-.05,.9,.2]],
 ...n(HIT+.95,CTA-.15,Math.max(2,Math.round((CTA-HIT-1.1)/.34)),i=>i%2?[304,738,-.03,.4,-.02,-.05,.9,.1]:[320,752,.05,.42,.06,.06,.9,.4]),
 [CTA+.12,[334,752,.03,-.3,.3,.06,-.7,.7]],[CTA+.5,[324,740,-.02,-.2,.2,-.04,-.6,.6]],[CTA+1,[336,752,.04,.4,-.04,.05,.9,-.4]],[CTA+1.5,[326,744,.01,-.34,.3,.02,-.8,.7]],[D+.1,[332,750,.02,-.3,.28,.03,-.8,.7]]]
export function pose(t){
 const [x,y,lean,turn,nod,tilt,dx,dy]=K(t,...P),b=sin(t*2.6),o={k:.92,look:film.look,x,y:y+5*b,lean,turn,nod,tilt:tilt+.012*b,dx,dy}
 o.joy=K(t,[0,.8],[VO,.7],[VO+.06,.05],[HIT,.3],[HIT+.4,1],[D,1])
 o.frown=bell(t,[VO+.2,.4,.6]);o.startle=bell(t,[VO+.03,1.1,.4],[HIT+.06,1.1,.45])
 o.close=blink(t,3.1,.7)
 o.wave=.05*sin(t*2)-.14*(t>HIT)*Math.exp(-Math.max(0,t-HIT)*5)*cos((t-HIT)*22)
 return o}
// ---------- đường đi của vật trên tay: [x,y,góc,cỡ]. Có mặt và đang chuyển động từ khung đầu tiên
const vat=t=>K(t,...n(0,VO-.06,Math.max(3,Math.round(VO/.28)),i=>i%2?[706,784,-.1,1.08]:[684,850,.08,.94]),[VO+.06,[724,862,.22,1]],[VO+.36,[690,824,-.04,1]],[HIT-.2,[704,820,.03,1.04]],[HIT+.02,[1500,300,2.4,.9]])
// ---------- tay: đích là lòng bàn tay. Mốc cuối của đoạn trước trùng mốc đầu đoạn sau, nếu lệch thì tay nhảy
export function limbs(t,o){
 let L,R,La=-.2,Ra=0,Rp=[.6,.55,-.25],lock=0
 const nL=Math.max(4,Math.round(HIT/.32)),tl=i=>[o.x-(i%2?232:206),i%2?870:980,190],TH0=HIT-.2   // TH0: tay buông vật
 if(t<TH0){const c=vat(t);R=[...transform(c[0],c[1],c[3],c[2],-150,60),205];Ra=-.3+c[2]*.5;Rp=[.85,.35,-.2];lock=1
  L=K(t,...n(0,TH0,nL,tl))}
 else if(t<CTA-.1){const c=vat(TH0),r0=[...transform(c[0],c[1],c[3],c[2],-150,60),205],vay=n(HIT+.95,CTA-.4,Math.max(2,Math.round((CTA-HIT-1.3)/.34)),i=>i)
  L=K(t,[TH0,tl(nL-1)],[HIT+.16,[84,950,120]],[HIT+.42,[112,1070,150]],...vay.map(([a,i])=>[a,[i%2?92:108,i%2?890:1000,185]]),[CTA-.1,[72,1296,190]])
  R=K(t,[TH0,r0],[HIT-.06,[r0[0]+90,r0[1]-90,195]],[HIT+.16,[424,1000,140]],[HIT+.42,[432,1090,170]],...vay.map(([a,i])=>[a,[i%2?442:430,i%2?990:1080,187]]),[CTA-.1,[430,1160,200]]);Ra=K(t,[TH0,-.3+c[2]*.5],[HIT+.16,.25],[CTA-.1,0])}
 else{const tp=9*Math.max(0,sin((t-CTA-.16)*7.4))*(t>CTA+.16);L=[72,1296,190];La=0   // chỉ và gõ nhịp về phía mũi tên giỏ hàng
  R=K(t,[CTA-.1,[430,1160,200]],[CTA+.1,[296,1166,250]]);R=[R[0]-tp*.6,R[1]+tp,R[2]];Ra=K(t,[CTA-.1,0],[CTA+.1,-2.1]);Rp=K(t,[CTA-.1,[.6,.55,-.25]],[CTA+.12,[.9,-.35,.1]])}
 return {left:{x:L[0],y:L[1],z:L[2],pose:G(t,[-1,'open'],[CTA-.2,'rest',.08]),angle:La,aim:1,lock:0,grip:0,pole:OUT(-1)},
  right:{x:R[0],y:R[1],z:R[2],pose:G(t,[-1,'grip'],[HIT-.22,'open',.08],[CTA-.02,'aim',.12]),angle:Ra,aim:1,lock,grip:0,pole:Rp}}}
// ---------- cận cảnh: [vào, ra, điểm mở ra, điểm thu về, hàm vẽ, màu viền]. Điểm mở ra là chính vật trên tay
const M=[[CAN,RA,t=>vat(t).slice(0,2),[540,1000],macro,'#fff06a']]
// ---------- máy: luôn trôi, tiến vào khi có gì để nhìn, rung khi có gì chạm
export function camera(t){
 const c=K(t,...n(0,RA,Math.max(4,Math.round(RA/.36)),i=>i%2?[74,-54,.2]:[60,-8,.1]),[HIT,[0,-20,0]],[HIT+.12,[50,40,.15]],[HIT+.4,[34,20,.05]],...n(HIT+.7,CTA-.1,Math.max(2,Math.round((CTA-HIT-.8)/.4)),i=>i%2?[84,36,.17]:[56,20,.08]),[CTA+.12,[16,10,.05]],[CTA+.7,[40,0,.12]],[CTA+1.3,[24,10,.07]],[D+.1,[30,4,.11]])
 return into({x:c[0]+7*sin(t*1.1),y:c[1]+6*sin(t*1.4)+thump(t,HIT,42)+thump(t,VO+.03,28)+thump(t,CTA,11),z:Math.exp(c[2]),r:.013*sin(t*1.2)},t,M)}
// ---------- bối cảnh: một nơi chốn thật, có lớp xa .4 và lớp người 1, thứ gì ở xa cũng cử động
const phong=mau().phong
function far(q,t){box(q,-900,-900,2900,3500,0,grad(q,0,-200,0,1200,...(phong?.nen||['#4a5ac8','#8a9af0','#ffe0c0'])));for(let i=0;i<7;i++)oval(q,((i*330+t*70)%2300)-500,300+(i*97)%300,130,46,'#ffffff55')
 for(let i=0;i<6;i++)box(q,-500+i*340,560+90*bb(i),250,900,20,(phong?.xa||['#5a68c8','#6a7ad8'])[i%2],E,12)}
function table(q){const [sau,truoc,vienBan,chanBan]=phong?.go||['#ffd8a0','#ffb870','#e8904a','#8a4a4a']
 box(q,-900,T0,2900,T1-T0,0,grad(q,0,T0,0,T1,sau,truoc),E,12);box(q,-900,T1,2900,TH,12,vienBan,E,14);box(q,-900,T1+TH,2900,900,0,chanBan)}
// bạn diễn: một con vật hay đồ vật của chính bối cảnh này, có mắt miệng, phản ứng theo từng việc nhân vật làm
function ban(q,x,y,k,t,{eye='joy',mouth=.7,m='joy',arm=0}={}){group(q,x,y-10*abs(sin(t*6)),k,()=>{for(const s of [-1,1])chi(q,s,80,-110,150,-110-80*arm,'#7ae0c8');path(q,'M-100 0Q-116 -190 0 -196Q116 -190 100 0Z','#5ac8b0',E,14);eyes(q,0,-118,36,22,eye,-1);mouthy(q,0,-70,24,m,mouth)},.05*sin(t*7))}
const daocu=(q,c)=>group(q,c[0],c[1],c[3],()=>{box(q,-150,-120,300,240,30,'#fffdf4',E,15);txt(q,'ĐẠO CỤ',0,0,60,E,260,'Display')},c[2])
// ---------- cận: hai ý trở lên thì gạt sang nhau bằng wipe()
function macro(q,t){const canh1=()=>{box(q,0,0,1080,1920,0,grad(q,0,0,0,1700,...(phong?.can||['#0a5ac8','#3ab4f0','#dcfaff'])));rays(q,t,540,900,'#ffffff1c','#ffffff0a');for(let i=0;i<14;i++)circle(q,540+360*sin(i*2.4+t*2),900+360*cos(i*1.7+t*2.3),40+20*bb(i),'#ffd86a',E,11)}
 const canh2=()=>{box(q,0,0,1080,1920,0,grad(q,0,0,0,1700,...(phong?.can2||['#ff8a2a','#ffc45a','#fff4d0'])));rays(q,-t,540,900,'#ffffff26','#ffffff0c');vien(q,540,900,1.6+.1*sin(t*9),'CƠ CHẾ',{size:90})}
 canh1();wipe(q,step(Y2-.1,Y2+.08,t),canh2)}
// ---------- sân khấu: lớp xa, thứ sau lưng, người, bàn, vật trên tay kẹp giữa cẳng tay và ngón, bạn diễn
export function hall(q,t){
 const cam=camera(t),o=pose(t),l=limbs(t,o)
 look(q,cam,.4,()=>far(q,t));look(q,cam,1,()=>heroBack(q,t,{HIT,X:HX,floor:T1,off:CTA-.2,...phong?.den}))
 look(q,cam,1,()=>{
  const A=actor(q,t,{...o,...l}),FL=()=>{A.L.fore();A.L.hand('all')},FR=()=>{A.R.fore();A.R.hand('all')}
  table(q)
  if(t<HIT-.12){FL();A.R.fore();daocu(q,vat(t));A.R.hand('all');ban(q,980,FL0,.95,t,{eye:t>VO&&t<VO+.6?'wide':'joy',arm:bell(t,[VO,1,.5]),mouth:1});hits(q,820,900,t-VO,140,'#fff06a',16,.3)}
  else if(t<CTA-.04){FL();FR();if(t<HIT+.04)daocu(q,vat(t));drop3(q,t,HIT,HX,FL0,()=>{q.rotate(.016*sin(t*2.6));photo(q,'product',0,-265,530)},200);if(t>HIT+.5)twinkle(q,HX,1040,270,330,t,9);ban(q,1000,FL0,.75,t,{eye:t<HIT+.5?'wide':'joy',arm:1,mouth:1})}
  else{FL();FR();photo(q,'product',700,FL0-235-12*abs(sin(t*7)),470,.02*sin(t*5));twinkle(q,700,1090,240,240,t,8);ban(q,1000,FL0,.7,t,{arm:.6+.4*sin(t*9),mouth:1})}
 })
}
// ---------- chữ: tối đa 5 từ, đổi theo từng ý. Cảnh cơ chế tự vẽ có nhãn "Minh họa"
function signs(q,t){titles(q,t,[['TIÊU ĐỀ Ý ĐẦU',222,112,white,-.2],['VIỆC XẢY RA',222,120,'#fff06a',VO],['CƠ CHẾ',222,120,white,CAN+.1],['TÊN HÀNG',222,120,white,RA],['CHỌN MUA Ở ĐÂY',222,112,white,CTA]]);drawn(q,t,CAN+.1,RA,'Minh họa',326);gio(q,t,CTA+.14)}
// Cảnh toàn thân nối cảnh bàn: 0,34 giây cuối khuôn mặt trùng khít hai bên, nét gạt đi qua nên không thấy nhảy hình
function mo(q,t){const u=step(DEN-.34,DEN,t),c=camera(t),o=pose(t);matchFace(q,u,mat(t),[...project(c,[o.x,o.y]),o.k*c.z],()=>duong(q,t))}
function san(q,t){if(t<DEN-.09)return mo(q,t);if(t<DEN+.09){mo(q,t);return wipe(q,step(DEN-.09,DEN+.09,t),()=>hall(q,t),'#fff06a')}hall(q,t)}
export const letters=(q,t)=>{signs(q,t);subs(q,t,CAP,WORDS)}
export function draw(q,t,clean=false){
 t=Math.max(0,Math.min(D-.001,t));q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round'
 scenes(q,t,M,san,camera);if(!clean)letters(q,t)}
export const COVER=HIT+.9
// nhoè: cả phim 4 mẫu, 12 mẫu ở những đoạn thật nhanh
export const expose=exposer(draw,letters,[[0,D]],[[DEN-.4,DEN+.15],[VO-.1,VO+.2],[CAN-.2,CAN+.3],[HIT-.3,HIT+.5]])
