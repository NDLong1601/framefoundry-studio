// Timing, camera and lettering shared by every film. Everything is a pure function of film time t.
import {ink,white,sin,cos,abs,tau,sat,mix,step,pop,group,oval,circle,stroke,leader,capsule,txt} from './lab.js'
import {transform,facePose,MOUTH} from './rig.js'
// ---------- keys
// Monotone cubic: motion flows through a key, and rests only where two keys agree or the direction turns.
const slope=(x,y,i)=>{if(i===0||i===x.length-1)return 0;const h=x[i]-x[i-1],g=x[i+1]-x[i],a=(y[i]-y[i-1])/h,b=(y[i+1]-y[i])/g;return a*b<=0?0:3*(h+g)/((2*g+h)/a+(g+2*h)/b)}
const ease=(t,x,y)=>{let i=0;while(t>x[i+1])i++;const h=x[i+1]-x[i],u=(t-x[i])/h,m=slope(x,y,i)*h,n=slope(x,y,i+1)*h,u2=u*u,u3=u2*u;return y[i]*(2*u3-3*u2+1)+m*(u3-2*u2+u)+y[i+1]*(3*u2-2*u3)+n*(u3-u2)}
// K(t,[time,value],...) for numbers or [arrays]. Times must rise.
export const K=(t,...a)=>{globalThis.__key?.(a);if(t<=a[0][0])return a[0][1];if(t>=a.at(-1)[0])return a.at(-1)[1];const x=a.map(k=>k[0]);return Array.isArray(a[0][1])?a[0][1].map((_,j)=>ease(t,x,a.map(k=>k[1][j]))):ease(t,x,a.map(k=>k[1]))}
// Hand poses: G(t,[time the change starts, pose, seconds it takes],...). The first entry is the pose held at the start.
export const G=(t,...a)=>{const i=a.findLastIndex(k=>t>=k[0]);if(i<=0)return [a[0][1],a[0][1],0];return [a[i-1][1],a[i][1],step(a[i][0],a[i][0]+(a[i][2]||.2),t)]}
export const spring=(a,f=17,d=6)=>a<0?0:1-Math.exp(-d*a)*cos(f*a)
export const show=(t,a,b)=>t>=a&&t<b?1:0   // chữ đặc từ khung đầu tới khung cuối, chỉ cỡ chữ bật lên. Tiêu đề sau bắt đầu đúng lúc tiêu đề trước hết
export const thump=(t,a,s,w=62,d=9)=>t>a&&t<a+1?s*Math.exp(-(t-a)*d)*sin((t-a)*w):0
// Height above the floor for something that falls for `d` seconds, lands at `hit`, then bounces twice.
export const fall=(t,hit,from=1700,d=.27)=>{const u=(t-hit+d)/d;if(u<0)return from;if(u<1)return from*(1-(u*u*.75+u*.25));const v=t-hit;return 44*abs(sin(v*14))*Math.exp(-v*9)}
export const squash=(t,hit)=>{const v=t-hit;return v<0?-.09*sat(1+v/.27):.16*Math.exp(-v*11)*cos(v*34)}
// ---------- camera {x,y,z,r}: x,y offset of the aim from the middle of the frame
// d = parallax depth: .35 far wall, .6 furniture, 1 the actor, 1.35 things in front of the lens
export const look=(q,cam,d,fn)=>{const Z=d===1?cam.z:Math.exp(Math.log(Math.min(cam.z,3.6))*d*(d<1?.8:1));q.save();q.translate(540,960);q.rotate(cam.r);q.scale(Z,Z);q.translate(-540-cam.x*d,-960-cam.y*d);fn();q.restore()}
export const project=(cam,[x,y])=>{const X=(x-540-cam.x)*cam.z,Y=(y-960-cam.y)*cam.z;return [540+X*cos(cam.r)-Y*sin(cam.r),960+X*sin(cam.r)+Y*cos(cam.r)]}
// Exponential zoom onto the point p: u 0..1, Z = final zoom. The point travels to the middle without swinging.
export function dive(cam,p,u,Z){if(u<=0)return cam;const z=Math.exp(mix(Math.log(cam.z),Math.log(Z),u)),e=(1/z-1/Z)/(1/cam.z-1/Z);return {...cam,x:mix(p[0]-540,cam.x,e),y:mix(p[1]-960,cam.y,e),z}}
// A point of the face (face units) on stage, for pins and for diving into the skin
export function headPt(o,X,Y){
 const h=facePose(o),p=transform(h.x,h.y,1,o.tilt||0,X*h.width,Y)
 return [o.x+p[0]*o.k,o.y+p[1]*o.k]
}
export function mouthPt(o){
 const {u,v}=facePose(o)
 return headPt(o,MOUTH[0]+u,MOUTH[1]+v)
}
// The next picture opens as a round lens around the same point of the last one
export function hole(q,p,R,fn,c='#ffd36a'){if(R<2)return;q.save();circle(q,...p,R+22,'#1b0f4d');circle(q,...p,R+14,c);q.beginPath();q.arc(...p,R,0,tau);q.clip();fn();q.restore()}
// Close-ups. M=[[enter,leave,point it opens from,point it closes to,fn(q,t),ring colour,seconds to leave],...]; points may be functions of t.
const spot=(p,t)=>typeof p==='function'?p(t):p
// In camera(t): return into(cam,t,M). The camera dives at the point, so the close-up grows out of the very thing the hand holds.
export function into(cam,t,M,Z=5){for(const [a,b,p,p2=p] of M){const u=t>a-.4&&t<a+.5?step(a-.12,a+.2,t):t>=b-.3&&t<b+.4?step(b+.18,b,t):0;if(u>0)cam=dive(cam,spot(t<a+.5?p:p2,t),u,Z)}return cam}
// In draw(q,t): scenes(q,t,M,hall,camera). Opens and closes every close-up as a round lens, the stage plays the rest.
export function scenes(q,t,M,hall,camera){
 // Hai cảnh cận sát nhau (hở dưới nửa giây) gạt thẳng sang nhau, không mở lại sân khấu đang phóng to
 const near=j=>M[j]&&M[j+1]&&M[j+1][0]-M[j][1]<.5
 for(let j=0;j<M.length;j++)if(near(j)){const T=M[j+1][0];if(t>=M[j][1]-.1&&t<T+.08){M[j][4](q,t);return wipe(q,step(T-.1,T+.08,t),()=>M[j+1][4](q,t),M[j+1][5])}}
 const i=M.findIndex((m,j)=>t>=m[0]&&t<(near(j)?m[1]:m[1]+.3)),m=M[i];if(!m)return hall(q,t)
 const [a,b,p,p2=p,fn,c,d=.24]=m,lens=(p,R,u)=>{hall(q,t);hole(q,project(camera(t),spot(p,t)),R,()=>fn(q,u),c)}
 if(!near(i-1)&&t<a+.24)return lens(p,1500*step(a,a+.22,t)**1.6,t);if(t<b)return fn(q,t);const u=step(b,b+d,t);u<1?lens(p2,1500*(1-u)**1.6,b-.01):hall(q,t)}
// A slanted wipe between beats of one close-up: wipe(q,step(T-.1,T+.08,t),()=>next(q,t)) drawn over the old beat
export function wipe(q,u,fn,c='#ffffff'){if(u<=0)return;if(u>=1)return fn();const X=mix(1240,-140,u);q.save();q.beginPath();q.moveTo(X-90,0);q.lineTo(1300,0);q.lineTo(1300,1920);q.lineTo(X+90,1920);q.clip();fn();q.restore();stroke(q,[[X-90,0],[X+90,1920]],c,22)}
// ---------- lettering, in screen space, drawn once over the blurred picture
// Màu chữ tiêu đề luôn đủ sáng trên viền tím đậm: màu tối được pha trắng tới khi đọc được
export const bright=c=>{const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c);if(!m)return c;let h=m[1];if(h.length===3)h=[...h].map(x=>x+x).join('');let v=[0,2,4].map(i=>parseInt(h.slice(i,i+2),16));const L=()=>(.3*v[0]+.59*v[1]+.11*v[2])/255;for(let i=0;i<20&&L()<.72;i++)v=v.map(x=>x+(255-x)*.12);return '#'+v.map(x=>Math.round(x).toString(16).padStart(2,'0')).join('')}
export function head(q,v,y,size,c,t,a,b){const k=show(t,a,b);if(k<=0)return;globalThis.__head?.push(v);q.save();q.globalAlpha=k;group(q,540,y,mix(.84,1,pop(t-a+.05,.24)),()=>{q.lineJoin='round';q.font=size+'px Display';q.textAlign='center';q.textBaseline='middle';q.lineWidth=size*.19;q.strokeStyle='#1b0f4d';q.strokeText(v,0,6,960);txt(q,v,0,0,size,bright(c),960,'Display')},-.02);q.restore()}
// Cả chuỗi tiêu đề [chữ, y, cỡ, màu, giây bắt đầu]: tiêu đề này hết đúng lúc tiêu đề sau tới, không hở khung nào. `het` là giây tắt tiêu đề cuối
export const heads=(q,t,L,het=1e9)=>L.forEach(([v,y,size,c,a],i)=>head(q,v,y,size,c,t,a,L[i+1]?.[4]??het))
export const tagline=(q,v,y,s,bg,c,t,a,b)=>{const k=show(t,a,b);if(k<=0)return;q.save();q.globalAlpha=k;group(q,540,y,mix(.8,1,pop(t-a+.03,.3)),()=>capsule(q,v,0,0,s,bg,c));q.restore()}
// Every drawn mechanism, colour or cut-away carries this tag
export const drawn=(q,t,a,b,v='Minh họa',y=176)=>tagline(q,v,y,34,'#160b46cc','#cfe9ff',t,a,b)
export const pin=(q,p,l,v,t,a,b,c)=>{if(t<a||t>b)return;q.save();q.globalAlpha=step(b,b-.2,t);leader(q,p,l,v,t-a,c,46);q.restore()}
export const captions=(q,t,CAP,y=1500)=>{const i=CAP.findLastIndex(c=>c[0]<=t);if(i<0)return;const [a,v]=CAP[i];group(q,540,y,mix(.9,1,pop(t-a+.06,.18)),()=>capsule(q,v,0,0,62,'#0c0a33ee',white,38))}
// The arrow to the TikTok cart, last scene only: at the left edge, straight down, its tip above the band TikTok covers.
export function cart(q,t,a,x=112,tip=1080){if(t<a)return;globalThis.__cart?.push({t,x,tip:tip+20});const p=abs(sin((t-a)*5.2));group(q,x,tip+10-22*p,pop(t-a,.3),()=>{for(const [w,c] of [[40,ink],[22,'#fff06a']]){stroke(q,[[0,-150],[0,-12]],c,w);stroke(q,[[-44,-54],[0,-10],[44,-54]],c,w)}})}
// ---------- motion blur
const pads=[];const pad=i=>{if(!pads[i]){pads[i]=document.createElement('canvas');pads[i].width=1080;pads[i].height=1920}return pads[i]}
// blur, fast: [[from,to],...]. Samples cover a quarter of a frame (half smeared faces when the camera dived), three times as many in the fast windows; letters stay sharp.
export function exposer(draw,letters,blur,fast=[],cuts=[]){return (q,t,n=4)=>{
 const inside=w=>w.some(([a,b])=>t>=a&&t<=b);if(inside(fast))n*=3;if(!inside(blur)&&!inside(fast)||n<2)return draw(q,t)
 // Mẫu phơi sáng nằm hai bên một cú cắt thẳng sẽ tạo ảnh đôi.
 const sample=i=>t+(i/n-.375)*.25/30
 if(cuts.some(cut=>sample(0)<cut&&sample(n-1)>=cut))return draw(q,t)
 const a=pad(0),c=a.getContext('2d',{alpha:false}),acc=pad(1),d=acc.getContext('2d',{alpha:false})
 for(let i=0;i<n;i++){draw(c,sample(i),true);d.globalAlpha=1/(i+1);d.drawImage(a,0,0)}
 q.setTransform(1,0,0,1,0,0);q.globalAlpha=1;q.drawImage(acc,0,0);letters(q,t)}}
// ---------- small things most films need
export const landing=(q,x,y,v,k=1)=>{for(let i=0;i<3;i++){const u=sat((v-i*.08)/.6);if(u>0&&u<1){q.globalAlpha=1-u;const R=k*(120+620*(1-(1-u)**2.2));oval(q,x,y,R,R*.17,null,['#ffffff','#ffe08a','#ff9a8a'][i],16*(1-u)+3);q.globalAlpha=1}}}
export const speed=(q,x,y,v,k=1)=>{const u=sat(1+v/.27);if(v>=0||u<=0)return;for(let i=0;i<9;i++){const X=x+(i-4)*50*k;q.globalAlpha=.75*u;stroke(q,[[X,y-760],[X,y-330-(i*97%120)]],i%2?'#ffffff':'#ffe9a0',i%3?8:14);q.globalAlpha=1}}
