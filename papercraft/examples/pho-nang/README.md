# Thư viện không gian giấy 1.8

Mỗi phim chọn một bản đồ. Các địa điểm trên đó dùng chung hệ tọa độ. Cách đặt sản phẩm, nhân vật chính và đồng bộ voice vẫn theo V2. Hãy chạy các lệnh từ thư mục gốc của repo với môi trường Python dùng để dựng papercraft.

## Dựng phim theo lời

[Đạo diễn câu chuyện 4.0](STORY.md) có mẫu X-Sport trọn vẹn, cách nối phản ứng giữa các vai, chọn đạo cụ theo cảnh và bám theo bàn tay.

[Dàn nhân vật và tương tác 3.5](CAST.md) có thư viện 10 nhân vật, 10 động tác, cách quay cận tay và cảnh trao đồ.

[Diễn xuất nhân vật](ACTING.md) hướng dẫn dàn cảnh theo lời, giữ chân trụ, chuyển ánh mắt và trao đồ giữa hai người.

[Hướng dẫn đường máy và bốn bản thử](CAMERA.md) trình bày cách dùng các mốc `camera` trong `openingShot` mới. Các dự án đã lưu giữ nguyên góc quay cũ. Khi đổi thời lượng, căn lại mốc trong cảnh.

## Lập kế hoạch theo lời thoại

```powershell
$env:PYTHONUTF8 = '1'
python papercraft/scripts/world_plan.py ten-video --timeline projects/ten-video/timeline.json
python papercraft/scripts/world_plan.py thu-nghiem --places construction street home --dry-run
python papercraft/scripts/world_plan.py thu-nghiem --map khu-dan-cu --places pharmacy bedroom park --dry-run
```

Lấy nguyên hai trường `world` và `stations` từ kết quả vào `film.json`. Đọc `route` để kiểm tra thứ tự địa điểm, rồi dùng `openingShot` làm gợi ý cho cảnh đầu trong `shots`. Thời lượng mẫu 2,5 giây cần khớp lại với câu mở đầu của voice. Giữ các trường sản phẩm, nhân vật, sự kiện, lời thoại và bìa như phim thông thường. Công cụ chỉ lập kế hoạch không gian và không tự ghi đè phim.

Công cụ đọc `words[].w` theo thứ tự và phân biệt tiếng Việt có dấu. Các cụm dài được xét trước, chẳng hạn “giường bệnh” sẽ dẫn tới bệnh viện. Bộ lọc nhận ra phủ định sát địa điểm như “không cần ra hiệu thuốc, chỉ cần ở nhà”. Cần đọc lại `route` khi câu dùng ẩn dụ, điều kiện, hồi tưởng hoặc phủ định xa. Danh sách này chỉ ghi lần đầu xuất hiện của mỗi địa điểm. Trường `routeSource` cho biết nguồn lựa chọn. `manual` là lựa chọn bằng `--places`, `spoken` là từ khóa của danh mục, `activity` là một bối cảnh suy ra từ hành động như soi gương hoặc nhảy dây. Khi thiếu dấu hiệu, `open` trả về `route` rỗng và gợi ý toàn cảnh. Đọc lời thoại để quyết định có nên dùng gợi ý này. Dùng `--places` để chọn trực tiếp khi cần. `--map` cố định bản đồ. Khi vượt sức chứa, công cụ báo lỗi để người dựng chia lại cảnh.

Lịch sử cục bộ nằm ở `papercraft/films/.world-history.sqlite3`, được Git bỏ qua. Mỗi mã video giữ một lựa chọn từ lúc lập kế hoạch, kể cả khi chưa render. Chạy lại cùng mã, lời thoại và tham số sẽ lấy kết quả cũ. Đổi nội dung đầu vào sẽ thay bản ghi của mã đó. Dùng `--dry-run` để thử mà không ghi lịch sử, hoặc `--history` để tách lịch sử cho từng kênh. Cơ sở dữ liệu chỉ lưu mã dự án, mã băm và phương án dựng.

Bộ chọn tôn trọng `--map`, sau đó ưu tiên địa lý được nhắc đến, mức phù hợp với hoạt động và nhu cầu nối phòng, trước khi xét lịch sử. Ví dụ, văn phòng ưu tiên Phố Thị, Phố Nắng và Khu Dân Cư. Nếu phải lặp, chọn nơi lâu chưa xuất hiện nhất trong nhóm phù hợp. Mỗi lần chọn tránh năm góc mở gần nhất trong 14 gợi ý, đổi phong cách nội thất và hạt giống ngẫu nhiên. Nếu phải quay lại bản đồ vừa dùng, kết quả có `reusedWithinFive: true`. Sau khi chốt, giữ `film.json` để dựng lại, không chọn lại bản đồ cho từng đoạn render.

## Bố cục và phòng liên thông

- Phương án mới dùng `world.layout = "districts"`. Bản cũ thiếu trường này dùng tọa độ cũ. Giữ nguyên cả `x, y, z, yaw` khi sao chép điểm quay. `yaw` tính bằng radian. Độ lệch đạo cụ, hướng máy và đường đi tính theo hướng của lô đất. Trên đồi, `y` là độ cao nền. Kiểm tra thêm `dy` theo độ dày sàn.
- Chọn một trong năm kiểu phòng bằng `world.style` gồm `studio`, `loft`, `heritage`, `timber` và `coastal`. Phòng ngủ thay bố trí giường, chăn, góc làm việc và tường. Một số đồ dùng vẫn được chia sẻ giữa các mẫu.
- Chạy `python papercraft/scripts/world_plan.py nha --places home kitchen bedroom --dry-run` để nhận ba lô liền nhau. `world.linkRooms = true` chỉ áp dụng cho ba lô nhà ở của `khu-dan-cu` với bố cục mới. Khi mở một phòng, cả ba mặt tiền cùng mở. Chừa lối ở `z = 3.28` theo tọa độ phòng.
- Tham khảo `world-review-house` để theo bạn nhỏ mang sách đi từ trái sang phải. Dùng `crossRooms: true` trên một cảnh ở phòng giữa, bật `life`, tránh `quiet: true`. Máy cần theo người qua ba phòng, giữ thêm một giây cuối để thấy sách mở. Đây là động tác dàn sẵn. Khi kể câu chuyện khác, bỏ cờ này và tự đặt nhân vật, hành động theo voice.

## 8 bản đồ

| Mã | Bối cảnh | Địa điểm mặc định |
| --- | --- | --- |
| `pho-nang` | Phố Nắng, cầu và kênh | Nhà thuốc, gym, cà phê, công viên, tháp đồng hồ |
| `pho-thi` | Phố Thị, cao ốc và vòng xoay | Văn phòng, hiệu thuốc, siêu thị |
| `xom-nho` | Xóm Nhỏ, ngõ và nhà phố | Bếp, chợ, phòng khách |
| `lang-xanh` | Làng Xanh, đồng ruộng và cối xay gió | Phòng khách, ruộng, ao cá |
| `bien-he` | Biển Hè, bãi cát và thuyền buồm | Cảng, bãi biển, cà phê |
| `doi-thong` | Đồi Thông, địa hình bậc thang | Rừng, nhà gỗ, phòng ngủ |
| `khu-cong-nghiep` | Khu Công Nghiệp, đường sắt, xưởng và container | Kho, công trường, xưởng sửa chữa |
| `khu-dan-cu` | Khu Dân Cư, chung cư và nhà thấp tầng | Trường học, sân chơi, phòng khám |

Phố Nắng có một lô thay đổi được và các điểm cố định `canal`, `park`, `gym`, `cafe`, `clock`. Bảy bản đồ kia có ba lô. Tất cả có `street` và `plaza`. Trên Biển Hè, bãi tắm và cầu cảng tự chuyển ra sát mép nước. Đổi thứ tự `world.sites` cũng làm thay đổi vị trí, hãy tạo lại `stations` tương ứng.

## 35 địa điểm

| Nhóm | Mã dùng trong `--places` và `world.sites` |
| --- | --- |
| Nhà ở | `home`, `bedroom`, `kitchen`, `bathroom`, `balcony`, `apartment`, `cabin` |
| Y tế | `pharmacy`, `clinic`, `hospital` |
| Thương mại | `store`, `supermarket`, `market`, `cafe` |
| Thể thao | `gym`, `track`, `pitch`, `pool` |
| Công việc | `construction`, `factory`, `warehouse`, `workshop`, `office` |
| Đô thị | `intersection`, `promenade`, `bus`, `school`, `playground` |
| Thiên nhiên | `park`, `field`, `forest`, `mountain`, `pond`, `port`, `beach` |

Xem [danh mục và từ khóa](../../kit/world/catalog.json). Các địa điểm là mô hình cho một cảnh quay, ví dụ bệnh viện có một giường và thiết bị, căn hộ có phòng sinh hoạt. Một số công trình dùng chung kết cấu và đồ nội thất.

## Chuyển động và ánh sáng

- `world.life` nhận `full` (mặc định), `quiet` (giảm số xe và người đi đường) hoặc `off` (tắt sinh hoạt và thời tiết động). Các chuyển động dùng thời gian phim, có thể xuất nhiều đoạn. Xe chạy theo làn, người theo tuyến định sẵn. Chưa có mô phỏng giao thông hay tìm đường tự do.
- `world.time` nhận `day`, `sunset` hoặc `night`. `world.weather` nhận `clear` hoặc `rain`. Khi đặt `mood` riêng cho phim hoặc cảnh, ánh sáng của mood đó được ưu tiên. Dùng `seed` dạng số nguyên để cố định các biến thể.
- Trong mỗi cảnh, `at` trùng mã của một lô có nội thất sẽ mở công trình đó. Dùng `openSite` nếu đặt điểm quay riêng. Thêm `"reveal": 1.2` để mở dần trong 1,2 giây đầu cảnh. Các điểm ngoài trời không có mặt tiền. Gym cố định ở Phố Nắng có điều khiển bản lề riêng như bên dưới.
- Dùng `"quiet": true` trong cảnh cận để ẩn người, xe và hạt thời tiết gây nhiễu. Các hiệu ứng cảnh quan khác như thuyền, mây và cần cẩu vẫn chạy. Kiểm tra cảnh trước khi xuất, nhất là khi thay đổi góc máy hoặc đặt thêm nhân vật chính.

Các hoạt động như trao hàng ở chợ, nhận hộp ở hiệu thuốc và khiêng gỗ chạy theo độ dài cảnh tại đúng địa điểm. Hãy kiểm tra thời điểm chuyển tay, hướng nhìn và khoảng trống quanh nhân vật chính. Đặt `quiet: true` khi một hành động phụ xung đột với lời thoại. Nội thất và ánh sáng mới nằm trong [interiors.js](../../kit/world/interiors.js) và [lighting.js](../../kit/world/lighting.js). Đường và quỹ đạo dùng chung [routes.js](../../kit/world/routes.js).

## Dựng bản xem thử

```powershell
python -B papercraft/scripts/test_world.py -v
python papercraft/scripts/world_demos.py --all-places
$out = Join-Path $PWD 'out/world-18/full/bien-he'
python -I papercraft/scripts/capture.py papercraft --page films/world-review-bien-he/index.html --out $out --size 1080x1920 demo:timeline=12,30 --verify-frames 4
```

Lệnh thứ hai tạo lại các thư mục mẫu `papercraft/films/world-review-*` gồm tám bản đồ, một đoạn qua ba phòng và năm nhóm địa điểm bổ sung. Không dùng các thư mục tạm này để lưu kịch bản sản phẩm. Đổi `bien-he` thành mã bản đồ khác, `house` hoặc số từ 0 đến 4 cho các nhóm bổ sung. Bản thử không tiếng và không ghi vào lịch sử xoay bản đồ.

## Bản thử Phố Nắng 18 giây

Bản thử 18 giây, khung dọc 9:16, không tiếng. Cả sáu cảnh dùng chung một bản đồ. Từ cầu có thể nhìn dọc đại lộ đến tháp đồng hồ. Công viên, quán cà phê, phòng gym và khu nhà ở cùng nằm hai bên đường.

## Xem và kiểm tra

Chạy trong thư mục gốc của repo bằng môi trường Python dùng để render papercraft. Cần Playwright, Chrome hoặc Chromium, FFmpeg và FFprobe.

```powershell
$env:PYTHONUTF8 = '1'
$out = Join-Path $PWD 'out/pho-nang/preview'
python -B papercraft/scripts/test_world.py -v
python -I papercraft/scripts/capture.py papercraft --page examples/pho-nang/index.html --out $out --size 1080x1920 pho-nang:timeline=18,30 --verify-frames 8
```

Mở `out/pho-nang/preview/pho-nang.mp4`. Để xem nhanh vài góc, thay phần từ `--size` trở đi bằng `--size 540x960 pho:time=1 cau:time=4 gym:time=13.5`.

| Giây | Điểm cần xem |
| --- | --- |
| 0–3 | Bờ đồi cắt lớp, cầu, kênh, các dãy nhà và đường chân trời |
| 3–5 | Trục nhìn từ cầu qua phố, tháp đồng hồ, núi xa |
| 5–7,2 | Công viên, lối vào, ghế và đài phun nước |
| 7,2–9,5 | Quán cà phê và vỉa hè đối diện công viên |
| 9,5–14,5 | Cửa mở vào trong rồi khép lại, mái nâng, hai nửa mặt tiền mở ra đường |
| 14,5–18 | Tiến gần huấn luyện viên để kiểm tra tỷ lệ nội thất |

## Dùng bản đồ cho phim khác

Sao chép khối `world` và các điểm `stations` cần dùng từ [film.json](film.json). Các điểm này chỉ định vị máy quay và đạo cụ theo tọa độ `x, z`. Chỉnh chúng không di chuyển công trình. Bố cục nằm trong [world.js](../../kit/world.js), [buildings.js](../../kit/world/buildings.js) và [scenery.js](../../kit/world/scenery.js). Giữ nguyên `seed` để cây và cảnh xa giống nhau qua các lần xuất.

- `world.sceneryOnly` chỉ dùng cho bản thử không có sản phẩm. Với phim sản phẩm, bỏ cờ này và giữ đầy đủ cấu hình sản phẩm cùng ảnh bìa như phim V2. Bỏ cả khối `world` để tiếp tục dùng sân khấu V2.
- `world.gym.doors`, `roof`, `walls` nhận danh sách các cặp `[giây, độ mở]` tăng dần theo thời gian, từ 0 đến hết phim. Độ mở bằng 0 khi đóng và 1 khi mở hết. Mỗi bộ phận bắt đầu đóng trừ khi có mốc ở giây 0. Sau mốc cuối, bộ phận giữ nguyên góc.
- Trong bản thử, cửa mở từ giây 10 đến 11 rồi khép từ 11,8 đến 12,4. Mái nâng từ 11,7 đến 13,5. Mặt tiền tách từ 12,5 đến 14,4. Khi đổi thời lượng phim, chỉnh lại các mốc này cùng với `shots` và `events`.
- Tâm gym ở `(11, -10)`. Để trống vùng cửa mở vào trong ở khoảng `x = 9…13, z = -6…-3,8` và sân phía trước ở `x = 2,5…19,5, z = -4…4,5` khi hai cánh tường xoay. Mặt thảm cao khoảng 0,22 đơn vị so với đường. Kiểm tra vị trí chân nhân vật khi đổi đạo cụ.

Bản thử gốc minh họa bản lề gym. Tám bản thử 12 giây minh họa bộ thư viện mở rộng.
