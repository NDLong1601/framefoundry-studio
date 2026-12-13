# Video giấy pop-up 3D · Không gian mở 7.0

Phim sản phẩm mới dùng bản đồ không gian mở, nhân vật giấy có khớp và máy quay theo lời kể. [Quy trình của skill](../.agents/skills/papercraft-product-video/SKILL.md) áp dụng cả khi dựng một voice và khi dựng theo lô.

Nền tảng: [xikhar/papercraft](https://github.com/xikhar/papercraft) 0.7.0 (MIT, xem `LICENSE-papercraft`). Three.js r187 nằm sẵn ở `kit/three/` (không cần mạng).

## Không gian mở

[Giai đoạn 7 · Hoạt động nền theo lời kể](examples/pho-nang/VISTAS.md) cho phép dàn tàu qua cửa kính phòng tập, thuyền trên kênh, cáp treo ngoài cửa sổ và chợ Noel sáng đèn. Dựng mẫu bằng `python -B papercraft/scripts/vista_demo.py`, thêm `--noel` khi có bộ nguồn Noel cục bộ. Kết quả ở `papercraft/films/world-review-cinema7-*`.

[Bản tích hợp giai đoạn 6](examples/pho-nang/CINEMA.md) có hoạt động phụ, máy theo cặp, góc thấp, góc nghiêng và nối tư thế khi cắt cảnh. Chạy `python -B papercraft/scripts/ensemble_demo.py` để dựng X-Sport, thêm `--noel` nếu có bộ nguồn Noel cục bộ. Kết quả ở `papercraft/films/world-review-cinema611-*`.

[Quán tính, kể chuyện theo lời và tiếng động](examples/pho-nang/CINEMA.md) bổ sung mục 6.6 và 6.10. Chạy `python -B papercraft/scripts/cinema_demo.py --edition` để tạo bản X-Sport có hai nhân vật đáp lại nhau. Thêm `--noel` để tạo bản Noel với tình huống tìm quà khi có bộ nguồn cục bộ.

[Đạo diễn và dựng cảnh 6.0](examples/pho-nang/CINEMA.md) hướng dẫn chuyển động hông, vai và cổ, phản ứng khuôn mặt, hoạt động nền, nối cảnh theo khớp và nhắc lại tình huống ở đoạn kết. Chạy `python -B papercraft/scripts/cinema_demo.py` để dựng mẫu X-Sport. Dùng thêm `--noel` với bộ nguồn Noel cục bộ.

[Diễn xuất nâng cao 5.1–5.5](examples/pho-nang/ADVANCED.md) hướng dẫn bước có trọng lượng, cầm và đặt sản phẩm, theo chân, đảo góc qua vai và nối phản ứng với lời kể. Chạy `python -B papercraft/scripts/advanced_demo.py` để dựng mẫu X-Sport. Thêm `--noel` khi có bộ nguồn Noel cục bộ.

[Dàn động tác 5.0](examples/pho-nang/ACTION.md) hướng dẫn xoay người, kéo mở, đẩy đóng, phối hợp nhóm và mang đồ qua điểm cắt. Chạy `python -B papercraft/scripts/action_study.py` để xem bài thử độc lập hoặc `python -B papercraft/scripts/action_plan.py papercraft/examples/inputs/xsport-bao-tay-gym/timeline.json` để lấy gợi ý theo lời.

[Đạo diễn câu chuyện theo lời 4.0–4.5](examples/pho-nang/STORY.md) hướng dẫn viết `story.json`, chuyển mốc cảnh theo timeline và căn phản ứng giữa các nhân vật. Chạy `python -B papercraft/scripts/story_demo.py` để tạo mẫu X-Sport đủ 34,9 giây. Bản 4.5 dùng `python -B papercraft/scripts/directed_demos.py` để thử nét mặt, nhịp phản ứng và động tác ấn đệm.

[Dàn nhân vật và tương tác 3.5](examples/pho-nang/CAST.md) hướng dẫn chọn nhân vật, thay trang phục, điều khiển từng ngón và trao đồ. Chạy `python -B papercraft/scripts/performance_demos.py` để tạo năm cảnh thử và một bảng động tác.

[Diễn xuất nhân vật](examples/pho-nang/ACTING.md) dùng `acting: true` để điều khiển ánh mắt, biểu cảm, khuỷu tay, bước chân và phản ứng theo từ khóa trong voice. Chạy `python -B papercraft/scripts/acting_demos.py` để dựng cấu hình ba phim mẫu.

[Máy quay theo hành động](examples/pho-nang/CAMERA.md) hỗ trợ bám nhân vật, chuyển nét, đổi góc khi trao đồ và căn mốc máy theo cụm từ trong timeline. Chạy `python -B papercraft/scripts/camera_demos.py` để tạo bốn đoạn thử.

[Thư viện không gian giấy](examples/pho-nang/README.md) có 8 bản đồ, 35 địa điểm, nhân vật phụ và xe cộ. Chạy `python papercraft/scripts/world_plan.py <ten> --timeline projects/<ten>/timeline.json` trước khi viết phim để gợi ý bản đồ theo lời thoại và lịch sử cục bộ. Các phim bỏ qua `world` vẫn dùng sân khấu V2.

## Cấu trúc

```
papercraft/
  kit/film.js            engine chính V2: đọc film.json (+ timeline.json), điều phối sân khấu, nhân vật, cơ chế, ánh sáng, camera
  kit/stages.js          sân khấu 3D có tường bao & sàn chi tiết (gym, date/street, hero/stage, workbench, room, clinic, pool, meadow)
  kit/world.js           bản đồ dùng chung, kiến trúc, sinh hoạt và chuyển động bản lề
  kit/world/catalog.json danh mục bản đồ, vị trí công trình và từ khóa
  scripts/world_plan.py  lựa chọn bản đồ và góc mở đầu theo từng video
  scripts/world_demos.py tạo các phim mẫu không tiếng để xem thử
  kit/puppet.js          nhân vật giấy 3D khớp động (thân, đầu, 2 cánh tay đinh tán đồng, nhép miệng theo env, đổi pose qua acts)
  kit/mechanisms.js      cơ chế pop-up 3D (pedestal xoay, gateBox mở cửa, barbell, pullupBar, callusHand, scourPad, scrubBrush, cushionStack, stretchRig, banner)
  kit/fonts/BVPSub.ttf   font phụ đề tiếng Việt (Be Vietnam Pro 900)
  scripts/capture.py     chụp ảnh xem thử (time=) và xuất MP4 (timeline=) qua WebCodecs GPU, trộn tiếng giấy + voice
  scripts/fast.py        render song song đa đoạn: tự chọn 1080x1920 trên GPU (720p trên CPU) và giữ tiếng lật giấy PaperSound
  scripts/validate_film.py kiểm tra tự động film.json (liên tục cảnh, tham chiếu đạo cụ, vùng an toàn 9:16) trước khi render
  scripts/subtitles.py   timeline.json -> phụ đề ASS karaoke pill 1 dòng, tâm cố định ở 76% chiều cao mặc định
  scripts/sfx.py         film.json -> tiếng động theo hành động cho phim cinematic, thư viện public/sfx cho phim cũ
  scripts/music.py       nhạc nền kit/music/*.mp3: lặp crossfade, sidechain ducking khi voice nói
  scripts/cover.py       ảnh bìa TikTok 1080x1920 chuẩn vùng lưới 3:4 (giữ mẫu Chibi + bia-mua mặc định) theo chủ đề mùa/lễ/sale
  scripts/batch.py       chạy theo lô: 1 ảnh sản phẩm + nhiều voice -> mỗi voice 1 video
  scripts/deliver.py     đóng gói MP4 và một bìa hoặc SRT, hỗ trợ dọn thư mục tạm của lượt dựng
```

## Chạy nhanh một dự án

Ví dụ dưới đây dùng bản đồ không gian mở và tiếng động theo hành động. Chọn một mã `<luot>` dạng `render-<ma-rieng>` và dùng thư mục đó cho toàn bộ tệp tạm của lượt dựng. Khi cần dựng lại phim cũ bằng cấu hình V2, bỏ `--require-world`. Nếu dự án cần tiếng giấy tự động, bỏ `--no-paper-audio` và chọn `--design legacy`.

```powershell
$env:PYTHONUTF8 = '1'
python papercraft/scripts/validate_film.py papercraft/films/<ten>/film.json --timeline projects/<ten>/timeline.json --require-world
python -I papercraft/scripts/capture.py papercraft --page films/<ten>/index.html --out films/<ten>/frames/<luot>/review --size 540x960 s01:time=1.5 s02:time=4.8
python papercraft/scripts/fast.py papercraft/films/<ten> projects/<ten>/voice.wav papercraft/films/<ten>/frames/<luot>/film.mp4 --fps 30 --no-paper-audio --require-world
python papercraft/scripts/subtitles.py projects/<ten>/timeline.json papercraft/films/<ten>/frames/<luot>/sub.ass --style pill
ffmpeg -y -i papercraft/films/<ten>/frames/<luot>/film.mp4 -vf "ass=papercraft/films/<ten>/frames/<luot>/sub.ass:fontsdir=papercraft/kit/fonts" -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a copy papercraft/films/<ten>/frames/<luot>/co-phu-de.mp4
python papercraft/scripts/sfx.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/<luot>/co-phu-de.mp4 papercraft/films/<ten>/frames/<luot>/sfx.mp4 --design natural
python papercraft/scripts/music.py papercraft/films/<ten>/frames/<luot>/sfx.mp4 papercraft/films/<ten>/frames/<luot>/nhac.mp4
python papercraft/scripts/deliver.py papercraft/films/<ten>/film.json papercraft/films/<ten>/frames/<luot>/nhac.mp4 projects/<ten>/timeline.json --clean-render
```

Bản giao nằm trong `projects/<ten>/outputs/`. `deliver.py` chọn dự án chứa timeline và dùng tên thư mục phim nếu timeline ở ngoài `projects/`. Mỗi lần xuất lại tạo `outputs-2/`, `outputs-3/`, … trong cùng dự án. Khi chạy `batch.py render`, mỗi voice có một dự án `<ten>-NN` với thư mục `outputs/` và log `batch.log`.

Mặc định mỗi thư mục bản giao có `video-giay.mp4` và `anh-bia.jpg`. Thêm `--srt` vào `deliver.py` hoặc `batch.py render` để giao `phu-de.srt` thay bìa. Chế độ chạy theo lô tự dọn thư mục tạm của lượt dựng sau khi xác minh bản giao.
