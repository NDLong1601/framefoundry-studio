# Papercraft Shorts · Papercraft và Realtoon

Dựng video sản phẩm dọc **1080 × 1920, 30 fps** từ giọng đọc tiếng Việt và ảnh sản phẩm. Hai skill dùng chung Three.js, font và nhạc nền. Mỗi skill có cách dựng cảnh và thư mục làm việc riêng.

| Bạn muốn dựng | Gọi trong Codex | Nơi lưu kết quả |
| --- | --- | --- |
| Mô hình giấy 3D, bối cảnh thủ công, bìa theo chủ đề hoặc sản xuất theo lô | [`$papercraft-product-video`](.agents/skills/papercraft-product-video/SKILL.md) | `projects/<tên>/outputs/` |
| Hoạt hình 3D bán thực, nhân vật phản ứng, cận chất liệu và hướng dẫn thao tác | [`$realtoon-product-video`](.agents/skills/realtoon-product-video/SKILL.md) | `realtoon/projects/<tên>/<phiên-bản>/` |

[Cài đặt trên Windows](#cài-đặt-trên-windows) · [Realtoon V3](#realtoon-v3) · [Papercraft](#papercraft) · [Kiểm thử](#kiểm-thử)

## Realtoon V3

Mở thư mục đã tải về bằng Codex và gửi yêu cầu theo mẫu. Thay đường dẫn bằng tệp trên máy.

```text
$realtoon-product-video

Dựng video dọc theo giọng đọc trong C:\DuLieu\SanPham\voice.wav
và ảnh C:\DuLieu\SanPham\san-pham.png.
Cho nhân vật phản ứng khi gặp vấn đề. Dùng vòng xung và thẻ chữ
chỉ đúng vị trí. Quay cận thao tác, chất liệu và kết quả minh họa.
Xuất MP4, ảnh bìa và báo cáo kiểm tra.
```

Realtoon đề xuất cảnh từ lời thoại. Người dựng rà lại câu phủ định, hướng dẫn sử dụng, giá và số lượng. Với mỗi vấn đề, hãy cho thấy hành động bị gián đoạn, đặt hiệu ứng đúng vị trí rồi cho thấy kết quả. Chẳng hạn, một bàn chân khựng lại khi giọt nước rơi khỏi giày.

- [Hướng dẫn đạo diễn](.agents/skills/realtoon-product-video/references/direction.md) giải thích cách gắn cảnh với cụm từ trong lời đọc.
- [Thư viện hiệu ứng](.agents/skills/realtoon-product-video/assets/signals.js) cung cấp vòng xung, đường dẫn, giọt nước và dấu cảnh báo bám theo vật thể.
- [Mẫu bố cục](.agents/skills/realtoon-product-video/assets/starter.js) giúp xem thử góc máy. Cần biên đạo hành động trong `story.js` trước khi xuất bản hoàn chỉnh.

## Papercraft

<p>
  <img src="docs/readme/canh-nhan-vat.jpg" width="222" alt="Nhân vật mô hình giấy và bàn tay minh họa vấn đề khi tập gym">
  <img src="docs/readme/canh-san-pham.jpg" width="222" alt="Cảnh hai mẫu bao tay X-Sport xuất hiện trên sân khấu giấy">
  <img src="docs/readme/bia-chibi.jpg" width="222" alt="Bìa dọc Chibi với tiêu đề Chọn bao tay nào và ảnh sản phẩm X-Sport">
</p>

*Minh họa từ dự án mẫu X-Sport. Hai hình đầu là khung dựng giấy, hình cuối là bìa Chibi.*

### Tạo video giấy trong Codex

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

### Bản giao và cấu trúc thư mục Papercraft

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
Set-Location papercraft-shorts
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install sherpa-onnx numpy scipy playwright pillow rembg
.\.venv\Scripts\python.exe -m playwright install chromium
ffmpeg -version
ffprobe -version
```

Trong các lệnh dựng, dùng Python của môi trường ảo. Có thể kích hoạt môi trường bằng `.\.venv\Scripts\Activate.ps1`. Lệnh nhận dạng voice tải mô hình tiếng Việt ở lần đầu nếu máy chưa có.

Nếu đang dùng nhánh chính và chưa thấy `.agents/skills/realtoon-product-video/`, chạy `git fetch origin` và `git switch codex/realtoon-v3` để mở nhánh có Realtoon V3.

## Dựng Realtoon bằng PowerShell

Chạy tại thư mục gốc. Chuẩn bị voice, ảnh PNG tách nền và `timeline.json` có thời lượng cùng các từ được đánh dấu thời gian. Xem [cách chuẩn bị đầu vào](.agents/skills/realtoon-product-video/SKILL.md) nếu chỉ có voice và ảnh.

```powershell
$env:PYTHONUTF8 = '1'
$py = '.venv/Scripts/python.exe'
$run = '.agents/skills/realtoon-product-video/scripts/studio.py'
$src = 'C:\DuLieu\SanPham'
$job = 'realtoon/projects/ten-san-pham'

& $py -B $run new $job --voice "$src/voice.wav" --timeline "$src/timeline.json" --product "$src/product-cut.png"
& $py -B $run direct $job --out nhap
& $py -B $run stills $job --out nhap
```

Đọc `nhap/shots.json` và xem `nhap/review.jpg`. Chỉnh mốc lời, chữ, âm thanh trong `plan.json` và dựng hành động trong `story.js`. Chạy lại `direct` và `stills` sau khi chỉnh. Lệnh `inspect` giữ góc máy cố định và ẩn chữ để kiểm tra diễn xuất.

```powershell
& $py -B $run inspect $job --out dien-xuat --width 360
& $py -B $run render $job --out ban-01
& $py -B $run qa $job --out ban-01
```

Mở `ban-01/realtoon.mp4`, `anh-bia.jpg` và `qa.json`. Lần chỉnh tiếp theo dùng tên mới như `ban-02` để giữ bản trước. Nếu tệp nguồn đã thay đổi, `qa` sẽ báo sai khác so với bản xuất.

## Dựng Papercraft từ dòng lệnh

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

## Dữ liệu cục bộ

Lưu voice, ảnh, kịch bản và bản xuất trong thư mục dự án. Git bỏ qua các dự án mới ở `projects/`, `realtoon/projects/`, kết quả thử ở `realtoon/tests/`, `output/`, `tmp/` và tệp MP4. Giữ thư mục skill cho mã, tài liệu và kiểm thử. Chạy `git diff --cached --name-only` để rà danh sách tệp trước khi đẩy lên GitHub. Các tệp mẫu đã được Git theo dõi từ trước vẫn được giữ nguyên.

## Kiểm thử

**Realtoon** có bộ kiểm thử quy tắc chọn cảnh chạy độc lập với trình duyệt và dữ liệu sản phẩm.

```powershell
.\.venv\Scripts\python.exe -B .agents/skills/realtoon-product-video/tests/intent_test.py
```

**Papercraft** có các kiểm thử trong `papercraft/tests/` và cần Chromium của Playwright. Chạy từng tệp từ thư mục đó, ví dụ `python -m unittest test_world`. Phim `papercraft/films/xsport-bao-tay-gym` là dữ liệu kiểm thử, không xoá.

Nền tảng 3D dựa trên [xikhar/papercraft](https://github.com/xikhar/papercraft) theo giấy phép MIT.
