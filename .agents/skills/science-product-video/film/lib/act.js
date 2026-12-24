// Đồ nghề diễn: giật mình, chớp mắt, cách cầm, vật rơi, hiệu ứng chạm, thẻ giá, con dấu. Diễn xuất và cảnh viết riêng trong story.js.
import {ink,white,sin,cos,PI,tau,abs,sat,mix,step,arc,pop,rng,group,shadow,grad,path,box,oval,circle,stroke,glow,spark,txt} from './lab.js'
import {transform} from './rig.js'
import {K,show,fall,squash,landing,speed} from './motion.js'
export const DOWN=s=>[s*.75,.75,-.25],OUT=s=>[s,.45,-.2]
export const rest=(o,s)=>[o.x+s*178*(o.k/.92),1296,170]
// bell(t,[giây,biên độ,tắt dần],...) cho giật mình, nảy
export const bell=(t,...a)=>Math.max(0,...a.map(([h,k=1,out=.5])=>t<h-.06?0:t<h?k*(t-h+.06)/.06:k*step(h+out,h+out*.45,t)))
export const blink=(t,p=2.9,o=.4)=>((t+o)%p)<.12?1:0
// cầm mép vật phẳng: p=[x,y,góc,cao], r=tỉ lệ rộng/cao
export const edge=(p,s,r,v=.1,m=.8)=>[...transform(p[0],p[1],1,p[2],s*(p[3]*r*.5*m+22),p[3]*v),190]
// cầm vật dạng cán: b=[x,y,góc,...]
export const grip=(b,z=140)=>[...transform(b[0],b[1],1,b[2],24,10),z]
export const hop=(t,a,h=1500)=>{const v=t-a;return v<-.26?null:v<0?-h*(1-((v+.26)/.26)**2):-60*abs(sin(v*13))*Math.exp(-v*6)}
export function puff(q,x,y,v,c='#fff8e9',k=1){if(v<0||v>.5)return;q.globalAlpha=1-v/.5;for(let i=0;i<7;i++){const a=-PI*i/6;circle(q,x+cos(a)*(50+260*v)*k,y+sin(a)*(10+120*v)*k,Math.max(0,24-30*v)*k,c)}q.globalAlpha=1}
export function photo(q,n,x,y,h,a=0,alpha=1){const im=photos[n],w=h*im.width/im.height;q.save();q.globalAlpha*=alpha;group(q,x,y,1,()=>{shadow(q,'#0a073077',26,6,14);q.drawImage(im,-w/2,-h/2,w,h)},a);q.restore()}
export function hits(q,x,y,v,r=70,c='#fff06a',n=9,d=.3){if(v<0||v>d)return;const w=v/d;for(let i=0;i<n;i++){const A=i*tau/n+.2;stroke(q,[[x+cos(A)*r*(.7+w),y+sin(A)*r*(.7+w)],[x+cos(A)*r*(1+1.9*w),y+sin(A)*r*(1+1.9*w)]],c,12*(1-w)+1)}}
export function stars(q,x,y,v,k=1,cs=['#fff8e9','#ffd54f','#ff9dbd'],n=15,d=.75){if(v<0||v>d)return;const r=rng(31),e=1-(1-sat(v/d/.85))**3;for(let i=0;i<n;i++){const a=-PI*(.02+.96*i/(n-1)),R=k*(200+280*r());q.globalAlpha=step(d,d*.55,v);spark(q,x+cos(a)*R*e*1.2,y+sin(a)*R*e*1.2,36*k,cs[i%cs.length],v*5+i);q.globalAlpha=1}}
export function hearts(q,x,y,v,c='#ff5f94',d=.55){if(v<0||v>d)return;for(let i=0;i<9;i++){const a=i*tau/9,R=60+300*(1-Math.exp(-v*6));if(i%3)spark(q,x+cos(a)*R,y+sin(a)*R,46*(1-v/d),'#ffe08a',v*4);else group(q,x+cos(a)*R,y-120*v+sin(a)*R,1.2*(1-v/d),()=>path(q,'M0 34C-60 -8 -34 -46 0 -18C34 -46 60 -8 0 34Z',c))}}
export function twinkle(q,x,y,rx,ry,t,n=7,c='#ffe9a0'){for(let i=0;i<n;i++){const u=(t*.7+i*.31)%1,a=i*2.4;spark(q,x+cos(a)*rx*(1+.3*u),y+sin(a)*ry*(1+.2*u),32*sin(PI*u),i%2?c:white,t)}}
export function flash(q,x,y,v,c='#fff3c0',c2='#ffffff'){if(v<0||v>.5)return;const u=v/.5;q.save();q.globalCompositeOperation='screen';q.globalAlpha=1-u;glow(q,x,y,900,c);q.restore();q.globalAlpha=1-u;circle(q,x,y,80+760*(1-(1-u)**2.4),null,c2,30*(1-u)+3);q.globalAlpha=1}
export function bits(q,x,y,v,draw,n=28,S=500,g=900){if(v<0||v>1)return;const r=rng(4);for(let i=0;i<n;i++){const a=i*2.4,s=S*(1+1.8*r()),k=.7+.8*r();group(q,x+cos(a)*s*v,y+sin(a)*s*v+g*v*v,k*step(1,.7,v),()=>draw(i),v*8+i)}}
export const petal=(q,i,cs=['#ff7fab','#ffd0de'])=>path(q,'M0 -22C18 -18 22 6 0 24C-22 6 -18 -18 0 -22Z',cs[i%2])
export function drift(q,t,a,b,x,y,draw,n=26,R0=120){if(t<a||t>b)return;const k=step(a,a+.25,t)*step(b,b-.4,t);for(let i=0;i<n;i++){const r=rng(i*19+3),s=.6+r(),u=((t-a)*s*.55+r())%1,A=i*2.4+t*1.5*s,R=(R0+330*u)*(1+.2*sin(t+i));q.globalAlpha=k*sin(PI*u);group(q,x+cos(A)*R,y+260-620*u+sin(A)*70,.6+r()*.7,()=>draw(i),A*1.7);q.globalAlpha=1}}
// phòng tối đi, cột sáng, tia quay sau sản phẩm. o={HIT,X,Y,off,floor,c:[tia1,tia2],beam:[3 màu]}
export function heroBack(q,t,{HIT,X,Y=960,off,floor=1355,c=['#ffb0c8','#ffe08a'],beam=['#4a2440','#a85a80','#ffd0de'],dark='#0d1140'}){
 if(t<HIT-.5||t>off+.6)return;const dim=step(HIT-.44,HIT-.14,t)*step(HIT+.9,HIT+.5,t),v=t-HIT;q.globalAlpha=.5*dim;box(q,-900,-900,2900,3400,0,dark);q.globalAlpha=1
 q.save();q.globalCompositeOperation='screen';const bm=step(HIT-.4,HIT-.12,t)*step(HIT+.5,HIT+.15,t);if(bm>0){q.globalAlpha=bm*.85;path(q,'M'+(X-104)+' -500H'+(X+106)+'L'+(X+230)+' '+floor+'H'+(X-230)+'Z',grad(q,0,-300,0,floor,...beam))}
 if(v>0){q.globalAlpha=step(0,.12,v)*step(off+.6,off,t)*.8;q.translate(X,Y);q.rotate(t*.6);for(let i=0;i<14;i++){q.rotate(tau/14);const R=mix(300,1350,step(0,.3,v)),g=q.createRadialGradient(0,0,80,0,0,R);g.addColorStop(0,c[i%2]);g.addColorStop(1,'#000000');q.fillStyle=g;q.beginPath();q.moveTo(0,0);q.lineTo(R,-R*.09);q.lineTo(R,R*.09);q.fill()}}
 q.restore();for(const d of [0,.08]){const u=sat((v-d)/.55);if(u>0&&u<1){q.globalAlpha=(1-u)**1.4;circle(q,X,Y+40,150+900*(1-(1-u)**2.4),null,d?c[0]:white,28*(1-u)+3);q.globalAlpha=1}}
}
// sản phẩm rơi, dẹt, nảy. y0 = mặt đứng. draw vẽ sản phẩm với gốc ở chân
export function drop3(q,t,HIT,X,y0,draw,w=190,big=1){const v=t-HIT;if(v<-.3)return;const y=y0-fall(t,HIT),s=squash(t,HIT);if(v>-.1)oval(q,X,y0+6,w*sat(1+v*6),20,'#1a0a2a66');if(big){speed(q,X,y,v);landing(q,X,y0+6,v)}q.save();q.translate(X,y);q.scale(1+s,1-s);draw();q.restore();stars(q,X,y0-10,v,big)}
// thẻ giá trên dây, rơi xuống rồi đung đưa
export function tag(q,t,{a,b,x,y=480,text,sub='giá lúc mình xem',bg='#fff06a',e='#7a2450',c='#c2245c',size=88}){if(t<a-.25||t>b+.2)return;const v=t-a,Y=v<0?mix(-500,0,((v+.25)/.25)**2):-46*abs(sin(v*12))*Math.exp(-v*6)-1500*step(b-.12,b+.18,t)**2,A=v>0?.24*sin(v*9)*Math.exp(-v*1.7):.1
 group(q,x,y-560+Y,1,()=>{stroke(q,[[0,-900],[0,470]],e,12);stroke(q,[[0,-900],[0,470]],'#fff0d8',6);group(q,0,560,1,()=>{q.save();shadow(q,'#0008',26,0,12);path(q,'M-220 -60L-170 -108H200Q226 -108 226 -82V82Q226 108 200 108H-170L-220 60Z',bg,e,10);q.restore();circle(q,-178,0,15,e);txt(q,text,22,sub?-20:4,size,c,370,'Display');if(sub)txt(q,sub,22,58,38,'#4a1a45',360)},0)},A)}
export function stamp(q,t,{a,b,x,y,text,c='#e0245c',w=452,size=86,r=-.13}){const v=t-a+.14;if(v<0||t>b)return;const k=v<.14?mix(3.4,1,(v/.14)**2):1+.1*Math.exp(-(v-.14)*14)*cos((v-.14)*40);q.globalAlpha=sat(v/.08)*step(b,b-.15,t);group(q,x,y,k,()=>{box(q,-w/2,-92,w,184,26,'#fff8e9ee',c,14);box(q,-w/2+20,-72,w-40,144,18,null,c,5);txt(q,text,0,6,size,c,w-60,'Display')},r);q.globalAlpha=1;hits(q,x,y,v-.14,w*.5,'#fff06a',12,.35)}
export function big(q,v,x,y,k,c='#fff06a',r=0,s=190){if(k<=0)return;group(q,x,y,k,()=>{q.lineJoin='round';q.font=s+'px Display';q.textAlign='center';q.textBaseline='middle';q.lineWidth=s*.16;q.strokeStyle='#1b0f4d';q.strokeText(v,0,0);txt(q,v,0,0,s,c,900,'Display')},r)}
export const life=(t,a,b,d=.25)=>t<=a||t>=b?0:Math.max(0,pop(t-a,d)*step(b,b-.16,t))
// bọt trước ống kính
export function floaters(q,t,draw,n=13,sp=150){for(let i=0;i<n;i++){const r=rng(i*31+7),s=.5+r(),X=r()*1300-110+60*sin(t*.9+i),y=2050-((t*sp*s+r()*2300)%2350);draw(X,y,18+46*r()*s,i)}}
export const bub=(q,X,y,R)=>{q.save();q.globalAlpha*=.75;circle(q,X,y,R,'#c8fbff20','#e4ffff88',3);oval(q,X-R*.38,y-R*.45,R*.26,R*.12,'#ffffffcc',null,0,-.7);q.restore()}
// khung máy quay điện thoại, chụp ở giây c
export function finder(q,t,a,c,y=860,w=400,h=440){if(t<a)return;const k=pop(t-a,.26),s=mix(1.35,1,k)+.012*sin(t*5),f=Math.exp(-Math.max(0,t-c)*9);group(q,540,y,s,()=>{for(const [A,B] of [[-1,-1],[1,-1],[1,1],[-1,1]])for(const [W,C] of [[26,'#14304a'],[14,'#ffffff']])stroke(q,[[A*w,B*(h-110)],[A*w,B*h],[A*(w-110),B*h]],C,W);if(t>c)circle(q,0,0,30+70*f,null,'#fff06a',7)});if(t>c&&t<c+.35){q.globalAlpha=.75*f;box(q,0,0,1080,1920,0,'#ffffff');q.globalAlpha=1}}
