import {ink,white,mint,orange,hot,cyan,navy,sin,cos,PI,tau,abs,sqrt,sat,mix,step,arc,pop,rng,group,shadow,grad,fill,path,box,oval,circle,stroke,glow,fade,txt,capsule,spark,leader,lens,drop,arrow,photo,section,ripple,bubble} from './lab.js'

import {palette,wardrobe,portrait} from './ensemble.js'

// Rig in face-relative units. A held object supplies its own stage-space wrist targets.
const deep='#271849',skin='#ffb26e',cheek='#fc765b',sun='#ffe28c'
export const cast={
 amber:{coat:'#ff8238',shade:'#bf3b47',light:'#ffca43',shirt:'#155381',trim:'#62f3dc',hair:'#392457',glint:'#74457a'},
 marine:{coat:'#27c9b4',shade:'#235283',light:'#7af9ca',shirt:'#352051',trim:'#ffd44e',hair:'#302451',glint:'#68468a'},
 berry:{coat:'#ff5274',shade:'#833863',light:'#ffa75e',shirt:'#483078',trim:'#b8f9e0',hair:'#551e51',glint:'#b14766'}
}
export function transform(x,y,k,a,X,Y){
 return [x+k*(X*cos(a)-Y*sin(a)),y+k*(X*sin(a)+Y*cos(a))]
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
export function face(q,p,t,{dx=0,dy=.2,turn=0,nod=0,tilt=0,startle=0,joy=0,frown=0,close=0,style='tuft',wave=0}={}){
 const u=turn*27,v=nod*16
 group(q,0,0,1,()=>{
  if(style==='clip'){
   oval(q,0,3,252,257,p.hair)
   circle(q,-114,-229,121,p.glint);circle(q,-113,-211,113,p.hair)
   path(q,'M-195 -254Q-130 -315 -53 -280',null,'#d77891',13)
   path(q,'M-164 -220L-46 -230',null,mint,24)
  }
  oval(q,-5,-46,222,219,deep)
  for(let s of [-1,1]){
   oval(q,s*196,37,52,63,s>0?sun:'#e76558')
   oval(q,s*198,40,39,45,s>0?skin:cheek)
   path(q,'M'+(s*218)+' 33 q'+(-s*18)+' -19 '+(-s*23)+' 8',null,'#de574f',9)
  }
  const d='M-204 -64C-197 -179 -116 -201 2 -203C159 -203 207 -130 214 1C234 132 135 203 19 211C-142 216 -220 137 -204 -64Z'
  const mask=path(q,d,grad(q,-198,58,196,-31,'#eb6356','#ff985f','#ffb870','#ffdb89'))
  q.save();q.clip(mask)
  path(q,'M-248 -113L-97 -133Q-194 10 -117 113Q-53 197 72 173Q190 158 213 80L234 252H-274Z','#cf455252')
  path(q,'M-218 -155Q-179 -58 -120 -60Q-81 -42 -47 -76Q-38 -62 -67 -43Q31 -21 83 -71Q143 -62 166 -110L175 -182Z','#bd364643')
  path(q,'M160 -142Q207 -12 194 57Q181 126 132 168Q243 139 244 -20L234 -211Z','#fff099')
  q.restore()
  group(q,u,v,1,()=>{
   const shut=Math.max(close,Math.max(0,cos(t*3.31+.383))**113)
   for(let s of [-1,1]){
    const x=s*84+3*turn,y=11+6*nod,r=1+.137*startle
    oval(q,s*131,73,39,18,'#ff6855b5',null,0,s*.137)
    for(let n=0;n<3;n++)circle(q,s*(118+n*13),66-(n%2)*7,3.6,'#d84b48')
    group(q,x,y,r,()=>{
     if(shut<.88){
      const h=(1-shut)*(49+9*startle-10*joy)
      oval(q,0,0,49,h+3,'#b73a533c')
      oval(q,0,0,48,h,'#fffcdd')
      q.save();q.clip()
      const xx=dx*23-s*3,yy=dy*21
      oval(q,xx,yy,24,31,'#854069');oval(q,xx,yy-3,23,28,deep);circle(q,xx+7,yy-13,8,white)
      circle(q,xx-9,yy+9,4,'#87c8e5');q.restore()
      path(q,'M-42 '+(-h*.41)+'Q-3 '+(-h*1.55)+' 39 '+(-h*.54),null,deep,6)
     }else{
      const bend=joy>.3?-32:25
      path(q,'M-36 3Q0 '+bend+' 36 0',null,deep,11)
     }
     group(q,0,-73-24*startle+13*frown,1,()=>{
      path(q,'M-35 2 Q0 -18 34 3',null,deep,15)
     },s*(.39*frown-.06+.075*sin(t*2)))
    })
   }
   oval(q,3+9*turn,65,19,11,'#e96c50');oval(q,11+9*turn,58,9,5,'#ffdc92')
   group(q,6,113,1,()=>{
    if(startle>.45){
     oval(q,0,3,17+10*startle,13+23*startle,'#651c40')
     oval(q,0,13+12*startle,13,7,'#f35967')
    }else if(joy>.54){
     path(q,'M-52 -7Q0 1 54 -17Q37 44 0 39Q-39 38 -52 -7Z','#672046')
     path(q,'M-46 -6Q0 0 48 -14L41 0Q-3 17 -40 5Z',white)
     path(q,'M-20 31Q-1 13 26 25Q3 46 -20 31Z','#ff5367')
    }else path(q,'M-31 3Q0 '+(22-48*frown)+' 34 -2',null,'#762444',9)
   },-.075*joy)
  })
  hair(q,p,.04*turn+.017*sin(4.2*t)+wave,style)
 },tilt)
}
function torso(q,p){
 if(p.profile)return wardrobe(q,p)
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
export function hand(q,x,y,k,side=1,mode='hold',angle=0,tone=null){
 const skin=tone||'#ffb26e'
 group(q,x,y,k,()=>{
  q.scale(side,1)
  if(mode==='grip'){
   // s=+1 grips the screen-right edge. Fingers curl back into the object.
   const shade=tone?'#102141':'#b6543f'
   oval(q,14,3,45,56,skin,shade,4)
   for(let i=0;i<4;i++){
    const reach=[55,61,56,43][i]
    box(q,-reach,-53+i*24,reach+81,29,15,tone||'#ffc082',shade,3)
   }
   stroke(q,[[31,0],[23,-35],[-6,-45]],shade,34)
   stroke(q,[[31,0],[23,-35],[-6,-45]],skin,28)
   return
  }
  if(mode==='relax'){
   oval(q,0,4,47,59,skin,tone||'#c96548',4)
   for(let i=0;i<3;i++)box(q,-37+22*i,18,25,42-i*4,13,tone||'#ffbb7b',tone||'#c96548',3)
   stroke(q,[[-34,1],[-29,29]],tone||'#ffcd95',22)
   return
  }
  if(mode==='support'){
   path(q,'M-45 20Q-59 -27 -106 -42Q-114 -67 -83 -64L13 -47Q55 -42 52 9L47 29Q0 51 -45 20Z',skin)
   for(let i=0;i<4;i++){
    group(q,-75+i*31,-38+4*abs(i-1.5),1,()=>{
     box(q,-15,-33,33,60,15,'#e5694c')
     box(q,-14,-34,31,51,15,(tone||'#ffc076'))
     oval(q,0,-19,10,8,(tone||'#ffdeb1'))
    },-.15)
   }
   return
  }
  if(mode==='point'||mode==='up'){
   oval(q,0,1,60,57,skin)
   box(q,-38,-135,38,148,19,(tone||'#ffbf79'))
   for(let i=0;i<3;i++){
    box(q,-4+i*21,-57+i*7,33,66,16,(tone||'#e76e52'))
    box(q,-4+i*21,-60+i*7,32,52,15,skin)
   }
   stroke(q,[[-41,14],[-9,-25],[25,-23]],(tone||'#d9694c'),36)
   stroke(q,[[-42,9],[-10,-30],[24,-26]],(tone||'#ffbe79'),33)
  }else if(mode==='open'){
   for(let j=0;j<4;j++){
    const a=(j-1.5)*.32
    stroke(q,[[18*j-29,-2],[98*sin(a),-95*cos(a)]],j===0?(tone||'#ffcb80'):skin,30)
   }
   stroke(q,[[-39,12],[-91,-23]],(tone||'#ffcb80'),34)
   oval(q,0,0,58,61,skin)
  }else{
   oval(q,-5,-4,66,52,(tone||'#dc624d'))
   for(let i=0;i<4;i++){
    box(q,-62+29*i,-56-9*sin(i),34,73,17,(tone||'#cf5a4a'))
    box(q,-62+29*i,-55-9*sin(i),32,65,15,(tone||'#ffbd73'))
   }
   stroke(q,[[38,29],[57,-25]],skin,36)
  }
 },angle)
}
export function elbow(a,w,s,length=198){
 const x=w[0]-a[0],y=w[1]-a[1],d=Math.max(.01,Math.hypot(x,y))
 const rise=Math.min(164,sqrt(Math.max(0,length*length-d*d/4)))
 return [a[0]+x*.5+s*y*rise/d,a[1]+y*.5-s*x*rise/d]
}
// Wrists are expressed in the same camera plane as the face, even under lean.
export function actor(q,t,o={}){
 if(q.sceneDirection){
  const {s,cast}=q.sceneDirection
  o={...o,coat:cast.coat,style:cast.style}
  if(q.sceneDirection.authored!==s.mood){
   const moods={surprise:[1,0,0],stop:[0,0,.96],concern:[0,0,.66],focus:[0,.06,.15],curious:[.3,.31,0],joy:[0,1,0]}
   ;[o.startle,o.joy,o.frown]=moods[s.mood]
  }
 }
 const {x=540,y=600,k=1,lean=0,coat='amber',style='tuft',left,right}=o,profile=q.sceneDirection?.cast?.profile, p=profile?palette(profile):(cast[coat]||cast.amber),body=(profile?.body??1)*(o.threeQuarter?.81:1)
 const glove=q.sceneDirection?.s?.lipShade&&profile?.hair==='spike'?'#bd7b5e':profile?.hair==='robot'?p.coat:profile?.hair==='panda'?p.shirt:null
 const near=[],wrists=[],turn=o.turn||0,nod=o.nod||0
 group(q,x,y,k,()=>{
  group(q,0,0,body,()=>torso(q,p),lean,1)
  for(const [s,opt] of [[-1,left],[1,right]]){
   const A=transform(0,0,1,lean,191*s*body,324)
   const W=opt?[(opt.x-x)/k,(opt.y-y)/k]:[s*235,626]
   const E=opt?.elbow?[(opt.elbow[0]-x)/k,(opt.elbow[1]-y)/k]:elbow(A,W,s)
   const d=Math.hypot(W[0]-E[0],W[1]-E[1])||1,ux=(W[0]-E[0])/d,uy=(W[1]-E[1])/d
   const cuff=Math.min(68,d*.68)
   const tip=[W[0]-ux*cuff,W[1]-uy*cuff]
   stroke(q,[A,E],p.shade,151);stroke(q,[A,[E[0]+7,E[1]-12]],p.coat,129)
   stroke(q,[[E[0]+s*53,E[1]-23],[A[0]+s*55,A[1]-15]],s===1?sun:p.light,14)
   const lower=()=>{
    stroke(q,[E,W],'#e56247',79);stroke(q,[E,[W[0]+2,W[1]-5]],glove||skin,65)
    stroke(q,[E,tip],p.shade,126)
    stroke(q,[[E[0]+4,E[1]-15],[tip[0]+4,tip[1]-12]],p.coat,103)
    group(q,tip[0],tip[1],1,()=>{
     box(q,-24,-68,62,136,21,p.shirt);box(q,9,-66,14,131,6,p.trim)
    },Math.atan2(uy,ux))
   }
   if(opt?.near)near.push(lower)
   else lower()
   if(opt)wrists.push([q,opt.x,opt.y,k*(opt.scale||1),s,opt.mode,opt.angle,glove])
  }
  group(q,turn*15,nod*21,o.threeQuarter?.94:1,()=>profile?portrait(q,p,t,o):face(q,p,t,o),0,1)
  for(const draw of near)draw()
 })
 const front=()=>wrists.forEach(a=>hand(...a))
 if(!o.defer)front()
 return front
}