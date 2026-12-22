# Biên tập phim giải thích

## Kiểm soát bằng chứng

Dùng ít lớp nhất đủ để trả lời câu hỏi. Ảnh của người dùng cho biết phần nhìn thấy trên sản phẩm. Lời đọc xác định câu chuyện, không tự xác nhận hiệu quả, giá, bảo hành hoặc cơ chế khoa học. Kiểm tra nguồn phù hợp trước khi nêu một kiến thức chuyên môn mới. Khi thiếu bằng chứng, giữ ở mức thao tác hoặc sơ đồ minh họa. Không dùng hình ảnh mô phỏng thay cho bằng chứng thử nghiệm.

Mỗi cảnh có at, view, focus, change và basis. Ghi source với nguồn thật cho source, quote, seller. Đặt observed thành true khi dùng cận ảnh hay mặt cắt có tư liệu trực tiếp đã đối chiếu. Sơ đồ do ta tự dựng dùng model, kể cả khi hình rất giống thật. Tên có sẵn trong scripts/sequence.py.

| basis | Sử dụng |
| --- | --- |
| review | Còn thiếu quyết định, chỉ dùng xem nháp |
| model | Vật thể tự vẽ, hạt, bề mặt phóng đại hoặc mô hình cắt lớp |
| hypothesis | Giả định, ví dụ diễn biến nếu chọn phương án khác |
| source | Ảnh hoặc video gốc có thể quan sát trực tiếp, ghi định danh nguồn |
| quote | Giá, số lượng hay thông tin được đọc, ghi đoạn lời và thời điểm cần xác minh |
| seller | Chỉ dẫn quy về người bán, ghi nguồn |

Khi cùng lúc có mô phỏng và lời khuyên, dùng model và lưu nguồn trong kịch bản. Phân loại chứng cứ chỉ phục vụ biên tập và báo cáo. Không vẽ thẻ nguồn, mô phỏng, giả định hay bản nháp lên phim. Từ khóa gợi ý view có thể sai. Chọn thủ công giữa problem, locate, action, macro, section, compare, context, caution, pack, offer, result theo ý nghĩa. Chia câu tránh ngắt phủ định hoặc số tiền.

## Định hướng tái sử dụng

Sau new, giữ khóa version, tail, cover, music. Thêm mốc vào anchors bằng cụm duy nhất trong words. Chỉ số nguyên đếm từ 0 vẫn dùng được. Câu mẫu giả sử từ đầu tiên là “Ở”.

```json
{
  "anchors":{"intro":"Ở mép","press":"Khi ấn"},
  "captions":[["intro","Ở mép có một khe nhỏ."],["press","Khi ấn, hai mép chạm nhau."]],
  "scenes":[
    {"at":"intro","view":"locate","focus":"Khe","change":"Máy tiến sát mép","basis":"model"},
    {"at":"press","view":"section","focus":"Hai mép","change":"Khoảng hở thu lại","basis":"model"}
  ],
  "cues":[["press","click",0.12,0.9]]
}
```

- Cảnh và phụ đề có thể có nhịp khác nhau. Cả hai mở ở từ 0. review là danh sách giây để soi. Bỏ khóa để tự chọn giữa mỗi cảnh. Trên khung 1080 × 1920, phụ đề một dòng có tâm (540, 1459), chiều rộng tối đa 684 px tính cả nền. Câu dài được chia thành các cụm lần lượt theo mốc từ. Giá trị captionY nhỏ hơn có thể nâng phụ đề khi cần chừa chỗ cho giao diện cửa hàng. Kiểm tra lại trong bản xem trước TikTok với phần mô tả và giỏ hàng thực tế. Chỉ dùng một dòng phụ đề trong vùng này. Không đặt dòng chú thích thứ hai phía trên. Giữ nguyên nội dung nguồn trong lời thoại và phụ đề nếu người đọc có nói.
- story.js xuất build({q,img,photos,plan,words,at,active,width}) trả về hàm nhận {t,s,age,u,cover,clean}. s là cảnh hiện hành, age tính bằng giây, u từ 0 đến 1. at('press') trả thời điểm tuyệt đối. Dùng thời gian này cho cả máy quay và vật thay đổi. Đặt lớp nền, lớp phía sau, đối tượng, phần che ở phía trước, rồi hiệu ứng. Khi clean, ẩn thẻ và ưu tiên hình chuyển động thực. Vẽ bìa ở mốc cover và kiểm tra co nhỏ.
- img là PNG đã tách nền. Muốn thêm ảnh, đặt tên ASCII trong thư mục dự án và khai báo photo trên cảnh, dùng photos[s.photo]. Ưu tiên ảnh thật khi mô tả nhãn và hình dáng. Với minh họa phóng đại, tránh thước đo, hệ số phóng đại, lớp cấu tạo hay kết quả định lượng suy diễn.
- lab.js cung cấp group(q,x,y,scale,draw,rotation), lens(q,x,y,r,draw,color) với gốc cục bộ ở tâm kính, section(q,edge,depth,draw) cắt lớp theo dãy [x,y], leader(q,point,labelPoint,text,age,color,size), photo(q,img,x,y,height,angle) lấy cạnh đáy làm mốc và các hàm vẽ cơ bản. Tính điểm từ biến đổi của vật. Giữ mục tiêu trong vòng khi máy di chuyển. Khi lớp trên bị lấy đi, thay đổi đúng vùng dụng cụ đã chạm và tránh nhảy hình giữa các góc.
- Âm thanh cues gồm [mốc, tên, lệch giây, hệ số]. Hai tham số cuối có thể bỏ. Dùng lens, scan, ping cho đổi cỡ cảnh, quét, xác định điểm. Dùng rub, spray, wipe, drip, fizz, cloth, splash, step, tap, tick, snap, pressure, reverse, spark, click theo hành động. Xem scripts/sound.py để chọn thêm. music.track nhận energetic hoặc melodic, music.db tính theo dB. Có thể thay music bằng {"bpm":104,"gain":0.12} cho nhạc tổng hợp.
- Tua từ nhiều điểm. Xem thay đổi có diễn ra trước khi thao tác bắt đầu không, bề mặt có còn đúng phía, nguồn được ghi tại thời điểm mô tả không. Không dùng riêng điểm âm lượng hay mã kiểm tra tệp để kết luận nội dung đúng. Với phim bị từ chối xuất, sửa nguyên nhân trong nguồn rồi dùng --out mới.
