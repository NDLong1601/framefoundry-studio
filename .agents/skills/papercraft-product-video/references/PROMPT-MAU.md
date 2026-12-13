# Prompt Papercraft Product Video 7.0

Điền hai đường dẫn và gửi. Case MUA có thể để trống.

```text
$papercraft-product-video

Voice: <đường dẫn tệp voice hoặc thư mục voice>
Ảnh sản phẩm: <đường dẫn tệp ảnh hoặc thư mục ảnh cùng sản phẩm>
Case MUA: <mã chủ đề bìa, tùy chọn>
Bàn giao: <bìa hoặc SRT, mặc định bìa>

Dựng theo quy trình 7.0 trong SKILL.md. Mỗi tệp voice xuất một video 1080 × 1920, 30 fps và một tệp đi kèm theo lựa chọn. Mỗi video có bản đồ và góc máy bám lời kể. Nếu Case MUA để trống, dùng auto theo ngày ở Việt Nam.

Kiểm tra film.json bằng validate_film.py --require-world trước khi dựng. Khi dùng fast.py, truyền --require-world. Gọi deliver.py --clean-render để giao MP4 và bìa trong projects/<ten>/outputs/. Nếu chọn SRT, thêm --srt. Dùng đường dẫn do script in ra và trả đúng hai liên kết mỗi voice.
```

Các chủ đề thường dùng gồm `co-ban`, `xuan`, `he`, `thu`, `dong`, `tet`, `noel`, `trung-thu`, `sale-12.12` và `auto`. Xem toàn bộ mã bằng `python -X utf8 papercraft/scripts/cover.py --list`.

Nếu chỉ thay bìa, chỉ định video có sẵn và Case MUA. Tạo bìa Chibi từ MP4 bằng cover.py và lưu cạnh video trong thư mục bản giao.
