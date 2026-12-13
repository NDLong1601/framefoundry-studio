# Đạo diễn câu chuyện theo lời · Giai đoạn 4

Dùng [story.py](../../scripts/story.py) để chuyển bản dàn cảnh `story.json` thành `film.json`. Người dựng chọn tình huống, nhân vật, góc máy và hành động. Công cụ tìm từ khóa trong timeline và tính lại điểm cắt, thời điểm diễn cùng phản ứng của bạn diễn. Các phim đã có `shots` vẫn dựng như trước.

## Từ lời kể đến hình ảnh

1. Tìm một hành động để người xem nhớ ngay từ đầu. Khi tình huống thay đổi, quay lại hành động đó và cho thấy phản ứng khác. Giữ trật tự trái và phải của hai người nếu có thể.
2. Xác định ai là người trải nghiệm. Cắt sang chi tiết khi câu nói cần minh họa, sau đó cho chính người ấy thử lại. Chọn nét mặt dựa trên điều họ vừa thấy. Với lời bình ngoài hình, đặt `talk: false`.
3. Chọn bối cảnh theo lý do nhân vật có mặt. Dùng góc rộng để người xem nhận ra địa điểm, góc cận để thấy tiếp xúc. Để người đi đường và xe cộ hoạt động ở hậu cảnh khi chúng không lấn át câu chuyện.
4. Dành đủ thời gian để đọc kết quả. Khi chuyển sang lời mời mua, chừa khoảng trống cho giỏ hàng, sản phẩm và dòng phụ đề. Giữ nguyên ảnh sản phẩm. Tránh minh họa tác dụng vượt quá những gì lời kể và sản phẩm thực sự hỗ trợ.

### Ví dụ X-Sport

| Giây | Người xem cần nhận ra | Cách dựng |
| --- | --- | --- |
| 0–4,80 | Minh nhìn lại lòng bàn tay sau buổi tập | Từ động tác nâng tạ sang vết chai và miếng cước |
| 4,80–11,52 | Mai giật mình khi nắm tay | Cận tay, chuyển sang nét mặt Mai rồi đến phản ứng ngượng ngùng của Minh |
| 11,52–15,52 | Mai cũng gặp vấn đề khi tập | Giữ kẹp hoa để nhận ra Mai. Dùng một cú cắt ngắn sang xà khi voice nhắc đến động tác đó |
| 15,52–23,12 | Lớp đệm nằm ở đâu và tay cầm tạ thế nào | Đặt đôi găng ở bờ kênh, chuyển từ ảnh lòng bàn tay sang tay nhân vật đang cầm tạ |
| 23,12–30,48 | Mai thử lại rồi mở các ngón tay | Nhắc lại động tác tập, chuyển sang cận các đầu ngón và ảnh mu bàn tay |
| 30,48–32,80 | Hai người chủ động đập tay | Trở lại cùng thứ tự trái và phải của cảnh hẹn hò. Bắt đầu từ ánh mắt, dừng ở lúc chạm rồi mở rộng ra cây cầu |
| 32,80–34,90 | Mai chỉ về giỏ hàng | Trở lại bờ kênh, giữ bảng chỉ dẫn phía trên phụ đề |

Đây là mẫu dành riêng cho lời X-Sport. Không áp thời lượng và vị trí cắt này cho một kịch bản khác.

## Viết bản dàn cảnh

Giữ `props`, `product`, `stations`, `world`, `cover` và các thiết lập chung của phim. Viết mảng `scenes` thay cho `shots`. Đoạn dưới đây minh họa một cảnh giữa phim với hai vai `girl` và `boy` đã khai báo ở công viên.

```json
{
  "id": "date",
  "start": {"cue": "tới lúc"},
  "at": "park",
  "cast": ["boy", "girl"],
  "items": [],
  "camera": [
    {"t": 0, "dist": 25, "pitch": 14, "azim": -0.12, "target": [0, 2.7, 6.3]},
    {"t": {"cue": "giật nảy"}, "dist": 12, "pitch": 9, "azim": -0.1, "follow": "face:girl", "cut": true},
    {"t": {"fraction": 1}, "dist": 11, "pitch": 8, "azim": 0.1, "follow": "face:girl"}
  ],
  "acts": [
    {"id": "girl", "t": {"cue": "giật nảy", "offset": -0.035}, "beat": "withdraw", "pose": "recoil", "mood": "shock", "dur": 0.203},
    {"id": "boy", "after": "withdraw", "delay": 0.163, "pose": "inspectHand", "mood": "curious", "dur": 0.428}
  ]
}
```

- Mỗi cảnh có `id` riêng. Cảnh đầu bắt đầu ở 0. Các cảnh sau dùng giây từ đầu phim hoặc cụm từ với `nth` đếm từ 1 trong toàn lời. Cảnh tự kết thúc khi cảnh tiếp theo bắt đầu. Bỏ `end`. Mặc định thời lượng phim lấy từ timeline.
- Trong cảnh, `t` của `camera`, `acts`, `moves`, `events`, `bursts`, `exchanges` tính từ đầu cảnh. Từ khóa tìm trong cảnh đó. `offset` tính bằng giây. Mốc `{"fraction": 0.5}` đi theo giữa cảnh dù thời lượng thay đổi. Chỉ máy quay được đặt mốc đúng cuối cảnh. Các trường thời gian khác, kể cả `start` và `end` của vật trao, giữ quy ước [CAST.md](CAST.md). Các mảng ở cấp gốc vẫn tính từ đầu phim.
- Đặt `beat` cho động tác gây ra phản ứng. Khai báo phản ứng sau đó với `after` và `delay` dương tính từ lúc động tác đầu bắt đầu. Bỏ `t` trên phản ứng. Điều chỉnh độ trễ theo người và tình huống.
- Dùng cùng `character` và `profile` trên các bản thể của một vai. Mỗi vị trí hoặc bộ đồ có thể dùng `id` riêng. Công cụ kiểm tra sự nhất quán của `type` và `profile` khi có `character`. Dùng `cast` để chọn vai và `items` để chọn đạo cụ đã dựng sẵn bằng `standing: true`. Bỏ `items` để giữ tất cả, đặt `[]` để ẩn chúng. Với đạo cụ bật lên theo `events`, quản lý thời điểm gập mở bằng chính `events`.
- Dùng `face:girl`, `handL:girl`, `handR:girl` trong `follow` hoặc `focus` để máy bám đầu hay lòng bàn tay. Đặt `palmL`, `palmR` bằng radian để xoay mặt bàn tay về phía bạn diễn. Động tác `pose: "hang"` kết hợp `rise` trong `acts` nâng người theo đơn vị cơ thể, giữ hai tay ở độ cao cũ trong tầm với. Trả `rise` về 0 khi hạ người. Kiểm tra tiếp xúc sau khi đổi tỉ lệ hoặc trang phục.

## Nhịp diễn và máy quay 4.1–4.5

Chọn một khoảnh khắc làm thay đổi thái độ của nhân vật. Đặt `temperament` trên từng bản của vai đó. Dùng `lively` cho người phản ứng nhanh, `reserved` cho người ít bộc lộ và `measured` cho người phản ứng chậm. Nếu không khai báo, phim dùng chuyển động cơ bản.

- **4.1 · Trọng tâm cơ thể.** Vai, thân và đầu phản ứng lệch nhịp. Dùng `accent` trong một hành động tại điểm cần nhấn. Các lựa chọn là `think`, `recoil`, `strain`, `release` và `laugh`. Đừng đặt ở mọi câu.
- **4.2 · Biểu cảm.** Chọn sắc thái `unsure`, `forcedSmile`, `sheepish`, `resolve`, `relieved` hoặc `delight` qua `mood`. Thử cho người vừa lúng túng liếc bạn diễn trước khi cười gượng. Cắt sang người kia khi phản ứng làm thay đổi câu chuyện.
- **4.3 · Tiếp xúc.** Với cảnh thử đệm găng, tạo một vai riêng có `pose: "padCheck"`, `gloves: true`. Ngón trỏ tay trái chạm vào găng bên phải. Cho `press` đi từ 0 đến 0.68 để chạm, tiếp đến 1 để nén rồi về 0 để nhả. Để hai tay trống và không đặt thêm tư thế hay chuyển động cổ tay cho vai này. Với vật trao trong cảnh, nếu bỏ `start` và `end`, vật chỉ hiện trong thời gian của cảnh.
- **4.4 · Minh họa bằng hành động.** Cho thấy ảnh nguyên bản trước khi chuyển sang động tác thử. Với lịch quà, đạo cụ `adventBox` có 24 cánh. Ví dụ `"openings": [{"day":9,"t":{"cue":"mỗi ô"}}]` mở ô 9. Mốc mở tính trên toàn phim. `treeCharm` diễn lại món đồ treo trên cây. Đây là mô hình minh họa. Giữ ảnh và thông tin bán hàng theo nguồn.
- **4.5 · Phản ứng theo lời.** Đặt khối sau vào một cảnh có An và Khoa cùng địa điểm. Hai vai phải có `temperament`. Đổi `on` thành số giây trong cảnh, tỉ lệ hoặc cụm từ cần nhấn.

```json
{
  "direction": {
    "lead": "an",
    "partner": "khoa",
    "intent": "surprise",
    "on": { "cue": "nhưng" },
    "focus": [0.72, -0.91]
  }
}
```

`focus` trong khối này là hướng mắt theo hai trục từ −1 đến 1. Có thể bỏ `focus` và `partner`. Chọn `intent` trong `hesitate`, `surprise`, `discover`, `celebrate`, `relief`. Sau điểm nhấn cần còn ít nhất 0,55 giây cho một vai hoặc 0,78 giây cho hai vai. Công cụ tạo nhịp chuẩn bị nếu đủ thời gian, đổi nét mặt, đặt phản ứng của bạn diễn và cho vai chính nhìn lại. Các động tác tay vẫn do người dựng chọn. Tránh đặt thêm lệnh đổi mắt hoặc nét mặt cùng lúc.

Khi bỏ `camera`, máy bám một gương mặt hoặc lấy cả hai người. Nếu hai người có ít nhất 0,65 giây trước và 1,55 giây sau điểm nhấn, máy cắt sang từng gương mặt theo thứ tự. Cách này phù hợp với hai người đứng gần nhau. Với cảnh đi xa, tương tác đồ vật hay nhiều hơn hai người, tự đặt `camera`. Đường máy đã viết luôn được giữ lại.

### Chạy thử 4.5

```powershell
python -B papercraft/scripts/directed_demos.py
$film = "papercraft/films/world-review-directed-gym/film.json"
python -B papercraft/scripts/validate_film.py $film --timeline papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json --strict
python -B papercraft/scripts/camera_audit.py $film
python -B -m unittest discover -s papercraft/scripts -p "test_*.py"
```

Nếu máy có dự án cục bộ `hop-mu-noel-1212-13` cùng thư mục phim chứa ảnh, timeline và `pieces.js`, chạy thêm `python -B papercraft/scripts/directed_demos.py --noel`. Kết quả ở `papercraft/films/world-review-directed-noel`. Mỗi lệnh mẫu ghi lại thư mục tương ứng. Sao chép bản dàn cảnh ra nơi riêng trước khi chỉnh thủ công. Kiểm tra thêm các mép khung, nhãn giá, tay cầm và phụ đề khi xem bản ghép cuối. Kiểm tra tự động theo điểm lấy nét có thể bỏ sót vật che ngoài tâm hình.

## Dựng và kiểm tra bản 4.0

Từ thư mục gốc của repo, tạo mẫu trong thư mục thử riêng. Sao chép bản dàn cảnh sang dự án khác trước khi chỉnh nếu muốn giữ thay đổi qua lần chạy tiếp theo của `story_demo.py`.

```powershell
python -B papercraft/scripts/story_demo.py
$film = "papercraft/films/world-review-story-gym"
$timeline = "papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json"
python -B papercraft/scripts/story.py "$film/story.json" $timeline "$film/film.json"
python -B papercraft/scripts/validate_film.py "$film/film.json" --timeline $timeline --strict
python -B papercraft/scripts/camera_audit.py "$film/film.json"
python -B papercraft/scripts/test_story.py -v
python -I papercraft/scripts/capture.py papercraft --page films/world-review-story-gym/index.html --out "$PWD/out/world-4" --size 1080x1920 master:timeline=34.9,30 --verify-frames 4
```

Lệnh cuối xuất phần hình. Với máy đã có bản X-Sport hoàn chỉnh và phụ đề gốc trong thư mục `frames`, có thể giữ nguyên luồng âm thanh và ghép lại phụ đề để so sánh.

```powershell
$src = "papercraft/films/xsport-bao-tay-gym/frames"
ffmpeg -n -i out/world-4/master.mp4 -i "$src/video-giay-nhac.mp4" -map 0:v -map 1:a -vf "ass=$src/sub.ass:fontsdir=papercraft/kit/fonts" -c:v libx264 -preset fast -crf 16 -pix_fmt yuv420p -c:a copy -movflags +faststart out/world-4/x-sport-40.mp4
```

Khi đổi dự án, cập nhật đường dẫn ảnh, timeline và thời lượng. Kiểm tra hình sau khi ghép phụ đề. Xem từng đoạn ngay trước và sau cú cắt. Bài kiểm thử mẫu đo khoảng cách hai găng, tay bám xà và vị trí các thẻ sản phẩm, giỏ hàng. Vẫn phải xem lại ngón tay, hướng nhìn, độ rõ của hành động và những chi tiết nằm ngoài điểm máy đang bám.
