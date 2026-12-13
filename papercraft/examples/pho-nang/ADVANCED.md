# Diễn xuất và góc máy nâng cao 5.1–5.5

Áp dụng sau khi đã xác định nhịp kể trong [story.json](STORY.md) và đường đi trong [bản 5.0](ACTION.md). Xem hai kịch bản ở [advanced_demo.py](../../scripts/advanced_demo.py). Giữ nguyên timeline, âm thanh, ảnh gốc và quy trình bìa chibi.

## 5.1 · Bước chân và trọng lượng

Đặt `advancedMotion: true` ở cấp phim để bật chuyển trọng tâm trên nền `acting`. Nhân vật nhún trước khi đi, nghiêng về chân trụ, vung tay đối bên và hãm người lúc dừng. Quãng đường và nhịp đặt chân chạy chung một đồng hồ. Dùng `walk` cho đi thường, `tiptoe` cho bước nhẹ và `run` cho chạy. Đặt `turn` sau khi hạ chân. Khi có đồ nặng, kiểm tra độ với và cho nhân vật thời gian đặt vật trước khi quay đi.

## 5.2 · Cầm và đặt đạo cụ

Ví dụ trích từ cảnh Mai giới thiệu găng tay. Thêm khối sau vào đạo cụ đã có trong `props`.

```json
{
  "standing": true,
  "sway": 0,
  "grasp": {
    "by": "guide", "hand": "L", "anchor": [2.19, 1.53, 0.15],
    "take": {"cue": "đôi bao tay"}, "put": {"cue": "này vào", "offset": 0.53},
    "grip": "pinch", "load": 0.28
  }
}
```

- `anchor` là điểm tì của bàn tay tính từ gốc vật đang dựng đứng, theo trục riêng của vật, đơn vị theo kích thước sau khi thu phóng. Xác định lại khi đổi ảnh hoặc tỉ lệ. Dùng `pinch` để kẹp mép, `wrap` để nắm cán, `open` để đỡ bằng lòng bàn tay. `load` từ 0 đến 1 điều chỉnh độ bù trọng lượng và độ nghiêng.
- Vị trí khai báo là nơi đặt xuống. `grasp.from` là độ lệch ba trục của vị trí nhấc lên so với nơi đặt. Điều khiển tay đang cầm qua `handL` hoặc `handR` trong `acts` để thiết kế đường đi. Mỗi vật có một lượt cầm bằng một tay. Dùng `exchanges` cho trao tay và `openings` cho lịch có bản lề.
- `take` và `put` tính bằng giây từ đầu phim hoặc bằng cụm từ trong timeline. Để trống 0,43 giây trước khi nhấc và sau khi đặt, giữ tối thiểu 0,93 giây. `take: 0` bắt đầu với vật trong tay. Dùng `carried: true` khi nhân vật mang sẵn vật vào đúng đầu một cảnh và vật vắng mặt ở cảnh trước. Hai kiểu cầm sẵn bỏ qua bước nhấc và không dùng `from`.
- Kiểm tra cả vai, khuỷu tay và vật ở cảnh cận. Tránh điều khiển đồng thời cùng vật qua `events`, `idle` hoặc `moves`. Nếu sản phẩm là một ảnh gồm nhiều phần, cả ảnh di chuyển cùng nhau.

## 5.3 · Máy quay theo chân và qua vai

```json
[
  {"t":0,"dist":16.9,"pitch":7,"azim":0.12,"follow":"feet:an","target":[0.78,1.81,0],"frame":[0.48,0.48]},
  {"t":1.1,"dist":11.8,"pitch":6,"azim":-0.63,"follow":"face:an","shoulder":"khoa","target":[0,-0.38,0],"frame":[0.39,0.41],"cut":true}
]
```

`feet` bám gốc giữa hai chân để máy chạy êm. Điều chỉnh độ cao bằng `target`. Với `shoulder`, hai vai cùng xuất hiện tại một địa điểm. Máy tính lại trục nối hai khuôn mặt mỗi khung hình rồi cộng góc `azim` tính bằng radian. Đặt người nghe ở rìa khung. Soi mắt, hướng nhìn, tóc và phần vai tiền cảnh ở cả hai phía khi đảo góc.

## 5.4 · Bạn diễn có nhiệm vụ

Trong mẫu Noel, Hương mang bảng 150.000đ vào, nghe Khoa đề nghị nâng ngân sách, gật đầu rồi cùng ăn mừng. Đặt `beat` trên hành động khởi phát. Bạn diễn dùng `after` kèm `delay` để phản ứng. Tách thời điểm nhìn, gật và đổi tư thế. Kiểm tra người đứng hai bên có che chữ hoặc mặt người giữa trong lúc bước hay không.

## 5.5 · Chọn ý theo ngữ cảnh

`direction.intent: "context"` xếp hạng các cụm còn đủ thời gian diễn, ưu tiên ý cụ thể và hệ quả có nguyên nhân gần trước đó. Ví dụ, trong câu “nhưng đọc luật là muốn xỉu”, bạn diễn chú ý ở “đọc luật”, người chính phản ứng ở “muốn xỉu”. `auto` chọn gợi ý khả dụng đầu tiên. Công cụ in `relation`, `previous` và `score` để kiểm tra mối liên hệ và thứ tự ưu tiên. Điểm dùng để xếp hạng trong câu. Bộ quy tắc chỉ nhận các cụm đã khai báo. Với mỉa mai, phủ định kép hoặc câu dài nhiều chủ thể, đọc lại lời rồi chọn `intent` cụ thể và `on` thủ công.

## Dựng và kiểm tra

Chạy từ gốc kho mã, dùng Python của skill.

```powershell
python -B papercraft/scripts/action_plan.py papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json
python -B papercraft/scripts/advanced_demo.py
python -B papercraft/scripts/validate_film.py papercraft/films/world-review-acting55-gym/film.json --timeline papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json --strict
python -B papercraft/scripts/camera_audit.py papercraft/films/world-review-acting55-gym/film.json
python -B -m unittest discover -s papercraft/scripts -p test_advanced.py -v
```

Thêm `--noel` vào lệnh dựng nếu có bộ nguồn cục bộ `hop-mu-noel-1212-13`. Kết quả ở `papercraft/films/world-review-acting55-noel`. Đo `grasp:rest` khi nhấc và đặt. Sai số khi vật đang bám tay chỉ cho biết điểm neo khớp. Xem thêm `bounds`, kiểm tra vật so với mép ảnh, tóc, ngón và vùng phụ đề trên bản ghép cuối. Dùng cùng nguồn âm thanh để so sánh hai bản.
