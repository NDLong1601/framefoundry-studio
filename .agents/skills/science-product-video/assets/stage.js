import {paperGrain} from './cinema.js'
import {build} from '/story.js'
import {capsule,txt,shadow,fade,ink,white,orange,wrap} from './lab.js'
export async function init({width,plan,words}){
 const el=document.createElement('canvas')
 el.width=width;el.height=width*16/9
 const q=el.getContext('2d',{alpha:false,willReadFrequently:true})
 const load=async url=>{const img=new Image();img.src=url;await img.decode();return img}
 const img=await load('/product.png'),photos={}
 for(const [key,url] of [['Viet','/font.ttf'],['Display','/title.ttf']]){
  const font=await new FontFace(key,'url('+url+')').load();document.fonts.add(font)
 }
 for(const s of plan.shots)if(s.photo&&!photos[s.photo])photos[s.photo]=await load('/photos/'+s.photo)
 const at=i=>{const j=typeof i==='string'?plan.marks[i]:i;if(!words[j])throw Error('Unknown anchor '+i);return words[j].s}
 const active=t=>plan.shots.findLast(s=>s.start<=t)
 const paint=await build({q,img,photos,plan,words,at,active,width})
 const grain=plan.version>=2&&plan.grain!==false?paperGrain(q,width):null
 const caps=plan.captions.map(([i,v])=>[i?at(i):0,v])
 function frame(t,quality,cover=false,clean=false){
  q.save();q.scale(width/1080,width/1080);q.lineJoin=q.lineCap='round';q.fillStyle=ink;q.fillRect(0,0,1080,1920)
  const s=active(t),age=t-s.start
  q.sceneDirection=plan.version>=3?{s,cast:plan.character}:null
  window.trace=[];q.record=e=>window.trace.push(e)
  q.save()
  paint({t,s,age,u:age/(s.end-s.start),cover,clean})
  q.restore()
  if(grain)grain()
  if(!clean){
   if(s.disclosure) capsule(q,s.disclosure,540,plan.disclosureY??1348,31,'#061631e6','#e5f9ff',28)
   if(!cover&&t<words.at(-1).e+.17){
    const c=caps.findLast(a=>a[0]<=t)
    if(c){
     const lines=wrap(q,c[1],56,884)
     if(lines.length>2)throw Error('Shorten subtitle '+c[1])
     fade(q,1340,1920,'#020a24cc')
     const y=plan.captionY??1506
     for(let j=0;j<lines.length;j++)capsule(q,lines[j],540,y+86*j,56,'#04142bf4',white,42)
    }
   }
  }
  q.restore()
  return el.toDataURL('image/jpeg',quality).split(',')[1]
 }
 window.shot=frame
 window.inspectPose=(_,t)=>frame(t,.955,false,true)
 return 'Science • '+el.width+' × '+el.height+' • '+plan.shots.length+' scenes'
}