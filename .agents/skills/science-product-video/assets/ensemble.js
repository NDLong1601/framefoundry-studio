import {path,box,group,oval,circle,stroke,grad,spark,white,ink,cos,sin} from './lab.js'

import {portrait as beautyFace} from './portrait.js'

export function palette(profile){
 const [hair,glint,coat,shade,light,shirt,trim]=profile.colors
 return {hair,glint,coat,shade,light,shirt,trim,profile}
}

export function wardrobe(q,p){
 const {coat,shade,shirt,light,trim}=p
 const d=p.profile.suit
 const shape='M-229 751L-218 343Q-223 216 -69 194H75Q221 209 221 347L240 751Z'
 const mask=path(q,shape,grad(q,-211,316,202,618,shade,coat,coat,light),shade,9)
 q.save();q.clip(mask)
 box(q,-79,123,158,135,36,'#da694f')
 if(d==='lab'||d==='sailor'){
  path(q,'M-128 184L0 487L124 186L38 259L-63 242Z',shirt)
  if(d==='lab'){
   for(const s of [-1,1])group(q,0,0,s,()=>{
    path(q,'M88 206L168 305L112 339L143 368L0 530Z',light,shade,7)
   },0,1)
   box(q,78,413,110,78,12,shade)
   box(q,84,408,100,69,9,light);circle(q,109,433,12,trim)
   stroke(q,[[133,433],[167,433]],shirt,7)
   for(let j=0;j<3;j++)circle(q,-24,543+j*71,11,shade)
  }else{
   path(q,'M-196 206L-111 208L0 382L126 188L205 218L0 438Z',white)
   path(q,'M-150 238L0 404L154 229',null,shirt==='#fff1c7'?shade:shirt,9)
   path(q,'M-20 400L-104 352V452L-13 419L100 458V347Z',trim);circle(q,0,403,28,light)
  }
 }else if(d==='overalls'||d==='apron'){
  for(const x of [-136,136])box(q,x-27,206,54,235,14,shirt)
  box(q,-166,343,332,500,39,shirt)
  for(const x of [-136,136])circle(q,x,371,13,trim)
  box(q,-99,423,198,131,15,null,coat,8)
  if(d==='apron')spark(q,0,485,52,trim)
  else for(let j=0;j<3;j++)box(q,5+25*j,389-j*15,15,88,6,j===1?light:trim)
 }else if(d==='armor'){
  box(q,-166,256,332,334,72,shade)
  box(q,-148,269,296,299,61,shirt)
  circle(q,0,419,99,glowBlue,trim,12);spark(q,0,419,59,white)
  for(let j=0;j<5;j++)box(q,j*51-120,630,31,46,11,shade)
 }else if(d==='stripes'){
  for(let j=0;j<6;j++)box(q,-258,253+j*93,520,39,0,shirt)
  path(q,'M-206 210Q26 407 191 197L115 215Q0 279 -116 214Z',trim)
 }else if(d==='team'){
  for(let j=0;j<3;j++)stroke(q,[[-214,445+46*j],[219,270+46*j]],j===1?trim:light,19)
  path(q,'M-111 204L0 331L115 199',null,shirt,31)
  path(q,'M-21 462H58L9 519H51L-42 625L-12 555H-56Z',white)
 }else if(d==='cape'){
  path(q,'M-212 196Q-104 404 213 333L234 204Z',trim)
  path(q,'M-20 320L-135 595L-61 566L-20 600L33 320Z',trim)
  circle(q,0,324,47,shade);spark(q,0,324,34,light)
 }else{
  box(q,-14,221,28,542,0,shirt);box(q,-4,271,9,481,0,trim)
  if(d==='zip'){
   for(let j=-2;j<=2;j++)box(q,125+23*j,402+24*Math.abs(j),12,110-43*Math.abs(j),6,trim)
   box(q,-17,295,34,56,10,white)
  }else{
   for(const x of [-126,126]){
    box(q,x-62,382,124,121,16,shade);box(q,x-64,375,128,48,9,light);circle(q,x,407,10,shirt)
   }
   path(q,'M-178 205L6 383L188 199Q0 301 -178 205Z',trim)
  }
 }
 q.restore()
}
const glowBlue='#0c8198'
function fringe(q,p,kind){
 const c=grad(q,-104,-245,12,-54,p.glint,p.hair)
 if(kind==='spike'){
  path(q,'M-217 24L-256 -110L-210 -101L-241 -209L-125 -192L-155 -309L-40 -244L29 -348L64 -260L185 -308L160 -220L258 -202L207 -116L222 -7L143 -110L-159 -101Z',c)
  path(q,'M-231 -128Q4 -194 216 -123L204 -67Q-6 -119 -216 -67Z',p.trim)
  path(q,'M-38 -105L5 -123L-6 -108L34 -120L-17 -87L-7 -105Z',p.shirt)
 }else if(kind==='beanie'){
  box(q,-222,-298,444,238,127,p.coat,ink,8)
  box(q,-248,-170,496,110,45,p.trim,ink,8)
  for(let i=-5;i<=5;i++)stroke(q,[[i*38,-144],[i*38,-89]],'#14335040',9)
  box(q,87,-160,83,75,13,p.shirt);spark(q,128,-124,28,p.light)
 }else if(kind==='curl'){
  for(let i=-3;i<=3;i++){
   const x=i*62,y=-192+10*i*i
   circle(q,x,y,74,p.hair);circle(q,x-11,y-14,57,c)
   path(q,'M'+(x-42)+' '+y+'q27 -52 60 -24',null,p.glint,12)
  }
  for(let i=0;i<6;i++)circle(q,171+34*cos(i*1.047),-125+34*sin(i*1.047),21,white)
  circle(q,171,-125,24,'#ffbd38')
 }else if(kind==='cap'){
  path(q,'M-231 12Q-278 -268 -41 -273Q188 -306 221 -135L-185 -66L-208 51Z',p.coat,ink,8)
  path(q,'M-180 -78Q-31 -188 211 -146Q381 -75 243 -67Q37 -102 -180 -78Z',p.light,ink,7)
  path(q,'M-81 -156L-13 -236L42 -167Z',white);circle(q,57,-222,15,p.trim)
 }else if(kind==='phones'){
  path(q,'M-218 -11L-208 -186L-78 -253L-113 -299Q-12 -266 136 -261L244 -166L184 -73L71 -146L-157 -62Z',c)
  path(q,'M-222 -39C-212 -375 220 -375 217 -33',null,p.trim,27)
  for(const s of [-1,1]){
   box(q,s*216-43,-53,86,171,33,p.shirt,p.glint,9)
   box(q,s*231-7,-25,14,108,7,p.trim)
  }
  path(q,'M-125 -101L29 -188L-20 -151L70 -172Z',p.glint)
 }else if(kind==='bob'){
  path(q,'M-229 73L-242 -108Q-227 -263 0 -269Q238 -262 236 -91L223 97L170 -83L114 -82L93 -119L87 -81L-148 -79Z',c)
  for(let j=0;j<2;j++)stroke(q,[[-178,-155+j*31],[-100,-181+j*31]],p.trim,17)
  path(q,'M-51 -215Q51 -259 135 -198',null,'#ffffff34',15)
 }else{
  path(q,'M-218 14Q-282 -225 -56 -253Q161 -313 221 -83L205 60L152 -75Q112 -84 69 -155Q-60 -40 -166 -65L-201 58Z',c)
  path(q,'M-156 -114Q-38 -122 26 -193',null,p.glint,13)
  if(kind==='beret'){
   oval(q,-41,-225,259,108,p.trim,ink,8,-.21)
   stroke(q,[[-67,-293],[-54,-360]],p.trim,28);spark(q,124,-232,38,white)
  }else{
   for(let i=0;i<2;i++)stroke(q,[[119+i*34,-151],[151+i*33,-115]],p.trim,13)
  }
 }
}

export function portrait(q,p,t,o){
 const {dx=0,dy=.2,turn=0,nod=0,tilt=0,startle=0,joy=0,frown=0,close=0}=o
 const a=p.profile,h=a.hair,bot=h==='robot',pet=h==='panda',square=h==='beanie'||h==='spike'
 const shade=q.sceneDirection?.s?.lipShade
 if(shade)return beautyFace(q,a,t,0,0,.634,{headOnly:true,shade,look:dx,tilt,smile:.65,concern:frown})
 const outline=bot?p.shade:ink, dark=bot?p.trim:ink
 group(q,0,0,a.sx,()=>{
  if(h==='bob')box(q,-245,-196,490,427,112,p.hair)
  if(h==='beret')path(q,'M-227 357Q-330 16 -211 -136Q-36 -316 170 -149Q269 54 267 385L107 286L99 60L-121 84L-114 293Z',p.hair)
  if(h==='bun'){
   circle(q,-63,-220,119,p.glint);circle(q,-58,-212,111,p.hair)
   stroke(q,[[-166,-193],[45,-241]],p.trim,23)
  }
  if(h==='curl')for(let i=0;i<14;i++)circle(q,192*cos(i*.45),192*sin(i*.45)-29,83,p.hair)
  if(bot){
   stroke(q,[[0,-145],[0,-324]],p.shade,22);circle(q,0,-334,33,p.trim,ink,9)
   box(q,-267,-74,534,154,54,p.shade,ink,7)
   box(q,-223,-209,446,408,111,p.coat,ink,11)
   box(q,-196,-157,392,320,88,p.shirt,p.trim,6)
   path(q,'M-189 -56Q-181 -144 -125 -143H91L-116 100Z','#ffffff0d')
  }else if(pet){
   for(const s of [-1,1]) group(q,0,0,s,()=>{
    path(q,'M89 -178Q231 -350 218 -185L202 -40Z',white,p.hair,10)
    path(q,'M134 -162L195 -218L187 -85Z',p.shirt)
   },0,1)
   oval(q,0,8,236,197,p.glint,p.hair,9)
   for(const s of [-1,1])group(q,0,0,s,()=>{
    path(q,'M0 89Q28 39 111 46Q189 54 237 6Q237 153 0 207Z',white)
    oval(q,86,12,57,89,p.hair,null,0,.32)
    oval(q,94,-94,49,18,white,null,0,.25)
   },0,1)
  }else{
   for(const s of [-1,1]){
    oval(q,197*s,28,44,54,'#ffb478',outline,6)
    oval(q,203*s,35,20,30,'#e37458')
   }
   const face=grad(q,-184,96,182,-59,'#eb7759','#ffb379','#ffda9f')
   if(square)box(q,-198,-178,396,385,93,face,outline,9)
   else if(h==='beret'||h==='phones')path(q,'M-194 -33Q-198 -202 -30 -211Q233 -226 201 38Q169 172 13 222Q-161 179 -194 -33Z',face,outline,7)
   else oval(q,0,0,211,208,face,outline,7)
   if(h==='beanie'){
    path(q,'M-201 -18L-152 91Q-91 48 0 79Q111 49 154 85L203 -10L190 148Q179 224 9 243Q-166 231 -194 155Z',p.glint,ink,7)
    oval(q,0,128,84,55,'#fff0ca')
   }
  }
  group(q,24*turn,16*nod,1,()=>{
   const blink=1-Math.max(close,Math.max(0,cos(t*3.1*a.tempo+.31))**91)
   for(const s of [-1,1]){
    const x=85*s,y=9+3*nod
    const height=(bot?40:h==='beret'?31:h==='beanie'?24:42)+startle*11-joy*8
    if(!pet&&!bot&&h!=='beanie')oval(q,s*132,69,32,15,'#ff745d88')
    if(blink<.18||bot&&joy>.5)path(q,'M'+(x-32)+' 10q32 -36 64 0',null,dark,11)
    else if(bot)box(q,x-18+dx*15,y-height*blink+dy*9,36,2*height*blink,18,p.trim)
    else if(h==='bob'||pet||h==='curl'){
     oval(q,x+dx*16,y+dy*14,22,height*.86*blink,ink)
     circle(q,x+dx*16+6,y+dy*14-11,7,white)
    }else{
     oval(q,x,y,44,height*blink,white,ink,5)
     q.save();q.clip()
     oval(q,x+dx*20,y+dy*18,23,34,ink)
     circle(q,x+dx*20+6,y+dy*18-11,8,white);q.restore()
    }
    if(!bot)group(q,x,-48-17*startle+11*frown,1,()=>path(q,'M-32 3Q0 -12 31 4',null,pet?white:ink,square?16:10),s*(.4*frown-.12))
    if(h==='bun')circle(q,x,y,68,'#88dfff25',p.hair,11)
    if(h==='beret')stroke(q,[[s*113,-6],[s*146,-27]],ink,10)
   }
   if(h==='bun')stroke(q,[[-16,4],[16,4]],p.hair,11)
   if(!bot)oval(q,turn*9,pet?75:62,pet?35:14,pet?22:9,pet?ink:'#e46e50')
   const mouth=h==='beanie'?130:111
   if(startle>.5)oval(q,0,mouth,22,29,dark)
   else if(joy>.5&&!bot){
    path(q,'M-43 '+mouth+'q42 9 86 -4q-31 73 -86 4',ink)
    oval(q,4,mouth+24,19,7,'#ea6362')
   }else path(q,'M-33 '+mouth+'q34 '+(30-60*frown)+' 66 -4',null,dark,10)
  })
  if(!pet&&!bot)group(q,0,0,1,()=>fringe(q,p,h),.015*sin(t*4)+.026*turn)
 },tilt,a.sy)
}
