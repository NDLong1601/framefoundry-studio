# Dẫn mắt đến đúng điểm trên vật

## Từ kịch bản đến khung hình

Giữ một vật từ lúc phát hiện đến khi có kết quả. Chọn chỗ có đường may, cạnh hay họa tiết để người xem nhận ra cùng vị trí sau khi phóng đại. Khi chuyển bối cảnh giả định, dùng động tác hoặc tín hiệu thời gian rõ ràng. Với hai vùng, cho người xem biết vùng nào được chạm trước. Màu, hạt và âm thanh thay đổi tại vùng chạm. Dành khoảng nửa giây sau khi dụng cụ rời khung để thấy hệ quả. Giảm chữ nếu tay hoặc điểm chạm bị che.

Trong story.js, định tuyến theo mốc `at` trong plan đã biên dịch. Mỗi cảnh có ít nhất một hàm cho stage dự kiến. Ví dụ với plan có đúng hai mốc, giả sử các hàm vẽ đã được viết cho sản phẩm này.

```js
import {direct} from './direction.js'
export function build({q,plan,img,at}){
 return direct(q,plan,{
  open:{mood:'concern',
        actor:({t,clean})=>showProblem(q,img,t,clean),
        room:({t,clean})=>showObject(q,img,t,clean)},
  demo:{macro:({t,clean})=>showContact(q,at,t,clean)}
 })
}
```

Nếu mood khớp giá trị trong bảng, actor giữ nét mặt động do người dựng viết. Mood khác kích hoạt biểu cảm mẫu. Phối hợp lại cử chỉ, hướng mắt và đạo cụ khi đổi ý nghĩa câu. Stage chưa có hàm vẽ sẽ báo lỗi. Khi so hai cấu hình, luôn ghi cùng danh sách --at cho cả hai lần. Tên tệp tự động làm tròn thời gian đến 0,01 giây. Tránh lặp bảng mốc bằng chuỗi điều kiện thời gian. Dùng giờ gốc cho nhiều cảnh của cùng một thao tác.

## Đo liên tục

Dùng `camera(x,y,k,cx,cy)` để đưa điểm cục bộ (cx,cy) của vật tới (x,y) trên khung thiết kế rộng 1080. Trong `cam.draw(q,fn)`, lấy tọa độ lớp vật bằng `screen(q,u,v)`. Lấy điểm thật dùng cho chú thích bên ngoài bằng `cam.point(u,v)`. So khoảng cách từng khung. Khi có biến đổi phụ, ghi tọa độ sau biến đổi thực của mỗi lớp. Tránh dùng cùng một mảng cho hai lớp. Đoạn vượt 8 px, mất điểm hoặc thay đổi hướng bất ngờ cần xem lại. Đo tọa độ không phát hiện che khuất hoặc sai giải phẫu.

Tạo `contactTrack(points,start,end,sample,120)` một lần khi build. Mỗi điểm là [x,y,nhóm] trong hệ vật. Mỗi lần sample(t) trả danh sách vùng thực sự đang tì lên vật, gồm id, x, y, rx, ry và shape là box hoặc ellipse. Dùng cùng đường chuyển động để vẽ đầu dụng cụ, kể cả độ uốn và nén. Khi nhấc tay, trả danh sách trống. Xác định trạng thái từ `hits[j][id]` là thời điểm đầu tiên vùng đó chạm điểm j. Với hạt di chuyển xa, dùng đường đi của hạt để tính lại va chạm. Mô hình này dành cho điểm bám cố định, vùng tiếp xúc song song hai trục. Không dùng để suy diễn hóa học, độ sạch thực tế hay áp lực.

## Đọc lại dự án V3 cũ

V4 dùng [quy trình kiểm tra V4](verification.md). Phần dưới chỉ dùng cho trace kiểu contact của V3. Cờ clear cũ không kiểm chứng được độ che sau ghép.

`check_contact.py` là phép thử chuyên biệt cho các điểm lần lượt đi qua foam, brush và wipe. Với thao tác khác, viết quy tắc theo sản phẩm. Đừng đổi tên các công đoạn để ép vượt kiểm tra. Chọn đoạn từ trước tiếp xúc đến hết cảnh kết quả. Gọi một lần mỗi khung trong đoạn bằng dữ liệu của các lớp đã vẽ.

```js
q.record({
 kind:'contact', points, // cần có ở khung đầu, nhóm đánh số từ 0
 targets, projected, // hai mảng [x,y] theo cùng thứ tự nhóm
 footprints:track.path.filter(p=>p.time>t-1/30+1e-6 && p.time<=t+1e-6),
 washed, rubbed, removed, // ba mảng chỉ số tích lũy của các điểm đã qua từng bước
 remaining, // số điểm còn lại của từng nhóm
 clear // true khi dụng cụ đã rời và thấy cả kết quả
})
```

`--window` lấy các khung có thời điểm thuộc [đầu, cuối), giữ nhịp trộn nhạc của phim dài. Bản thử dùng AAC mã hóa lại. Số khung đầu là ceil(đầu × 30). Số khung cuối đưa vào check_contact là ceil(cuối × 30) trừ một. Dùng `--reveal` từ khung cần thấy kết quả liên tục. Kiểm tra lại trên bản chính với cùng chỉ số. Lưu contact.json và anchors.csv. Khi dùng video-reference-analysis, chọn object theo số nhóm và layers surface overlay. Với bản cắt, trừ số khung đầu khi đọc phim.

Nghe riêng tiếng xịt, chà, lau. So thời điểm bắt đầu phát hiệu ứng có tính độ trễ trong sound.py với mốc nhìn thấy, dung sai gợi ý hai khung. Âm nền có thể che tiếng dù lịch đúng. Dùng stroke cho một lần kéo, rub cho chuỗi bốn nhịp đều. Khi có người xem độc lập, cho xem bản ẩn chữ tắt tiếng trước và hỏi họ vừa thấy gì, tác động ở đâu, kết quả ra sao. Chỉ báo tỷ lệ nhận ra khi có người xem thực sự.
