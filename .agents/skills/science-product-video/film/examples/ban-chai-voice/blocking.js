// Bước chân và các điểm tiếp xúc đều dùng toạ độ căn phòng trước khi trừ S.
import {K} from './motion.js'
import {route,stance} from './body.js'
import {contact} from './contact.js'
import {cue} from './beats.js'
import {sin,cos,PI,step,mix,arc} from './lab.js'
import {transform} from './rig.js'
import {blink} from './act.js'
export const UNWRAP=cue.unwrap+.42, WELL=1527, SPLASH=cue.pink-.14
const journey=[[-.25,263],[1.37,812],[cue.walk-.4,812],[cue.choose+.11,1735],[cue.pink+.4,1735]]
export function stage(t){
 const p=route(t,journey,{k:.587}),x=p.x
 const S=K(t,[0,142],[.63,206],[1.37,349],[2.28,396],[3.21,290],[4.73,151],[7.51,160],[8.46,661],[9.45,1217],[10.12,1210],[10.76,1108],[11.6,1072],[14.37,1185],[15.35,1130],[16.92,1280])
 const leanCup=arc(8.83,10.07,t)
 const eye=K(t,[0,1],[1.4,.95],[2.03,.8],[2.6,.45],[3.13,0],[3.62,-.75],[4.32,-.95],[5.2,-.6],[7.76,.87],[8.62,1],[9.04,-.9],[9.88,-.98],[10.26,-.65],[10.64,.81],[10.9,.72],[11.03,-.25],[11.26,-.61],[11.45,0],[11.8,.64])
 const o={...p,x:x-S,ground:1360,t,look:film.look,auto:0,
  lean:p.lean+K(t,[0,0],[1.43,.11],[2.2,0],[2.77,.065],[3.18,.035],[3.46,-.06],[4.52,-.1],[5.3,0],[8.86,-.01],[9.58,-.116],[10.18,-.07],[10.77,.063],[11.4,-.025],[11.9,.04]),
  dx:eye,turn:.69*eye,dy:K(t,[0,.25],[1.15,.41],[1.87,.28],[2.82,.86],[3.4,.15],[4.3,.4],[5.12,-.1],[7.79,.14],[9.17,.96],[9.66,1],[10.2,.39],[10.63,.87],[11.04,.2],[11.41,.02],[11.8,.45]),
  tilt:K(t,[0,.04],[1.5,.1],[2.02,-.18],[2.78,.08],[3.24,-.07],[4.45,.12],[5.18,-.08],[8.15,.03],[9.8,.17],[10.47,-.08],[11.4,.05],[11.8,-.15],[14.69,-.1],[15.2,-.23],[15.73,0]),
  nod:.14*sin(4*t)+.42*leanCup+.62*arc(2.27,3.37,t)+.23*arc(11.08,11.52,t),
  frown:.35*arc(1.62,3.2,t),joy:K(t,[0,.91],[1.76,.32],[2.4,.16],[3.18,.18],[3.68,1],[9,.84],[9.39,.45],[9.83,.93],[10.49,.54],[11.34,.97],[11.9,.72]),
  startle:.89*arc(UNWRAP-.01,3.68,t)+.66*arc(1.71,2.2,t),close:blink(t,2.8,.68),wave:.07*sin(t*4)*p.stepPlan.weight}
 const body=stance(o)
 // Lỗ treo cách tâm vỉ 194. Đầu tiên nhấc khỏi móc, sau đó kéo về phía người.
 const a=.095*sin(5.4*t)*(1-step(1.2,1.5,t))
 const pack=K(t,[1.58,[1060,766,0]],[1.79,[1036,700,-.12]],[2.15,[1021,744,.12]],[2.46,[1034,766,-.09]],[2.8,[846,835,.08]],[3.14,[826,856,-.04]],[UNWRAP,[826,852,0]])
 pack[0]-=S+194*sin(a);pack[1]+=194*(cos(a)-1);pack[2]+=a
 const edge=side=>transform(...pack.slice(0,2),1,pack[2],side<0?-60:mix(7,60,step(2.41,2.78,t)),59)
 const tip=K(t,[3.18,[766,911,0]],[3.45,[564,818,-.13]],[3.72,[599,857,-.2]],[4.07,[573,815,.14]],[4.39,[591,865,-.18]],[4.76,[572,826,-.12]],[5.17,[568,820,.04]])
 const walk=step(5.25,7.33,t),sway=sin(4*PI*p.c)*p.stepPlan.weight
 const reach=step(cue.cat+.22,cue.choose+.03,t)
 // Nhấc đáy cán qua miệng cốc trước khi hạ tay. Giữ chung tâm cán và cốc.
 const [cx,cy,turn]=K(t,[8.76,[1347,767,-.08]],[9.03,[1453,761,-.07]],
  [9.22,[WELL,774,0]],[9.55,[WELL,892,0]],[9.76,[WELL,886,.018]],
  [10.13,[1519,770,-.03]],[10.43,[1496,810,-.18]],[10.79,[1504,808,-.08]],
  [cue.show,[1512,772,.07]],[11.23,[WELL,759,.01]],[11.53,[WELL,894,0]])
 const X=mix(mix(tip[0],x-220+13*sway,walk),cx,reach)
 const Y=mix(mix(tip[1],869+12*sin(6*t)+9*sway,walk),cy,step(cue.cat+.19,9.03,t))
 const A=mix(mix(tip[2],-.12+.09*sin(6*t),walk),turn,reach)
 const size=.51
 const b=[X-S,Y,A,size],grip=t<UNWRAP?edge(-1):[b[0],b[1]-44*step(11.11,11.46,t)]
 o.left=contact(body,-1,o,t,[2.22,2.84,11.54,11.85],grip,{
  z:86+76*arc(10.79,11.49,t),pose:t<UNWRAP?'nam':'grip',pole:[-.64,.79,1.15]
 })
 const pull=step(UNWRAP,3.48,t),right=edge(1)
 right[0]+=202*pull;right[1]-=132*pull
 // Điện thoại đứng trên kệ cho đến khi ngón cái kẹp cạnh phải.
 const phone=K(t,[10.73,[1902,901,0]],[10.99,[1914,865,.065]],
  [11.29,[1934,814,.19]],[11.62,[1916,791,.11]],[11.96,[1931,750,.03]])
 phone[0]-=S
 const edgePhone=transform(...phone.slice(0,2),1,phone[2],36,35)
 o.right=t<7?contact(body,1,o,t,[.96,1.46,3.42,3.91],right,{z:70,pose:'nam',angle:t<2.45?.1:undefined,aim:step(2.45,2.18,t),pole:[.62,.84+.55*step(2.52,2.14,t),1.32]}):
  contact(body,1,o,t,[10.26,10.73,12.22,12.47],edgePhone,{z:66,pose:'nam',pole:[.61,.77,1.37]})
 return {o,t,S,body,b,pack,phone,tip:transform(b[0],b[1],size,A,0,-400)}
}
