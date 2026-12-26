# Bàn chải chân mèo · V10.3.0

Mẫu mã cảnh cho một bản thu 17,25 giây. [beats.js](beats.js) tìm thời điểm của từng cụm từ trong `words.js` do `film.py new` tạo. [blocking.js](blocking.js) dùng các mốc này để điều khiển hướng nhìn, đường đi và điểm chạm. [story.js](story.js) ghép chuyển động với phòng tắm, góc máy và lời trên màn hình.

- Nhấc vỉ khỏi móc, tách vỏ rồi xoay đầu chải. [detail.js](detail.js) chuyển từ ảnh minh họa có nhãn sang vùng phóng từ ảnh shop.
- Thử bàn chải với cốc mèo trên kệ. Tay phải lấy điện thoại. Tay trái đặt bàn chải vào cốc trước khi chạm giỏ.
- Hai khuỷu hướng xuống khi mở vỉ. Khi xoay bàn chải, bắp tay giữ gần thân. Soát khung 112, 120 và 132 ở tốc độ 30 hình/giây. Xem cả điểm tiếp xúc với miệng cốc và điện thoại sau khi di chuyển.
- [peach.js](peach.js) vẽ màn hình chọn màu và kiểm tra số cây. [cues.py](cues.py) đặt tiếng động theo thao tác.

Mẫu chỉ lưu mã nguồn. Thư viện gốc nằm trong `film/lib`. Dự án dùng tạo hình `nu-o-nha`, các ảnh `hong`, `xanh`, `vang` và ảnh minh họa `chan-meo`. [cover.patch](cover.patch) ghi phần thay đổi so với `film/lib/cover.js` cho bìa riêng của phim. Chỉ áp dụng vào bản sao trong dự án.

Với bản thu khác, lấy lại mốc từ giọng mới và dựng lại hành động cho đúng nội dung.
