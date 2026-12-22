# Dựng theo lời với V6

## Đọc bản dựng đầu tiên

Cả `new` và `batch.py` đều dùng [choreography.py](../scripts/choreography.py). Từ mốc từ của voice, bộ quy tắc tìm cụm hành động tiếng Việt, ghép cụm quá ngắn, tách đoạn kéo dài và chọn cảnh. Ví dụ “mang đi làm” dẫn tới bước đi, “về nhà ngồi nghỉ” đổi sang tư thế ngồi. Kiểm tra các câu phủ định, từ đồng âm và lời giả định. Bộ quy tắc không tự nhận ra hình dạng, khớp chuyển động hoặc mặt sau sản phẩm từ ảnh.

Sửa `plan.json` và `story.js` trong dự án. Chạy `direct` và `stills` để xem lại. Hai lệnh này giữ các sửa đổi trong plan. Đặt `at` bằng chỉ số từ đầu tiên hoặc khóa trong anchors. Để khớp tiếng động, dùng cues với chỉ số từ, tên âm và độ lệch giây. Giữ `basis` theo nguồn chứng cứ. Thao tác tự vẽ chỉ diễn giải lời đọc.

| Trường | Cách dùng |
| --- | --- |
| event, view, stage | Hành động, mục đích lời và nhóm cảnh. camera quyết định hình thực tế. |
| pose | present, walk, sit, bend, stop, realize, problem hoặc resolve. Đặt cùng camera nhân vật. |
| place | home, street, park, bath, studio. Giữ liên tục giữa hai góc quay tại cùng địa điểm. |
| camera | wide toàn thân, tracking theo bước, medium trung cảnh, reaction cận phản ứng, shoulder qua vai, pov tay cầm, hero sản phẩm, low góc thấp, insert đặc tả, split đối chiếu, imagine tưởng tượng, inside ngăn lạnh, overhead nhìn xuống, cutaway mô hình truyền nhiệt. |
| move, side, transition | push, pull, pan hoặc hold. side là left hoặc right. Dùng cut cho cắt thẳng, flash cho chuyển vào hoặc ra cảnh tưởng tượng. |
| fraction | Điểm soi trên ảnh gốc tính từ đáy ảnh, dùng cho insert. |
| leadIn | Đầu cảnh có góc nhân vật trước khi chuyển sang thao tác pour hoặc store. Bỏ trường này nếu thay hành động hoặc máy. |

## Chọn cách diễn

- Dùng [blocking.js](../assets/blocking.js) cho chân, thân và tay cầm. Khi đổi cảnh, so tay thuận, vị trí vật và nắp, chiều đi, điểm đặt chân và bóng. Chọn [bối cảnh](../assets/locations.js) có tiền cảnh phù hợp. Chừa vùng chữ an toàn, cho mặt sàn, bóng và đạo cụ chạy đến đáy. Tránh đặt bàn khi nhân vật chỉ nói.
- Dùng [framing.js](../assets/framing.js) cho cận cảnh. Đối chiếu hai ảnh bằng split và photo, giữ cùng cỡ và nguồn. Với hai thông số thời gian nóng và lạnh của cốc, kiểm tra giọng đọc và nguồn trước khi điền hai nhãn vào times và số giờ vào hours. Đặt basis=seller, quote hoặc source và ghi source. Đừng suy ra hiệu quả từ đồng hồ vẽ.
- [beverage.js](../assets/beverage.js) có cảnh pha cà phê, đặt vào tủ, hình dung ly đá, mở nắp, truyền nhiệt, thả đá và đậy nắp. Với cốc cà phê, kiểm tra drink=coffee. Khi chỉ có lời nhắc bỏ đá vào cốc và không có tên đồ uống, drink=water chọn chất lỏng mô phỏng. Kiểm tra lại nếu voice bị cắt giữa câu. Chỉ nhập lid khi nhìn rõ đường tách nắp trên ảnh, với giá trị bằng chiều cao phần nắp chia chiều cao toàn ảnh. Dùng event=open với reaction, event=hot với insert, openCup=true cho cảnh toàn tiếp sau khi nắp vẫn nằm trong tay. Khi cấu tạo khác, vẽ riêng cơ chế hoặc chỉ quay chi tiết thật. Với bàn chải, mỹ phẩm và các thao tác tác động lên bề mặt, thêm đạo cụ, điểm chạm và diễn biến theo [quy trình tiếp xúc](contact.md).
- Với bối cảnh mới, cài đặt chuyển động từ thời gian tuyệt đối. Thử `inspect` ở cả ba thời điểm. Nếu thiếu góc phù hợp, viết mô-đun riêng thay cho cảnh đó. Tránh ép sản phẩm khác vào mô hình cốc.

## Rót cà phê

Với drink=coffee, dùng event=pour và camera=overhead cho cảnh nhìn xuống. Dùng event=hot, camera=insert và lid đã đo cho góc ngang rót rồi đậy nắp. Cả hai gọi [pour.js](../assets/pour.js). Giữ cảnh rót không có tiếng nước. Không thêm cue âm thanh pour hoặc water vào đoạn này. Khi dựng lại dự án cũ, bộ trộn bỏ qua pour và tiếng water nằm trong cảnh pour hoặc hot. Giữ giọng đọc, nhạc nền và các âm thanh khác như tiếng đá, đóng nắp và bước chân.

Kiểm tra khung ngay khi rời vòi, giữa dòng, khi ngắt và khi đậy nắp. Dòng phải thu nhỏ theo tốc độ, bọt và gợn lan từ điểm rơi. Đừng để miệng bình rời dòng khi đang rót hay nắp xuyên qua giọt cuối. Dùng `node .agents/skills/science-product-video/tests/pour.mjs` từ gốc dự án để kiểm tra quỹ đạo và tính nhất quán giữa các lần dựng. Mô phỏng phục vụ hình ảnh, không dùng để đo dung tích hoặc lưu lượng thực.

## Tay cầm và nhịp bước

- Xác định tay cầm theo nhân vật. Khi nhìn đối diện, tay phải nằm bên trái người xem. Khi nhìn qua vai hoặc từ mắt nhân vật, tay phải xuất hiện bên phải. Chuyển phía theo góc nhìn, giữ nhãn sản phẩm đọc xuôi. Đặt ngón cái ở mặt gần khi dùng POV. Khi nhấc nắp, đưa nắp lên khỏi miệng rồi sang bên, tránh che mắt. So ngay hai khung trước và sau vết cắt.
- [kinematics.js](../assets/kinematics.js) quy định chân trụ, chân đưa tới và tay đánh đối bên. cadence tính theo số chu kỳ hai bước trong một giây. Nếu thay đổi, đặt lại âm thanh step mỗi 0,5/cadence giây tính từ đầu cảnh. Kiểm tra hai chiều đi bằng `node .agents/skills/science-product-video/tests/gait.mjs` từ gốc dự án. Xem thêm một chu kỳ ẩn chữ để phát hiện chân trượt, gối gập ngược và tay rời vật.

## Kiểm tra trước khi giao

- Đọc direction.json. Cảnh báo table khi có bàn trên 15% thời lượng theo trường table hoặc stage=bench. Đánh dấu table=true khi tự vẽ bàn. Từ 28 giây, xem lại nếu ít hơn 5 kiểu khung hoặc chỉ một địa điểm. Từ 8 giây, kiểm tra nếu thiếu wide hoặc tracking. Kiểm tra chuỗi ba góc giống nhau và cảnh có checkAction. Sau khi xem thao tác, sửa cảnh và xóa cờ nếu đã giải quyết. Đây là gợi ý biên tập.
- Xem qa.json sau render. darkFlatBottomSeconds liệt kê các khoảng nghi tối trống kéo dài ít nhất một giây trong 20% dưới, lấy mẫu 4 lần mỗi giây trên phim đã mã hóa. Ngưỡng sáng trung bình dưới 55 và độ lệch chuẩn dưới 10 trên thang 255. Kiểm tra cả những cảnh sáng nhưng trống bằng mắt. Đọc cùng [hướng dẫn kiểm chứng](verification.md).
- Khi xuất theo lô, so các góc mở và kết giữa những video liền nhau. Ưu tiên đúng hành động và nhịp đọc. Thêm cảnh riêng cho các đoạn trùng, nhất là voice rất ngắn. Không tự thay đổi thông số sản phẩm để tạo khác biệt.
