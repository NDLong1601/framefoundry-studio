# Dàn động tác theo lời kể · Giai đoạn 5

Dùng cùng định dạng [story.json](STORY.md). Đọc lời trước, xác định điều nhân vật muốn làm, vị trí bắt đầu, vật cần chạm và kết quả phải thấy được. Dành nhịp cho bạn diễn nhìn thấy việc vừa xảy ra. Giữ ảnh sản phẩm và âm thanh theo dự án gốc.

## 5.1 · Đứng dậy, đi tới rồi quay người

Đặt `posture` ban đầu là `sit` và kê `stool` phía sau vai ngồi. Ghế cao 1,03 đơn vị, phù hợp với vai người lớn ở tỉ lệ mặc định. Với diễn viên nhỏ hơn, chỉnh cả chiều cao ghế và khoảng cách tới chân. Ví dụ đầy đủ có trong [action_study.py](../../scripts/action_study.py).

```json
{
  "acts": [
    {"id":"reader","t":0.29,"posture":"stand","dur":0.68},
    {"id":"reader","t":2.21,"turn":0.19,"dur":0.48}
  ],
  "moves":[
    {"id":"reader","t":1.15,"style":"walk","steps":3,"from":[-2.03,0.54],"to":[0,0],"dur":0.94}
  ]
}
```

`turn` là góc đích tính bằng radian so với hướng đặt ban đầu. Góc 0 trở lại hướng cũ. Hai chân lần lượt nhấc và đặt xuống. Cho nhân vật dừng lại rồi mới xoay người. Tránh xoay hơn nửa vòng trong một nhịp. Khi nhân vật ngồi xuống, kiểm tra mép ghế, đùi và bàn chân ở góc nghiêng.

## 5.2 · Chạm, kéo và đẩy

Với `adventBox`, dùng `legs: true` khi đáy hộp cao hơn sàn 0,51 đơn vị. Trong `openings`, chỉ định người mở, bàn tay, mốc bắt đầu và bản lề. Ví dụ sau mở ô số 7 rồi đẩy đóng lại.

```json
{"day":7,"t":3.35,"by":"reader","hand":"R","hinge":"bottom","close":5.41}
```

- `hand` nhận `R` hoặc `L` theo hệ trục của bộ khớp. `hinge` nhận `left` hoặc `bottom`. Chọn chiều mở sao cho tay lấy đồ không phải xuyên qua cánh.
- Trước mỗi lần mở hoặc đóng, chừa 0,53 giây để vươn tay. Sau mốc đó, cánh chuyển động trong 0,56 giây rồi nhân vật nhả tay trong 0,25 giây. Đặt vai gần vật để với tới. Xem sai số tiếp xúc trong `camera_audit.py`.
- Nếu bỏ `by` và các tùy chọn tay, các ô kiểu cũ vẫn tự mở như trước.

## 5.3 · Phản ứng theo nhóm

Trong [mẫu Noel](../../scripts/action_demo.py), Khoa đang ngồi khi An bước tới, đứng dậy chào rồi ngồi phịch xuống khi nghe luật. Cảnh trao quà dùng `exchanges`. Ở cảnh mừng, Hương nhìn Khoa, hưởng ứng sau mốc `grin` 0,35 giây và An giơ tay sau đó. Với ba người, chủ động đặt khung rộng và kiểm tra hai mép hình. Đừng để cả ba chuyển nét mặt cùng một lúc.

## 5.4 · Cầm vật qua điểm cắt

Một ví dụ trong `openings` của hộp. Mọi mốc dưới đây tính từ đầu phim. `cut` trùng thời điểm bắt đầu cảnh ngoài trời.

```json
{
  "day":7, "by":"openAn", "hand":"R", "hinge":"bottom",
  "t":{"cue":"mỗi ô"},
  "carry":{
    "item":"charm", "take":{"cue":"mô hình","offset":0.22},
    "cut":{"cue":"có dây"}, "to":"treeAn",
    "place":{"cue":"treo","offset":0.19}
  }
}
```

Đặt `charm` kiểu `treeCharm` tại vị trí móc cuối cùng. Đưa nó vào `items` của cả hai cảnh. `openAn` và `treeAn` là hai vị trí của cùng vai, cùng hồ sơ và trang phục. Dàn tay ở tư thế tương ứng hai phía điểm cắt. Món đồ đi theo tay cho tới khi chạm móc rồi đung đưa. Cách dựng này nối hai địa điểm bằng cắt cảnh. Người dựng vẫn cần chọn đường đi trong từng cảnh.

Mốc lấy cách thời điểm mở ít nhất 1,14 giây. Sau khi lấy, để ít nhất 0,67 giây trước khi cắt. Chừa 0,47 giây trước lúc treo và 0,43 giây sau lúc treo trong cảnh đích. Cơ chế hiện có dành cho mô hình lịch và đồ treo. Với sản phẩm khác, cần thiết kế điểm chạm và khớp phù hợp. Phép đo điểm chạm chưa kiểm tra giao nhau giữa toàn bộ các bề mặt.

## 5.5 · Chọn nhịp từ lời thoại

```powershell
python -B papercraft/scripts/action_plan.py papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json
```

Công cụ in ra mốc giây, cụm từ, ý định, hành động và góc máy gợi ý. Từ điển tiếng Việt nhận biết một số phủ định gần động từ. Đọc lại ngữ cảnh, nhất là câu đùa, câu giả định hoặc có nhiều vế.

Đặt `"direction":{"lead":"an","partner":"khoa","intent":"auto"}` trên cảnh muốn tự căn. Công cụ chọn cụm từ đầu tiên còn đủ thời lượng cho phản ứng, áp dụng nét mặt và nhịp đáp. Nếu chưa có `camera`, máy dùng góc của [bộ đạo diễn](STORY.md). Nếu không tìm được cụm phù hợp, chọn `intent` và `on` thủ công. Chuyển động tay, đường đi và điểm tiếp xúc do người dựng đặt.

## Chạy lại và kiểm tra

```powershell
python -B papercraft/scripts/action_study.py
$demo = "papercraft/films/world-review-action-study/film.json"
python -B papercraft/scripts/validate_film.py $demo --strict
python -B papercraft/scripts/camera_audit.py $demo
python -B -m unittest discover -s papercraft/scripts -p "test_action.py" -v
```

Bài thử trên chạy độc lập. Phim đầy đủ cần dự án cục bộ `hop-mu-noel-1212-13`, gồm timeline, hình sản phẩm và `pieces.js`. Lệnh dựng mẫu ghi lại thư mục mẫu tương ứng, hãy lưu riêng các chỉnh sửa thủ công.

```powershell
python -B papercraft/scripts/action_demo.py
$film = "papercraft/films/world-review-action-noel/film.json"
python -B papercraft/scripts/validate_film.py $film --timeline projects/hop-mu-noel-1212-13/timeline.json --strict
python -B papercraft/scripts/camera_audit.py $film
```

Sau khi ghép phụ đề, xem lại đoạn 21,44–27,48 giây ở tốc độ thường và từng khung quanh mốc lấy, cắt và treo. Kiểm tra vị trí ngón tay, cổ tay, món đồ, vai và các mép hình.
