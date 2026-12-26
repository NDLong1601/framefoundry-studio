import {paperGrain} from './cinema.js'
import {build} from '/story.js'
import {box,txt,fade,ink,white} from './lab.js'

// Measure once after Viet has loaded. The 684 px cap includes both 27 px insets.
const centerX=540, pad=27, inner=684-2*pad, size=56
export function subtitleCues(q,captions,words){
 const result=[]
 q.save()
 q.font=size+'px Viet'
 for(const [index,[first,value]] of captions.entries()){
  const stop=captions[index+1]?.[0]??words.length
  const from=first?words[first].s:0, until=words[stop]?.s??words.at(-1).e+.17
  const parts=value.trim().split(/\s+/)
  // Balance adjacent phrases. Avoid a one-word tail where possible.
  const best=Array(parts.length+1)
  best[parts.length]={cost:0}
  for(let i=parts.length-1;i>=0;i--){
   for(let j=i+1;j<=parts.length;j++){
    const text=parts.slice(i,j).join(' '),width=q.measureText(text).width
    if(j>i+1&&width*48/size>inner)break
    const pair=parts.slice(j-1,j+1).join(' ').toLowerCase()
    const protect=/^(la làng|rần rần|trà ô|ô long|hoa hồng|mã s[0-9]+|học sinh|sinh viên)$/.test(pair)
    const cost=(protect?100:0)+best[j].cost+1+(1-width/inner)**2+(j===i+1?2:0)
    if(!best[i]||cost<best[i].cost)best[i]={cost,text,width,next:j}
   }
  }
  const timed=stop-first===parts.length && parts.every((_,i)=>
    !i || (words[first+i].s>words[first+i-1].s && words[first+i].s<until))
  for(let i=0;i<parts.length;i=best[i].next){
   const {text,width}=best[i]
   // Edited captions need not have a one-to-one match with ASR tokens.
   const t=i&&timed ? words[first+i].s : from+(until-from)*i/parts.length
   result.push({t,text,width:Math.min(inner,width)})
  }
 }
 q.restore()
 return result
}

export function subtitle(q,c,y){
 const w=c.width+pad*2
 box(q,centerX-w/2,y-43,w,86,28,'#04142bf4')
 txt(q,c.text,centerX,y+1,size,white,inner)
}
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
 const caps=subtitleCues(q,plan.captions,words)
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
   if(!cover&&t<words.at(-1).e+.17){
    const c=caps.findLast(a=>a.t<=t)
    if(c){
     if(plan.version<6)fade(q,1340,1920,'#020a24cc')
     subtitle(q,c,plan.captionY)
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
