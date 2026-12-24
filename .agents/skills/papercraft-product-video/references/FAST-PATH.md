# Chạy lẻ từng lệnh

`batch.py render` đã gói đủ chuỗi dưới đây. Dùng các lệnh lẻ khi render lại một phim, thử nhạc hay sửa một bước. `F` = `papercraft/films/<ten>`, `J` = `projects/papercraft/<ten>`, `R` = `F/frames/render-<ma>` (thư mục tạm riêng cho lượt dựng).

```powershell
$env:PYTHONUTF8 = '1'
python papercraft/scripts/validate_film.py F/film.json --timeline J/timeline.json --require-world
python papercraft/scripts/fast.py F J/voice.wav R/film.mp4 --no-paper-audio --require-world --subtitles J/timeline.json
python papercraft/scripts/sfx.py F/film.json R/film.mp4 R/sfx.mp4
python papercraft/scripts/music.py R/sfx.mp4 R/video-giay-nhac.mp4
python papercraft/scripts/deliver.py F/film.json R/video-giay-nhac.mp4 J/timeline.json --clean-render
```

## Tùy chọn hay dùng

- `fast.py --size 1080x1920`: render 1080p gốc trên CPU. Mặc định 1080p khi có GPU (Windows, macOS, Linux có `nvidia-smi`), 720p rồi phóng lanczos khi không có.
- Trên Windows, Chromium ưu tiên GPU hiệu năng cao khi chụp và render. Có thể chọn adapter cụ thể bằng biến môi trường `PAPERCRAFT_ADAPTER_LUID` nếu cần.
- `fast.py --fps 15`: kiểu stop-motion, nhanh gấp đôi.
- `fast.py --jobs N` (hoặc `batch.py render --jobs N`): số đoạn render song song, mặc định 3 khi có GPU, 4 trên CPU. GPU mạnh thử 4–5 và so thời gian trong `J/batch.log`; tăng quá mức GPU chịu được sẽ chậm lại.
- `check.py <ten> --serial`: chạy audit lần lượt khi máy báo hết thời gian chờ. `sheet.py <ten> --max 12 --at 3.2`: thêm khung vào ảnh xem thử.
- `fast.py --subtitle-args "--y 0.74"`: nâng dải phụ đề khi bố cục đăng che chữ.
- `music.py --db -14`: nhạc nhỏ hơn. `--music <tệp>` đổi nhạc. `--no-music`: chỉ chuẩn hoá âm lượng về -14 LUFS.
- `deliver.py --srt`: giao `subtitles.srt` thay bìa. `--cover <ma>` (hoặc `--theme`): đổi loại bìa. `--date YYYY-MM-DD`: ngày đăng cho `auto`.
- Phim V2 cũ cần tiếng giấy tự động: bỏ `--no-paper-audio` và `--require-world`, chạy `sfx.py --design legacy`.

## Trung gian và chất lượng

- `fast.py` ghi hình H.264 CRF 18 và voice ALAC. `sfx.py` giữ ALAC. Chỉ `music.py` nén AAC 192k một lần, sau loudnorm hai lượt (-14 LUFS, -1,5 dBTP).
- `deliver.py` giao vào `output/papercraft/<ten>/vNNN/`. Thêm một thư mục ở cuối lệnh khi chỉ muốn thử, lúc đó tệp tên `video-giay.mp4`, `anh-bia.jpg` và không vào thư viện.
- `deliver.py` kiểm độ dài MP4 so với timeline (lệch quá 0,6 s là lỗi) và chuyển âm thanh sang AAC nếu đầu vào còn ALAC.
- `--clean-render` chỉ xoá thư mục `frames/render-*` cạnh `film.json` sau khi giao thành công. Lượt lỗi giữ tệp tạm để xem.

## Lỗi thường gặp

| Báo lỗi | Cách sửa |
| --- | --- |
| `new films need world.layout="districts"` | Chạy `world_plan.py`, chép `world` và `stations` vào `story.json`, biên dịch lại |
| `duration … differs from timeline` | `story.json` dùng timeline khác voice: chạy lại `story.py` với `J/timeline.json` |
| `batch: the voices no longer match` | Thư mục voice đã đổi: dùng `--name` hoặc `--start` khác, hay chuyển dự án cũ đi |
| `sign_audit`: `covered` | Đưa biển ra trước vật che (`dz`), nâng `dy`/`high`, hoặc đổi góc máy cảnh đó |
| `sign_audit`: `px tall, needs` | Tăng `w`/`h`/`scale` hoặc đưa máy lại gần |
| `world: no shot shows the world` | Cảnh đầu tiên tới địa điểm mới sau hook: thêm khoá máy xa (`dist` 42–50) ở `t` 0 + `"reveal": 1.1` + `"quiet": false`, hoặc chèn cảnh `plaza`/`street` 1,5–2 s |
| `clip_audit`: `body` | Tay ôm sát người quá lâu: đổi `handL`/`handR` ra trước (`z` ≥ 0,45) hoặc đổi pose |
| `clip_audit`: `actor`, `head` | Hai nhân vật quá gần: giãn `dx` tới ≥ 2,6, nhóm ba người cách đều 2,6–2,8 |
| `clip_audit`: `prop … in <vật>` | Người đứng trong bàn ghế, tường của world hay đạo cụ: dời `dx`/`dz` ra khỏi vật đó |
| `cannot remove the background` | Cài `rembg`, hoặc chỉ định PNG đã tách nền ở độ phân giải gốc qua `--image` khi chạy `batch.py prep` |
| Trang trắng khi xem thử | Kiểm `F/index.html` (chép từ `papercraft/kit/film-page.html`) và đường dẫn `--page` tính từ `papercraft/` |

## Cài môi trường lần đầu

Repo `NDLong1601/framefoundry-studio`. Chạy mọi lệnh từ gốc checkout. Cần `ffmpeg` và `ffprobe` trong PATH.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install sherpa-onnx numpy playwright pillow rembg
.\.venv\Scripts\python.exe -m playwright install chromium
$env:PYTHONUTF8 = '1'
```

Dùng Python của `.venv` cho mọi lệnh dưới đây. Trên Linux không GPU, script tự bật SwiftShader (`render_env.py`).

## Chủ đề bìa và đổi bìa

- `deliver.py` gọi `cover.py`: bìa Chibi trong khung `bia-mua`, chữ nằm trong vùng 3:4 (`y` 240–1680). Giữ `cover.style: "chibi"`.
- `cover.title` = `"dòng dẫn\ncụm nhấn"`, `cover.sub` = tên sản phẩm, `cover.theme` = mã chủ đề hoặc `auto`. Xem mã bằng `python papercraft/scripts/cover.py --list`.
- `deliver.py` cảnh báo khi tiêu đề nhắc một ngày lễ khác chủ đề bìa. Bìa Noel luôn đặt nhân vật bên trái. Bìa `tet` là mẫu Tết chung (không theo năm hay con giáp): đèn lồng, băng rôn chúc mừng năm mới, mai đào, câu đối, sản phẩm bung ra từ bao lì xì, cô bé áo đỏ bên trái. Các lớp hình ở `assets/bia-mua/tet/showcase/`, vẽ lại bằng `tet_assets.py`. Sản phẩm dài (rộng gấp 1,5 lần cao trở lên) được phóng to riêng.
- Chỉ thay bìa: `python papercraft/scripts/cover.py <video.mp4> <anh-bia.jpg> --t <giay> --title "<dẫn>\n<nhấn>" --sub "<ten sp>" --theme <ma> --product F/product-cut.png`
