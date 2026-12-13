# Giai đoạn 2 · Máy quay theo hành động

Một phần tử trong `shots` giữ đồng hồ của hành động. Mảng `camera` bên trong dùng để đổi cỡ cảnh, bám nhân vật, lấy nét và cắt góc. Nhờ vậy người bán chỉ trao giỏ một lần dù có cả góc rộng lẫn cận tay. Những cảnh không có `camera` tiếp tục dùng cấu hình máy cũ.

## Viết một cảnh

Ví dụ dưới đây dùng lô `market` đang bật sinh hoạt. Khi nhận bố cục từ `world_plan.py`, lấy cả `stations` và `world` của cùng phương án.

```json
{
  "at": "market",
  "start": 2.7,
  "end": 9.3,
  "camera": [
    {"t":0, "dist":24, "pitch":17, "azim":0.05, "target":[1.38,2.65,1.6]},
    {"t":2.45, "dist":15, "pitch":8, "azim":-0.28, "target":[0,2.45,1.6]},
    {"t":2.52, "cut":true, "dist":6.3, "pitch":36, "azim":-0.19, "follow":"market:item", "target":[0,0.25,0]},
    {"t":4.36, "dist":6.3, "pitch":28, "azim":0.12, "follow":"market:item", "target":[0,0.28,0]},
    {"t":4.4, "cut":true, "dist":16.6, "pitch":12, "azim":0.19, "follow":"market:buyer", "target":[0,2.15,0], "frame":[0.67,0.44]},
    {"t":6.6, "dist":12.9, "pitch":9, "azim":0.36, "follow":"market:buyer", "target":[0,2.1,0], "frame":[0.45,0.44]}
  ]
}
```

| Trường | Cách dùng |
| --- | --- |
| `t` | Giây từ đầu hành động, bắt đầu ở 0 và tăng dần. Khi đổi độ dài cảnh, căn lại các mốc. |
| `dist`, `pitch`, `azim` | Bắt buộc ở mỗi mốc. Khoảng cách lớn hơn 5, góc nhìn xuống từ 0 đến 85 độ, góc ngang theo radian. Giữ khoảng cách dự phòng cho vật thể nhô về phía máy. |
| `at`, `target` | Mặc định theo điểm của cảnh. `target` là độ lệch [x, y, z] trong hệ trục của điểm đó. Có thể đổi `at` giữa đường máy mà giữ nguyên hoạt động của `shot.at`. |
| `follow` | Dùng vị trí thật của chủ thể thay cho gốc tọa độ. Vẫn cộng `target` theo hướng của lô. Gốc nhân vật thường ở chân. |
| `frame` | Vị trí của điểm ngắm trong ảnh, đo từ góc trên trái, mặc định [0.5, 0.5]. Chừa không gian phía trước hướng di chuyển và kiểm tra vùng phụ đề có tâm mặc định ở y = 0.76. |
| `focus`, `band`, `blur` | Mặc định nét vào điểm ngắm. Có thể chuyển nét sang mã chủ thể hoặc tọa độ [x, y, z] theo lô. Giới hạn vùng nét trong (0, 2] và độ nhòe từ 0 đến 32. |
| `cut` | Đổi góc tức thời tại mốc. Giữa mốc cuối của góc trước và điểm cắt, máy giữ thiết lập cuối và tiếp tục bám đối tượng. Không đặt ở mốc đầu. |

Đường máy dùng nội suy Hermite giữ chiều chuyển động và đi theo cung ngắn khi góc ngang vượt ±π. Không ghép `punch` hoặc `shake` cũ vào cùng cảnh. Nếu hai cảnh phải nối thành một cú máy, đặt mốc cuối và đầu trùng nhau trong không gian, thêm `continuous: true` ở cấp cảnh sau để kiểm tra cả điểm nối. Cờ này yêu cầu kiểm tra, không tự sửa đường máy.

## Chọn điểm bám

- `prop:ma-dao-cu` dùng ID trong `props`. Đặt `standing: true` trên đạo cụ cần đứng sẵn ở khung đầu và bỏ sự kiện dựng lại ở giây 0.
- `reader` và `book` dùng với ba phòng nối nhau và một cảnh `crossRooms`. Mẫu này hạ phần khung cửa gần máy khi mặt tiền mở.
- `market:buyer`, `market:seller`, `market:item`, `pharmacy:medic`, `pharmacy:item`, `office:chat`, `kitchen:cook`, `construction:beam`, `track:jog` theo hoạt động ở lô tương ứng.
- `boat:1` đến `boat:4` ở Phố Nắng, đến `boat:8` ở Biển Hè. `train` dùng trên bản đồ công nghiệp mới. `vehicle:1` và `pedestrian:1` dùng ở cảnh đường phố. Tránh bám xe và thuyền vào lúc chúng quay về đầu tuyến.
- Kiểm tra chủ thể có mặt trong khung hình. `quiet: true` ẩn diễn viên phụ và giao thông. `life: off` tắt sinh hoạt. Đừng bám một nhân vật đã ẩn.

## Căn theo voice

Trong bản nháp, thay số giây của một mốc bằng `"t": {"cue": "giật nảy", "nth": 1, "offset": 0}`. Công cụ lấy lần xuất hiện thứ nhất trong khoảng của cảnh. `offset` tính bằng giây, dùng giá trị âm nếu muốn bắt đầu sớm. Cụm từ được so khớp theo tiếng Việt có dấu, bỏ dấu câu. Mốc đầu vẫn phải bằng 0. Nếu thiếu từ hoặc sai thứ tự, xem lại câu thoại và sửa bản nháp.

```powershell
python -B papercraft/scripts/camera_cues.py papercraft/films/ten/draft.json projects/ten/timeline.json papercraft/films/ten/film.json
python -B papercraft/scripts/validate_film.py papercraft/films/ten/film.json --timeline projects/ten/timeline.json --strict
python -B papercraft/scripts/camera_audit.py papercraft/films/ten/film.json
```

Công cụ chỉ ghi tệp đích. Nếu không dùng cụm từ, bỏ qua lệnh đầu tiên. Mẫu X-Sport dùng mốc của 11,5 giây đầu từ timeline trong repo. Các bản xem thử đều không tiếng.

## Dựng và kiểm tra

```powershell
python -B papercraft/scripts/camera_demos.py
python -B papercraft/scripts/test_camera.py -v
python -B papercraft/scripts/test_world.py -v
$films = (Get-ChildItem papercraft/films/world-review-camera-*/film.json).FullName
python -B papercraft/scripts/camera_audit.py @films
python -I papercraft/scripts/capture.py papercraft --page films/world-review-camera-reader/index.html --out out/world-2/reel/reader --size 1080x1920 demo:timeline=12,30 --verify-frames 5
```

Đổi `reader` thành `market` hoặc `harbour` cho các mẫu 12 giây khác. Mẫu `gym` dùng `demo:timeline=11.5,30`.

Bộ kiểm tra chạy Chrome ở 30 fps, dò thay đổi đột ngột, điểm nét ngoài hình, vật cản gần máy trên tia lấy nét và sai lệch khi dựng lại ở 60 fps. Bỏ qua tia chắn khi mặt tiền đang mở. Cần xem bằng mắt để phát hiện tay che mặt, chữ bị cắt, vật thể bị khuất một phần hoặc nhịp kể chưa đúng lời thoại.
