# Diễn xuất nhân vật · Giai đoạn 3

Dùng `"acting": true` ở cấp gốc trong `film.json`. Với dự án mới, chép cả `acting`, `world` và `stations` từ `world_plan.py`. Dự án lưu từ trước tiếp tục dùng cách dựng cũ khi thiếu `acting`. Khi nâng cấp phim có sẵn, kiểm tra lại tư thế và bố cục vì tỉ lệ đầu và tay đã thay đổi.

Xem [dàn nhân vật và tương tác 3.5](CAST.md) để chọn trang phục, khớp ngón, tư thế, cách bước và các đoạn diễn theo lời.

## Dàn cảnh theo lời

1. Chọn ai nói và ai lắng nghe. Đặt `talk: false` nếu có lời bình ngoài hình. Với nhân vật nói, cung cấp `timeline` hoặc `env` ở 30 fps. Miệng mở theo biên độ đã làm mượt. Có thể bật tắt `talk` trong `acts` để chuyển người nói.
2. Chọn điều khiến nhân vật đổi ý. Cho mắt tìm đến bàn tay, vật thể hoặc bạn diễn trước khi quay đầu. Giữ biểu cảm đủ lâu để đọc trên điện thoại. Đổi ánh mắt riêng không làm mất tư thế tay đang giữ.
3. Để nhân vật thứ hai phản ứng theo điều vừa thấy. Ở mẫu X-Sport, cô gái nhăn mặt trước khi rụt tay vào chữ “giật”. Chàng trai chậm hơn một nhịp, nhìn tay mình rồi ngượng và liếc sang bạn gái. Cận bàn tay chỉ xuất hiện khi hai bàn tay đã chạm nhau.
4. Dùng [máy quay 2.0](CAMERA.md) để cắt từ nguyên nhân sang phản ứng. Cắt góc bằng `camera[].cut` trong cùng hành động. Tránh đặt khớp tay, mắt hay vật chính ở vùng phụ đề. Kiểm tra khung trước, ngay tại và sau mỗi lần chạm, buông hay đổi góc.

Ví dụ trích từ một bản nháp có nhân vật `girl` trên sân khấu `park`. Đặt các mảng này vào phim có `stations`, `shots`, `duration` và các trường giao hàng tương ứng.

```json
{
  "acting": true,
  "props": [
    {"id":"girl","at":"park","type":"girl","role":"date","standing":true,
     "pose":"idle","mood":"happy","look":[-0.92,0.09],"talk":false}
  ],
  "acts": [
    {"id":"girl","t":{"cue":"hẹn hò","offset":0.01},"pose":"reachL",
     "look":[-0.68,-0.95],"handL":[-1.26,1.492,0.528],"dur":0.489},
    {"id":"girl","t":{"cue":"đối phương"},"mood":"pain","blink":true,"dur":0.27},
    {"id":"girl","t":{"cue":"giật nảy","offset":-0.035},"pose":"recoil",
     "mood":"shock","look":[-0.924,0.14],"dur":0.203}
  ]
}
```

## Điều khiển

| Trường | Cách dùng |
| --- | --- |
| `acts[].t` | Giây từ đầu **phim**. Trong bản nháp có thể dùng `cue`, `nth` (lần xuất hiện trong phim, từ 1), `offset` tính bằng giây. Chuyển bằng `camera_cues.py` trước khi dựng. Riêng `camera[].t` vẫn tính từ đầu cảnh. |
| `dur` | Thời gian chuyển tư thế, mặc định 0,28 giây. Khi cần diễn trước một từ, trừ thời gian lấy đà bằng `offset`. |
| `look` | [ngang, dọc] trong khoảng −1 đến 1 theo trục của nhân vật. Dương hướng về +X và lên trên. Kiểm tra hướng nhìn khi máy quay đổi phía. |
| `mood` | `calm`, `worried`, `curious`, `happy`, `shy`, `glow`, `shock`, `sad`, `pain`, `oily`. Thêm `blink: true` trong một hành động để chớp mắt đúng lúc. |
| `pose` | `idle`, `wave`, `talk`, `lift`, `lower`, `inspectHand`, `reachL`, `reachR`, `presentL`, `presentR`, `clasp`, `recoil`, `shy`, `flex`, `cheer`, `pointDown`. |
| `handL`, `handR` | Trong `acts` đặt [x,y,z] của lòng bàn tay tính từ gốc dưới chân, trước khi nhân tỉ lệ 1,36, kích thước của `profile` và `scale`. L là phía −X, R là +X. Tầm với từ vai tối đa 1,18. Nếu tay hụt, di chuyển nhân vật hoặc đạo cụ. |
| `holdL`, `holdR` | `glove`, `dumbbell`, `callus` hoặc `none`. Khi đổi vật giữa cảnh, thời điểm chuyển ở giữa `dur`. |
| `moves` | `style: "walk"` tính nhịp từ quãng đường. Dùng `from`, `to` theo mặt đất [x,z]. `steps` là số bước tối thiểu, từ 2. Chọn `standing: true` khi nhân vật đã đứng sẵn, bỏ sự kiện dựng lại ở đầu phim. Không cộng thêm `idle.bob` hoặc `idle.sway` khi cần chân trụ đứng yên. |

## Các cảnh đã dàn sẵn

- `crossRooms` dùng ba phòng nối nhau. Máy có thể bám `reader` và `book`. Chừa ít nhất một giây sau khi đi hết quãng đường cho động tác mở sách. Mẫu dùng 12 giây đi và 1,4 giây kết.
- Ở `market`, dùng `market:seller`, `market:buyer`, `market:item`. Giữ đoạn trao và nhận trong cùng một cảnh để người mua kịp nắm cả hai quai trước khi người bán buông.
- Ở `kitchen`, bám `kitchen:cook`. Người nấu nhìn lên khi cô gái đi qua. Các vai phụ này cần bật sinh hoạt và bỏ `quiet: true` ở cảnh tương ứng.

Những điểm bám đồ vật được dàn sẵn cho các cảnh trên. Đạo cụ khác cần đặt mốc tay và xem lại tiếp xúc từng góc. Xem thêm các vai phụ và góc quay ở nhà thuốc, bãi biển và sân chạy trong mẫu `neighbours`.

## Kiểm tra và dựng lại

```powershell
python -B papercraft/scripts/acting_demos.py
python -B papercraft/scripts/test_acting.py -v
python -I papercraft/scripts/capture.py papercraft --page films/world-review-acting-gym/index.html --out "$PWD/out/world-3/reel/gym" --size 1080x1920 demo:timeline=11.5,30 --verify-frames 4
```

Đổi `gym` thành `reader` (16 giây) hoặc `market` (12 giây). Ba phim thử dùng chung bối cảnh đã lưu của giai đoạn 2 và không thay lịch sử xoay bản đồ. Với phim mới, chạy quy trình [chuyển mốc và kiểm tra camera](CAMERA.md). Bài kiểm thử mẫu đo vị trí bàn chân, tay, mép sách, quai giỏ, cán muôi và khả năng dựng lại giữa chừng. Vẫn cần xem phim để đánh giá sắc thái, nhịp kể và phần bị che.
