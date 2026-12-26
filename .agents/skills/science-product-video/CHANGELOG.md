# science-product-video

## 10.3.0

- Bộ giải tay giới hạn độ sâu của khuỷu theo chiều dài nhìn thấy của cả hai đoạn tay. Giữ nguyên chiều dài xương và điểm nắm. Khi cổ tay đi qua đường thẳng từ vai theo hướng `pole`, bộ giải giữ hướng gập ổn định.
- `check` và `finish` kiểm tra từng tay trên khung hình, phát hiện đoạn tay co ngắn, sai chiều dài xương và khuỷu nhảy đột ngột khi cổ tay di chuyển ít. `armProjection` ghi tỉ lệ thấp nhất cùng mốc thời gian cho từng đoạn.
- Mẫu bàn chải giữ nguyên lời và ảnh gốc. Điều chỉnh hướng khuỷu lúc mở vỉ, cầm bàn chải, thử cốc và lấy điện thoại. Mẫu đi đường và đi xe chuyển hướng khuỷu từ từ khi đổi thao tác.
- Bổ sung kiểm thử hai bên tay trên 12 tạo hình, các mốc 3,73–4,40 giây và trường hợp hướng khuỷu trùng trục vai–cổ tay.

## 10.2.1

- Mỗi phim giữ trọn một bản thu. Tự chép lời nếu thiếu kịch bản. Dùng `at()` để khớp hành động, chuyển biến trong cảnh và phản ứng với từng cụm lời.
- Chọn cảnh cận, bạn diễn và cú nhấn khi hợp lời. Soát hình và tiếng từ đầu đến cuối với bản thu gốc. Giữ bìa theo nội dung.
- `new` lưu mã SHA-256 của tệp gốc và bản WAV trong dự án. `check`, `mix` và `finish` kiểm tra tệp giọng. `finish` phát hiện bản trộn cũ hoặc không khớp.

## 10.2.0

- Bìa Science theo nội dung. Câu gợi mở dùng tiêu đề chỉ định hoặc lời mở đầu. Giao diện tạo thủ công và Đạo diễn V2 ẩn bộ chọn theo mùa khi chọn Science. Bản nháp cũ dùng nền cơ bản khi chưa chọn bìa.
- `cover --sheet` cho bốn biến thể. Phim cũ có thể dùng mã bìa mới từ bộ dựng khi dự án chưa có `noi-dung`.
- Tăng hàng đợi máy chủ xem thử khi tải đồng thời nhiều tài nguyên. Bổ sung cách đặt chữ, nhãn minh họa và kiểm tra đường rút đạo cụ khỏi khuôn mặt.

## 10.1.0

- `film.py new` chọn `fresh` theo mặc định cho cả sáu bảng màu. Nền, mặt, bàn tay và chân có màu sáng hơn. Ảnh sản phẩm vẫn giữ màu gốc. Dùng `--tone original` để chọn lại bảng V10.0.
- Ảnh cận minh họa vào `film.textures` bằng `film.py texture JOB ten=tep.png`. Trang dựng tải riêng và không áp tăng nét sản phẩm. `texture.js` vẽ toàn cảnh, ô cận, kính phóng đại và nhãn.
- `check` và `finish` kiểm tra nhãn trong từng khung sử dụng ảnh minh họa. Kết quả có trong `textures.json` và `qa.json`. Đổi ảnh cận PNG, WebP hay JPEG sẽ làm mới bộ đệm render.

## 10.0.0

- Khi đi hoặc chạy, 12 tạo hình xoay đầu, vai và hông theo hướng di chuyển. Tay xa đi sau thân, tay cầm vật vẫn bám điểm chạm. `profile:0` dùng lại phép chiếu cũ cho một tư thế.
- `stance()`, `swing()`, `contact()` và `actor()` tính vai theo cùng một cách. `mouthPt()` trả về tâm miệng kể cả khi nhân vật nghiêng đầu và đang bước.
- `exposer()` nhận thêm danh sách thời điểm cắt thẳng để tránh chồng bóng giữa hai góc máy.
- Khi phóng ảnh sản phẩm và ảnh trên bìa, bộ dựng tăng tương phản cục bộ có giới hạn và nội suy theo độ trong suốt. Tệp nguồn giữ nguyên. Đặt `"sharpen": false` trong `film.json` để đối chiếu.
- `check` đo độ phóng theo vùng cắt và máy quay, báo từ 2×, ghi `anh.json`. `finish` đưa số đo vào `qa.json`. Sửa trang dựng V10 sẽ làm mới bộ đệm khi render.
- Giữ lịch sử vai, bìa, kiểu và so khớp phim từ V9. Lệnh `layout` kiểm tra các thư viện mẫu cần trước khi đổi bản nháp.

## 9.10.0

- Phim không còn chung một khung. `film/lib/style.js`: 4 kiểu tiêu đề, 4 kiểu phụ đề, 5 kiểu chuyển cảnh, 3 kiểu mũi tên giỏ hàng, 6 bảng màu, hai cách món hàng xuất hiện mới (`tung`, `quet`). Chỗ đứng của chữ và vùng an toàn giữ nguyên.
- `film/lib/tren.js`: góc nhìn từ trên xuống, bàn tay của người xem, mặt vở, mặt bàn, nét chữ viết tay.
- Thêm khung mở phim `tu-tren`: phim là chuỗi cảnh quay, mỗi ý một góc máy, dựng bằng `shots()`.
- `new` tự chọn bộ kiểu khác ít nhất 4 trong 7 mục so với 10 phim gần nhất (`projects/science/.kieu-v9.json`), nhắc khi sản phẩm đã có phim. Đổi bằng `film.py kieu JOB chu=nhan`.
- `film.py giong JOB` so chỗ đứng của người, hình mở, hình kết và bộ kiểu với các phim gần nhất. `check` và `finish` chặn phim còn giống. Ngưỡng đo trên 7 phim đã đăng.
- `face()`, `wholeArm()`, cách trộn tiếng và bìa giữ nguyên. Phim tạo từ bản cũ không bị ảnh hưởng.
- Gộp với bản 9.9.0 trên máy, giữ nguyên hai khung `tuong-tac` và `rot-nuoc`, `contact()`, `route()` và lệnh `dedup`. Hai khung này cũng dùng bộ kiểu mới.

## 9.9.0

- Mở dự án bằng `tuong-tac` nếu lời đọc chưa gợi ý chuyến đi, xe, rót nước hoặc thao tác cần bàn. `rot-nuoc` minh hoạ thao tác hai tay. Có thể chọn lại bằng `--layout` hoặc `film.py layout` khi còn ở bản nháp.
- `route()` đi theo mốc, dừng, đổi hướng và vung tay. `contact()`, `palmAt()` và `carry()` cho tay với, nắm, ấn và nhả. Cửa, rèm, lá, ánh nắng và dòng nước thay đổi theo thao tác trong hai bài tập.
- `canh.md` có đường đi và phản ứng của bối cảnh. `check` soát điểm bám đã vẽ, nhắc cảnh thiếu di chuyển và ghi tiếng chân khi dừng. Phép so khung lặp dùng cùng chế độ vẽ để tránh sai lệch màu do đổi bộ vẽ.
- Dự án cũ giữ thư viện đã chép khi tạo. Bản nháp thiếu thư viện mới được giữ nguyên khi yêu cầu bố cục chưa hỗ trợ.

## 9.8.1

- Dáng đứng: tay mở khỏi thân, một tay hơi co. Dáng chạy: khuỷu gập khoảng 90 độ, tay trước lên ngang ngực, thân lao về trước hơn. Dáng ngồi: hai tay đặt trên đùi, `ghe:1` vẽ ghế đẩu đủ bốn chân.
- Xe đạp có đĩa răng, xích, đùi đĩa và bàn đạp quay theo bánh.
- Xe dừng: `chong` đi từ 0 tới 1, hai bàn chân nhấc khỏi xe rồi chống đất, gối hơi chùng, thân xe đứng yên một chỗ.
- Số nhà và đèn trên bức tường chuyển cảnh chỉ sáng khi biển đã vào trọn khung.
- `matchFace()` không để nền hở mép khung. `check` chặn nền hở mép trong đoạn toàn thân.
- Tiếng `step` có gót và mũi giày, `engine` là tiếng nổ đều ở 120 đến 1600 Hz, thêm `phanh`. Ba tiếng này không bị thưa bớt và được nổi tới khoảng -7,5 dB dưới lời, các tiếng khác giữ như cũ.

## 9.8.0

- Nhân vật có đủ thân và chân: `body.js` đứng, đi, chạy, ngồi xe cho cả 12 phong cách. Bước chân tính từ quãng đường nên không trượt ở mọi tốc độ.
- `world.js`: 8 nơi chốn trôi theo nhiều lớp, đổi nơi sau cánh cửa hoặc bức tường lướt qua ống kính. `matchFace()` nối toàn thân với cảnh bàn trên đúng một khuôn mặt.
- `ride.js`: xe máy, xe đạp, người ngồi sau, giỏ trước. Người trên xe tự đội mũ bảo hiểm, để đầu trần chỉ khi `dungXe:true` và xe đứng yên.
- Ba bố cục mở phim `ban-cao`, `hanh-trinh`, `chay-xe`. `new` chọn theo lời đọc, đổi bằng `--layout` hoặc lệnh `layout`. Lời không nhắc tới đi lại thì giữ bàn cao.
- `check` chặn chân trượt, gối gập ngược, chân với hụt, chân hoặc bánh xe dưới y 1440, bánh lăn lệch mặt đường, hai tay rời ghi-đông, xe chạy thiếu mũ.
- `mix` tự thêm tiếng bước chân, máy xe, phanh, gió theo chuyển động đã vẽ. Thêm tiếng `step`, `engine`.
- `face()`, `wholeArm()`, cách trộn tiếng và bìa giữ nguyên. Ngưỡng mới chỉ áp dụng cho phim tạo từ bản này.

## 9.7.1

- Nếp ở khuỷu tay áo cùng tông màu áo, nét mảnh, chỉ hiện khi cẳng tay gập đè lên bắp tay. Vệt sáng dừng trước hõm khuỷu. Hết vạch đậm trên áo vàng, kem, trắng.
- `heads()` nhận cả chuỗi tiêu đề, câu trước hết đúng lúc câu sau tới. `head()` đặc màu tới khung cuối. `check` chặn khoảng hở ngắn hơn nửa giây giữa hai tiêu đề.
- `check` chặn chữ trong cảnh bị mép khung cắt và ảnh sản phẩm che mặt. Phần che đo bằng điểm ảnh còn thấy ở khung cuối, nên hàng nằm sau lưng hay cảnh khác không bị báo nhầm. Món vốn đội, đeo, dán lên mặt thì ghi `"deo": true` trong `film.json`.
- `check` đo tương phản chữ trên khung đã vẽ xong: tiêu đề, nhãn, phụ đề dưới 4,5:1 thì chặn. Chữ trong cảnh dưới 3:1 hoặc bị che gần hết thời gian thì nhắc.
- Giao lại một phim thì giữ dáng bìa của lần trước.
- Ngưỡng mới chỉ chặn phim tạo từ bản này.

## 9.7.0

- Tay áo vẽ liền một khối từ vai tới cổ tay, hết gờ ở khuỷu. Nếp vải mọc từ hõm khuỷu, gập nhiều mới rõ. `wholeArm()` thay cho `foreArm()`.
- Huy hiệu bìa đo trên chính hình người, mũ, tay áo và hàng, chỉ đặt vào chỗ trống hẳn, cỡ 1, 0,9 hoặc 0,8. Thiếu chỗ thì đổi phía, đổi dáng, sau cùng mới bỏ huy hiệu. Dáng tay chia đều theo `.cover-v9.json`. "Từ Tết năm ngoái" không còn bị hiểu là dịp Tết.
- Nhạc ngắn hơn phim được nối chồng 1,5 giây đúng nhịp, trước đây nhỏ hẳn đi ở giây 18,8.
- Tiêu đề đặc màu từ khung đầu tiên.
- `new` liệt kê số trong lời đọc để so với ảnh shop, nhắc tên hàng máy nghe khác, báo ảnh hàng dưới 500 px. `finish` không giao khi `canh.md` chưa ghi số trên ảnh shop.
- `check` chặn một cụm chữ hiện ba chỗ cùng lúc, nhắc chữ trong cảnh bị cắt và ảnh sản phẩm che mặt.

## 9.6.0

- `mix` tự thưa tiếng động và hạ mọi tiếng nằm dưới lời đọc: mức cao khoảng -9 đến -12 dB so với giọng, cú nhấn +1 đến +3 dB. Chỗ nghỉ vẫn nổi. `finish` chặn phim lệch mức.
- Bìa dáng `cam`, `khoe` cầm đúng mép hàng: bốn ngón phía sau, ngón cái phía trước, có cổ tay và tay áo. Hàng quá mỏng tự đổi sang dáng `hai`. Huy hiệu ghi "MÙA NOEL", "ĐÓN TẾT", đổi bằng `--badge`, tránh cả tay áo.
- Tiêu đề rõ ngay, màu chữ tối tự pha sáng. Nhòe chuyển động giảm một nửa.
- `check` siết ngưỡng tay giật từ 200 xuống 120, chặn cổ tay gập quá 60 độ và tay xòe cứng quá 1,1 giây.
- Ngưỡng và cách trộn mới chỉ áp dụng cho phim tạo từ bản này.

## 9.5.1

- Nhạc nền xoay vòng ba bài người dùng đã chọn, gọi bằng `--music 1`, `2`, `3` (melodic, energetic, relaxed). Năm bài tự soạn chỉ dùng khi được gọi đích danh.

## 9.5.0

- Bìa có 12 dáng tay, trước đây cả loạt phim chung một dáng. Có dáng cầm, giơ, ôm sản phẩm. Dáng, phía đứng và khung cảnh tự đổi theo từng phim, chọn tay bằng `--pose --side --scene`. Loại noel có 4 khung cảnh. Huy hiệu tự tìm chỗ không che hàng, mặt và tay. Lời đọc nhắc Tết thì `auto` lấy bìa Tết.
- Cẳng tay luôn liền với vai: `fore()` vẽ cả bắp tay. Thêm `bridge` cho cảnh bảng che mất vai.
- `scenes()` gạt thẳng giữa hai cận cảnh sát nhau, hết lóe sân khấu phóng to khoảng 0,25 giây.
- `check` chặn tay giật mạnh ở phim tạo từ bản này.
- Nhạc nền xoay vòng theo phim, đổi bằng `--music`. Thêm 5 bài tự soạn ở `assets/music`, sinh bằng `scripts/nhac.py`, chọn tay cho tới khi nghe duyệt.

## 9.4.0

- Cách làm mới rút từ 45 phim làm lại đã được duyệt: vật trên tay từ khung đầu, mỗi cụm lời một việc làm bằng tay, có bạn diễn, máy luôn trôi, cận cảnh mở ra từ vật đang cầm.
- Đo độ động. Lệnh `film.py motion`, `render` in kết quả, `finish` không giao phim tĩnh. Ngưỡng chỉ chặn phim tạo từ bản này trở đi.
- `check` thêm: mốc K không tăng dần, tay nhảy trong một khung, mã cảnh trùng phim khác, hai tay đứng yên, bảng cảnh còn trống. `mix` nhắc khi tiếng thưa hoặc lệch mức.
- Bộ khung thêm `act.js` (diễn, cầm, cú nhấn), `do.js` (mắt miệng cho đồ vật, nhãn, bảng treo, bảng lưu ý, kính lúp), `into` `scenes` `wipe` cho cận cảnh. Sửa viền tay áo thừa khi `slide` lớn hơn 1.
- Khung khởi đầu viết lại, `new` kẻ sẵn `canh.md` theo từng cụm lời, `cast` hiện bối cảnh và bạn diễn của các phim trước.
- Thêm hai phim mẫu: bàn chải và calcium.

## 9.3.0

- Video chỉ lưu một nơi: giao xong thì bản trùng và tệp dựng trung gian trong `projects/` được bỏ, nguồn và mã cảnh giữ nguyên.
- Chọn loại bìa ngay lúc tạo dự án: `film.py new … --cover tet --cover-title "DẪN|NHẤN"`. Bản nháp V8 cũng nhận `--cover`.
- Tên dự án không kèm đường dẫn thì tự nằm trong `projects/science/`. Bộ dựng V8 chạy lẻ cũng tự giao vào `output/science/<tên>/vNNN/`.
- Lệnh giao in đường dẫn video, bìa và làm mới thư viện.

## 9.2.0

- Mỗi phim có ảnh bìa riêng theo nét Science: 19 loại cùng mã với Papercraft (mùa, ngày lễ, khuyến mãi), dùng nhân vật và phong cách của phim, tự chọn theo ngày đăng.
- Lệnh `film.py cover` làm bìa, đổi loại hoặc vẽ thử đủ 19 loại. `finish` luôn xuất `anh-bia.jpg`. Đổi bìa không phải dựng lại hình.

## 9.1.1

- Sáu phong cách nam có kiểu tóc riêng: tóc rối, vuốt ngược đeo kính, xoăn, đầu đinh, rẽ giữa, mái ngang. Đường phố đeo tai nghe thay mũ, vào bếp mặc áo đầu bếp thay tạp dề.

## 9.1.0

- Hai nhân vật: một nam giữ gương mặt đã duyệt, một nữ vẽ cùng nét. Mỗi người 6 phong cách gồm kiểu tóc, trang phục và phụ kiện. Hai phim mẫu vẫn vẽ ra như cũ.
- `film.py cast` chọn vai: theo sản phẩm nếu hàng dành riêng cho nam hoặc nữ, còn lại thay phiên. Các phim cùng sản phẩm không lặp phong cách cho tới khi dùng hết. Lịch sử nằm ở `projects/science/.cast-v9.json`.
- Phim cùng sản phẩm phải khác bối cảnh và cảnh mở đầu.

## 9.0.0

- Đường làm phim mới `scripts/film.py`: mỗi phim vẽ riêng cho lời đọc, thay cho việc chọn cảnh theo từ khoá. Chưa vẽ lại khung khởi đầu thì không giao được.
- Bộ khung `film/lib`: tay có xương dài cố định và 10 dáng bàn tay, chất lỏng và kem, đồng hồ vẽ, máy quay nhiều lớp, nhoè chuyển động, chữ, mũi tên giỏ hàng.
- Âm thanh cân theo giọng đọc, nhạc nín trước cú nhấn, máy nghe lại để kiểm tra độ rõ lời.
- `check` soát chiều dài tay, với quá tầm, giật, chữ tràn khung, vị trí mũi tên giỏ hàng.
- Hai phim đã duyệt làm mẫu trong `film/examples`. Xem [cách làm phim](references/film.md).
- Quy trình V8 vẫn chạy cho bản nháp hàng loạt, chuyển sang [tài liệu riêng](references/workflow-v8.md).

## 8.0.0

- Tích hợp GSAP vào mẫu mặc định. Lên lịch theo thời gian từng từ, giới hạn số thẻ, ưu tiên điểm nhấn và giữ cặp so sánh đồng thời. Xuất danh sách thẻ đã chọn và đã bỏ.
- Đưa mẫu so tông vào thư viện chung, thêm ánh sáng hồng mận cho bề mặt môi và cửa sổ quán trà cho cảnh vành ly. Dùng màu theo nhóm sản phẩm ở cảnh giới thiệu.
- Dùng lại bộ bìa Chibi và phụ đề an toàn. Bảo toàn cấu hình cũ khi tiếp tục dự án cũ. Xem [cách sử dụng V8](references/v8.md).

## 7.1.0

- Mặt cận và toàn trong cảnh son dùng chung nét vẽ. So tông cùng sáng, giữ nước da của vai. Đổi cảnh sinh hoạt và cảnh kết theo câu chuyện.
- Mô phỏng nét cọ riêng cho từng môi. Tính vị trí vành ly từ khuôn mặt và chỉ cho hiện dấu sau tiếp xúc. Lưu thời điểm chạm vào báo cáo và kiểm tra sai lệch trước khi giao.
- Dùng lại bộ bìa Chibi của Papercraft cho plan 7, hỗ trợ chọn chủ đề và nhân vật từng phim. Có thể chọn lại ảnh khung sạch.
- Thử nghiệm trên Canvas kiểm tra vùng đổi màu và tua lại. Thử âm tính cho thao tác sai thứ tự, ly rời môi.

## 7.0.0

- Chọn cảnh son môi theo cụm lời, tách lớp màu, rãnh khô và phản sáng, điều khiển biểu cảm và góc nhìn.
- Kiểm tra ảnh ẩn chữ và video mã hóa giữa các phim, báo cảnh ít chuyển động. Thử bố cục khác cho cảnh mở và kết của mẫu son tự động.
- Giữ nhóm từ và mã màu khi chia phụ đề. Đọc references/v7.md để chạy và hiểu giới hạn của phép kiểm tra.

## 6.0.3

- Bỏ tiếng rót trong cả hai góc máy, giữ hiệu ứng hình ảnh và các âm thanh khác.
- Bỏ qua tiếng rót khi dựng lại kế hoạch cũ. Các cảnh dùng nước cho việc khác vẫn có âm thanh.

## 6.0.2

- Hai góc rót cà phê dùng chung quỹ đạo dòng chảy, bọt, phản chiếu, mức chất lỏng và giọt rơi sau khi ngừng rót.
- Căn âm thanh rót theo lúc dòng chạm mặt cà phê, kể cả cảnh có đoạn dẫn.

## 6.0.1

- Bỏ toàn bộ thẻ chú thích tự động trên phụ đề và bìa, giữ nguồn trong dữ liệu.
- Sửa chân trụ, hướng gập gối, bước đi, nhịp âm thanh, hướng cổ tay và điểm bám khi mở nắp.
- Giữ tay cầm xuyên cảnh, đổi phía trên màn hình khi chuyển giữa góc đối diện và góc người cầm.

## 6.0.0

- Chia cảnh theo cụm hành động, kiểm tra lặp góc mở đầu, kết thúc và chuỗi cảnh giữa các lượt phân vai.
- Thêm nhân vật toàn thân, bước đi, ngồi, cúi người, phản ứng, góc nhìn qua vai và các cảnh pha cà phê.
- Cảnh báo bố cục ít thay đổi và vùng tối phẳng kéo dài ở đáy phim. Giữ tọa độ phụ đề 5.0.1 cùng lịch sử xoay vai.

## 5.0.1

- Bỏ thẻ “MINH HỌA” trên hình, giữ phân loại mô phỏng trong dữ liệu cảnh.
- Căn phụ đề một dòng theo Papercraft, tâm (540, 1459) và chiều rộng tối đa 684 px. Tách câu dài theo nhịp lời.

## 5.0.0

- Dựng nhiều voice với một ảnh, giữ trạng thái từng dự án và kiểm tra bản xuất trước khi bỏ qua.
- Xoay vòng mười nhân vật, lưu phân vai và cảnh báo lời đọc gần trùng.
- Dựng khung hình song song theo thời gian tuyệt đối và giữ thứ tự khi mã hóa.

## 4.0.0

Khai báo phiên bản và bộ điều hợp cho Studio.
