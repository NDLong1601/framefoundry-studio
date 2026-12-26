// Ảnh sản phẩm tĩnh. Vẽ trực tiếp: drawProduct(q, photos.hong, x, y, w, h).
// Khi bọc drawImage, chỉ gọi productArgs cho ảnh trong photos và để bộ soát
// ở vòng ngoài. Như vậy bộ soát vẫn nhận ảnh gốc, đúng khung cắt và tỉ lệ.
const CACHE_BYTES=24*1024*1024, MAX_PIXELS=2*1024*1024, MAX_SIDE=4096, MAX_ITEMS=12
const cache=new Map()
let bytes=0, builds=0
export const productCacheInfo=()=>({bytes,builds,items:cache.size,limit:CACHE_BYTES,maxPixels:MAX_PIXELS,maxSide:MAX_SIDE})

// Độ giãn lớn nhất của một pixel nguồn trên màn hình, kể cả máy quay,
// lật ảnh và cắt. Dùng trị kỳ dị lớn nhất để tính cả biến đổi xiên.
export function productScale(q,im,args){
 const w=im.naturalWidth??im.width,h=im.naturalHeight??im.height
 const sw=args.length===8?args[2]:w,sh=args.length===8?args[3]:h
 if(!sw||!sh)return 0
 const sx=args.length===2?1:args.at(-2)/sw,sy=args.length===2?1:args.at(-1)/sh
 const m=q.getTransform(),a=m.a*sx,b=m.b*sx,c=m.c*sy,d=m.d*sy
 return (Math.hypot(a+d,b-c)+Math.hypot(a-d,b+c))*.5
}

// Làm rõ nét chữ ở cỡ gốc trước khi nội suy. Chỉ tăng tương phản sáng tối
// trong khoảng có sẵn của lân cận. Không tác động phần trong suốt, vùng
// sát mép alpha, nền phẳng hay nhiễu rất nhỏ. Giữ nguyên kênh alpha.
function sharpen(data,w,h){
 const y=new Float32Array(w*h),out=data.slice()
 for(let i=0,k=0;i<y.length;i++,k+=4)y[i]=(54*data[k]+183*data[k+1]+19*data[k+2])/256
 for(let row=1;row<h-1;row++)for(let i=row*w+1;i<(row+1)*w-1;i++){
  const k=i*4
  if(data[k+3]<248)continue
  let lo=y[i],hi=lo,sum=0,opaque=true
  for(let j=i-w;j<=i+w;j+=w){
   const a=y[j-1],b=y[j],c=y[j+1]
   if(Math.min(data[j*4-1],data[j*4+3],data[j*4+7])<248){opaque=false;break}
   lo=Math.min(lo,a,b,c);hi=Math.max(hi,a,b,c)
   sum+=(a+2*b+c)*(j===i?2:1)
  }
  if(!opaque||hi-lo<6)continue
  const d=y[i]-sum/16
  if(Math.abs(d)<1)continue
  const gain=Math.min(1.15,15/Math.abs(d))
  const delta=Math.round(Math.max(lo-y[i],Math.min(hi-y[i],gain*d)))
  // Kênh không đổi trong cả ô 3x3 phải giữ nguyên, kể cả trên nhãn bão hoà.
  if(!delta)continue
  for(let ch=k;ch<k+3;ch++){
   let low=data[ch],high=low
   for(let j=ch-4*w;j<=ch+4*w;j+=4*w){
    low=Math.min(low,data[j-4],data[j],data[j+4])
    high=Math.max(high,data[j-4],data[j],data[j+4])
   }
   out[ch]=Math.max(low,Math.min(high,data[ch]+delta))
  }
 }
 return out
}

// Nội suy bậc ba theo từng trục, giới hạn giữa hai mẫu giữa để loại quầng.
// Khi alpha thay đổi, dùng tổ hợp tuyến tính của màu nhân alpha và alpha.
// Không kéo màu của nền trong suốt vào nhãn hay tạo thêm viền mờ.
function expand(src,dst,n,m,rows,stepSrc,stepDst,lineSrc,lineDst){
 for(let j=0;j<m;j++){
  const x=(j+.5)*n/m-.5,k=Math.floor(x),u=x-k
  const i0=Math.max(0,k-1)*stepSrc,i1=Math.max(0,k)*stepSrc
  const i2=Math.min(n-1,k+1)*stepSrc,i3=Math.min(n-1,k+2)*stepSrc
  const h=u*u*(3-2*u),s=.5*u*(1-u)
  for(let row=0;row<rows;row++){
   const start=row*lineSrc,d=row*lineDst+j*stepDst
   const a=start+i0,b=start+i1,c=start+i2,e=start+i3
   if(src[b+3]+src[c+3]===0)continue
   const alpha=src[b+3]
   if(src[a+3]!==alpha||src[c+3]!==alpha||src[e+3]!==alpha){
    const p=alpha*(1-u),q=src[c+3]*u,total=p+q
    dst[d+3]=total
    if(total>0)for(let ch=0;ch<3;ch++)dst[d+ch]=(p*src[b+ch]+q*src[c+ch])/total
    continue
   }
   dst[d+3]=alpha
   for(let ch=0;ch<3;ch++){
    const v=src[b+ch],w=src[c+ch]
    const z=v+h*(w-v)+s*((1-u)*(w-src[a+ch])-u*(src[e+ch]-v))
    dst[d+ch]=Math.min(Math.max(v,w),Math.max(Math.min(v,w),z))
   }
  }
 }
}

function build(im,w,h,W,H){
 const canvas=new OffscreenCanvas(w,h),q=canvas.getContext('2d',{willReadFrequently:true})
 q.drawImage(im,0,0,w,h)
 const src=sharpen(q.getImageData(0,0,w,h).data,w,h)
 canvas.width=W;canvas.height=H
 const tmp=new Uint8ClampedArray(W*h*4),out=q.createImageData(W,H)
 expand(src,tmp,w,W,h,4,4,w*4,W*4)
 expand(tmp,out.data,h,H,W,W*4,W*4,4,4)
 q.putImageData(out,0,0)
 canvas.productOriginal=im
 return canvas
}

// Một độ phân giải cho mỗi ảnh, không phụ thuộc thứ tự dựng các cảnh.
// Giới hạn dung lượng theo từng trang dựng, kể cả khi liên tiếp đổi ảnh.
function enlarged(im,w,h){
 const id=im.currentSrc||im.src,hit=cache.get(im)
 if(hit){
  cache.delete(im)
  if(hit.id===id&&hit.w===w&&hit.h===h){cache.set(im,hit);return hit.canvas}
  bytes-=hit.bytes
 }
 const scale=Math.min(4,MAX_SIDE/Math.max(w,h),Math.sqrt(MAX_PIXELS/(w*h)))
 const W=Math.floor(w*scale),H=Math.floor(h*scale)
 if(scale<1.2||W<=w||H<=h)return null
 const size=W*H*4
 while(cache.size>=MAX_ITEMS||bytes+size>CACHE_BYTES){
  const key=cache.keys().next().value
  bytes-=cache.get(key).bytes;cache.delete(key)
 }
 const canvas=build(im,w,h,W,H)
 cache.set(im,{canvas,id,w,h,bytes:size})
 bytes+=size;builds++
 return canvas
}

export function productArgs(q,im,args){
 const w=im?.naturalWidth??im?.width,h=im?.naturalHeight??im?.height
 if(!w||!h||![2,4,8].includes(args.length)||!q.imageSmoothingEnabled||
    (q.canvas.width<=2&&q.canvas.height<=2)||typeof OffscreenCanvas==='undefined'||
    !(productScale(q,im,args)>1.00001))return [im,...args]
 let up
 try{up=enlarged(im,w,h)}
 catch(error){
  // Ảnh ngoài miền không đọc được pixel vẫn vẽ bình thường như trước.
  if(error.name!=='SecurityError'&&error.name!=='InvalidStateError')throw error
 }
 if(!up)return [im,...args]
 if(args.length===2)return [up,...args,w,h]
 if(args.length===4)return [up,...args]
 const [x,y,sw,sh,...rect]=args,sx=up.width/w,sy=up.height/h
 return [up,x*sx,y*sy,sw*sx,sh*sy,...rect]
}
export function drawProduct(q,im,...args){
 return q.drawImage(...productArgs(q,im,args))
}
