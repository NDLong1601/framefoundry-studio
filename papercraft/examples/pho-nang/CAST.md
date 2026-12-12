# Dàn nhân vật và tương tác · 3.1–3.5

Bật `"acting": true` ở cấp gốc. Đọc [Diễn xuất](ACTING.md) để đặt nhịp theo lời và [Máy quay](CAMERA.md) để chọn góc. Xem cấu hình trong [cast.json](../../kit/cast.json) và sáu ví dụ hoàn chỉnh trong [performance_demos.py](../../scripts/performance_demos.py).

## Giữ nhân vật nhất quán

Chọn `profile` cho mỗi vai `boy` hoặc `girl`. Giữ nguyên mã này khi đổi bối cảnh. Mỗi lần xuất hiện có thể dùng một `id` khác để đổi quần áo hoặc vị trí. Ví dụ Minh mặc đồ tập ở phòng gym rồi mặc áo khoác khi gặp Mai.

- Có mười mẫu gồm `minh`, `mai`, `an`, `ba-lan`, `ong-tu`, `bin`, `vy`, `khoa`, `huong` và `nam`. Mẫu giữ tóc, màu da, mắt, dấu hiệu riêng và tỉ lệ cơ thể.
- Dùng `outfit` để đổi trang phục. Chọn `varsity`, `cardigan`, `apron`, `sailor`, `runner`, `overalls`, `coat`, `casual` hoặc `gymer`. Đặt `color` và `pants` cho màu áo, quần.
- Đặt `cast: ["an", "lan"]` trong một cảnh để chỉ hiện hai vai chính đó. Bỏ trường này để giữ tất cả. Dùng `quiet: true` khi hoạt động nền ở cảnh đó làm phân tán sự chú ý.

## Dàn một phản ứng theo cụm từ

Trích đoạn cho vai `lan` và `an` đã có mặt ở cùng địa điểm. Thay từ khóa theo bản chép lời thực tế rồi chạy `camera_cues.py`. Thời gian trong `acts` tính từ đầu phim, còn thời gian trong `camera` tính từ đầu cảnh.

```json
{
  "acts": [
    {"id":"lan","t":{"cue":"đâu rồi","offset":-0.25},"gesture":"search","dur":1.7},
    {"id":"lan","t":{"cue":"đây ạ"},"lookAt":"an","mood":"curious","dur":0.35},
    {"id":"lan","t":{"cue":"cảm ơn"},"gesture":"thanks","dur":1.4}
  ]
}
```

Mỗi `gesture` chỉ đi cùng `id`, `t` và `dur` (mặc định 1 giây). Thêm một mốc riêng để chỉnh tay, nét mặt hoặc hướng nhìn. Kiểm tra cuối động tác vì tư thế cuối sẽ được giữ tới lần đổi tiếp theo.

| Động tác | Mã | Động tác | Mã |
| --- | --- | --- | --- |
| Vẫy chào | `greet` | Giật mình | `flinch` |
| Tìm đồ | `search` | Ngượng ngùng | `embarrassed` |
| Nhận ra | `notice` | Tán thành | `approve` |
| Cảm ơn | `thanks` | Thấm mệt | `tired` |
| Giải thích | `explain` | Lắng nghe | `listen` |

Chọn `lookAt` theo mã của bạn diễn hoặc `look` theo hai trục. Hướng nhìn tự động dùng độ cao mắt ước tính. Chỉnh bằng tay khi người kia ngồi, cúi hoặc khi cần nhìn vào vật. Động tác `listen` tắt nhép miệng. Đặt lại `talk: true` nếu người nghe tiếp lời.

## Bước chân, thân và bàn tay

- Chọn `standing: true` để bỏ hiệu ứng bật dậy ban đầu, kể cả khi nhân vật bắt đầu ở tư thế ngồi. Dùng `posture` với `stand`, `sit`, `bow`, `stoop`, `nod` hoặc `crouch`. Căn ghế theo hông và kiểm tra chân trụ lúc đứng lên.
- Chọn `moves[].style` là `walk`, `run` hoặc `tiptoe`. Đặt `t`, `dur`, `from` và `to` theo mẫu `wallet()`. Tăng `steps` để rút ngắn bước. Nếu đường đi dài mà lời kể đã chuyển ý, cắt sang ánh mắt người chứng kiến rồi trở lại đích đến.
- Đặt `handL` hoặc `handR` trong một mốc `acts` để đưa lòng bàn tay tới điểm tiếp xúc. `wristL` và `wristR` là góc xoay tính bằng radian. `gripL` và `gripR` nhận `relax`, `open`, `wrap`, `pinch`, `point`, `ok` hoặc mảng 5 số từ 0 đến 1, từ ngón cái tới ngón út. Giá trị lớn làm ngón co nhiều hơn.

## Trao đồ giữa hai người

Trong `wallet()`, An chạy đến, bà Lan đứng lên và nhìn vào chiếc ví. Đặt hai tay sao cho cả hai người đều với tới. Cấu hình cấp gốc cho đoạn trao ví là

```json
{
  "exchanges": [
    {"id":"purse","item":"wallet","from":"an","to":"lan","t":5.62}
  ]
}
```

Hai người phải ở cùng một điểm quay. Mặc định tay R của người bên trái trao cho tay L của người bên phải. Đặt `reverse: true` để đảo tay và phía đứng. Hỗ trợ ví `wallet` và hộp quà `parcel`. Đặt `follow: "exchange:purse"` để máy quay bám ví.

Mốc `t` là giây tuyệt đối bằng số. `start` và `end` giới hạn thời gian hiện vật, mặc định là toàn phim. Chừa ít nhất 0,51 giây ở mỗi phía của `t`. Hai tay cùng bám trong 0,24 giây ở giữa. Mỗi bàn tay chỉ tham gia một lần trao tại một thời điểm. Giữ hai vai trong khung khi đổi chủ. Luôn xem lại các ngón, mép vật và khoảng cách hai vai vì bộ khớp giới hạn tầm với và chưa tự xử lý va chạm.

## Vai phụ và kiểm tra

Với sinh hoạt nền đã bật, xem các vai ở chợ, bếp, nhà thuốc, cửa hàng, trạm xe, đường đi dạo, bãi biển, sân chơi và sân thể thao. Cảnh đọc sách dùng ba phòng nối nhau. Người và xe ở xa vẫn dùng chuyển động nền đơn giản.

Chạy từ thư mục gốc của kho mã trong môi trường Python của dự án.

```powershell
python -B papercraft/scripts/performance_demos.py
python -B -m unittest discover -s papercraft/scripts -p "test_*.py" -v
python -I papercraft/scripts/capture.py papercraft --page films/world-review-cast-wallet/index.html --out "$PWD/out/world-35/reel/wallet" --size 1080x1920 demo:timeline=12,30 --verify-frames 4
```

Đổi tên mẫu ở cả đường dẫn vào và ra, đồng thời đổi số giây trước `,30`. Các bản mẫu gồm `gym` 11,5 giây, `wallet` 12 giây, `market` 12 giây, `reader` 16 giây, `neighbours` 16 giây và `profiles` 20 giây. Lệnh trên xuất phần hình. Mẫu `gym` cần timeline X-Sport có sẵn. Xem [kiểm thử](../../scripts/test_performance.py) để biết từng phép đo. Khi duyệt hình, tắt tiếng để xem có hiểu được nguyên nhân và phản ứng rồi mở lại voice để kiểm tra đúng nhịp.
