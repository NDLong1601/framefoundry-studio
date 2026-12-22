# Papercraft Shorts

Dựng video sản phẩm dạng mô hình giấy 3D từ voice tiếng Việt và ảnh sản phẩm. Một tệp voice cho một video dọc **1080 × 1920, 30 fps** có phụ đề pill một dòng, tiếng động theo hành động và nhạc nền tự hạ khi có lời thoại. Bộ dựng Papercraft 7.0 dàn nhân vật, bối cảnh và đường máy theo lời kể.

<p>
  <img src="docs/readme/canh-nhan-vat.jpg" width="222" alt="Nhân vật mô hình giấy và bàn tay minh họa vấn đề khi tập gym">
  <img src="docs/readme/canh-san-pham.jpg" width="222" alt="Cảnh hai mẫu bao tay X-Sport xuất hiện trên sân khấu giấy">
  <img src="docs/readme/bia-chibi.jpg" width="222" alt="Bìa dọc Chibi với tiêu đề Chọn bao tay nào và ảnh sản phẩm X-Sport">
</p>

*Minh họa từ dự án mẫu X-Sport. Hai hình đầu là khung dựng giấy, hình cuối là bìa Chibi.*

## Realtoon Product Video V3

Dùng [`$realtoon-product-video`](.agents/skills/realtoon-product-video/SKILL.md) để dựng video hoạt hình Three.js theo voice tiếng Việt. Skill đề xuất cảnh theo lời thoại, hỗ trợ cận chất liệu, thẻ chữ và hiệu ứng bám vật thể. Người dựng điều chỉnh diễn xuất và thao tác trong `story.js` trước khi xuất phim.

Xem [hướng dẫn đạo diễn](.agents/skills/realtoon-product-video/references/direction.md), [mẫu bố cục](.agents/skills/realtoon-product-video/assets/starter.js) và [thư viện hiệu ứng](.agents/skills/realtoon-product-video/assets/signals.js).

## Tạo video trong Codex

1. Mở checkout `papercraft-shorts` và gọi skill `$papercraft-product-video`.
2. Điền đường dẫn voice và ảnh sản phẩm theo mẫu dưới đây. Voice nhận WAV, MP3, M4A. Ảnh nhận PNG, JPG/JPEG, WEBP.
3. Mở thư mục kết quả do `deliver.py` in ra. Mỗi voice có một bản giao riêng.

```text
$papercraft-product-video

Voice: C:\DuLieu\SanPham\voice.wav
Ảnh sản phẩm: C:\DuLieu\SanPham\san-pham.png
Tên sản phẩm: ten-san-pham
Chủ đề bìa: auto
Bàn giao: bìa
```

Để dựng theo lô, điền đường dẫn thư mục voice. Mỗi tệp giữ một dự án riêng, chẳng hạn `ten-san-pham-01` và `ten-san-pham-02`. Chủ đề bìa `auto` chọn theo ngày đăng hoặc ngày hiện tại tại Việt Nam. Đặt `Bàn giao: SRT` nếu cần phụ đề rời. Xem [skill](.agents/skills/papercraft-product-video/SKILL.md) và [prompt mẫu](.agents/skills/papercraft-product-video/references/PROMPT-MAU.md).

## Bản giao và cấu trúc thư mục

| Chế độ | Hai tệp trong bản giao |
| --- | --- |
| Bìa, mặc định | `video-giay.mp4` và `anh-bia.jpg`. Bìa dọc có vùng chữ an toàn theo khung 3:4. |
| SRT | `video-giay.mp4` và `phu-de.srt`. SRT có nội dung và mốc hiện chữ theo timeline, MP4 vẫn có phụ đề pill. |

```text
papercraft-shorts/
├── .agents/skills/papercraft-product-video/
│   ├── SKILL.md
│   └── references/
├── assets/
│   ├── bia-mua/                        # Khung bìa theo chủ đề
│   ├── packs/                          # Nhân vật Chibi cho bìa
│   └── sfx/                            # Tiếng động cho phim V2 cũ
├── pipeline/                           # Nhận dạng voice và xử lý ảnh đầu vào
├── papercraft/
│   ├── examples/
│   │   ├── mau-7-coc-giu-nhiet/        # Phim mẫu 7.0 đầy đủ
│   │   ├── pho-nang/                   # Hướng dẫn đạo diễn
│   │   └── inputs/                     # Voice, ảnh và timeline cho demo và kiểm thử
│   ├── films/
│   │   └── ten-san-pham-01/
│   │       ├── story.json              # Kịch bản dựng
│   │       ├── film.json               # Cảnh đã biên dịch
│   │       ├── product-cut.png
│   │       └── frames/render-LUOT/     # Thư mục tạm trong lúc dựng
│   ├── kit/                            # Bộ dựng 3D, âm nhạc và font
│   ├── scripts/                        # Lệnh của quy trình dựng
│   ├── demos/                          # Tạo phim thử cho từng tính năng
│   └── tests/                          # Kiểm thử (cần trình duyệt)
└── projects/
    └── ten-san-pham-01/
        ├── voice.wav
        ├── product.png
        ├── timeline.json
        └── outputs/
            ├── video-giay.mp4
            └── anh-bia.jpg             # Hoặc phu-de.srt
```

Bản đầu nằm trong `projects/<ten>/outputs/`. Lần xuất tiếp theo tạo `outputs-2/`, `outputs-3/` trong cùng dự án. Git bỏ qua dự án cục bộ, tệp tạm và bản giao. Thư mục `projects/` xuất hiện khi tạo dự án đầu tiên.

Skill xem thử cảnh trước khi dựng, biên dịch phụ đề, trộn tiếng động và nhạc theo voice, rồi kiểm tra MP4 và tệp đi kèm. Sau khi giao thành công, script dọn thư mục tạm của lượt dựng, gồm ảnh xem thử, ASS và MP4 trung gian. Voice, ảnh, timeline và kịch bản được giữ để chỉnh sửa. Lượt lỗi giữ tệp tạm để chẩn đoán.

## Cài đặt trên Windows

Cần Python, Chrome hoặc Chromium, và FFmpeg. Kiểm tra cả `ffmpeg` lẫn `ffprobe` có trong PATH trước khi dựng.

```powershell
git clone https://github.com/NDLong1601/papercraft-shorts.git
cd papercraft-shorts
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install sherpa-onnx numpy playwright pillow rembg
.\.venv\Scripts\python.exe -m playwright install chromium
ffmpeg -version
ffprobe -version
```

Trong các lệnh dựng, dùng Python của môi trường ảo. Có thể kích hoạt môi trường bằng `.\.venv\Scripts\Activate.ps1`. Lệnh nhận dạng voice tải mô hình tiếng Việt ở lần đầu nếu máy chưa có.

## Dựng từ dòng lệnh

Một voice hay cả thư mục voice đi cùng một chuỗi lệnh. Thay `ten-san-pham` và đường dẫn đầu vào.

```powershell
# 1. Mỗi voice thành projects/ten-san-pham-NN (voice gốc, timeline, ảnh) và papercraft/films/ten-san-pham-NN
python papercraft/scripts/batch.py prep C:\DuLieu\SanPham --name ten-san-pham --image C:\DuLieu\SanPham\san-pham.png
# 2. Viết papercraft/films/ten-san-pham-NN/story.json, biên dịch và kiểm tra theo SKILL.md
# 3. Render, ghép phụ đề, tiếng động, nhạc, giao MP4 và bìa
python papercraft/scripts/batch.py render C:\DuLieu\SanPham --name ten-san-pham --theme auto
```

- `--theme noel`, `--theme sale-12.12`: chọn chủ đề bìa. Xem mã bằng `python -X utf8 papercraft/scripts/cover.py --list`.
- `--srt`: giao phụ đề rời thay cho bìa.
- `--start 21`: tiếp số khi thêm voice vào lô cũ. Batch dừng nếu thư mục voice không còn khớp các dự án đã tạo.
- `--full`: render 1080p gốc trên máy không có GPU (chậm hơn).
- Từng lệnh lẻ (render lại một phim, đổi nhạc, chỉ chuẩn hoá âm lượng) có trong [FAST-PATH](.agents/skills/papercraft-product-video/references/FAST-PATH.md).

Video giao ở -14 LUFS. Âm thanh trung gian giữ dạng ALAC và chỉ nén AAC một lần ở bước nhạc.

## Kiểm thử

Các kiểm thử nằm trong `papercraft/tests/` và cần Chromium của Playwright. Chạy từng tệp từ thư mục đó, ví dụ `python -m unittest test_world`. Phim `papercraft/films/xsport-bao-tay-gym` là dữ liệu kiểm thử, không xoá.

Nền tảng 3D dựa trên [xikhar/papercraft](https://github.com/xikhar/papercraft) theo giấy phép MIT.
