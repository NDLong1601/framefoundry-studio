---
name: video-reference-analysis
description: Phân tích chuyên sâu video mẫu, phim quảng cáo, hoạt hình 2D/3D hoặc motion graphics. Dùng khi cần tách cảnh theo khung hình, so sánh nhiều bản dựng, tìm nguyên nhân lỗi hình và âm, hoặc chuyển kỹ thuật tham chiếu thành kế hoạch cải tiến skill video. Ưu tiên bằng chứng từ phim và mã dựng nếu có. Dùng skill sản xuất riêng khi người dùng yêu cầu dựng phim mới.
---

# Phân tích video tham chiếu

Xác định câu hỏi của người dùng, bản xuất cần kiểm và bản tham chiếu. Phân biệt nhận diện phương pháp sản xuất với đánh giá chất lượng. Đọc [quy trình kiểm chứng](references/review.md) trước khi kết luận.

## Chạy trên máy

Dùng Python có rea-video, Pillow, OpenCV, NumPy cùng ffmpeg và ffprobe trên PATH. Phiên bản đã kiểm là rea-video 0.1.0 tại commit `80deb2b46c09242aa3bf20fcd2ba65beb84c0345`. Các script gọi API Python nội bộ, kiểm tra tương thích nếu thay phiên bản. Thư mục rỗng cho mỗi lần chạy. Không sửa tệp nguồn.

```powershell
$py="$HOME/.codex/tools/rea-video/venv/Scripts/python.exe"
$lib="$HOME/.codex/skills/video-reference-analysis/scripts"
if (!(Test-Path -LiteralPath $lib)) { $lib=".agents/skills/video-reference-analysis/scripts" }
& $py -B "$lib/audit.py" a.mp4 -o review/a --motion --at 1.5 2.8
& $py -B "$lib/audit.py" b.mp4 -o review/b --markers shots.json
& $py -B "$lib/compare.py" --a a.mp4 review/a --b b.mp4 review/b --pairs pairs.json -o review/pairs
```

Thay đường dẫn và mốc ví dụ theo dữ liệu có thật. Với một phim chỉ chạy audit. Trên hệ khác trỏ tới Python chứa rea-video và thư mục scripts cạnh SKILL.md. Dùng `--frames 416 465 --radius 3` cho dải ảnh quanh khung đánh số từ 0. Dùng `--peaks 0` để bỏ gợi ý đột biến. Đầu vào `--markers` tùy chọn là JSON dạng danh sách các cặp [giây, nhãn], danh sách đối tượng có start theo giây hoặc đối tượng chứa markers hay shots. pairs.json có dạng `[["Phát hiện",1.5,2.8],["Chạm",4.4,5.1]]`. Chỉ so cùng giây nếu cùng nhịp thoại đã kiểm chứng. Khi khác nội dung, ghép theo hành động và giải thích lựa chọn.

Đọc audit.md, audit.json, frames.csv, board-*.jpg và check-*.jpg. Khi cần gói VIDEO.md và phân tích phương pháp sản xuất, dùng thêm CLI rea-video, xem quy trình tại [hướng dẫn](references/review.md). Xem và nghe bằng chứng gốc, ghi thời điểm quan sát, phân biệt mốc thoại, cắt cảnh và chuyển động nội cảnh. Chốt lỗi ưu tiên, nguyên nhân xác nhận hoặc giả thuyết, sửa ở đâu và cách kiểm kết quả. Nếu chỉ hỏi nhận xét, không tự thay đổi dự án. Giao liên kết đến báo cáo và bằng chứng đủ kiểm lại.

## Kiểm tra chuyển cảnh từ mã nguồn

Khi có mã dựng và được phép chạy, ghi tọa độ của cùng điểm neo sau biến đổi sang pixel cùng hệ tọa độ, ngay trước khi trộn hai lớp. Ghi CSV với các cột frame,object,canvas,x,y. Mỗi cặp lớp và vật chỉ có một điểm trên mỗi khung. Chạy lệnh mẫu sau, đổi tên vật, lớp, ngưỡng và khoảng theo phim. Hai đầu khoảng đều tính vào kiểm tra. Trả mã 1 nếu thiếu điểm hoặc lệch quá ngưỡng. Đối chiếu cả ảnh thật vì tọa độ khớp vẫn có thể bị lớp khác che.

```powershell
& $py -B "$lib/anchors.py" coordinates.csv --object toe --layers wide macro --frames 361 381 --limit 8 -o check.csv
```

## Tích hợp Studio

Kết quả giao chỉ nằm ở `output/reference-analysis/`. Khi làm việc trong kho có `studio.py`, theo [quy trình Studio](../../../docs/studio.md) để nhận nguồn, kiểm tra và ghi phiên bản mới vào `output/reference-analysis/<dự-án>/vNNN/`. Dùng mã dựng riêng của skill cho các bước biên tập và kiểm tra chuyên sâu. Giữ nguyên các bản xuất cũ. Chạy `python studio.py gallery` sau khi cập nhật thư viện ngoài panel.
