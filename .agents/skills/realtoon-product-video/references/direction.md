# Chọn, biên tập và kiểm tra cảnh V3

## Lịch cảnh

studio.py new chia lời thành các cụm nháp. direct đọc mỗi phụ đề và vùng lời gốc tương ứng, đối chiếu quy tắc trong scripts/intent.py và scripts/director.py rồi ghép các nhịp kề nhau. Đầu ra shots.json có word, start, end, kind, camera, label, sound, trigger và speech. Kiểm tra phần văn cảnh cả trước và sau mỗi trigger. Khi đầu cảnh sai thời điểm, chia lại captions theo mốc từ rồi mới chỉnh direction. Thời gian dùng giây, từ đếm từ 0. Giữ cả cụm phủ định hoặc số tiền liền nhau.

Ví dụ trích plan.json trong một dự án có các câu bắt đầu tại 37, 62 và 76.

```json
{
  "version": 3,
  "autoSound": true,
  "music": {"track": "energetic", "db": -11},
  "fxGain": 0.38,
  "direction": {
    "37": {"kind":"foam", "photo":"foam.jpg", "sound":"spray", "label":"Bọt vệ sinh"},
    "62": {"kind":"leather", "label":"Da trơn"},
    "76": {"kind":"warning", "texture":"fabric", "sound":"tap", "label":"Hạn chế dùng"}
  },
  "cues": [[38, "fizz", 0.22, 1.2]]
}
```

Chỉ dùng photo nếu có tư liệu phù hợp. Cung cấp label, sound, texture, camera và value khi cần thay ý nghĩa cảnh. sound nhận null để tắt âm tự chọn tại mốc. Tránh đặt cue tay trùng cue tự động. Cụm không khớp về story hoặc nối cảnh trước. Khi xử lý chuỗi số, chuyển giá và điểm sao thành số đã đối chiếu bằng tai. Nếu chưa chắc, giữ chữ trung tính và tránh biến nhận xét của nhà bán thành cam kết.

## Cụm từ, phản ứng và điểm nhấn

Đây là một đoạn kế hoạch minh họa cho hai câu. Khi ghép vào dự án, giữ cả mốc mở đầu và những câu khác. Gắn tên với cụm từ duy nhất trong timeline. Nếu mốc bị thiếu hoặc lặp lại, mở rộng cụm cho đủ ngữ cảnh. Hệ thống từ chối đoán thời điểm.

```json
{
  "version": 3,
  "anchors": {"morning":"sáng mai", "damp":"thành không"},
  "captions": [["morning","Sáng mai đi lại"],["damp","thành không kịp khô."]],
  "direction": {
    "morning":{"kind":"morning","mode":"hypothesis","target":"cổ giày","action":"Đưa chân đến gần","result":"Sắp xỏ giày","fx":"none"},
    "damp":{"kind":"damp","mode":"hypothesis","target":"mũi giày","action":"Chân khựng lại","result":"Giọt rơi xuống sàn","fx":"wet","sound":null}
  },
  "subtitleY":{"damp":1557},
  "cues":[["damp","splash",0.39,1.32]]
}
```

Trong callback sau khi máy đã cập nhật, chiếu điểm trên đối tượng Three.js vào khung hình. Dùng tọa độ cục bộ đo từ lưới và đánh giá lại ở khung đầu, giữa, cuối. Khi vật quay khuất, chuyển góc hoặc kết thúc chú thích.

```js
import {anchor,iris,alertPoint,trace} from './signals.js'
// Trong callback nhận ctx, sau khi cập nhật view và các vật.
const dt=t-at('damp')
const pt=anchor(shoe,cam,1.14,.47,.442)
iris(ctx.q,pt,.9*step(0,.24,dt)*(1-step(.97,1.19,dt)),478)
alertPoint(ctx,pt,'Vẫn ướt!',dt,{loc:[359,867],size:69,hold:1.2})
trace(ctx.q,anchor(pool,cam,.27,0,0),dt-.505,{rx:147})
```

- Mẫu tổng quát nối target bằng tên brow, chest, product. Với điểm mới, thêm nó vào targets trong story.js hoặc gọi anchor trực tiếp. Mục target chỉ mô tả ý định cho đến khi gắn với lưới thật. signal vẽ các hiệu ứng spot, pulse, wet, stress, itch, odor, heat, cold, caution, check, cross, clock, reveal. Tự dựng hành động như xịt bọt, ma sát, lau. Xem cách nối các điểm trong [mẫu bố cục](../assets/starter.js) rồi biên đạo từng nhịp trong story.js.
- Đặt vòng quanh triệu chứng hoặc vấn đề có thật trong kịch bản. Ví dụ nhân vật co người trước, vòng xung xuất hiện tại chỗ bàn tay ôm, đường dẫn hiện khoảng 0,06–0,32 giây, thẻ bật sau 0,21 giây. Chuyển sang giày bằng một giọt nước có hướng rơi và chân rút lại. Giữ tín hiệu đủ lâu để đọc. Kiểm tra ở kích thước điện thoại. Khi cần gợi thời gian, để ánh sáng và kim đồng hồ cùng đổi.
- Đọc lại câu phủ định nguyên vẹn. Nếu voice phủ nhận số liệu, kiểm tra trực tiếp rồi dùng kind negative và reviewed true để giữ câu phủ định và bỏ thẻ số. Với khuyến cáo hạn chế, ghi nguồn khuyến cáo, ngừng thao tác và rút dụng cụ. Khi so sánh hai vật liệu, tách hai mốc hoặc bố trí hai vùng, tránh áp kết luận của chất liệu này lên chất liệu kia. Đối chiếu cartSide với trái hoặc phải trong lời.
- Khi kiểm tra thao tác, so vị trí từng đầu lông với mặt lưới bằng Raycaster. Ép lông và theo dõi vùng khăn đi qua. Kiểm tra ở từng khung quanh điểm chạm. Xem kết quả ở góc máy đứng yên bằng inspect và xem lại thẻ chuyển động bằng stills. Các phép đo hình học hỗ trợ kiểm tra bằng mắt.

## Hình ảnh và chữ

- assets/starter.js là mẫu tổng quát. Trong build nhận active, shots và macro. Đọc const shot=active(t) ở mỗi frame. shot.camera gợi ý medium, macro hoặc pack. Chọn chuyển động phù hợp cho story.js riêng. Sử dụng shot.start và shot.end để tính tiến trình. Chuẩn bị cảnh từ đầu để tua ngẫu nhiên chính xác.
- assets/texture.js có foam, mist, serum, water, leather, fabric. Các mô phỏng dùng lưới, vật liệu và camera macro riêng, mang tính minh họa. Xem crop và macros trong tệp. Vẽ trong callback 2D sau khi render chính, dùng crop(ctx.q,ctx.macro(shot,t),0,0,1080,1920). Vẽ ngay sau mỗi lần gọi macro vì các khung 3D dùng chung canvas. Có thể cắt bằng ctx.q.clip() cho khung tròn hoặc chia đôi.
- Với ảnh thật hoặc ảnh minh họa có sẵn, chép bản được phép dùng vào thư mục project, đặt tên ASCII gồm chữ, số, dấu chấm, gạch nối hoặc gạch dưới. Hỗ trợ PNG, JPG, JPEG, WebP. Khai báo photo ở direction, ánh xạ này ưu tiên ảnh trước mô phỏng. Chọn ảnh sạch chữ, kiểm tra phần bị crop và đúng biến thể. Không dùng hiệu ứng làm thay đổi hình dạng chất liệu. Khi cần tạo ảnh riêng, bám tư liệu đúng SKU và nêu nguồn minh họa.
- assets/motion.js có ribbon, headline, steps, pin, offer, star, gleam, shine và labelCard. Truyền ctx, age tính từ đầu cảnh và thông số theo hàm. Tách vùng phụ đề y=1460. Với pin bám vật, đổi điểm từ hệ tọa độ vật sang thế giới rồi project(cam). Với price, rating, chỉ hiển thị số đã xác nhận. Không làm bộ đếm lướt qua giá sai. Khi phụ đề đã diễn đạt đủ, dùng hình khối hoặc tắt thẻ phụ.
- Trong story.js, gọi active(t) để chọn cảnh hiện tại. Tạo lại mốc tên theo lời đọc khi đổi sản phẩm.

## Âm thanh và duyệt

cues nhận [word, sound] hoặc [word, sound, offsetSeconds, gain]. Tên âm gồm tap, pop, swoop, chime, tick, spray, rub, water, wipe, swish, thump, snap, spark, click, coin, fizz, drip, alarm, pressure, splash, step, reverse, cloth. Đặt nguồn phát trùng điểm chạm và chỉ tăng gain khi không lấn lời. Âm tổng hợp có thể tắt bằng fxGain bằng 0. Nhạc giấy dùng energetic hoặc melodic từ papercraft/kit/music qua papercraft/scripts/music.py, tự hạ nhạc theo giọng. Để dùng nhạc tổng hợp V1, thay toàn bộ music bằng {"bpm":104,"gain":0.12}. Đặt gain bằng 0 trong cấu hình tổng hợp để bỏ nhạc.

Duyệt các mốc ngay trước và sau đổi cảnh bằng stills --at. Kiểm tra cả động từ và vật được nói tới. Khi lời nhanh, ưu tiên thấy thao tác đủ lâu. Soi ký tự tiếng Việt, khoảng cách giữa thẻ, chữ bị icon che, lượng bọt, nhãn và góc máy. Đánh giá độ chính xác từng cảnh bằng ngữ cảnh. qa chỉ kiểm tra kỹ thuật tệp.
