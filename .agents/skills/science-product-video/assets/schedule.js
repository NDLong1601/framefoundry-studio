// Priority scheduling adapted from Claude’s proposal. End times are exclusive.
// Reject invalid anchors, never extend a caption into a different shot.
export function schedule(cards,words,end){
 const MIN=.85,MAX=8,EPS=1e-8
 const norm=t=>String(t).normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()
 const hit=(a,b)=>a.s<b.e-EPS&&b.s<a.e-EPS
 const queue=cards.map((c,n)=>{
  const s=words[c.at]?.s,e=c.until==null?end:words[c.until]?.s
  if(!(Number.isFinite(s)&&Number.isFinite(e)&&s>=0&&e>s&&e<=end+EPS&&c.text?.trim()))
   throw Error('Invalid motion cue '+c.text)
  return {...c,s,e,_n:n}
 }).sort((a,b)=>(b.priority||0)-(a.priority||0)||a.s-b.s||a._n-b._n)
 const out=[]
 for(const c of queue){
  if(out.length===MAX)break
  for(const d of out){
   if(hit(c,d)&&(!c.group||c.group!==d.group))c.e=Math.min(c.e,d.s)
  }
  if(c.e-c.s<MIN-EPS)continue
  const mates=out.filter(d=>hit(c,d))
  if(mates.length>1||mates.some(d=>out.some(x=>x!==d&&hit(x,d))))continue
  if(out.some(d=>norm(d.text)===norm(c.text)&&c.s-d.e<MIN&&d.s-c.e<MIN))continue
  out.push(c)
 }
 return out.sort((a,b)=>a.s-b.s||a._n-b._n).map(({_n,...c})=>c)
}
