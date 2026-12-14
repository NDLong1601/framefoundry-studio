# Phim mẫu 7.0: cốc giữ nhiệt

Phim mẫu 29 giây đi qua đủ 10 bước của skill. Dùng làm điểm xuất phát khi viết `story.json` cho sản phẩm mới.

| Tệp | Vai trò |
| --- | --- |
| `story.json` | Kịch bản dựng: bản đồ `districts`, 15 cảnh neo theo lời, biển `hook` ở 0–1,76 s, thẻ giỏ hàng trước bục |
| `film.json` | Kết quả `story.py`, không sửa tay |
| `timeline.json`, `voice.wav` | Lời thoại có mốc từng từ và biên độ giọng |
| `product.png`, `product-cut.png` | Ảnh gốc và ảnh đã tách nền |
| `pieces.js` | Đạo cụ riêng của phim (quầy cà phê, tủ lạnh, sơ đồ cách nhiệt) |
| `index.html` | Trang chạy trình dựng, chép từ `papercraft/kit/film-page.html` |

Chạy từ gốc repo:

```powershell
python -B papercraft/scripts/story.py papercraft/examples/mau-7-coc-giu-nhiet/story.json papercraft/examples/mau-7-coc-giu-nhiet/timeline.json papercraft/examples/mau-7-coc-giu-nhiet/film.json
python papercraft/scripts/validate_film.py papercraft/examples/mau-7-coc-giu-nhiet/film.json --timeline papercraft/examples/mau-7-coc-giu-nhiet/timeline.json --require-world
python -B papercraft/scripts/sign_audit.py papercraft/examples/mau-7-coc-giu-nhiet/film.json
python -B papercraft/scripts/clip_audit.py papercraft/examples/mau-7-coc-giu-nhiet/film.json
python -I papercraft/scripts/capture.py papercraft --page examples/mau-7-coc-giu-nhiet/index.html --out out/mau-review --size 540x960 hook:time=0.5 cta:time=26.8
python papercraft/scripts/fast.py papercraft/examples/mau-7-coc-giu-nhiet papercraft/examples/mau-7-coc-giu-nhiet/voice.wav out/mau.mp4 --no-paper-audio --require-world --subtitles papercraft/examples/mau-7-coc-giu-nhiet/timeline.json
```

Điểm nên chép sang phim mới:

- Cảnh đầu cận tay và cốc, biển `hook` mang cụm nhấn của bìa ("Sao vẫn chưa lạnh?").
- Mỗi cảnh neo `cue` vào cụm từ trong lời, không ghi giây tay.
- Hai lần đổi địa điểm (`at-work` tới văn phòng, `product` về nhà) mở bằng máy xa + `reveal`: nhà gấp mở, phố vẫn có người qua lại, nên phim thấy được world.
- Biển thông số (`capacity`, `warm`, `cold`) hiện lần lượt ở cùng một chỗ, không chồng nhau.
- Thẻ `cart` đặt trước mép bục (`dz` 2,9) để không bị bục che.
- Cảnh cuối quay lại quầy bếp ở đầu phim, khép vòng câu chuyện.
