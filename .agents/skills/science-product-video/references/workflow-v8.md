# Quy trình bản nháp tự động V8

Dùng khi cần nhiều bản nháp nhanh từ một thư mục voice. Phim giao cho khách làm theo [quy trình phim](film.md).

Đọc [quy trình V8](v8.md) trước khi dựng lô mới. Tự chọn màu theo chủ đề, đặt thẻ chữ GSAP theo mốc lời và kiểm tra lại thẻ trên hình thật. Dùng cùng mẫu cho video thử và bản giao. Giữ các thẻ nhấn khác biệt với phụ đề, bỏ nhãn nguồn và chữ giải thích nhỏ.

Đọc [quy trình V7.1](v7.md) khi dựng theo voice, minh họa son môi hoặc đối chiếu cả lô. So ảnh ẩn chữ và bản mã hóa, xử lý cảnh trùng trước khi giao.

Để người xem thấy vấn đề trước khi nghe lời giải. Bắt đầu từ một sinh hoạt cụ thể. Cho nhân vật nhìn, phản ứng rồi thao tác với vật. Khi cần soi chi tiết, dẫn mắt từ cử chỉ đến đúng điểm tiếp xúc. Kết bằng hệ quả nhìn thấy được ở bối cảnh đầu. Chọn nhân vật, đạo cụ, màu và không gian riêng cho từng câu chuyện.


## Chọn quy trình

Với thư mục nguồn kể cả chỉ có một voice, đọc [quy trình theo lô V8](batch.md). Chạy scripts/batch.py với --prepare-only, biên tập riêng từng dự án rồi chạy lại bỏ --prepare-only để xuất. Dùng lại cùng thư mục để tiếp tục khi gián đoạn. Rà các cảnh báo trùng lời và bố cục, kiểm tra hình trước khi giao. Ưu tiên tự xử lý cả lô. Chỉ hỏi khi không xác định được nguồn hay cần quyết định của người dùng.

Với dự án đang có hoặc một cảnh tùy biến, dùng quy trình chi tiết bên dưới. V8 mặc định tự chọn số luồng vẽ. Dùng --workers 1 để dựng tuần tự. Với plan V5 đến V8, character.id chọn hồ sơ trong assets/cast.json. Đặt id theo phân vai của lô, không đổi giữa các cảnh. Chế độ new lẻ dùng Mai mặc định và không tham gia lịch sử lô.

## Từ lời đọc đến hình ảnh

1. Tìm đúng cặp voice và ảnh sản phẩm, nghe và kiểm tra tên hàng, số, biến thể, cảnh báo. Bảo toàn tệp gốc. Dùng `timeline.json` gồm duration và words với w, s, e theo giây. Khi thiếu, dùng `pipeline/transcribe.py` trong thư mục chuẩn bị ở workspace. Chuẩn bị ảnh PNG RGBA tách nền, giữ nhãn. Đọc [quy tắc biên tập](direction.md) trước khi tạo hình.
2. Chọn câu hỏi có thể trả lời bằng hình. Xác định vật, điểm cần nhìn, góc nhìn, điều thay đổi và bằng chứng của mỗi cảnh. Đi từ vật thật hoặc toàn cảnh tới vùng cần giải thích rồi quay về cùng chỗ. Chỉ dùng mặt cắt khi giúp thấy phần bị che. Với hình phóng đại tự vẽ, ghi basis=model trong kịch bản và phân biệt với ảnh thật trong báo cáo. Không chèn bất kỳ thẻ nguồn, giả định, bản nháp hay giải thích nhỏ nào phía trên phụ đề hoặc trên bìa. Lưu thông tin này trong basis và source của kịch bản. Tránh dựng cơ chế hóa học, hiệu quả sức khỏe, cấu tạo bên trong hoặc số đo từ một ảnh bao bì.
3. Dùng Python của workspace có Playwright, Pillow, NumPy, SciPy, OpenCV (cv2), Chrome hoặc Chromium, FFmpeg và ffprobe. Chạy từ gốc framefoundry-studio hoặc truyền `--root` tới đó. Dùng chung font và nhạc của papercraft/kit cùng papercraft/scripts/music.py. Các lệnh dưới đây dùng PowerShell.

```powershell
$env:PYTHONUTF8='1'
$py='.venv/Scripts/python.exe'
$skill='.agents/skills/science-product-video'
$run="$skill/scripts/studio.py"
$job='projects/science/ma-san-pham-01'
$src='C:\DuLieu\SanPham'
& $py -B $run new $job --voice "$src/voice.wav" --timeline "$src/timeline.json" --product "$src/product-cut.png"
& $py -B $run direct $job --out nhap
& $py -B $run stills $job --out nhap
```

## Biên đạo V8

Đọc [quy tắc chọn cảnh](choreography.md) khi dùng bản tự dựng. Soát event, camera, pose, place, thời gian và nguồn dữ liệu của từng cảnh. Mở direction.json và sửa các cảnh bị cảnh báo. Cho thấy chân khi nhân vật di chuyển, giữ nguyên tay cầm vật khi cắt cảnh và vẽ tiếp không gian tới đáy khung hình.

- Đọc [hướng dẫn diễn xuất và máy quay](acting.md) khi dựng cảnh. Chọn kiểu tóc và bảng màu trong character. Khóa nhận diện, tay thuận, hướng sáng và đặc điểm vật xuyên suốt. Dùng [nhân vật](../assets/character.js), [căn phòng](../assets/room2d.js) và [hiệu ứng](../assets/cinema.js) làm điểm xuất phát. Tạo không gian khác nếu câu chuyện đòi hỏi.
- Bản mới mặc định version 7. Mở trực tiếp dự án V1 đến V6 bằng plan cũ khi cần dựng thử vào thư mục mới. Dùng đúng gói skill đã lưu cùng phim để kiểm tra bản khóa trước đây.
- Đọc lại danh sách do direct xuất. view là ý nghĩa của lời, stage là cách dàn hình, mood là cảm xúc. Tự động phân loại tạo bản dựng đầu tiên, cần kiểm tra trước khi giao. Sửa các câu nói giá, thành phần, chỉ dẫn và phủ định trước khi biên đạo. Nhóm các câu cùng hành động để tránh đổi cảnh theo từng dòng phụ đề. Khi thiếu vật chứng, chọn mô hình có chú thích hoặc chỉ quay thao tác quan sát được.


- `new` sao chép đầu vào vào thư mục trống, ghi sources.json, tạo plan.json và story.js. `direct` biên dịch kế hoạch và ghi shots.json cùng direction.json. Đọc lại các lần thay chủ thể, vật liệu, phủ định. Biên tập plan.json, không sửa tệp sinh ra. Đọc intent và kiểm tra ngữ cảnh. Phân biệt giả định, lời nhắc sau kết quả, phủ định và hướng dẫn. Dùng mốc từ hoặc cụm duy nhất trong anchors cho lời thoại, âm thanh và cảnh. Kiểm tra đầu, giữa, cuối ở mỗi đoạn có điểm tiếp xúc.
- Dùng [mẫu V8](../templates/episode.js) làm nền. Với thao tác ngoài thư viện, viết riêng cảnh theo event trong story.js của dự án. Tách đối tượng và máy quay thành mô-đun JS cạnh story.js. Dùng [thư viện vẽ](../assets/lab.js) cho ống kính, cắt lớp, đường dẫn và chuyển động, [stage.js](../assets/stage.js) xử lý phụ đề và xuất khung. Mọi trạng thái dựa trên giây t, không tích lũy từ khung trước. Duy trì hướng, màu, mép và vị trí vết khi đổi cỡ cảnh. Không dùng giao diện dày chữ thay cho hành động.
- Nếu người dùng yêu cầu đối chiếu, khóa voice, thời lượng, ảnh chính, tốc độ và nhạc nền giữa các bản khi phù hợp. Chọn âm thanh của một bản cho phim ghép. Nêu rõ khác biệt về biên đạo, âm thanh và giới hạn của hình minh họa.

## Chữ nhấn và màu sắc

Khi dựng mới, lên kế hoạch thẻ chữ theo [hướng dẫn GSAP và màu sắc](motion-type.md) ngay từ storyboard. Phân biệt tiêu đề, mã lựa chọn và nhãn chỉ vật với các thẻ chú thích nguồn đã bỏ. Chọn những ý người xem cần nhớ. Dành sẵn khoảng trống cho chữ từ lúc đặt máy, ưu tiên thẻ bám vật và nhấn đúng từ khóa. Cân bằng nền với chủ thể theo cảnh mẫu, tránh lặp họa tiết phẳng sau mọi cảnh. Không mặc định áp một bảng màu cho mọi sản phẩm.

## Bìa dùng mẫu giấy

Với plan phiên bản 7 hoặc 8, dùng bộ dựng Chibi của Papercraft. Giữ `cover` là thời điểm lấy nền sạch. Trong `poster`, viết tiêu đề hai dòng ngắn lấy ý từ lời đọc, tên sản phẩm đã xác nhận và chọn chủ đề. Duyệt `cover-test.jpg` ở chiều rộng 270 px, thử cắt giữa 3:4 và kiểm tra nhãn, mặt, dấu tiếng Việt. Đối chiếu cả lô để tránh trùng nhân vật hoặc tiêu đề. Bìa là tệp riêng. Xem [cấu hình và kiểm tra](v7.md).

## Thử cảnh chính trước khi xuất cả phim

- Đọc [liên tục không gian và kiểm tra tiếp xúc](contact.md). Dùng `direct` từ [direction.js](../assets/direction.js) để nối từng mốc thoại với cách dàn cảnh thật. Thử đổi riêng tóc, áo, cảm xúc, ánh sáng và một bố cục được hỗ trợ ở cảnh có nhân vật. Nếu ảnh giống nhau, xác định lý do trước khi xuất.
- Với cảnh giải thích thao tác, chọn một đoạn có đủ vấn đề, tác động và hệ quả. Đặt các điểm trên vật, dùng [surface.js](../assets/surface.js) để quét đường đi của bộ phận thực sự tiếp xúc và [contact.js](../assets/contact.js) để kiểm tra phép chiếu. Chạy bản thử có tiếng và bản ẩn chữ. Xem chậm sáu khung hai bên mỗi điểm chạm. Đếm lại các vùng, kiểm tra hướng tay, âm thanh và khoảng giữ kết quả. Sửa và xuất lại đoạn thử trước khi dựng đủ. Hình minh họa không chứng minh công dụng.
- Ví dụ ở 30 hình/giây với một đoạn có trace đúng quy ước. Thay mốc theo lời đọc và bỏ lệnh kiểm tra ba bước nếu thao tác của sản phẩm khác. Cảnh thiếu trace cần kiểm tra bằng hình.
- Xem [quy trình kiểm tra V4](verification.md) trước khi gắn proof vào kế hoạch. Tách xác nhận trạng thái, kiểm tra phim đã mã hóa và phán đoán của người xem. Nếu bản đối chứng bị che vẫn đạt, sửa phép đo và thử lại. Chỉ công bố tỉ lệ hiểu khi đã thử với người thực.

```powershell
& $py -B $run render $job --window 9.24,17.24 --out thu
& $py -B $run render $job --window 9.24,17.24 --out mu --width 540 --clean
& $py -B "$skill/scripts/verify_surface.py" "$job/thu"
& $py -B "$skill/tests/faults.py" "$job/thu"
```

## Duyệt và bàn giao

Với cảnh có proof theo mẫu chà – lau, bắt buộc chạy lại `tests/faults.py` trên thư mục bản chính sau lệnh qa bên dưới. Mở đối chứng controls.jpg và đọc sáu lỗi bị từ chối trong faults.json. Kiểm tra màu riêng lẻ có thể chấp nhận khối đồng màu thay cho bàn chải. Đọc texture-test.json để xác nhận kiểm tra vạch lông. Khi đổi loại dụng cụ, phải đổi tiêu chí cho phù hợp.

```powershell
& $py -B $run direct $job --out bien-tap
& $py -B $run stills $job --out bien-tap
& $py -B $run inspect $job --out hanh-dong --width 270
& $py -B $run render $job --out ban-01
& $py -B $run qa $job --out ban-01
```

Xem review.jpg và các bảng pose-*.jpg. Xem lại các cú cắt nhanh trước và sau mốc từ, bàn tay có chạm vật, mắt có hướng đúng vào điểm cần soi và có thấy rõ khuôn mặt khi thêm chữ. Ở cảnh bán hàng, đếm trực tiếp đồ trên hình và giữ nhãn thật rõ nét. Dùng `stills --at 0.2,1.1,2.6` cho mốc tùy chọn. Inspect lấy ba khung mỗi cảnh và truyền clean=true để bỏ chú thích. Kiểm tra xem người xem còn nhận ra hành động và vật liệu. Chỉnh trước khi render. Bản render được khóa bằng render.json. Khi chỉnh nguồn, chọn tên --out mới. Dùng --width 360 cho bản thử. Mặc định bản chính 1080 × 1920, 30 fps, H.264, AAC. Nghe cả phim, kiểm tra nhãn, phụ đề, tốc độ đọc và độ rõ của thao tác. Giao science.mp4, anh-bia.jpg, bảng cảnh, qa.json và nguồn chỉnh sửa khi cần. Nêu thông tin chưa xác minh. Giữ dự án, voice, ảnh và phim ở thư mục cục bộ riêng ngoài skill.

## Tích hợp Studio

Mọi skill dùng chung một quy ước, xem [docs/studio.md](../../../../docs/studio.md): làm việc trong `projects/<skill>/<sản-phẩm>-NN/`, bản giao chỉ nằm ở `output/<skill>/<sản-phẩm>-NN/vNNN/` với `video.mp4`, `cover.jpg` và `metadata.json`. Cả `batch.py` và lệnh `render` bản chính (rộng 1080, không `--window`) tự ghi vào đó. Thêm `--no-publish` khi chỉ dựng thử. Loại bìa truyền bằng `--cover` khi tạo dự án. Giữ nguyên các bản xuất cũ.
