# Cách làm phim Science V10.3.0

## 1. Dàn cảnh theo bản thu

Nghe trọn một tệp gốc cho mỗi phim. Giữ nguyên câu chữ, thứ tự, khoảng nghỉ và tốc độ trừ khi người dùng yêu cầu chỉnh âm. Nếu chưa có kịch bản, nghe kiểm tra bản chép tự động của `new`. Sửa chữ nghe sai trước khi dàn cảnh.

Chia theo nghĩa của lời. Tự chọn nơi có vật cần dùng, cách nhân vật đến đó và kết quả nhìn thấy. Ví dụ dưới đây chỉ dùng cho những cụm thật sự có trong bản thu.

| Cụm lời | Việc nhân vật làm | Điều thay đổi đúng mốc |
| --- | --- | --- |
| “Nhìn cái vỉ” | Nhìn về móc, bước đến nhấc vỉ | Móc trống, vỉ theo tay |
| “Mở ra” | Giữ vỉ, bóc theo mép | Mép tách khi nghe “mở” |
| “Trên đầu chải” | Đưa đầu chải lên gần mắt và xoay về máy | Lộ chi tiết trên ảnh thật, ánh mắt dừng lại |
| “Bản hồng đào” | Đặt mẫu vừa xem bên cạnh, chọn đúng màu | Thấy rõ hai mẫu và mẫu được chọn |

Giữ nguyên mối liên hệ giữa người, vật và nơi chốn qua các góc máy. Nếu nhiều câu cùng nói về một vật, tiếp tục việc đang làm. Chỉ sang nơi khác khi lời hoặc hành động dẫn tới đó. Chọn bạn diễn khi phản ứng của họ giúp hiểu tình huống.

Dùng ảnh thật cho mẫu hàng. Dùng `drawn()` để ghi “Minh họa” khi tự vẽ. Nếu cần giải thích bên trong, phóng tới đúng điểm trên vật, mở bằng `hole()` rồi quay lại điểm đó.

## 1b. Khung một phim

`story.js` đi theo thứ tự này, tệp khởi đầu đã có sẵn từng chỗ:

1. Lấy mốc qua `import {at,PAUSES} from './words.js'` và `const MO=at('mở ra')`. `at('bàn chải',2)` lấy lần thứ hai. Đặt lúc chuẩn bị trước từ chính, điểm chạm hoặc lúc lộ chi tiết vào từ đó và phản ứng sau đó. Dùng `PAUSES` để căn khoảng nghỉ.
2. `P=[[giây,[x,y,nghiêng,quay,gật,ngả,mắt x,mắt y]],...]` và `K(t,...P)`. Thêm dáng khi đổi hướng, chạm vật hoặc phản ứng. Giảm tốc trước khi đặt vật xuống.
3. Đường đi của từng vật trên tay, một hàm mỗi vật: `[x,y,góc,cỡ]`.
4. `limbs(t,o)`: chia theo đoạn. Mốc cuối của đoạn trước phải trùng mốc đầu của đoạn sau, lệch là tay nhảy.
5. `M=[[vào,ra,điểm mở,điểm thu,hàm vẽ,màu],...]` cho cận cảnh. `camera()` trả về `into(cam,t,M)`, `draw()` gọi `scenes(q,t,M,hall,camera)`. Một cận cảnh giữ được 2 đến 4 ý, gạt sang nhau bằng `wipe()`. Hai mục `M` cách nhau dưới nửa giây được `scenes()` gạt thẳng sang nhau, không lóe sân khấu phóng to ở giữa.
6. `hall(q,t)` hoặc `draw(q,t)` vẽ từ xa đến gần. Đặt vật cầm giữa cẳng tay và ngón bằng `carry()`, thêm bạn diễn và hiệu ứng nếu cần.
7. Dùng `signs` để nhấn ý cần đọc thêm. Tránh lặp lại phụ đề.

### Chọn hành động theo sản phẩm

| Sản phẩm | Nhân vật đi đâu, làm gì | Chi tiết cho thấy có tương tác |
| --- | --- | --- |
| Bàn chải | Tới bồn rửa, nhấc bàn chải khỏi cốc, mở vòi | Vị trí trong cốc trống đi, lông bàn chải chạm dòng nước, giọt rơi khi nhấc lên |
| Đồng hồ | Lấy đồng hồ từ hộp, đeo trước gương, bước ra cửa | Nắp hộp mở theo tay, dây ôm cổ tay, tay áo trượt khi xem giờ |
| Sữa rửa mặt | Đi từ kệ sang bồn rửa, đặt chai xuống, một tay nhấn vòi và tay kia hứng | Đáy chai đứng trên bệ, vòi hạ theo ngón, lượng sản phẩm chỉ xuất hiện khi nhấn |
| Quạt cầm tay | Bước vào phòng, lấy quạt từ túi, bật và hướng về phía mặt | Miệng túi mở, cánh quay sau khi bật, tóc và vạt áo đổi theo hướng gió |

Đối chiếu bao bì và cấu tạo với ảnh gốc. Nếu là tuýp có nắp bật, dùng động tác bật nắp và bóp tuýp. Trước khi vẽ, so đường đi, động tác chính và khung kết với phim trước của cùng sản phẩm.

### Bố cục bàn cao cho thao tác cần mặt bàn

| Thứ | Chỗ |
| --- | --- |
| Mặt bàn | mép sau y 1120, mép trước y 1330, dày 62, đồ đứng ở y 1322 |
| Nhân vật | y 735 đến 755, x 340 đến 360 khi diễn, 296 đến 330 khi có sản phẩm bên cạnh |
| Sản phẩm thật | x 712 đến 752, cao 530 đến 560 |
| Bạn diễn | x 930 đến 1010, ở cỡ .6 đến 1 |
| Bảng treo | x 776 đến 786, mép trên từ y 326, luôn dưới tiêu đề |
| Tiêu đề, "Minh họa", phụ đề | y 222, 326, 1500 |
| Cảnh mời mua | nhân vật x 326 đến 334, tay chỉ [296,1166,250] dáng `aim`, góc -2.1, tay kia đặt bàn [72,1296,190] |

## 2. Cú nhấn theo lời

Nếu lời giới thiệu sản phẩm có khoảng nghỉ tự nhiên, có thể nhấn đúng lúc nhân vật mở hộp hoặc đưa sản phẩm ra. Đặt `HIT` trong `story.js` và `HERO` trong `cues.py` cùng mốc giây. Chỉ dùng `heroBack()`, `drop3()` hay `landing()` khi tình huống thực sự cần hiệu ứng tương ứng.

Khi lời chuyển ý liền mạch, giữ động tác liên tục và đặt `HERO=None`. Có thể bỏ qua thông báo `XEM` về thiếu cú nhấn trong trường hợp này. Giữ nguyên nhịp bản thu.

## 3. Diễn và tay

### Giữ khuỷu tay rõ trong hình

Từ V10.3, bộ giải xoay khuỷu quanh trục vai–cổ tay và giới hạn độ sâu để hình chiếu mỗi đoạn tay đạt ít nhất 44% chiều dài xương khi tư thế cho phép. `contact()` giữ hướng gập trong lúc với. Khi cần đặt khuỷu theo đường đã dàn riêng, dùng `elbowSide:'pole'` và nội suy `pole` qua cả lúc lấy lẫn thả vật. Giới hạn độ sâu vẫn áp dụng. Giữ bàn tay ở điểm chạm, điều chỉnh độ sâu `z`, vị trí nhân vật và góc máy khi đích quá khó với.

`check` và `finish` chặn phim V10.3 trở lên nếu một đoạn tay nhìn thấy ngắn hơn 27% chiều dài xương trong một khung hoặc dưới 35% trong ba khung liền nhau. Hai xương dài 285 và 262 đơn vị theo hệ tọa độ nhân vật. Sai quá 2 đơn vị ở từng xương hoặc khuỷu đổi vị trí quá 55% chiều dài bắp tay trong một khung khi cổ tay đi dưới 28% cũng bị chặn. Các dự án cũ nhận cảnh báo về hình chiếu và vẫn giữ bộ kiểm tra cũ.

Trong `check.json` và `qa.json`, `armProjection` ghi bên trái và bên phải màn hình, phần bắp tay và cẳng tay, tỉ lệ nhỏ nhất, giây, chỉ số khung tính từ 0 và tổng số khung đo được. Xem thêm lúc tay đi từ dáng nghỉ đến khi nắm, giữ rồi nhả vật. Dự án đã tạo dùng bản sao thư viện riêng. Khi nâng cấp, so sánh `arm.js`, `rig.js`, `contact.js` với bản trong dự án để giữ mã tùy biến. Cập nhật `kit` trong `film.json`, chạy lại `check` và dựng lại hình.

- `K(t,[giây,giá trị],...)` cho chuyển động. Hai mốc liền nhau cùng giá trị thì vật dừng, còn lại nó trôi qua mốc. Đừng để mọi mốc đều dừng.
- Mắt tới trước khoảng 0,1 giây, rồi đầu, rồi thân, rồi tay.
- `limbs()` đưa đích của lòng bàn tay `{x,y,z}`. Khuỷu và cổ tay tự tính, xương dài cố định 285 và 262. Đích xa quá thì `check` báo "với quá tầm": kéo vật lại gần hoặc cho thân nghiêng theo, đừng kéo dài tay.
- `pole` là hướng khuỷu muốn chỉ tới. Khuỷu bay ngang như cánh gà thì đưa `pole` xuống dưới, ví dụ `[.75,.75,-.25]` cho tay phải màn hình.
- `lock:1` giữ bàn tay đúng `angle` khi cầm vật, `grip:1` đẩy lòng tay ra cạnh vật. `slide` kéo tay áo để lộ cổ tay, `wear` vẽ thứ đeo trên cổ tay.
- `fore()` vẽ lại cả bắp tay, nên cẳng tay luôn liền với vai dù mặt bàn hay ba lô che phần trên. Bảng hoặc tờ lịch che cả vai thì thêm `bridge:150` vào tay đó để ống tay nối tới thân.
- Chọn `pole` theo việc, để cẳng tay luôn nối với tay áo (tay phải màn hình, tay trái thì đổi dấu số đầu):

| Việc | `pole` |
| --- | --- |
| Giơ vật ở ngang mặt, bên cạnh đầu | `[.85,.35,-.2]` |
| Tay không giơ lên, vẫy | `[.6,.55,-.25]` |
| Cầm kính lúp, soi | `[-.8,-.5,-.2]` |
| Ôm hộp hoặc gõ vật trước mặt bàn | `[-.7,.2,-.25]`, z 250 |
| Vỗ nắp từ trên xuống | `[-.9,.12,-.2]`, z 265, góc 1.55 |
| Chỉ giỏ hàng | `[.9,-.35,.1]` |

- Đích tay khi cầm vật tính từ chính vật: `transform(x,y,cỡ,góc,mép trái,cao)`, nên vật nghiêng thì tay nghiêng theo.
- Vật nằm trước mặt bàn thì vẽ tay trước, vật sau. Dây treo sau lưng thì vẽ trước `actor()`. Tóc xoăn `nam-polo` rộng tới x 600, dời đồ sang phải.
- `hits()` gần mặt giữ bán kính dưới 150.
- Đổi dáng tay bằng `G(t,[giây,'dáng',thời gian đổi],...)`, không đổi trong một khung.
- Thao tác lặp như chải, chà, lau: viết một chuỗi mốc liền mạch, nhát đi rồi vòng tay về đúng điểm bắt đầu nhát sau. Mỗi nhát có mốc riêng là tay nhảy ở chỗ nối. Nhịp gọn là 0,24 giây đi, 0,16 giây về.
- Tay với xuống thấp hay thò vào túi: cho khuỷu lên cao bằng `pole` [.75,-.75,.1], cẳng tay chúc xuống, cổ tay không bị gập ngược. Rút tay ra thì đưa `pole` về `OUT` trong khoảng 0,25 giây.
- `check` chặn tay đổi tốc độ trên 120 px mỗi khung, cổ tay gập quá 60 độ hơn 3 khung, tay xòe đứng yên quá 1,1 giây.

| Dáng | Thấy mặt nào | Dùng khi |
| --- | --- | --- |
| `rest` `flat` `aim` | mu bàn tay | đặt trên bàn, đưa ngang người, chỉ vào vật, khoe đồ đeo cổ tay |
| `open` `soft` `relax` | lòng bàn tay | giơ lên, bất ngờ, đón vật |
| `one` `two` | lòng bàn tay | đếm |
| `fist` | lòng bàn tay | nắm, vung |
| `grip` | ngón phía trước, ngón cái ôm sau | cầm chai, ly, tuýp |

- Cầm vật tròn: `fore()`, `hand('palm')`, vẽ vật, `hand('fingers')`.
- Cầm vật dẹt như ví, thẻ: cầm hai mép, `hand('back')`, vẽ vật, `hand('thumb')`. Đừng để hai bàn tay che kín vật.
- Đầu nhân vật to nên tay không đổ được vật cao qua đầu. Rót vào lòng bàn tay khum: `cupBack`, chất lỏng, `cupFront`.
- Vật phải hạ xuống chỗ với tới, đứng yên rồi mới bị cầm lên. Đường đi của vật tránh mắt và miệng.
- Bắt tay với người ngoài khung là một hình vẽ riêng, xem `client()` trong phim đồng hồ.

### Vai và phong cách

`look:film.look` trong `pose()` lấy vai đã chọn. Gương mặt và màu tóc của mỗi người giữ nguyên qua mọi phim, còn kiểu tóc, trang phục, phụ kiện thay đổi. Danh sách mã, tên và từ gợi ý nằm trong `film/cast.json`, hình vẽ trong `film/lib/cast.js`.

| Nam | Nữ | Hợp với |
| --- | --- | --- |
| `nam-o-nha` | `nu-o-nha` | chăm sóc da, tắm gội, đồ ngủ |
| `nam-cong-so` | `nu-cong-so` | đồng hồ, phụ kiện, đồ văn phòng |
| `nam-polo`, `nam-duong-pho` | `nu-dao-pho` | đồ dùng hằng ngày, công nghệ, đi chơi |
| `nam-the-thao` | `nu-the-thao` | tập luyện, bình nước, dinh dưỡng |
| `nam-bep` | `nu-bep` | bếp, đồ ăn, việc nhà |
| | `nu-da-tiec` | nước hoa, trang sức, quà, tiệc |

- Mỗi phong cách có dáng tóc riêng, nhìn bóng đen cũng phân biệt được. Phong cách mới phải giữ điều này, đổi áo mà giữ tóc thì người xem thấy giống nhau.
- Mã của nam và nữ dùng chung mọi hàm tay, biểu cảm, chất lỏng. Nữ có vai hẹp và bàn tay nhỏ hơn một chút, nên soát lại chỗ cầm vật.
- Tóc dài, đuôi ngựa đung đưa theo `turn` và theo giây. `wave` đẩy thêm khi có gió hoặc cú chạm mạnh.
- Đổi trang phục giữa phim, ví dụ trước và sau khi lên đồ: `look:t<12?'nu-o-nha':'nu-cong-so'`, đổi lúc cảnh bị che hoặc cắt. Không đổi người giữa phim.
- Thêm phong cách mới: thêm một mục vào `LOOKS` và một mục cùng mã trong `cast.json`, rồi chạy `cast --sheet` để xem.
- `coat` và `style` là cách cũ của hai phim mẫu, vẫn chạy. Phim mới dùng `look`.

## 3b. Toàn thân, đi lại, đi xe

Cho nhân vật làm việc ở nơi dùng sản phẩm cho tới khi thấy kết quả. Khi cần rõ tay và món hàng, chuyển sang cận cảnh ngay tại chỗ. Các tệp `starter/hanh-trinh/story.js` và `starter/chay-xe/story.js` minh hoạ chuyển địa điểm. Phần cuối sau bàn của hai bài này có thể thay bằng cảnh sử dụng sản phẩm.

### Xoay thân theo bước chân

Từ V10, `person()` tự xoay thân khi đi và chạy. Vai xoay ngược nhịp với hông. Đầu xoay theo hướng bước và giảm góc xoay khi nhìn ngược. Với `route()`, nhân vật xoay dần về chính diện khi dừng. Đặt `profile:0.6` để giảm hiệu ứng hoặc `profile:0` để dùng phép chiếu cũ. Truyền cùng một đối tượng tư thế cho `stance()`, `contact()` và `person()`.

`const S=stance(o)` cho biết mức xoay có dấu ở `S.profile`, `S.chest`, `S.pelvis`, `S.headYaw`. Khi đạo cụ chạm môi, lấy `mouthPt({...o,...S.o})` từ `motion.js` trước khi áp máy quay. Tâm miệng và bàn tay cùng ở hệ tọa độ sân khấu. Dùng `headPt(o,X,Y)` cho mốc gắn trên đầu.

Xem chậm lúc tay rời nhịp vung để với tới vật, lúc nhả tay và khi đổi hướng. Giữ nguyên mốc tiếp xúc trong suốt thời gian cầm vật.

### Di chuyển và chạm vật

Đọc [cảnh căn hộ](../film/starter/tuong-tac/story.js) để lấy và nhả vật, hoặc [cảnh trong bếp](../film/starter/rot-nuoc/story.js) để phối hợp hai tay. Cả hai dùng hàm `blocking(t)` tính tư thế và vị trí vật tại thời điểm bất kỳ. Khi viết phim thật, thay giây mẫu bằng mốc từ `at()`. Chỉ co giãn đoạn cần khớp lời, tránh kéo dài cả bước đi theo độ dài phim.

Ví dụ dưới đây cho nhân vật bước đến bên phải và kéo cửa. Trong khoảng 2,35 đến 3,15 giây, tay và cánh cửa cùng đi theo `open`.

```js
import {step} from './lab.js'
import {person,stance,route} from './body.js'
import {contact} from './contact.js'
import {apartment,apartmentFront,windowAnchor} from './apartment.js'

function moCua(q,t){
 const p=route(t,[[0,820],[1.55,1160],[4,1160]],{k:.58})
 const scroll=440+270*step(0,1.65,t)
 const o={...p,x:p.x-scroll,look:film.look,ground:1380,dx:.9,turn:.55}
 const open=step(2.35,3.15,t),[x,y]=windowAnchor(open)
 o.right=contact(stance(o),1,o,t,[1.55,2.3,3.2,3.84],[x-scroll,y],{z:58})
 apartment(q,t,scroll,{open})
 person(q,t,o)
 apartmentFront(q,t,scroll,{open})
}
```

- `route(t,[[giây,x],...],{k})` dùng x trong thế giới. Giữ cùng x ở hai mốc để dừng, tăng hoặc giảm x để đổi hướng. Trừ `scroll` một lần cho cả người và các điểm chạm. Nền dùng cùng `scroll`. Phóng máy sau khi tính xương. Với một cảnh có nhiều điểm dừng, chỉ rõ lý do nhân vật đi từ điểm này tới điểm kia.
- `contact(S,side,o,t,[a,b,c,d],[x,y],opt)` nhận bên trái màn hình `-1`, bên phải `1`. Từ a đến b, tay rời nhịp vung để với tới. Từ b tới c, tay bám vật tại điểm đã chọn. Từ c đến d, tay trở về tư thế tự do. Đổi `pose` giữa `grip` để ôm cán, `push` để ấn và `nam` để kẹp mép. Nếu khuỷu gập sai phía, chỉnh `pole` hoặc dời người.
- Khi mang vật, dùng `auto:0,farArm:0`, gọi `const {A}=person(q,t,o)`. Vẽ tay rảnh bằng `A.R.fore()` rồi `A.R.hand('all')`. Tay trái dùng `carry(A.L,o.left,()=>veVat(q,x,y))` từ `contact.js`. Tính x, y của vật một lần cho cả tay và hình. Neo đáy vật vào kệ trước khi nhấc và vào bệ sau khi thả.
- Ánh mắt đi trước bàn tay. Nút lún khi ấn, nước bắt đầu chảy sau khi nhấn và giọt cuối vẫn rơi sau khi nhả. Cửa trượt thì rèm, lá và ánh nắng cùng phản ứng. Khi nghe lại, tiếng bước chân theo khung tiếp đất và tiếng chạm theo mốc b.
- `check` đối chiếu tâm tay đã vẽ với điểm bám khi giữ. Sai số trên 2 px sẽ chặn phim tạo từ 9.9. Soát thêm bằng mắt mép vật, hướng ngón, chữ và bàn chân khi đổi cỡ cảnh. Điểm bám có thể đúng về số nhưng đặt sai trên ảnh.

### Hành trình và xe

| Cỡ | k | Mặt đất |
| --- | --- | --- |
| Cảnh bàn | .92 | không có |
| Đứng, đi, chạy | .58 đến .62, trên .64 thì đầu chạm tiêu đề | y 1330 đến 1342 |
| Xe máy, xe đạp | .6, .56 | y 1330 đến 1342 |

**Quãng đường quyết định bước chân.** Một `journey()` cho cả nền, chân và bánh xe, nên đổi tốc độ lúc nào chân cũng không trượt:

```js
const W=[['phongNgu',0],['pho',1500,{tuong:420}]]              // [nơi, bắt đầu ở quãng px nào, tuỳ chọn]
const A=[[0,'stand'],[.6,'walk',1.7],[1.9,'run',2.6]]          // [giây, kiểu, số chu kỳ mỗi giây]
const o={...journey(t,A,.6),x:540,ground:1340,k:.6,look:film.look,t}
world(q,t,o.S,W); person(q,t,{...o,joy:.8}); front(q,t,o.S,W)
```

- `world` vẽ trước người, `front` vẽ sau người. Nơi có sẵn: `phongNgu` `phongTam` `bep` `vanPhong` `quan` `gym` `pho` `congVien`. Tuỳ chọn của mỗi nơi: `dem:1` ban đêm, `at` dời đồ đạc, `tuong` độ dày bức tường lướt qua ống kính, `bien:i=>i%2` chọn nhà nào có chữ trên biển hiệu, `so` số nhà. Nơi riêng của câu chuyện thì vẽ thêm trong phim, đưa vào `PLACES` cùng dạng `(q,t,s,dem,o)`.
- Người đi bộ đổi thành người ngồi xe thì đổi đúng lúc bức tường dày (`tuong` từ 420) che kín họ.
- `person()` nhận mọi biểu cảm của `actor()`, thêm `dir` hướng đi, `left` `right` để tay làm việc. Tay không nêu thì tự vung bằng `swing()`. Ngồi: `mode:'sit',ghe:1` có sẵn ghế đẩu, ngồi giường hay sofa thì bỏ `ghe` và tự vẽ. Cầm đồ thì gọi với `auto:0,farArm:0`, rồi tự xếp lớp `fore()`, món đồ, `hand()`.
- Nối toàn thân với cảnh bàn: cho mặt và vật trên tay của hai cảnh trùng chỗ rồi dùng `matchFace(q,u,face,to,fn)`, máy tiến vào đúng khuôn mặt, nền không hở mép khung. Gạt sang nhau trong khoảng 0,28 giây, hai cảnh có cùng hướng đầu và chỗ tay lúc gạt. `quy()` trong hai tệp khởi đầu tính sẵn chỗ tay và vật.

**Đi xe.** `ride(q,t,{kind:'scooter'|'bike',x,ground,k,S,v,look})`, S và v lấy từ `journey` với kiểu `'ride'`: `[giây,'ride',px mỗi giây,tốc độ lúc vào,số giây đổi tốc độ]`.

- `seat(t,o)` cho biết trước chỗ mặt `head` và chỗ tay lái `bar`, để đặt tay và vật.
- `sau:{look}` người ngồi sau ôm eo, tự đội mũ. `cart(q)` bạn diễn trong giỏ trước. `rider(q)` con vật hoặc món đồ ngồi sau.
- Người trên xe tự đội mũ. Phim tự vẽ mũ (ví dụ đang đội dở) thì ghi `hatOn:1`. Xe dừng thì cho `chong:step(giây dừng-.12,giây dừng+.16,t)` để hai chân chống đất, từ lúc đó giữ nguyên `x`, `ground`, `k` của xe. Xe đỗ để quay cảnh nói chuyện, đầu trần, thì ghi `dungXe:true,chong:1`, lúc đó v và S phải đứng yên.
- Một tay rời ghi-đông thì chỉ nhắc, hai tay cùng rời khi xe đang chạy thì `check` chặn.
- `wind(q,t,v)` vệt gió khi xe chạy nhanh.

`mix` tự thêm `step` đúng khung chân chạm đất, `engine`, `chain`, `wind` lúc xe chạy và `phanh` ngay trước lúc dừng. Tiếng `step`, `engine`, `phanh` được nổi hơn các tiếng khác, khoảng -7,5 dB dưới lời. Tắt bằng `BUOC=False` trong `cues.py`.

## 3c. Bộ kiểu và chuỗi cảnh quay (9.10)

Bộ kiểu nằm ở `film.json`, mục `kieu`. Các hàm trong `style.js` tự đọc nó:

- `titles(q,t,[[chữ,y,cỡ,màu,giây],...],het)` thay `heads()`. Kiểu `vien`, `nhan` (băng giấy dán), `da` (bút dạ), `khoi`.
- `subs(q,t,CAP,WORDS)` thay `captions()`. Kiểu `den`, `giay` (dạ quang chạy theo chữ), `vien`, `khoi`.
- `gio(q,t,giây,{tu:[x,y]})` thay `cart()`. Kiểu `mui-ten`, `net-muc` (nét bút thắt vòng, tay bám theo bằng `gioBut()`), `bien`.
- `shots(q,t,[[giây,hàm vẽ,kiểu chuyển,độ dài,điểm mở],...])`: `cat`, `gat`, `lat` (lật trang), `day`, `lens`, `muc` (mực loang). Bỏ trống kiểu thì lấy kiểu của phim. Chọn cách chuyển theo ý và nhịp đọc.
- `tung(t,giây,dài,từ,tới,cao)`: vật bay vòng cung rồi nhún. `quet(q,ảnh,cao,u,màu)`: nét vẽ thành ảnh thật.
- `mau()`: bảng màu của phim. Màu bối cảnh lấy từ đây hoặc từ chính sản phẩm.

`tren.js` cho góc nhìn từ trên xuống: `tren(q,{x,y,z,r,cy},fn)`, `mat(q,'vo'|'go'|'tham'|'vai')`, `vietDong()`, `dauNet()`, `tayViet(q,x,y,cỡ,vẽ bút)`, `tayVoi()`.

Các góc máy đã chạy tốt trong phim mẫu, đổi vật cho hợp sản phẩm: tay người xem nhìn từ trên xuống; mặt cúi sát ống kính; từ trong hộp nhìn ra; ngang mặt sàn khi vật rơi; đồ vật ra hầu tòa; toàn cảnh lớp học; cận tay bấm, cận đầu ngòi. Đừng dùng lại nguyên cả chuỗi này cho phim kế tiếp.

`giong` báo ba số từ 0 đến 1. Người từ .30, hình mở hoặc hình kết từ .42 là bị chặn.

## 3d. Quay cận sản phẩm

Dùng `q.drawImage(photos.hong,x,y,w,h)` như trước. Trang dựng V10 chỉ xử lý ảnh sản phẩm đã khai trong `film.json` và phần ảnh đã cắt lề trên bìa. Khi phóng to, bộ dựng làm rõ biên trong vùng đặc của ảnh rồi nội suy màu theo alpha. Mỗi trang dựng giữ tối đa 24 MiB ảnh đã xử lý. Không ghi đè ảnh gốc hoặc vẽ lại chữ trên bao bì. Đặt `"sharpen": false` để so cùng khung với ảnh gốc.

Sau `film.py check JOB`, mở `anh.json` để xem khung phóng lớn nhất của từng ảnh. `source` là kích thước tệp, `crop` là kích thước vùng lấy mẫu, `display` là kích thước sau khi áp máy quay, `scale` là hệ số giãn lớn nhất và `at` là giây trong phim. Bộ đo bỏ qua ảnh nằm ngoài màn hình hoặc có độ đục từ 60% trở xuống. Số đo dựa trên khung ảnh lúc vẽ, trước khi cắt theo mặt nạ hoặc vẽ lớp che lên trên.

Từ 2×, kiểm tra bao bì ở kích thước thật bằng `film.py sheet JOB GIÂY --blur`. Nếu nhãn khó đọc, dùng ảnh nguồn lớn hơn hoặc thu nhỏ cảnh cận. Tăng nét không thể khôi phục chữ đã mất. Cảnh minh họa vẫn cần nhãn riêng.

### Màu sáng

Khi dùng `new`, `--tone fresh` là mặc định. Dùng `--tone original` để thử màu V10.0. Cả hai giữ nguyên tên bảng đã chọn trong `kieu.mau`. Với cảnh tự viết, lấy `mau().nen` cho mảng nền, `mau().chu` trên `mau().giay` cho chữ và `mau().nhan` cho điểm nhấn. Màu viết trực tiếp trong cảnh riêng cần chỉnh tại chỗ. Giữ một khoảng đậm vừa phải sau vỉ trắng hoặc nhựa trong. Xem ở cỡ màn hình điện thoại để tránh cháy màu trắng, mất rìa sản phẩm hay bóng đổ.

## 3e. Ảnh cận minh họa (show-texture)

Chỉ minh họa khi lời nói đến chi tiết khó thấy ở cảnh rộng. Chẳng hạn, khi nhắc hoa văn, theo tay đưa đầu chải lên rồi chuyển sang ảnh cận. Ghi mốc lời và mục đích vào `canh.md`.

Ưu tiên dùng ảnh chụp thật cho đặc điểm cần xác thực. Nếu dùng ảnh do AI tạo, đối chiếu với ảnh shop về hình dáng và màu, bỏ các chi tiết suy diễn. Không tạo lại nhãn, số đo hoặc công dụng. Phân biệt ảnh bán hàng ở `photos` với ảnh diễn giải ở `textures`. Chỉ dùng minh họa cho tình huống cần nhìn rõ, sau đó quay lại hành động hoặc ảnh hàng thật.

Nhập nguyên ảnh PNG, JPEG hoặc WebP tĩnh vào dự án từ 10.1. Tên đã có ảnh khác sẽ được giữ nguyên.

```powershell
& $py -B $film texture $job "soi=$src/soi.png" "giot=$src/giot.webp"
```

Trong `story.js`, dùng cùng khoảng thời gian để vẽ ảnh và nhãn. Đặt ảnh trong `draw()` sau khi trở về tọa độ màn hình, nhãn trong `letters()` để chữ vẫn rõ khi có nhòe chuyển động.

```js
import {showTexture,textureLabel} from './texture.js'
import {at} from './words.js'
const GIOT=at('giọt nước') // thay bằng cụm thật sự có trong bản thu
const coGiot=t=>t>=GIOT&&t<GIOT+.8
// Trong draw(q,t,clean) khi vẫn thấy tay đang rửa
if(coGiot(t))showTexture(q,'giot',{x:480,y:815,w:430,h:430,r:215,zoom:1.2,fx:.5,fy:.45})
// Trong letters(q,t)
if(coGiot(t))textureLabel(q,{x:480,y:1060,ai:true})
```

`showTexture(q,'soi')` phủ kín khung, giữ tỷ lệ ảnh. `x,y` là tâm, `w,h` là kích thước, `r` là bán kính bo góc, `fx,fy` là tâm lấy mẫu từ 0 đến 1 và `zoom` từ 1 trở lên. `textureLabel` mặc định ghi “Minh họa AI”. Dùng `ai:false` cho minh họa tự vẽ. Khi chuyển cảnh, tính cả các khung bắt đầu và kết thúc của hiệu ứng.

Đọc `textures.json` sau `check` để biết khung đầu, khung cuối, số khung đã gọi vẽ và các mốc thiếu nhãn. Kiểm tra này nhận diện câu chữ trong `letters()`, không xác nhận được độ chính xác của minh họa. Xem lại toàn bộ hình trước khi giao.

## 4. Chất lỏng và kem

`fluid.js`: `pour` rót chất trong, `puddle` vũng đọng, `squeeze` nặn kem từ tuýp, `cream` kem xếp tầng, `creamHit` thứ rơi vào kem. Tia rót phải có đầu giọt, to ở miệng và nhỏ dần, cuộn ở chỗ chạm, thắt lại rồi đứt. Kem phải thấy rõ đi ra từ miệng tuýp. Đẩy máy vào gần lúc rót.

## 5. Máy

Khi cắt thẳng giữa hai góc máy, truyền mốc giây làm tham số thứ năm, chẳng hạn `exposer(draw,letters,[[0,D]],[],[2.6,9.35])`. Bộ dựng lấy hình đúng thời điểm nếu khoảng phơi sáng đi qua cú cắt.

- `look(q,cam,lớp,vẽ)`: tường .35, đồ đạc .6, người 1, đồ trước ống kính 1.35. Lớp nào cũng vẽ tràn ra ngoài khung, vì máy sẽ lùi và lệch.
- Phóng vào một điểm bằng `dive(cam,điểm,u,độ phóng)`. Bám cổ tay thì lấy điểm từ `wristOn()`, nhưng ở cảnh cuối đặt điểm cố định để khung không trôi khi sửa tay.

- Di chuyển máy theo đường nhìn hoặc hướng tay. Giữ khung đủ lâu để thấy chi tiết. Chỉ thêm `thump()` khi có va chạm mạnh.

## 6. Chữ và giỏ hàng

- Viết cả chuỗi tiêu đề bằng `heads(q,t,[[chữ,y,cỡ,màu,giây bắt đầu],…],giây tắt)`: câu trước hết đúng lúc câu sau tới, không hở khung nào. `head()` và `tagline()` đặc màu từ khung đầu tới khung cuối và tự pha sáng màu chữ tối. Không thêm mờ dần cho tiêu đề. `exposer` lấy một phần tư khung, chuyển động nhanh vẫn mượt mà mặt không bị nhòe.
- Với video gắn giỏ, thử tiêu đề tối đa 5 từ ở y 295, phụ đề ở y 404. Căn lại theo mặt, động tác và giao diện thực tế. Chữ được vẽ lại sau lớp nhoè nên luôn nét.
- Biển hiệu, nhãn trong cảnh đặt ở chỗ đầu, tay và món hàng không đi qua, xem cả lúc máy phóng to nhất. Vật bay (tiền, sao, lá) vẽ trước biển để không che chữ. Tiêu đề đã nói ý đó thì bỏ nhãn.
- `at('cổ tay')` trả về giây của cụm từ. Dùng nó cho mốc chữ và cảnh.
- `cart(q,t,giây)` chỉ dùng ở cảnh cuối. Khi có gắn giỏ hàng, TikTok che từ y 1108 trở xuống và bên phải từ x 840. Đây là số đo của bên thứ ba trên mẫu quảng cáo In-Feed có gắn liên kết, một dòng mô tả. TikTok không công bố số cho video thường. Dùng `sheet --guide` để thấy vùng này. Không dời cả bố cục lên để né nó.

## 7. Tiếng

- Mỗi phim giữ một bản thu gốc. `sources.json` lưu mã kiểm tra bản gốc và `voice.wav` trong dự án. Khi sai bản thu, khôi phục tệp đúng và nghe lại trước khi chạy `mix`. Nếu `finish` báo bản trộn cũ, chạy lại `mix`.
- Đặt tiếng động đúng lúc thấy vật chạm, mở hoặc dừng. Ưu tiên giọng. Dùng `mix JOB --music none` để bỏ nhạc. Nếu sai tên tiếng, tra danh sách `mix` in ra từ `assets/sfx` và `film/lib/sound.py`.
- Mức cao của tiếng động nên thấp hơn giọng 9 đến 12 dB. Nếu có cú nhấn trong khoảng nghỉ, nhắm mức +1 đến +3 dB so với giọng. Nghe lại cả cụm trước và sau.
- Xem `voiceStillReadable` và `misheard` trong `qa.json` để tìm chỗ cần nghe kỹ. Đối chiếu video và bản gốc từ đầu đến cuối. Giữ đúng giọng, đủ câu và khoảng nghỉ, kiểm tra tên hàng, số lượng, thời điểm hành động và kết quả. Chỉnh phần hình hoặc tiếng phụ khi có lệch.

## 8. Dựng

- `render` chia 12 phần, chạy song song, bỏ qua phần chưa đổi khi bị ngắt. Trên máy ảo 4 nhân, phim 36 giây mất 3 đến 4 phút.
- Sửa mã xong mà chỉ vài giây đổi hình: `render --parts 5 6` rồi `finish --stale`. Phần thứ n bắt đầu ở giây n × thời lượng / 12. Dùng `--stale` khi chắc các phần khác không đổi.
- `blur` là các đoạn có chuyển động, `fast` là đoạn thật nhanh. Bỏ đoạn đứng yên ra khỏi `blur` để dựng nhanh.
- Mọi hình là hàm của giây `t`. Không dùng `Math.random`, dùng `rng(hạt giống)`.
- Đổi bìa không bắt dựng lại hình.

## 8b. Độ động

`motion` đếm phần khung hình đổi giữa hai lần chụp cách nhau 0,1 giây.

| | 5 giây đầu | Đứng yên |
| --- | --- | --- |
| Hai phim mẫu đầu tiên | 27 đến 33% | 0% |
| 45 phim làm lại, được duyệt | 29 đến 51% | 0% |
| Lô bị trả lại vì tĩnh | 3 đến 13% | tới 64% |

- Xem lại những giây chậm nhất mà lệnh in ra. Nếu cần, làm rõ thao tác hoặc phản ứng phù hợp câu đang đọc.
- Số cao không có nghĩa là phim hay. Lắc máy cũng làm số tăng, nên vẫn phải xem từng bàn tay và hỏi hình có kể đúng lời không.
- Đừng dùng `q.filter='blur()'` cho từng nét, một khung mất 10 đến 25 giây. Vẽ cảnh ở cỡ một phần tư rồi làm nhoè một lần.

## 9. Ảnh bìa theo nội dung

Từ V10.2, dùng `noi-dung` khi bỏ trống loại bìa hoặc dùng `auto`. Ngày đăng không quyết định minh họa. Bìa lấy nhân vật và ảnh sản phẩm từ phim. Thêm chi tiết bối cảnh của riêng sản phẩm trong `cover.js` của dự án.

- Chọn chi tiết đáng xem trong vài giây đầu. Đặt câu hỏi mà video thật sự giải đáp bằng hình. Ví dụ với bàn chải có họa tiết trên cả vỉ và đầu chải, dùng `--cover-title "DẤU CHÂN MÈO|Ở ĐÂU NỮA?" --cover-sub "Bàn chải Dencare"`. Khi để trống, kiểm tra gợi ý lấy từ lời mở đầu trước khi giao.
- Dùng `film.py cover JOB --title "DẪN|NHẤN"` để chỉnh lại. Giữ dòng nhấn ngắn, nét đậm. Đọc tiêu đề khi thu nhỏ, kiểm tra sản phẩm, tay và mặt. Đặt chữ và sản phẩm chính trong khoảng y 240–1680. Huy hiệu mặc định để trống.
- `film.py cover JOB --sheet` xuất `xem/bia-4-canh.jpg`. So bốn biến thể, chọn bằng `--scene 0` đến `--scene 3`. Có thể chỉnh `--pose` và `--side`. Trong `film.json`, dùng `cover.photo` để chọn ảnh đúng phân loại.
- Phim cũ có bìa đã chọn thủ công vẫn đọc được cấu hình cũ. Nếu cần chuyển sang bìa mới, dùng `film.py cover JOB --theme noi-dung --badge ""`.

## 10. Tệp trong dự án

`story.js` cảnh, `props.js` hoặc `macro.js` đạo cụ và cận cảnh nếu nhiều, `cues.py` tiếng, `words.js` phụ đề và mốc, `canh.md` bảng cảnh, `film.json` thông số và ảnh. Các tệp còn lại là bản chép của bộ khung, sửa được cho riêng phim này:

| Tệp | Có gì |
| --- | --- |
| `lab.js` | nét, hình cơ bản, màu, `step` `mix` `pop` `arc` `rng` |
| `product.js` | đo độ phóng của ảnh theo máy quay, nội suy màu và alpha cho cảnh cận |
| `rig.js` `arm.js` `cast.js` | nhân vật, tay có xương, 12 phong cách. `armLook` cho tay mặc áo khác thân |
| `motion.js` | `K` `G`, máy, `into` `scenes` `wipe` cho cận cảnh, chữ, giỏ hàng, nhoè |
| `act.js` | `bell` giật mình, `blink`, `edge` `grip` cách cầm, `drop3` `heroBack` cú nhấn, `hits` `stars` `puff` `hearts` `flash` `bits` chạm và văng, `tag` thẻ giá, `stamp` con dấu, `finder` khung máy ảnh |
| `do.js` | `eyes` `mouthy` `chi` để vật nào cũng thành bạn diễn, `vien` nhãn, `tick`, `rays` tia nền, `kinh` kính lúp và `can` chỗ cầm, `bang` bảng treo, `luuy` bảng lưu ý thực phẩm, `dem` huy hiệu số, `canh` cẳng tay lớn, `suong` chùm sương |
| `body.js` `world.js` `ride.js` | toàn thân `person` `stance` `swing`, nơi chốn `world` `front` `journey` `matchFace`, xe `ride` `seat` |
| `fluid.js` `watch.js` `cover.js` | chất lỏng và kem, đồng hồ, ảnh bìa |

`rig.js` và `cast.js` không được import tệp ngoài danh sách này, vì trang làm bìa chỉ chép các tệp của bộ khung. `do.js` trong dự án không phải chỗ để cảnh riêng: phần nào chỉ của phim này thì để ở `props.js`.
