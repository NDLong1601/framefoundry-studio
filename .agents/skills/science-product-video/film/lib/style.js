// Áo ngoài của phim: kiểu tiêu đề, phụ đề, chuyển cảnh, cách món hàng xuất hiện, mũi tên giỏ hàng.
// film.json giữ bộ kiểu của từng phim ở `kieu` (film.py kieu chọn cho khác các phim gần nhất); hàm ở đây tự vẽ theo bộ đó.
// Chỗ đứng của chữ không đổi: tiêu đề y 222 đến 260, phụ đề y 1500, mũi tên x 112 và đỉnh trên y 1108.
import {ink,white,sin,cos,PI,abs,tau,sat,mix,step,pop,group,grad,path,box,oval,circle,stroke,txt,capsule} from './lab.js'
import {heads,show,captions,cart,hole,wipe,bright} from './motion.js'
export const KIEU={khung:'ban-cao',chu:'vien',phude:'den',chuyen:'lens',mo:'roi',ket:'mui-ten',mau:'dem',...(globalThis.film?.kieu||{})}
// ---------- bảng màu: nen (3 màu nền), net (nét viền), chinh, nhan (nhấn), giay (nền chữ), chu (chữ trên giấy)
const MAU_CU={
 dem:{nen:['#4a5ac8','#8a9af0','#ffe0c0'],net:'#1c2140',chinh:'#ff5a7a',nhan:'#fff06a',giay:'#fffdf4',chu:'#1b0f4d'},
 vo:{nen:['#fffaf0','#fdf3dc','#f6e7c8'],net:'#1c2140',chinh:'#1f49c8',nhan:'#ffd84a',giay:'#fffdf4',chu:'#14245e'},
 cam:{nen:['#ff8a3c','#ffb45a','#ffe2a8'],net:'#4a1a10',chinh:'#c22a4a',nhan:'#fff3c0',giay:'#fff8e8',chu:'#5a1524'},
 rung:{nen:['#0f5a4a','#2a8a6a','#cfe8b0'],net:'#0c2e2a',chinh:'#e8542a',nhan:'#ffe27a',giay:'#f6fbe8',chu:'#0c3a30'},
 hong:{nen:['#ff9ab8','#ffc4d4','#fff0ea'],net:'#5a1a44',chinh:'#d42a6a',nhan:'#fff0a0',giay:'#fff8fa',chu:'#6a1040'},
 bien:{nen:['#0a4aa0','#2a8ae0','#c8f0ff'],net:'#0a2050',chinh:'#ff6a3c',nhan:'#ffe45a',giay:'#f4fbff',chu:'#0a2a6a'}}
// Mảng nền nhận nhiều ánh sáng hơn, chữ vẫn tối trên giấy và nét viền
// vẫn đủ đậm trên nền sáng. Không phủ bộ lọc lên ảnh sản phẩm.
const MAU_SANG={
 dem:{nen:['#b9bdf7','#e2dcff','#ffefd8'],net:'#40385e',chinh:'#e96587',nhan:'#ffe68c',giay:'#fffdf8',chu:'#43376b'},
 vo:{nen:['#fffdf2','#fff6d8','#fce4c8'],net:'#2d4261',chinh:'#497bd5',nhan:'#ffdf77',giay:'#fffefa',chu:'#2a4267'},
 cam:{nen:['#ffb694','#ffd8b7','#fff3cc'],net:'#59353b',chinh:'#db5364',nhan:'#fff0a2',giay:'#fffaf2',chu:'#663438'},
 rung:{nen:['#8bd8c4','#bcf0d9','#f0fad6'],net:'#234740',chinh:'#e96850',nhan:'#ffe07b',giay:'#fcfff8',chu:'#1b5149'},
 hong:{nen:['#ffbcd1','#ffdcdf','#fff4dc'],net:'#5f314c',chinh:'#db5988',nhan:'#ffe58d',giay:'#fffafd',chu:'#733653'},
 bien:{nen:['#86d2fa','#b8ecf7','#edfbf8'],net:'#22405e',chinh:'#e66a4c',nhan:'#ffe08a',giay:'#f8fdff',chu:'#235077'}}
import {fresh} from './lab.js'
export {fresh}
export const MAU=fresh?MAU_SANG:MAU_CU
export const mau=()=>MAU[KIEU.mau]||MAU.dem
// Các khung có bàn dùng cùng màu với chữ và phông cận. Lớp xa luôn
// tách khỏi mặt bàn và màu da nhờ một dải màu mát hơn ở chân trời.
for(const m of Object.values(MAU_SANG)){
 m.phong={
  nen:m.nen,xa:['#90bce1','#a6cdeb'],go:['#ffecca','#ffcf9f','#f1a378','#d99789'],
  can:['#89d5f5','#b7f0f4','#ecfaf8'],can2:['#ffb487','#ffda9f','#fff5d7'],
  den:{dark:'#62719a',beam:['#9f7fa1','#ecadc1','#ffecdd'],c:[m.chinh,m.nhan]}
 }
}
// ---------- tiêu đề: [chữ, y, cỡ, màu, giây bắt đầu], tiêu đề trước hết đúng lúc tiêu đề sau tới (như heads)
const rong=(q,v,s)=>{q.font=s+'px Display';return Math.min(900,q.measureText(v).width)}
const TIT={
 // băng giấy dán: nền giấy, chữ đậm, hai miếng băng dính, nghiêng luân phiên
 nhan(q,v,s,c,k,i,M){const w=rong(q,v,s)+92,h=s*1.32;group(q,0,0,mix(.86,1,pop(k,.24)),()=>{box(q,-w/2+7,-h/2+11,w,h,10,'#00000038');box(q,-w/2,-h/2,w,h,10,M.giay,M.net,7);box(q,-w/2,h/2-16,w,13,0,M.nhan);for(const e of [-1,1])group(q,e*(w/2-6),-h/2+6,1,()=>box(q,-46,-17,92,34,3,M.nhan+'dd'),e*.62);txt(q,v,0,5,s,M.chu,w-60,'Display')},i%2?.026:-.03)},
 // bút dạ: chữ màu mực viền giấy, một vệt dạ quang quét dưới chữ
 da(q,v,s,c,k,i,M){const w=rong(q,v,s),u=step(0,.28,k);path(q,`M${-w/2-26} ${s*.34}Q0 ${s*.16} ${mix(-w/2,w/2+30,u)} ${s*.3}L${mix(-w/2,w/2+22,u)} ${s*.62}Q0 ${s*.5} ${-w/2-18} ${s*.68}Z`,M.nhan);group(q,0,0,mix(.9,1,pop(k+.04,.2)),()=>{q.lineJoin='round';q.font=s+'px Display';q.textAlign='center';q.textBaseline='middle';q.lineWidth=s*.24;q.strokeStyle=M.giay;q.strokeText(v,0,4,900);txt(q,v,0,4,s,M.chu,900,'Display')},-.015)},
 // khối màu: nền đặc cắt vát, chữ trắng, khối sau lệch màu
 khoi(q,v,s,c,k,i,M){const w=rong(q,v,s)+90,h=s*1.3,z=mix(.6,1,pop(k+.05,.22));q.save();q.scale(z,1);for(const [d,C] of [[14,M.nhan],[0,M.net]])path(q,`M${-w/2+d-14} ${-h/2+d}H${w/2+d+14}L${w/2+d-14} ${h/2+d}H${-w/2+d+14}Z`,C);txt(q,v,0,5,s,bright(c),w-50,'Display');q.restore()}}
export function titles(q,t,L,het=1e9){if(!TIT[KIEU.chu])return heads(q,t,L,het);L.forEach(([v,y,s,c,a],i)=>{if(!show(t,a,L[i+1]?.[4]??het))return;globalThis.__head?.push(v);group(q,540,y,1,()=>TIT[KIEU.chu](q,v,s,c,t-a,i,mau()))})}
// ---------- phụ đề ở y 1500. WORDS để biết chữ nào đang được đọc
const tuDang=(q,v,a,t,WORDS,s)=>{const w=v.split(' '),i0=WORDS.findIndex(x=>x[0]>=a-.011);let j=0;while(j<w.length-1&&WORDS[i0+j+1]&&t>=WORDS[i0+j+1][0]-.03)j++;q.font=s+'px Viet';const W=q.measureText(v).width,x=q.measureText(w.slice(0,j).join(' ')+(j?' ':'')).width;return {W,x:-W/2+x,w:q.measureText(w[j]).width,k:t-(WORDS[i0+j]?.[0]??a)}}
const PHU={
 // giấy: thẻ giấy, vệt dạ quang chạy theo chữ đang đọc
 giay(q,v,a,t,W,M){const s=62,d=tuDang(q,v,a,t,W,s),p=Math.min(1,920/d.W),w=d.W*p+72;box(q,-w/2+5,-45,w,98,14,'#00000040');box(q,-w/2,-50,w,98,14,M.giay,M.net,6);const u=step(-.02,.09,d.k);box(q,d.x*p-7,-30,(d.w*p+14)*u,62,10,M.nhan);txt(q,v,0,2,s,M.chu,920)},
 // viền: chữ lớn viền đậm, không khung; chữ đang đọc đổi màu và nhấc lên
 vien(q,v,a,t,W,M){const s=68,d=tuDang(q,v,a,t,W,s),p=Math.min(1,940/d.W);q.save();q.scale(p,1);q.lineJoin='round';q.font=s+'px Viet';q.textAlign='center';q.textBaseline='middle';q.lineWidth=22;q.strokeStyle=M.net;q.strokeText(v,0,0);txt(q,v,0,0,s,white,2000);q.save();q.beginPath();q.rect(d.x-3,-60,d.w+6,120);q.clip();txt(q,v,0,0,s,M.nhan,2000);q.restore();q.restore()},
 // khối: dải màu vuông cạnh, vạch chạy hết câu
 khoi(q,v,a,t,W,M){const s=60,d=tuDang(q,v,a,t,W,s),p=Math.min(1,920/d.W),w=d.W*p+64;box(q,-w/2,-48,w,96,4,M.net);box(q,-w/2,40,(d.x+d.w+d.W/2)*p+32,12,0,M.nhan);txt(q,v,0,0,s,white,920)}}
if(fresh)PHU.den=(q,v,a,t,W,M)=>capsule(q,v,0,0,62,M.net,white,38)
export function subs(q,t,CAP,WORDS,y=1500){const f=PHU[KIEU.phude];if(!f)return captions(q,t,CAP,y);const i=CAP.findLastIndex(c=>c[0]<=t);if(i<0)return;const [a,v]=CAP[i];group(q,540,y,mix(.92,1,pop(t-a+.06,.18)),()=>f(q,v,a,t,WORDS,mau()))}
// ---------- chuyển cảnh. S=[[giây bắt đầu, hàm vẽ(q,t), kiểu, độ dài, điểm mở],...]: phim là một chuỗi cảnh quay, không cần sân khấu chính
const CHUYEN={
 cat:(q,u,cu,moi)=>u<.5?cu():moi(),
 gat:(q,u,cu,moi)=>{cu();wipe(q,u,moi,mau().nhan)},
 // lật trang: mép giấy cuộn từ phải sang trái, lộ trang mới bên dưới
 lat:(q,u,cu,moi)=>{const X=mix(1300,-420,u),w=60+330*sin(PI*Math.min(1,u*1.05));moi();q.save();q.beginPath();q.moveTo(-10,-10);q.lineTo(X+70,-10);q.lineTo(X-70,1930);q.lineTo(-10,1930);q.clip();cu();q.restore();q.save();const g=q.createLinearGradient(X,0,X+w*.9,0);g.addColorStop(0,'#00000066');g.addColorStop(1,'#00000000');q.fillStyle=g;q.fillRect(X-80,0,w+240,1920);q.restore();path(q,`M${X+70} -10L${X-70} 1930L${X-70+w} 1930Q${X+w*1.25} 960 ${X+70+w*.7} -10Z`,grad(q,X-40,0,X+w,60,'#cdbf9f','#fffdf4','#efe2c4'),'#1c214055',4)},
 // đẩy: cảnh cũ bị cảnh mới đẩy lên hoặc sang trái
 day:(q,u,cu,moi,p)=>{const e=step(0,1,u),d=p==='len'?[0,-1920]:p==='xuong'?[0,1920]:[-1080,0];q.save();q.translate(d[0]*e,d[1]*e);cu();q.restore();q.save();q.translate(d[0]*(e-1),d[1]*(e-1));q.beginPath();q.rect(0,0,1080,1920);q.clip();moi();q.restore()},
 lens:(q,u,cu,moi,p=[540,900])=>{cu();hole(q,p,1500*u**1.6,moi,mau().nhan)},
 // mực loang: mảng màu nhấn tràn ra từ một điểm rồi mở thành cảnh mới
 muc:(q,u,cu,moi,p=[540,900])=>{cu();const f=(R,r0)=>{q.beginPath();for(let i=0;i<=72;i++){const a=i*tau/72,r=R*(1+.13*sin(a*5+r0)+.08*sin(a*9+2*r0)+.05*sin(a*17));q.lineTo(p[0]+r*cos(a),p[1]+r*sin(a))}q.closePath()};f(1900*sat(u*1.5)**1.5,1);q.fillStyle=mau().chinh;q.fill();const R=1900*sat(u*1.5-.5)**1.4;if(R>2){q.save();f(R,2);q.clip();moi();q.restore()}}}
export function shots(q,t,S){let i=S.findLastIndex(s=>t>=s[0]);i=Math.max(0,i);for(const j of [i,i+1]){const s=S[j];if(!s||!j)continue;const k=s[2]||KIEU.chuyen,d=k==='cat'?0:s[3]??.3,u=(t-s[0]+d*.5)/d;if(d&&u>0&&u<1)return CHUYEN[k](q,u,()=>S[j-1][1](q,t),()=>s[1](q,t),s[4])}return S[i][1](q,t)}
// ---------- món hàng xuất hiện: thay cho rơi giữa phim (drop3)
// tung(t,a,d,P0,P1,cao): vật bay vòng cung từ P0 tới P1 trong d giây rồi nhún nhẹ. P=[x,y,góc]. Trả về [x,y,góc,u]
export function tung(t,a,d,P0,P1,cao=260){const u=sat((t-a)/d),v=t-a-d,n=v>0?18*Math.exp(-v*11)*cos(v*30):0;return [mix(P0[0],P1[0],1-(1-u)**1.6),mix(P0[1],P1[1],u)-cao*4*u*(1-u)-abs(n),mix(P0[2]||0,P1[2]||0,1-(1-u)**1.8)+n*.0022,u]}
// quet: bản vẽ nét hiện trước, vạch sáng quét qua thì thành ảnh thật. Gốc ở giữa ảnh, u 0..1
const NET={};const net=(im,c)=>{const k=im.src+c;if(!NET[k]){const m=document.createElement('canvas');m.width=im.width+24;m.height=im.height+24;const g=m.getContext('2d');for(let i=0;i<16;i++)g.drawImage(im,12+9*cos(i*tau/16),12+9*sin(i*tau/16));g.globalCompositeOperation='destination-out';g.drawImage(im,12,12);g.globalCompositeOperation='source-in';g.fillStyle=c;g.fillRect(0,0,m.width,m.height);NET[k]=m}return NET[k]}
export function quet(q,im,h,u,c='#ffffff'){const k=h/im.height,w=im.width*k,y=mix(-h/2-10,h/2+10,sat(u));q.save();q.globalAlpha*=sat(3-3*u);q.drawImage(net(im,c),-w/2-12*k,-h/2-12*k,w+24*k,h+24*k);q.restore();q.save();q.beginPath();q.rect(-w,-h/2-40,w*2,y+h/2+40);q.clip();q.drawImage(im,-w/2,-h/2,w,h);q.restore();if(u>0&&u<1)box(q,-w/2-60,y-5,w+120,10,5,c)}
// ---------- mũi tên giỏ hàng: ba kiểu, cùng chỗ đứng và cùng luật vùng an toàn
export function gio(q,t,a,o={}){
 if(KIEU.ket==='mui-ten')return cart(q,t,a);if(t<a)return
 const x=112,tip=1080,M=mau(),v=t-a,p=abs(sin(v*5.2)),d=22*p*step(.35,.5,v);globalThis.__cart?.push({t,x,tip:tip+20})
 if(KIEU.ket==='net-muc'){   // nét bút vẽ dần, một vòng thắt rồi chúc xuống; tay cầm bút có thể bám theo gioBut()
  const P=netMuc(o.tu),n=Math.max(2,Math.ceil(P.length*sat(v/.42))),L=P.slice(0,n);q.save();q.translate(0,-d);for(const [w,c] of [[44,M.giay],[25,M.chinh]]){stroke(q,L,c,w);if(v>.4){const e=sat((v-.4)/.1);stroke(q,[[x-46*e,tip-52*e],[x,tip+6],[x+46*e,tip-52*e]],c,w)}}q.restore()}
 else group(q,x,tip+8-d,pop(v,.3),()=>{path(q,'M-74 -250H74V-92H112L0 12L-112 -92H-74Z',M.nhan,M.net,11);group(q,0,-160,1.1,()=>{path(q,'M-46 -34H-30L-16 18H30L42 -20H-24',null,M.net,10);circle(q,-10,36,8,M.net);circle(q,26,36,8,M.net)})})}
const netMuc=(tu=[430,1000])=>{   // vào từ `tu`, thắt một vòng rồi chúc xuống giỏ
 const L=[],[X,Y]=tu,l=[mix(112,X,.52),Y-6],R=62,b=(u,...p)=>{while(p.length>1)p=p.slice(1).map((c,i)=>[mix(p[i][0],c[0],u),mix(p[i][1],c[1],u)]);return p[0]}
 for(let i=0;i<14;i++)L.push(b(i/14,[X,Y],[mix(X,l[0],.5),Y+34],l));for(let i=0;i<26;i++){const a=PI/2+i*tau/26;L.push([l[0]+R*cos(a),l[1]-R+R*sin(a)])}for(let i=0;i<=20;i++)L.push(b(i/20,l,[132,l[1]-4],[108,mix(l[1],1080,.35)],[112,1080]));return L}
export const gioBut=(t,a,tu)=>{const P=netMuc(tu);return P[Math.min(P.length-1,Math.floor((P.length-1)*sat((t-a)/.42)))]}
