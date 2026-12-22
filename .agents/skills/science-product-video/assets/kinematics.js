// Screen space: positive y points down. dir is the direction of travel, not the limb side.
import {sin,cos,PI,sat,step} from './lab.js'

export const stride=144
export function gait(cycle,dir,side){
 const phase=(cycle+(side===dir?0:.5))%1
 const air=phase>.5, v=sat((phase-.5)*2)
 // A support foot stays still in world space. Match the belt velocity at both
 // ends of the swing so that there is no reversal snap at heel strike.
 const travel=air?-1-2*v+4*step(0,1,v):1-4*phase
 const arch=sin(PI*v)**2
 const lift=arch*(96+31*cos(PI*v))
 const pitch=.51*arch*cos(PI*v)*dir
 return {air,phase,travel,lift,pitch,dx:dir*stride*travel}
}

// Intersect the two projected bone arcs. The branch is chosen explicitly per joint.
function hinge(root,end,length,bend){
 const dx=end[0]-root[0],dy=end[1]-root[1],d=Math.hypot(dx,dy)
 const height=Math.sqrt(Math.max(0,length*length-d*d*.25))
 return [root[0]+dx*.5+bend*dy*height/d,root[1]+dy*.5-bend*dx*height/d]
}

export function legPose({cycle,dir,side,walk,drop,seated,hip,bob,body=1}){
 const g=walk?gait(cycle,dir,side):{dx:0,lift:0,pitch:0,air:false}
 const root=[hip+side*(walk?46:103)*body,782]
 const footY=1280-bob-215*drop-(walk&&side===dir?26:0)
 const x=walk?side*26+g.dx:side*(132+drop*(seated?-12:42))+dir*drop*(seated?148:0)
 const ankle=[x,footY-g.lift]
 // Knees point forwards in a walk, and outwards in a frontal squat.
 // In a squat the thighs turn toward the camera. Keeping the entire 3D
 // thigh length in the image plane would push the knees outside the feet.
 let knee
 if(walk)knee=hinge(root,ankle,side===dir?249:262,dir)
 else if(seated)knee=[x-dir*16,ankle[1]-208]
 else knee=[x+side*(12+42*drop),ankle[1]-233+23*drop]
 return {root,knee,ankle,stance:!g.air,pitch:g.pitch}
}

export function freeArm(dir,phase,walk,raised,lift,cheer,age){
 const side=-dir
 if(walk){
  // This arm advances with the opposite leg. Its elbow trails the wrist.
  const swing=cos(2*PI*phase)
  const angle=dir*(.4*swing-.18)
  const elbow=[side*210+179*sin(angle),325+179*cos(angle)]
  const fore=angle+dir*.54
  return {elbow,x:elbow[0]+173*sin(fore),y:elbow[1]+173*cos(fore),angle:-fore,mode:'relax'}
 }
 if(raised){
  const elbow=[side*(297+45*lift),485-70*lift]
  const wave=cheer?.29*sin(age*11)*step(.32,.61,age):0
  const angle=side*(.4-.28*lift+wave)
  return {elbow,x:elbow[0]+206*sin(angle),y:elbow[1]-206*cos(angle),
          angle:angle+side*(.14+wave*.46),mode:'open'}
 }
 const elbow=[side*316,527-16*lift]
 return {elbow,x:side*(344+12*lift),y:381-65*lift,angle:side*.19,mode:'point'}
}
