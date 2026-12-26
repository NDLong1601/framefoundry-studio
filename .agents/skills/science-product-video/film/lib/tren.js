// Góc nhìn từ trên xuống, như mắt người đang làm: mặt giấy, mặt bàn, bàn tay của chính người xem. Dùng cho khung `tu-tren`.
import {white,sin,cos,PI,abs,tau,sat,mix,step,group,grad,path,box,oval,circle,stroke,txt} from './lab.js'
import {hull,drawHand} from './arm.js'
import {fresh} from './style.js'
export const N=fresh?'#32445e':'#1c2140'
const go=fresh?['#f2bd86','#ffcf99','#c37a4855']:['#d98e50','#e39a5c','#b86c3a66']
const h=i=>{const v=sin(i*127.1+3.7)*43758.5453;return v-Math.floor(v)}
// máy nhìn thẳng xuống: c={x,y,z,r}, (x,y) là điểm của mặt phẳng nằm giữa khung
export const tren=(q,c,fn)=>{q.save();q.translate(540,c.cy??880);q.rotate(c.r||0);q.scale(c.z,c.z);q.translate(-c.x,-c.y);fn();q.restore()}
// ---------- mặt phẳng rộng 2600x3600, tâm (0,0)
export function mat(q,k='vo',{x0=-620,x1=700,hang=96,le=-470,c='#fffaf0'}={}){
 if(k==='go'||k==='vo'){box(q,-2200,-3000,4400,6000,0,fresh?'#e2a16e':'#d98a4e');for(let i=0;i<14;i++){box(q,-2200,-3000+i*430,4400,424,0,go[i%2]);for(let j=0;j<5;j++)path(q,`M-2200 ${-2960+i*430+j*82}q1100 ${40*(h(i*9+j)-.5)} 2200 0t2200 0`,null,go[2],7)}}
 if(k==='tham'){box(q,-2200,-3000,4400,6000,0,fresh?'#65c5b3':'#1f7a66');for(let i=-22;i<23;i++){stroke(q,[[i*100,-3000],[i*100,3000]],i%5?'#ffffff26':'#ffffff66',i%5?3:6);stroke(q,[[-2200,i*130],[2200,i*130]],i%5?'#ffffff26':'#ffffff66',i%5?3:6)}}
 if(k==='vai'){box(q,-2200,-3000,4400,6000,0,fresh?'#ffd0b6':'#ffb7a0');for(let i=-22;i<23;i++)box(q,i*200,-3000,100,6000,0,'#ff9a8638');for(let i=-30;i<31;i++)box(q,-2200,i*200,4400,100,0,'#ffffff40')}
 if(k==='vo'){box(q,x0+22,-2980,x1-x0+14,6000,30,'#0003');for(let i=3;i>0;i--)box(q,x0,-3000,x1-x0+i*7,6000,30,i%2?'#e8dcc0':'#fff',N,4);box(q,x0,-3000,x1-x0,6000,24,c,N,8)
  for(let y=-2940;y<2980;y+=hang)stroke(q,[[x0+6,y],[x1-6,y]],'#9cc4ea',4.5);stroke(q,[[le,-3000],[le,3000]],'#ff8a8a',7);for(let y=-2900;y<2960;y+=290){circle(q,x0+62,y,23,'#b86c3a',N,5)}}}
// ---------- nét chữ viết tay giả: chữ liền nét, chia thành từ. u 0..1 là đã viết tới đâu
const NHO=new Map()
export function netChu(x,y,w,seed=1,cao=44){const k=[x,y,w,seed,cao].join();if(NHO.has(k))return NHO.get(k);const T=[];let X=x,n=seed*17;while(X<x+w-40){const dai=Math.min(x+w-X,cao*(1.6+2.6*h(n++))),P=[],m=Math.max(2,Math.round(dai/(cao*.52)));for(let i=0;i<=m*9;i++){const v=i/9,c=Math.floor(v),f=v-c,H=cao*(h(n+c*3)>.72?1.15:h(n+c*3)>.55?-.5:.52),b=f*tau;P.push([X+dai*(v/m)+cao*.13*sin(b),y-6-H*(1-cos(b))*.5])}n+=40;T.push(P);X+=dai+cao*.55}NHO.set(k,T);return T}
export function vietDong(q,x,y,w,u=1,{seed=1,c='#1f3fb8',day=7,cao=44}={}){const T=netChu(x,y,w,seed,cao),all=T.reduce((s,p)=>s+p.length,0);let con=Math.round(all*sat(u)),cuoi=T[0][0];q.save();q.lineJoin=q.lineCap='round';for(const P of T){if(con<=0)break;const L=P.slice(0,Math.max(2,con));con-=P.length;stroke(q,L,c,day);cuoi=L.at(-1)}q.restore();return cuoi}
// đầu nét ở mức u, để đặt ngòi bút mà không cần vẽ
export function dauNet(x,y,w,u,seed=1,cao=44){const T=netChu(x,y,w,seed,cao).flat();return T[Math.max(0,Math.min(T.length-1,Math.round(T.length*sat(u))-1))]}
// ---------- bàn tay của người xem, từ góc dưới phải. (x,y) là đầu ngòi; but(q) vẽ cây bút: gốc ở ngòi, thân dọc lên trên
const V='#d2604a',D='#ffb26e',S='#ffc88c'
const ngon=(q,P,w)=>{const d=()=>{q.beginPath();q.moveTo(...P[0]);for(let i=1;i<P.length-1;i++){const m=i===P.length-2?P[i+1]:[(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2];q.quadraticCurveTo(...P[i],...m)}};q.lineCap=q.lineJoin='round';d();q.strokeStyle=V;q.lineWidth=w+12;q.stroke();d();q.strokeStyle=D;q.lineWidth=w;q.stroke()}
const mong=(q,x,y,a,k=1)=>group(q,x,y,k,()=>{oval(q,0,0,17,24,'#ffe0c0',V,4);oval(q,-3,-5,6,11,'#ffffffaa')},a)
export function tayViet(q,x,y,k,but,{ao='#7a5be0',co='#ffffff',net='#3a2a90',g=1.02,xoay=0,siet=0}={}){group(q,x,y,k,()=>{
 // cẳng tay và tay áo chạy ra ngoài khung ở góc dưới phải
 hull(q,[505,150],104,[1180,1150],190,net);hull(q,[505,150],94,[1180,1150],180,ao);stroke(q,[[545,128],[1220,1070]],'#ffffff44',16)
 group(q,520,172,1,()=>{box(q,-46,-128,92,256,30,co,net,10);oval(q,8,-88,11,11,'#ffd36a',net,5)},.98)
 hull(q,[455,95],108,[395,20],150,V);hull(q,[455,95],97,[395,20],139,D)
 for(const [a,b,c,d] of [[430,150,285,176],[415,110,238,128],[400,60,205,70]])ngon(q,[[a,b],[(a+c)/2-10,(b+d)/2-34],[c,d]],62)
 ngon(q,[[380,0],[230,-10],[150,-26]],60)
 q.save();q.rotate(g);but(q);q.restore()
 ngon(q,[[420,-66],[330,-214],[200,-196],[132-siet*.4,-104+siet*.5]],64);mong(q,138,-112,-.5,1.05)
 ngon(q,[[405,70],[300,46],[236,-4],[178,-58-siet*.4]],70);mong(q,190,-50,-.9,1.15)
 path(q,'M300 -166Q340 -168 372 -120',null,'#ffe0b0',12)},xoay)}
// tay xoè từ dưới thò lên lấy đồ: (x,y) là đầu ngón giữa
export function tayVoi(q,x,y,k,{a=0,pose=['open','open',0],ao='#7a5be0',co='#ffffff',net='#3a2a90',s=1}={}){group(q,x,y,k,()=>{hull(q,[0,330],70,[60*s,1500],150,net);hull(q,[0,330],61,[60*s,1500],141,ao);box(q,-92,290,184,74,22,co,net,9);drawHand(q,0,150,2.05,s,0,pose,'all',1)},a)}
export {drawHand}
