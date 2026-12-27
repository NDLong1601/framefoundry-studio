# FrameFoundry Studio V2

## Đạo diễn từ giọng đọc

Nhấp đúp **Start Studio.bat**. Nếu V1 còn chạy, chờ các tác vụ hoàn tất rồi dừng cửa sổ cũ bằng Ctrl+C và mở lại. **Đạo diễn V2** là màn hình mặc định. **Tạo thủ công** giữ quy trình V1 và công cụ Reference Analysis.

1. Thả voice WAV, M4A, MP3 hoặc FLAC, dài từ 0,5 giây đến 10 phút. Có thể kèm một ảnh sản phẩm PNG, JPEG hoặc WebP và một timeline JSON tương ứng. Nếu chưa có ảnh, thêm ảnh sau khi xem phân tích. Tối đa 512 MB cho một lần gửi, tối đa 40 megapixel cho ảnh.
2. Chọn **Phân tích voice**. Studio chép lời tiếng Việt trên máy bằng mô hình của pipeline. Lần đầu có thể phải tải trọng số. Timeline cung cấp sẵn phải có duration và words với w, s, e theo giây, đúng thứ tự và khớp độ dài voice. Nếu nhận sai tên hàng hoặc con số, sửa timeline trong một bản sao rồi phân tích lại với JSON đã sửa.
3. Nhấn vào dạng sóng hoặc từng dòng để nghe. Kiểm tra lời, mốc và cụm từ làm căn cứ chọn skill. Studio xếp hạng ba phong cách bằng quy tắc từ khóa tiếng Việt. Điểm biểu thị độ khớp và không phải xác suất. Khi thiếu tín hiệu, bảng hiển thị cảnh báo. Nhấn vào thẻ khác để tự chọn. Có thể mở lại cùng phân tích và dựng thêm phong cách khác.
4. Dùng **Dựng theo quy tắc** để giữ xử lý trên máy. Hoặc ghi chỉ dẫn, đọc thông báo và đánh dấu đồng ý rồi chọn **Codex viết & dựng**. Cần [Codex CLI](https://developers.openai.com/codex/cli/) đăng nhập trên máy. Kiểm tra bằng `codex --version` và `codex login status`. CLI chạy ở chế độ chỉ đọc với thư mục tạm và đầu ra JSON. Studio chuyển lời đã chép, tiêu đề, mô tả cảnh, mốc thời gian, tên skill và ghi chú vào yêu cầu. Tệp media gốc không đính kèm. Dùng Codex có thể tiêu hao hạn mức của tài khoản. Khi lỗi, mở lại phân tích để thử tiếp hoặc chọn dựng cục bộ.
5. **Duyệt storyboard** hiển thị một ảnh dựng thật cho mỗi cảnh. **Phát storyboard** chạy chuỗi ảnh theo voice, **Nghe đoạn này** dừng ở cuối đoạn. Nhấn vào một ảnh để sửa thẻ chữ, bố cục, máy quay, biểu cảm, điểm nhìn hoặc tiếng động. Bấm **Dựng lại cảnh** để lưu và cập nhật hình. Có thể yêu cầu Codex viết lại riêng cảnh đang chọn. Thao tác này dùng bản đã lưu. Mỗi lần sửa sẽ dựng lại bảng ảnh và bỏ duyệt cảnh sửa cùng những ảnh khác thay đổi đáng kể.
6. Duyệt lần lượt từng cảnh. Bấm **Bỏ duyệt** khi cần sửa tiếp. Nút **Xuất video** chỉ mở khi đã duyệt tất cả và tệp dự án vẫn khớp. Tệp tay sửa ngoài panel được giữ nguyên. Tạo bản mới từ phân tích để tiếp tục dùng trình điều khiển cảnh V2. Các dự án V1 cũ vẫn giữ cơ chế dựng ban đầu.

### Phạm vi dựng tự động

Mỗi cảnh dùng một trong năm bố cục gồm nhân vật, sản phẩm, cận chi tiết, vấn đề và kết quả. Các trường cấu trúc điều khiển bộ dựng. Mô tả hành động là chỉ dẫn biên tập. Thao tác đặc thù như đóng nắp bằng tay, thay đổi chất liệu theo vệt chà hoặc mặt cắt tùy biến cần biên đạo riêng trong mã của skill. Papercraft dùng sân khấu giấy và âm thanh riêng. Realtoon dùng Three.js. Science dùng nhân vật 2.5D và phóng đại ảnh gốc. Xác minh tuyên bố, nhãn và hành động trước khi xuất.

Phân tích nằm trong `inputs/analysis/<id>/`. Bản đang duyệt nằm ở `projects/<skill>/<mã>/storyboard/board.json`. Mỗi lần dựng tạo một thư mục riêng trong storyboard có ảnh và `script.json`. Các lựa chọn duyệt lưu trên máy, không tải lên Git. Có thể xem lại tác vụ qua **Tiến trình** và vào lại bảng duyệt qua **Dự án**.

## Mở trên Windows

Nhấp đúp **Start Studio.bat** ở thư mục gốc. Trang mở ở http://127.0.0.1:7865 trên máy này. Giữ cửa sổ lệnh trong khi có tác vụ. Đợi hàng đợi trống rồi dùng Ctrl+C để tắt. Mở lại tệp khi dịch vụ còn chạy sẽ mở lại trang.

Nếu chỉ cần xem, mở `output/index.html`. Bản ngoại tuyến cần nằm cùng các thư mục con của `output`. Sau khi đổi tên thư mục gốc, chạy lại tệp BAT từ vị trí mới. Các lệnh dưới đây dùng Python trong `.venv`. Cài Chrome hoặc Chromium, ffmpeg và ffprobe. Cài gói bằng `.\.venv\Scripts\python.exe -m pip install -r requirements.txt`. Phân tích tham chiếu dùng môi trường rea-video riêng tại `%USERPROFILE%\.codex\tools\rea-video\venv\Scripts\python.exe`.

## Quy trình thủ công

1. Mở **Tạo thủ công** và chọn skill. Thả một ảnh PNG, JPEG hoặc WebP cùng một voice WAV, M4A, FLAC hoặc MP3. Ưu tiên PNG tách nền. Có thể kèm một timeline JSON từ `pipeline/transcribe.py`. Mỗi lần gửi tối đa 512 MB. Mô hình chép lời và tách nền có thể tải về ở lần đầu.
2. Chọn **Chuẩn bị dự án**. Theo dõi từng công đoạn trong **Tiến trình**. Các mốc phần trăm biểu thị giai đoạn, không dự đoán thời gian hoàn tất. Hàng đợi chạy tuần tự. Nếu tắt giữa chừng, kiểm tra dữ liệu và chạy lại tác vụ bị gián đoạn.
3. Với Realtoon hoặc Science, mở bảng cảnh ở kết quả. Biên tập `story.js` và `plan.json` tại `projects/<skill>/<tên>` theo SKILL.md. Với Papercraft, viết `story.json` trong `papercraft/films/<tên>` và biên dịch bằng `story.py` với timeline trong dự án. Thư mục phim giấy vẫn dùng bộ dựng cũ để giữ liên kết tương đối tới kit.
4. Tải lại **Dự án** sau khi biên tập. Chạy bảng cảnh hoặc kiểm tra cảnh. Science hỗ trợ dựng thử theo giây, ví dụ `9.24:17.24`. Duyệt cảnh, nhãn, tính đúng của thao tác và nhạc trước khi xuất. Nút xuất chỉ mở khi đã có mã cảnh riêng hoặc film.json. Bộ dựng vẫn có thể từ chối cảnh chưa đạt.
5. **Xuất video** tạo một phiên bản mới. **Kiểm tra MP4** kiểm tra bản hoàn chỉnh mới nhất bằng ffprobe. Kết quả này chỉ xác minh thông số kỹ thuật. Đánh giá nội dung và hình ảnh theo từng skill trước khi giao.
6. Trong **Thư viện**, tìm theo sản phẩm, lọc skill, chọn hai hoặc ba bản để so sánh. Nút phát chung lấy vị trí video đầu và chỉ bật tiếng bản đó. Có thể tải từng tệp từ cửa sổ xem.

Với **Reference**, chỉ thả một video MP4, MOV, MKV hoặc WebM. Xem bảng ảnh và tải báo cáo Markdown. Bản phân tích đầy đủ cùng ảnh chi tiết nằm ở đường dẫn `origin` trong metadata của phiên bản.

## Quy ước lưu trữ

**Một nơi giao duy nhất.** Dù chạy bằng panel, `studio.py` hay lệnh riêng của từng skill, bản hoàn thiện đều nằm ở `output/<skill>/<sản-phẩm>-NN/vNNN/` với cùng tên tệp: `video.mp4`, `cover.jpg` (hoặc `subtitles.srt`), `metadata.json`. Các bộ dựng gọi chung hàm `core.workspace.deliver`, hàm này cấp số bản mới, không ghi đè bản cũ và làm mới `output/index.html`. Thư mục như `ban-NN`, `run-…`, `v3` trong `projects/` là bản làm việc, không phải nơi lấy video. Sau khi giao, lệnh tự bỏ bản video trùng và tệp dựng trung gian ở đó, chỉ giữ nguồn, mã cảnh, ảnh soát và báo cáo. Tệp `da-giao.json` ghi video đã giao ở đâu.

**Science** lấy ý từ lời mở đầu, dùng bìa theo nội dung và cho phép nhập câu gợi mở. **Papercraft và Realtoon** có các mã bìa theo dịp gồm `co-ban` `xuan` `he` `thu` `dong` `tet` `valentine` `8-3` `30-4` `1-6` `trung-thu` `20-10` `halloween` `noel` `sale` `sale-luong-ve` `flash-sale` `black-friday` `sale-12.12` và `auto`. Viết có dấu như "Tết", "8/3" cũng nhận. Mã lạ thì lệnh dừng, không tự đổi sang loại khác.

| Cách tạo | Chọn bìa |
| --- | --- |
| Panel | Ô **Câu gợi mở trên bìa** cho Science, **Loại bìa** và **Tiêu đề bìa** cho các phong cách khác |
| `studio.py prepare` hoặc `batch` | `--cover tet --cover-title "DẪN\|NHẤN" --cover-sub "Tên hàng"` |
| Papercraft `batch.py prep` | như trên |
| Realtoon `studio.py new` | như trên |
| Science `film.py new` | `--cover-title "DẪN\|NHẤN" --cover-sub "Tên hàng"` |

| Đường dẫn | Chức năng |
| --- | --- |
| `.agents/skills/<tên>/` | Hướng dẫn, manifest, mã, tài nguyên và kiểm thử riêng cho skill |
| `config/` | Đường dẫn, thứ tự hiển thị, cấu hình âm thanh, dựng và kiểm tra |
| `core/workspace/`, `core/quality/` | Đăng ký skill, cấp phiên bản, kiểm tra MP4 |
| `pipeline/studio_jobs.py` | Quy trình cho cả web và dòng lệnh |
| `panel/`, `studio.py` | Web cục bộ và điểm vào dòng lệnh |
| `assets/`, `papercraft/kit/` | Tài nguyên dùng chung. Xem vị trí trong workspace.yaml |
| `inputs/inbox/` | Bộ nguồn nhận từ panel, theo mã tác vụ |
| `inputs/products/<sản-phẩm>/` | Voice, ảnh gốc, ảnh tách nền, texture, timeline và tài liệu |
| `projects/<skill>/<sản-phẩm>-NN/` | Dự án đang biên tập, storyboard, dữ liệu chạy thử và revisions |
| `output/<skill>/<sản-phẩm>-NN/vNNN/` | video.mp4, cover.jpg, metadata.json và các tệp preview, review, source theo kết quả thực tế |
| `output/reference-analysis/` | Báo cáo mẫu và bảng ảnh |
| `output/comparisons/`, `output/releases/` | Bản so sánh và gói skill đã nhập |
| `references/`, `tmp/studio/`, `archive/` | Phim mẫu, nhật ký tạm, bản sao cấu hình và bảng đối chiếu cũ |

NN là số bộ nguồn. vNNN là lần xuất của từng dự án, độc lập với phiên bản skill. Dựng thử cũng tạo phiên bản riêng. Bản nhập trước đây giữ số theo tên cũ. Những thư mục cũ và báo cáo HTML liên kết chéo được giữ tại chỗ. Bảng `archive/migration-map.json` nối các đầu ra cũ với thư viện. `studio.py migrate` nhập các đầu ra theo quy ước cũ và bỏ qua những phiên bản đã tồn tại. Các cảnh thử rời rạc, bản nháp không có video cuối và tệp trung gian vẫn nằm tại vị trí ban đầu.

## Dòng lệnh

Từ gốc kho mã, với môi trường ảo đã kích hoạt.

```powershell
python studio.py panel --open
python studio.py skills
python studio.py prepare science --input inputs/inbox/bo-nguon --name giay --cover tet
python studio.py batch realtoon --input inputs/inbox
python studio.py preview science giay-06 --range 9.24:17.24
python studio.py render science giay-06
python studio.py qa science giay-06
python studio.py compare giay-06 --skills science realtoon
python studio.py gallery
python -m unittest tests.test_studio tests.test_delivery
```

Lệnh batch chuẩn bị mỗi thư mục con thành một dự án. Dùng một thư mục lô riêng để tránh nhập lại toàn bộ lịch sử inbox. Dùng `studio.py gallery` để làm mới trang ngoại tuyến sau khi đổi thư viện bên ngoài panel.

## Phim Science vẽ theo voice

Science V10.2 có đường làm riêng cho phim giao đi, chạy bằng `.agents/skills/science-product-video/scripts/film.py` và mở đầu bằng lệnh `new`. Dự án nằm trong `projects/science/<tên>`, bản xong tự vào Thư viện. Panel chưa mở được dự án loại này để sửa, panel vẫn dùng bộ dựng V8 cho bản nháp. Xem [SKILL.md](../.agents/skills/science-product-video/SKILL.md).

## Video âm nhạc giấy

Dùng [papercraft-music-video](../.agents/skills/papercraft-music-video/SKILL.md) khi nhận lời bài hát hoặc đoạn nhạc. Skill dựng hoạt hình giấy nhiều lớp với keyframe, lời hiện theo mốc và ảnh bìa. Tạo, soát và xuất bằng dòng lệnh riêng của skill. Dự án và bản giao dùng thư mục Papercraft của Studio. Bản xuất xuất hiện trong Thư viện và có thể chạy **Kiểm tra MP4** từ panel.

## Thêm skill

Chạy `python studio.py new-skill cinematic-product-video`. Bổ sung hướng dẫn, bộ dựng, kiểm thử và manifest. Chọn bộ điều hợp tương thích trong `pipeline/studio_jobs.py` hoặc viết bộ mới khi định dạng khác. Kiểm tra nguồn mới, từ chối bản nháp, dựng thử, xuất, kiểm tra và chạy lại để xác minh không ghi đè. Đổi `manifest.draft.json` thành `manifest.json` khi sẵn sàng. ID chữ thường, số và gạch nối, duy nhất trong kho. Tên thư mục skill khớp trường name, trường output trùng id. Studio tự đọc registry khi tải lại trang. Dùng `config/skills.yaml` để đổi thứ tự hoặc tạm ẩn skill.

Chỉ đưa mã, hướng dẫn, cấu hình, kiểm thử và tài nguyên dùng chung được phép phân phối lên Git. Giữ voice, ảnh nguồn, dự án, tệp xuất và báo cáo riêng trên máy.
