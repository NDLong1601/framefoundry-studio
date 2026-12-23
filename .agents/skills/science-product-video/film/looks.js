// Bảng 12 phong cách cho film.py cast --sheet
import {actor} from './rig.js'
import {LOOKS} from './cast.js'
import {box,grad,capsule} from './lab.js'
export const IDS=Object.keys(LOOKS)
const rest=s=>({pose:['rest','rest',0],angle:0,aim:1,lock:0,grip:0,pole:[s*.75,.75,-.25]})
export function draw(q,t){const i=Math.floor(t);q.setTransform(1,0,0,1,0,0)
 box(q,0,0,1080,1920,0,grad(q,0,0,0,1700,'#2b2266','#6d3f86','#e08a72'))
 const a=actor(q,.5,{x:540,y:760,k:.98,look:IDS[i],joy:1,turn:.2,dx:.2,tilt:.03,left:{x:362,y:1330,z:170,...rest(-1)},right:{...rest(1),x:860,y:1010,z:150,pose:['open','open',0],angle:.2}})
 box(q,0,1390,1080,600,0,'#ffb877');for(const x of [a.L,a.R]){x.fore();x.hand('all')}capsule(q,IDS[i],540,1530,70)}
export const letters=()=>{},expose=draw
