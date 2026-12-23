// Liquids and creams. A pour is a rope with a real cross-section: it swells at the mouth, thins as it falls,
// coils where it lands, and pinches off. The puddle owns the volume that has arrived.
import {sin,cos,PI,abs,tau,sat,mix,step,rng,group,grad,path,oval,circle,stroke,spark} from './lab.js'
const hyp=Math.hypot
export function rope(q,at,half,n=34){ // outline of a tube of varying width around a centre line
 const L=[],R=[];for(let i=0;i<=n;i++){const s=i/n,[x,y]=at(s),[a,b]=at(Math.max(0,s-.01)),[c,d]=at(Math.min(1,s+.01)),l=hyp(c-a,d-b)||1,w=half(s),nx=-(d-b)/l,ny=(c-a)/l;L.push([x+nx*w,y+ny*w]);R.push([x-nx*w,y-ny*w])}
 q.beginPath();[...L,...R.reverse()].forEach(p=>q.lineTo(...p));q.closePath()
}
const line=(q,at,off,a,b,c,w)=>{const p=[];for(let i=0;i<=18;i++){const s=mix(a,b,i/18),[x,y]=at(s);p.push([x+off(s),y])}stroke(q,p,c,w)}
// ---------- the cupped hand: palm up, wrist to screen right, four fingers curled up, thumb along the near rim
const S='#c9553f',C='#ffb26e',F='#ffc487',D='#f0935a'
const curve=(q,p,c,w)=>{q.strokeStyle=c;q.lineWidth=w;q.lineCap=q.lineJoin='round';q.beginPath();q.moveTo(...p[0]);q.bezierCurveTo(...p[1],...p[2],...p[3]);q.stroke()}
export function cupBack(q){
 const fingers=[[[20,-26],[-54,-34],[-96,-32],[-112,-72]],[[14,-14],[-66,-20],[-122,-14],[-142,-64]],[[10,0],[-72,-2],[-140,8],[-162,-46]],[[10,18],[-66,20],[-134,30],[-160,-18]]]
 fingers.forEach((p,i)=>{const w=[32,37,40,40][i];curve(q,p,S,w+9);curve(q,p,i%2?C:F,w);const t=p[3];oval(q,t[0]+3,t[1]+3,w*.24,w*.32,'#ffdcb4',null,0,-.35);curve(q,p.map(([x,y])=>[x+4,y+w*.26]),'#e98a5480',w*.24)})
 const palm='M212 -28Q150 -58 74 -50Q-4 -48 -34 -20Q-60 10 -34 44Q16 88 104 84Q172 80 212 74Z'
 path(q,palm,null,S,9);path(q,palm,grad(q,-40,0,210,40,F,C,'#f59c5c'))
 path(q,'M-26 -4Q30 -36 104 -30Q152 -24 146 4Q120 42 50 42Q-22 36 -26 -4Z',grad(q,0,-34,0,44,'#d9774a',D))
}
export function cupFront(q){ // near rim and thumb close the bowl in front of whatever it holds
 path(q,'M-46 20Q-30 38 34 42Q112 42 152 6Q180 34 176 72Q110 92 50 80Q-34 70 -46 20Z',grad(q,0,24,0,88,C,'#f2955a'))
 const p=[[150,56],[104,78],[52,74],[6,44]];curve(q,p,S,49);curve(q,p,F,40);oval(q,12,46,9,13,'#ffdcb4',null,0,-1);curve(q,p.map(([x,y])=>[x+2,y+13]),'#e98a5490',9)
 curve(q,[[172,30],[182,40],[186,54],[182,66]],'#d9774a',5)
}
// ---------- shampoo: clear, heavy, golden
const EDGE='#a86f0c'
export function puddle(q,vol,t,flow,since){ // local to the bowl, origin at its centre
 if(vol<=0)return
 const v=Math.sqrt(vol),wob=since<1?1+.05*Math.exp(-since*5)*sin(since*30):1,rx=86*v*wob,h=(16+22*vol)/wob
 oval(q,2,8,rx*1.22,30*v+6,'#ffd63a4d')                                      // light thrown through the liquid onto skin
 const d='M'+-rx+' 6C'+-rx*.98+' '+-h+' '+-rx*.45+' '+-h*1.12+' 0 '+-h*1.12+'C'+rx*.5+' '+-h*1.12+' '+rx*.98+' '+-h+' '+rx+' 6C'+rx*.8+' 32 '+-rx*.8+' 32 '+-rx+' 6Z'
 path(q,d,null,EDGE,9);const p=path(q,d,grad(q,0,-h*1.1,0,30,'#ffe65a','#ffc61c','#f2a20c'))
 q.save();q.clip(p)
 oval(q,rx*.18,20,rx*.72,13,'#fff3a0c0');oval(q,-rx*.1,-h*.1,rx*.8,h*.5,'#fff07a55')
 if(flow>0)for(let i=0;i<3;i++){const u=(t*2.3+i/3)%1;q.globalAlpha=flow*(1-u)*.9;oval(q,0,-h*.62,10+rx*.95*u,(10+rx*.95*u)*.27,null,'#fffbd0',5*(1-u)+1.5);q.globalAlpha=1}
 const r=rng(9);for(let i=0;i<7;i++){const x=(r()*2-1)*rx*.7,y=mix(18,-h*.7,(r()+t*.35)%1),R=2.5+4*r();circle(q,x,y,R,null,'#fffbdcc8',2)}
 q.restore()
 stroke(q,[[-rx*.72,-h*.44],[-rx*.55,-h*.74],[-rx*.28,-h*.9]],'#ffffffee',8*v);circle(q,-rx*.08,-h*.93,4*v,'#fff')
 stroke(q,[[rx*.82,2],[rx*.7,14],[rx*.46,22]],'#fff6b8b0',5)
}
export function pour(q,t,a,b,dir,T){ // a mouth, b surface; T = {open, land, close, off}
 const {open,land,close,off}=T;if(t<open||t>off+.06)return
 const y=u=>u*u*.55+u*.45,sway=s=>t>land?10*sat((s-.55)/.45)**2*sin(t*36-s*7):0
 const at=s=>{const u=1-s;return [u*u*a[0]+2*u*s*(a[0]+dir[0]*46)+s*s*b[0]+sway(s),u*u*a[1]+2*u*s*(a[1]+dir[1]*30+8)+s*s*b[1]]}
 const head=t<land?y(sat((t-open-.1)/(land-open-.1))):1,tail=t<close?0:y(sat((t-close)/(off-close)))
 const swell=step(open,open+.1,t),shut=step(close-.04,close+.1,t)
 if(head>tail+.02&&t>open+.1){
  const sub=s=>at(mix(tail,head,s)),half=s=>{const g=mix(tail,head,s);let w=mix(17,9.5,Math.sqrt(g))*(1+.07*sin(g*17-t*40))
   if(t<land)w=mix(w*mix(1,.62,head),20,Math.exp(-((((1-s)*hyp(b[0]-a[0],b[1]-a[1])*head-16)/17)**2)))*Math.sqrt(sat((1-s)*14))
   else w+=11*Math.exp(-(1-s)*16)
   if(tail>0)w*=sat(s*2.2)**.8*mix(1,.72,tail)+.02
   return Math.max(.6,w)}
  rope(q,sub,half);q.strokeStyle=EDGE;q.lineWidth=8;q.lineJoin='round';q.stroke()
  const [x0]=at(.6);q.fillStyle=grad(q,x0-16,0,x0+18,0,'#fff08a','#ffd42a','#f3a60f');q.fill()
  line(q,sub,s=>-half(s)*.38,.06,.9,'#fffef0e0',4.5);line(q,sub,s=>half(s)*.52,.12,.86,'#fff2a0a0',2.5)
  if(t>land&&t<off)for(let i=0;i<3;i++){const k=(1-i*.24)*mix(.35,1,sat((t-land)/.16)),x=b[0]+7*sin(t*36+i*1.9),yy=b[1]+3-i*8;oval(q,x,yy,30*k,10*k,EDGE);oval(q,x,yy-1,26*k,7.5*k,i%2?'#ffd42a':'#ffe760');q.beginPath();q.ellipse(x,yy-1,17*k,4*k,0,PI*1.05,PI*1.75);q.strokeStyle='#fffef0';q.lineWidth=3;q.stroke()}
 }
 const bead=t<open+.1?15*swell:shut*mix(13,0,step(close+.08,off+.04,t));if(bead>1){const c=[a[0]+dir[0]*bead*.7,a[1]+dir[1]*bead*.7+bead*.25];circle(q,...c,bead+4,EDGE);circle(q,...c,bead,'#ffd42a');oval(q,c[0]-bead*.3,c[1]-bead*.35,bead*.32,bead*.22,'#fffef0')}
 const u=t-land;if(u>0&&u<.42){const r=rng(5);for(let i=0;i<9;i++){const g=-PI*(.12+.76*i/8),s=300+330*r(),x=b[0]+cos(g)*s*u*1.35,yy=b[1]+sin(g)*s*u*1.5+1500*u*u,R=(4+5*r())*(1-u/.42)*sat(u/.07);if(u<.03)continue;circle(q,x,yy,R+2,EDGE);circle(q,x,yy,R,'#ffdf45')}}
}
// ---------- cleanser cream: opaque, soft, keeps the shape it was squeezed in
const TIER=[[90,25,2],[68,22,-26],[46,18,-51],[25,14,-72]],LIP='#94a6cc'
export const creamTop=p=>{const f=sat(p)*4,i=Math.min(3,Math.floor(f));return TIER[i][2]-TIER[i][1]*.9}
export function cream(q,p,t,hit=0,marks=[],tip=0){ // p fills the coils from the bottom; marks = [colour, strength]
 if(p<=0)return
 const jig=.05*hit*sin(t*34),lean=.03*sin(t*2.2)+jig
 q.save();q.transform(1+.07*hit,0,-lean,1-.10*hit,0,0)
 oval(q,6,17,104*Math.min(1,p*3),20,'#b0583c66')
 const f=sat(p)*4
 TIER.forEach(([rx,ry,y],i)=>{
  const g=sat(f-i);if(g<=0)return
  const a=mix(.35,1,step(0,1,g)),X=rx*a,Y=ry*mix(.7,1,g),cx=(1-g)*rx*.45*sin(f*tau)
  oval(q,cx,y,X+4,Y+4,LIP);oval(q,cx,y,X,Y,grad(q,cx-X,0,cx+X,0,'#ffffff','#fffefa','#f1f1fa','#cdd5ec'))
  q.save();q.beginPath();q.ellipse(cx,y,X,Y,0,0,tau);q.clip()
  oval(q,cx+X*.12,y+Y*.95,X*.95,Y*.55,'#8fabd366')                             // each coil shades the one below
  for(let j=-3;j<=3;j++){const m=marks.find((_,k)=>(j+7+i)%4===k%4),x=cx+j*X*.33;path(q,'M'+(x-X*.10)+' '+(y+Y)+'Q'+(x+X*.02)+' '+(y+Y*.1)+' '+(x+X*.24)+' '+(y-Y),null,'#a9b5d64a',6);if(m&&m[1]>0){q.globalAlpha=m[1];path(q,'M'+(x-X*.02)+' '+(y+Y)+'Q'+(x+X*.10)+' '+(y+Y*.1)+' '+(x+X*.32)+' '+(y-Y),null,m[0],9);q.globalAlpha=1}}
  q.restore()
  stroke(q,[[cx-X*.78,y-Y*.18],[cx-X*.6,y-Y*.55],[cx-X*.34,y-Y*.76]],'#ffffff',7)
 })
 if(tip>0){const h=44*tip,w=19;const d='M'+-w+' -78Q'+-w*.8+' '+(-84-h*.45)+' '+(2+6*tip)+' '+(-84-h)+'Q'+(12+14*tip)+' '+(-90-h)+' '+(18+12*tip)+' '+(-78-h*.82)+'Q'+(8+6*tip)+' '+(-80-h*.5)+' '+w+' -76Q0 -62 '+-w+' -78Z';path(q,d,null,LIP,9);path(q,d,grad(q,-w,0,w+12,0,'#ffffff','#fdfcfb','#cfd7ee'));stroke(q,[[-9,-84],[-5,-86-h*.4],[2,-86-h*.75]],'#ffffff',5)}
 q.restore()
}
export function squeeze(q,t,a,b,T){ // cream ribbon from mouth a to pile top b
 const {open,land,close,off}=T;if(t<open||t>off+.1)return
 const head=t<land?sat((t-open)/(land-open)):1,snap=sat((t-close)/(off-close))
 const sway=s=>t>land&&t<close?13*s*s*sin((t-land)*27):0,at=s=>[mix(a[0],b[0],s)+sway(s),mix(a[1],b[1]+6,s)]
 const draw=(s0,s1,half)=>{const sub=s=>at(mix(s0,s1,s));rope(q,sub,half,22);q.strokeStyle=LIP;q.lineWidth=8;q.lineJoin='round';q.stroke();const x=at((s0+s1)/2)[0];q.fillStyle=grad(q,x-17,0,x+17,0,'#ffffff','#fdfcfb','#cdd5ec');q.fill()
  q.save();q.clip();const len=(b[1]-a[1]);for(let i=-2;i<9;i++){const y=a[1]+((i*24+t*210)%216)-10;stroke(q,[[x-26,y+15],[x+26,y-13]],'#a9b5d650',6)}line(q,sub,s=>-half(s)*.45,.02,.98,'#ffffff',5);q.restore()}
 if(snap<=0)draw(0,head,s=>17*(t<land?Math.sqrt(sat((1-s)*5+.02)):1+.28*Math.exp(-(1-s)*9)))
 else if(snap<1){const n=.5,g=1-snap;draw(0,mix(.5,.12,snap),s=>Math.max(1,17*(1-s)**mix(.35,1,snap)*g+3*(1-s)));draw(mix(.5,.8,snap),1,s=>Math.max(1,17*s**mix(.35,.9,snap)))}
 if(t>=close){const r=9*(1-.3*snap);oval(q,a[0],a[1]+3,r+4,r+3,LIP);oval(q,a[0],a[1]+3,r,r-1,'#ffffff')}
}
export function creamHit(q,x,y,v,c){ // an ingredient plops in: soft crown and coloured dots
 if(v<0||v>.5)return;const r=rng(23),e=v/.5
 for(let i=0;i<9;i++){const g=-PI*(.1+.8*i/8),s=170+130*r(),X=x+cos(g)*s*v*1.5,Y=y+sin(g)*s*v*2+760*v*v,R=(6+7*r())*(1-e);circle(q,X,Y,R+3,LIP);circle(q,X,Y,R,i%2?'#ffffff':c)}
 q.globalAlpha=1-e;oval(q,x,y+20,40+110*e,(40+110*e)*.26,null,c,9*(1-e)+2);q.globalAlpha=1
}
