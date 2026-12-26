import {solve,upperArm,wholeArm,drawHand,wristPoint,HAND,hull} from './arm.js'
import {LOOKS,wrapTorso,lashes,lips,pearl} from './cast.js'
import {white,mint,orange,sin,cos,mix,step,group,grad,path,oval,circle,stroke,spark} from './lab.js'


// Rig in face-relative units. A held object supplies its own stage-space wrist targets.
import {complexion} from './lab.js'
const deep='#271849',{skin,cheek,sun}=complexion
export const cast={
 suit:{coat:'#f3f1fb',shade:'#8d86bd',light:'#ffffff',shirt:'#ffffff',trim:'#c9c4e4',fold:'#a9a3d077',hair:'#392457',glint:'#74457a'},
 polo:{coat:'#1fa58f',shade:'#0d5560',light:'#7af0cf',shirt:'#fff2d4',trim:'#ffb03d',short:1,hair:'#392457',glint:'#74457a'},
 client:{coat:'#37458f',shade:'#1a1f52',light:'#7f92e8',shirt:'#ffffff',trim:'#c9c4e4',fold:'#1a1f5277',hair:'#392457',glint:'#74457a'},
 robe:{coat:'#fff0d6',shade:'#a8688f',light:'#fffdf0',shirt:'#ff7a45',trim:'#ffd36a',hair:'#392457',glint:'#74457a'},
 amber:{coat:'#ff8238',shade:'#bf3b47',light:'#ffca43',shirt:'#155381',trim:'#62f3dc',hair:'#392457',glint:'#74457a'},
 marine:{coat:'#27c9b4',shade:'#235283',light:'#7af9ca',shirt:'#352051',trim:'#ffd44e',hair:'#302451',glint:'#68468a'},
 berry:{coat:'#ff5274',shade:'#833863',light:'#ffa75e',shirt:'#483078',trim:'#b8f9e0',hair:'#551e51',glint:'#b14766'}
}
export function transform(x,y,k,a,X,Y){
 return [x+k*(X*cos(a)-Y*sin(a)),y+k*(X*sin(a)+Y*cos(a))]
}
// Vị trí khớp vai duy nhất cho cả IK, vung tay, tiếp xúc và điểm gắn ở cổ tay.
// chest là độ xoay có dấu. Vai gần thấp hơn một chút, hai vai xích vào giữa.
export const narrowSh=(yaw,s)=>1-Math.abs(yaw)*(s*yaw>0?.3:.1)
export function shoulder({lean=0,yaw=0,chest=0,look},s){
 const d=(LOOKS[look]?.sh||191)*(narrowSh(yaw,s)-.255*Math.abs(chest))
 return transform(0,0,1,lean,s*d,324-13*s*chest)
}
function hair(q,p,wave,style){
 const shape='M-195 31Q-237 30 -245 -48Q-280 -91 -238 -143Q-254 -152 -275 -178Q-214 -169 -188 -216Q-150 -272 -79 -265Q-63 -299 -10 -306L-28 -281Q29 -325 109 -278Q166 -278 190 -216Q254 -205 253 -146Q252 -98 213 -80L228 -58Q199 -68 171 -88Q153 -113 150 -137Q133 -83 63 -79L83 -106Q33 -60 -47 -70Q-9 -84 -17 -119Q-46 -79 -107 -92Q-102 -70 -151 -52L-166 39Z'
 group(q,0,-5,1,()=>{
  path(q,shape,grad(q,-110,-280,17,-58,p.glint,p.hair,deep))
  path(q,'M-242 -144Q-197 -137 -158 -185Q-102 -249 -31 -220Q0 -254 63 -243Q135 -226 150 -184Q183 -207 212 -163Q219 -141 208 -114Q258 -148 223 -188Q208 -204 178 -205Q166 -268 106 -270Q59 -297 4 -279Q-26 -269 -54 -243Q-107 -268 -161 -224Q-199 -175 -242 -144Z','#fa789353')
  path(q,'M-117 -132Q-84 -176 -32 -176Q58 -158 110 -200Q104 -155 41 -139Q-24 -127 -36 -140Q-78 -144 -117 -132Z',p.glint)
  path(q,'M-82 -263Q-137 -258 -154 -211Q-108 -258 -28 -230Q-17 -265 39 -283Q-1 -285 -37 -265L-10 -306Q-58 -300 -82 -263Z','#af537d')
  path(q,'M9 -285Q55 -317 108 -278Q170 -279 190 -216Q254 -205 253 -146Q250 -121 236 -112Q249 -191 176 -191Q156 -249 105 -253Q73 -288 9 -285Z','#ffb055')
  path(q,'M118 -274Q168 -269 190 -214Q248 -202 253 -148Q239 -187 181 -201Q156 -256 118 -274Z','#fff693')
  path(q,'M-243 -148Q-268 -106 -242 -60Q-226 -90 -219 -113Z','#935eba')
  path(q,'M-122 -218Q-93 -234 -71 -226M-193 -171L-174 -191',null,'#de7597',9)
  if(style==='clip'){
   for(let i=0;i<2;i++)stroke(q,[[123+i*21,-148-i*4],[166+i*20,-111-i*4]],i?orange:mint,13)
  }
 },wave)
}
const JAW='M-202 -64C-195 -179 -116 -201 2 -203C159 -203 205 -130 211 -4C226 118 128 196 14 212C-132 210 -214 126 -202 -64Z'
export function face(q,p,t,{dx=0,dy=.2,turn=0,nod=0,tilt=0,startle=0,joy=0,frown=0,close=0,style='tuft',wave=0,over,after,smirk=0,sway=0,headYaw=0}={}){
 const {depth,width,u,v}=facePose({turn,nod,headYaw})
 group(q,0,0,1,()=>{
  if(depth)q.scale(width,1)
  if(style==='clip'){
   oval(q,0,3,252,257,p.hair)
   circle(q,-114,-229,121,p.glint);circle(q,-113,-211,113,p.hair)
   path(q,'M-195 -254Q-130 -315 -53 -280',null,'#d77891',13)
   path(q,'M-164 -220L-46 -230',null,mint,24)
  }
  if(p.back)group(q,-65*headYaw,0,1,()=>p.back(q,p,sway))
  oval(q,-5,-46,222,p.cap?p.cap():219,deep)
  if(!p.ear)for(let s of [-1,1]){
   q.save()
   if(depth){q.translate(-32*headYaw,0);q.globalAlpha*=1-step(.08,.95,s*headYaw)}
   oval(q,s*196,37,52,63,s>0?sun:'#e76558')
   oval(q,s*198,40,39,45,s>0?skin:cheek)
   path(q,'M'+(s*218)+' 33 q'+(-s*18)+' -19 '+(-s*23)+' 8',null,'#de574f',9)
   q.restore()
  }
  if(p.pearl)group(q,-32*headYaw,0,1,()=>{q.globalAlpha*=1-step(.08,.95,headYaw);pearl(q,1)})
  q.save()
  if(depth){q.translate(26*headYaw,0);q.scale(1-.075*depth,1)}
  const d='M-204 -64C-197 -179 -116 -201 2 -203C159 -203 207 -130 214 1C234 132 135 203 19 211C-142 216 -220 137 -204 -64Z'
  const mask=path(q,p.fem?JAW:d,grad(q,-198,58,196,-31,...complexion.face))
  q.save();q.clip(mask)
  path(q,'M-248 -113L-97 -133Q-194 10 -117 113Q-53 197 72 173Q190 158 213 80L234 252H-274Z',complexion.shade)
  if(!p.fem&&!p.front)path(q,'M-218 -155Q-179 -58 -120 -60Q-81 -42 -47 -76Q-38 -62 -67 -43Q31 -21 83 -71Q143 -62 166 -110L175 -182Z','#bd364643')
  path(q,'M160 -142Q207 -12 194 57Q181 126 132 168Q243 139 244 -20L234 -211Z','#fff099')
  q.restore()
  q.restore()
  group(q,u,v,1,()=>{
   const shut=Math.max(close,Math.max(0,cos(t*3.31+.383))**113)
   for(let s of [-1,1]){
    const far=Math.max(0,s*headYaw),x=s*(84-8*depth-13*far)+3*turn,y=11+6*nod-3*far,r=1+.137*startle
    const blush=s*(131-28*far)
    oval(q,blush,73,39-19*far,18,complexion.blush,null,0,s*.137)
    if(!p.fem)for(let n=0;n<3;n++)circle(q,blush+s*(n-1)*(13-4*far),66-(n%2)*7,3.6,'#d84b48')
    group(q,x,y,r,()=>{
     if(far)q.scale(1-.31*far,1-.06*far)
     if(shut<.88){
      const h=(1-shut)*(49+9*startle-10*joy)
      oval(q,0,0,49,h+3,'#b73a533c')
      oval(q,0,0,48,h,'#fffcdd')
      q.save();q.clip()
      const xx=dx*23-s*3,yy=dy*21
      oval(q,xx,yy,24,31,'#854069');oval(q,xx,yy-3,23,28,deep);circle(q,xx+7,yy-13,8,white)
      circle(q,xx-9,yy+9,4,'#87c8e5');q.restore()
      path(q,'M-42 '+(-h*.41)+'Q-3 '+(-h*1.55)+' 39 '+(-h*.54),null,deep,6)
      if(p.fem)lashes(q,s,h)
     }else{
      const bend=joy>.3?-32:25
      path(q,'M-36 3Q0 '+bend+' 36 0',null,deep,11)
      if(p.fem)lashes(q,s,0,1)
     }
     group(q,0,-73-(p.fem?13:24)*startle+13*frown,1,()=>{
      path(q,p.fem?'M-34 4Q-4 -24 34 1':'M-35 2 Q0 -18 34 3',null,p.fem?p.hair:deep,p.fem?10:15)
     },s*(.39*frown-.06+.075*sin(t*2)))
    })
   }
   oval(q,3+9*turn+18*headYaw,65,19,11,'#e96c50');oval(q,11+9*turn+18*headYaw,58,9,5,'#ffdc92')
   group(q,...MOUTH,1,()=>{
    if(depth)q.scale(1-.16*depth,1)
    if(startle>.45){
     oval(q,0,3,17+10*startle,13+23*startle,'#651c40')
     oval(q,0,13+12*startle,13,7,'#f35967')
    }else if(joy>.54){
     path(q,'M-52 -7Q0 1 54 -17Q37 44 0 39Q-39 38 -52 -7Z','#672046')
     path(q,'M-46 -6Q0 0 48 -14L41 0Q-3 17 -40 5Z',white)
     path(q,'M-20 31Q-1 13 26 25Q3 46 -20 31Z','#ff5367')
    }else if(!p.fem)path(q,'M-31 3Q0 '+(22-48*frown)+' 34 -2',null,'#762444',9)
    if(p.fem)lips(q,joy,frown,startle)
   },-.075*joy)
  })
  if(p.specs)group(q,u-6*headYaw,v,1-.20*depth,()=>p.specs(q),0,1)
  if(over)group(q,u*.7,v*.7,1,()=>over(q))
  const w=.04*turn+.017*sin(4.2*t)+wave
  group(q,headYaw*15,0,1,()=>{if(p.front)group(q,0,0,1,()=>p.front(q,p,sway),w*.5);else hair(q,p,w,style)})
  p.over?.(q,t)
  if(after)after(q)
 },tilt)
}
function shirt(q,p,o){
 const B='M-244 800L-222 345Q-232 232 -86 198L78 196Q232 226 226 345L252 800Z',sag=o.sag||0
 path(q,B,grad(q,-226,430,226,330,p.shade,'#d5d0ea',p.coat,p.light))
 path(q,'M-66 128H62L72 214L4 268L-72 214Z',grad(q,-60,140,60,240,'#c9485a','#f58a5c','#ffb56f'));path(q,'M-66 150Q0 224 64 150L70 206Q0 250 -72 206Z','#a53a55a0')
 // waistcoat: two fronts over the shirt
 path(q,'M-196 232L-128 206Q-96 330 -8 452V800H-240L-214 420Q-210 300 -196 232Z',grad(q,-230,500,0,420,'#16163f','#29347a','#3a4a9c'))
 path(q,'M192 230L122 204Q96 330 -8 452V800H246L218 420Q210 300 192 230Z',grad(q,0,420,240,330,'#33418f','#4657b0','#6f83dc'))
 path(q,'M-128 206Q-96 330 -8 452L-24 470Q-124 340 -150 216Z','#5b6fd0');path(q,'M122 204Q96 330 -8 452L8 470Q122 340 146 214Z','#8ea1f0')
 for(let i=0;i<4;i++){circle(q,-8,500+i*62,11,'#7a4d12');circle(q,-9,498+i*62,8.5,'#ffd36a')}
 path(q,'M96 470L178 452L182 474L100 492Z','#23296a');path(q,'M108 470l14 -34l16 26l18 -30l12 24Z','#ff5d6c')
 // tie: hangs from the knot, droops with the mood
 group(q,-6,236,1,()=>{path(q,'M-21 4L21 4L40 176L2 226L-38 176Z','#7a0f24');path(q,'M-17 4L19 4L34 172L2 216L-32 172Z',grad(q,-30,0,34,40,'#b3162f','#ff4a55'));for(let i=0;i<3;i++)path(q,'M-28 '+(62+i*46)+'L30 '+(38+i*46)+'V'+(50+i*46)+'L-29 '+(74+i*46)+'Z','#ffd36a')
  path(q,'M-27 -26H25L19 14H-20Z','#ff6a6a','#7a0f24',4)},.05*sin(o.t*2.1)+.34*sag)
 for(const s of [-1,1])path(q,'M'+(-6+s*4)+' 214L'+(-4+s*74)+' 142L'+(-4+s*112)+' 204L'+(-6+s*58)+' 278Z',s>0?'#ffffff':'#e3dff4','#a59fca',4)
}
function polo(q,p,o){
 path(q,'M-244 800L-222 345Q-232 232 -86 198L78 196Q232 226 226 345L252 800Z',grad(q,-226,430,226,330,p.shade,'#148a7d',p.coat,p.light))
 path(q,'M-66 128H62L72 214L4 300L-72 214Z',grad(q,-60,140,60,240,'#c9485a','#f58a5c','#ffb56f'));path(q,'M-66 150Q0 224 64 150L70 206Q0 250 -72 206Z','#a53a55a0')
 path(q,'M-24 262H24V430H-24Z','#13796f');for(let i=0;i<2;i++)circle(q,0,322+i*58,9,'#fff2d4')
 for(const s of [-1,1]){path(q,'M0 268L'+s*76+' 140L'+s*122+' 210L'+s*62+' 292Z',s>0?'#35cdb1':'#17917f','#0d5560',4);stroke(q,[[s*116,214],[s*60,282]],'#ffb03d',7)}
 path(q,'M-232 560Q0 606 238 552L241 606Q0 662 -236 616Z','#fff2d4');path(q,'M-236 616Q0 662 241 606L243 634Q0 690 -238 644Z','#ffb03d')
 circle(q,124,372,19,'#fff2d4');spark(q,124,372,15,'#ffb03d')
}
const BASE={robe,shirt,polo}
function torso(q,p,o){if(p.torso)return typeof p.torso==='string'?BASE[p.torso](q,p,o):wrapTorso(q,p,o);(p===cast.polo?polo:p===cast.robe?robe:p===cast.suit?shirt:jacket)(q,p,o)}
// Xoay áo theo hai mặt phẳng cắt nhau ở sườn. Nẹp áo, cổ và cúc cùng
// dồn về phía đi. Độ lệch ở thắt lưng đi theo hông, ngược với ngực.
function fullTorso(q,p,o){
 const {yaw=0,chest=0,pelvis=0}=o,a=Math.abs(chest),w=p.fem?202:236
 q.scale(1-.12*Math.abs(yaw)-.16*a,1)
 const limit=mix(700,w-8,step(0,.45,a))
 q.beginPath();q.moveTo(-700,-400);q.lineTo(700,-400);q.lineTo(limit,300);q.lineTo(w,560)
 q.bezierCurveTo(p.fem?200:232,690,p.fem?190:216,760,p.fem?178:198,792)
 q.quadraticCurveTo(0,836,p.fem?-178:-198,792)
 q.bezierCurveTo(p.fem?-190:-216,760,p.fem?-200:-232,690,-w,560);q.lineTo(-limit,300);q.closePath();q.clip()
 if(!a)return torso(q,p,o)
 const side=Math.sign(chest),r=p.fem?194:223,fold=-.55*r*side
 const d=.46*r*chest,front=1-.46*a,back=1+.46*a*1.55/.45
 const seam=d+front*fold,shear=.22*r*(pelvis-chest)/460
 q.transform(1,0,shear,1,-324*shear,0)
 for(const [dir,scale] of [[-side,back],[side,front]]){
  q.save();q.beginPath();q.rect(seam-dir,-450,dir*1100,1450);q.clip()
  q.translate(seam-scale*fold,0);q.scale(scale,1);torso(q,p,o);q.restore()
 }
}
function jacket(q,p){
 path(q,'M-224 332Q-312 206 -181 164Q-73 124 127 148Q290 158 235 301Z',p.shade)
 path(q,'M-244 245Q-245 152 -110 155L110 156Q207 142 243 206Q263 245 228 272L94 205L-117 209Z',p.light)
 path(q,'M-236 751L-218 341Q-234 255 -89 221L67 219Q220 229 223 338L253 751Z',grad(q,-218,419,221,314,p.shade,p.coat,p.coat,p.light))
 path(q,'M-127 239L-48 426L-19 749H86L93 387L128 234Z',p.shirt)
 path(q,'M-77 140H69L75 236Q29 286 -52 237Z','#c84846')
 path(q,'M-110 227L-72 204Q-19 292 87 199L120 232Q41 362 -110 227Z',p.trim)
 path(q,'M-205 247L-132 207L-22 362L-18 738H-44L-60 390Z',p.light)
 path(q,'M195 250L133 213L75 375L78 740H60L42 350Z',p.shade)
 path(q,'M-216 353L-116 537L-62 548L-44 738L-233 689Z',p.shade)
 for(let s of [-1,1]){
  stroke(q,[[s*116,300],[s*107,382]],white,8);circle(q,107*s,381,10,deep)
 }
 circle(q,147,467,42,p.shirt);circle(q,147,467,32,null,p.trim,6);spark(q,147,467,23,white,.4)
}
// Palm targets are given in camera space; bones, elbow and hand angle come from arm.js.
// Upper arms sit behind the head; whole arms and hands are returned so props can go between body and arm.
// Vẽ và tính điểm tiếp xúc dùng chung độ xoay, phép chiếu và tâm miệng.
export const MOUTH=[6,113]
export function facePose({turn=0,nod=0,headYaw=0}){
 const depth=Math.abs(headYaw)
 return {depth,width:1-.055*depth,x:turn*15+23*headYaw,y:nod*21,u:turn*27+headYaw*61,v:nod*16}
}
export function actor(q,t,o={}){
 const {x=540,y=600,k=1,lean=0,coat='robe',left,right,chest=0,headYaw=0}=o,p0=LOOKS[o.look]||cast[coat],p=o.hat?{...p0,...(p0.hatHair||{}),over:o.hat,back:p0.hatBack?p0.back:null}:p0,pa=LOOKS[o.armLook]||p,sway=.03*sin(t*2.1)+.05*(o.turn||0)+(o.wave||0),turn=o.turn||0,nod=o.nod||0,tilt=o.tilt||0,arms={}
 for(const [s,opt] of [[-1,left],[1,right]]){
  const A=shoulder(o,s),j=solve(A,[(opt.x-x)/k,(opt.y-y)/k,opt.z||0],s,opt)
  const size=k*1.05*(p.hand||1)*(1+(opt.z||0)/1700),P=transform(j.W[0],j.W[1],1,j.th,0,-HAND)
  const off=opt.grip?transform(0,0,1,j.th,-s*22*opt.grip,0):[0,0],hx=x+k*(P[0]+off[0]),hy=y+k*(P[1]+off[1])
  globalThis.__arm?.push({s,A:j.A,E:j.E,W:j.W,ang:j.th,bend:j.bend,over:j.over,mode:opt.pose[2]>.5?opt.pose[1]:opt.pose[0],
   ...(globalThis.__armScreen?{screen:globalThis.__armScreen(q,x,y,k,j)}:{}),
   ...(opt.anchor?{miss:Math.hypot(hx-opt.anchor[0],hy-opt.anchor[1])}:{})})
  // Tay rảnh phía xa khuất sau áo. Khi với hoặc cầm, chỉ vai nằm sau:
  // cẳng tay và ngón vẫn ở đúng lớp của vật dù kịch bản tự gọi fore()/hand().
  const behind=chest*s>0?step(0,.65,chest*s):0,free=opt.swing??0
  const cloth=behind?{...pa,slim:(pa.slim||1)*(1-.07*behind)}:pa
  const draw=()=>group(q,x,y,k,()=>{
   if(opt.bridge)hull(q,[j.A[0]-s*opt.bridge,j.A[1]+26],62,j.A,74,cloth.coat)
   wholeArm(q,j,cloth,s,skin,opt.wear,opt.slide)
  })
  const hand=part=>drawHand(q,hx,hy,size,s,j.th,opt.pose,part,opt.turn??1)
  if(behind){
   draw()
   if(free===1)hand('all')
  }
  const fore=()=>{
   if(!behind)return draw()
   if(free===1&&behind===1)return
   // Ranh giới từ vai tới khuỷu vuông góc với trục cánh tay.
   const angle=Math.atan2(j.E[1]-j.A[1],j.E[0]-j.A[0])
   const z=mix(-90,mix(115,870,free),behind)
   q.save();q.beginPath()
   group(q,x,y,k,()=>group(q,j.A[0],j.A[1],1,()=>q.rect(z,-1200,1800,2400),angle))
   q.clip();draw();q.restore()
  }
  arms[s<0?'L':'R']={j,behind,upper:()=>{if(!behind)upperArm(q,j,pa,s)},fore,hand:part=>{if(!(behind&&free===1))hand(part)}}
 }
 // toàn thân (body.js): tay xa nằm sau lưng, rồi tới chân, rồi mới tới thân áo; gấu áo bo lại ở hông
 if(o.farArm){const a=arms[o.farArm<0?'L':'R'];a.fore();a.hand('all')}
 group(q,x,y,k,()=>{
  if(p.behind)group(q,turn*15-6*headYaw,nod*21,1-.16*Math.abs(headYaw),()=>p.behind(q,p,sway),tilt*.6,1)
  if(o.below){q.save();q.scale(1/k,1/k);q.translate(-x,-y);o.below();q.restore()}
  group(q,0,0,1,()=>(o.full?fullTorso:torso)(q,p,{...o,t}),lean,1)
  if(o.farArm!==-1)arms.L.upper();if(o.farArm!==1)arms.R.upper()
  const head=facePose(o)
  group(q,head.x,head.y,1,()=>{face(q,p,t,{...o,sway});globalThis.__mat?.push(q.getTransform())},0,1)
 })
 return arms
}
// where the wrist is on stage, without drawing anything
export function wristOn(o,s,opt){const {x,y,k}=o,A=shoulder(o,s),j=solve(A,[(opt.x-x)/k,(opt.y-y)/k,opt.z||0],s,opt),w=wristPoint(j);return {x:x+k*w[0],y:y+k*w[1],a:w[2],k:k*w[3]}}
function robe(q,p){
 path(q,'M-240 800L-214 345Q-228 236 -86 196L78 194Q226 226 220 345L250 800Z',grad(q,-226,430,226,330,p.shade,'#f0cfc0',p.coat,p.light))
 path(q,'M-76 128H70L78 214L22 470L-70 232Z',grad(q,-60,140,60,260,'#c9485a','#f58a5c','#ffb56f'))
 path(q,'M-76 140Q0 226 72 140L74 190Q0 262 -78 200Z','#a53a55a0')
 path(q,'M-128 190L-74 182Q-52 330 34 474L22 560L-30 560Q-128 380 -128 190Z',p.shirt)
 path(q,'M122 188L72 180Q58 330 -34 520L-20 600L36 560Q128 380 122 188Z','#ff9a5c')
 path(q,'M122 188L104 184Q100 350 14 540L36 560Q128 380 122 188Z','#ffc987')
 path(q,'M-218 380Q-150 520 -120 800H-236Z','#8b4d8455')
 path(q,'M-228 560Q0 610 236 552L240 626Q0 684 -234 634Z',p.shirt)
 path(q,'M-228 560Q0 610 236 552L237 570Q0 628 -229 578Z','#ffc987')
 for(let i=0;i<9;i++)stroke(q,[[-190+i*47,700-(i%3)*60],[-182+i*47,716-(i%3)*60]],'#c98aa066',7)
}
