---
name: papercraft-product-video
description: Dựng video TikTok 9:16 giới thiệu sản phẩm theo phong cách mô hình giấy 3D (Papercraft 7.0) từ voice và ảnh sản phẩm. Mỗi voice ra một video có phụ đề pill, tiếng động, nhạc nền và bìa Chibi theo chủ đề (hoặc SRT). Dùng khi người dùng gửi voice + ảnh sản phẩm, gọi $papercraft-product-video, muốn dựng theo lô, dựng lại hay đổi bìa một video giấy.
---

# Video giấy sản phẩm 7.0

## Đầu vào và đầu ra

- **Voice**: một tệp hoặc một thư mục (WAV, MP3, M4A). Mỗi tệp thành một video. Chỉ ghép voice khi người dùng yêu cầu.
- **Ảnh sản phẩm**: một tệp hoặc thư mục (PNG, JPG, WEBP). Chọn ảnh chính rõ nhãn.
- **Chủ đề bìa** (tùy chọn): mã trong `cover.py --list`, để trống là `auto` theo ngày đăng giờ Việt Nam.
- **Bàn giao**: `bìa` (mặc định) hoặc `SRT`.
- **Kết quả mỗi voice** trong `projects/<ten>/outputs/` (lần sau `outputs-2/`, …): `video-giay.mp4` 1080×1920, 30 fps, -14 LUFS, cùng `anh-bia.jpg` hoặc `phu-de.srt`. Trả đúng hai đường dẫn mỗi voice.

## Môi trường (một lần)

Repo `NDLong1601/papercraft-shorts`. Chạy mọi lệnh từ gốc checkout (máy Thuann: `C:/Users/PC/Music/papercraft-shorts`). Cần `ffmpeg` và `ffprobe` trong PATH.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install sherpa-onnx numpy playwright pillow rembg
.\.venv\Scripts\python.exe -m playwright install chromium
$env:PYTHONUTF8 = '1'
```

Dùng Python của `.venv` cho mọi lệnh dưới đây. Trên Linux không GPU, script tự bật SwiftShader (`render_env.py`).

## Quy trình chuẩn: 8 bước

`<sp>` là tên sản phẩm không dấu. Mỗi voice thành dự án `<ten>` = `<sp>-01`, `<sp>-02`, … Viết tắt: `F` = `papercraft/films/<ten>`, `J` = `projects/<ten>`.

1. **Chuẩn bị**: `python papercraft/scripts/batch.py prep <voice-hoac-thu-muc> --name <sp> --image <anh>`. Lệnh tạo `J/` (voice gốc, `timeline.json`, `product.png`, `source.json`) và `F/` (`index.html`, `product-cut.png`). Đọc `J/timeline.json`, sửa chính tả trường `w` nếu có.
2. **Bản đồ**: `python papercraft/scripts/world_plan.py <ten> --timeline J/timeline.json`. Thêm `--places` theo thứ tự địa điểm trong lời khi gợi ý chưa sát. Đối chiếu `route` với câu phủ định và hồi tưởng.
3. **Kịch bản**: trước video đầu tiên của phiên, đọc `papercraft/examples/pho-nang/STORY.md`, `ACTING.md` và `CAST.md`. Chạy `python -B papercraft/scripts/action_plan.py J/timeline.json` để lấy gợi ý hành động theo từng câu. Viết `F/story.json` theo mẫu `papercraft/examples/mau-7-coc-giu-nhiet/story.json`. Chép `world` và `stations` từ bước 2, bật `"handMotion": true` cho phim mới, giữ `acting`, `cinematic`, `inertia`, `advancedMotion`, `soundDesign: "natural"`. Mỗi cảnh neo `cue` vào cụm từ trong lời. Viết `cover`. Theo đúng mục *Quy tắc dàn cảnh* và *Diễn xuất*.
   - Viết tay từng `story.json` theo lời của chính voice đó, kể cả khi dựng theo lô. Không sinh kịch bản bằng script hay vòng lặp (cảnh `beat0…beatN`, vai `actor…`, cùng một `pose` ở `t` cố định), vì phim ra sẽ có nhân vật đứng yên.
4. **Kiểm tra gộp** (biên dịch, validate và sáu audit trong một lệnh): `python -B papercraft/scripts/check.py <ten>`. Lệnh chạy `story.py` → `validate_film --require-world` → `camera_audit`, `sign_audit`, `clip_audit`, `motion_audit`, `voice_action_audit`, `composition_audit`, và chỉ in dòng cần sửa kèm giây. Phim sạch in một dòng `OK`. Sửa hết ERROR, các cảnh báo `hook`, `world`, `acting` (dòng `acting: suggestion` là gợi ý, nên làm nếu lời có chỗ hợp) và mọi lỗi audit, rồi chạy lại tới khi `OK`. Kiểm nhiều phim một lần: `check.py <ten-1> <ten-2> …`.
   - `clip_audit` báo tay hay cẳng tay lún vào người, hai nhân vật hay hai đầu chồng nhau, tay xuyên đồ người khác cầm, và thân người nằm trong bàn ghế, tường của world.
   - `motion` báo nhân vật giữ tư thế từ 1,8 giây trong một cảnh hoặc lặp cùng động tác ba lần liên tiếp. Thay đổi động tác, nhịp nhìn, phản ứng hoặc cắt sang chi tiết đúng lời. Chuyển động camera không tính là diễn xuất.
   - `voice` đối chiếu mốc từ với hành động, đạo cụ trong cảnh và một số cụm tiếng Việt. Đọc câu gốc, căn lại nhịp tay hoặc cho vật xuất hiện. Với đạo cụ có tên riêng, có thể thêm `"voiceTags":["khóa kéo","đường chỉ"]` vào prop nếu nó thật sự thể hiện chi tiết đó. Kiểm tra cả những câu ngoài từ điển bằng mắt. Nếu báo thiếu timeline, khôi phục timeline đúng voice trước khi duyệt phim có lời.
   - `composition` báo khung trống, chủ thể cao dưới 24% khung hoặc bị che/cắt trên 65% kéo dài từ 0,8 giây. Chỉnh camera, bố trí lại nhân vật, sản phẩm hoặc vật chắn. Xem lại ở mốc báo bằng `sheet.py --at`. Hai kiểm tra hình và chuyển động dùng chung lượt lấy mẫu 5 lần/giây. Đây là phép đo gần đúng trên mô hình, chưa xét lớp phụ đề sau khi mã hóa.
   - Nếu thấy `FIX`, sửa `story.json` và chạy lại `check.py`. Các audit chỉ báo lỗi, không tự viết lại kịch bản. `--legacy` giữ chế độ cũ, bỏ qua ba kiểm tra mới. Không dùng cờ này để bỏ qua lỗi phim mới.
   - Máy yếu hay báo hết thời gian chờ: thêm `--serial`. Phim cũ không có world: `--legacy`.
5. **Xem thử bằng một ảnh**: `python -B papercraft/scripts/sheet.py <ten>` ghép 9 khung (hook 0,5 s, cảnh mở nhà, lúc chạm tay, cảnh sản phẩm, CTA, giữa các cảnh còn lại) thành `F/frames/sheet.jpg`, mỗi ô ghi giây và tên cảnh. Chỉ mở ảnh này. Thêm giây cần soi bằng `--at 3.2,7.5`. Chỉ chụp ảnh lẻ bằng `capture.py` khi cần soi gần một chỗ lỗi.
6. **Chính sách**: với mỹ phẩm, TPCN, sức khỏe, tự rà lời thoại, chữ trên biển và tiêu đề bìa theo danh sách dưới. Bước này không cần skill nào khác và không dừng lại hỏi: voice không sửa được, nên chỉ sửa biển và bìa, còn lỗi trong lời thoại thì ghi vào báo cáo cuối cho người dùng.
   - Không hứa chữa, trị, khỏi, ngừa bệnh: không "trị mụn", "trị nám", "hết mụn", "se khít vĩnh viễn".
   - Không từ tuyệt đối hay cam kết: "100%", "cấp tốc", "ngay lập tức", "vĩnh viễn", "số 1".
   - Không so sánh hạ thấp sản phẩm khác, không trước/sau kiểu y khoa, không hình bác sĩ hay chữ thập đỏ.
   - Không ghi giá cố định trên biển. Nói theo trải nghiệm ("da đỡ bóng dầu một lúc"), không khẳng định tác dụng sinh học.
7. **Render và giao**: khi mọi phim của lô đã `OK` ở bước 4 và đã xem `sheet.jpg`, render cả lô bằng một lệnh `python papercraft/scripts/batch.py render <voice-hoac-thu-muc> --name <sp> [--theme <ma>] [--srt]`. Chuỗi bên trong: validate → `fast.py --no-paper-audio` (phụ đề pill ghi cùng lần mã hoá) → `sfx.py` natural → `music.py` (nhạc energetic -11 dB, ducking, loudnorm -14 LUFS / -1,5 dBTP) → `deliver.py --clean-render`. Log ở `J/batch.log`: không đọc hay theo dõi log khi lệnh chạy, chỉ mở khi lệnh báo lỗi. Trên CPU, thêm `--full` nếu cần độ nét 1080p gốc (chậm hơn).
8. **Duyệt bản giao**: xem `anh-bia.jpg` và một ảnh ghép của MP4: `ffmpeg -v error -y -i <video-giay.mp4> -vf "fps=1/4,scale=270:480,tile=4x3" -frames:v 1 <thu-muc-outputs>/duyet.jpg` (một ảnh 12 khung, cách nhau 4 s, xoá sau khi xem). Rồi trả hai đường dẫn mỗi voice.

Dùng cùng `--name` và `--start` ở bước 1 và 7. `batch.py` dừng nếu thư mục voice đã đổi so với dự án (kiểm SHA-256), nên một video không thể render với timeline của voice khác. Khi thêm voice vào lô có sẵn, dùng `--start` tiếp số cũ.

## Tiết kiệm thời gian và credit

- Render chạy trên máy, không tốn credit. Credit tốn ở việc đọc tệp, đọc log và xem ảnh, nên mỗi bước kiểm chỉ dùng `check.py` (chỉ in lỗi) và một `sheet.jpg`.
- Đọc `STORY.md`, `ACTING.md`, `CAST.md` một lần mỗi phiên, không đọc lại cho từng voice. Dựng mọi voice của một sản phẩm trong cùng một phiên.
- Không đọc lại `film.json` đã biên dịch: sửa `story.json` rồi chạy lại `check.py`.
- Không theo dõi tiến độ render bằng vòng lặp đọc log hay chụp khung giữa chừng. Đợi lệnh xong.

## Quy tắc dàn cảnh

- **Hook 0–1,5 s**: cảnh đầu là cận cảnh (`dist` ≤ 18) có sản phẩm, hoặc một `banner` chữ lớn mang cụm nhấn của `cover.title` (xem biển `hook` trong phim mẫu). `validate_film` cảnh báo `hook` khi thiếu.
- **Diễn xuất** (`validate_film` cảnh báo `acting` khi thiếu):
  - Nhân vật xuất hiện ít nhất 45% thời lượng. Mỗi cảnh có nhân vật cần ít nhất 2 `acts`: một hành động theo cụm từ chính, rồi phản ứng hoặc động tác tiếp theo (`beat` + `after`/`delay`). Cảnh dài hơn 3 s không được chỉ có một động tác.
  - Chọn `pose` theo nghĩa câu, không lặp: `idle`, `talk`, `lift`, `inspectHand`, `reachR`/`reachL`, `recoil`, `shy`, `presentR`/`presentL`, `cheer`, `flex`, `pointDown`, `wave`, `clasp`, `nod`, `bow`, `lower`, `stoop`, `crouch`, `sit` (không có `think`). Không pose nào quá 50% số `acts`, dùng ít nhất 3 loại. Thêm `mood` và `look` theo cảm xúc của câu.
  - Mỗi phim nên có ít nhất một việc thật: đi tới chỗ mới (`moves`), cầm lên đặt xuống (`grasp`) hoặc trao đồ (`exchanges`). Khi có hai người, vai phụ phản ứng sau vai chính, không đứng làm nền.
- **Cho thấy world**: tại một địa điểm trong `world.sites` (trừ `park`), engine ẩn xe, người đi đường, đèn và cây, nên cảnh toàn trong phòng không cho thấy thế giới dù `world` đã cấu hình. Mỗi phim cần ít nhất 12% thời lượng thấy world, `validate_film --require-world` báo lỗi khi không có cảnh nào:
  - Giữ hook 0–1,5 s là cận cảnh. Lần đầu tới một địa điểm mới sau hook (nhất là nơi giới thiệu sản phẩm) dùng cảnh mở nhà: máy bắt đầu xa (`dist` 42–50, `pitch` 26–32) rồi vào lại khung cũ trong 45–50% đầu cảnh, cảnh có `"reveal": 1.0–1.2` và `"quiet": false`. Nhà gấp mở trong khi xe và người vẫn chạy trên phố. Phim không có hook chữ có thể mở luôn bằng `openingShot` của `world_plan.py`.
  - Hoặc chèn một cảnh 1,5–2 s ở `plaza`/`street` với `"quiet": false`, máy `dist` 45–55, `pitch` 30–36.
  - Chỉ đặt `"quiet": true` cho cận cảnh. Dùng `background` (chợ đèn, tàu, cáp treo, chim) ở bản đồ có hỗ trợ, xem `papercraft/examples/pho-nang/VISTAS.md`.
- **Không xuyên vật**: hai nhân vật đứng cạnh nhau cách nhau ít nhất 2,6 theo `dx` khi có tay với về phía nhau, nhóm ba người cách đều 2,6–2,8. Không đặt người vào chỗ có nội thất của world: phòng `home` kiểu `coastal` có bàn trà ở `dx` -0,6–3,5, `dz` -0,1–2,6, đứng ở `dz` ≥ 3,1. `actor.js` tự xoay khuỷu tay để cẳng tay không cắt qua thân áo, nhưng giữ cổ tay đúng điểm đặt (điểm chạm đồ vật), không tự tránh người khác hay bàn ghế, nên luôn chạy `clip_audit`. Đồ cầm tay đặt xuống (`grasp.put`) phải nằm lệch sang bên tay cầm, không ở giữa bụng.
- **Cỡ chủ thể**: mặt người nói, tay cầm hoặc sản phẩm cao 35–65% khung. Khung 9:16 chỉ rộng khoảng `0,34 × dist`.
- **Nhịp**: mỗi cảnh 1,5–4 s. Không loại cảnh nào (toàn cảnh bản đồ, cận mặt, bục sản phẩm) chiếm quá 30% thời lượng. Cắt bớt quãng đi không có diễn biến.
- **Biển chữ** (`label`, `banner`, `badge`, `cart`): tối đa 3–4 biển mỗi phim. Biển cao tối thiểu 90 px, thẻ giỏ 110 px trên khung 1080×1920. Không bị che từ 5% trở lên quá 0,4 s. Hai biển chồng nhau trên cùng trục thì biển dưới đặt trước chân biển trên ít nhất 0,5 theo `dz`. Đặt thẻ `cart` trước mép bục và trên dải phụ đề. `film.js` giữ thẻ tối thiểu `w` 5,4, `h` 1,7.
- **Phụ đề**: pill một dòng, tâm ở `y = 0,76` (1412–1506 px). Không đặt mặt, sản phẩm hay giỏ hàng trong dải này.
- **Chính sách**: không dùng chữ thập đỏ hay biểu tượng y tế. Áo `coat` chỉ có chữ thập khi `role: "doctor"`. Không ghi giá cố định trên biển. Không hứa công dụng chữa bệnh, chỉ kể trải nghiệm thật.
- **Âm thanh**: chỉ thêm tiếng động khi thấy nguồn phát. Không thêm tiếng vút ở mỗi điểm cắt hay tiếng tiền ở giỏ hàng. Dùng `muteFoley: true` ở cảnh thừa tiếng.

## Khớp hình với lời

- Đọc từng cụm trong `timeline.json` cùng thời điểm phát âm. Với mỗi động từ chính, xác định ai làm, tác động vào vật nào, người xem thấy kết quả gì. Cho thấy đúng vật ngay khi lời nhắc tới. Cảnh nói về chi tiết như đường may hay khóa kéo cần bố trí vật trong khung và đưa tay tới đúng phía. Không dùng động tác xem bàn tay thay cho xem vật.
- Với người trực tiếp nói, đặt `talk:true` và bảo đảm đường dẫn `timeline` từ thư mục phim tải được dữ liệu `env` 30 fps. Ví dụ chép `J/timeline.json` sang `F/timeline.json` khi chọn `"timeline":"timeline.json"`. Cập nhật lại khi sửa voice. Tắt cho người nghe và lời kể ngoài hình.
- Đặt nhịp chuẩn bị trước từ khóa và cho tay tới đích vào từ nhấn. Xem cả khoảng từ động tác cuối tới hết câu. Nếu nhân vật đứng chờ khi ý đã thay đổi, thêm phản ứng phù hợp, thay cỡ cảnh hoặc cắt sang chi tiết vật. Giữ nhịp nghỉ có chủ đích. Kiểm tra ảnh tại từ khóa và cuối câu bằng `sheet.py --at`, đặc biệt khi máy mở rộng hoặc vừa chuyển cảnh. Đếm số acts chưa đủ để đánh giá khớp lời.

## Bàn tay và va chạm

- Với phim mới, bật `"acting": true, "handMotion": true`. Phim cũ không có cờ này giữ diễn xuất cũ. Khi dựng lại để sửa tay, bật cờ rồi kiểm tra lại tất cả cảnh cầm đồ.
- Chọn tư thế theo việc đang làm. `idle` hướng lòng tay vào đùi, `presentR/L` ngửa tay, `inspectHand` hướng tay về mặt, `pointDown` chỉ bằng ngón trỏ bên trái khung, `wave` vẫy. Để thời gian cho mắt nhìn trước, tay chuẩn bị, nhấn rồi thu. Ưu tiên chuỗi `gesture` trong `kit/cast.json` khi phù hợp, ví dụ `{"id":"mai","t":0.1,"gesture":"pointCart","dur":1.25}`. Các chuỗi mới khác gồm `fanFace`, `showWidth`, `pinchFabric`, `tapDown`, `pullZip`, `wipeSurface`, `brushCheek`, `countThree`, `thumbsUp`, `coverMouth`, `clapTwice`. Chuỗi chỉ tạo động tác, phải bố trí đạo cụ và điểm chạm riêng. Không đặt pose hay các ghi đè khác cùng một act với gesture.
- Có thể chỉnh từng tay bằng `handL/R` (vị trí), `pitchL/R` (X), `palmL/R` (Y), `wristL/R` (Z), góc theo radian, `gripL/R` (relax, open, pinch, wrap, point, ok hoặc 5 số 0–1). Pose mới đặt lại dáng mặc định. L là phía −X của nhân vật, R là +X. Đổi bên chỉ theo vị trí thực tế của vật và camera.
- Khi cầm đồ dùng `grasp`. `anchor` là tâm bàn tay trong hệ trục vật sau khi nhân kích thước, nên đặt ngoài cạnh, chừa độ dày ngón. `handAngles` là [X,Y,Z] trong hệ nhân vật, ưu tiên trong thời gian bám. Ví dụ điện thoại rộng 0,516, tay R giữ mép trái dùng `"anchor":[-0.517,0.4,0],"handAngles":[0,1.57,-0.14],"grip":"wrap"`. Cách khác cho vật có mặt tiếp xúc rõ là đặt `anchor` ngay trên mặt, thêm `offset` là vector từ đó đến tâm bàn tay trong hệ vật, ví dụ `"offset":[-0.26,0,0]` cho mép trái. Khi đó máy tự hướng lòng về mặt vật nếu không ghi handAngles, đồng thời đưa tay vào và rút ra theo hướng offset. Không cộng độ lệch hai lần. Đo lại theo kích thước từng vật và nhân vật. Với ảnh cắt nền, bám đường viền đục tại độ cao cầm. Tay phụ có thể diễn độc lập. Không để ngón xuyên màn hình, che nhãn hoặc tay lơ lửng.
- `check.py` chạy kiểm tra bàn tay trong `clip_audit.py`. Lỗi pose báo cổ tay gập ngược, tay nghỉ ngửa ra ngoài, vẫy tĩnh hoặc ngón chỉ không rõ. Khi có lỗi hand, sửa vị trí, góc, điểm bám và đường rút tay. Kiểm kỹ cảnh cầm bằng `python -B papercraft/scripts/clip_audit.py papercraft/films/<ten>/film.json --fps 30`. Xem `sheet.py --at` ở lúc chạm, đang giữ, ngay trước và sau khi nhả. Kiểm tra bằng mắt cả khe hở, độ rõ ngón trỏ, che khuất và hướng cầm. Phép đo mẫu không bao phủ toàn bộ bề mặt.

## Chủ đề bìa

- `deliver.py` gọi `cover.py`: bìa Chibi trong khung `bia-mua`, chữ nằm trong vùng 3:4 (`y` 240–1680). Giữ `cover.style: "chibi"`.
- `cover.title` = `"dòng dẫn\ncụm nhấn"`, `cover.sub` = tên sản phẩm, `cover.theme` = mã chủ đề hoặc `auto`. Xem mã bằng `python papercraft/scripts/cover.py --list`.
- `deliver.py` cảnh báo khi tiêu đề nhắc một ngày lễ khác chủ đề bìa. Bìa Noel luôn đặt nhân vật bên trái. Bìa `tet` là mẫu Tết chung (không theo năm hay con giáp): đèn lồng, băng rôn chúc mừng năm mới, mai đào, câu đối, sản phẩm bung ra từ bao lì xì, cô bé áo đỏ bên trái. Các lớp hình ở `assets/bia-mua/tet/showcase/`, vẽ lại bằng `tet_assets.py`. Sản phẩm dài (rộng gấp 1,5 lần cao trở lên) được phóng to riêng.
- Chỉ thay bìa: `python papercraft/scripts/cover.py <video.mp4> <anh-bia.jpg> --t <giay> --title "<dẫn>\n<nhấn>" --sub "<ten sp>" --theme <ma> --product F/product-cut.png`

## Dựng lại phim cũ

Khi người dùng muốn giữ cách dựng cũ, render lại từ `film.json` có sẵn và bỏ `--require-world`. Các lệnh chạy lẻ (render một phim, đổi nhạc, chỉ chuẩn hoá âm lượng, xuất SRT) nằm trong `references/FAST-PATH.md`.

## Đọc thêm khi cần

| Tệp | Đọc khi |
| --- | --- |
| `references/FAST-PATH.md` | Chạy lẻ từng lệnh, render lại một phim, xử lý lỗi thường gặp |
| `references/PROMPT-MAU.md` | Gửi mẫu nhập liệu cho người dùng |
| `references/director-guides.md` | Viết cảnh khó: phản ứng, cầm đồ, nhiều nhân vật, máy theo chân, hoạt động nền |
| `references/legacy-film-json.md` | Sửa phim V2 cũ có sân khấu kín hoặc `shots` không có camera |
| `papercraft/examples/mau-7-coc-giu-nhiet/` | Phim mẫu 7.0 đầy đủ, qua mọi bước kiểm tra |

Nền tảng giấy 3D: [xikhar/papercraft](https://github.com/xikhar/papercraft) (MIT).
