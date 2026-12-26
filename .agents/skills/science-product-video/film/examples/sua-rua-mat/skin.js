import {white,mint,orange,cyan,sin,cos,PI,tau,abs,sqrt,sat,mix,step,arc,rng,group,grad,path,box,oval,circle,stroke,glow,spark,drop,bubble,fill} from './lab.js'
// Cross-section of one pore. Everything is a function of film time, so any frame can be drawn alone.
export const PX=540
const flat=x=>820+13*sin(x*.009+1)+6*sin(x*.024)
const dip=x=>64*Math.exp(-(((x-PX)/112)**2))
export const surf=x=>flat(x)+dip(x)
const hexmix=(a,b,u)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)),A=p(a),B=p(b);return '#'+A.map((v,i)=>Math.round(mix(v,B[i],sat(u))).toString(16).padStart(2,'0')).join('')}
// half width of the canal at depth y
const canal=y=>y<1010?mix(88,43,step(860,1010,y)):y<1480?43:mix(43,72,step(1480,1560,y))
function canalPath(top=850,bottom=1610){
 let l=[],r=[];for(let y=top;y<=bottom;y+=22){l.push([PX-canal(y),y]);r.push([PX+canal(y),y])}
 return 'M'+l.map(a=>a.join(' ')).join('L')+'Q'+PX+' '+(bottom+90)+' '+r.at(-1).join(' ')+'L'+r.reverse().map(a=>a.join(' ')).join('L')+'Z'
}
function air(q,t,cam){
 box(q,-900,-900,2900,2200,0,grad(q,0,-300,0,900,'#120c40','#263a8c','#2a8fb0'))
 glow(q,860,240,760,'#59e4ff55');glow(q,140,520,560,'#ff8a8a44')
 const r=rng(77)
 for(let i=0;i<34;i++){
  const d=.3+r()*.9,x=(r()*1700-300)-cam.x*d*.4+18*sin(t*.7+i),y=((r()*1100-30*t*d)%1100+1100)%1100-250
  circle(q,x,y,12+r()*62,['#8deaff1d','#ffd2a51c','#b7a2ff20'][i%3])
 }
}
function gland(q,x,y,k,t,press,side){
 group(q,x,y,k*(1+.05*press),()=>{
  const L=[[0,0,104],[96,-34,80],[122,54,78],[58,112,82],[-34,108,74],[36,-92,70],[-66,40,66]]
  for(const [a,b,r] of L)circle(q,a*side,b,r*(1+.1*press)+13,'#5d1747')
  for(const [i,[a,b,r]] of L.entries()){
   const R=r*(1+.1*press)
   circle(q,a*side,b,R,grad(q,a*side-R,b+R*.8,a*side+R*.7,b-R,'#cf4a37','#ff9a2c','#ffd85a'))
   for(let j=0;j<6;j++){
    const an=j*1.05+i+t*(.5+.9*press),d=R*(.28+.34*((j*7)%5)/5)
    circle(q,a*side+d*cos(an),b+d*sin(an),R*(.13+.05*(j%3)),'#fff0a077')
   }
   q.beginPath();q.arc(a*side,b,R*.82,-2.5,-1.3);fill(q,null,'#fff7c4',8)
  }
 },0,k*(1-.10*press))
}
function molecule(q,x,y,a,k,c){ // surfactant: water-loving head, oil-grabbing tail
 group(q,x,y,k,()=>{
  q.beginPath();for(let i=0;i<=8;i++)q.lineTo(i%2?9:-9,18+i*9);q.lineCap=q.lineJoin='round';fill(q,null,'#3b1c55',15)
  q.beginPath();for(let i=0;i<=8;i++)q.lineTo(i%2?9:-9,18+i*9);fill(q,null,c[1],8)
  circle(q,0,0,25,'#3b1c55');circle(q,0,0,20,c[0]);circle(q,-6,-7,6,'#ffffffcc')
 },a)
}
function suds(q,t,front,kind,seed){
 const harsh=kind==='harsh',r=rng(seed),tone=harsh?['#f7ef7a','#c9b52f','#fffbd0']:['#f3ffff','#9ad7ee','#ffffff']
 const L=[]
 for(let i=0;i<150;i++){
  const back=r()**1.2*(harsh?860:1050),h=r()*(1-.35*step(500,1050,back)),R=(24+66*r()**2)*(1-.45*step(400,1050,back))
  const x=front-back+16*sin(t*3+i),crest=Math.min(1,.25+back/300)*(harsh?450:330)
  const base=surf(Math.max(-600,Math.min(1700,x)))-(harsh?18:58)
  L.push([x,base-R*.6-h*crest+9*sin(t*4+i*1.7),R,i])
 }
 L.sort((a,b)=>a[1]-b[1])
 for(const [x,y,R] of L)circle(q,x,y+7,R+7,tone[1])
 for(const [x,y,R,i] of L){
  circle(q,x,y,R,harsh?'#f4e95dee':'#f2fdffee')
  circle(q,x+R*.16,y+R*.16,R*.76,harsh?'#fff59b':'#ffffff')
  q.beginPath();q.arc(x,y,R*.78,.5,1.7);fill(q,null,harsh?'#d9a63a':'#a9dcf3',5)
  oval(q,x-R*.36,y-R*.42,R*.26,R*.14,'#ffffff',null,0,-.7)
 }
}
function film(q,t,left,glowK=0){ // the skin's own moisture layer, kept to the right of `left`
 const a=Math.max(-560,left),b=1660;if(a>=b)return
 const top=[],bot=[];for(let x=a;x<=b;x+=20){const e=step(a,a+90,x);top.push([x,surf(x)-46*e-5*sin(x*.02+t*3)*e]);bot.push([x,surf(x)+7])}
 if(glowK)for(let x=0;x<=1080;x+=180)glow(q,x,surf(x)-20,230,'rgba(90,240,255,'+.26*glowK+')')
 path(q,'M'+top.map(p=>p.join(' ')).join('L')+'L'+bot.reverse().map(p=>p.join(' ')).join('L')+'Z',grad(q,0,770,0,870,'#c8fffaee','#45dcf0dd','#1d9fe0cc'))
 stroke(q,top,'#f2ffff',7)
 for(let i=0;i<26;i++){const x=-540+i*86+12*sin(t+i);if(x<a+70)continue;circle(q,x,surf(x)-20+4*sin(t*2+i),5+(i*5)%8,'#f4ffffb0')}
}
function cells(q,t,dry){
 // corneum bricks: plump and bound by moisture, or shrunken and lifting
 for(let x=-600;x<1700;x+=30){const d=dry(x+15);path(q,'M'+(x-1)+' '+(surf(x)-1)+'L'+(x+31)+' '+(surf(x+30)-1)+'V'+(flat(x+30)+215)+'L'+(x-1)+' '+(flat(x)+215)+'Z',hexmix('#23bfd6','#4b1840',d))}
 for(let r=3;r>=0;r--)for(let i=-5;i<14;i++){
  const cx=i*142+(r%2)*71+7*sin(i*5+r),lim=84-r*7;if(abs(cx-PX)<lim+30)continue
  const edge=abs(cx-PX)<150?.72:1,d=dry(cx),cy=surf(cx)+28+r*47
  const w=136*edge*mix(1,.87,d),h=43*mix(1,.86,d),rot=Math.atan((surf(cx+20)-surf(cx-20))/40)*(1-r*.15)+d*.13*sin(i*9+r*4)
  group(q,cx,cy-(r===0?d*11*abs(sin(i*7)):0),1,()=>{
   const A=hexmix(['#ffdc98','#ffbe79','#ff9d66','#fb7d61'][r],['#d3b3a6','#bb8c8c','#a56b7c','#95506d'][r],d)
   const B=hexmix(['#ffad68','#ff8f5d','#f3705c','#dd5562'][r],['#a17887','#8f5f78','#7f4669','#6e355f'][r],d)
   box(q,-w/2,-h/2,w,h,mix(20,9,d),B);box(q,-w/2,-h/2,w,h*.76,mix(18,8,d),A)
   box(q,-w/2+15,-h/2+6,w*.44,6,3,d>.5?'#ffffff33':'#fff3c8')
   if(d>.35){q.globalAlpha=sat((d-.35)*2);path(q,'M'+(-w*.1)+' '+(-h/2)+'l9 14l-13 10l11 '+h*.42,null,'#431639',5);q.globalAlpha=1}
  },rot)
 }
}
function deep(q,t){
 box(q,-700,1010,2500,1500,0,grad(q,0,1000,0,1900,'#e2505f','#8b2269','#3c1562','#1a0d43'))
 const wave=x=>1236+42*sin(x*.021)+10*sin(x*.05)
 for(let r=0;r<5;r++)for(let i=-6;i<20;i++){
  const x=i*92+(r%2)*46,y=1034+r*55+6*sin(i*3+r);if(abs(x-PX)<canal(y)+42)continue
  oval(q,x,y,46,29,['#ff7a63','#f3606a','#d94a70','#b43976','#8f2e78'][r]);oval(q,x-4,y-6,38,20,['#ff9272','#fb7474','#e65c79','#c5487f','#a13a82'][r])
  oval(q,x+3,y,13,9,'#7a1f5f99')
 }
 const pts=[];for(let x=-600;x<1700;x+=24)pts.push(x+' '+wave(x))
 path(q,'M'+pts.join('L')+'V2700H-600Z',grad(q,0,1230,0,1800,'#6a2280','#371866','#170c40'))
 path(q,'M'+pts.join('L'),null,'#ff9ac0',9)
 const r=rng(9)
 for(let i=0;i<34;i++){const x=r()*2200-600,y=1330+r()*620,l=120+r()*190,b=30*sin(i*4);path(q,'M'+x+' '+y+'q'+l*.3+' '+(-34+b)+' '+l*.55+' '+b+'t'+l*.5+' '+b*.4,null,i%2?'#a34fb455':'#5f55c455',9+r()*9)}
 for(const s of [-1,1]){
  const X=PX+s*395,d='M'+X+' 2700C'+(X+s*30)+' 1700 '+(X-s*70)+' 1500 '+(X-s*8)+' 1355C'+(X+s*42)+' 1296 '+(X+s*92)+' 1360 '+(X+s*62)+' 1470C'+(X+s*20)+' 1620 '+(X+s*120)+' 1800 '+(X+s*92)+' 2700'
  path(q,d,null,'#4a0f4c',35);path(q,d,null,'#f0405e',24);path(q,d,null,'#ff8f7c',6)
 }
}
function follicle(q,t,o){
 const d=canalPath()
 const side=s=>{let p=[];for(let y=surf(PX+s*88)-6;y<=1610;y+=22)p.push((PX+s*(canal(y)+(y<900?10*step(900,820,y):0)))+' '+y);return 'M'+p.join('L')+'Q'+(PX+s*50)+' 1690 '+PX+' 1694'}
 q.lineCap='round';for(const [c,w] of [['#4a1040',40],['#ff8f7f',24]])for(const s of [-1,1])path(q,side(s),null,c,w)
 path(q,d,grad(q,PX-60,0,PX+60,0,'#1f0933','#4e174f','#2b0b3a'))
 // duct
 path(q,'M'+(PX+30)+' 1330Q'+(PX+90)+' 1330 '+(PX+140)+' 1372',null,'#5d1747',58);path(q,'M'+(PX+30)+' 1330Q'+(PX+90)+' 1330 '+(PX+140)+' 1372',null,'#ff9d34',36)
 path(q,'M'+(PX-30)+' 1400Q'+(PX-70)+' 1402 '+(PX-110)+' 1430',null,'#5d1747',44);path(q,'M'+(PX-30)+' 1400Q'+(PX-70)+' 1402 '+(PX-110)+' 1430',null,'#ff9d34',26)
 if(o.level<1500){
  const clip=path(q,d,null);q.save();q.clip(clip)
  const y=o.level,pts=[];for(let x=PX-100;x<=PX+100;x+=10)pts.push(x+' '+(y+9*sin(x*.06+t*11)))
  path(q,'M'+pts.join('L')+'V1500H'+(PX-100)+'Z',grad(q,PX-50,0,PX+50,0,'#f0762a','#ffc63d','#ffe98a','#ff9d2e'))
  for(let i=0;i<14;i++){const u=((i*.137+t*1.5)%1),yy=mix(1470,y+12,u);circle(q,PX+26*sin(i*5+t*3),yy,5+i%4*3,'#fff6bbb5')}
  q.restore()
 }
 gland(q,PX+232,1440,1,t,o.press,1);gland(q,PX-196,1490,.66,t,o.press*.8,-1)
 path(q,'M'+(PX-15)+' 1600C'+(PX-15)+' 1300 '+(PX-14)+' 1050 '+(PX-2)+' 870C'+(PX+10)+' 700 '+(PX+50)+' 560 '+(PX+128)+' 452C'+(PX+70)+' 580 '+(PX+36)+' 700 '+(PX+27)+' 880C'+(PX+16)+' 1050 '+(PX+16)+' 1300 '+(PX+16)+' 1600Z',grad(q,PX-16,0,PX+22,0,'#1c0d38','#3b2163','#8258b4'))
 oval(q,PX,1604,42,50,'#4a2670');oval(q,PX-8,1594,24,28,'#7a49a4')
}
function oilOn(q,t,w,k){
 if(w<=4)return
 const top=[],bot=[]
 for(let x=PX-w;x<=PX+w;x+=14){const e=sqrt(Math.max(0,1-((x-PX)/w)**2)),dome=58*Math.exp(-(((x-PX)/95)**2))*k
  top.push([x,surf(x)-(26*e**.6+dome)-4*sin(x*.03-t*6)*e]);bot.push([x,surf(x)+8])}
 path(q,'M'+top.map(p=>p.join(' ')).join('L')+'L'+bot.reverse().map(p=>p.join(' ')).join('L')+'Z',grad(q,0,745,0,890,'#fff3a0','#ffc93d','#f98a27'))
 stroke(q,top.slice(1,-1),'#fffbd2',7)
 for(let i=0;i<7;i++){const x=PX-w*.8+i*w*.27;oval(q,x,surf(x)-13,26,5,'#ffffffb8')}
}
const lump=(q,x,y,r,a)=>group(q,x,y,r,()=>{path(q,'M-1 .1L-.55 -.8L.2 -1L.95 -.35L.8 .6L.05 1L-.75 .75Z','#4b2b33');path(q,'M-.7 0L-.35 -.6L.25 -.72L.1 -.1Z','#8a5a4b')},a)
export function skinCam(t,harsh){
 const k=(...a)=>{for(let i=1;i<a.length;i++)if(t<a[i][0]){const u=step(a[i-1][0],a[i][0],t);return a[i-1][1].map((v,j)=>mix(v,a[i][1][j],u))}return a.at(-1)[1]}
 const c=t<=0?[540,830,1]:harsh
  ?k([9.4,[540,850,1.5]],[10.5,[500,900,1]],[13.05,[600,915,1.05]],[13.95,[660,1330,1.28]],[14.32,[650,1310,1.3]],[15.0,[560,960,1.16]],[15.9,[540,850,1.5]])
  :k([27.7,[540,900,.95]],[29.5,[590,900,1.04]],[31,[540,860,1.2]],[31.8,[540,840,1.6]])
 return {x:c[0],y:c[1]+4*sin(t*2.1),z:c[2],r:.012*sin(t*1.3)}
}
export function skin(q,t,harsh=true){
 const cam=skinCam(t,harsh)
 q.save();q.translate(540,960);q.rotate(cam.r);q.scale(cam.z,cam.z);q.translate(-cam.x,-cam.y)
 air(q,t,cam)
 const front=harsh?mix(-420,1950,step(9.6,13.8,t)):mix(-420,2700,step(27.4,30.5,t))
 const dry=harsh?x=>step(-20,330,front-x-210):()=>0
 deep(q,t);cells(q,t,dry)
 const beat=(a)=>arc(a,a+.3,t)
 const press=harsh?Math.max(beat(13.78),beat(14.12),beat(14.46),.5*beat(14.85)):.12+.1*sin(t*3)
 const level=harsh?mix(1560,840,step(13.95,14.85,t)):mix(880,1290,step(28.6,29.6,t))
 follicle(q,t,{press,level})
 // torn lips of the pore
 if(harsh){
  film(q,t,front-150)
  oilOn(q,t,mix(0,760,step(14.72,15.75,t))+(t>14.72?30:0),step(14.7,14.95,t))
  // strips of the layer carried away
  const r=rng(31)
  for(let i=0;i<74;i++){
   const x0=-300+i*24,t0=9.6+4.2*inv((x0+150+420)/2370),a=t-t0-.02*r(),vx=120+r()*300,vy=430+r()*430,s=.7+r()
   if(a<0||a>1.2)continue
   const x=x0+vx*a,y=surf(x0)-30-vy*a+130*a*a
   q.globalAlpha=1-step(.65,1.2,a)
   if(i%3)drop(q,x,y,(13+9*s)*(1-.4*a),'#37d8ee',.6+a*2)
   else group(q,x,y,s,()=>{path(q,'M-46 4Q-20 -22 12 -8T52 -6Q30 22 0 14T-46 4Z','#7df3f5','#f0ffff',5)},a*4+i)
   q.globalAlpha=1
  }
  if(front<1900&&front>-400){
   suds(q,t,front,'harsh',5)
   for(let i=0;i<13;i++){const x=front-250+i*31+10*sin(t*9+i),y=surf(x)-64-(i*47%120)-14*sin(t*8+i*2);molecule(q,x,y,.5*sin(i*3)+.35*sin(t*7+i),1.05,['#ff5b52','#ffcf4a'])}
  }
 }else{
  const gone=step(0,1,(front-PX)/700)
  film(q,t,-900,.4+.9*step(29.7,30.6,t))
  if(front<1500){q.save();q.beginPath();q.rect(front-120,300,3000,700);q.clip();oilOn(q,t,700,.55);q.restore()}
  const r=rng(12)
  for(let i=0;i<30;i++){
   const x0=60+i*34+14*sin(i*9),R=11+17*r(),hit=front-100-x0,u=sat(hit/520)
   if(hit<0)lump(q,x0,surf(x0)-44-R*.4,R,i)
   else{
    const x=x0+hit*(.62+.22*abs(sin(i*2.3))),y=surf(x0)-50-R-(90+150*abs(cos(i*1.7)))*step(0,1,u)-60*abs(sin(i))-12*sin(t*5+i)
    if(x>1500)continue
    r;L2.push([x,y,R,i])
   }
  }
  if(front<2650)suds(q,t,front,'mild',8)
  for(const [x,y,R,i] of L2.splice(0)){circle(q,x,y,R+24,'#dffbff99','#ffffff',5);lump(q,x,y,R,i+t*2);oval(q,x-R*.7,y-R*.9,9,5,white,null,0,-.6)}
  const s=step(29.7,30.3,t)
  if(s>0)for(let i=0;i<9;i++){const x=70+i*118,p=(t*.8+i*.37)%1;if(abs(x-PX)<100)continue
   q.globalAlpha=s*sin(PI*p);drop(q,x,surf(x)+10+150*p,17,'#35d6f2');spark(q,x+40,surf(x)-60-30*sin(i),15*s,white,t);q.globalAlpha=1}
 }
 q.restore()
 return cam
}
const L2=[]
const inv=u=>{let a=0,b=1;for(let i=0;i<16;i++){const m=(a+b)/2;m*m*(3-2*m)<u?a=m:b=m}return a} // inverse smoothstep
