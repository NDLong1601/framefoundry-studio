# Hướng dẫn đạo diễn: đọc khi nào

Các hướng dẫn nằm trong `papercraft/examples/pho-nang/`. Không cần đọc hết cho mỗi video. Mở mục hợp với cảnh đang viết.

| Hướng dẫn | Đọc khi | Mẫu chạy thử |
| --- | --- | --- |
| [Không gian](../../../../papercraft/examples/pho-nang/README.md) | Chọn bản đồ, địa điểm, nối ba phòng (`linkRooms`, `crossRooms`) | `python -B papercraft/demos/world_demos.py` |
| [Câu chuyện theo lời](../../../../papercraft/examples/pho-nang/STORY.md) | Viết `story.json`, neo `cue`, `beat`, `after`, `delay`, chọn `arc` | `python -B papercraft/demos/story_demo.py` |
| [Đạo diễn và dựng cảnh](../../../../papercraft/examples/pho-nang/CINEMA.md) | Quán tính, phản ứng, `match` khi cắt cảnh, nhiều nhân vật (6.7–6.9), `story.py --path` | `python -B papercraft/demos/cinema_demo.py`, `ensemble_demo.py` |
| [Diễn xuất nâng cao](../../../../papercraft/examples/pho-nang/ADVANCED.md) | Bước chân có trọng lượng, `grasp`, máy theo chân `feet`, góc qua vai `shoulder` | `python -B papercraft/demos/advanced_demo.py` |
| [Dàn động tác](../../../../papercraft/examples/pho-nang/ACTION.md) | Xoay người, kéo mở, đẩy đóng, mang đồ qua điểm cắt, nhóm từ ba người | `python -B papercraft/scripts/action_plan.py J/timeline.json` |
| [Diễn xuất nhân vật](../../../../papercraft/examples/pho-nang/ACTING.md) | Ánh mắt, `talk: false` cho người nghe, `standing: true` | `python -B papercraft/demos/acting_demos.py` |
| [Dàn nhân vật](../../../../papercraft/examples/pho-nang/CAST.md) | Chọn `profile`, trang phục, `gesture`, trao đồ giữa hai người | `python -B papercraft/demos/performance_demos.py` |
| [Máy quay theo hành động](../../../../papercraft/examples/pho-nang/CAMERA.md) | Mốc `camera`, `follow`, `cut`, đổi thời lượng `openingShot` | `python -B papercraft/demos/camera_demos.py` |
| [Hoạt động nền](../../../../papercraft/examples/pho-nang/VISTAS.md) | Tàu, thuyền, cáp treo, chợ Noel; khi nào giữ `quiet` | `python -B papercraft/demos/vista_demo.py` |

## Nguyên tắc chung

- Chọn một hành động gợi vấn đề, cho nhân vật phản ứng, thử sản phẩm, rồi quay lại hành động ấy khi hoàn cảnh đã đổi.
- Giữ cùng `character`, `profile` và `temperament` cho một vai trong cả phim.
- Vai phụ làm một việc có kết quả và phản ứng sau nguyên nhân, không đứng làm nền.
- Dùng `quiet: true` ở cảnh sản phẩm khi nền gây phân tâm. Nếu hoạt động nền tranh chú ý với mặt, tay hay sản phẩm, đổi thời điểm hoặc bỏ.
- Soi tay lúc nhấc, giữ và đặt đồ; xem hai phía của mỗi điểm cắt; kiểm `contacts` và `matches` trong kết quả `camera_audit`.
- Đối chiếu câu phủ định và ý đùa trước khi dùng `intent: "auto"` hoặc gợi ý của `action_plan.py`.

Các bản demo ghi phim vào `papercraft/films/world-review-*`. Thêm `--noel` ở những demo hỗ trợ khi có bộ nguồn Noel cục bộ.

## Phản ứng ở chữ chốt

- Chọn một chuyển biến rõ theo câu, chẳng hạn từ nhăn mặt sang mở to mắt khi giật mình, hoặc nhìn bạn diễn rồi cười gượng. Giữ phần giải thích sản phẩm ở nhịp tự nhiên. Khi có vai phụ, cho họ nhìn nguyên nhân rồi phản ứng sau vai chính khoảng 0,2–0,4 s.
- Với cảnh Mai nói “nồi hấp”, chữ “nồi” bắt đầu ở 3,44 s. Đặt `cue: "nồi hấp"` với `offset: -0.17` và `dur: 0.20` để lấy đà. Dùng `mood: "shock"` và `accent: "recoil"` cho vai có `temperament`. Giữ dáng `shy` để tay phía mũ không vươn vào đạo cụ, rồi dùng `handL` để nhấc tay phía còn trống. Từ 3,90 s, đưa mặt và tay về nhịp của cảnh. Chọn tọa độ tay theo nhân vật, đạo cụ và góc máy của từng phim.
- Xem mặt và tay ở ngay trước, giữa và sau chữ chốt. Nếu tay đi gần đạo cụ, chạy `clip_audit.py` ở 30 fps cho cảnh đã chỉnh và kiểm tra mắt, nhãn sản phẩm, phụ đề trong MP4 cuối.

## Bàn tay và va chạm

- Với phim mới, bật `"acting": true, "handMotion": true`. Phim cũ không có cờ này giữ diễn xuất cũ. Khi dựng lại để sửa tay, bật cờ rồi kiểm tra lại tất cả cảnh cầm đồ.
- Chọn tư thế theo việc đang làm. `idle` hướng lòng tay vào đùi, `presentR/L` ngửa tay, `inspectHand` hướng tay về mặt, `pointDown` chỉ bằng ngón trỏ bên trái khung, `wave` vẫy. Để thời gian cho mắt nhìn trước, tay chuẩn bị, nhấn rồi thu. Ưu tiên chuỗi `gesture` trong `kit/cast.json` khi phù hợp, ví dụ `{"id":"mai","t":0.1,"gesture":"pointCart","dur":1.25}`. Các chuỗi mới khác gồm `fanFace`, `showWidth`, `pinchFabric`, `tapDown`, `pullZip`, `wipeSurface`, `brushCheek`, `countThree`, `thumbsUp`, `coverMouth`, `clapTwice`. Chuỗi chỉ tạo động tác, phải bố trí đạo cụ và điểm chạm riêng. Không đặt pose hay các ghi đè khác cùng một act với gesture.
- Có thể chỉnh từng tay bằng `handL/R` (vị trí), `pitchL/R` (X), `palmL/R` (Y), `wristL/R` (Z), góc theo radian, `gripL/R` (relax, open, pinch, wrap, point, ok hoặc 5 số 0–1). Pose mới đặt lại dáng mặc định. L là phía −X của nhân vật, R là +X. Đổi bên chỉ theo vị trí thực tế của vật và camera.
- Khi cầm đồ dùng `grasp`. `anchor` là tâm bàn tay trong hệ trục vật sau khi nhân kích thước, nên đặt ngoài cạnh, chừa độ dày ngón. `handAngles` là [X,Y,Z] trong hệ nhân vật, ưu tiên trong thời gian bám. Ví dụ điện thoại rộng 0,516, tay R giữ mép trái dùng `"anchor":[-0.517,0.4,0],"handAngles":[0,1.57,-0.14],"grip":"wrap"`. Cách khác cho vật có mặt tiếp xúc rõ là đặt `anchor` ngay trên mặt, thêm `offset` là vector từ đó đến tâm bàn tay trong hệ vật, ví dụ `"offset":[-0.26,0,0]` cho mép trái. Khi đó máy tự hướng lòng về mặt vật nếu không ghi handAngles, đồng thời đưa tay vào và rút ra theo hướng offset. Không cộng độ lệch hai lần. Đo lại theo kích thước từng vật và nhân vật. Với ảnh cắt nền, bám đường viền đục tại độ cao cầm. Tay phụ có thể diễn độc lập. Không để ngón xuyên màn hình, che nhãn hoặc tay lơ lửng.
- `check.py` chạy kiểm tra bàn tay trong `clip_audit.py`. Lỗi pose báo cổ tay gập ngược, tay nghỉ ngửa ra ngoài, vẫy tĩnh hoặc ngón chỉ không rõ. Khi có lỗi hand, sửa vị trí, góc, điểm bám và đường rút tay. Kiểm kỹ cảnh cầm bằng `python -B papercraft/scripts/clip_audit.py papercraft/films/<ten>/film.json --fps 30`. Xem `sheet.py --at` ở lúc chạm, đang giữ, ngay trước và sau khi nhả. Kiểm tra bằng mắt cả khe hở, độ rõ ngón trỏ, che khuất và hướng cầm. Phép đo mẫu không bao phủ toàn bộ bề mặt.
