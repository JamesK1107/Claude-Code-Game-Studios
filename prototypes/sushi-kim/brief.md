# Game Brief: Sushi Kim

## In your words
Ban lãnh đạo dùng hết nguồn lực của nhận sự hiện tại làm cho tôi một con game

1. Ý tưởng chính: Tựa game vừa có idle, giải đố, phần gameplay chính phải thể hiện được chất của nhà hàng omakase
2. Phong cách art tham khảo dave diver, mang phong cách hài hước
3. Game chạy trên web browser hoặc mobile

Tên game là Sushi Kim

After play: art pixel đang quá khó nhìn nếu dùng màn hình dọc tìm giải pháp cho tôi

After play: tìm giải pháp cho tôi hiện tại hình ảnh vẫn đang quá nhỏ và không sắc nét, người chơi không nhận ra được đâu là sushi hay manh mối nào, phần idle đang chưa rõ ràng

After play: Phần giải đố ban đầu ở chợ chưa đã thêm giải pháp đi
After play: phần art ở trong quán đã ổn nhưng art ở chợ đang vẫn khó nhìn, phần chợ chơi vẫn chưa đã và đúng vibe

(Từ Quán Sushi Nhỏ, cùng người: "Tôi thích lối chơi của phần phục vụ sushi trong dave diver"; "Kết hợp: 1. Phục vụ, dọn dẹp là giải đố 2. Khu băng chuyền là idle 3. Omakase là phần phục vụ")

**Pitch:** Bạn là phụ bếp vụng về vừa thừa kế quầy omakase Sushi Kim của ông chú, cùng cuốn sổ khẩu vị khách quen bị mèo gặm mất nửa; sáng lục chợ cá tìm nguyên liệu, tối "đọc" từng vị khách để tự quyết thực đơn, và họ phản ứng phóng đại đến mức bật khóc vì ngon.

**Genre:** quản lý nhà hàng + tìm đồ vật + suy luận, có idle

**Controls:** chỉ chạm hoặc bấm chuột: chạm đồ để nhặt, chạm khách để xem kỹ, chạm món trên khay rồi chạm khách để mời; vuốt ngang (hoặc bấm mũi tên) để sang sạp khác ở chợ; màn dọc cho điện thoại, giãn theo chiều cao máy, máy tính cũng chơi được *(inferred (strong))*

**Question:** đọc khách bằng cách tìm manh mối rồi tự quyết món mời có làm phần omakase vừa vui vừa khiến người chơi muốn quay lại mỗi ngày không?

**Hooks:** khách không gọi món: bếp trưởng quyết. Mỗi khách giấu một vị thích và một món kỵ, lộ ra qua manh mối tìm được trên người họ, ở chợ và qua phản ứng với từng món. Mời trúng thì cận mặt khách sướng rơn kèm hoa bay; mời trật thì khách vẫn cố nhai, mặt xanh dần *(guessed)*.

**Intent:** soft or no failure *(provisional)*

## Look and references
- Look: pixel art hài hước, vẽ bằng code trên khung 480 điểm ảnh (gấp đôi độ nét: bố cục tính theo 240 ô, mỗi ô 2×2 điểm) phóng sắc nét; sushi to cỡ 40 điểm ảnh, rõ cơm, lát cá, rong biển. Nhân vật đầu to (45% chiều cao), thân như cái thùng, biểu cảm phóng đại: mắt ^^ khi ngon, mắt tròn khi sốc, giọt mồ hôi, sao xoay, nước mắt hai dòng, co giãn khi vui/chê. Quầy gỗ hinoki ban đêm: nền tím than tối, mỗi ghế một vùng sáng đèn lồng ấm, hơi nước bay, tường kín bình sake, noren, bảng món. Chợ cá sáng: dày đặc 40–60 món, mỗi món to 24–40px trên màn, giấu bằng màu cùng họ (tôm giữa đống cá hồi cam). Bảng màu 20 màu: đêm #0e0b1a #1f1a33 #3a2f52 · gỗ #5a3320 #8a5530 #c48a4a #f0c27a · cá và cơm #e8584a #f59a6b #f4efe2 #6fb3c9 #2f6b4f · da #f2c79b #c98a63 #7a4a3a · hài #ffe14d #5ec8ff · UI #140f0c #fff6e0 #d9412b. Viền dùng màu tối nhất của nhóm, không đen tuyền. Chữ UI vẽ thẳng ở 720, tối thiểu 20px; nút ≥ 96px. Chi tiết riêng: khi khách nếm, mặt họ phóng to trượt chéo vào màn hình với tia tốc độ. Mọi hình đều được vẽ, không emoji, không hình tròn trơn.
- References: Dave the Diver (cảm giác phục vụ quầy sushi đã tay, biểu cảm phóng đại và dàn khách quen kỳ quặc: chỉ học không khí, không lấy nhân vật, tên, hình hay bố cục); Quán Sushi Nhỏ (bài học: đồ phải to, cảnh phải dày, tìm đồ phải lặp lại được).
- View: 2D · Camera: nhìn ngang qua quầy ở ca tối; nhìn thẳng vào từng sạp ở chợ, mỗi màn một sạp

## First minute
Màn tiêu đề: bếp trưởng hắt xì làm con cá bay vèo. Chạm "Mở quán": ông chú để lại thư và cuốn sổ bị gặm. Sáng ngày 1 ở chợ cá, tay chỉ dẫn chạm con cá hồi đầu tiên; tìm thêm 2 nguyên liệu và 1 mẩu giấy tin đồn "Bà Tư ghét đồ dai". Chuyển cảnh tối, Bà Tư Kính Dày ngồi xuống; chạm bà để xem kỹ, tìm được viên kẹo mềm trong túi. Chạm trứng tamago trên khay rồi chạm bà: cận mặt bà tháo kính lau, "Mười điểm… à, chín", tiền tip bay lên. Đó là lúc hook trả thưởng.

## Challenge
Từ ngày 2 có hai ghế cùng lúc và khách mới chưa có trong sổ; khách đặt đũa xuống thì vòng nhịp sáng lên 4 giây, mời đúng lúc thì hài lòng nhất, mời vội hay để chờ lâu đều trừ hài lòng. Ngày 3 có khách VIP hai vị thích và chợ Kho lạnh; ngày 5 Nhà phê bình đến với manh mối giả. Không bao giờ thua: mời sai chỉ mất tip và cho thêm một manh mối.

## Core loop
- Sáng (khoảng 90 giây, không ép giờ): tìm 6 nguyên liệu và 2 tin đồn trong chợ cá xáo lại mỗi ngày, cộng tìm chú bạch tuộc Tám trốn đâu đó; món tìm được mới có trên khay tối nay.
- Tối (khoảng 3 phút): 4 khách lần lượt vào quầy; chạm khách để tìm manh mối trên người họ, chọn 5 món mời theo thứ tự nhẹ đến đậm, đúng nhịp đũa; khách phản ứng, thanh hài lòng lên xuống, khách về để lại tip và ghi vào sổ khẩu vị.
- Đêm (khoảng 1 phút): băng chuyền bình dân ở mặt tiền kiếm xu cả khi vắng mặt (idle); dùng xu nâng cấp ghế, dao, tủ lạnh, mở chợ mới; xem bóng mờ khách ngày mai.
- Ngày mới bắt đầu lại; sổ khẩu vị dày dần, khách quen nhớ tên.

## Goal & fail state
- Mục tiêu: qua 5 ngày, làm Nhà phê bình hài lòng từ 80 trở lên để quầy nhận ngôi sao đầu tiên.
- Không có thua: khách không vui chỉ trả ít tip; một ngày trọn vẹn khi khách cuối cùng về.

## Features
- [x] Ca omakase: quầy 2 ghế, 4 khách mỗi tối, khách không gọi món, chọn món trên khay rồi chạm khách, thanh hài lòng, tip, nhịp đũa
- [x] Đọc khách: chạm khách để mở màn xem kỹ; đồ của khách (gói kẹo, cuốn sổ, bình lắc…) bày to hai bên, viền vàng lấp lánh; chạm một món hiện thẻ to có hình và ý nghĩa; sổ khẩu vị ghi lại
- [x] Chợ cá buổi sáng: một dãy 3-4 sạp, mỗi sạp một người bán hài hước (Bà Năm Loa la hét, Chú Tư Ngủ Gật phải gọi dậy, Ông Sáu Lươn, kho lạnh của Anh Đá từ ngày 3) và 8 món vẽ to trên đá; vuốt ngang qua sạp; chạm cá để soi mắt, mang, thớ thịt rồi chọn con tươi; người bán có dấu ! kể tin đồn; chú Tám ló đầu ở một sạp; người bán phản ứng khi chạm nhầm hoặc mua; gợi ý dẫn tới đúng sạp
- [x] 5 khách quen có vị thích, món kỵ, câu thoại và phản ứng riêng: Bà Tư Kính Dày, Anh Tạ, Chị Lấp Lánh, Ông Ba Lưới, Ngài Bông (mèo mặc vest); và Nhà phê bình ngày 5
- [x] Hài hước: cận mặt khách khi nếm, co giãn, mồ hôi, sao, rung màn hình, chữ "NGON!!"; chú bạch tuộc Tám trốn mỗi ngày một chỗ
- [x] Idle: bảng băng chuyền luôn hiện dưới quầy, khách vãng lai lấy đĩa, xu rơi vào hũ; chạm hũ để thu (xu bay lên ví), nút nâng cấp băng chuyền ngay cạnh; lúc vắng mặt hũ đầy dần tối đa 8 giờ chờ thu
- [x] Tiến trình 5 ngày, màn tiêu đề, lưu tiến trình, âm thanh và tắt tiếng

## Your systems
- phục vụ omakase · in the slice
- giải đố tìm đồ (chợ, đọc khách) · in the slice
- idle băng chuyền · in the slice
- dọn dẹp sau ca là giải đố · later

## Keep
-

## Avoid
- Nhân vật, tên, nhạc, hình và bố cục của Dave the Diver
- Đồng hồ ép giờ gắt, khách nổi giận thật, phạt nặng *(guessed)*
- Đùa về ngoại hình, tuổi, cân nặng *(guessed)*
- Đồ cần tìm nhỏ, cảnh thưa, ánh sáng phẳng, nhân vật đứng im *(guessed)*

## Out of scope
- Dọn bếp sau ca thành màn tìm đồ thứ hai: add it as a feature
- Hơn 3 cảnh chợ, khách quay lại có trí nhớ dài, cốt truyện ông chú: grow it
- Lặn biển hay đánh bắt cá: grow it
- Đồng bộ save giữa các máy: needs a server
- Cài như app: bản này chạy trên trình duyệt điện thoại, mở link là chơi

## Build order
1. Ca omakase một tối trọn vẹn: 2 ghế, 4 khách có vị thích và món kỵ ẩn, chạm khách tìm manh mối, chọn món mời, nhịp đũa, phản ứng cận mặt, hài lòng và tip, tổng kết; không thua, khách chê thì ít tip.
2. Chợ cá buổi sáng cấp nguyên liệu và tin đồn cho tối.
3. Chu kỳ 5 ngày, khách mới, VIP, Nhà phê bình và ngôi sao.
4. Idle băng chuyền, nâng cấp ban đêm, thu nhập lúc vắng mặt.
5. Hài hước và cảm giác: chú Tám, rung, chữ bật, âm thanh.
6. Màn tiêu đề, lưu, chạy trên điện thoại dọc.

---
**Kill condition:** nếu sau hai vòng chỉnh, người chơi vẫn đoán vị khách bằng cách thử bừa thay vì nhìn manh mối.

**Who it's for / what they feel:** vợ chủ game, mê tìm đồ, chơi để thư giãn; thấy mình tinh mắt và được khách quen quý.

**Games you love / don't:** Dave the Diver (phần phục vụ sushi); các game tìm đồ vật.
