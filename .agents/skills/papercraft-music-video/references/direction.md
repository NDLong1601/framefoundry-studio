# Dàn cảnh và nối động tác

Các thời gian bên dưới là giây từ đầu cảnh, riêng phụ đề lấy giây từ đầu phim. Các hàm hỗ trợ ở [direction.py](../scripts/direction.py).

## 1. Chọn động từ trong lời

Ghi một hàng cho mỗi ý. Chọn khung lấy đà, khung chạm, kết quả nhìn thấy trên vật và phản ứng của người kia. Đặt khung chạm theo từ được nhấn. Khi lời là ẩn dụ, dùng một thao tác có tác động nhìn thấy. Ví dụ người cầm đèn dẫn tia qua từng phòng, để lộ người trong nhà đang vẫy tay. Chiếu cảnh không tiếng và thử thuật lại ai làm gì.

## 2. Nối động tác

Giữ cùng thiết kế, chốt và số lớp cho đạo cụ trước và sau điểm cắt. Dùng `place_group(layers, origin, destination, scale)` để đổi cỡ nhóm quanh điểm trụ. Hàm thay đổi dữ liệu tại chỗ, tự đổi cả gốc và các khóa nhưng để nguyên tọa độ ghim tương đối. Nhân kích thước dải vải rời theo cùng hệ số. Xem [khớp và khăn](acting.md) cho chuyển động cơ bản.

Để chuyển từ khăn tự do sang tiếp xúc, dùng cùng id và cùng đường gió trên hai cảnh. Gió âm đẩy khăn sang phải. Ví dụ dưới mô tả cảnh sau một cảnh dài đúng 3 giây ở 30 fps. Pha 2,966667 lấy từ khung cuối đã vẽ. Khi mốc cắt nằm giữa hai khung, trừ thêm thời gian cục bộ của khung đầu cảnh mới. Khoảng catch bằng 0 phải bao gồm khung đầu tiên đó.

```json
{
  "handoffs":[{"id":"wool","garment":"collar","px":5}],
  "ribbons":[{
    "id":"wool","start":["collar",0.1,0.54],"before":"collar",
    "wind":[[0,1],[2.5,0.1],[3.3,-0.9]],"phase":2.966667,
    "length":0.24,"width":0.04,
    "end":{"keys":[[0,["head",0.28,0.73]],[0.8,["head",0.28,0.73]],[1.2,["other",0.25,0.5]]]},
    "catch":[[0,0],[0.05,0],[0.47,1]],"sag":[[0,0.01],[0.4,-0.03],[1.3,0.08]],"tuck":1.1
  }]
}
```

catch trộn đường vải tự do với đường võng giữa hai chốt. tuck là lúc giấu tua vào cổ áo. Giữ cự ly phù hợp độ dài vải để tránh cảm giác cao su. Đây là chuyển động do người dựng điều khiển.

## 3. Diễn xuất

Cho mắt đi trước đầu và thân. Thử chuỗi listen → yawn → mischief → shy → laugh cho một cái ngáp giả vờ. Giữ tư thế đủ lâu để đọc được câu đùa. Cho người đối diện đáp lại lệch nhịp. Đặt máy đủ xa để thấy bàn tay lúc vươn vai và đủ gần để thấy hướng mắt lúc nhân vật tiến sát.

## 4. Tiếp xúc

Đặt điểm cầm trên ngón hoặc lòng bàn tay. Dùng grasp để vật đi cùng tay. Khi tay thả ra, tiếp tục chuyển động của vật riêng, hoặc dùng khóa dịch trên lớp con tại chỗ buông. Giới hạn match đến trước lúc buông. Đặt cẳng tay nối thân hoặc kéo ra ngoài khung, soát đoạn tay qua mép. Đặt lớp che đúng thứ tự khi người sau choàng tay qua người trước.

## 5. Hiệu ứng có nguyên nhân

```json
{
  "beams":[{"source":["lamp",0.5,0.55],"path":[[0,0.2,0.5],[0.9,0.75,0.42]],"power":[[0,0],[0.4,0.9]],"radius":0.13}],
  "freeze":[1.16,1.78]
}
```

Mỗi hàng path là giây, x và y đích trong sân khấu chuẩn hóa. Đèn theo chốt nguồn, chiếu ngay sau lớp đó. Power từ 0 đến 1. Radius theo chiều ngang phim. Vẽ lớp tối từng phòng trước nguồn rồi giảm opacity khi đốm sáng tới.

freeze dừng thời gian nhân vật, camera, hạt và vải. Khi hết khoảng dừng, thời gian tiếp tục từ tư thế đang giữ. Phụ đề theo nhạc. Đặt `"realtime":true` trên lớp độc lập như vết nứt hoặc ánh lóe để tiếp tục trong lúc đóng băng. Đừng dùng lớp này làm cha của khớp đang dừng.

## 6. Màu kể chuyện

Chọn hai trạng thái ánh sáng và mốc chuyển có động cơ. Dùng một lớp giấy xanh đậm sau nhân vật, giảm opacity theo nhịp mây tan rồi nâng quầng sáng ấm. Giữ da và quần áo đúng màu gốc. Kiểm từng vùng mắt, tóc, bàn tay ở cỡ xem điện thoại.

## 7. Chữ

Phụ đề ink có font_scale theo chiều ngang khung, từ 0,05 đến 0,11 và outline từ 0 đến 0,02, tối thiểu hai pixel viền khi vẽ. Thử 0,088 và 0,00265. Ngắt dòng theo nghĩa, giữ nguyên chữ và mốc từng từ. Dùng `aside(font_path, text, size=44)` để tạo ảnh RGBA lời phụ riêng có đuôi chỉ người nói. Bảo đảm thoại tự viết không bị hiểu là lời hát. Không che mặt hoặc lấn vùng phụ đề.

## 8. Kiểm trước giao

Chạy audit và preview --cuts. Mỗi handoff cần một dải tự do cùng id trong cả hai cảnh. Kiểm tra chốt gốc, vectơ đến đầu vải và bề rộng sau khi chuẩn hóa theo chiều rộng cổ áo. Ngưỡng px ở sân khấu 1080 trước camera. Kiểm thêm bằng mắt vị trí trên màn hình, lớp che và động tác của hai người. Đo riêng tối thiểu một mẫu trước, đúng và sau điểm chạm. So sánh luồng âm với bản cần giữ, xem hình và nghe cả tiếng sau câu hát cuối.
