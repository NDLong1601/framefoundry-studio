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

## Dựng một hành động chung

1. Chọn chân chịu lực. Trong [acting.py](../scripts/acting.py), dùng `reach(hip, ankle, thigh_vector, shin_vector, bend=-1)` trên sân khấu 1080×1920, trước camera. Hai vector đo từ pivot tới chốt kế tiếp khi ảnh chưa xoay. Hàm trả góc tuyệt đối của hai mảnh, tọa độ gối và cổ chân thực sự đạt được. Với lớp con xoay theo cha, trừ góc cha khỏi góc tuyệt đối. Giữ giày ngang bằng góc đối của ống chân. Dùng `plant(scene, ["boot", .5, .95], start, end)` cho từng khoảng trụ. Rút ngắn sải hoặc hạ hông khi vượt tầm với.
2. Đặt `face` trên lớp đầu có vùng mặt trống hoặc màu da tương thích. Mẫu dưới dùng tọa độ pixel của ảnh đầu gốc. Nhập hai mắt và hai mày theo thứ tự trái sang phải, mỗi hàng gồm tâm x, y, bán kính ngang, dọc và màu da. Mẫu nét vẽ dành cho mặt chibi cỡ 300 px. Canh lại kích thước nếu đổi thiết kế. Điều chỉnh `look` từ −1 đến 1 theo hướng màn hình. Chớp mắt tính theo giây tại tâm nhịp. Các trạng thái còn có listen, shy, worry, lost, bright, mischief.
3. Dùng `track` cho đường cong lấy đà, kết thúc và nhún nhẹ, `reaction(t, frames, fps)` cho mốc trễ. Thử mắt sớm 2–3 khung, vai trễ 3–5, vải trễ 4–8. Ghi các cặp thời gian và từ điển tư thế bằng `bake` từ giây 0. Giữ cùng chiều góc tại điểm nối.
4. Gắn vật cứng bằng grasp. Với vải mềm, đặt đầu tự do lần lượt tại các chốt đang di chuyển bằng `keys`. Dùng `from` và `until` để giới hạn đoạn hiện. Độ võng âm nâng vải lên. Kiểm tra vải có che mắt hay ngón tay trong ảnh xuất.
5. Cho cánh tay xa đi sau người, bàn tay lộ trên vai. Chọn một điểm trên tay và một điểm độc lập trên áo để đo bằng match. Dành 4–7 khung cho phản ứng sau khi chạm. Đặt điểm nhìn riêng cho cả hai người.
6. Đổi góc sau phản ứng. Dùng `preview --cuts` với mã dự án, đối chiếu vị trí hai người và trạng thái vật trước và sau mỗi lần cắt. Kiểm thêm cuối chuyển cảnh dài bằng --at. Xem chậm từng nhịp ôm, ngồi, đi và dừng.
7. Kiểm bằng audit. lock đo khoảng cách tới mẫu đầu tiên trong khoảng trụ. look_at kiểm chiều ngang giữa mắt và đích. response đo thay đổi góc đầu so với giây kích thích. Mọi thời gian đều cục bộ theo cảnh. Các phép đo không xác nhận ý nghĩa cảm xúc hoặc phần ảnh bị che, cần xem lại ở cỡ điện thoại.

Ví dụ cấu hình lớp đầu

```json
{"face":{"eyes":[[92,143,14,22,"#e8aa77"],[168,156,24,23,"#edb37f"]],"brows":[[96,98,14,6,"#e1a370"],[161,109,12,5,"#e7a978"]],"mouth":[119,195],"skin":"#efb480","cheeks":[[88,174],[167,191]],"beats":[[0,"listen"],[0.65,"startle"],[1.2,"relief"],[1.8,"laugh"]],"look":[[0,0.3],[0.4,-1]],"blinks":[0.8]}}
```

Ví dụ dải khăn và kiểm tra trong cảnh có các lớp collar, cheek, head, peer và boot

```json
{
  "ribbons":[{"start":["collar",0.8,0.5],"end":{"keys":[[0,["collar",1,2]],[0.47,["cheek",0.5,0.5]]]},"sag":[[0,0.04],[0.4,-0.02]],"knit":true}],
  "checks":[
    {"point":["boot",0.5,0.95],"lock":true,"from":0,"until":0.5,"px":4},
    {"point":["head",0.5,0.5],"look_at":"peer","from":0.42,"until":0.55},
    {"point":["head",0.5,0.5],"response":0.47,"degrees":4,"from":0.65,"until":0.74}
  ]
}
```

## Khăn bay theo bước chân

Ở cảnh hai người đứng cùng mặt phẳng, đặt đế giày trên cùng đường nền rồi so độ cao từ giày đến đỉnh đầu với cảnh kế. Khi chỉnh tỉ lệ, thay cả chiều rộng lớp con, tọa độ các khớp gốc và bóng chân quanh điểm trụ. Rà lại bước cuối bằng lock.

Với đuôi khăn tự do, thay lớp hình chữ nhật cứng bằng một phần tử trong `ribbons` như sau.

```json
{"start":["collar",0.1,0.54],"before":"collar","length":0.234,"width":0.042,"wind":[[0,1],[1.7,0.9],[2.1,0.25],[2.35,0.4],[2.8,0.22]]}
```

Ghim start vào mép trái cổ áo. before chỉ lớp vẽ ngay sau đuôi khăn. Bỏ before để vẽ trên cùng. length và width theo chiều rộng khung. Từng cặp wind ghi giây trong cảnh và sức gió từ 0 (rủ xuống) đến 1 (bay về trái). Giảm gió khi dừng, cho vải nảy nhẹ một lần rồi hạ. Độ cong truyền chậm tới tua khăn trong 0,24 giây. Kiểm tra ngay trước và sau lúc dừng để khăn không vắt qua mắt hoặc biến mất sau thân. Khi hai đầu đều được giữ, dùng end và sag thay cho wind.
