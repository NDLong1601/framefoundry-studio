# film.json kiểu V2 (phim cũ)

Chỉ dùng khi sửa hoặc render lại phim cũ không có `world`. Phim mới viết `story.json` theo SKILL.md và kiểm bằng `--require-world`. Bỏ `--require-world` khi render phim V2.

## Trường chính

- **timeline**: đường dẫn tương đối tới `timeline.json` (ví dụ `"timeline.json"` cạnh phim, hoặc `"../../../projects/papercraft/<ten>/timeline.json"`) để nhân vật nhép miệng theo biên độ giọng `env`.
- **duration**: độ dài phim, khớp `timeline.duration` trong 0,6 s (`validate_film` báo lỗi khi lệch với `--require-world`).
- **product**: `{ "image": "product-cut.png" }`.
- **stations**: 3–5 sân khấu cách nhau từ 26 đơn vị, `"time": "day" | "night"`. Các `kind`: `gym`, `date`/`street`, `workbench`/`closeup`, `hero`/`stage`, `room`/`bedroom`/`clinic`/`bathroom`/`pool`/`meadow`.
- **props**: đặt theo `at` + `dx`, `dz`, tùy chọn `dy` (ví dụ `dy: 1.68` khi đứng trên `pedestal`).
  - Nhân vật `girl`, `boy`: `role` (`gymer`, `casual`, `date`, `doctor`), `mood` (`happy`, `sad`, `pain`, `shock`, `shy`, `oily`, `glow`), `pose` (`idle`, `talk`, `lift`, `inspectHand`, `reachR`, `reachL`, `recoil`, `shy`, `presentR`, `presentL`, `cheer`, `flex`, `pointDown`), `gloves`, `holdL`/`holdR`.
  - Cơ chế: `pedestal`, `gateBox` (`openAt`), `barbell`, `pullupBar`, `callusHand` (`mode: callus | blister`), `scourPad`, `scrubBrush`, `cushionStack`, `stretchRig`, `crossOut`.
  - Biển: `banner`/`label` (`"Dòng 1|Dòng 2"`), `badge` (`stick: false`), `cart` (`stick: false, pointer: "downLeft"`).
  - Khác: `product` (`image` riêng), `sun`, `moon`, `sparkle`, `bubble`, `foam`, `dirt`, `drop`, `heart`, `house`.
- **acts**: `[{ "id": "boyDate", "t": 6.8, "pose": "recoil", "mood": "shock", "dur": 0.25 }]` đổi tư thế và biểu cảm giữa cảnh.
- **wipes**: `[{ "t": 5.2, "dur": 0.55, "dir": 1 }]` rèm giấy quét ngang khi chuyển chương.
- **atmosphere**: `{ "moteCount": 48, "moteGlow": 1.2, "fallers": true, "fallerCut": "petal" }`.
- **bursts**: `[{ "t": 16.0, "at": "hero", "dy": 3.8, "count": 40 }]` pháo giấy khi mở hộp hoặc bật ưu đãi.
- **cover**: như phim mới (`title` hai dòng, `sub`, `theme`, `style: "chibi"`, `bg_t` giây lấy nền).

## shots không có camera

- Nối kín từ `0` tới `duration`, mỗi cảnh 1,8–3,8 s.
- `pitch` 18–27°, `azim` tới ±0,48. `dist` dưới 13 là quá chặt cho 9:16.
- `"punch": 2.2` ở đầu cảnh hook hay ra mắt sản phẩm; `"shake": 0.45, "shakeAt": <giây>` khi giật mình hay va chạm.
- `"mood": "dayBright" | "benchDay" | "heroBright" | "warmGolden" | "cozyNight"`.
- Biển chữ đặt phía sau cao (`dz` -3,8 đến -5,8, `high` 4,6 đến 5,6) trên trục `target.x` để không tràn mép.

Phim V2 vẫn qua `sign_audit.py` và các quy tắc biển chữ, phụ đề, chính sách trong SKILL.md.
