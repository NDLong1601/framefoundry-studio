# Dựng trực tiếp bằng Papercraft và Realtoon

Các lệnh dưới đây gọi trực tiếp bộ dựng. Bản hoàn thiện vẫn vào `output/<skill>/<tên>/vNNN/` như khi dùng [Studio](studio.md). Chạy từ thư mục gốc sau khi [cài đặt](../README.md#cai-dat).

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

- [Hướng dẫn đạo diễn](../.agents/skills/realtoon-product-video/references/direction.md) giải thích cách gắn cảnh với cụm từ trong lời đọc.
- [Thư viện hiệu ứng](../.agents/skills/realtoon-product-video/assets/signals.js) cung cấp vòng xung, đường dẫn, giọt nước và dấu cảnh báo bám theo vật thể.
- [Mẫu bố cục](../.agents/skills/realtoon-product-video/assets/starter.js) giúp xem thử góc máy. Cần biên đạo hành động trong `story.js` trước khi xuất bản hoàn chỉnh.

## Papercraft

<p>
  <img src="readme/canh-nhan-vat.jpg" width="222" alt="Nhân vật mô hình giấy và bàn tay minh họa vấn đề khi tập gym">
  <img src="readme/canh-san-pham.jpg" width="222" alt="Cảnh hai mẫu bao tay X-Sport xuất hiện trên sân khấu giấy">
  <img src="readme/bia-chibi.jpg" width="222" alt="Bìa dọc Chibi với tiêu đề Chọn bao tay nào và ảnh sản phẩm X-Sport">
</p>

*Minh họa từ dự án mẫu X-Sport. Hai hình đầu là khung dựng giấy, hình cuối là bìa Chibi.*

### Tạo video giấy trong Codex

1. Mở checkout `framefoundry-studio` và gọi skill `$papercraft-product-video`.
2. Điền đường dẫn voice và ảnh sản phẩm theo mẫu dưới đây. Voice nhận WAV, MP3, M4A. Ảnh nhận PNG, JPG/JPEG, WEBP.
3. Mở thư mục kết quả do `deliver.py` in ra. Mỗi voice có một bản giao riêng.

```text
$papercraft-product-video

Voice: C:\DuLieu\SanPham\voice.wav
Ảnh sản phẩm: C:\DuLieu\SanPham\san-pham.png
Tên sản phẩm: ten-san-pham
Loại bìa: auto
Bàn giao: bìa
```

Để dựng theo lô, điền đường dẫn thư mục voice. Mỗi tệp giữ một dự án riêng, chẳng hạn `ten-san-pham-01` và `ten-san-pham-02`. Chủ đề bìa `auto` chọn theo ngày đăng hoặc ngày hiện tại tại Việt Nam. Đặt `Bàn giao: SRT` nếu cần phụ đề rời. Xem [skill](../.agents/skills/papercraft-product-video/SKILL.md) và [prompt mẫu](../.agents/skills/papercraft-product-video/references/PROMPT-MAU.md).

### Bản giao và cấu trúc thư mục Papercraft

| Chế độ | Hai tệp trong bản giao |
| --- | --- |
| Bìa, mặc định | `video.mp4` và `cover.jpg`. Bìa dọc có vùng chữ an toàn theo khung 3:4. |
| SRT | `video.mp4` và `subtitles.srt`. SRT có nội dung và mốc hiện chữ theo timeline, MP4 vẫn có phụ đề pill. |

```text
framefoundry-studio/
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
├── projects/papercraft/
│   └── ten-san-pham-01/                # Voice, ảnh, timeline, loại bìa đã chọn
└── output/papercraft/
    └── ten-san-pham-01/v001/
        ├── video.mp4
        ├── cover.jpg                   # Hoặc subtitles.srt
        └── review/contact-sheet.jpg
```

Bản đầu là `v001`, mỗi lần xuất tiếp theo tăng một số. Git bỏ qua dự án cục bộ, tệp tạm và bản giao. Thư mục `projects/` xuất hiện khi tạo dự án đầu tiên.

Skill xem thử cảnh trước khi dựng, biên dịch phụ đề, trộn tiếng động và nhạc theo voice, rồi kiểm tra MP4 và tệp đi kèm. Sau khi giao thành công, script dọn thư mục tạm của lượt dựng, gồm ảnh xem thử, ASS và MP4 trung gian. Voice, ảnh, timeline và kịch bản được giữ để chỉnh sửa. Lượt lỗi giữ tệp tạm để chẩn đoán.

## Dựng Realtoon bằng PowerShell

Chạy tại thư mục gốc. Chuẩn bị voice, ảnh PNG tách nền và `timeline.json` có thời lượng cùng các từ được đánh dấu thời gian. Xem [cách chuẩn bị đầu vào](../.agents/skills/realtoon-product-video/SKILL.md) nếu chỉ có voice và ảnh.

```powershell
$env:PYTHONUTF8 = '1'
$py = '.venv/Scripts/python.exe'
$run = '.agents/skills/realtoon-product-video/scripts/studio.py'
$src = 'C:\DuLieu\SanPham'
$job = 'projects/realtoon/ten-san-pham-01'

& $py -B $run new $job --voice "$src/voice.wav" --timeline "$src/timeline.json" --product "$src/product-cut.png" --cover tet
& $py -B $run direct $job --out nhap
& $py -B $run stills $job --out nhap
```

Đọc `nhap/shots.json` và xem `nhap/review.jpg`. Chỉnh mốc lời, chữ, âm thanh trong `plan.json` và dựng hành động trong `story.js`. Chạy lại `direct` và `stills` sau khi chỉnh. Lệnh `inspect` giữ góc máy cố định và ẩn chữ để kiểm tra diễn xuất.

```powershell
& $py -B $run inspect $job --out dien-xuat --width 360
& $py -B $run render $job --out ban-01
& $py -B $run qa $job --out ban-01
```

Mở `video.mp4` và `cover.jpg` ở `output/realtoon/ten-san-pham-01/v001/`. Lần chỉnh tiếp theo dùng tên mới như `ban-02` để giữ bản trước. Nếu tệp nguồn đã thay đổi, `qa` sẽ báo sai khác so với bản xuất.

## Dựng Papercraft từ dòng lệnh

Một voice hay cả thư mục voice đi cùng một chuỗi lệnh. Thay `ten-san-pham` và đường dẫn đầu vào.

```powershell
# 1. Mỗi voice thành projects/papercraft/ten-san-pham-NN (voice gốc, timeline, ảnh) và papercraft/films/ten-san-pham-NN
python papercraft/scripts/batch.py prep C:\DuLieu\SanPham --name ten-san-pham --image C:\DuLieu\SanPham\san-pham.png --cover tet
# 2. Viết papercraft/films/ten-san-pham-NN/story.json, biên dịch và kiểm tra theo SKILL.md
# 3. Render, ghép phụ đề, tiếng động, nhạc, giao MP4 và bìa
python papercraft/scripts/batch.py render C:\DuLieu\SanPham --name ten-san-pham
```

- `--cover noel`, `--cover sale-12.12`: chọn loại bìa, truyền ở `prep` (hoặc ở `render` để đổi). Xem mã bằng `python -X utf8 papercraft/scripts/cover.py --list`.
- `--srt`: giao phụ đề rời thay cho bìa.
- `--start 21`: tiếp số khi thêm voice vào lô cũ. Batch dừng nếu thư mục voice không còn khớp các dự án đã tạo.
- `--full`: render 1080p gốc trên máy không có GPU (chậm hơn).
- Từng lệnh lẻ (render lại một phim, đổi nhạc, chỉ chuẩn hoá âm lượng) có trong [FAST-PATH](../.agents/skills/papercraft-product-video/references/FAST-PATH.md).

Video giao ở -14 LUFS. Âm thanh trung gian giữ dạng ALAC và chỉ nén AAC một lần ở bước nhạc.
