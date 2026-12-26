# Dàn chữ nhấn và chỉ đạo màu

Thử trên một phim đại diện trước khi áp dụng cho cả lô. [V8](v8.md) dùng GSAP 3.13.0 cục bộ trong mẫu mặc định. Phần bật thủ công bên dưới chỉ dành cho dự án cũ.

## Chọn điểm nhấn

- Tắt âm và xem ảnh nhỏ. Người xem cần thấy chủ thể, vấn đề và hai lựa chọn trong một lần nhìn. Mỗi cảnh nên có một ý chính. Chọn thẻ khi nó giúp người xem ghi nhớ, nhận diện hoặc so sánh.
- Câu mở ngắn, phản ứng trên từ chốt, tên hàng ở cảnh sản phẩm, mã ở cạnh đúng mẫu. Đọc mã bên trái trước thì giữ mã đó khi mã bên phải xuất hiện. Cảnh hành động cần khoảng yên để nhìn điểm chạm.
- Tránh lặp nguyên câu phụ đề. Bỏ nhãn nguồn, chữ giải thích li ti và các thẻ suy diễn công dụng. Đường dẫn phải kết thúc tại đúng vật. Không dùng câu nhấn khẳng định khi voice đang phủ định hoặc nêu lo ngại.
- Hướng mắt bằng độ sáng trước, màu sau. Dùng một nền chủ đạo với khoảng sáng sau chủ thể và một hoặc hai màu nhấn. Dành sắc ấm hoặc sáng nhất cho điểm nhìn. Đổi màu theo bối cảnh. Khi so tông khóa da, hướng sáng, biểu cảm và độ phơi sáng. Để nhấn lựa chọn chỉ đổi viền, vệt sáng hoặc chữ.
- Khi kiểm tra ảnh tham chiếu, giữ nguyên tỉ lệ khung và xác định quan hệ chủ thể, tiền cảnh, hậu cảnh, điểm nhấn. Không kéo méo ảnh ngang vào khung dọc. Giữ độ tương phản vùng đáy bằng ánh sáng, phản chiếu hay tiền cảnh có thật trong cảnh.

## Chỉ bật thủ công với mẫu trước V8

Chạy tại gốc workspace. Thay đường dẫn bằng dự án đang làm. Chỉ dùng đoạn này một lần trên bản dựng thử mới có story.js. Không ghi đè cảnh tùy biến khi đã có scenes.js. Nếu dự án đã có GSAP đúng bản, dùng lại. Khi chưa cài, tải phụ thuộc vào tmp bằng npm và sao chép bản trình duyệt vào dự án. Giữ nguyên phần ghi công.

~~~powershell
$job = 'projects/science/ten-phim-thu'
$templates = '.agents/skills/science-product-video/templates'
if (Test-Path "$job/scenes.js") { throw "Đã có scenes.js, kiểm tra mã hiện tại" }
if (!(Test-Path "$job/gsap.min.js")) {
    npm.cmd install --prefix tmp/science-gsap --no-save --ignore-scripts --no-audit --no-fund gsap@3.13.0
    if ($LASTEXITCODE) { throw "Chưa lấy được GSAP" }
    Copy-Item tmp/science-gsap/node_modules/gsap/dist/gsap.min.js $job
}
Copy-Item "$templates/motion-type.js" $job
Copy-Item "$job/story.js" "$job/scenes.js"
Copy-Item "$templates/with-motion.js" "$job/story.js"
~~~

Nếu đã tự viết build, có thể nhập typography trực tiếp từ motion-type.js. Tạo hàm vẽ một lần khi build. Gọi sau cảnh và trước khi stage.js vẽ phụ đề. Chỉ chọn một cách tích hợp. Giữ clean và cover để bỏ chữ khỏi ảnh kiểm tra và nền bìa. Vì story.js là bản tùy chỉnh, cần tự so trùng khung và kiểm tra điểm chạm. Tự động đổi góc và kiểm tra tiếp xúc của mẫu son gốc chỉ chạy cho story.js nguyên bản.

## Kịch bản

Thêm mảng titles vào plan.json. at và until là chỉ số từ đếm từ 0 hoặc tên mốc anchors. Không dùng số giây. Đặt until là null cho cuối phim. Ví dụ cho trường hợp đã nghe và xác nhận hai mã màu

~~~json
{
  "titles": [
    {"at":0,"until":12,"style":"hook","text":"MUA SON","accent":"ONLINE?","x":500,"y":300},
    {"at":59,"until":93,"style":"shade","text":"S02","x":284,"y":320},
    {"at":76,"until":93,"style":"shade","text":"S04","x":758,"y":320}
  ]
}
~~~

Các chỉ số ví dụ phải thay theo timeline từng phim. Mỗi mốc bắt đầu cần có từ tương ứng. Tối thiểu 0,42 giây cho chuyển động, ưu tiên giữ hơn một giây để đọc. Dùng hit cho phản ứng ngắn, brand cho tên, shade cho từng mã, choice cho cặp cuối, finish cho nhãn có đường dẫn. Kiểu card nhận width, height, color và size. Màu có thể dùng mã hex. Đặt thẻ trong không gian 1080 × 1920, kiểm tra cả kích thước chữ lẫn vùng TikTok che. Không để chữ đè mắt, tay, nhãn hoặc phần phụ đề.

Xem đầu, đỉnh và cuối từng thẻ, thử tua ngược và xuất khung ẩn chữ. Soát đồng thời chữ, âm thanh và hình. Luôn chạy lại batch sau khi chỉnh mốc. Khi người dùng yêu cầu so phiên bản, khóa voice, ảnh và nhạc. Không thay đổi bản đã giao.
