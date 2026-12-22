// Close-focus stage, real meshes and separate camera. Returns a frame ready for compositing.
import {T,mat,ball,line,box,group,mesh,texture,canvas,sin,cos,step,mix,random,PI,tau} from './stage.js'
const v=(x,y,z)=>new T.Vector3(x,y,z)
function hideMap(){
 const c=canvas(768),q=c.getContext('2d'),r=random(20)
 q.fillStyle='#888888';q.fillRect(0,0,768,768)
 for(let i=0;i<18000;i++){
  let x=r()*768,y=r()*768,w=1+r()*6
  q.fillStyle='rgba(252,252,252,'+(.04+r()*.196)+')'
  q.beginPath();q.ellipse(x,y,w,.44*w,.34*r(),0,tau);q.fill()
 }
 const tex=texture(c);tex.colorSpace=T.NoColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,3);return tex
}
function panel(root){
 const grain=hideMap()
 const colorMap=grain.clone();colorMap.repeat.set(6,6);colorMap.needsUpdate=true; const material=(color,rough)=>{const m=mat(color,rough,{bumpMap:grain,bumpScale:.173,map:colorMap});m.color.multiplyScalar(1.555);return m}
 box(root,material('#f6eedc',.35),0,0,-.113,8,9,.22)
 const stripe=group(root,-.223,0,0);stripe.rotation.z=-.57
 box(stripe,material('#087d78',.27),-1.615,0,.013,3.3,9,.039)
 box(stripe,material('#ff6827',.31),-.293,0,.038,.199,9,.018)
 const thread=mat('#f4dfb9',.48)
 for(let i=-18;i<=18;i++){
  const y=i*.126
  for(const x of [-.062,.134]){
   ball(stripe,'#614f45',x,y,x<0?.032:0,.017,.031,.009)
   const z=x<0?.034:0
   line(stripe,thread,[[x,y,z],[x+.002,y+.059,z+.013],[x,y+.108,z]],.0098,7)
  }
 }
 for(let i=0;i<6;i++)for(let j=0;j<5;j++){
  const x=.4+i*.26,y=.8-j*.27
  if(x-y*.5>.42)ball(stripe,'#938d7c',x,y,0,.034,.033,.003)
 }
}
function threads(p){
 const loom=group(p);loom.rotation.z=.55
 box(p,'#06233d',0,0,-.066,6,7,.06)
 const r=random(1),n=126,space=.059
 for(let j=0;j<2;j++){
  const paths=[]
  for(let k=0;k<2;k++){
   const pts=Array.from({length:n*4+1},(_,i)=>v((i/4-n/2)*space,0,.021*cos(i*PI/4+k*PI+j*PI)))
   paths.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts),n*4,.026,9,false))
  }
  for(let i=0;i<n;i++){
   const x=(i-n/2)*space
   const m=mat((j?['#527b99','#315a79','#3b6684']:['#6b9bb0','#6391a7','#90b0ba'])[i%3],.81)
   const t=mesh(loom,paths[i%2],m,j?x:0,j?0:x,0,false)
   t.rotation.z=j*PI/2
   t.scale.y=.86+r()*.17
  }
 }
 for(let i=0;i<80;i++){
  const x=r()*2.8-1.4,y=r()*4-2
  line(loom,'#a2bfc4',[[x,y,.027],[x+.003,y+.058,.059],[x-.015,y+.14,.037]],.0018,6)
 }
}
export function filmMaterial(wet=false){
 return new T.ShaderMaterial({
 transparent:wet,depthWrite:!wet,
 vertexShader:`varying vec3 n;varying vec3 eye;
 void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);eye=-p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec3 n;varying vec3 eye;
 void main(){
 vec3 N=normalize(n); vec3 E=normalize(eye);vec3 R=reflect(-E,N);
 float f=pow(1.-max(dot(N,E),0.),1.35);
 float l=max(dot(N,normalize(vec3(-.45,.71,.7))),0.);
 vec3 c=mix(vec3(.025,.268,.458),vec3(.826,.985,1.),.153+.847*l);
 c=mix(c,vec3(.92,.99,1.),.41*f);
 float high=pow(max(dot(R,normalize(vec3(-.66,.78,.08))),0.),14.);
 float studio=smoothstep(.75,.83,R.y)*(1.-smoothstep(.54,.66,abs(R.x+.16)));
 float edge=(1.-smoothstep(.005,.12,abs(R.x-.81)))*smoothstep(-.4,.48,R.y);
 float shine=high*.77+studio*.7+edge*.55+pow(max(dot(R,normalize(vec3(.42,-.81,.27))),0.),27.)*.62;
 c+=vec3(.14,.12,.17)*sin(8.*R.z+vec3(0.,2.,5.))*f+shine;
 gl_FragColor=vec4(c,${wet?'clamp(.19+.84*f+shine,.14,1.)':'1.'});
 #include <colorspace_fragment>
 }`})
}
function foam(p,mode){
 const r=random(8841),drops=[],silk=filmMaterial(),shell=filmMaterial(true),wet=mode!='foam'
 const amount=wet?(mode==='mist'?236:38):935
 for(let i=0;i<amount;i++){
  const a=r()*tau,d=Math.sqrt(r()),size=wet?(mode==='mist'?.005+.039*r()**3:.016+.169*r()**3):.022+.108*r()**4
  let x=.964*d*cos(a),y=.738*d*sin(a)
  if(wet){x=r()*2.58-1.29;y=r()*3.7-1.85}
  if(i===0&&wet){x=.02;y=.05}
  const h=wet?size:.056+.42*(1-d*d)+.078*r(),radius=i===0&&wet&&mode!='mist'?.245:size
  const o=ball(p,(wet||i%5===0)?shell:silk,x,y,h,radius)
  o.castShadow=false
  drops.push({o,x,y,h,radius,d,k:r()})
 }
 if(!wet)for(let i=0;i<16;i++){
   const x=r()*1.4-.7,y=r()-.5
   const o=ball(p,shell,x,y,.613,.058+r()*.119);o.castShadow=false
 }
 return (u,t)=>{
  for(const {o,x,y,h,radius,d,k} of drops){
   let s=wet?1:.14+.86*step(-.31+.31*d,.29+.44*d,u)
   s*=radius*(1+.031*sin(7*t+k*6))
   o.scale.set(s,s,wet&&mode!='mist'?.795*s:s)
   o.position.set(x+(mode==='mist'?.59*u:0),y-(wet?(mode==='mist'?1.3:.197)*u*(.3+k):0),wet?.56*h:h*s/radius)
  }
 }
}
function create(kind,env){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,9/16,.01,20)
 scene.environment=env;scene.environmentIntensity=.49
 scene.background=new T.Color('#146777')
 scene.add(new T.HemisphereLight('#fffcdf','#5d88cc',.98))
 const key=new T.DirectionalLight('#fff2d5',2.47);scene.add(key)
 const rim=new T.PointLight('#c0fcff',4.13,6);scene.add(rim)
 const model=group(scene)
 if(kind==='fabric')threads(model)
 else if(kind==='leather'||kind==='foam')panel(model)
 else box(model,mat(kind==='serum'?'#e9976a':'#137d91',.23),0,0,-.164,10,12,.32)
 const move=['foam','water','serum','mist'].includes(kind)?foam(model,kind):null
 return (renderer,u,t)=>{
  if(move)move(u,t)
  key.position.set(-3+u*4,2,1.9)
  rim.position.set(1.8-3.3*u,-.48,1.28)
  const wide=kind==='fabric'
  cam.position.set(-.72+.91*u,wide?-1.02:-1.24+.26*u,(wide?3.89:5.24)-.79*u)
  cam.lookAt(.03+.16*(u-.5),0,.12)
  cam.rotateZ(.15-.19*u)
  renderer.render(scene,cam)
  return renderer.domElement
 }
}
export async function macros(renderer,env,shots){
 const photos={},modes={}
 for(const s of shots){
  if(s.photo&&!photos[s.photo]){
   const img=new Image();img.src='/photos/'+s.photo;await img.decode();photos[s.photo]=img
  }
  if(s.texture&&!s.photo&&!modes[s.texture])modes[s.texture]=create(s.texture,env)
 }
 return (shot,t,progress)=>{
  const u=progress??step(shot.start,shot.end,t)
  if(shot.photo)return photos[shot.photo]
  if(!modes[shot.texture])throw Error('Unsupported texture '+shot.texture)
  return modes[shot.texture](renderer,u,t)
 }
}
export function crop(q,img,x,y,w,h,zoom=1){
 const z=Math.max(w/img.width,h/img.height)*zoom,sw=w/z,sh=h/z
 q.drawImage(img,(img.width-sw)/2,(img.height-sh)/2,sw,sh,x,y,w,h)
}
