# Giai đoạn 7 · Hoạt động nền theo lời kể

Xác định trước hành động khán giả cần thấy. Chọn vị trí máy để người xem kịp nhận ra địa điểm rồi nhìn được cử chỉ của nhân vật. Khi hai bàn tay sắp chạm nhau, cho thuyền đi khuất. Khi nhân vật treo xong món quà, cho đèn lan từ cây thông ra hai bên chợ và để người bán hàng ngẩng lên chào.

## Chọn bối cảnh

Dùng `world.layout = "districts"` và `life` bằng `full` hoặc `quiet`. Mỗi cảnh nhận tối đa một hoạt động trong bảng dưới đây qua `background`. Có thể phối hợp với `birds` và `lights`. Các hoạt động được chỉ định vẫn chạy khi `shot.quiet` bật. Không phát thêm tiếng động.

| Hoạt động | Bản đồ và vị trí | Ý nghĩa của `t` và phạm vi |
| --- | --- | --- |
| `rail` | `pho-nang` tại `gym` | Tâm tàu ngang giữa phòng tại `t`. Phòng tập dùng cửa sổ toàn cảnh và đường ray xuyên suốt phim. Tàu chỉ chạy trong cảnh đã chọn. Mở mái và tường trước khi quay bên trong. |
| `crossing` | `pho-nang` tại `park` | Tại `t`, thuyền ở mé trái góc rộng mẫu. Điều chỉnh cả cặp thuyền bờ tây hiện có trong cảnh. Chọn góc thấy kênh và kiểm tra buồm lúc máy tiến vào. |
| `cable` | `doi-thong` tại `office` hoặc `cabin` | Cabin qua phía trái cửa sổ ở `t`. Chỉ cần đặt ở lần đầu vào phòng. Tuyến cáp, tuyết và trang trí cầu thang xuất hiện khi trở lại đúng phòng, giữ thời gian trôi qua giữa các lần quay. Khai báo lần nữa sẽ đặt lại mốc. |
| `market` | `doi-thong` tại `square` | Hai quầy có từ đầu cảnh. Đèn sáng từ giữa dây tại `t`, người bán nhìn lên và vẫy tay. Chừa ít nhất 0,5 giây sau mốc này. Đặt nhân vật ở giữa sân, tránh hai quầy phía sau. |

Trong `story.json`, dùng giây tính từ đầu cảnh, tỉ lệ thời lượng hoặc mốc từ trong lời đọc. Khi biên dịch thành `film.json`, `t` là số giây cục bộ. Ví dụ dưới đây lấy từ cảnh treo quà. Giữ riêng chuỗi `lights` gắn trên cây để cây sáng trước dây đèn của chợ.

```json
{
  "at": "square",
  "background": [
    {"kind": "market", "t": {"cue": "treo", "offset": 0.34}}
  ]
}
```

## Dựng và kiểm tra

Chạy từ gốc kho với môi trường Python của skill. Bỏ `--noel` nếu thiếu bộ nguồn `hop-mu-noel-1212-13`. Hai mẫu dùng lại lời và đạo cụ của bản 6.11. Việc dựng mẫu tạo thư mục phim riêng, giữ nguyên thư mục nguồn.

```powershell
python -B papercraft/scripts/vista_demo.py --noel
python -B papercraft/scripts/camera_audit.py papercraft/films/world-review-cinema7-gym/film.json papercraft/films/world-review-cinema7-noel/film.json
python -B -m unittest discover -s papercraft/scripts -p test_vista.py
```

- **X-Sport** · Soi 4,8–5,8 giây ở bờ kênh, 23,12–26,44 giây khi tập lại và 31,87–32,8 giây sau lúc đập tay. Kiểm tra cả cánh buồm, mặt người chạy, thanh tạ và điểm chạm tay.
- **Noel** · Soi lần mở văn phòng, lúc đổi góc ở 3,72 giây và đoạn 25,64–27,48 giây. Đảm bảo người xem thấy dây treo, tay buông rồi mới chú ý đến đèn và người bán.
- Duyệt bản dọc có phụ đề ở tốc độ thật. Kiểm tra tự động chỉ đo một số điểm tiếp xúc và giới hạn khung hình. Người dựng vẫn cần đánh giá độ nổi của nhân vật, sự phân tâm và khả năng đọc chữ.
