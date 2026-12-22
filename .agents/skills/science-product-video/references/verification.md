# Đánh giá phim đã xuất trong V4

## Chọn phương pháp theo nội dung

1. Tách giả định khỏi hiện tại và hành động chính khỏi lời nhắc. Ghi điều gì thay đổi, phải nhìn thấy ở đâu, điều gì làm nó thay đổi. Với cảnh cầm nắm, mặt, khuỷu và tay cùng hướng tới một điểm trên vật. Khi nhấc vật, giữ điểm nắm và cho thấy khoảng trống còn lại. Khi chuyển cỡ cảnh, đổi nền quanh một điểm có thật trên vật.
2. Vẽ độ dày, vùng sáng và bóng tiếp xúc trước khi thêm hạt. Vật được nhấc phải rời bóng. Hướng bọt, sợi và dấu trên khăn cần phụ thuộc hướng tác động. Dùng cùng mẫu vật liệu ở cảnh thường và kính phóng đại. Ghi rõ khi chất liệu, cơ chế và kết quả chỉ là hình minh họa.
3. Với một cảnh có tiếp xúc, xác định những điểm phải chạm trong hệ tọa độ vật. Trong assets/surface.js, sweep(points,begin,end,pose,hz) lấy mẫu theo giây. Mỗi điểm là [x,y,bán kính,nhóm]. Hàm pose trả active, tips là danh sách [x,y] và radius là bán kính của đầu chạm. Giữ đúng thứ tự và số đầu trên cả đường. Dùng chính tips để vẽ đầu nét sau khi uốn. Quét đoạn từ mẫu trước đến mẫu sau, ngắt khi nhấc dụng cụ. Nếu vật biến dạng lớn cần cập nhật cả tọa độ điểm đích. Dùng sự kiện đầu tiên để đặt âm và kiểm tra độ trễ thực của bộ trộn. Tránh gắn nhiều âm giống nhau vào một điểm chạm.
4. Lấy một đoạn có đủ trước, trong và sau hành động. Đặt giới hạn cần thấy kết quả trước khi thử. Render bản có chữ và bản clean riêng. Khung đầu của --window là ceil(30 × đầu), biên sau bị loại trừ. Kiểm tra trên video giải mã, nhất là sáu khung quanh mốc. Với kiểm tra mù, bỏ âm thanh khi chiếu. Clean của studio chỉ ẩn chữ. Ví dụ tạo bản phát không âm bằng ffmpeg -i thu/science.mp4 -an -c:v copy mu.mp4 sau khi xuất thu với --clean.
5. Kiểm tra chính, đối chứng sai và xem bằng mắt là ba việc riêng biệt. Khi sửa nguồn, dùng tên --out mới. So phim thử và bản đầy đủ ở cùng khung. Băm nguồn và trace cần khớp, còn điểm ảnh có thể khác nhẹ do nén. Không công bố hiểu đúng, độ sạch thực hay khả năng mua hàng từ phép đo hình học.

## Cấu hình mẫu phủ, chà, lau

Dùng scripts/verify_surface.py cho chuỗi ba công đoạn với bùn nâu, bọt trắng xanh, đầu chải vàng và khăn xanh ngọc. Cần OpenCV, NumPy. Một plan có thể thêm trường sau khi đã chuẩn bị bộ vẽ và dữ liệu đo.

```json
{"proof":{"start":291,"last":517,"groups":2,"points":98,"hold":[488,500],"fraction":0.90,"close_scale":2.48,"brush_frames":28,"samples":{"mud":375,"foam":409}}}
```

Đây là quy ước cho một loại cảnh, không phải mặc định của mọi sản phẩm. start, last và hai đầu hold là chỉ số khung gốc, bao gồm cả hai đầu. Trong mỗi khung [start,last], gọi q.record một lần với kind là surface. Các trường cần có:

- frame, k, origin, targets và projected. k là hệ số phóng, origin là gốc sau phép chiếu. targets lấy từ máy quay. projected lấy từ screen trong ngữ cảnh vẽ. Mô hình hiện kiểm phép tịnh tiến và phóng đều trên khung thiết kế rộng 1080.
- points và jets ở khung đầu. Mỗi jet có x,y và land tính bằng giây. Dùng cùng đích khi vẽ đường tia và kích hoạt bọt. washed, rubbed, removed là ba danh sách chỉ số tích lũy. remaining đếm theo nhóm. tips và edge ở mỗi khung chứa các mẫu sweep của lông và khăn trong (t−1/30,t], mỗi mẫu gồm time, tips, r.
- head là [x,y,k] tại vùng màu gỗ. expected và drawn là danh sách điểm cuối theo phép chiếu và theo ngữ cảnh thật của lệnh vẽ. stripe lấy trên nét lông gần đầu. fabric là [x,y,k] ở giữa khăn. Đặt null khi không tiếp xúc.
- plates chứa một kết quả patch(q,x,y,w,h) cho mỗi nhóm trong khoảng giữ cận. Lấy từ vật sạch trước khi vẽ bẩn, dụng cụ, vùng sáng và chữ. Dùng vùng phủ cả vết. Không lấy tham chiếu sau khi đã vẽ các lớp che. Mỗi mảng điểm ảnh được lấy mẫu 22 × 12. Ô đạt khi trung bình sai số tuyệt đối ba kênh dưới 32/255. Tỉ lệ đạt so với bề mặt tham chiếu là chỉ dấu nhận diện, không phải diện tích vật lý không bị che.
- verify_surface đọc cả MP4 và trace, kiểm mã băm, tính lại vùng quét, đo màu ở điểm chạm và so bản sạch. Khi chạy render với đoạn bao phủ đầy đủ và proof đã khai báo, studio chạy phép thử sau khi mã hóa. Có render.json chưa đảm bảo đã qua kiểm tra. Cần lệnh thoát thành công, surface.json cùng mã băm phim và duyệt trực quan. Kiểm tra lại bằng verify_surface.py trên thư mục bản xuất. Phải chạy thêm tests/faults.py ở cả đoạn thử và phim chính khi dùng cấu hình này. Nó kiểm độ tương phản và số vạch sáng tối trên đường ngang qua lông ở từng khung có bàn chải tì, sau đó chạy đối chứng trên dữ liệu và khung giải mã trong bộ nhớ. Chỉ gọi visible hoặc verify_surface có thể bỏ lọt khối màu giả dụng cụ. Đọc texture-test.json và faults.json cùng với surface.json. Vạch sáng tối chỉ là dấu hiệu cấu trúc, không xác nhận hình dáng hay giải phẫu một cách tổng quát. Không sửa phim gốc.
- Với vật liệu, dụng cụ hay thứ tự khác, xây dựng tiêu chí riêng, lấy mẫu thực để chọn ngưỡng trước khi duyệt và thử phản ví dụ. Không dùng màu gỗ để nhận diện mọi bàn chải. Không có proof hoặc đoạn thử chỉ bao phủ một phần phải ghi rõ phần chưa kiểm. Cảnh khác không cần khai báo proof để render bình thường.

## Điều kiện đề nghị

Kiểm tra lệch không quá 8 px giữa các lớp, không đổi trạng thái trước khi chạm và ít nhất 12 khung liên tiếp đủ cả hai vùng. Cỡ cận thay đổi dưới 3%, mỗi mảng tham chiếu khớp ít nhất 90% số ô. Tạo các tình huống thiếu dụng cụ, trượt điểm chạm, che lông, thay bằng khối đồng màu, che kết quả và xóa dữ liệu một vùng. Yêu cầu từng phép thử báo đúng lỗi. Nếu có người xem độc lập, thử không gợi ý một lần ở tốc độ thật trước khi giải thích. Tách quan sát bên ngoài với kiểm tra tự động.
