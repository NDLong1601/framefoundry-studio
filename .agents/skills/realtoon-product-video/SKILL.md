---
name: realtoon-product-video
description: Dựng và kiểm tra video dọc Realtoon V3 theo voice tiếng Việt và ảnh sản phẩm. Chọn cảnh theo lời thoại, diễn tả vấn đề bằng hành động, vòng xung và nhãn bám vật thể, chèn ảnh hoặc mô phỏng Show Texture, thẻ chữ chuyển động, tiếng động và nhạc Papercraft. Dùng cho video 3D Three.js với nhân vật hoạt hình, bối cảnh bán thực, minh họa cách dùng, phụ đề và âm thanh bám từng từ trong workspace framefoundry-studio. Chọn khi người dùng gọi Realtoon hoặc muốn video sản phẩm kiểu hoạt hình 3D bán thực. Giữ riêng với quy trình Papercraft.
---

# Realtoon Product Video V3

## Chuẩn bị dự án

- Làm việc tại gốc workspace framefoundry-studio. Giữ nguyên nguồn, các dự án khác và skill Papercraft. Đọc Three.js, font, nhạc trong papercraft/kit và dùng bộ phối papercraft/scripts/music.py ở chế độ chỉ đọc mã nguồn. Nếu đứng ở thư mục khác, truyền --root kèm đường dẫn tới gốc này.
- Tìm cặp voice và ảnh đúng mã hàng trong projects hoặc thư mục được chỉ định. Nghe voice, xem ảnh thật, đối chiếu tên, dung tích, biến thể, combo, giá và chỉ dẫn sử dụng. Ghi nhận thông tin chỉ có trong lời thoại. Không tự bổ sung chứng nhận hay kết quả thực nghiệm.
- Dùng timeline có words gồm các trường w, s, e tính theo giây và duration khớp voice. Nếu thiếu, sao chép voice.wav, voice.mp3 hoặc voice.m4a vào thư mục chuẩn bị mới rồi chạy pipeline/transcribe.py với đường dẫn thư mục. Kiểm tra lại tên riêng, số tiền, phủ định và khoảng lặng bằng tai.
- Ưu tiên ảnh gốc PNG RGBA đã tách nền. Nếu cần, đặt bản sao product.png vào thư mục chuẩn bị và chạy pipeline/prepare_product.py với đường dẫn thư mục. Kiểm tra mép ảnh product-cutout.png, màu và chữ dưới nắp. Bảo toàn nhãn, không dựng thêm mặt sau không có tư liệu.
- Cần Python trong .venv với Playwright, Pillow, NumPy, SciPy, Chrome hoặc Chromium hỗ trợ WebGL2, FFmpeg có libx264 và ffprobe. Scripts tự đọc papercraft/kit/three/three.module.js, three.core.js cùng thư mục và papercraft/kit/fonts/BVPSub.ttf.

## Khởi tạo

Đặt biến PowerShell theo dự án. Thay mã mẫu, tên voice và vị trí ảnh theo tệp thật. Chạy Python với -B để tránh tạo cache trong skill.

```powershell
$env:PYTHONUTF8 = '1'
$py = '.venv/Scripts/python.exe'
$skill = '.agents/skills/realtoon-product-video'
if (!(Test-Path -LiteralPath "$skill/scripts/studio.py")) {
    $skill = "$HOME/.codex/skills/realtoon-product-video"
}
$run = "$skill/scripts/studio.py"
$job = 'projects/realtoon/ten-san-pham-01'
$src = 'thu-muc-nguon'
& $py -B $run new $job --voice "$src/voice.wav" --timeline "$src/timeline.json" --product "$src/product-cut.png" --cover tet --cover-title "DẪN|NHẤN"
& $py -B $run direct $job --out nhap
& $py -B $run stills $job --out nhap
```

Người dùng nêu loại bìa (Tết, Noel, 8/3, sale 12.12…) thì truyền `--cover`, lệnh ghi vào `poster` trong plan.json và bìa dùng mẫu Chibi chung của xưởng. Bỏ `--cover` thì bìa là khung hình vẽ trong story.js. Chưa có timeline hoặc ảnh tách nền thì dùng `python studio.py prepare realtoon --input <thư-mục-nguồn> --name ten-san-pham --cover tet`, lệnh làm đủ các bước này và tạo cùng loại dự án.

Lệnh new tạo bản sao đầu vào và mã SHA-256 trong sources.json, kèm story.js và plan.json nháp. Dùng thư mục mới cho nguồn mới. Khi sửa cảnh cũ, giữ nguồn và chọn tên phiên bản xuất mới. Không giao bản khởi tạo tự động. Chia lại câu, thay bố cục và dựng hành động theo lời.

## Đạo diễn vấn đề theo voice

Đọc [hướng dẫn dựng cảnh](references/direction.md) khi biên tập plan.json. Dùng direct để xem shots.json. Nghe lại các câu có phủ định, cảnh báo, hướng và số liệu. Quy tắc tiếng Việt trong intent.py và director.py chỉ đề xuất cảnh. Kiểm tra từng mục needsReview và đối chiếu trigger, speech với lời nguyên bản. Khi thay voice, dùng dự án mới và cập nhật anchors. Tên mốc có thể dùng trong captions, direction, cues và at('tên'). Có thể giữ chỉ số cho dự án cũ.

1. Xác định sự cố, vị trí cụ thể, người chịu ảnh hưởng và hành động bị gián đoạn. Ghi target, action, result, mode và fx vào direction. Nếu lời là giả định, phân biệt rõ cảnh tưởng tượng, thời điểm quay lại thực tế và kết quả được minh họa. Không thêm cơ chế y khoa, hư hỏng hay cam kết ngoài nguồn.
2. Cho người xem thấy nguyên nhân và hậu quả bằng diễn xuất. Ví dụ, chân vừa đưa tới giày còn nhỏ nước liền rụt lại, cuối phim cùng góc máy thấy chân mang giày bước đi. Khi tắt âm và ẩn chữ, người xem vẫn phải chỉ ra được chuyện gì đang xảy ra.
3. Chọn một chi tiết chủ đạo để nhấn. Dùng assets/signals.js ghim điểm trên vật thật bằng anchor, thu ánh sáng quanh điểm bằng iris, chạy vòng xung rồi vẽ đường dẫn đến thẻ bằng alertPoint. Đồng bộ tiếng động với tiếp xúc, giữ nhãn đủ đọc, nhả tối khi sang bước mới. Dùng sweat, trace, clockDial, mark hoặc arrow theo nghĩa. Không gắn cờ đỏ cho mọi câu. Xem [cách gắn điểm lên vật thể](references/direction.md).
4. Sửa story.js của dự án để dựng cảnh, thay đổi bề mặt, tiếp xúc và kết quả. Mẫu starter chỉ dùng để xem bố cục. V3 chặn xuất nguyên mẫu. Ghi version 3 khi tạo bản sao chuyển đổi. Dùng lại V1, V2 theo version gốc và giữ nguyên bản giao trước.

## Dựng hình

1. Ghi từng nhịp theo chỉ số từ, điều người xem cần thấy, chủ thể, hướng nhìn, chuyển động, điểm tiếp xúc và kết quả. Mở trong một giây với vấn đề cụ thể. Có thể kể bằng một sự cố, một thao tác cận cảnh hoặc tình huống chọn giữa hai cách dùng.
2. Xây một không gian có chiều sâu và tỷ lệ nhất quán. Dùng nguồn sáng, bóng tiếp xúc, bề mặt nhám, vân vật liệu và chi tiết môi trường có chọn lọc. Giữ màu sản phẩm. Chọn một bảng màu cho cảnh, một màu nhấn cho thông tin.
3. Cho nhân vật quan sát, phản ứng và hành động. Đặt ánh mắt trước khi tay chạm vật. Chuyển góc toàn, trung, cận theo hành động. Tránh người đứng vẫy tay suốt phim. Với voice thuyết minh, ưu tiên biểu cảm và cử chỉ. Rig cơ bản chưa có nhép miệng theo âm vị.
4. Dựng thao tác bằng hình học 3D, bám tay, quỹ đạo, va chạm và thay đổi bề mặt. Vật thể phải có chỗ tựa. Kiểm tra khung hình trước, trong và sau tiếp xúc. Chỉ cho vết bẩn biến mất ở vùng khăn đã đi qua. Gắn chữ “Minh họa” vào thao tác mô phỏng có thể bị hiểu nhầm là thử nghiệm.
5. Dành ít nhất một cảnh cận nhìn rõ trọn mặt nhãn. Nếu chỉ có ảnh trước, ưu tiên góc thẳng và chuyển động máy nhẹ. Khi cần dựng thân chai ước lượng, giới hạn góc quay trong vùng có tư liệu. Với combo, cho từng món xuất hiện đúng số lượng và thời điểm đọc. Ghi rõ phụ kiện minh họa trong bàn giao.
6. Kết bằng hành động tiếp theo đúng lời và một nhịp trả lời vấn đề mở đầu. Tránh che nhãn, mắt, bàn tay hoặc nút giao diện nền tảng. Soát phụ đề ở cỡ điện thoại.

## Điều khiển cảnh và âm thanh

- Xem [mẫu bố cục](assets/starter.js), [sân khấu](assets/stage.js), [nhân vật](assets/host.js) và [hiệu ứng](assets/signals.js). Thiết kế riêng mốc lời, đạo cụ và điểm tiếp xúc cho từng sản phẩm.
- Trong story.js, export function build({scene,img,view,words,plan,at,cam}) tạo hình học một lần, trả về hàm (t,cover) cập nhật trạng thái ở giây t. Hàm cập nhật có thể trả về hàm vẽ ({q,text,pill}) trên hệ 1080 × 1920. Các module cảnh đặt cạnh story.js. Tên module trong assets và module Three.js được dành riêng.
- Dùng at(i) cho thời gian bắt đầu từ thứ i, đếm từ 0. Dùng step(a,b,t), bump(a,b,t), random(seed) và thời gian tuyệt đối. Đảm bảo tua thẳng tới một khung hình cho ra cùng trạng thái như chạy tuần tự. Đặt camera bằng view(x,y,z,tx,ty,tz,fov). image(parent,img,h,x,y,z) dùng y làm đáy. host(scene) trả person, head, body, arms và pose(t,{mood,lookX,lookY,tilt,turn,raise}).
- Trong plan.json, captions là danh sách [chỉ_số_từ_đầu, câu_ngắn], bắt đầu từ 0, tăng nghiêm ngặt. Chia theo ý, thường 3–7 tiếng. Giữ nguyên phủ định, số lượng và đơn vị. Phụ đề tự hiện ở y=1460. Dùng subtitleY theo kind để tránh điểm chạm và nút giao diện. Chọn cover và review theo giây, tail khoảng 0,4 giây. Dùng nhãn ngắn khi cần thêm ý ngoài phụ đề.
- Mặc định V3 dùng energetic.mp3 ở −11 dB, tự giảm khi đọc lời, lặp có nối mờ. Dùng music.db để cân lại và fxGain để chỉnh tiếng động. Soát lại sau khi mã hóa AAC.

## Kiểm tra và giao

```powershell
& $py -B $run stills $job --out test01 --at 0.1,1.5,3.2
& $py -B $run stills $job --out test02
& $py -B $run inspect $job --out dien-xuat --width 360
& $py -B $run render $job --out v3
& $py -B $run qa $job --out v3
```

- Xem review.jpg, cover-test.jpg, các ảnh cận hành động và chuyển cảnh. Sửa rồi xuất phiên bản mới. Mặc định stills rộng 540, render rộng 1080. Có thể thử phim ở --width 360 trước khi xuất chính thức.
- Xem từng bảng pose-*.jpg ở camera cố định, ba thời điểm mỗi cảnh, không thẻ và phụ đề. Đánh giá ánh mắt, cử chỉ, hướng và phản ứng. Kiểm tra thêm stills theo thời gian thực để phát hiện hiệu ứng lệch điểm, chồng chữ, mất dấu khi chuyển động hoặc nhấn sai điều người nói phủ định.
- Render ghép âm và kiểm tra. render.json gắn bản xuất với mã nguồn, tài nguyên, lịch cảnh, bìa và phim. Lệnh qa kiểm tra dấu vết trước khi đọc phim. V3 dùng thư mục --out mới cho mọi thay đổi kể cả âm thanh. Không dùng mux với V3.
- Kiểm tra qa.json, review-final.jpg và nghe hết MP4. Mục tiêu bàn giao 1080 × 1920, 30 fps, H.264, AAC, lệch thời lượng tối đa 80 ms, −14 ± 0,5 LUFS, đỉnh thực tối đa −1,5 dBTP. Rà sai chính tả, xuyên vật, nhãn lệch, vật trôi, cảnh đứng, chữ che động tác và nhạc lấn giọng. Sửa lỗi rồi kiểm tra lại.
- Render bản chính (rộng 1080) đạt kiểm tra thì tự vào `output/realtoon/<tên>/vNNN/`. Thêm `--no-publish` khi chỉ dựng thử.
- Giao liên kết MP4, ảnh bìa, kiểm tra và thư mục nguồn. Nêu rõ phần dựng ước lượng, nguồn voice và các thông tin thương mại cần xác nhận. Giữ mọi tệp ngoài dự án mới nguyên trạng.

## Tích hợp Studio

Mọi skill dùng chung một quy ước, xem [docs/studio.md](../../../docs/studio.md): làm việc trong `projects/<skill>/<sản-phẩm>-NN/`, bản giao chỉ nằm ở `output/<skill>/<sản-phẩm>-NN/vNNN/` với `video.mp4`, `cover.jpg` và `metadata.json`. Không tạo dự án mới trong `realtoon/projects/`, nơi đó chỉ còn các bản cũ. Giữ nguyên các bản xuất cũ.
