# Hướng dẫn đạo diễn: đọc khi nào

Các hướng dẫn nằm trong `papercraft/examples/pho-nang/`. Không cần đọc hết cho mỗi video. Mở mục hợp với cảnh đang viết.

| Hướng dẫn | Đọc khi | Mẫu chạy thử |
| --- | --- | --- |
| [Không gian](../../../../papercraft/examples/pho-nang/README.md) | Chọn bản đồ, địa điểm, nối ba phòng (`linkRooms`, `crossRooms`) | `python -B papercraft/demos/world_demos.py` |
| [Câu chuyện theo lời](../../../../papercraft/examples/pho-nang/STORY.md) | Viết `story.json`, neo `cue`, `beat`, `after`, `delay`, chọn `arc` | `python -B papercraft/demos/story_demo.py` |
| [Đạo diễn và dựng cảnh](../../../../papercraft/examples/pho-nang/CINEMA.md) | Quán tính, phản ứng, `match` khi cắt cảnh, nhiều nhân vật (6.7–6.9), `story.py --path` | `python -B papercraft/demos/cinema_demo.py`, `ensemble_demo.py` |
| [Diễn xuất nâng cao](../../../../papercraft/examples/pho-nang/ADVANCED.md) | Bước chân có trọng lượng, `grasp`, máy theo chân `feet`, góc qua vai `shoulder` | `python -B papercraft/demos/advanced_demo.py` |
| [Dàn động tác](../../../../papercraft/examples/pho-nang/ACTION.md) | Xoay người, kéo mở, đẩy đóng, mang đồ qua điểm cắt, nhóm từ ba người | `python -B papercraft/scripts/action_plan.py J/timeline.json` |
| [Diễn xuất nhân vật](../../../../papercraft/examples/pho-nang/ACTING.md) | Ánh mắt, `talk: false` cho người nghe, `standing: true` | `python -B papercraft/demos/acting_demos.py` |
| [Dàn nhân vật](../../../../papercraft/examples/pho-nang/CAST.md) | Chọn `profile`, trang phục, `gesture`, trao đồ giữa hai người | `python -B papercraft/demos/performance_demos.py` |
| [Máy quay theo hành động](../../../../papercraft/examples/pho-nang/CAMERA.md) | Mốc `camera`, `follow`, `cut`, đổi thời lượng `openingShot` | `python -B papercraft/demos/camera_demos.py` |
| [Hoạt động nền](../../../../papercraft/examples/pho-nang/VISTAS.md) | Tàu, thuyền, cáp treo, chợ Noel; khi nào giữ `quiet` | `python -B papercraft/demos/vista_demo.py` |

## Nguyên tắc chung

- Chọn một hành động gợi vấn đề, cho nhân vật phản ứng, thử sản phẩm, rồi quay lại hành động ấy khi hoàn cảnh đã đổi.
- Giữ cùng `character`, `profile` và `temperament` cho một vai trong cả phim.
- Vai phụ làm một việc có kết quả và phản ứng sau nguyên nhân, không đứng làm nền.
- Dùng `quiet: true` ở cảnh sản phẩm khi nền gây phân tâm. Nếu hoạt động nền tranh chú ý với mặt, tay hay sản phẩm, đổi thời điểm hoặc bỏ.
- Soi tay lúc nhấc, giữ và đặt đồ; xem hai phía của mỗi điểm cắt; kiểm `contacts` và `matches` trong kết quả `camera_audit`.
- Đối chiếu câu phủ định và ý đùa trước khi dùng `intent: "auto"` hoặc gợi ý của `action_plan.py`.

Các bản demo ghi phim vào `papercraft/films/world-review-*`. Thêm `--noel` ở những demo hỗ trợ khi có bộ nguồn Noel cục bộ.
