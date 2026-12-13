# Papercraft Shorts

Dựng video TikTok 9:16 bằng mô hình giấy 3D. Mỗi tệp voice cho một MP4 1080 × 1920 ở 30 fps, có phụ đề pill một dòng, tiếng động theo hành động và nhạc nền tự hạ âm lượng khi có lời thoại. Bìa Chibi dùng bộ khung Case MUA và vùng an toàn 3:4 của lưới TikTok.

## Tạo video bằng prompt

Dùng skill [papercraft-product-video](.agents/skills/papercraft-product-video/SKILL.md) trong repo. Voice nhận WAV, MP3 hoặc M4A. Ảnh sản phẩm nhận PNG, JPG/JPEG hoặc WEBP.

```text
$papercraft-product-video

Voice: C:\DuLieu\SanPham\voice.wav
Ảnh sản phẩm: C:\DuLieu\SanPham\san-pham.png
Case MUA: auto
```

Có thể đưa đường dẫn thư mục voice để dựng theo lô. Mỗi voice có bản giao riêng. Khi bỏ trống Case MUA, chủ đề được chọn theo ngày đăng hoặc ngày hiện tại tại Việt Nam. Xem thêm [mẫu prompt](.agents/skills/papercraft-product-video/references/PROMPT-MAU.md).

## Vị trí lưu video

Tất cả bản giao mới mặc định nằm trong **`out/video-giay/` ở gốc repo**, dù voice và ảnh sản phẩm nằm ở đâu. Script đặt tên thư mục theo dự án và thêm hậu tố `-2`, `-3`, … khi trùng tên. Sau khi xuất, dùng đường dẫn do `deliver.py` in ra để mở video và ảnh bìa. Thư mục `out/` được Git bỏ qua.

```text
out/video-giay/
└── ten-san-pham-voice-01/
    ├── video-giay.mp4
    ├── anh-bia.jpg
    ├── xem-truoc/
    └── kich-ban/
```

## Cài đặt và chạy thủ công

Cần Python, FFmpeg trong PATH và Chrome hoặc Chromium. Clone repo rồi chạy các lệnh ở gốc `papercraft-shorts`.

```powershell
git clone https://github.com/NDLong1601/papercraft-shorts.git
cd papercraft-shorts
python -m pip install sherpa-onnx numpy playwright pillow
python -m playwright install chromium
```

Tham khảo [quy trình dựng thủ công](papercraft/README.md) để chuẩn bị voice, dựng cảnh, thêm phụ đề và trộn âm thanh. Lệnh đóng gói mặc định nhận ba đường dẫn.

```powershell
python -X utf8 papercraft/scripts/deliver.py "papercraft/films/TEN/film.json" "papercraft/films/TEN/frames/video-giay-nhac.mp4" "projects/TEN/timeline.json"
```

| Thư mục | Nội dung |
| --- | --- |
| `.agents/skills/papercraft-product-video/` | Skill, prompt mẫu và quy trình dựng |
| `pipeline/` | Nhận dạng lời thoại, xử lý ảnh và công cụ tài nguyên dùng chung |
| `projects/` | Bản làm việc chứa voice, ảnh nguồn và timeline |
| `papercraft/films/` | Kịch bản cảnh, ảnh sản phẩm đã xử lý và bản render trung gian |
| `papercraft/kit/` và `papercraft/scripts/` | Bộ dựng và các lệnh render, phụ đề, âm thanh, bìa, đóng gói |
| `assets/bia-mua/` và `public/` | Khung bìa, tài nguyên Chibi và hiệu ứng âm thanh |
| `out/video-giay/` | Video, bìa, ảnh xem trước và kịch bản giao theo từng voice |

Nền tảng 3D dựa trên [xikhar/papercraft](https://github.com/xikhar/papercraft) theo giấy phép MIT.
