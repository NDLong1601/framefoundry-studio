# Kịch bản dựng

`new` tạo `papercraft/films/<mã>/music-video.json`. Tất cả đường dẫn ảnh và font trong kịch bản tính từ `projects/papercraft/<mã>/assets/`. Nền là PNG, JPEG hoặc WebP dạng đặc, được crop giữa theo 9:16. Lớp động nên là PNG có alpha, cắt sát vật thể để dễ đặt điểm xoay.

Ví dụ cho dự án dài đúng 4 giây. Các tệp ảnh dưới đây là tên minh họa.

```json
{
  "schema": 1,
  "cover_at": 3.3,
  "scenes": [
    {
      "start": 0,
      "end": 2,
      "background": "san-ga-xanh.jpg",
      "particles": "dust",
      "layers": [
        {"image": "nguoi-di-tau.png", "x": 0.47, "y": 0.65, "width": 0.44},
        {
          "image": "canh-tay-cam-den.png",
          "x": 0.56,
          "y": 0.63,
          "width": 0.21,
          "pivot": [0.16, 0.25],
          "keys": [
            {"t": 0.4, "angle": -18},
            {"t": 0.9, "angle": 24},
            {"t": 1.7, "angle": 14}
          ]
        }
      ]
    },
    {
      "start": 2,
      "end": 4,
      "background": "san-ga-don-nang.jpg",
      "transition": "paper",
      "transition_seconds": 0.25,
      "layers": [
        {
          "image": "nguoi-di-tau-cuoi.png",
          "x": 0.47,
          "y": 0.65,
          "width": 0.44,
          "keys": [{"t": 1.2, "y": 0.61, "scale": 1.08}]
        }
      ]
    }
  ],
  "captions": [
    {"start": 0.25, "end": 1.8, "text": "Đèn lên bên hiên", "words": [0.25, 0.56, 0.85, 1.17]},
    {"start": 2.4, "end": 3.85, "text": "Đón một ngày mới", "words": [2.4, 2.72, 3.05, 3.36]}
  ]
}
```

- **Cảnh** nối liên tục từ 0 đến `duration` trong `project.json`. Mỗi cảnh có ít nhất một khung. `transition` là `cut` mặc định, `paper` hoặc `dissolve`. Chuyển cảnh diễn ra trong đầu cảnh mới trên khung cuối của cảnh cũ. `transition_seconds` mặc định 0,2, tối đa 1 và phải nằm trong cảnh. `particles` tùy chọn gồm `snow`, `dust` hoặc `petals`.
- **Lớp** xếp từ sau ra trước. `x`, `y` là tọa độ neo theo phần khung hình (mặc định 0,5). `width` là chiều ngang theo phần khung, giữ tỷ lệ ảnh. `pivot` là tọa độ neo bên trong ảnh từ 0 đến 1, mặc định ở giữa. `angle` tính bằng độ, dương quay ngược chiều kim đồng hồ. `scale` mặc định 1, `opacity` từ 0 đến 1.
- **Keyframe** dùng `t` tính từ đầu cảnh. Giữ giá trị ở key trước nếu trường bị bỏ qua. `ease` trên key đích điều khiển quãng đi đến key đó, mặc định `smooth`. Dùng `linear` cho trôi đều và `hold` cho đổi mắt, mặt hoặc vài lớp tư thế tại đúng khung. Không dùng file video làm lớp.
- **Câu lời** có `start`, `end` tính theo toàn clip và không đè nhau. `words` tùy chọn nhận một mốc bắt đầu cho mỗi từ tách bằng khoảng trắng. Bỏ `words` để hiện nguyên câu ở `start`. Có thể đặt `y` từ 0,08 đến 0,23 và dùng xuống dòng `\n`. `caption_font` cấp cao nhất có thể trỏ tới font TTF/OTF trong `assets/`. Mặc định dùng Baloo 2 của repo.
- **Bìa** lấy khung sạch tại `cover_at`, ghép tiêu đề đã lưu khi tạo dự án và dùng bảng màu của loại bìa. Khi bỏ `--cover`, bộ dựng chọn chủ đề theo ngày xuất.

`preview` ghép khung giữa mỗi cảnh và các mốc `--at` vào ảnh trong `storyboard/`. `render` kiểm thời lượng, khung dọc, 30 fps, MP4 H.264 và AAC trước khi giao. Audio giữ bản phối nguồn, chỉ cắt theo cửa sổ và chuyển mã cho MP4.
