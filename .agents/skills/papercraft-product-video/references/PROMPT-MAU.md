# Prompt Papercraft Product Video 7.0

Điền hai đường dẫn và gửi. Chủ đề bìa có thể để trống.

```text
$papercraft-product-video

Voice: <đường dẫn tệp voice hoặc thư mục voice>
Ảnh sản phẩm: <đường dẫn PNG đã tách nền ở độ phân giải gốc, hoặc ảnh gốc để skill tách nền>
Tên sản phẩm: <tên ngắn không dấu, ví dụ coc-giu-nhiet>
Loại bìa: <Tết, Noel, 8/3, sale 12.12… bỏ trống để tự chọn theo ngày đăng>
Bàn giao: <bìa hoặc SRT, mặc định bìa>

Dựng theo 8 bước trong SKILL.md. Mỗi tệp voice xuất một video 1080 × 1920, 30 fps và một tệp đi kèm theo lựa chọn. Cảnh đầu phải có hook trong 1,5 giây. Phim phải có cảnh thấy world (mở đầu máy xa có reveal, hoặc cảnh phố). Chạy check.py tới khi OK, xem sheet.jpg của sheet.py, rồi render cả lô một lần bằng batch.py render, không theo dõi log. Trả đúng hai đường dẫn mỗi voice.
```

Các chủ đề thường dùng: `co-ban`, `xuan`, `he`, `thu`, `dong`, `tet`, `noel`, `trung-thu`, `sale-12.12`, `black-friday` và `auto`. Xem toàn bộ bằng `python -X utf8 papercraft/scripts/cover.py --list`.

Chỉ thay bìa: gửi đường dẫn video có sẵn và loại bìa. Bìa mới tạo bằng `cover.py` và lưu cạnh video trong thư mục bản giao.

Video và bìa luôn nằm ở `output/papercraft/<ten>-NN/vNNN/`.

Thêm voice vào lô cũ: ghi `Tiếp số từ: 21` để dự án mới bắt đầu ở `<ten>-21`.
