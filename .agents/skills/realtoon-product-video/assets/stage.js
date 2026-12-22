import * as T from 'three'
export {T}
export const PI=Math.PI, tau=2*PI, {sin,cos}=Math
export const mix=(a,b,t)=>a+(b-a)*t, sat=x=>Math.min(1,Math.max(0,x)), step=(a,b,x)=>{const u=sat((x-a)/(b-a));return u*u*(3-2*u)}
export const bump=(a,b,t)=>Math.sin(PI*sat((t-a)/(b-a)))
export function random(seed=7123){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
export function texture(c){const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
export const mat=(color,roughness=.67,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra})
const mats=new Map()
export function mesh(p,g,m,x=0,y=0,z=0,shadow=true){
 if(!m.isMaterial){if(!mats.has(m))mats.set(m,mat(m));m=mats.get(m)}
 const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.castShadow=shadow;o.receiveShadow=shadow;return o
}
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,18),smallSphere=new T.SphereGeometry(1,12,8)
export function group(p,x=0,y=0,z=0){const o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
export function box(p,m,x,y,z,w,h,d){const o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
export function ball(p,m,x,y,z,w,h=w,d=w){const o=mesh(p,w<.06?smallSphere:sphere,m,x,y,z);o.scale.set(w,h,d);return o}
export function cyl(p,m,x,y,z,r,h,r2=r,N=40){return mesh(p,new T.CylinderGeometry(r,r2,h,N),m,x,y,z)}
export function round(p,m,x,y,z,w,h,d,r=.05){
 r=Math.min(w*.48,h*.48,d*.48,r)
 const g=new T.BoxGeometry(w,h,d,6,6,6),v=g.attributes.position,n=g.attributes.normal
 for(let i=0;i<v.count;i++){
  const a=new T.Vector3().fromBufferAttribute(v,i), b=a.clone().clamp(new T.Vector3(r-w/2,r-h/2,r-d/2),new T.Vector3(w/2-r,h/2-r,d/2-r))
  const u=a.sub(b).normalize();b.addScaledVector(u,r);v.setXYZ(i,b.x,b.y,b.z);n.setXYZ(i,u.x,u.y,u.z)
 }
 return mesh(p,g,m,x,y,z)
}
export function line(p,m,pts,r=.015,N=18){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),N,r,8,false),m)}
export function span(o,a,b,r){const A=new T.Vector3(...a),B=new T.Vector3(...b);o.position.lerpVectors(A,B,.5);o.scale.set(r,A.distanceTo(B)+r*.25,r);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize())}
let ao
export function shade(p,x,y,z,w,d,str=.55){
 if(!ao){const c=canvas(128),q=c.getContext('2d'),g=q.createRadialGradient(64,64,3,64,64,64)
 g.addColorStop(0,'#1c1113');g.addColorStop(.6,'#21141288');g.addColorStop(1,'#21141200');q.fillStyle=g;q.fillRect(0,0,128,128);ao=texture(c)}
 const o=mesh(p,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:ao,transparent:true,opacity:str,depthWrite:false}),x,y+.006,z,false);o.rotation.x=-PI/2;return o
}
export function image(p,img,h,x=0,y=0,z=0){
 const m=new T.MeshBasicMaterial({map:texture(img),alphaTest:.48,side:T.DoubleSide})
 const o=mesh(p,new T.PlaneGeometry(h*img.width/img.height,h),m,x,y+h/2,z)
 return o
}
export function fabric(color,kind='canvas'){
 const c=canvas(512),q=c.getContext('2d'),rand=random(37)
 q.fillStyle='#aaa';q.fillRect(0,0,512,512)
 for(let i=0;i<512;i++){
  q.fillStyle='rgba(45,45,45,'+(rand()*.2)+')';q.fillRect(0,i,512,1)
  if(kind==='wood'){
   q.beginPath();q.strokeStyle='rgba(31,31,31,'+rand()*.45+')';q.lineWidth=rand()*1.2
   for(let j=0;j<=512;j+=4)q.lineTo(j,i+4*sin(j*tau/512+.05*i)+2*cos(j*tau/128+i*.012));q.stroke()
  }
 }
 for(let i=0;i<24000;i++){
  q.fillStyle=rand()>.5?'#ffffff40':'#22222244';q.fillRect(rand()*512,rand()*512,kind==='wood'?10:1.5,1.5)
 }
 if(kind==='canvas')for(let i=0;i<512;i+=5){q.fillStyle='#fff5';q.fillRect(i,0,2,512);q.fillRect(0,i,512,2)}
 const map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.NoColorSpace
 map.repeat.set(kind==='wood'?2:3,kind==='wood'?2:3)
 const m=mat(color,kind==='wood'?.48:.8,{map,bumpMap:map,bumpScale:kind==='wood'?.006:.009})
 m.color.multiplyScalar(1.5);return m
}
function lightStudio(scene,renderer){
 const c=canvas(512,256),q=c.getContext('2d'),g=q.createLinearGradient(0,0,0,256)
 g.addColorStop(0,'#f6fbff');g.addColorStop(.5,'#8097ad');g.addColorStop(1,'#594737');q.fillStyle=g;q.fillRect(0,0,512,256)
 q.fillStyle='#fff';q.fillRect(30,30,65,95);q.fillRect(210,40,25,88);q.fillRect(300,45,90,32)
 const e=texture(c);e.mapping=T.EquirectangularReflectionMapping;scene.environment=e;scene.environmentIntensity=.57
 scene.add(new T.HemisphereLight('#fff8f0','#efbfa7',.82))
 const sun=new T.DirectionalLight('#fff0df',2.04)
 sun.position.set(-3.8,7,4);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536)
 Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-4,top:6,near:.15,far:22})
 sun.shadow.bias=-.00026;sun.shadow.normalBias=.012;sun.shadow.radius=4;scene.add(sun)
 const rim=new T.DirectionalLight('#d7f3ff',2.16);rim.position.set(3,5,-4);scene.add(rim)
}
export async function init({width,plan,words}){
 const img=new Image();img.src='/product.png';await img.decode()
 const face=await new FontFace('Viet','url(/font.ttf)').load();document.fonts.add(face)
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 const height=width/9*16;renderer.setSize(width,height);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene();scene.background=new T.Color('#aadbe6');lightStudio(scene,renderer)
 const cam=new T.PerspectiveCamera(34,9/16,.05,65)
 const view=(x,y,z,tx,ty,tz,fov=34)=>{cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.fov=fov;cam.updateProjectionMatrix()}
 const out=canvas(width,height),q=out.getContext('2d'),W=1080
 const at=i=>{const j=typeof i==='string'?plan.marks[i]:i;if(!words[j])throw Error('Missing word anchor '+i);return words[j].s}
 const director=await import('/story.js')
 const shots=plan.shots||[]
 const active=t=>shots.findLast(s=>s.start<=t)||shots[0]
 const macro=shots.length?await (await import('./texture.js')).macros(renderer,scene.environment,shots):null
 const update=await director.build({scene,img,view,words,plan,at,cam,shots,active,macro})
 const labels=plan.captions.map(([i,text])=>[at(i),text])
 function text(msg,x,y,sz,color='#fff',max=924,align='center'){
  q.font=sz+'px Viet';q.fillStyle=color;q.textAlign=align;q.textBaseline='middle';q.fillText(msg,x,y,max)
 }
 function pill(str,y,size=57,fill='#112a39',fg='#ffffff',max=846){
  q.font=size+'px Viet';const w=Math.min(max,q.measureText(str).width)+64,h=size*1.52
  q.fillStyle=fill;q.beginPath();q.roundRect(540-w/2,y-h/2,w,h,24);q.fill()
  text(str,540,y+2,size,fg,max)
 }
 function draw(t,cover=false){
  const paint=update(t,cover)
  renderer.render(scene,cam)
  q.drawImage(renderer.domElement,0,0);q.save();q.scale(width/W,width/W)
  const grad=q.createLinearGradient(0,1420,0,1920);grad.addColorStop(0,'#06172500');grad.addColorStop(1,'#06172555');q.fillStyle=grad;q.fillRect(0,1420,1080,500)
  if(paint)paint({q,text,pill,t,cover,shot:active(t),macro})
  if(!cover && t<words.at(-1).e+.17){
   const cue=labels.findLast(a=>a[0]<=t)
   if(cue)pill(cue[1],plan.subtitleY?.[active(t)?.kind]??1460,58,'rgba(9,28,42,.92)','#fffdfa',810)
  }
  q.restore()
 }
 window.inspectPose=(mid,t)=>{
  update(mid,false);const fixed=cam.clone()
  update(t,false);renderer.render(scene,fixed)
  return renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
 }
 window.shot=(t,quality=.954,cover=false)=>{draw(t,cover);return out.toDataURL('image/jpeg',quality).split(',')[1]}
 draw(0)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return [T.REVISION,ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'WebGL',renderer.info.render.calls,renderer.info.render.triangles]
}
