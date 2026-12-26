import {box,circle,oval,path,stroke,grad,group,sin,cos,PI,step,ink,white,photo} from './lab.js'
import {stride,legPose,freeArm} from './kinematics.js'
import {actor,transform} from './character.js'
import {palette} from './ensemble.js'
import {location,foreground} from './locations.js'
import {rays} from './cinema.js'

function sneaker(q,p,x,y,sign,pitch){
 group(q,x,y,sign,()=>{
  path(q,'M-70 -83L62 -86Q68 -45 110 -39Q179 -32 172 32L-77 35Z',p.coat,ink,10)
  box(q,-85,16,265,43,18,white,ink,9)
  path(q,'M-52 -24Q9 -11 37 -56L64 -44Q34 7 -44 2Z',p.trim)
  stroke(q,[[58,-39],[81,-56]],white,11)
  stroke(q,[[81,-24],[104,-40]],white,11)
 },pitch,1)
}

function frontShoe(q,p,x,y,side){
 group(q,x,y,side,()=>{
  path(q,'M-72 -83H68Q65 -57 98 -19Q118 1 102 39H-85Q-92 -15 -72 -83Z',p.coat,ink,9)
  box(q,-87,19,200,40,18,white,ink,9)
  path(q,'M-71 12Q-44 -45 34 -24Q80 -12 99 17Z',p.light)
  for(const y of [-60,-38])stroke(q,[[-36,y],[43,y]],white,10)
 },0,1)
}

function legs(q,p,hip,cycle,walk,drop,seated,dir,bob){
 const pants=grad(q,-130,760,114,1230,'#182448','#334574','#202c55')
 const width=p.profile.body*(walk?.81:1)
 box(q,hip-203*width,696,406*width,151,59,pants,ink,9)
 // Paint the leg farther from the camera first, independent of its phase.
 for(const side of [dir,-dir]){
  const {root,knee,ankle,pitch,stance}=legPose({cycle,dir,side,walk,drop,seated,hip,bob,body:width})
  const shade=walk&&side===dir?'#202e55':pants
  const shinAngle=Math.atan2(knee[0]-ankle[0],ankle[1]-knee[1])
  if(stance)oval(q,ankle[0]+(walk?dir*31:0),ankle[1]+59,walk?135:103,17,'#28153670')
  stroke(q,[root,knee,ankle],ink,154)
  stroke(q,[root,knee,ankle],shade,137)
  stroke(q,[[root[0]-32,root[1]+42],[knee[0]-35,knee[1]],[ankle[0]-34,ankle[1]-59]],'#698fc286',13)
  group(q,...ankle,1,()=>box(q,-79,-125,158,52,17,p.light,ink,8),shinAngle)
  if(walk)sneaker(q,p,...ankle,dir,pitch)
  else frontShoe(q,p,...ankle,side)
 }
}
export function perform({q,img,plan,world},s,t,u,age,pan){
 const p=palette(plan.character.profile)
 const walk=s.pose==='walk',sit=s.pose==='sit',bend=s.pose==='bend',shock=['realize','problem'].includes(s.pose)
 const close=s.camera==='reaction',medium=s.camera==='medium',dir=s.side==='left'?1:-1
 const cycle=age*(s.cadence??(.92*p.profile.tempo)),phase=cycle%1
 const drop=sit?1:bend?step(.03,.49,u)*(1-.65*step(.77,1,u)):0
 const lean=dir*(bend?.15*drop:walk?.041:shock?-.073*sin(PI*u):.015*sin(4*t))
 const lift=step(.05,.53,u),cheer=s.pose==='resolve',pause=s.pose==='stop'
 const k=close?1.58:medium?1.19:sit?.96:.866
 const dx=walk?dir*161*u:0
 const x=540+dir*(close?-14:medium?-8:walk?-126:-35)+dx+dir*drop*40+pan
 const bob=walk?12*cos(4*PI*phase):sit?0:6*sin(t*4)
 const y=(close?576:medium?510:1663-k*(1339-drop*215))+bob
 const track=walk?dx-dir*cycle*4*stride*k:0
 const place=world?.location||location
 place(q,s,t,pan,track)
 group(q,x,y,k,()=>{
  const hip=transform(0,0,1,lean,0,744)[0]
  if(sit)group(q,0,0,dir,()=>{
   for(const dx of [-335,204])box(q,dx,817,61,313,13,'#66354a',ink,10)
   box(q,-407,339,688,455,62,'#22647a',ink,9)
   box(q,-449,774,787,95,27,'#ef894d',ink,11)
  },0,1)
  oval(q,hip,1339-drop*215-bob/k,420,62,'#28153652')
  legs(q,p,hip,cycle,walk,drop,sit,dir,bob/k)
  const h=Math.min(354,286*img.height/img.width)*(close?1.08:1),w=h*img.width/img.height
  // Hold the cup upright. Its wrist and fingers share a single edge anchor.
  const cx=dir*(close?166:medium?214:walk?249-12*cos(2*PI*phase):262+10*lift)
  const cy=walk?501-28*lift+7*sin(4*PI*phase):597-136*lift+drop*87
  const grip={x:cx+dir*(w*.44-16),y:cy-h*.24,mode:'grip',scale:Math.min(1,w/134),
    elbow:[dir*(317+13*lift)+hip*.44,530+38*(1-lift)+drop*49],angle:0}
  const roll=s.stick?-s.stick.rotation-dir*(.21+.035*sin(t*4)):0
  if(s.stick){
   const anchor=transform(cx,cy-h*.5,h,roll,s.stick.x,s.stick.y)
   Object.assign(grip,{x:anchor[0]+dir*13,y:anchor[1],scale:.8,angle:roll+s.stick.rotation})
   q.record?.({kind:'stick',finger:[grip.x-dir*13,grip.y],axis:anchor})
  }
  const free=freeArm(dir,phase,walk,cheer||pause||shock,lift,cheer,age)
  if(free.mode==='point')free.mode=p.profile.gesture
  if(medium||close){
   const factor=close?.61:.82
   free.x*=factor
   free.elbow[0]*=factor
   grip.elbow[0]*=close?.8:.92
   if(close)free.y+=59
  }
  if(bend){
   free.x=-dir*(325+54*drop);free.y=604+98*drop;free.mode='relax';free.angle=-.22*dir
   free.elbow=[-dir*327,498+25*drop]
  }
  const lidAngle=-dir*(.12+.18*lift)
  const lidX=-dir*(265+15*lift),lidY=443-97*lift
  if(s.openCup&&plan.lid){
   const anchor=transform(lidX,lidY,1,lidAngle,-dir*(w*.43-12),-h*plan.lid*.36)
   Object.assign(free,{mode:'grip',x:anchor[0],y:anchor[1],elbow:[-dir*316,503],angle:lidAngle,scale:.88})
  }
  const gaze=walk?0:step(.27,.63,u)
  if(p.profile.hair==='robot')box(q,-54,122,108,148,25,p.shade)
  const front=actor(q,t,{x:0,y:0,k:1,lean,threeQuarter:walk,turn:dir*(walk?1.23:.65-.49*gaze),nod:.44*drop+.09*cos(6*t),
    tilt:dir*(shock?-.19*lift:walk?.037*sin(phase*2*PI):.055*sin(5*t)),dx:dir*(.84-.77*gaze),dy:walk?.03:.4+.5*drop-.39*gaze,defer:true,
    left:dir>0?free:grip,right:dir>0?grip:free})
  if(plan.lid&&s.openCup){
   const rim=cy-h*(1-plan.lid)
   q.drawImage(img,0,img.height*plan.lid,img.width,img.height*(1-plan.lid),cx-w/2,rim,w,cy-rim)
   oval(q,cx,rim,w*.49,w*.122,'#9c431e',ink,11)
   group(q,lidX,lidY,1,()=>{
    q.drawImage(img,0,0,img.width,img.height*plan.lid*1.06,-w/2,-h*plan.lid,w,h*plan.lid*1.06)
    oval(q,0,0,w*.49,w*.067,ink)
   },lidAngle)
  }else if(s.stick){
   group(q,cx,cy-h*.5,1,()=>q.drawImage(img,-w/2,-h/2,w,h),roll)
  }else photo(q,img,cx,cy,h)
  front()
  if(shock||cheer)rays(q,-dir*255,-83,age,p.trim,dir>0?-2.89:-.55)
 })
 const near=world?.foreground||foreground
 near(q,s,t,pan)
}
