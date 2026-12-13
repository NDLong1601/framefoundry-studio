# Đạo diễn và dựng cảnh 6.0–6.10

Xem [hai kịch bản đầy đủ](../../scripts/cinema_demo.py) cùng [quy tắc cầm nắm](ADVANCED.md). Khi viết một phim mới, bắt đầu bằng một câu hỏi về nhân vật. Ví dụ, Mai sẽ phản ứng thế nào khi Minh lại đưa tay ra sau lần nắm tay hụt? Tìm câu trả lời bằng một hành động cụ thể trong đoạn cuối.

## 6.1 · Hông, vai và cổ

Bật `cinematic: true` ở cấp phim. Dùng kèm `advancedMotion: true` khi nhân vật bước. Bộ dựng `story.py` tự bật `acting`. Nếu viết thẳng `film.json`, bật thêm `acting: true`.

Hông là điểm tựa của thân trên. Khi vươn một tay, vai xoay về phía tay đó, hông xoay bù và đầu giữ hướng nhìn. Điểm đặt cổ tay, chân trụ và độ với của khuỷu vẫn do bộ khớp giải. Đo lại khi đổi hướng vai, nhất là lúc tập xà, giữ vật và trao tay.

## 6.2 · Phản ứng ngắn

Dùng `reaction` trong `acts` để thêm diễn biến ngắn trên nét mặt và tư thế hiện tại. `mood` giữ trạng thái sau phản ứng. Chọn `temperament` từ `lively`, `reserved`, `measured` theo tính cách từng vai. Khi đổi địa điểm, giữ cùng `profile`, `character` và `temperament`.

| Giá trị | Khi nên dùng |
|---|---|
| `notice` | Ánh mắt bắt gặp vật hoặc lời mời |
| `doubleTake` | Nhìn đi, chớp mắt rồi quay lại vì bất ngờ |
| `holdSmile` | Gượng cười, liếc ngang khi lúng túng |
| `wince` | Nhắm mắt, rụt vai khi đau hoặc ngại |
| `relax` | Hạ vai, thả lỏng sau khi giải quyết được vấn đề |
| `laugh` | Mắt khép và vai rung khi bật cười |

Đặt `dur` từ 0,23 giây trở lên. Thử 0,7–1 giây để mắt có thời gian dẫn động tác. Tách `gesture` và `reaction` ra hai mốc riêng. Tránh chồng nhiều phản ứng trên cùng một vai.

## 6.3 · Hoạt động song song

Giao một nhiệm vụ cho vai phụ, chẳng hạn theo dõi người tập, bước tới khi thấy họ đau và chỉ ăn mừng sau lần thử thành công. Dùng `cast`, `acts` và `moves` như với vai chính. Đặt vai phụ lệch trục nhìn và có khoảng cách với đạo cụ. Kiểm tra tay ở cả hai đầu quỹ đạo.

Thêm `background` vào từng cảnh nếu cần hoạt động cụ thể, kể cả khi `quiet` đang tắt đám đông. Hai ví dụ dưới đây dùng ở hai cảnh khác nhau.

```json
{"background":[{"kind":"birds","position":[1.12,1.34,10.68],"t":0.66,"side":-1}]}
```

Chim đậu ở tọa độ địa phương của bối cảnh, nhảy rồi bay về hướng `side` bằng 1 hoặc -1. `t` là lúc cất cánh. Đặt chân lên mặt đất hoặc lan can thật. Xem đường bay trước khi chốt bố cục.

```json
{"background":[{"kind":"lights","item":"pine","t":{"cue":"treo","offset":0.19},"points":[[-1.2,1.48,0.12],[0.32,3.73,0.12],[0,5.35,0.12]]}]}
```

Đèn bám theo điểm trong hệ tọa độ gốc của vật trước khi thu phóng. Chọn một vật đang dựng đứng trong `items`, đặt tối đa 48 bóng theo thứ tự sáng, bóng cuối là điểm nhấn. Chừa khoảng 0,65 giây để dải sáng chạy hết. Với phim Noel, đèn bật lúc tay đã treo xong món đồ. Ánh sáng trở lại sau khi mọi người cùng hưởng ứng.

## 6.4 · Nối cảnh theo hành động

Đặt `match` ở **cảnh đến**. Hai cảnh đều cần mốc máy. Khóa cuối cảnh đi ở đúng thời lượng cảnh, thường dùng `{"fraction":1}`. Khóa đầu cảnh đến ở giây 0. Chừa đủ thời gian chuyển động ở hai phía.

```json
{"match":{"from":"face:stuck","to":"face:host","dist":12,"frame":[0.49,0.35]}}
```

Bộ dựng căn hai mốc theo cùng vị trí khung hình và khoảng cách. Các mốc này dùng `target` bằng 0 và lấy nét vào khớp. Dùng cùng loại khớp `face`, `handL` hoặc `handR`, cùng hồ sơ diễn viên ở hai cảnh. Giữ tư thế, hướng mắt, trang phục và chiều chuyển động nhất quán bằng tay. Một ví dụ là An đang đưa tay lên má ở văn phòng rồi tiếp tục suy nghĩ tại cabin.

Xem `matches` từ `camera_audit.py`. Công cụ đo vị trí khớp trên hai khung hình kề điểm cắt theo tỉ lệ chiều rộng và chiều cao, báo lỗi khi khoảng lệch chuẩn hóa vượt 0,025. Sai số nhỏ vẫn có thể đi kèm vật che, đổi hướng hoặc tư thế sai. Xem cả hai bên điểm cắt ở tốc độ thường và chậm.

## 6.5 · Gài tình huống, chuyển ý và kết

`arc` ở cấp `story.json` thêm ba phản ứng vào ba cảnh theo thứ tự kể. Chọn một nhân vật xuyên suốt. Có thể đổi mã diễn viên giữa các cảnh nếu cùng hồ sơ. Mỗi `t` tính từ đầu cảnh hoặc theo cụm từ trong chính cảnh đó.

```json
{
  "cinematic": true,
  "advancedMotion": true,
  "arc": {
    "setup": {"scene":"catch","id":"an","t":{"cue":"nhưng","offset":-0.14},"reaction":"doubleTake","dur":0.82},
    "turn": {"scene":"price","id":"host","t":{"cue":"giá hơn"},"reaction":"holdSmile","dur":1.17},
    "payoff": {"scene":"hang","id":"treeAn","t":{"cue":"treo","offset":0.17},"reaction":"laugh","dur":0.87}
  }
}
```

Chọn tình huống dựa vào lời thật. Viết hành động dẫn đến phản ứng trong từng cảnh. Ở mẫu X-Sport, Mai rụt tay, gặp trở ngại khi tập rồi thoáng do dự trước khi đáp lại cú đập tay của Minh. Cách kết này nhắc lại sự cố đã thấy ở đầu phim.

## 6.6 · Lấy đà và hãm lực

Bật `cinematic: true` và `inertia: true` trong bản nháp. Với `lift`, nhân vật hạ trọng tâm trước khi tăng tốc tay. Khi hạ tạ, đầu gối và thân nhận lực rồi đầu mới trở về tư thế nghỉ. Các động tác `cheer`, `clasp` và `recoil` có thời gian dừng riêng. Lúc đặt vật, độ nhún tùy thuộc `grasp.load`. Đặt tay trực tiếp bằng `handL` hoặc `handR` vẫn giữ đường đi đã biên đạo. Soi chân trụ, cổ tay và vật trong vài khung hình quanh điểm chạm.

## 6.7 · Vai phụ có việc riêng

Chọn một việc đang diễn ra khi cảnh bắt đầu. Cho nhân vật dừng hoặc đổi việc khi thấy điều gì đó ở vai chính. Trong mẫu X-Sport, Nam giãn vai, thấy Mai nhăn mặt rồi bước tới. Khi Mai thử lại, Nam đếm nhịp, cúi xuống theo dõi và chỉ ăn mừng sau khi tạ đi lên.

Khai báo `tasks` trong một cảnh của `story.json`. Cả hai vai phải ở cùng điểm quay và có tên trong `cast`. Mốc `on` có thể dùng giây cục bộ hoặc cụm lời. Chừa ít nhất 0,52 giây chuẩn bị và 0,57 giây phản ứng. Bộ dựng chuyển từng việc thành `acts`. Dùng `moves` riêng cho quãng đường. Tránh giao thêm động tác tay cùng lúc.

```json
{
  "tasks": [
    {"kind": "count", "id": "spotter", "partner": "test", "start": 0,
     "on": {"cue": "lúc cầm", "offset": 0.38}}
  ]
}
```

Ba việc có sẵn là `warmup` (giãn vai rồi hỗ trợ), `count` (đếm nhịp) và `lights` (bật đèn rồi nhìn bạn). Với `lights`, khai báo thêm `item` trùng với một dải đèn trong `background`. Mốc `on` quyết định lúc dải đèn sáng. Đặt `persist: true` trên dải đèn để lần sau thấy lại vật vẫn còn sáng. Nếu có dải mới trên cùng vật, dải cũ kết thúc ở đầu cảnh đó.

## 6.8 · Góc máy theo hành động

Khi hai người di chuyển, dùng `follow` và `partner` để bám điểm giữa hai chủ thể. `weight` là phần trọng số của người thứ hai, lớn hơn 0 và nhỏ hơn 1, mặc định 0,5. Ở ví dụ này Mai chiếm 61%, Nam chiếm 39%. Máy hạ điểm ngắm xuống dưới mắt để giữ tay và tạ trong hình.

```json
{
  "t": 0, "dist": 25.2, "pitch": 12, "azim": -0.18,
  "follow": "face:first", "partner": "face:spotter", "weight": 0.39,
  "target": [0, -0.87, 0], "frame": [0.5, 0.41]
}
```

- Khi cần nhìn qua vai, dùng `shoulder` với một `follow` bám mặt. Cho hai người xoay về nhau trước khi đổi góc. Kiểm tra vai gần có che mắt người đối diện không.
- `pitch` nhận giá trị từ −8 đến 85 độ. Góc thấp cần kiểm tra sàn và mái. Mẫu nâng tạ hạ dần từ 5 xuống −2 độ.
- `roll` nghiêng hình tối đa 8 độ mỗi phía, giữ tọa độ `frame`. Mẫu X-Sport nghiêng −4 độ lúc Mai bị rát tay rồi trở về 0. Để nằm ngang ở cảnh đọc sản phẩm.
- Giữ điểm nối `match` trên một khớp. Chuyển sang bám đôi ở mốc máy tiếp theo nếu cần.

## 6.9 · Nối tư thế và đạo cụ

Thêm `carryPose` vào `match` cho phim `cinematic`. Giá trị từ 0,15 đến 1 giây, tối đa bằng độ dài cảnh. Khi khớp mặt, bộ dựng lấy tư thế cuối cảnh trước, giữ nhịp thở, hướng thân, nét mặt và hai tay rồi chuyển dần sang tư thế mới. Khi khớp tay, chỉ nối tay được chọn cùng độ khép ngón và hướng cổ tay. Nếu cảnh mới bắt đầu với tạ trên tay, ngón tay phải ôm thanh tạ ngay từ khung đầu. Dùng ở điểm cắt đã ổn định bàn chân. Giữ đường đi riêng cho cảnh bước liên tục.

```json
{
  "match": {
    "from": "face:khoa", "to": "face:again", "dist": 11.7, "frame": [0.5, 0.41],
    "carryPose": 0.34,
    "keep": {"exchange": "gift", "surface": "sideSeat", "put": 0.64}
  }
}
```

`keep` hiện hỗ trợ hộp quà `parcel` đã trao trong cảnh liền trước, đặt lên `stool` ở cùng địa điểm. Dùng cùng người nhận, để ghế đứng sẵn trong `items`. Chừa 0,48 giây hạ tay và 0,32 giây nhả tay quanh `put`. Xem các phép đo `gift:carry` và `gift:rest` trong `contacts`. Đặt ghế trong tầm với và soi thêm khuỷu tay. Cảnh cận vật khác có thể che thời điểm buông tay.

### Dựng hai bản đã tích hợp

```powershell
python -B papercraft/scripts/ensemble_demo.py --noel
python -B papercraft/scripts/camera_audit.py papercraft/films/world-review-cinema611-gym/film.json papercraft/films/world-review-cinema611-noel/film.json
python -B -m unittest discover -s papercraft/scripts -p test_ensemble.py -v
```

Nếu chỉ có bộ nguồn X-Sport, bỏ `--noel` và đường dẫn thứ hai trong lệnh kiểm tra. Các thư mục `cinema611-*` tách riêng bản tích hợp để giữ nguyên hai phim `cinema610-*` cho đối chiếu.

## 6.10 · Ba cách kể từ cùng bản nháp và lời đọc

Tạo sẵn `scenes`, diễn viên có `profile`, hành động và điểm cắt. Chọn `storyPath` cho cả phim hoặc dùng `--path` để thử từng cách kể. Có thể đặt `storyProfile` để chọn vai chính. Khi dùng dòng lệnh, lựa chọn này thay `arc` cho lần xuất hiện tại và giữ nguyên bản nháp. Khi viết JSON, chọn một trong hai trường `arc` và `storyPath`.

| Cách kể | Cách chọn nhịp |
|---|---|
| `connection` | Hai người trao ánh mắt, một người gặp trở ngại rồi cả hai đáp lại nhau. Tìm khoảng máy rộng trước và sau cảnh cận tay. |
| `discovery` | Một hành động gợi tò mò, xuất hiện vướng mắc rồi thấy công dụng cụ thể. |
| `contrast` | Bắt đầu bằng sự cố, chuyển sang thử nghiệm và kết bằng phản ứng nhẹ nhõm. |

```powershell
python -B papercraft/scripts/cinema_demo.py --edition
$dir = 'papercraft/films/world-review-cinema610-gym'
foreach ($path in 'connection','discovery','contrast') {
    python -B papercraft/scripts/story.py "$dir/story.json" papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json "$dir/$path.json" --path $path
}
python -B -m unittest discover -s papercraft/scripts -p test_edition.py -v
```

Đọc ba mốc trong `storyBeats`, kiểm tra cụm từ, người phản ứng, hướng mắt và khoảng trống quanh lời. Công cụ giữ nguyên thứ tự cảnh, đạo cụ, đường máy và lời đọc. Nếu thiếu ba cảnh hợp lệ hoặc bạn diễn không trở lại, dùng `arc` thủ công. Cần xem hình vì khoảng cách máy chỉ giúp ước lượng lúc thấy cả hai gương mặt.

## Tiếng động theo hành động

Với `cinematic: true`, `sfx.py` mặc định dùng `soundDesign: "natural"`. Xuất hình với `fast.py --no-paper-audio`, ghép phụ đề, chạy `sfx.py` rồi giữ quy trình nhạc cũ. Chế độ này tổng hợp âm ngắn từ tiếng ma sát và cộng hưởng, tự cân theo mức giọng gần đó. Để dựng lại cách phối cũ, dùng `--design legacy`.

Các nguồn tự động gồm cánh chim, ấn lớp đệm, đặt hộp quà, mở ô lịch, móc vật trang trí và trao gói quà. Đặt `"foley": "palm"` lên đúng một động tác đưa tay khi hai lòng bàn tay chạm nhau ở cuối `dur`. Chọn theo vật thực sự phát ra âm. Các giá trị khác gồm `paper`, `cloth`, `wood`, `wings` và `ornament`. Dùng `foley: false` để bỏ tiếng của động tác hoặc `muteFoley: true` để bỏ tiếng của cả cảnh.

Hai hiệu ứng cách nhau ít nhất 1,15 giây. Một âm chỉ lặp lại sau 4–12 giây tùy loại. Khi trùng nhau, ưu tiên tiếp xúc chính. Nghe lại bản đã có nhạc ở mức âm lượng thường dùng. Bỏ tiếng nếu nguồn âm nằm ngoài khung hoặc khiến người nghe mất một chữ.

## Dựng thử bản 6.0 từ thư mục gốc

```powershell
python -B papercraft/scripts/cinema_demo.py
python -B papercraft/scripts/validate_film.py papercraft/films/world-review-cinema6-gym/film.json --timeline papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json --strict
python -B papercraft/scripts/camera_audit.py papercraft/films/world-review-cinema6-gym/film.json
python -B -m unittest discover -s papercraft/scripts -p test_cinema.py -v
```

Thêm `--noel` vào lệnh đầu nếu có bộ nguồn cục bộ `hop-mu-noel-1212-13`. Kiểm tra bản dựng trong `papercraft/films/world-review-cinema6-noel`. Các mẫu dùng lại timeline và ảnh của dự án. Kiểm tra tiếp bản đã ghép phụ đề, đặc biệt ở cảnh cận tay, bảng giá, đèn và giỏ hàng.
