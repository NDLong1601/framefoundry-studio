---
name: papercraft-product-video
description: Dựng video sản phẩm TikTok 9:16 bằng mô hình giấy 3D phiên bản 7.0, có bản đồ không gian mở, diễn xuất và camera theo lời kể. Nhận tệp hoặc thư mục voice và ảnh sản phẩm. Mỗi voice xuất một video và một bìa Chibi theo Case MUA hoặc một tệp SRT.
---

# Video giấy sản phẩm 7.0

Đầu vào gồm đường dẫn tệp hoặc thư mục **voice** (WAV, MP3, M4A), đường dẫn tệp hoặc thư mục **ảnh sản phẩm** (PNG, JPG/JPEG, WEBP) và **Case MUA** tùy chọn. Mỗi tệp voice thành một video riêng. Chỉ ghép các đoạn voice khi người dùng yêu cầu.
Đầu ra: `video-giay.mp4` 1080x1920, 30 fps, có phụ đề pill chạy chữ 1 dòng, tiếng động theo hành động và nhạc nền energetic ducking, lưu tại `projects/<ten>/outputs/` trong repo, kèm một bìa Chibi TikTok 3:4. Khi người dùng chọn SRT, giao `phu-de.srt` cùng MP4.

Dùng repo `NDLong1601/papercraft-shorts`. Chạy các lệnh từ gốc checkout. Trên máy này, checkout ở `C:/Users/PC/Music/papercraft-shorts`. Đọc `papercraft/README.md`.
## Mặc định khi dựng phim mới

- Dựng bản đồ theo voice với `world.layout: "districts"`, `acting: true`, `cinematic: true` và đường máy cho từng cảnh. Chọn địa điểm, hoạt động nhân vật và khoảng mở cảnh phù hợp lời kể. Dùng các hoạt động nền 7.0 ở những bản đồ và địa điểm hỗ trợ. Cảnh cần tập trung vào mặt, tay hoặc sản phẩm có thể giảm chuyển động nền.
- Chạy `validate_film.py --require-world` trước khi xem thử và dùng `fast.py --require-world` khi render. Nếu thiếu cấu hình, sửa `story.json`, biên dịch lại và kiểm tra. Dựng lại phim cũ dựa trên cấu hình có sẵn khi người dùng yêu cầu giữ nguyên cách dựng cũ.
- Case MUA để trống dùng `auto` theo ngày đăng hoặc ngày hiện tại tại Việt Nam. Với chế độ bìa, mỗi voice có một bìa Chibi `bia-mua`. Đặt tên thư mục dự án theo sản phẩm và voice để dễ tìm bản giao trong `projects/<ten>/outputs/`.
- Xem prompt nhập liệu ở `references/PROMPT-MAU.md` và quy trình render ở `references/FAST-PATH.md`. Nền tảng giấy 3D dựa trên [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT).

## Quy trình

1. **Môi trường** (một lần): clone repo, `pip install sherpa-onnx numpy playwright pillow`, cần `ffmpeg` và Chrome/Chromium.
   Ưu tiên môi trường ảo `C:/Users/PC/.codex/venvs/papercraft-product-video/Scripts/python.exe` trên Windows (đặt `$env:PYTHONUTF8 = '1'`). Trong cloud không có GPU: đặt `PAPERCRAFT_SWIFTSHADER=1` và `PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.
2. **Dự án**: `projects/<ten-khong-dau>/` với `voice.wav` (chuẩn hóa bằng ffmpeg nếu cần) và `product.png`.
3. **Bóc lời**: `python pipeline/transcribe.py projects/<ten>` -> `timeline.json` (có `words`, `lines`, và mảng biên độ giọng `env` 30 fps để nhân vật nhép miệng); sửa chính tả trường `w`.
4. **Tách nền ảnh sản phẩm** thành PNG nền trong sạch, cắt sát (bỏ logo/watermark góc nếu có): có thể dùng `rembg` / `pipeline/prepare_product.py` hoặc tách mặt nạ alpha sạch. Có thể tách thêm ảnh chi tiết (mặt trước / mặt lòng bàn tay / kết cấu) thành các file PNG phụ trong `papercraft/films/<ten>/`. Lưu ảnh chính ở `papercraft/films/<ten>/product-cut.png`.
5. **Chọn không gian và tạo film**. Với video mới, đọc lời thoại rồi chạy `python papercraft/scripts/world_plan.py <ten> --timeline projects/<ten>/timeline.json` để lấy bản đồ, các điểm quay và góc mở đầu. Dùng tên riêng cho từng video. Nếu từ khóa chưa sát câu chuyện, chỉ định `--places` theo trình tự xuất hiện trong lời thoại, ví dụ `--places construction street home`. Xem [hướng dẫn không gian](../../../papercraft/examples/pho-nang/README.md). Giữ cấu hình đã chọn khi xuất lại phim cũ.
   - Kiểm tra `route` với lời thoại trước khi dựng, nhất là nơi bị phủ định, hồi tưởng và các câu có nhiều địa điểm. Nếu `routeSource` là `activity` hoặc `open`, tự chọn bối cảnh sát câu chuyện sau khi đọc voice. Ưu tiên đúng bối cảnh khi `reusedWithinFive` bật. Với bố cục `districts`, giữ cả độ cao và hướng từng điểm. Để nối phòng khách, bếp và phòng ngủ, xem mẫu `world-review-house`. Chỉ dùng động tác mang sách `crossRooms` khi đúng nội dung. Soi khung đầu, giữa, cuối và thời điểm trao đồ, qua cửa hay mở mái để phát hiện nhân vật bị che.
   - Chép `world` và `stations` từ kết quả vào `story.json`, dùng `openingShot` làm gợi ý cho cảnh đầu. Chỉnh thời lượng và các cảnh tiếp theo theo voice. Bỏ `sceneryOnly` khi có sản phẩm. Dùng `quiet: true` trong cảnh sản phẩm nếu nhân vật phụ gây phân tâm.
   - Với phim mới, đọc [đạo diễn câu chuyện theo lời](../../../papercraft/examples/pho-nang/STORY.md). Chọn một hành động gợi vấn đề, cho nhân vật phản ứng, thử sản phẩm và quay lại hành động ấy khi hoàn cảnh đã thay đổi. Chọn bối cảnh theo lời. Viết `story.json` với `scenes`, giữ cùng `character` và `profile` cho từng vai. Neo điểm cắt vào cụm từ, dùng `beat`, `after`, `delay` cho phản ứng. Chạy `python -B papercraft/scripts/story.py papercraft/films/<ten>/story.json projects/<ten>/timeline.json papercraft/films/<ten>/film.json` trước khi kiểm tra. Công cụ này đã chuyển mốc lời và bật diễn xuất. Khi sửa phim có sẵn, có thể tiếp tục dùng `shots` như cũ.
   - Với phim mới, xem [đạo diễn và dựng cảnh](../../../papercraft/examples/pho-nang/CINEMA.md). Bật `cinematic` và `inertia` để tách hông, vai và cổ, lấy đà và hãm lực khi nâng, hạ và đặt đồ. Thử `story.py --path connection`, `discovery` và `contrast` trên cùng bản nháp, lưu riêng từng phương án. Đọc `storyBeats` và chọn cách kể hợp lời nhất. Khi lời thiếu mốc hoặc sai sắc thái, dùng `arc` thủ công. Đặt `reaction` theo tính cách. Để vai phụ làm một việc có kết quả. Chọn hoạt động `background` theo bối cảnh. Khi cắt theo mặt hoặc tay bằng `match`, đo `matches` và xem lại tư thế hai bên điểm cắt. Kiểm tra hậu cảnh, vật che và phụ đề ở bản cuối.
   - Với phim mới, đọc [diễn xuất nâng cao 5.1–5.5](../../../papercraft/examples/pho-nang/ADVANCED.md). Bật `advancedMotion` khi có bước chân. Chọn `intent: "context"` khi lời có nguyên nhân và phản ứng. Giao cho vai phụ một việc tác động tới vai chính. Dùng `grasp` với điểm tì đo theo kích thước vật, `feet` cho máy theo chân và `shoulder` cho góc qua vai khi phù hợp. Soi tay lúc nhấc và đặt, hướng nhìn và vùng chữ sau khi ghép phụ đề.
   - Với phim mới ở giai đoạn 5, đọc [dàn động tác](../../../papercraft/examples/pho-nang/ACTION.md). Chạy `python -B papercraft/scripts/action_plan.py projects/<ten>/timeline.json` để lấy gợi ý hành động và góc máy. Đối chiếu câu phủ định và ý đùa trước khi dùng `intent: "auto"`. Đặt đường đi có mục đích, tách nhịp bước và xoay chân, chọn tay còn trống, nối tư thế cầm qua điểm cắt. Khi dùng mô hình lịch có bản lề, xem sai số `contacts` và kiểm tra cả cẳng tay. Với nhóm từ ba người, tự đặt máy và để các vai phản ứng lần lượt.
   - Với bản 4.5, giữ cùng `temperament` cho mỗi vai. Chọn một điểm thay đổi cảm xúc theo lời, dùng `direction` để căn phản ứng và đặt `camera` riêng cho cận tay. Dựng hành động thử cụ thể ngay sau ảnh sản phẩm, rồi cho thấy phản ứng của người dùng. Kiểm tra lúc chạm, giữ, nhả và soi cả vật che ở mép khung sau khi ghép phụ đề. Xem [mẫu X-Sport](../../../papercraft/scripts/directed_demos.py) và [mẫu Noel](../../../papercraft/scripts/noel_demo.py).
   - Khi viết trực tiếp `film.json`, bật `"acting": true` ở cấp gốc cho phim mới. Đọc [hướng dẫn diễn xuất](../../../papercraft/examples/pho-nang/ACTING.md). Chọn ánh mắt, hành động, phản ứng của bạn diễn theo từng cụm từ. Dùng `talk: false` với người nghe hoặc người được lời bình kể đến. Dùng `standing: true` khi cần chân trụ vững từ đầu. Kiểm tra tay và đạo cụ ngay trước, trong và sau tiếp xúc. Xem ba cảnh mẫu bằng `python -B papercraft/scripts/acting_demos.py`.
   - Đọc [dàn nhân vật và tương tác 3.5](../../../papercraft/examples/pho-nang/CAST.md). Giữ cùng `profile` khi đổi trang phục. Cho nhân vật phụ nhìn và phản ứng sau nguyên nhân. Chọn `gesture` theo ý câu, kiểm tra hướng nhìn, chân trụ, khớp ngón và lúc đổi người cầm đồ vật. Cắt bớt quãng đi không có diễn biến. Xem mẫu bằng `python -B papercraft/scripts/performance_demos.py`.
   - Với phim mới, dùng [máy quay theo hành động](../../../papercraft/examples/pho-nang/CAMERA.md). Mỗi hành động giữ một đồng hồ. Đặt mốc `camera` theo nhịp lời thoại, dùng `follow` bám chủ thể và `cut` để đổi góc giữa hành động. Chọn lúc cần thấy bối cảnh, lúc cần thấy tay và lúc cần thấy phản ứng. Khi thay thời lượng `openingShot`, căn lại `camera[].t`. Với bản nháp dùng `shots` bám theo từ khóa trong timeline, dùng `camera_cues.py` chuyển bản nháp thành mốc giây trước khi kiểm tra.
   - Chép riêng `papercraft/films/awsooyor/index.html` làm trang chạy trình dựng. Trang này đọc `film.json` của phim mới.
   `python papercraft/scripts/validate_film.py papercraft/films/<ten>/film.json --timeline projects/<ten>/timeline.json --require-world`
   - Chạy `python -B papercraft/scripts/camera_audit.py papercraft/films/<ten>/film.json` cho phim dùng đường máy mới. Xem lại cả hai phía của điểm cắt và mọi khung bị báo có vật chắn.
   - Với cảnh có nhiều người, áp dụng [mục 6.7–6.9](../../../papercraft/examples/pho-nang/CINEMA.md). Đặt việc riêng cho vai phụ bằng `tasks` hoặc dàn `acts` và `moves` thủ công. Soi cả quãng đường, tránh đi xuyên đồ đạc hoặc che nhân vật chính. Dùng `partner` để máy theo cặp, `shoulder` cho cảnh đối thoại, góc thấp khi cần thấy sức nặng và `roll` nhẹ khi mất thăng bằng. Chọn góc máy theo nội dung. Thêm `match.carryPose` để nối cử chỉ và nét mặt, `match.keep` khi đặt hộp quà đã nhận lên ghế. Xem lại trước và sau điểm cắt, kiểm tra `contacts` cùng `matches`. Mẫu tích hợp ở `papercraft/scripts/ensemble_demo.py`.
   - Khi cần mở không gian, chọn một hoạt động có lý do trong [hướng dẫn giai đoạn 7](../../../papercraft/examples/pho-nang/VISTAS.md). Ví dụ, cho thuyền rời khung trước khi hai người chạm tay hoặc để đèn chợ sáng theo lời kể sau động tác treo quà. Giữ `quiet` ở cảnh cần tập trung. Kiểm tra cả lúc vật thể đi ngang, hai phía điểm cắt và bản có phụ đề. Nếu nền tranh sự chú ý với mắt, tay hay sản phẩm, đổi thời điểm hoặc bỏ hoạt động đó. Mẫu ở `papercraft/scripts/vista_demo.py`.
6. **Xem thử** một ảnh mỗi cảnh ở khổ nhỏ. Tạo một thư mục riêng `papercraft/films/<ten>/frames/<luot>/` cho lần dựng, với `<luot>` có dạng `render-<ma-rieng>`. Giữ cùng mã từ bước xem thử tới bước giao.
   `python -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames/<luot>/review --size 540x960 s01:time=1.5 s02:time=4.8 ...`
   Xem thêm các khung trước, trong và sau mỗi lần chạm tay, cắt cảnh và đưa sản phẩm vào hình. Duyệt lại sau khi ghép phụ đề để tránh che hành động. Ghép contact sheet kiểm tra: sân khấu kín nền, ánh sáng có chiều sâu, biển chữ không tràn mép, sản phẩm rõ nét, không có vật che mặt nhân vật.
7. **Render 1080x1920 cùng voice gốc**
   - Phim mới dùng `soundDesign: "natural"`. Giữ một lớp tiếng động ở bước 9 bằng cách tắt `PaperSound` khi dựng hình. Với dự án cũ cần giữ tiếng giấy tự động, bỏ cờ `--no-paper-audio` và chọn `--design legacy` ở bước 9.
     `python papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav papercraft/films/<ten>/frames/<luot>/film.mp4 --fps 30 --no-paper-audio --require-world`
   - Nếu cần dựng đơn luồng với tiếng giấy tự động cho dự án cũ, dùng `capture.py`
     `python -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames/<luot> --size reel film:timeline=<độ dài>,30 --audio --music-wav projects/<ten>/voice.wav`
8. **Phụ đề 1 dòng cố định chuẩn Safe Zone (`pill`, không chữ lẻ)**:
   `python papercraft/scripts/subtitles.py projects/<ten>/timeline.json papercraft/films/<ten>/frames/<luot>/sub.ass --style pill`
   rồi burn-in bằng đường dẫn tương đối (tránh lỗi dấu `:` ổ đĩa trên Windows):
   `ffmpeg -y -i papercraft/films/<ten>/frames/<luot>/film.mp4 -vf "ass=papercraft/films/<ten>/frames/<luot>/sub.ass:fontsdir=papercraft/kit/fonts" -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a copy papercraft/films/<ten>/frames/<luot>/co-phu-de.mp4`
9. **Hiệu ứng âm thanh cho phim kể chuyện**. Bắt đầu từ giọng gốc, tránh chồng hiệu ứng mới lên âm thanh phim cũ đã ghép. Chạy
   `python papercraft/scripts/sfx.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/<luot>/co-phu-de.mp4 papercraft/films/<ten>/frames/<luot>/sfx.mp4 --design natural`
   Đối chiếu từng mốc in ra với hình. Bỏ tiếng khi không thấy nguồn phát, ưu tiên hành động chính và khoảng lặng. Không gắn tiếng vút vào mỗi điểm cắt, tiếng tiền vào giỏ hàng hoặc tiếng cảm thán vào nét mặt. Nghe lại sau bước 10, nhất là đoạn lời nhẹ, âm đầu và đuôi câu. Dùng `muteFoley: true` ở cảnh thừa tiếng.
10. **Nhạc nền** (mặc định `energetic.mp3` ở `-11 dB` có sidechain ducking dưới giọng đọc):
    `python papercraft/scripts/music.py papercraft/films/<ten>/frames/<luot>/sfx.mp4 papercraft/films/<ten>/frames/<luot>/video-giay-nhac.mp4`
11. **Giao hàng**. Gọi `deliver.py --clean-render` với ba đường dẫn bên dưới để lưu tại `projects/<ten>/outputs/` trong repo. `<ten>` lấy theo dự án chứa `timeline.json`. Nếu timeline nằm ngoài `projects/`, dùng tên thư mục phim. Khi xuất lại, script dùng `outputs-2/`, `outputs-3/`, … trong cùng dự án.

    `python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/<luot>/video-giay-nhac.mp4 projects/<ten>/timeline.json --clean-render`

```text
projects/<ten>/outputs/
  video-giay.mp4
  anh-bia.jpg          mặc định
```

Thêm `--srt` khi người dùng chọn phụ đề rời. Khi đó `phu-de.srt` thay cho `anh-bia.jpg` và MP4 vẫn có phụ đề pill như đã dựng. Kiểm tra bản cuối trước khi giao và trả đúng hai liên kết mỗi voice. Sau khi kiểm tra MP4 và tệp đi kèm, `--clean-render` dọn thư mục riêng của lượt dựng, gồm ảnh xem thử, ASS và MP4 trung gian. Giữ voice, ảnh sản phẩm, timeline và kịch bản dựng trong thư mục làm việc. Lượt dựng lỗi giữ lại tệp tạm để sửa.

### Bìa theo mùa, ngày lễ, đợt sale & Hook hai dòng

- `deliver.py` gọi `papercraft/scripts/cover.py` tạo poster bìa 1080x1920 khóa gọn chữ + nhân vật + sticker sản phẩm trong khung 3:4 (`y = 240..1680`), **luôn giữ nguyên mẫu bìa Chibi + khung `bia-mua` truyền thống (`style: "chibi"`)** — không đặt `cover.style: "papercraft"` và không truyền `--cover-style papercraft` / `--allow-papercraft`. Xem danh sách chủ đề bằng `python papercraft/scripts/cover.py --list`.
- Riêng case **`noel`** (Giáng sinh) tự động dùng bố cục lễ hội đặc trưng (`assets/bia-mua/noel/` + `papercraft/kit/chars/chibi-noel.png`): Ông già Noel Chibi, sản phẩm bung ra từ hộp quà đỏ nơ vàng mở nắp kèm confetti & tia sáng, cây thông Noel, dây bóng đèn võng, tất treo hai góc và thanh tên sản phẩm căn giữa.
- Viết `cover.title` gồm **dòng dẫn ngắn ở trên** + `\n` + **cụm nhấn lớn ở dưới** (ví dụ `"Tay chai như bàn chải\nNgại nắm tay Crush?"`), `cover.sub` là tên sản phẩm.

## Viết `film.json` chuẩn Diorama V2

- **timeline**: đường dẫn tương đối tới `timeline.json` (ví dụ `"../../../projects/<ten>/timeline.json"`) để nhân vật tự nhép miệng và gật đầu theo biên độ giọng `env`.
- **stations**: 3–5 sân khấu cách nhau `>= 26` đơn vị để tường 3D không chồng nhau, hỗ trợ `"time": "day" | "night"` để chọn vật liệu và nguồn đèn điểm theo buổi. Các `kind` dựng sẵn tường bao + sàn họa tiết + đèn `H.lamp`:
  - `gym`: mặc định ban ngày tươi sáng (sàn thảm xanh xám sáng viền gỗ mật + gương phản chiếu trời xanh + cửa sổ nắng tràn để làm bật sản phẩm màu tối; đặt `"time": "night"` nếu cần phòng tập tối đèn ấm).
  - `date` / `street`: quảng trường lát đá đồng tâm, 2 lớp dãy nhà phố/café gần–xa có cửa sổ phát sáng bokeh, vũng sáng ấm hắt từ cửa nhà ra mặt đá, dây đèn bóng tròn treo ngang phố và đèn đường 3D rọi xuống.
  - `workbench` / `closeup`: bàn kỹ thuật gỗ sáng kẻ ô bản vẽ + bảng treo pegboard gỗ mật cho cảnh đặc tả cấu tạo sản phẩm ("Show, Don't Tell").
  - `hero` / `stage`: sân khấu lễ hội kem-vàng-đỏ san hô rạng rỡ, tường phù điêu vòm sáng, rèm đỏ tươi 2 bên và 4 cột trụ vàng cho màn ra mắt sản phẩm & chốt đơn.
  - `room` / `bedroom` / `clinic` / `bathroom` / `pool` / `meadow`: phòng sàn gỗ xương cá + cửa sổ phát sáng, phòng khám, hồ nước, đồng cỏ đồi nhiều lớp.
- **props**: đặt theo `at` + `dx`, `dz`, tùy chọn `dy` (độ cao đặt trên bục, ví dụ `dy: 1.68` khi đứng trên `pedestal`).
  - **Nhân vật khớp động** (`girl`, `boy`): tách rời thân, đầu, 2 cánh tay gắn đinh tán đồng; có `role` (`"gymer" | "casual" | "date" | "doctor"`), `mood` (`"happy" | "sad" | "pain" | "shock" | "shy" | "oily" | "glow"`), `pose` (`"idle" | "talk" | "lift" | "inspectHand" | "reachR" | "reachL" | "recoil" | "shy" | "presentR" | "presentL" | "cheer" | "flex" | "pointDown"`), `gloves: true` (đeo găng tập hở ngón) và `holdL`/`holdR: "dumbbell" | "glove" | "none"` (cầm trực tiếp đạo cụ trên tay, có thể đổi giữa cảnh qua `acts`).
  - **Cơ chế cơ khí 3D có sẵn**:
    - `pedestal`: bục trưng bày bát giác 2 tầng + vòng răng cưa xoay dưới chân + vòng hào quang mặt trời xoay phía sau sản phẩm (`dy: 1.68` cho sản phẩm đứng trên đỉnh).
    - `gateBox`: cổng hộp đôi có bản lề tự mở toang hai cánh tại `openAt` giây để lộ sản phẩm bên trong.
    - `barbell`: đòn tạ 3D có giá đỡ và 6 bánh tạ ghép chéo `crossCard` (`cold: true` cho thanh tạ thép lạnh).
    - `pullupBar`: khung xà đơn 3D chịu lực.
    - `callusHand`: bàn tay giấy phóng đại nhiều lớp (`mode: "callus"` vết chai sần lởm chởm hoặc `mode: "blister"` vết phồng rộp đỏ phát sáng).
    - `scourPad`: miếng cước rửa bát 3D 2 lớp mút vàng + lưới nhám xanh gai góc.
    - `scrubBrush`: bàn chải gỗ 3 hàng lông cứng rung lắc 3D.
    - `cushionStack`: mô hình cắt lớp 3 tầng đệm da lộn + tổ ong chống trượt tự tách mở theo trục Z để khoe độ dày êm.
    - `stretchRig`: hệ 4 mũi tên co giãn 4 chiều phập phồng kèm dải gió thoáng khí lượn qua.
    - `crossOut`: dấu gạch chéo đỏ 3D `✕` đóng lên vết đau/thói quen xấu.
    - `banner` / `label` (dùng `"Dòng 1|Dòng 2"` để tạo bảng phù điêu gắn 4 đinh tán đồng), `badge` (`"stick": false` để bỏ que cắm), `cart` (`"stick": false, "pointer": "downLeft"` để tạo bảng CTA gọn đặt trước mặt bục trưng bày, chỉ hướng giỏ hàng góc dưới trái mà không đụng dòng phụ đề), `product` (hỗ trợ nhiều ảnh chi tiết qua `prop.image`), `sun`, `moon`, `sparkle`, `bubble`, `foam`, `dirt`, `drop`, `heart`, `house`.
- **acts**: `[{ "id": "boyDate", "t": 6.8, "pose": "recoil", "mood": "shock", "dur": 0.25 }]` — đổi tư thế tay và biểu cảm nhân vật mượt ngay giữa cảnh theo đúng từ khóa trong lời thoại!
- **wipes**: `[{ "t": 5.2, "dur": 0.55, "dir": 1 }]` — tấm rèm sóng giấy cắt quét ngang qua ống kính khi chuyển chương lớn.
- **bursts** & **atmosphere**:
  - `"atmosphere": { "moteCount": 48, "moteGlow": 1.2, "fallers": true, "fallerCut": "petal" }`
  - `"bursts": [{ "t": 16.0, "at": "hero", "dy": 3.8, "count": 40 }]` — bắn pháo giấy / ngôi sao 3D từ `paper-life.js` khi mở hộp sản phẩm hoặc bật ưu đãi.
- **shots có camera** dùng mốc tương đối từ 0 trong mỗi cảnh. Với cú máy dài qua nhiều phòng, giữ liền nhịp bước chân. Chuyển nét sang đạo cụ khi lời thoại nhắc đến nó. Giữ mặt người nói trong vùng an toàn. Nếu cần chủ thể đứng sẵn từ khung đầu, dùng `standing: true` trên prop.
- **shots kiểu cũ khi không khai báo camera**: nối kín từ `0` đến `duration`, mỗi cảnh `1.8–3.8` giây. Hạ góc máy `pitch` xuống **`18–27°`** để nhìn ngang tầm sân khấu thấy rõ tường hậu cảnh + bokeh đèn, mở `azim` tới `±0.48` để khoe khối 3D; dùng `"punch": 2.2` ở đầu cảnh hook/ra mắt sản phẩm và `"shake": 0.45, "shakeAt": giây` ở khoảnh khắc giật mình/va chạm; mỗi cảnh chọn ánh sáng theo buổi qua `"mood": "dayBright" | "benchDay" | "heroBright" | "warmGolden" | "cozyNight"` (ban ngày tươi sáng ~`145–170/255`; ban đêm `cozyNight` ánh trăng xanh mát đọc rõ nhân vật kết hợp đèn nhà & đèn phố vàng ấm tạo chiều sâu).

## Quy tắc khung hình 9:16 & Vùng an toàn TikTok

- Khung ngang rộng khoảng `0.34 × dist` (ở `dist = 24` rộng ~`8.2` đơn vị): đặt nhân vật và cơ chế chính trong `±2.8` đơn vị quanh `target`.
- Đặt `banner`/`label` tiết chế (`3–4` mốc đinh cho toàn phim để khung hình thở như phim kể chuyện) ở phía sau cao (`dz: -3.8..-5.8`, `high: 4.6..5.6`) ngay trục `target.x` để không tràn mép trái/phải và không che mặt nhân vật.
- Phụ đề `pill` giữ một dòng và một vị trí suốt video. Tâm mặc định ở `y = 0.76` (1459 px trên khung 1080 × 1920). Với cỡ chữ mặc định, hộp cao tối đa 94 px trước viền, nằm trong vùng dọc 1412–1506 px và ngang 198–882 px. Kiểm tra cảnh nhân vật, sản phẩm và giỏ hàng trên bản có chữ. So với bố cục TikTok dự kiến để chừa khoảng cho giỏ hàng, tên tài khoản và mô tả. Nếu một bố cục đăng che chữ, dùng `--y` thấp hơn về giá trị để nâng nhẹ cả đường phụ đề. Bố trí thẻ `cart` trong cảnh phía trên dải phụ đề.
- Nội dung mỹ phẩm/TPCN/dụng cụ tập: mô tả đúng trải nghiệm hỗ trợ thực tế, không cam kết phóng đại sai sự thật.
