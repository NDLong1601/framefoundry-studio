import {T,PI,sin,cos,step,mix,mat,mesh,cyl,box,round,ball,group,span,line,fabric} from './stage.js'
export function host(parent){
 const skin=mat('#d98a60',.69),hair=mat('#291b21',.44),shirt=mat('#ed6926',.78),teal=fabric('#125963'),dark='#302032'
 const person=group(parent),body=group(person,0,.1,0)
 // Apron, collar, buttons and a stitched pocket.
 ball(body,shirt,0,.53,0,.97,1.22,.57)
 cyl(body,skin,0,1.66,0,.31,.63)
 const collar=cyl(body,'#fc9e48',0,1.63,0,.38,.085,.39)
 ball(body,teal,0,.49,.13,.875,1.04,.51)
 round(body,teal,0,.68,.535,1.15,1.05,.17,.075)
 round(body,'#23727a',0,.54,.637,.73,.4,.05,.022)
 for(const s of [-1,1]){
  line(body,teal,[[s*.46,1.1,.53],[s*.5,1.42,.35],[s*.45,1.57,-.06]],.085)
  ball(body,'#ffc26c',s*.46,1.08,.63,.053,.053,.03)
 }
 const head=group(body,0,2.54,.03)
 ball(head,skin,0,-.025,0,1.043,1.066,.938)

 const eyes=[],brows=[]
 for(const s of [-1,1]){
  ball(head,skin,s*.999,-.12,-.008,.225,.26,.165);ball(head,'#b85944',s*1.076,-.12,.119,.105,.145,.045)
  const eye=group(head,s*.385,.015,.848);eye.rotation.y=s*.31
  ball(eye,'#fffaf1',0,0,0,.209,.246,.09)
  const pupil=group(eye,0,0,.082);ball(pupil,mat('#412937',.26),0,0,0,.139,.184,.068)
  ball(pupil,'#170f21',0,-.014,.024,.105,.14,.055)
  ball(pupil,'#ffffff',-.049,.069,.079,.042)
  ball(pupil,'#f9eee5',.054,-.057,.077,.017)
  eyes.push({eye,pupil,s})
  const brow=group(head,s*.39,.377,.817);brow.rotation.y=s*.44
  line(brow,hair,[[-.187,-.022,0],[-.05,.033,.012],[.074,.03,.012],[.184,-.016,0]],.045)
  brows.push({brow,s})
  for(let j=0;j<3;j++)ball(head,'#a95141',s*(.53+j*.064),-.251-.03*(j%2),.793-.048*j,.019)
 }
 ball(head,'#df865d',0,-.203,.904,.139,.103,.106)
 const smile=group(head,0,-.467,.863)
 line(smile,'#642e2d',[[-.215,.044,-.021],[0,-.031,.029],[.215,.044,-.021]],.027)
 const gasp=ball(head,'#562435',0,-.459,.879,.09,.111,.035)
 const tuft=group(head,0,.1,0)
 ball(tuft,hair,0,.415,-.182,1.099,.87,.997)
 for(const s of [-1,1])ball(tuft,hair,s*.926,.217,.146,.133,.422,.31).rotation.z=s*-.23
 for(let i=0;i<6;i++){
  const x=-.76+i*.302, y=.82-.15*Math.abs(x)+.088*sin(i*1.42)
  const o=ball(tuft,hair,x,y,.435,.36,.42,.45);o.rotation.z=-.65;o.rotation.y=x*.49
 }
 ball(tuft,hair,-.4,.787,.673,.603,.305,.32).rotation.z=.35
 ball(tuft,hair,-.11,1.127,.15,.71,.345,.48).rotation.z=.22
 for(let j=0;j<3;j++)line(tuft,'#3c2730',[[-.8+.07*j,.574+.06*j,.901],[-.55+.08*j,.617+.059*j,.984],[-.32+.09*j,.75+.068*j,.978]],.012)
 const arms=[]
 for(const s of [-1,1]){
  const up=cyl(body,shirt,0,0,0,1,1,1.13),elbow=ball(body,skin,0,0,0,.195),lower=cyl(body,skin,0,0,0,.91,1,1.07)
  const hand=group(body);ball(hand,skin,0,0,0,.215,.23,.144)
  for(let j=0;j<4;j++)ball(hand,skin,(j-1.5)*.1,.21-.024*Math.abs(j-1),.009,.058,.15-.02*Math.abs(j-1),.076).rotation.z=-(j-1.5)*.09
  ball(hand,skin,-s*.17,.033,.045,.084,.179,.099).rotation.z=s*.65
  ball(body,shirt,s*.712,1.10,0,.315)
  arms.push({up,elbow,lower,hand,s})
 }
 function pose(t,{mood=0,tilt=0,lookX=0,lookY=-.25,raise=0,turn=0}={}){
  body.position.y=.1+.022*sin(t*3.5)
  head.rotation.set(-lookY*.29+.035*sin(4*t),turn+lookX*.28+.034*sin(2.6*t),tilt+.025*sin(3*t),'YXZ')
  const blink=1-.949*Math.pow(Math.max(0,cos(3.17*t+.67)),90)
  for(const {eye,pupil,s} of eyes){
   eye.scale.y=blink*(1-.22*Math.max(0,mood));pupil.position.set(lookX*.066-s*.027,lookY*.049, .082)
  }
  for(const {brow,s} of brows){brow.position.y=.35+.053*Math.max(0,-mood)+.014*sin(t*3+s);brow.rotation.z=s*(.14*mood-.09)}
  gasp.visible=mood<-.72;smile.visible=!gasp.visible;smile.scale.y=mood<0?-.91:1.29;smile.scale.x=mood<0?.75:1.25
  for(const {up,lower,elbow,hand,s} of arms){
   const k=(s>0?Math.max(0,raise):Math.max(0,-raise)),e=[s*1.07,.43+.38*k,.228],h=[s*(.78+.66*k),.29+1.24*k+.035*sin(5*t),.84-.48*k]
   span(up,[s*.716,1.12,0],e,.265);span(lower,e,h,.178);elbow.position.set(...e)
   hand.position.set(...h);hand.rotation.set(1.19*(1-k),-.21*s,s*(.13+.27*sin(8*t)*k))
  }
 }
 return {person,pose,arms,head,body}
}
