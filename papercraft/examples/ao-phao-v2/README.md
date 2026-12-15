# Áo phao V2

Phim mẫu 44,8 giây minh họa cách dùng `handMotion`, cầm điện thoại, kẹp áo và căn động tác theo lời. Tệp `timeline.json` chứa mốc từng từ và biên độ giọng để điều khiển miệng. Bản thu và video xuất nằm ngoài kho.

Từ thư mục gốc, dùng Python trong môi trường của dự án để kiểm tra và xem thử hình.

```powershell
python -B papercraft/scripts/check.py papercraft/examples/ao-phao-v2
python -B papercraft/scripts/sheet.py papercraft/examples/ao-phao-v2/film.json --at 12.6,13.9,19.3,21.2,28.7,37.1,40.9
```

Khi thay lời, tạo lại timeline và căn lại các mốc diễn theo câu mới.
