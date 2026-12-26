# Sản xuất theo thư mục

V8 dùng [chỉ đạo màu và thẻ GSAP](v8.md) cùng quy trình [duyệt chất liệu, biểu cảm và hình ảnh từng lô](v7.md). Lịch sử phân vai dùng chung với V5 và V6.

Chạy PowerShell tại gốc FrameFoundry Studio. Đường dẫn nguồn có thể ở ngoài workspace. Quét các tệp trực tiếp trong một thư mục sản phẩm, đúng một ảnh PNG, JPEG hoặc WebP và ít nhất một WAV, MP3, M4A hoặc FLAC. Tên có dấu và khoảng trắng được hỗ trợ. Lời được nhận dạng cục bộ bằng pipeline tiếng Việt. Lần đầu có thể tải trọng số nhận dạng và tách nền.

```powershell
$py = '.venv/Scripts/python.exe'
$kit = '.agents/skills/science-product-video'
$src = 'D:\Source-Video\San-pham'
& $py -B "$kit/scripts/batch.py" $src --prepare-only
```

## Trước khi xuất

- Với plan V8, kiểm tra các mốc trong `storyboard/motion.json`. Đọc cả `omitted`. Duyệt thương hiệu, đơn vị và mã màu trước khi giữ thẻ. Lần đầu cần thư viện GSAP theo [hướng dẫn V8](v8.md).

- Đọc báo cáo JSON mới được in ở cuối lệnh. Mở từng dự án trong `projects/science/<tên>`. Kiểm tra `timeline.json`, `character.json`, `plan.json`, `story.js` và `storyboard/review.jpg`. Đối chiếu tên hàng, phủ định, giá và đơn vị với bản thu. Không chỉnh tệp nguồn của người dùng. `sources.json` khóa đầu vào. Nếu cần sửa chữ hiển thị, sửa captions và tiêu đề trong plan. Với bìa Chibi V8, đặt poster.title, poster.sub và kiểm tra storyboard/cover-test.jpg theo [hướng dẫn bìa](v7.md). Khi cần thay timeline, giữ bản cũ ở revisions, đối chiếu lại voice và cập nhật băm timeline trong sources.json sau khi đã xác nhận.
- Mã mẫu mới tạo là điểm xuất phát theo lời. V8 chọn khung hình, tư thế và không gian theo từng cụm từ. Xem [quy tắc chọn cảnh](choreography.md) để biết những thao tác đã có và phần cần biên đạo riêng. Biên đạo riêng từng voice, sửa lời bị ngắt, thay thẻ chung chung, đổi bối cảnh, cử chỉ và nhịp máy theo câu chuyện. Xem các hướng dẫn về diễn xuất, tiếp xúc và bằng chứng trong SKILL.md. Với thao tác đặc thù, bổ sung đạo cụ và mô-đun cạnh story.js, thử đoạn có tiếng và ẩn chữ theo quy trình V4 trước khi xuất. Không dùng lại cùng kịch bản cho các lời gần trùng.
- Với V6 đến V8, chỉnh camera và pose trước khi chỉnh hướng nhìn, di chuyển và âm thanh. Trường stage dùng để phân nhóm. Kiểm tra ảnh thật với từng góc, nhất là khi ảnh có tỷ lệ ngang. Với dự án V5, giữ story.js và các trường stage, side, move cũ. Muốn chuyển lô cũ sang V8, chạy lại với mã lô mới qua `--name`. Lệnh `--rerender` giữ nguyên kịch bản đã biên tập.
- Dựng lại storyboard bằng lệnh prepare khi có sửa. Kiểm tra lời, thẻ chữ, biểu cảm, tính liên tục và hình ảnh trong toàn bộ lô. Không yêu cầu người dùng duyệt từng cảnh nếu họ giao tự chủ.

## Xuất và tiếp tục

```powershell
& $py -B "$kit/scripts/batch.py" $src
```

Lệnh này cũng có thể chạy độc lập để tạo nhanh phim tự động từ đầu đến cuối. Khi người dùng cần bản hoàn thiện, thực hiện phần biên tập ở trên. Công cụ chạy tuần tự từng phim, kiểm tra MP4, kiểm tra bằng chứng nếu plan có proof rồi ghi `output/science/<tên>/vNNN/`. Xem lại từng phim và bảng ảnh, sửa lỗi, chạy lại cùng lệnh. Hiệu chỉnh plan hoặc mã cảnh sẽ tạo bản mới. Không tự gắn nhãn đạt về nội dung chỉ vì đã đạt QA kỹ thuật.

- `--workers 0` tự chọn 1–3 luồng dựng theo CPU, kích thước, số khung và bộ nhớ khả dụng khi có psutil. `--workers 1` cho máy yếu hoặc cảnh có trạng thái tích lũy. Có thể chỉ định 2–4. Mỗi luồng có Chrome riêng, tất cả khung đi vào một bộ mã hóa theo thứ tự. Tránh Math.random, đồng hồ thực và trạng thái tích lũy giữa các khung. Dùng chuyển động theo t và seed cố định. Dùng bản tuần tự để đối chiếu khi cần.
- Bìa Science dùng câu mở đầu của từng phim. Đối chiếu với nội dung trước khi xuất và chỉnh `poster.title` trong `plan.json` khi cần.
- `--name ten-san-pham` đặt mã lô và tiền tố dự án, mặc định theo tên thư mục. Giữ cố định mã này để tiếp tục khi đổi tên thư mục. Dùng mã khác nếu muốn dựng một lô mới từ cùng bộ nguồn. `--rerender` xuất phiên bản mới cho cả lô đã chuẩn bị, giữ vai cũ. Dùng khi muốn áp dụng thay đổi thư viện chung vì bộ nhớ kết quả dựa trên nguồn của từng dự án. Tên tệp được sắp theo số. Bộ nhớ lấy theo mã lô, nội dung ảnh, PCM và thứ tự của các bản trùng âm thanh, nên đổi tên tệp voice không gây dựng lại. Hai tệp trùng âm thanh trong một thư mục vẫn có hai phim và được đánh dấu duplicateAudio. Phim có lỗi được ghi riêng. Đọc logs/batch.log và xử lý mục error rồi chạy lại. Nếu ngắt giữa phim, lần sau dựng lại phim dang dở. Các phim đã có kết quả hợp lệ được bỏ qua.
- `projects/science/.v5/registry.json` là lịch sử phân vai cục bộ chung của V5 và V6. Sao lưu cùng dự án. Mỗi ảnh sản phẩm có một vòng riêng. Ưu tiên người ít được dùng gần đây trên toàn kho và tín hiệu trong lời khi hòa. Mười lượt phân vai liên tiếp cho cùng ảnh không lặp, lượt thứ 11 bắt đầu vòng mới. Vai được giữ ngay từ lúc chuẩn bị. Những phim cũ không có hồ sơ V5 không được tự nhận diện khuôn mặt. Không sửa id hoặc xóa lịch sử để ép xoay vai.
- Hồ sơ 10 nhân vật nằm trong [cast.json](../assets/cast.json). Tạo bảng chân dung bằng `& $py -B "$kit/scripts/cast_sheet.py" output/comparisons/science-v5/nhan-vat.png`. Khi thêm vai, bổ sung tạo hình thật trong ensemble.js, giữ nguyên id cũ, kiểm tra bảng chân dung và các cảnh cận, toàn, cầm đồ.
- Báo cáo ở `output/science/_batches/`. Kiểm tra similar (độ khớp chuỗi từ từ 0,86), duplicateAudio, sameLayoutAs, repeatedInGroup (vai trùng trong nhóm 10 khi trộn các dự án cũ), cycle và danh sách cảnh. V7 so chuỗi góc máy, tư thế, chuyển cảnh và hành động với 10 lượt gần nhất khi phân vai. Xem similarShots nếu vẫn trùng. Kiểm tra thêm direction.warnings và darkFlatBottomSeconds khi duyệt. Lịch sử ghi bản phân cảnh ban đầu. Chỉnh tay sau khi phân vai có thể tạo trùng mới. Đây là chỉ báo theo dữ liệu dàn cảnh, không phải kiểm tra trùng hình ảnh bằng thị giác. Kiểm tra trực quan các phim có cảnh báo. Báo cho người dùng từng voice, vai, bối cảnh, thời lượng, thời gian dựng, dung lượng, QA, liên kết phim và bìa, lỗi còn lại. Giữ toàn bộ dữ liệu sản xuất cục bộ.
