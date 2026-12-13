# Dựng và xuất video giấy 7.0

Dùng mẫu nhập liệu trong [PROMPT-MAU.md](PROMPT-MAU.md). Quy trình dưới đây áp dụng cho từng voice trong một lô.

1. Kiểm kê voice và ảnh. Dùng một ảnh chính rõ nhãn cho sản phẩm. Chép mỗi voice sang dự án riêng, chuẩn hóa cho bước nhận dạng và tạo `timeline.json` bằng `pipeline/transcribe.py`. Giữ bản nguồn và chọn tên dự án riêng cho từng voice.
2. Đọc timeline và dùng `world_plan.py` để lấy bản đồ, các địa điểm và góc mở. Ghi `world` cùng `stations` vào `story.json`, dùng bố cục `districts`, bật `acting` và `cinematic`. Dàn cảnh và đường máy theo từng voice. Giữ ảnh sản phẩm rõ nhãn và chọn hoạt động nền phù hợp với địa điểm. Biên dịch bằng `story.py`. Chỉ lấy `index.html` từ mẫu Awsooyor để chạy trình dựng.
3. Chạy `validate_film.py <film.json> --timeline <timeline.json> --require-world` cho phim mới. Nếu thiếu bản đồ hoặc mốc máy, chỉnh kịch bản rồi biên dịch lại. Lưu ảnh xem thử và tệp trung gian trong cùng `frames/render-<ma-rieng>/`. Xem thử bằng `capture.py` và kiểm tra đường máy bằng `camera_audit.py` theo hướng dẫn của skill.
4. Chạy `fast.py <film_dir> <voice.wav> <film.mp4> --fps 30 --no-paper-audio --require-world`. Ghép phụ đề pill, tiếng động theo hành động và nhạc nền theo thứ tự trong skill. Tâm pill mặc định ở 76% chiều cao. Duyệt lại khung nhân vật, sản phẩm và giỏ hàng sau khi ghép chữ.
5. Gọi `deliver.py --clean-render` để giao MP4 cùng một bìa Chibi. Truyền `--theme` theo Case MUA hoặc dùng `auto`. Nếu người dùng chọn SRT, thêm `--srt` để giao MP4 và `phu-de.srt`. Trả hai liên kết từ thư mục kết quả trong `projects/<ten>/`. Sau khi kiểm tra bộ giao, script dọn thư mục tạm của lượt dựng.
