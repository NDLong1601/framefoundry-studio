# Diễn xuất và máy quay V4

## Từ giọng đọc đến cảnh

Xem plan.json và chạy direct. Mốc đầu mỗi cảnh bám từ trong bản thu, có thể cho động tác lấy đà sớm vài khung. Phân loại từ khóa có thể nhầm câu hỏi, phủ định, giá không có đơn vị, hoặc nhầm tên thành phần với cấu tạo. Đọc trọn câu trước khi chốt. Có thể đổi view, ghi đè stage, mood và light trong từng cảnh. Khi bỏ stage và mood, chúng được suy ra tại lúc biên dịch.

| view | stage mặc định | mood | Điểm cần thấy |
| --- | --- | --- | --- |
| context, problem | actor | curious, concern | Vật đang dùng hoặc một trở ngại thực tế |
| locate | actor | focus | Hướng nhìn, tay và điểm cần soi |
| action | bench | focus | Trước, lúc tiếp xúc và sau khi nhả |
| macro, section | macro, section | focus | Vùng được phóng to giữ đúng phía |
| compare | compare | curious | Cùng cỡ, ánh sáng và tiêu chí |
| caution | actor | stop | Cử chỉ dừng và nguồn của lưu ý |
| pack, offer | pack | joy | Nhãn ảnh thật, đủ vật và thông tin đã đối chiếu |
| result | actor | joy | Nhân vật quay lại hoạt động lúc đầu |

Có thể dùng stage room để kể qua bối cảnh hay mood surprise cho khoảnh khắc phát hiện. light nhận day hoặc night. character.coat chọn amber, marine hoặc berry. character.style chọn tuft hoặc clip. grain mặc định bật trên V4. Đặt false để tắt hạt sáng. Trong V4, actor đọc character và mood, room và lightPass đọc light. Khi viết story.js, dùng direct của direction.js để chọn stage và giữ đường diễn riêng của cảm xúc mặc định. Cảnh không có nhân vật sẽ không đổi tóc hoặc áo. Mẫu chỉ phóng to ảnh với macro và section để đánh dấu bố cục, chưa tạo phần bên trong. Với compare hãy cung cấp thêm photo của mẫu thứ hai. Thay cảnh nháp bằng hình đã được biên tập trước khi xuất phim.

## Cảnh cầm vật

Hệ tọa độ 1080 × 1920. actor nhận tâm mặt x,y và tỉ lệ k. Chừa khoảng 320k phía trên cho tóc, 350k khi búi. Mắt dx,dy trong khoảng −1 đến 1. Xoay đầu bằng turn, nod, tilt. Dùng joy, frown, close, startle trong khoảng 0 đến 1. Di chuyển mắt trước đầu, đầu trước vai, rồi tay mới hành động. Thử nhịp lấy đà 0,12 s, chuyển động 0,25 s, nhìn kết quả 0,45 s và sửa theo tốc độ lời.

Ví dụ dưới đây dùng cho hộp có cạnh đáy làm gốc. Đổi kích thước, điểm nắm và tư thế cho đúng vật thực tế. Chèn vào mô-đun cạnh story.js.

```js
import {actor,transform} from './character.js'
import {room,lightPass} from './room2d.js'
import {group,photo,step} from './lab.js'
import {caption,rays} from './cinema.js'

export function lift(q,img,plan,{t,age,s,clean}){
 const v=step(.14,.57,age),night=s.light==='night'
 const x=540,y=1260-94*v,a=-.07*v,h=Math.min(389,490*img.height/img.width)
 const w=h*img.width/img.height
 room(q,t,{pan:21*v,night})
 const grip=side=>{
  const [X,Y]=transform(x,y,1,a,side*w*.33,0)
  return {x:X,y:Y+12,mode:'support',angle:a,elbow:[540+side*270,1070]}
 }
 const hands=actor(q,t,{...plan.character,x:514,y:560,k:.91,
  dx:.16,dy:.88,nod:.21,tilt:.09*v,joy:s.mood==='joy'?.86:0,
  startle:s.mood==='surprise'?v:0,frown:s.mood==='concern'?.7:0,
  left:grip(-1),right:grip(1),defer:true})
 group(q,x,y,1,()=>photo(q,img,0,0,h),a)
 hands()
 lightPass(q,t,21*v,night)
 if(!clean){
  if(s.mood==='surprise')rays(q,270,429,age-.16)
  caption(q,s.focus,160,91)
 }
}
```

left và right là hai phía màn hình. Chọn hold, support, open, point hoặc up. Đặt elbow khi cổ tay gần vai khiến khuỷu tự động bị gập sai. Dùng defer để vẽ ngón tay trước vật sau khi vẽ thân và cánh tay. Nếu vật nghiêng, tính lại vị trí tay, bóng và điểm đánh dấu bằng cùng phép transform. Kiểm tra ngón tay xuyên nhãn, mép hộp rời lòng bàn tay, vai nhảy hoặc cánh tay bị kéo dài.

## Chuyển góc và ánh sáng

- Phân biệt lớp xa, mặt bàn và vật sát máy bằng tốc độ dịch chuyển. Dùng room với bench:false nếu cần vẽ bàn riêng bằng desk. Đổi ngày đêm khi câu chuyện cần thời gian trôi. Dùng ánh sáng và cử chỉ nhất quán để người xem biết đang ở cùng địa điểm.
- Gọi spotlight để giảm sáng quanh vùng chú ý, focusRing cho đường viền, rays cho phản ứng, halo cho nhịp rung và sweep cho chuyển cảnh. Chọn hiệu ứng theo nguyên nhân, kết thúc sau khi mắt đã đến đúng điểm. Tránh quét qua nhãn, mặt và chữ quan trọng.
- Muốn chuyển vào chi tiết, giữ một điểm neo trên vật rồi phóng camera quanh điểm đó. Dùng bố cục tiếp nối, cùng màu và chiều tiếp xúc. Khi lau hoặc chà, chỉ đổi vùng đã đi qua. Khi quay lại cảnh rộng, cho thấy hệ quả trên cùng vị trí.
- Với inspect, giữ biểu cảm, vật và thao tác khi clean=true, ẩn tiêu đề, thẻ và dấu giải thích. Nếu mất chữ mà không hiểu chuyện, sửa tư thế hoặc góc máy. Khi xem có chữ, kiểm tra cả các dấu tiếng Việt, đường nối, nhãn sự kiện và phụ đề hai dòng trên màn hình nhỏ.
