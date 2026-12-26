// <Tên hàng>, <số> giây: <bối cảnh thật>; <vật trên tay lúc mở đầu>; <việc xảy ra theo từng ý>. Bạn diễn: <ai>.
// Khung chuỗi cảnh quay: mỗi ý của lời đọc một góc máy khác hẳn (từ trên xuống, chính diện sát mặt, ngang mặt đất, từ trong ra, cận chi tiết). Không có sân khấu chính, không quay lại cảnh cũ.
// Đây là khung chỉ chỗ, chưa phải phim. Vẽ lại từng cảnh theo đúng lời đọc rồi xoá dòng DRAFT.
export const DRAFT=true
import {white,sin,cos,PI,tau,abs,sat,mix,step,pop,group,grad,path,box,oval,circle,stroke,txt} from './lab.js'
import {actor} from './rig.js'
import {K,G,thump,drawn,exposer} from './motion.js'
import {OUT,bell,blink,photo,hits,stars,puff} from './act.js'
import {bb} from './do.js'
import {titles,subs,shots,gio,gioBut,tung,quet,mau} from './style.js'
import {N,tren,mat,vietDong,tayViet,tayVoi} from './tren.js'
import {D,CAP,WORDS,PAUSES,at} from './words.js'
// ---------- mốc: lấy từ lời bằng at('cụm từ'). Một cảnh dài 0,6 đến 2 giây, thường 10 đến 16 cảnh một phim
const nghi=PAUSES.filter(([a,b])=>b-a>=.2&&a>D*.3&&a<D*.75).sort((x,y)=>y[1]-y[0]-x[1]+x[0])
export const HIT=nghi.length?nghi[0][0]+.06:D*.5
const VO=HIT*.3,MAT=HIT*.5,TRONG=HIT*.72,CAN=mix(HIT,D-3,.5),CTA=Math.max(HIT+1.5,D-3),M=mau()
// ---------- 1. từ trên xuống: tay người xem đang làm dở thì hỏng việc. Máy trôi theo tay
function mo(q,t){const x=-200+260*sat(t/VO)+40*sin(t*7),y=120+30*sin(t*9);tren(q,{x:x+150,y:y-20,z:K(t,[0,1.5],[VO,1.3]),r:.05*sin(t*2),cy:900},()=>{mat(q,'go');for(let i=0;i<9;i++)vietDong(q,-440,-700+i*96,1000,1,{seed:i});tayViet(q,x,y,1,g=>box(g,-22,-760,44,740,16,'#ff9a3c',N,9),{ao:M.chinh,net:M.net})})}
// ---------- 2. chính diện sát mặt: phản ứng. Người ở giữa khung, cỡ lớn
function mat1(q,t){const b=bell(t,[VO+.1,1,.5]);box(q,0,0,1080,1920,0,grad(q,0,0,0,1900,...M.nen));for(let i=0;i<16;i++)path(q,`M540 820L${540+1900*cos(i*tau/16+t*.4)} ${820+1900*sin(i*tau/16+t*.4)}l150 150Z`,'#ffffff22')
 const A=actor(q,t,{look:film.look,x:540+14*sin(t*60)*b,y:830,k:1.45,frown:1,startle:.3,dy:.5,tilt:.04*sin(t*5),left:{x:170,y:1290+16*sin(t*30),z:250,pose:['fist','fist',0],pole:OUT(-1)},right:{x:910,y:1290-16*sin(t*30),z:250,pose:['fist','fist',0],pole:OUT(1)}});for(const h of [A.L,A.R]){h.fore();h.hand('all')}}
// ---------- 3. ngang mặt đất: đồ vật là nhân vật chính, người không có mặt
function ngang(q,t){box(q,0,0,1080,1920,0,grad(q,0,0,0,1400,...M.nen));box(q,-20,1290,1120,900,0,M.giay,N,14);for(let i=0;i<3;i++){const h=40*abs(sin(t*8+i));group(q,210+i*330,1290-h,1,()=>box(q,-90,-260-60*(i%2),180,260+60*(i%2),30,['#ff9a3c','#5ac8b0','#ff7a9a'][i],N,11),.06*sin(t*6+i))}}
// ---------- 4. từ trong ra: miệng hộp, túi, tủ mở, mặt ghé vào
function trong(q,t){const u=step(TRONG-.1,TRONG+.3,t);box(q,0,0,1080,1920,0,grad(q,0,0,0,1500,'#a8e0e8','#ffe9c0'));actor(q,t,{look:film.look,x:540+18*sin(t*3),y:790,k:1.15,joy:1,dy:.9,nod:.35,close:blink(t),left:{x:210,y:1180,z:250,pose:['rest','rest',0],pole:OUT(-1)},right:{x:860,y:1180,z:250,pose:['relax','relax',0],pole:OUT(1)}})
 q.save();q.beginPath();q.rect(-50,-50,1180,2020);q.ellipse(540,850,mix(20,400,u),mix(300,560,u),0,0,tau,true);q.fillStyle=M.chinh;q.fill('evenodd');q.restore();oval(q,540,850,mix(20,400,u),mix(300,560,u),null,M.nhan,26)}
// ---------- 5. món hàng xuất hiện: bay ra mặt bàn (tung), hoặc nét vẽ thành ảnh thật (quet)
function hang(q,t){const im=photos.product;tren(q,{x:0,y:0,z:K(t,[HIT-.1,1.3],[HIT+.3,1],[CAN,1.1]),r:K(t,[HIT-.1,.1],[HIT+.4,-.02]),cy:850},()=>{mat(q,'vai');const [x,y,r]=tung(t,HIT-.1,.26,[1100,-900,2.4],[0,40,0],240);group(q,x,y,1,()=>photo(q,'product',0,0,Math.min(820,720*im.height/im.width)),r);stars(q,0,60,t-HIT-.16,1);puff(q,0,440,t-HIT-.16)})}
// ---------- 6. cận chi tiết: ảnh thật phóng lớn, một số đo in trên hàng
function can(q,t){const im=photos.product;box(q,0,0,1080,1920,0,grad(q,0,0,0,1900,'#c8ecff','#5aa8ec'));group(q,540,880,1.5+.12*(t-CAN),()=>quet(q,im,Math.min(900,640*im.height/im.width),sat((t-CAN)/.7),M.nhan),.05*sin(t*2))}
// ---------- 7. kết: mặt bàn xếp gọn, mũi tên chỉ giỏ hàng. Đừng dựng lại người trái, hàng phải
const TU=[560,900]
function ket(q,t){tren(q,{x:0,y:0,z:1.02+.03*sin(t*2),r:.015*sin(t*2.2),cy:880},()=>{mat(q,'tham');photo(q,'product',130,-60,Math.min(720,560*photos.product.height/photos.product.width),.06*sin(t*3))});const e=step(CTA+.42,CTA+.7,t),p=gioBut(t,CTA,TU);if(e<1&&film.kieu?.ket==='net-muc')tayViet(q,mix(p[0],760,e),mix(p[1],1900,e),.95,g=>box(g,-20,-700,40,680,16,M.chinh,N,8),{ao:M.chinh,net:M.net})}
// S: [giây, hàm vẽ, kiểu chuyển (bỏ trống = kiểu của phim), độ dài, điểm mở]
const S=[[0,mo],[VO,mat1,'cat'],[MAT,ngang],[TRONG,trong,'lens',.26,[540,850]],[HIT-.1,hang,'cat'],[CAN,can],[CTA,ket]]
function signs(q,t){titles(q,t,[['TIÊU ĐỀ Ý ĐẦU',232,108,white,0],['VIỆC XẢY RA',232,112,white,VO],['Ý TIẾP THEO',232,112,white,MAT],['TÊN HÀNG',232,118,white,HIT],['CHỌN MUA Ở ĐÂY',232,108,white,CTA]]);drawn(q,t,MAT,TRONG,'Minh họa',344);gio(q,t,CTA+.02,{tu:TU})}
export const letters=(q,t)=>{signs(q,t);subs(q,t,CAP,WORDS)}
export function draw(q,t,clean=false){t=Math.max(0,Math.min(D-.001,t));q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.lineCap=q.lineJoin='round';shots(q,t,S);if(!clean)letters(q,t)}
export const COVER=HIT+.6
export const expose=exposer(draw,letters,[[0,D]],[[VO-.1,VO+.2],[HIT-.2,HIT+.4]])
