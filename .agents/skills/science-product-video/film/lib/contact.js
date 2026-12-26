// Tay của person() với tới một điểm trên vật, bám theo nó rồi trở về nhịp vung.
// S=stance({...o,t}). Điểm [x,y] và thân phải ở cùng hệ toạ độ, trước khi áp máy quay.
import {mix,step} from './lab.js'
import {swing} from './body.js'
import {solve,HAND} from './arm.js'
import {transform,shoulder} from './rig.js'

function joints(S,side,o,hand){
 const A=shoulder({...S,look:o.look},side)
 return solve(A,[(hand.x-S.o.x)/S.k,(hand.y-S.o.y)/S.k,hand.z||0],side,hand)
}

// Kiểm sau khi giải xương, kể cả khi tay với hụt. error tính bằng px, over theo đơn vị thân.
export function palmAt(S,side,o,hand){
 const j=joints(S,side,o,hand)
 const [X,Y]=transform(j.W[0],j.W[1],1,j.th,-side*22*(hand.grip||0),-HAND)
 const x=S.o.x+S.k*X,y=S.o.y+S.k*Y
 return {x,y,error:Math.hypot(x-hand.x,y-hand.y),over:j.over,bend:j.bend,j}
}

// [a,b,c,d] = bắt đầu với, chạm, nhả, vung tự do. Truyền vị trí vật tại chính t.
// pose:'grip' ôm cán, 'push' áp bàn tay, 'nam' kẹp mép. Góc theo radian, lock:1 khoá góc.
export function contact(S,side,o,t,[a,b,c,d],target,opt={}){
 if(side!==-1&&side!==1)throw new RangeError('Tay phải là -1 hoặc 1')
 if(!(a<b&&b<=c&&c<d))throw new RangeError('Mốc tay cần a < b <= c < d')
 const free=swing(S,side,{...o,t})
 if(t<=a||t>=d)return free
 const [x,y]=target
 if(!Number.isFinite(x)||!Number.isFinite(y))throw new RangeError('Thiếu điểm chạm [x,y]')
 const u=t<b?step(a,b,t):t>c?step(d,c,t):1
 const pose=opt.pose==='push'?'flat':opt.pose??'grip'
 // Đưa khuỷu hơi ra trước trong lúc giơ tay. Nếu khuỷu, vai và điểm đích thẳng
 // hàng trong mặt phẳng hình, khuỷu có thể đổi phía chỉ trong một khung.
 const pole=opt.pole??[0,.85,1.4],turn=step(.68,1,u)
 const hand={
  ...free,elbowSide:opt.elbowSide,swing:1-u,x:mix(free.x,x,u),y:mix(free.y,y,u),z:mix(free.z,opt.z??24,u),
  pose:[free.pose[0],pose,u],grip:pose==='grip'?u:0,
  pole:free.pole.map((v,i)=>mix(v,pole[i],u)),
  angle:turn?opt.angle:undefined,aim:turn*(opt.aim??1),lock:turn*(opt.lock??0)
 }
 // solve() còn một sai số nhỏ giữa lần tính cổ tay và lần cập nhật góc cuối.
 // Giữ góc đã tìm để khi vẽ, cổ tay và tâm bàn tay dùng cùng một góc.
 if(u===1){hand.angle=joints(S,side,o,hand).th;hand.lock=1;hand.anchor=[x,y]}
 return hand
}

// person(q,t,{...o,right:R,auto:0,farArm:0}), rồi carry(A.R,R,()=>veVat(q)).
// Vẽ cả khi vật còn trên kệ hoặc đã được đặt xuống, không phải đổi thứ tự lớp bằng tay.
export function carry(arm,hand,draw){
 arm.fore()
 const [from,to,u]=hand.pose
 const pose=u>.5?to:from
 if(pose==='grip'){arm.hand('palm');draw();arm.hand('fingers')}
 else if(pose==='nam'){arm.hand('back');draw();arm.hand('thumb')}
 else{draw();arm.hand('all')}
}
