# Khớp, nét mặt và kiểm tra chuyển động

Dùng các lớp PNG riêng cho thân, đầu, cánh tay, cẳng tay, bàn tay, đùi, cẳng chân và giày. Giữ một phần giấy chồng ở mỗi khớp để khi gập không hở nền. Các hàm trong [puppet.py](../scripts/puppet.py) tạo dữ liệu lớp để ghi vào music-video.json. Tất cả trường dưới đây dùng được trực tiếp trong JSON.

## Chuyển động

- Đặt mỗi lớp một `id` riêng trong cảnh. Đặt `pivot` của lớp con tại đầu khớp gần thân. `attach: ["id-cha",u,v]` ghim pivot vào ảnh cha, với u và v là phần chiều ngang và dọc tính từ góc trên trái. `angle` tương đối theo cha. Dùng `follow: false` cho vật thả thẳng như đèn lồng. Phần thay đổi x,y so với tư thế đầu là độ dịch theo trục của ảnh cha. Độ phóng và độ mờ nhân theo chuỗi. Thứ tự vẽ theo danh sách lớp.
- Dùng `limb` nối vai → khuỷu → cổ tay hoặc hông → gối → cổ chân. Tạo bước bằng cách chuyển trọng tâm sang chân trụ, nhấc gối chân kia, đưa gót ra trước rồi đặt xuống. Đánh tay đối bên. Xem lại gót so với sàn khi đổi chân.
- Dùng `expression` gắn tròng mắt, lông mày, má và miệng vào đầu. Di chuyển mắt trước khi quay đầu, nâng mày, rồi đổi miệng và tăng độ hồng má. Với chớp mắt, thay cả lớp mắt bằng nét mi khép khoảng 2–4 khung. Khi thay đầu, các chi tiết gắn vào đầu cũ sẽ ẩn theo độ mờ.
- Dùng `grasp` ghim cán vật vào lòng bàn tay. Tách lớp ngón phía trước nếu vật đi qua tay. Khi trao vật, tách hai đoạn tại mốc chuyển chủ và khớp tọa độ trên khung hình. `ribbons` trong cảnh nhận danh sách như `[{"start":["co-ao",0.8,0.5],"end":["tay",0.5,0.6],"width":0.05,"sag":0.07}]` để nối hai điểm bằng khăn đỏ. Độ rộng theo chiều ngang phim, độ võng theo chiều cao.

## Nhịp hát, máy quay và chữ

Chọn động từ hoặc âm tiết nhấn. Dùng `beat(scene,cue,index,offset)` chuyển mốc từ đánh số từ 0 sang giây trong cảnh. Đặt lấy đà trước 0,12–0,25 giây, chạm đích đúng mốc và cho nhân vật kia phản ứng sau 0,1–0,3 giây. Thử biến đổi hình ảnh theo lời, ví dụ ánh sáng mở từng ô cửa rồi kéo máy ra để lộ hình dáng căn nhà.

Đặt `camera: {"start":1.35,"end":1,"center":[0.5,0.55]}` trong cảnh để lùi máy từ cận đến toàn, hệ số 1–3. Máy tác động lên cả sân khấu trước khi vẽ chữ. Ngoài chuyển cảnh cơ bản có `scarf` cho khăn lướt qua màn hình và `iris` cho lỗ tròn mở rộng. Chọn theo đạo cụ và ý nghĩa câu hát.

Trong mỗi câu đặt `"style":"ink"`, `"words":[...]` theo âm tiết cách nhau bằng khoảng trắng, và `"accent":["nắng"]` theo đúng chữ có dấu, hoa thường và dấu câu. Từ nhấn hiện màu vàng ấm, nảy nhẹ. Ngắt dòng chủ động theo ngữ nghĩa.

## Kiểm tra

Ví dụ một cảnh có các lớp được gắn tên và điểm đo

```json
{
  "layers": [
    {"id":"tay","image":"tay.png","width":0.2,"x":0.52,"y":0.63},
    {"id":"den","image":"den.png","width":0.14,"pivot":[0.5,0.1],"attach":["tay",0.6,0.7],"follow":false}
  ],
  "checks": [
    {"point":["tay",0.6,0.7],"match":["den",0.5,0.1],"px":3},
    {"point":["tay",0.1,0.1],"avoid":["den"],"kind":"collision"}
  ]
}
```

`match` đo lệch theo pixel 1080×1920. `avoid` tra độ đục ảnh tại điểm đã chọn, dùng `kind: "face"` cho mắt và miệng. Chỉ liệt kê vật cản có thể che mặt ở phía trước. Dùng `from` và `until` theo giây trong cảnh nếu cần giới hạn thời gian đo. `protect` thêm nhiều điểm cùng lúc. Báo cáo ghi khung từ 0 và tối đa 40 ví dụ. Kiểm tra chạy trước khi xuất cảnh có khai báo checks. Nếu checks bằng 0, cần đặt điểm đo. Xem riêng mép cắt, va chạm ngoài điểm đã đặt, dải khăn, chữ và vùng bị cắt do máy quay.
