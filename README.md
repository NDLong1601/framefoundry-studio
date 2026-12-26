# FrameFoundry Studio

Dựng video sản phẩm dọc từ giọng đọc tiếng Việt và ảnh sản phẩm. Dùng **Papercraft**, **Realtoon** hoặc **Science** để kể chuyện, rồi dùng **Reference Analysis** để xem lại từng lần chuyển cảnh.

<p align="center">
  <img src="docs/readme/styles.gif" width="633" alt="Ba đoạn phim chạy song song. Từ trái sang phải là căn bếp giấy, nắp cốc 3D và mặt cắt viên đá trong nước.">
</p>

<p align="center"><a href="#papercraft">Papercraft 7</a> · <a href="#realtoon">Realtoon 3</a> · <a href="#science">Science 6.0.3</a> · <a href="#reference">Reference Analysis</a></p>

| Bạn muốn cho người xem thấy gì? | Chọn skill | Clip có âm thanh |
|---|---|---|
| Một câu chuyện nhỏ trong căn bếp bằng giấy | `papercraft-product-video` | [Rót, cất và mở cốc ↗](docs/readme/papercraft.mp4) |
| Nắp cốc bị kênh ở đâu và đóng lại thế nào | `realtoon-product-video` | [Khe hở ở nắp ↗](docs/readme/realtoon.mp4) |
| Phần nào của viên đá nổi trên mặt nước | `science-product-video` | [Nhìn qua thành cốc ↗](docs/readme/science.mp4) |
| Cảnh đổi ở giây nào, trước và sau khác nhau ra sao | `video-reference-analysis` | [Đọc bốn cảnh ↗](docs/readme/reference.mp4) |

Các clip minh họa dài **6 giây**, 25 fps, có nhạc và hiệu ứng âm thanh. Nhấn vào ảnh ở mỗi mục để mở MP4. Các clip minh họa kỹ thuật từng skill. Khi dùng bộ cốc mẫu, nội dung cảnh sẽ theo lời đọc và kịch bản bạn biên tập. Nếu trình duyệt chỉ hiện trang tệp GitHub, chọn **Download raw file**. Bản giao video sản phẩm mặc định là **1080 × 1920, 30 fps**.

[Cài đặt trên Windows](#cai-dat) · [Thử ngay với bộ mẫu](#thu-ngay) · [Tìm bản xuất](#dau-ra) · [Thêm skill](docs/studio.md#thêm-skill)

<a id="cai-dat"></a>
## Cài đặt trên Windows

Cần Git, Python 3.11–3.13, FFmpeg có `libx264` và `ffprobe` trong PATH. Mở PowerShell. Nếu đã tải repo, vào thư mục gốc và bỏ qua hai lệnh đầu.

```powershell
git clone https://github.com/NDLong1601/framefoundry-studio.git
Set-Location framefoundry-studio
python -m venv .venv
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install -r requirements.txt
& $py -m playwright install chromium
ffmpeg -version
ffprobe -version
& $py -B studio.py skills
```

Lệnh cuối liệt kê bốn skill. Riêng [Reference Analysis](#reference) dùng thêm môi trường `rea-video`. Realtoon cần WebGL2. Lần đầu chép lời hoặc tách nền có thể cần tải mô hình.

### Mở panel

**Studio V2** mở ở mục **Đạo diễn V2**. Thả voice, bấm **Phân tích voice**, nghe lại theo mốc rồi xác nhận phong cách được đề xuất. Thêm ảnh sản phẩm và chọn dựng theo quy tắc hoặc dùng Codex CLI để viết kịch bản. Chọn từng cảnh để nghe, chỉnh, dựng lại và duyệt ngay trên panel. [Hướng dẫn Đạo diễn V2](docs/studio.md#đạo-diễn-từ-giọng-đọc) giải thích các bước, dữ liệu gửi Codex và giới hạn của bộ dựng tự động.

Nhấp đúp [**Start Studio.bat**](Start%20Studio.bat) trong thư mục đã tải về. Hoặc chạy `& $py -B studio.py panel --open`. Panel mặc định mở tại `http://127.0.0.1:7865`.

![Duyệt 10 cảnh của bộ cốc mẫu, nghe lời theo mốc và chỉnh từng cảnh Science trong Đạo diễn V2](docs/readme/director-v2.jpg)

### Tạo thủ công

![Panel tạo thủ công với bốn thẻ skill và vùng thả tệp](docs/readme/studio.jpg)

1. Để chọn ngay skill, vào **Tạo thủ công**, chọn phong cách, đặt tên rồi thả một ảnh PNG, JPEG hoặc WebP và một giọng đọc WAV, MP3, M4A hoặc FLAC. Có thể thêm `timeline.json` đã căn lời. Với Reference, chỉ cần một video.
2. Bấm **Chuẩn bị dự án** hoặc **Phân tích video**. Xem công đoạn đang chạy và lỗi nếu có trong **Tiến trình**. Giữ cửa sổ lệnh mở trong lúc xử lý.
3. Với video sản phẩm, biên tập cảnh theo hướng dẫn từng skill bên dưới. Có thể mở repo bằng Codex và dùng câu lệnh mẫu để nhờ biên tập. **Bản nháp cần được duyệt trước khi xuất.**
4. Tải lại **Dự án**, kiểm tra cảnh và chọn **Xuất video**. Vào **Thư viện** để mở thành phẩm hoặc chọn hai đến ba phiên bản phát cùng lúc.

<a id="thu-ngay"></a>
## Thử ngay với bộ mẫu

Repo có sẵn [bộ cốc giữ nhiệt](papercraft/examples/mau-7-coc-giu-nhiet/README.md). Để thử bằng panel, thả đúng ba tệp `voice.wav`, `product-cut.png` và `timeline.json` từ thư mục mẫu. Để thử bằng dòng lệnh, chạy khối sau một lần, rồi chọn một trong ba quy trình dựng bên dưới.

```powershell
$py = ".\.venv\Scripts\python.exe"
$src = "papercraft/examples/mau-7-coc-giu-nhiet"
$inputDir = "inputs/inbox/coc"
New-Item -ItemType Directory -Path $inputDir -Force | Out-Null
Copy-Item -LiteralPath "$src/voice.wav","$src/product-cut.png","$src/timeline.json" -Destination $inputDir
```

Ví dụ giả định dự án đầu tiên có mã `coc-01`. Khi chạy lại, dùng mã mới mà Studio in ra. Thêm `--cover tet` (hoặc `noel`, `8-3`, `sale-12.12`…) vào lệnh `prepare` để chọn loại bìa. Với sản phẩm riêng, dùng thư mục đầu vào khác và thay `--name coc`. Bỏ timeline mẫu khi đổi giọng đọc để Studio căn lời lại.

<a id="papercraft"></a>
## 01 · Papercraft 7

[![Ba cảnh Papercraft gồm nhân vật rót vào cốc, mở tủ lạnh trong bếp tối và thêm đá vào cốc](docs/readme/papercraft.jpg)](docs/readme/papercraft.mp4)

[▶ Xem video giấy](docs/readme/papercraft.mp4) · [Hướng dẫn skill](.agents/skills/papercraft-product-video/SKILL.md) · [Kịch bản mẫu](papercraft/examples/mau-7-coc-giu-nhiet/story.json)

**Dùng khi** câu chuyện cần nhân vật, đạo cụ và chuyển động máy trong một sân khấu giấy 3D. Để ý ánh sáng đổi từ ngày sang đêm khi nhân vật cất cốc vào tủ.

**Chạy thử trọn quy trình** với bộ cốc ở trên. Hai tệp `story.json` và `pieces.js` chỉ phù hợp với lời đọc và đạo cụ của bộ mẫu. Chép chúng vào thư mục phim mới trước khi kiểm tra.

```powershell
& $py -B studio.py prepare papercraft --input $inputDir --name coc
$film = "papercraft/films/coc-01"
Copy-Item -LiteralPath "$src/story.json","$src/pieces.js" -Destination $film
& $py -B papercraft/scripts/story.py "$film/story.json" "projects/papercraft/coc-01/timeline.json" "$film/film.json"
& $py -B papercraft/scripts/check.py coc-01
& $py -B papercraft/scripts/sheet.py coc-01
```

Nếu máy thiếu bộ nhớ khi kiểm tra, thêm `--serial` vào cuối lệnh `check.py`. Mở `papercraft/films/coc-01/frames/sheet.jpg`. Kiểm tra bàn tay có chạm đúng cốc, biển chữ có che mặt và nhãn sản phẩm có đọc được không. Khi cảnh đã đạt, chạy tiếp.

```powershell
& $py -B studio.py render papercraft coc-01
& $py -B studio.py qa papercraft coc-01
```

**Với lời đọc mới**, thay bước chép kịch bản bằng yêu cầu sau trong Codex.

```text
$papercraft-product-video
Dùng dự án projects/papercraft/coc-01 đã chuẩn bị trong Studio.
Đọc timeline, viết story.json trong papercraft/films/coc-01 theo từng câu.
Cho nhân vật thao tác với cốc, giữ rõ nhãn. Biên dịch và kiểm tra cảnh,
sau đó gửi bảng ảnh để tôi duyệt trước khi xuất.
```

Để dựng nhiều voice, thay chủ đề bìa hoặc chọn SRT, xem [quy trình dựng trực tiếp](docs/direct-render.md#papercraft).

<a id="realtoon"></a>
## 02 · Realtoon V3

[![Nhân vật phát hiện nắp kênh, máy tiến sát khe hở và thẻ xanh xác nhận nắp đã khít](docs/readme/realtoon.jpg)](docs/readme/realtoon.mp4)

[▶ Xem video Realtoon](docs/readme/realtoon.mp4) · [Hướng dẫn skill](.agents/skills/realtoon-product-video/SKILL.md) · [Hiệu ứng bám vật thể](.agents/skills/realtoon-product-video/references/direction.md)

**Dùng khi** người xem cần nhìn rõ vị trí có vấn đề và cách xử lý. Trong clip, vòng xung bám vào mép cốc khi máy tiến gần. Nhãn đổi trạng thái sau khi nắp được đóng.

```powershell
& $py -B studio.py prepare realtoon --input $inputDir --name coc
```

1. Mở `projects/realtoon/coc-01/storyboard/shots.json`. Đối chiếu các mốc với lời đọc, đặc biệt là câu phủ định, số lượng và chỉ dẫn sử dụng.
2. Biên tập `plan.json` và `story.js` trong dự án. Chọn một chi tiết làm điểm nhìn. Gắn vòng xung vào chính vật thể và cho tay chạm vật trước khi trạng thái thay đổi. Dùng ảnh cận thật cho cảnh Show Texture khi có nguồn.
3. Dựng lại bảng cảnh. Nếu chữ che mặt hoặc điểm đánh dấu trượt khỏi vật, sửa rồi xem lại trước khi xuất. Bộ dựng chặn xuất khi `story.js` vẫn là mẫu khởi tạo.

```text
$realtoon-product-video
Biên tập projects/realtoon/coc-01 theo lời đọc thực tế. Chọn một tình huống
có trong voice, cho nhân vật phản ứng, chuyển sang cận cảnh và ghim thẻ chữ
đúng vị trí. Dùng âm thanh ở lúc tiếp xúc. Gửi bảng cảnh trước khi render.
```

```powershell
& $py -B studio.py preview realtoon coc-01
# Sau khi duyệt bảng cảnh
& $py -B studio.py render realtoon coc-01
& $py -B studio.py qa realtoon coc-01
```

<a id="science"></a>
## 03 · Science V6.0.3

[![Nhân vật thả viên đá, mặt cắt cốc phân biệt phần trên và dưới mặt nước, rồi máy trở lại căn phòng](docs/readme/science.jpg)](docs/readme/science.mp4)

[▶ Xem video Science](docs/readme/science.mp4) · [Hướng dẫn skill](.agents/skills/science-product-video/SKILL.md) · [Kiểm chứng thao tác](.agents/skills/science-product-video/references/verification.md)

**Dùng khi** cần giải thích cơ chế, điểm tiếp xúc hoặc thay đổi trên bề mặt. Video mẫu từ phiên bản trước minh họa cách chuyển từ căn phòng vào mặt cắt cốc để thấy phần đá nổi và phần chìm.

### Có gì mới từ V5

- **Biên đạo theo lời đọc.** Science chọn trong 14 kiểu góc máy và 5 bối cảnh theo từng cụm hành động. Ví dụ, khi nhân vật mang cốc đi làm, máy có thể bám theo bước chân rồi chuyển sang góc nhìn người cầm khi mở nắp. Xem [quy tắc chọn cảnh](.agents/skills/science-product-video/references/choreography.md) để chỉnh tư thế, hướng tay và góc máy.
- **Cảnh rót đồ uống.** Dòng chảy thu hẹp khi rơi, tạo gợn sóng và bọt trên mặt nước. Từ V6.0.3, cảnh rót giữ hiệu ứng hình ảnh và bỏ tiếng rót, kể cả khi dựng lại kế hoạch cũ. Giọng đọc, nhạc nền và các hiệu ứng khác vẫn phát.
- **Phụ đề dọc.** Ở 1080 × 1920, phụ đề nằm trên một dòng, tâm tại (540, 1459), rộng tối đa 684 px. Câu dài được tách theo nhịp lời. Nguồn thông tin được lưu trong kịch bản để tránh chèn thẻ chú thích lên hình.

Xem [lịch sử thay đổi](.agents/skills/science-product-video/CHANGELOG.md) để đối chiếu từng phiên bản.

### Dựng nhiều voice từ một ảnh

Đặt **một ảnh sản phẩm** (PNG, JPG, JPEG hoặc WebP) và **một hoặc nhiều bản thu** (WAV, MP3, M4A hoặc FLAC) ngay trong cùng thư mục. Mỗi tệp âm thanh tạo một dự án riêng. Science xử lý ảnh một lần, căn lời tiếng Việt cho từng bản thu rồi phân vai trước khi dựng.

**Prompt dùng với Codex**

```text
Dùng $science-product-video V6.0.3 với thư mục "D:\Source-Video\Ten-san-pham".
Mỗi voice dựng một video từ ảnh chung. Xoay đủ 10 nhân vật trước khi lặp.
Biên đạo theo lời, ưu tiên nhân vật toàn thân, thay đổi góc máy và bối cảnh.
Kiểm tra trùng lặp, thao tác và vùng dưới khung hình, dựng thử và sửa lỗi.
Xuất 1080 × 1920, 30 fps. Bỏ qua bản đã hoàn thành nếu nguồn không đổi.
Báo cáo từng video kèm đường dẫn phim và bìa.
```

**Chạy bằng PowerShell** tại thư mục gốc sau khi [cài đặt](#cai-dat). Thay `$src` bằng đường dẫn của bạn.

```powershell
$py = ".\.venv\Scripts\python.exe"
$kit = ".agents/skills/science-product-video"
$src = "D:\Source-Video\Ten-san-pham"

# Chuẩn bị từng dự án và xem storyboard
& $py -B "$kit/scripts/batch.py" $src --prepare-only

# Sau khi rà lời, biên tập plan.json và story.js trong từng dự án
& $py -B "$kit/scripts/batch.py" $src
```

- **Phân vai.** Mỗi ảnh sản phẩm có một vòng [10 nhân vật](.agents/skills/science-product-video/assets/cast.json). Lượt 11 bắt đầu vòng mới. V6 dùng chung lịch sử với V5 trong `projects/science/.v5/`.
- **Duyệt cảnh.** Trong `projects/science/<tên>/storyboard/`, đối chiếu `direction.json` với `review.jpg` để tìm góc máy lặp và thao tác cần sửa. Kiểm tra hướng gập gối, chân trụ và tay cầm vật ở hai phía mỗi lần cắt cảnh.
- **Kiểm tra cả lô.** Xem cảnh báo âm thanh trùng, lời gần giống và chuỗi góc máy tương tự trong `output/science/_batches/`. Sau khi xuất, kiểm tra các khoảng thời gian trong `darkFlatBottomSeconds` để phát hiện phần đáy khung hình tối và thiếu chi tiết.
- **Tốc độ.** Các phim chạy lần lượt. Mỗi phim tự chọn 1–3 luồng vẽ khung hình. Thêm `--workers 1` khi muốn giảm tải.
- **Chạy tiếp.** Giữ tên thư mục hoặc dùng cùng `--name` cho mỗi lần chạy. Lệnh kiểm tra nguồn dự án và các tệp đã xuất trước khi bỏ qua bản hợp lệ. Bản mới được lưu ở `output/science/<tên>/vNNN/`.
- **Nâng cấp lô cũ.** Thêm `--name san-pham-v6` vào cả hai lệnh để tạo phân cảnh mới từ cùng bộ nguồn. Dùng `--rerender` với tên lô cũ nếu muốn giữ kịch bản và chỉ xuất lại với bộ dựng mới.

Xem [hướng dẫn sản xuất theo lô](.agents/skills/science-product-video/references/batch.md) để tạo bảng chân dung, xử lý lỗi từng voice và xuất lại phiên bản mới.

### Biên đạo một phim với bộ cốc mẫu

Dùng `$inputDir` đã chuẩn bị ở mục [Thử ngay với bộ mẫu](#thu-ngay).

```powershell
& $py -B studio.py prepare science --input $inputDir --name coc
```

1. Mở `projects/science/coc-01/plan.json` và `story.js`. Chọn một câu hỏi trong lời đọc. Xác định chi tiết người xem cần nhìn trước, trong và sau thao tác.
2. Giữ vật thể ở cùng vị trí khi chuyển sang cảnh phóng đại. Ghi `basis=model` cho mặt cắt tự vẽ trong kịch bản và nêu rõ phần mô phỏng khi bàn giao. Chỉ nêu cấu tạo hoặc số đo có tư liệu hỗ trợ.
3. Dựng thử một khoảng ngắn nằm trong giọng đọc. Ví dụ `5.2:8.2` là từ giây 5,2 đến giây 8,2. Kiểm tra đường viền, tay, điểm chạm và diễn biến bề mặt ở tốc độ chậm.

```text
$science-product-video
Mở projects/science/coc-01. Chọn một thao tác có trong voice, dựng cảnh
nhân vật quan sát rồi chuyển cận vào đúng chi tiết đó. Phân biệt hình
minh họa với ảnh thật. Dựng thử đoạn trọng tâm và báo lỗi trước khi xuất.
```

```powershell
& $py -B studio.py preview science coc-01
# Sau khi đã biên tập cảnh riêng
& $py -B studio.py preview science coc-01 --range 5.2:8.2
# Sau khi duyệt đoạn thử
& $py -B studio.py render science coc-01
& $py -B studio.py qa science coc-01
```

Đoạn thử nằm ở `preview/preview.mp4` trong phiên bản vừa tạo. Xem [quy tắc biên tập](.agents/skills/science-product-video/references/direction.md) trước khi diễn giải một kết quả mô phỏng.

<a id="reference"></a>
## 04 · Video Reference Analysis

[![Clip phân tích hiển thị cảnh đang phát, bốn ảnh chính, mốc thời gian và chỉ số khung hình](docs/readme/reference.jpg)](docs/readme/reference.mp4)

[▶ Xem cách đọc kết quả](docs/readme/reference.mp4) · [Hướng dẫn skill](.agents/skills/video-reference-analysis/SKILL.md) · [Quy trình kiểm chứng](.agents/skills/video-reference-analysis/references/review.md)

**Dùng khi** cần tách cảnh, xem kỹ một chuyển động hoặc so sánh hai bản dựng. Video trên trực quan hóa dữ liệu đo từ [clip Papercraft](docs/readme/papercraft.mp4). Skill xuất báo cáo, bảng ảnh và dữ liệu khung hình. Tên cảnh trong clip được đặt thủ công.

**Cài một lần** trong môi trường riêng. Studio trên Windows tìm Python theo đường dẫn dưới đây. Mã phân tích dùng [phiên bản rea-video đã kiểm thử](https://github.com/JuneYaooo/rea-video/tree/80deb2b46c09242aa3bf20fcd2ba65beb84c0345).

```powershell
$envRef = "$HOME/.codex/tools/rea-video/venv"
python -m venv $envRef
$ref = "$envRef/Scripts/python.exe"
& $ref -m pip install "git+https://github.com/JuneYaooo/rea-video.git@80deb2b46c09242aa3bf20fcd2ba65beb84c0345"
```

**Chạy trên panel** bằng cách chọn **Reference**, thả `docs/readme/papercraft.mp4` và bấm **Phân tích video**. Mở `review/report.md` cùng thư mục ảnh và `review/analysis.json` trong phiên bản vừa tạo.

**Kiểm tra đúng ba lần chuyển cảnh trong clip** bằng lệnh trực tiếp sau. Chọn tên thư mục mới nếu đã chạy một lần.

```powershell
$ref = "$HOME/.codex/tools/rea-video/venv/Scripts/python.exe"
$lib = ".agents/skills/video-reference-analysis/scripts"
& $ref -B "$lib/audit.py" docs/readme/papercraft.mp4 -o tmp/audit-coc --frames 42 78 110 --peaks 0
```

| Mốc đo được | Khung bắt đầu, tính từ 0 | Nội dung cần đối chiếu |
|---|---:|---|
| 1,68 giây | 42 | Bếp sáng chuyển sang tủ lạnh ban đêm |
| 3,12 giây | 78 | Trở về bàn bếp và mở nắp |
| 4,40 giây | 110 | Chuyển sang động tác thêm đá |

Mở `tmp/audit-coc/audit.md` để đọc kết quả. Xem `board-1.jpg` để hiểu nhịp dựng và `check-42.jpg` để xem sát lần cắt đầu tiên. Công cụ đề xuất mốc thay đổi hình ảnh. Hãy kiểm chứng bằng khung hình trước khi kết luận.

```text
$video-reference-analysis
Phân tích docs/readme/papercraft.mp4. Đối chiếu ba mốc đổi cảnh với
khung hình ngay trước và sau. Nêu lỗi quan sát được, tách riêng giả thuyết
về nguyên nhân và đề xuất cách kiểm tra sau khi sửa.
```

<a id="dau-ra"></a>
## Tìm bản xuất và so sánh

| Vị trí | Nội dung |
|---|---|
| `inputs/products/<sản-phẩm>/` | Giọng đọc, ảnh gốc, ảnh tách nền và timeline |
| `projects/<skill>/<mã>/` | Dự án đang biên tập và bảng cảnh |
| `output/<skill>/<mã>/vNNN/` | Nơi giao duy nhất của mọi skill. `video.mp4`, `cover.jpg`, siêu dữ liệu và thư mục kiểm tra tùy loại kết quả |
| `output/index.html` | Thư viện ngoại tuyến, mở trực tiếp bằng trình duyệt |

Các ID dùng trong Studio là `papercraft`, `realtoon`, `science` và `reference-analysis`. Số `vNNN` tăng theo lần xuất, độc lập với phiên bản skill. Lệnh `qa` của Studio kiểm tra thông số MP4 hoàn chỉnh mới nhất. Duyệt thêm nội dung, lời, nhãn và âm thanh trước khi giao.

```powershell
& $py -B studio.py gallery
& $py -B studio.py compare coc-01 --skills realtoon science
```

**Dữ liệu riêng** được lưu trên máy. Quy tắc Git bỏ qua đầu vào, dự án mới, đầu ra và thư mục tạm. Các clip trong `docs/readme/` được dựng riêng cho tài liệu bằng bộ dựng, nhân vật, nhạc và ví dụ công khai của repo. Không dùng giọng đọc của dự án riêng trong các clip này.

[Hướng dẫn Studio và cách thêm skill](docs/studio.md) · [Dựng trực tiếp và theo lô](docs/direct-render.md) · [Kiểm thử Studio](tests/test_studio.py) · [Nền tảng Papercraft gốc](https://github.com/xikhar/papercraft)
