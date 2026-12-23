---
name: papercraft-product-video
description: Dựng video TikTok 9:16 giới thiệu sản phẩm theo phong cách mô hình giấy 3D (Papercraft 7.0) từ voice và ảnh sản phẩm, mặc định dùng tông tươi sáng, bớt vàng. Mỗi voice ra một video có phụ đề pill, tiếng động, nhạc nền và bìa Chibi theo chủ đề (hoặc SRT). Dùng khi người dùng gửi voice + ảnh sản phẩm, gọi $papercraft-product-video, muốn dựng theo lô, dựng lại hay đổi bìa một video giấy.
---

# Video giấy sản phẩm 7.0

Mỗi voice WAV, MP3 hoặc M4A thành một video. Chỉ ghép voice theo yêu cầu. Chọn ảnh sản phẩm rõ nhãn, ưu tiên PNG đã tách nền ở độ phân giải gốc. Bàn giao đúng hai đường dẫn mỗi voice trong `output/papercraft/<ten>/vNNN/` gồm `video.mp4` (1080×1920, 30 fps, -14 LUFS) và `cover.jpg` hoặc `subtitles.srt` nếu người dùng chọn SRT. Mỗi lần xuất tự nhận số bản mới. Không chép video sang nơi khác.

Chạy từ gốc repo bằng Python của `.venv`, với `ffmpeg`, `ffprobe` và `PYTHONUTF8=1`. Xem [cài đặt và chạy lẻ](references/FAST-PATH.md) khi máy thiếu môi trường, cần dựng lại hoặc chỉ đổi bìa. Với phim cũ cần giữ cách dựng, dùng `film.json` sẵn có và bỏ `--require-world`.

## Phong cách và màu mặc định

- Giữ nhân vật và sân khấu **mô hình giấy 3D**. Dùng ánh sáng ban ngày tươi sáng, ấm nhẹ, để gương mặt và màu thật của sản phẩm nổi rõ.
- Đặt `mood` trực tiếp cho từng cảnh trong `story.json`. Dùng `dayBright` cho hook, cảnh có nhân vật và cảnh ngoài trời. Dùng `benchDay` cho cận sản phẩm, minh họa trên bục, cảnh thông tin và CTA có sản phẩm. Khi mượn cấu trúc phim mẫu, áp dụng các lựa chọn này thay cho `warmGolden` và `heroBright`. Dùng ánh sáng đặc biệt khi nội dung hoặc người dùng yêu cầu.
- Kiểm màu ở hook, một cảnh có mặt nhân vật và một cảnh cận sản phẩm trong ảnh duyệt. Giữ giấy trắng hoặc kem sáng, mặt tách khỏi nền và màu sản phẩm sát ảnh gốc.

## Quy trình mặc định

`<sp>` là tên sản phẩm không dấu. `<ten>` là `<sp>-01`, `<sp>-02`, … `J` = `projects/papercraft/<ten>` (lệnh tự nhận dự án cũ ở `projects/<ten>`), `F` = `papercraft/films/<ten>`.

1. **Chuẩn bị cả lô** bằng `python papercraft/scripts/batch.py prep <voice-hoac-thu-muc> --name <sp> --image <anh> [--cover <loai-bia>] [--cover-title "DẪN|NHẤN"]`. Người dùng nêu loại bìa (Tết, Noel, 8/3, sale 12.12…) thì truyền ngay ở đây, lệnh ghi vào dự án và dùng khi giao. Không nêu thì bỏ trống để tự chọn theo ngày đăng. Dùng cùng `--name` và `--start` khi render. Khi thêm voice, dùng `--start` tiếp số cũ. Ánh xạ voice được kiểm bằng SHA-256.
   - Dùng ảnh nền trong suốt `F/product-cut.png` cho sản phẩm thật trong video. `batch.py prep` chép nguyên tệp PNG đã tách nền. Với JPG, WebP hoặc PNG còn nền, tách nền rồi lưu PNG lossless ở tỷ lệ điểm ảnh gốc, chỉ cắt lề trong suốt. WebP đã có nền trong suốt được chuyển sang PNG lossless. Khi có nhiều ảnh, chỉ định tệp gốc rõ nhãn qua `--image`. Giữ độ phân giải nguồn và tránh phóng ảnh quá lớn trong khung. Với dự án cũ đã dùng ảnh thu nhỏ, thay `F/product-cut.png` bằng PNG gốc đã tách nền rồi kiểm lại bố cục và điểm cầm trước khi render.
2. **Đọc lời một lần mỗi voice** bằng `python -B papercraft/scripts/action_plan.py J/timeline.json --brief`. Đầu ra có lời theo mốc và gợi ý hành động. Tra từng từ trong `words` và sửa `w` tại đoạn sai chính tả hoặc cần neo chính xác. Giữ trường `env` cho nhép miệng.
3. **Chọn bản đồ** bằng `python papercraft/scripts/world_plan.py <ten> --timeline J/timeline.json`. Đối chiếu `route` với câu phủ định và hồi tưởng. Dùng `--places` theo thứ tự địa điểm trong lời nếu cần. Chép `world` và `stations` vào story.
4. **Viết `F/story.json` riêng theo lời từng voice**. Dùng cấu trúc phim mẫu `papercraft/examples/mau-7-coc-giu-nhiet/story.json`. Giữ `acting`, `handMotion`, `cinematic`, `inertia`, `advancedMotion` bật, `soundDesign: "natural"`. Neo cảnh và động tác vào cụm từ thực sự nói. Viết bìa theo hướng dẫn dưới. Mở tài liệu chi tiết ở cuối khi cảnh cần cú pháp bổ sung. Khi làm theo lô, tái sử dụng cấu trúc đã đọc, tự dàn động tác theo từng lời thoại và tránh sinh hàng loạt cảnh, vai hoặc pose lặp.
5. **Kiểm tra** bằng `python -B papercraft/scripts/check.py <ten> [<ten-khac> ...]`. Lệnh biên dịch và chạy sáu audit (camera, biển, va chạm, chuyển động, lời và bố cục). Sửa `story.json` theo các dòng có mốc lỗi và chạy lại phim vừa sửa đến khi `OK`. Sửa hết `ERROR`, cảnh báo `hook`, `world`, `acting` và lỗi audit. `acting: suggestion` là gợi ý. Khi audit hết thời gian chờ, thử `--serial`. `--legacy` dành cho phim cũ thiếu world.
6. **Xem thử** bằng `python -B papercraft/scripts/sheet.py <ten>` và mở một `F/frames/sheet.jpg` mỗi phim. Dùng `--at 3.2,7.5` để thêm các mốc hành động, cuối câu hoặc chỗ nghi lỗi vào cùng ảnh. Chỉ chụp cận riêng khi cần nhìn rõ một lỗi.
7. **Render cả lô** sau khi mỗi phim đã `OK`, qua ảnh xem thử và rà nội dung. Chạy `python papercraft/scripts/batch.py render <voice-hoac-thu-muc> --name <sp> [--cover <ma>] [--srt]`. `--cover` ở đây thay loại bìa đã chọn lúc chuẩn bị. Chờ lệnh render hoàn tất. Khi lỗi, đọc đoạn log liên quan trong `J/batch.log`. Lệnh ghi phụ đề pill trong lúc mã hoá, thêm tiếng động tự nhiên, nhạc energetic -11 dB có ducking và chuẩn hoá -14 LUFS / -1,5 dBTP.
8. **Duyệt bản giao** bằng `cover.jpg` (nếu có) và `review/contact-sheet.jpg`, ảnh ghép của MP4 mà lệnh giao đã làm sẵn trong thư mục bản. Trả hai đường dẫn mỗi voice.

Đọc bản lời rút gọn, các dòng lỗi của `check.py` và ảnh ghép theo quy trình. Khi sửa phim, làm việc trên `story.json`. Chỉ tra `film.json` đã biên dịch khi cần chẩn đoán. Mở phim mẫu một lần cho video đầu của lô.

## Dàn cảnh và diễn xuất

- **Hook 0–1,5 s**. Cận cảnh sản phẩm (`dist` ≤ 18) hoặc `banner` chữ lớn mang cụm nhấn của bìa.
- **Nhịp**. Cảnh dài 1,5–4 s. Mỗi loại cảnh (toàn, cận mặt, bục sản phẩm) chiếm tối đa 30% thời lượng. Trong cảnh thường, mặt, tay cầm hoặc sản phẩm cao 35–65% khung. Khung 9:16 rộng khoảng `0,34 × dist`.
- **World**. Dành ít nhất 12% thời lượng để thấy đường phố và hoạt động nền. Khi tới nơi mới sau hook, dùng cảnh mở nhà (`dist` đầu 42–50, `pitch` 26–32, về cỡ cũ trong 45–50% đầu cảnh, `reveal` 1.0–1.2, `quiet: false`). Có thể dùng cảnh `plaza`/`street` dài 1,5–2 s, `dist` 45–55, `pitch` 30–36. Các địa điểm trong nhà thường che xe, đèn, cây và người đi đường. Chỉ dùng `quiet: true` cho cận cảnh. Dùng `openingShot` nếu mở phim trực tiếp vào world và dùng `background` ở bản đồ có hỗ trợ.
- **Diễn xuất**. Nhân vật có mặt ít nhất 45% thời lượng. Mỗi cảnh có nhân vật cần ít nhất hai nhịp (`acts`), gồm hành động đúng cụm từ và phản ứng hoặc động tác tiếp (`beat` + `after`/`delay`). Dùng ít nhất ba pose, mỗi pose tối đa 50% số acts. Chọn `mood` và `look` theo lời. Mỗi phim nên có một việc thật (`moves`, `grasp` hoặc `exchanges`). Vai phụ phản ứng sau vai chính.
- **Biểu cảm cường điệu nhẹ**. Chọn 2–3 điểm nhấn theo lời, như cú giật mình, câu đùa hoặc khoảnh khắc thấy kết quả. Cho mắt nhìn nguyên nhân trước, phối một nét mặt rõ với động tác đầu, vai hoặc tay vào đúng chữ chốt. Lấy đà trước khoảng 0,1–0,2 s, giữ nét mặt ở đỉnh khoảng 0,4 s rồi thả về nhịp tự nhiên. Chừa thoáng mặt ở điểm nhấn và xem lại khung trước, đúng chữ chốt và sau phản ứng bằng `sheet.py --at`.
- **Khớp lời**. Xác định ai làm, tác động vào vật nào và kết quả người xem thấy. Cho thấy đúng chi tiết khi lời nhắc tới, chuẩn bị trước từ khóa và chạm đích ở từ nhấn. Đến cuối câu, đổi phản ứng, cỡ cảnh hoặc chi tiết nếu ý đã thay đổi. Người đang nói trực tiếp dùng `talk: true` và đường dẫn `timeline` hợp lệ có `env` 30 fps. Người nghe và lời kể ngoài hình dùng `talk: false`. Nếu chép timeline vào `F`, cập nhật bản chép khi sửa voice.
- **Tay và va chạm**. Dùng `grasp` nếu cầm thật, giữ `grasp.put` lệch về phía tay cầm. Khi với về phía nhau, hai vai cách theo `dx` ít nhất 2,6. Nhóm ba người cách đều 2,6–2,8. Ở `home` kiểu `coastal`, đứng ở `dz` ≥ 3,1 để tránh bàn trà. Với cảnh cầm cần kiểm kỹ, đọc hướng dẫn bàn tay, chạy `clip_audit.py F/film.json --fps 30` và xem mốc chạm, giữ, trước và sau nhả bằng `sheet.py --at`.
- **Biển và phụ đề**. Dùng tối đa 3–4 biển và tránh giá cố định trên biển. Biển cao từ 90 px, thẻ giỏ từ 110 px, không che từ 5% của biển quá 0,4 s. Nếu hai biển cùng trục, đặt biển thấp trước chân biển cao ít nhất 0,5 theo `dz`. Thẻ giỏ ở trước mép bục và trên dải pill. Giữ mặt, sản phẩm và giỏ ngoài dải `y=0,76` (1412–1506 px).
- **Âm thanh**. Chỉ thêm tiếng từ nguồn thấy trong cảnh. Dùng `muteFoley: true` ở cảnh thừa tiếng.

Audit `clip` báo tay, thân hoặc đạo cụ xuyên nhau. `motion` báo giữ tư thế từ 1,8 s hoặc lặp động tác ba lần. `voice` báo mốc từ lệch hành động/đạo cụ. Với chi tiết đặc thù có thể thêm `voiceTags` vào đúng prop, và tự xem các cụm ngoài từ điển. Khi thiếu timeline, khôi phục timeline đúng voice. `composition` báo khung trống, chủ thể dưới 24% khung hoặc che/cắt hơn 65% từ 0,8 s. Các phép đo lấy mẫu, vì vậy xem ảnh ở mốc bị báo và kiểm dải phụ đề ở bản MP4.

## Bìa và nội dung

Giữ `cover.style: "chibi"`. `cover.title` gồm dòng dẫn và cụm nhấn, phân tách bằng `\n`. `cover.sub` là tên sản phẩm. `cover.theme` mặc định `auto` theo ngày đăng giờ Việt Nam. Loại bìa chọn lúc `prep` được ưu tiên hơn `cover.theme` trong story, `--cover` lúc render được ưu tiên nhất. Chạy `cover.py --list` khi cần tra mã. Giữ tiêu đề trong vùng 3:4, `y` 240–1680. Với chủ đề đặc biệt hoặc khi chỉ đổi bìa, xem [chạy lẻ và đổi bìa](references/FAST-PATH.md).

Rà lời, biển và bìa cho mỹ phẩm, TPCN, sức khỏe. Tránh hứa chữa, trị, khỏi hoặc ngừa bệnh, lời tuyệt đối như “100%”, “cấp tốc”, “vĩnh viễn”, so sánh hạ thấp, trước/sau kiểu y khoa, hình bác sĩ hoặc chữ thập đỏ và giá cố định trên biển. Chọn cách nói theo trải nghiệm thực tế. Sửa chữ trên biển và bìa, báo người dùng nếu lời thu sẵn có vấn đề.

## Đọc khi cần

| Tệp | Dùng khi |
| --- | --- |
| [FAST-PATH.md](references/FAST-PATH.md) | Cài đặt, chạy lẻ, điều chỉnh render, xử lý lỗi, đổi bìa |
| [director-guides.md](references/director-guides.md) | Cú pháp và mẫu về pose, cầm đồ, phản ứng, vai phụ, máy quay, hoạt động nền |
| [PROMPT-MAU.md](references/PROMPT-MAU.md) | Gửi mẫu đầu vào cho người dùng |
| [legacy-film-json.md](references/legacy-film-json.md) | Sửa phim V2 cũ |

Nền tảng giấy 3D [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT).

## Tích hợp Studio

Mọi skill dùng chung một quy ước, xem [docs/studio.md](../../../docs/studio.md): làm việc trong `projects/<skill>/<sản-phẩm>-NN/`, bản giao chỉ nằm ở `output/<skill>/<sản-phẩm>-NN/vNNN/` với `video.mp4`, `cover.jpg` và `metadata.json`. `batch.py render` và `deliver.py` tự ghi bản mới vào đó và làm mới `output/index.html`. Dự án do `prep` tạo mở được trong panel. Giữ nguyên các bản xuất cũ.
