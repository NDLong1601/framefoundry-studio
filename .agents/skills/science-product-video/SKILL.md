---
name: science-product-video
description: Dựng hoạt hình sản phẩm dọc 9:16 từ một bản thu tiếng Việt và ảnh sản phẩm. Giữ nguyên lời và nhịp, tự dàn nhân vật, động tác và bối cảnh theo từng cụm lời. Dùng cho phim Science, sửa phim hoặc dựng nháp theo lô.
---

# Science Product Video V10.3.0

**Mỗi phim dùng trọn một tệp giọng gốc.** Giữ đúng lời, thứ tự, tốc độ và khoảng nghỉ. Chỉ cắt, ghép, thay giọng, đảo câu hay đổi tốc độ khi người dùng yêu cầu rõ. Nếu có nhiều bản thu cần dựng, tạo một phim riêng cho mỗi bản. Không cần người dùng viết kịch bản hay chia cảnh.

Xem [mẫu bàn chải V10.3.0](film/examples/ban-chai-voice/README.md) để nối từng cụm lời với đường đi, điểm chạm tay và thay đổi trong phòng tắm.

## Mức phải đạt

- Nghe hết bản thu rồi tự chọn nơi chốn, mục tiêu và việc nhân vật làm theo từng cụm lời. Ngay khung đầu, cho thấy nhân vật đang làm gì và vì sao.
- Canh điểm chạm, lúc vật thay đổi hoặc lúc lộ chi tiết vào đúng từ đang nói. Dành khoảng nghỉ cho phản ứng của nhân vật và môi trường. Một động tác có thể nối qua nhiều câu.
- Chỉ thêm bạn diễn, cú nhấn hoặc cảnh minh họa khi giúp hiểu lời. Khi lời chuyển sang chi tiết, có thể theo ánh mắt hoặc tay để vào cận cảnh, rồi trở lại đúng vị trí.

- Dùng màu tươi sáng (`fresh`) cho nền, phục trang và chữ. Giữ vùng tối vừa đủ để đọc được chú thích, thấy nét mặt và tách hàng khỏi nền. Không phủ trắng cả khung hay đổi màu ảnh shop.
- Khi lời nhắc đến họa tiết, bề mặt hoặc tình huống khó thấy, lên kế hoạch cho ảnh cận chất liệu (show-texture). Ưu tiên ảnh cận có sẵn. Nếu cần, tạo minh họa dựa trên ảnh thật bằng skill `imagegen` và đánh dấu “Minh họa AI” suốt thời gian hiện. Xem [cách đặt ảnh và kiểm nhãn](references/film.md#3e-ảnh-cận-minh-họa-show-texture).
- Dàn cảnh theo công dụng sản phẩm. Thấy nhân vật đi đến chỗ cần làm việc, dừng, chạm đúng vật và quan sát kết quả. Trong một căn phòng cũng có thể đi từ kệ tới gương hoặc từ cửa tới bồn rửa. Cho thấy vật hoặc môi trường thay đổi ngay sau tác động.
- Xen toàn thân lúc di chuyển với cận tay lúc dùng và phản ứng sau đó. Chọn tư thế kết phù hợp với kết quả, giữ món hàng dễ thấy khi mời mua. Chỉ dùng bàn khi thao tác cần mặt bàn. Tránh lặp đường đi, cảnh mở và tư thế chỉ giỏ của phim trước.
- Độ động từ 30% ở 5 giây đầu, không lúc nào hình đứng. `finish` chặn phim dưới 22%.
- Mỗi bản thu viết riêng `story.js`. Không viết khung chung hay hàm sinh cảnh rồi đổi chữ cho nhiều phim. Làm xong chắc một phim mới sang phim sau.

## Tránh lặp cảnh

- Chọn góc nhìn và vị trí từ việc đang diễn. Cùng một nơi có thể kể nhiều ý nếu nét mặt, thao tác và trạng thái đồ vật thay đổi hợp lý.
- Xem bộ kiểu `new` gợi ý rồi chỉnh theo bản thu. Mở và kết theo lời thật. Đừng tự thêm một màn hàng rơi hoặc mời mua.
- Chạy `film.py giong JOB` ngay khi có nháp đầu, đừng đợi tới lúc giao.
- Món hàng vẽ bằng AI phải ghi số đo thật có đơn vị nếu shop có ghi. Không có thì không tự đặt số, báo người dùng.

## Chọn đường làm

| Việc | Làm theo |
| --- | --- |
| Phim giao đi, mỗi bản thu một phim | Quy trình dưới đây, đọc [cách làm phim](references/film.md) trước khi vẽ |
| Sửa phim đã có | Mục "Sửa phim đã duyệt" |
| Nhiều bản nháp nhanh từ một thư mục voice | [Bản nháp tự động V8](references/workflow-v8.md) và [theo lô](references/batch.md). Nói rõ với người dùng đây là bản nháp |
| Dự án cũ có `plan.json` | Giữ bộ dựng cũ `scripts/studio.py` |

## Quy trình

Chạy PowerShell từ gốc framefoundry-studio.

```powershell
$env:PYTHONUTF8='1'
$py='.venv/Scripts/python.exe'
$film='.agents/skills/science-product-video/scripts/film.py'
$job='projects/science/ten-san-pham-01'      # kịch bản thứ hai là -02
```

1. **Nghe đúng tệp gốc và xem ảnh.** Xác định sản phẩm, phân loại và tình huống được nói tới. Đặt `$src` đến thư mục đầu vào, dùng đúng tên tệp thực tế.

   ```powershell
   & $py -B $film new $job --voice "$src/voice.wav" --product "$src/anh-chinh.png"
   ```

   Có bản chép lời khớp với tệp này thì thêm `--script "$src/voice.txt"`. Nếu thiếu, `new` tự nhận dạng lời. Nghe đối chiếu, nhất là tên hàng, số lượng và câu cuối. Nếu cần sửa bản chép, ghi đủ lời vào `script.txt` trong dự án rồi chạy `& $py -B $film words $job` trước khi chia cảnh. Chỉ dùng `--timeline` khi mốc thời gian lấy từ đúng bản thu.

   Mặc định bìa theo nội dung. Chọn câu hỏi được giải đáp trong phim. Khi chưa có tiêu đề, trình dựng gợi ý từ câu mở đầu, cần soát lại ở bước 6.

   Nếu độ khớp dưới 80% hoặc có dòng `NGHE LẠI`, nghe lại đoạn lệch và kiểm tra cặp tệp. Giọng gốc là chuẩn. Chỉnh `CAP` trong `words.js` để ngắt phụ đề.

   So các số nghe được và dòng `SO VỚI ẢNH SHOP` với từng ảnh. Điền “Số trên ảnh shop” trong `canh.md` hoặc ghi “không có số” khi ảnh không ghi. Nếu thông tin mâu thuẫn, báo rõ câu và mốc giây để người dùng xác nhận trước khi đăng. Giữ nguyên bản thu.

   Xem vai trong `film.json`, tự chọn trang phục hợp nơi chốn và công việc. Nếu giọng nằm ngoài thư mục sản phẩm, thêm `--product-id ten-san-pham` khi tạo dự án để nhận ra các phim cùng sản phẩm.

   ```powershell
   & $py -B $film cast                                # các phim trước dùng vai nào
   & $py -B $film cast $job --look nu-dao-pho         # đổi vai hoặc phong cách
   & $py -B $film cast --sheet                        # vẽ bảng 12 phong cách để xem
   ```

   Chọn bố cục mở theo việc cần làm trong câu đầu. Khi chưa có bản chép, xem kỹ bố cục mặc định của `new` trước khi vẽ.

   | Bố cục | Dùng khi | Có sẵn |
   | --- | --- | --- |
   | `tuong-tac` | mặc định hoặc có thao tác tại chỗ | [đi lấy đồ, quay lại, mở cửa và đặt xuống](film/starter/tuong-tac/story.js) |
   | `rot-nuoc` | nhấn giữ, hai tay phối hợp với dòng nước | [đưa cốc vào, nhấn nút, nhả và đi tiếp](film/starter/rot-nuoc/story.js) |
   | `hanh-trinh` | câu chuyện đi từ chỗ này sang chỗ khác | toàn thân đi, chạy, qua cửa |
   | `chay-xe` | lời nói tới xe, mũ bảo hiểm, chở nhau | xe máy hoặc xe đạp trên phố, dừng lại |
   | `ban-cao` | cần mặt bàn để làm việc | nửa người sau mặt bàn, k .92 |

   ```powershell
   & $py -B $film layout $job                 # xem đang dùng bố cục nào và lời đọc gợi ý gì
   & $py -B $film layout $job hanh-trinh      # đổi bố cục khi chưa vẽ. Có thể ghi ngay ở lệnh new: --layout hanh-trinh
   ```

2. **Lập bảng cảnh trong `canh.md`.** Mỗi dòng ghi mốc giây, cụm lời, nơi chốn, hướng nhìn, điểm đi và dừng, lúc chạm hoặc nhả, kết quả nhìn thấy và phản ứng. Ghi cỡ cảnh và tiếng nếu cần. Khi nhiều cụm cùng kể một việc, giữ liên tục vị trí tay và vật. Ghi “không dùng” nếu phim không có bạn diễn hoặc cú nhấn.

3. **Vẽ `story.js`.** Ghi bối cảnh, việc mở đầu và bạn diễn nếu có vào dòng đầu. Lấy mốc từ `words.js` bằng `at('mở ra')` hoặc `at('bàn chải', 2)` nếu đó là lần thứ hai. Thay ví dụ bằng đúng từ trong bản thu. Dùng `PAUSES` để canh phản ứng. Theo [hướng dẫn di chuyển và chạm vật](references/film.md#di-chuyển-và-chạm-vật), cho nhân vật nhìn và tiến tới trước khi chạm. Thay cảnh mẫu bằng nơi chốn, đạo cụ và cách diễn riêng rồi mới xoá dòng `DRAFT`.

   Đọc trọn một phim mẫu trước khi vẽ, để lấy mức hoàn thiện chứ không chép cảnh. Hai phim nên đọc trước: [bàn chải](film/examples/ban-chai/story.js) (diễn tay với vật, bạn diễn là con mèo) và [calcium](film/examples/calcium/story.js) (bảng dáng, cận cảnh nhiều ý, bảng lưu ý thực phẩm). Thêm [đồng hồ](film/examples/dong-ho/story.js) và [sữa rửa mặt](film/examples/sua-rua-mat/story.js) cho cận cảnh máy móc, da và chất lỏng.

4. **Soát hình tĩnh, rồi thử 5 giây đầu.** Sửa tới khi `check` đạt và tự mắt thấy từng bàn tay đúng. Đo 5 giây đầu trước khi dựng cả phim, dưới 30% thì thêm hành động chứ đừng chỉ lắc máy.

   ```powershell
   & $py -B $film check $job
   & $py -B $film sheet $job                                # cả phim, 25 khung
   & $py -B $film sheet $job --range 11 13 --every 0.1 --out tay   # soi một thao tác
   & $py -B $film render $job --window 0 5                  # thử mở đầu, in độ động
   & $py -B $film render $job --window 15.5 18              # thử đoạn cần soi, thay giây theo lời
   ```

   `check` báo mốc K không tăng dần, tay nhảy trong một khung, tay với quá tầm, chữ tràn, mã cảnh trùng phim khác, đoạn hai tay đứng yên và dòng `canh.md` còn trống. Nó cũng chặn cùng một cụm chữ hiện ở ba chỗ một lúc, chữ trong cảnh bị mép khung cắt, ảnh sản phẩm che mặt nhân vật, khoảng hở ngắn giữa hai tiêu đề và tiêu đề, nhãn, phụ đề có tương phản dưới 4,5:1 trên nền thật. Món vốn đội, đeo hay dán lên mặt thì ghi `"deo": true` vào `film.json`. Cảnh toàn thân và đi xe bị chặn khi chân trượt trên đất, gối gập ngược, chân với hụt, chân hoặc bánh xe xuống dưới y 1440, bánh lăn không khớp mặt đường, hai tay cùng rời ghi-đông, xe chạy mà thiếu mũ, nền hở mép khung. Dòng XEM về chữ trong cảnh khó đọc hoặc bị che thì mở đúng giây đó ra xem, rồi đổi màu, dời nhãn hoặc bỏ nhãn.

5. **Viết `cues.py` rồi trộn.** Đặt tiếng thao tác cần nghe đúng điểm chạm và giữ lời rõ. Tiếng bước chân, xe và gió lấy từ chuyển động, có thể tắt bằng `BUOC=False`. Dùng `HERO=None` nếu lời không có chỗ nhấn riêng. Thêm `--music none` để chỉ giữ giọng và tiếng thao tác.

   ```powershell
   & $py -B $film mix $job
   ```

6. **Làm ảnh bìa theo nội dung phim.** Dùng cùng nhân vật, ảnh sản phẩm và chi tiết đặc trưng của phim. Chọn một câu hỏi hoặc tình huống cụ thể trong lời, chia thành hai dòng ngắn và để tên hàng trong dòng phụ. Câu được giải đáp bằng hình ảnh trong phim. Không chọn theo lịch. Để trống huy hiệu nếu không có thông tin cần nhấn.

   ```powershell
   & $py -B $film cover $job --title "DẤU CHÂN MÈO|Ở ĐÂU NỮA?" --sub "Bàn chải Dencare"
   & $py -B $film cover $job --pose suy         # đổi dáng tay, mặc định tự xoay vòng
   & $py -B $film cover $job --sheet            # so bốn bố cục bìa của phim
   ```

7. **Dựng và giao.** Dựng lại chỉ phần đã đổi bằng `--parts`.

   ```powershell
   & $py -B $film render $job
   & $py -B $film finish $job
   ```

   Xem và nghe hết `video.mp4`, đối chiếu bản thu từ câu đầu tới cuối, cả khoảng nghỉ. Soát từng mốc lời với hình, phụ đề, điểm chạm và phản ứng. Nếu lệch, sửa hình hoặc tiếng phụ rồi kiểm tra lại. Mở `ban-NN/review-final.jpg` và `cover.jpg`. Chỉ giao tại `output/science/<tên>/vNNN/`. Trả hai đường dẫn `video.mp4` và `cover.jpg` mà `finish` in ra.

## Soát bằng mắt, máy không thấy được

- Bàn tay: đúng mặt lòng hay mu, ngón cái đúng bên, hai tay không đè nhau, vật nằm giữa lòng tay và ngón chứ không dán lên trên.
- Tay rảnh đặt bàn (`rest`), nắm hờ (`relax`) hoặc cầm món đồ của cảnh. Xòe tay (`open`) chỉ để giật mình, vẫy hay khoe, dưới 1 giây.
- Tay trước không che món đồ đang nói tới: vẽ `fore()` trước, món đồ sau, `hand()` sau cùng. Đồ nằm trong túi hay hộp thì cắt phần thò ra dưới đáy.
- Chân, tay phóng to trong cận cảnh có hình thật: đầu gối, bắp chân, cổ chân, mu bàn tay. Không vẽ thành cột hay thêm khoanh lạ ở khớp.
- Cẳng tay nối liền với tay áo. `fore()` vẽ cả bắp tay nên tay không đứt ở mép bàn. Vật cầm trước ngực che mất vai thì đặt `bridge`, xem cách làm phim.
- Chữ không bị tóc, đầu bạn diễn hay tay che. Ngón tay không che con số đang nói tới.
- Mắt nhìn vào thứ đang nói tới. Sản phẩm không che mặt.
- Ẩn chữ đi vẫn hiểu cảnh đang nói gì.
- Tiêu đề, nhãn trong cảnh và phụ đề không nói cùng một cụm trong một lúc, và không nói ngược nhau.
- Số đếm dừng đúng con số lúc lời đọc vừa đọc tới.
- Phim mới cùng sản phẩm cần cách diễn phù hợp bản thu mới. Khi sửa phim để so sánh, giữ các phần người dùng muốn đối chiếu.
- Màu, cơ chế, mặt cắt tự vẽ có nhãn "Minh họa". Đối chiếu công dụng, số đo và giá trong lời với nhãn hàng. Báo cho người dùng những chỗ chưa xác thực.
- Thực phẩm bảo vệ sức khỏe phải có bảng lưu ý "không phải là thuốc" hiện theo lời, dùng `luuy()`. Nhắc người dùng về giấy xác nhận nội dung quảng cáo.
- Soát bìa khi thu nhỏ. Câu gợi mở phải đọc được, sản phẩm hiện rõ và nội dung khớp cảnh. Tránh hứa chữa khỏi, lời tuyệt đối hoặc giá cố định.
- Nếu lời nói tới cảnh quay thật mà thiếu tư liệu, báo rõ phần thiếu. Gắn nhãn minh họa cạnh chi tiết, trong vùng đọc được khi có giỏ hàng. Tránh để tay quét qua mắt khi rời khuôn mặt.
- Đối chiếu giá với đúng lựa chọn, số lượng và điều kiện giảm. Báo phần chưa xác minh. Nếu lời mời bấm giỏ, cho thấy đúng lựa chọn và giữ chữ đủ lâu để đọc. Khi chưa xác minh quyền nhạc, dùng `mix JOB --music none`.
- Người ngồi trên xe tự đội mũ bảo hiểm. Muốn để đầu trần thì xe phải đứng yên: `dungXe:true`, `chong:1` và ghi "Xe đang đỗ" suốt cảnh.
- Khi đi, chân chống bám sàn và tay rảnh vung ngược chân. Khi dừng, mắt nhìn đích trước khi tay tới. Soát khung trước, đúng lúc và sau khi chạm. Vật giữ nguyên chỗ tới khi được cầm và đứng yên trên bệ khi đã nhả. Kiểm tra chân, đầu, sản phẩm và chữ ở cả cảnh rộng lẫn cảnh cận.
- Đổi nơi chốn thì đổi sau bức tường lướt qua ống kính, xem khung giữa có lẫn hai nơi không.
- Mũi tên giỏ hàng chỉ ở cảnh cuối, dùng `cart()`, giữ x 112 và đỉnh không quá y 1108.

## Sửa phim đã duyệt

Kiểm tra `sources.json` để giữ đúng bản thu. Khi `check` báo sai tệp, khôi phục đúng `voice.wav` hoặc đường dẫn trong `film.json`. Không sửa mã kiểm tra để bỏ qua lỗi. Nếu bản trộn đã cũ, chạy lại `mix`.

Góp ý áp dụng cho cả loạt phim thì sửa một phim làm mẫu và đưa cách làm mới vào skill cho các phim sau. Chỉ dựng lại các phim cũ khi người dùng yêu cầu.

Sửa đúng thứ người dùng nêu, giữ nguyên bố cục, cỡ nhân vật, vị trí chữ và nhịp của phần còn lại. Nếu góp ý hiểu được hai cách, chọn cách hẹp hơn. Sửa mã trong chính thư mục dự án, dựng lại các phần bị ảnh hưởng, so ảnh trước và sau ở cảnh không sửa rồi mới giao. Bản cũ vẫn còn trong `output`, bản mới nhận số mới.

## Bộ khung

`new` chép bộ khung vào dự án nên khi nâng cấp, phim cũ giữ nguyên. Các ngưỡng kiểm tra áp dụng theo phiên bản lúc tạo.

- 9.4 đến 9.6 lần lượt kiểm tra độ động và tay nhảy, tay giật mạnh, rồi siết ngưỡng giật và thêm cổ tay gập, tay xòe cứng, mức tiếng động.
- 9.7 thêm chữ lặp ba chỗ và dòng “Số trên ảnh shop”. Bản 9.7.1 thêm chữ bị cắt, hàng che mặt, tiêu đề hở và tương phản chữ.
- 9.8 thêm chân, xe, mũ bảo hiểm và tiếng bước chân tự sinh. Từ 9.9, `check` còn soát độ lệch của tay khi giữ vật bằng `contact()`.
- 9.10 thêm bước so với các phim gần nhất.
- 10.0 thêm xoay thân theo bước chân, xử lý ảnh khi quay cận và báo độ phóng trong `anh.json`. Khi soát, xem cả nhịp giảm tốc trước khi tay chạm vật và khung phóng lớn nhất của từng ảnh. Chữ quá nhỏ trên nhãn cần ảnh nguồn lớn hơn.
- 10.1 mặc định dùng bảng màu sáng cho sáu khung. Nếu cần bảng cũ, thêm `--tone original` vào `new`. Dùng `film.py texture JOB ten=anh.png` để thêm ảnh minh họa. Soát thời điểm trong `textures.json` và xem trên hình thật.
- 10.2 mặc định dùng bìa `noi-dung`, lấy câu gợi mở từ lời thoại. `cover --sheet` tạo bốn biến thể cho một phim.
- 10.2.1 ghi mã SHA-256 của bản gốc và bản WAV trong dự án. `check`, `mix` và `finish` đối chiếu bản thu. `finish` còn kiểm tra bản trộn có khớp giọng và thời lượng.
- 10.3.0 kiểm tra hình chiếu hai đoạn tay, chiều dài xương và chuyển động của khuỷu. Đọc `armProjection` trong `check.json`, xem khung có tỉ lệ thấp nhất và các khung hai bên. Khi tay bị rút ngắn hoặc đổi phía đột ngột, sửa hướng khuỷu và đường đi của bàn tay.

Danh sách hàm, dáng tay, tên tiếng và quy tắc nằm trong [cách làm phim](references/film.md). Đạo cụ hay dáng tay mới dùng được cho nhiều phim thì đưa vào `film/lib/` và ghi vào CHANGELOG.
