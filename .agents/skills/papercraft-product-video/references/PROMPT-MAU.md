# Prompt Papercraft Product Video 7.0

Điền hai đường dẫn và gửi. Case MUA có thể để trống.

```text
$papercraft-product-video

Voice: <đường dẫn tệp voice hoặc thư mục voice>
Ảnh sản phẩm: <đường dẫn tệp ảnh hoặc thư mục ảnh cùng sản phẩm>
Case MUA: <mã chủ đề bìa, tùy chọn>

Dựng theo quy trình 7.0 trong SKILL.md. Mỗi tệp voice xuất một video 1080 × 1920, 30 fps và một bìa Chibi. Mỗi video có bản đồ và góc máy bám lời kể. Nếu Case MUA để trống, dùng auto theo ngày ở Việt Nam.

Kiểm tra film.json bằng validate_film.py --require-world trước khi dựng. Khi dùng fast.py, truyền --require-world. Gọi deliver.py với ba đường dẫn đầu vào để xuất từng cặp video-giay.mp4 và anh-bia.jpg vào out/video-giay/<ten>/ trong repo. Dùng đường dẫn kết quả do deliver.py in ra, gồm hậu tố khi trùng tên. Trả link video và bìa cho từng voice.
```

Các chủ đề thường dùng gồm `co-ban`, `xuan`, `he`, `thu`, `dong`, `tet`, `noel`, `trung-thu`, `sale-12.12` và `auto`. Xem toàn bộ mã bằng `python -X utf8 papercraft/scripts/cover.py --list`.

Nếu chỉ thay bìa, chỉ định video có sẵn và Case MUA. Tạo bìa Chibi từ MP4 bằng cover.py.
