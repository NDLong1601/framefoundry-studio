# Quy trình kiểm chứng

## Tệp và phạm vi

- Lưu mã băm, độ phân giải, thời lượng hình, số khung giải mã, fps, âm thanh và nguồn của từng bản. Khi có render.json, đối chiếu mã băm. Bản dựng thử không có nhạc gốc cần được ghi là bản hình. Không chấm âm thanh thiếu. Nếu có nhiều luồng hình, trích luồng cần xem thành bản tham chiếu riêng và ghi lại phép chuyển.
- Ưu tiên xử lý cục bộ. Không đưa video, khóa API hay voice riêng lên dịch vụ ngoài khi chưa được phép. Chế độ decompose có thể tải trọng số dù tắt mô hình đám mây. Khi cần hoàn toàn ngoại tuyến, dùng hai script đã cài đủ phụ thuộc.
- Tạo gói phân tích máy bằng lệnh dưới. Dùng thư mục mới cho từng phim. Bật OCR, nhận dạng giọng hoặc tách nguồn khi phù hợp ngôn ngữ, thiết bị và yêu cầu riêng tư. Khi có timeline gốc, ưu tiên đối chiếu chính tả và âm thanh với timeline.

```powershell
rea-video --lang en decompose a.mp4 -o raw/a --lang en --no-vlm --no-ocr --no-asr --no-speakers --no-stems
rea-video --lang en review raw/a
# Xem từng bảng hình, điền review_answers.json theo review_tasks.json
rea-video --lang en apply-review raw/a --by local-review
rea-video --lang en summary raw/a/breakdown.json
```

Giữ lại kết quả trước duyệt để phân biệt máy và người kiểm. Chỉ gắn nhãn nguồn hình cho cảnh đã kiểm. Cùng một cảnh có thể gồm nhân vật vẽ, ảnh sản phẩm thật và chữ vẽ bằng mã. Trường phân loại tự động không xác nhận nguồn AI hoặc thực quay. So mã vẽ, timeline và tệp gốc khi có. Xem thêm [repo](https://github.com/JuneYaooo/rea-video).

## Đọc số

- Mỗi khung có chỉ số từ 0. Nếu thời điểm cách đều hai khung, chọn khung sau. Mốc kết thúc của shot là biên loại trừ. CSV ghi số giây từ đầu, trung bình độ sáng, chênh lệch xám trung bình theo thang 255 và phần thay đổi theo ngưỡng thích nghi của rea-video trên ảnh thu nhỏ. Cột local_excess lấy thay đổi lớn nhất trong lưới 8 × 8 trừ trung vị lân cận khoảng ±0,2 giây, chặn dưới tại 0. Đỉnh cao có thể là chữ mới, thay sáng hay chuyển động đúng. Kiểm tra cả đoạn ít thay đổi và bất thường nhỏ trong vùng tay, nhãn, vật.
- Mốc biên tập không phải chân lý về cắt cảnh. Độ lệch marker = thời điểm đầu shot gần nhất trừ thời điểm marker. Nêu ngưỡng nếu đếm mốc gần nhau. Đừng diễn giải tỷ lệ trùng mốc thành độ chính xác. Gợi ý motion đo trên ảnh nhỏ tối đa 15 fps, có thể bỏ lọt hiện tượng một khung. Với thời gian biến thiên hoặc cảnh dài hơn 30 giây, script bỏ phần ước lượng motion. Tệp dài tiêu tốn bộ nhớ khi giữ chuỗi ảnh nhỏ. Chia đoạn và cộng bù mốc nếu cần.
- loudnorm trả độ lớn tích hợp LUFS, đỉnh thực dBTP và khoảng động LRA. Nghe trọn phim, kiểm tra tiếng động bằng tai và đối chiếu lệnh âm thanh. Đếm ứng viên âm khác với số lệnh trộn tiếng và số âm nghe ra. Không dùng chỉ số chuyển động hay âm lượng để suy ra tỷ lệ mua hàng.

## Duyệt sâu

Xem toàn bộ bảng hình, phóng lớn những chỗ cần đọc, xem cả khung trước và sau điểm chạm. Phân tích điểm neo qua cú cắt, thứ tự mắt → đầu → thân → tay, đường máy, trọng lượng, che khuất, nhận diện chất liệu và hướng sáng. Đánh dấu chữ, thời điểm, kích thước đọc và vùng bị che. Xem lại ở tốc độ thật và tốc độ chậm. Khi thiếu bằng chứng, ghi điều chưa xác nhận. Không khẳng định đã nhìn thủ công từng khung chỉ vì đã giải mã toàn bộ.

Với nguồn dựng, kiểm tra đường truyền dữ liệu, phép biến đổi và trạng thái đạo cụ. Thử thay từng tham số trên bản sao cô lập. Khi so sánh, giữ nguyên nguồn âm và thời gian nếu mục tiêu là kiểm một thay đổi. Nêu cách đo, lát cắt đã quan sát và giới hạn. Mỗi phát hiện phải dẫn tới một phương án có thể thử và tiêu chí đạt. Tách thiết kế học được khỏi nội dung, hình và nhân vật riêng của mẫu.
