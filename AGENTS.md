# Quy ước chung khi làm video trong kho này

- Video hoàn thiện chỉ nằm ở `output/<skill>/<sản-phẩm>-NN/vNNN/` với tên `video.mp4`, `cover.jpg`, `metadata.json`. Lệnh giao của từng skill tự ghi vào đó và tự tăng số bản. Không tự chép video sang nơi khác, không tạo thư mục mới ở cấp đầu của `output/` hay `projects/`.
- Dự án mới nằm ở `projects/<skill>/<sản-phẩm>-NN/`. `<skill>` là `papercraft`, `realtoon`, `science` hoặc `reference-analysis`. NN là số thứ tự kịch bản. Phim giấy có thêm mã cảnh ở `papercraft/films/<sản-phẩm>-NN/`.
- Tệp thử, ảnh soát và mã dùng một lần để trong `tmp/`, hoặc trong thư mục dự án.
- Người dùng nêu loại bìa (Tết, Noel, 8/3, sale 12.12…) thì truyền `--cover` ngay khi tạo dự án. Không nêu thì để tự chọn theo ngày đăng.
- Khi xong, trả lời bằng đường dẫn `video.mp4` và `cover.jpg` mà lệnh giao in ra.
- Chi tiết ở `docs/studio.md`.
