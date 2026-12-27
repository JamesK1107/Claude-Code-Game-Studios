# Art Bible: Hệ Thống Lắm Mồm

> **Status**: Draft
> **Owned By**: art-director
> **Last Updated**: 2026-12-24 (mọi màn đã chuyển sang pixel; Mục 5: bộ nhân vật vẽ tay; 2026-12-23: đổi phong cách từ mộc bản Đông Hồ sang pixel, Mục 1–5 viết lại)
> **Art Director Sign-Off (AD-ART-BIBLE)**: SKIPPED 2026-12-22 — solo mode

`/art-bible` writes these nine sections in this order and replaces each
section's `[To be designed]` line as that section is approved. A section still
holding its placeholder is incomplete; a later run fills only those.

## 1. Visual Identity Statement

### Quy tắc một dòng
> **Cả thế giới là pixel. Văn Lang mang màu đất, màu lá và lửa. Chỉ Hệ thống mang màu cyan. Hai bên không bao giờ mượn màu của nhau.**

Khi không chắc một thứ nên vẽ thế nào, hỏi: nó thuộc về ai?

### Nguyên tắc 1: Một lưới pixel, hai chủ nhân
- **Gắn với:** Hook "Hai thời vênh nhau" (brief).
- **Lưới:** khung hình gốc 320 × 180, phóng 4 lần thành 1280 × 720, không làm mờ. Nhân vật, nền và hiệu ứng nằm trên cùng một lưới. Không xoay hay phóng sprite lẻ tỉ lệ.
- **Văn Lang** (anh linh, quái, dân làng, Ký chủ, rừng, giao diện khung gỗ): các dải màu đất, đỏ, vàng, chàm, lục, gỗ, da ở Mục 4.
- **Hệ thống:** cyan trên nền gần đen, viền thẳng, nhiễu sóng cắt ngang. Cyan chỉ dành cho bảng Hệ thống, kỹ năng Hệ thống và thông tin do Hệ thống lộ ra.
- **Ký chủ** dùng màu Văn Lang; chất hiện đại nằm ở sơ mi, cà vạt, thẻ nhân viên. Màn hình điện thoại trên tay là chấm cyan duy nhất trên người anh ta.
- **Lần phá quy tắc duy nhất:** cyan lan vào thế giới đúng một lần, dành cho nhịp truyện Thiên Đạo.
- **Phép thử:** yếu tố lửng lơ thì chọn theo nguồn gốc. Sinh ra ở Văn Lang: màu Văn Lang. Do Hệ thống tạo ra: cyan.

### Nguyên tắc 2: Anh hùng trang nghiêm, tiếng cười ở chỗ khác
- **Gắn với:** Hook "không chế giễu các anh hùng" (brief) và `"no humor, no caricature"` (`design/art/hero-prompts.json`).
- Anh linh giữ tỉ lệ người thật, không chibi. Cyan và nhiễu sóng không đè lên mặt hay đổi màu họ. Khi trúng đòn họ lùi lại, không nháy trắng; chỉ quái nháy trắng.
- Tiếng cười chỉ ở ba chỗ: bảng Hệ thống, Ký chủ, vật troll.
- **Phép thử:** nhịp hài cần hình ảnh thì đặt lên Hệ thống hoặc Ký chủ, không sửa dáng hay biểu cảm của anh linh.

### Nguyên tắc 3: Đọc được trong một giây trên màn hình ngang
- **Gắn với:** dòng "chơi 15–20 phút vừa cười vừa tính đội hình" (brief). Màn hình ngang 16:9, điện thoại và trình duyệt máy tính.
- **Trận nhìn ngang:** phe ta bên trái, địch bên phải. Hàng trước là cột gần giữa, hàng sau là cột sát mép. Dải giữa dành cho cú va chạm. Ý đồ địch trên đầu địch; thanh kỹ năng và Linh khí ở dải dưới cùng.
- **Bảng Hệ thống:** góc trên bên trái ở trận và bản đồ; chiếm ít diện tích, trừ màn triệu hồi.
- **Nền phải tối hơn nhân vật và hiệu ứng.** Hiệu ứng phát sáng chỉ đọc được trên nền tối, nên trận ở Rừng tre diễn ra lúc chạng vạng.
- **Mép an toàn:** không đặt thông tin quan trọng sát cạnh trái và phải (tai thỏ, bo góc khi cầm ngang).
- **Chữ:** cắt nét cứng theo điểm ảnh, đủ dấu tiếng Việt, cao tối thiểu 13 px trên khung 1280 × 720. Font pixel tiếng Việt có giấy phép rõ ràng: chưa chọn.
- **Phép thử:** dải giữa thuộc về cú va chạm, các góc thuộc về giao diện, hai góc dưới thuộc về ngón cái.

### Phạm vi hiện tại
- Mọi màn của bản thử Rừng tre đã là pixel: mở đầu, bản đồ, sự kiện, nhiệm vụ, đội hình, triệu hồi, trận đấu, kết thúc.
- Trong trận, 5 nhân vật phe ta và 4 quái đã có bộ dáng vẽ riêng cho lưới pixel (Mục 5).

## 2. Mood & Atmosphere

### Công cụ tạo không khí
- **Giờ trong ngày:** dải màu bầu trời và mặt đất, chuyển sắc bằng chấm xen kẽ (dither), không dùng gradient mịn.
- **Độ sáng nền:** nền càng tối, hiệu ứng càng nổi.
- **Ánh sáng nhỏ:** đom đóm, lửa, trăng. Mỗi cảnh một nguồn chính.
- **Nhiễu sóng:** chỉ của Hệ thống.

| Trạng thái | Cảm xúc đích | Ánh sáng và màu | Năng lượng | Yếu tố chính mang tâm trạng |
|---|---|---|---|---|
| **Bản đồ vùng** | Tò mò, thong dong | Ban ngày, lục và vàng trội, tương phản vừa | Thấp–vừa | Mây trôi chậm, đường đi lượn ngang |
| **Trận thường** | Tập trung, căng vừa | Chạng vạng: trời tím hồng, đất lục sẫm; nhân vật đủ màu, viền đậm | Vừa–cao | Đom đóm và trăng sau rừng tre |
| **Trùm Hồ Tinh** | Rờn rợn, bị mê hoặc | Đêm chàm đen; Hồ Tinh trắng ngà là mảng sáng nhất | Cao | Chín đuôi trắng trải kín nền |
| **Triệu hồi** | Hồi hộp, rồi trang nghiêm | Nơi duy nhất cyan chiếm ưu thế. Cyan rút đi trước, anh linh mới hiện bằng màu Văn Lang | Cao nhất, rồi lắng | Khoảng lặng giữa hai lớp màu |
| **Thắng** | Hân hoan kiểu hội làng | Vàng nghệ và đỏ son trội | Cao, vui | Khí Vận vàng bị hút vào Hệ thống rồi đổi thành cyan |
| **Thua** | Hụt hơi, không bi thảm | Tướng gục rút hết màu, còn dải xám ngà | Thấp | Hệ thống cà khịa là chỗ hài duy nhất |
| **Menu / điểm nghỉ** | An toàn, ấm | Vàng nghệ và nâu gỗ, tương phản thấp | Thấp nhất | Bếp lửa nhà sàn |
| **Thiên Đạo (một lần)** | Lạnh sống lưng | Cyan thay dần từng điểm ảnh của thế giới; mọi hoạt ảnh dừng | Đứng hình | Lần duy nhất cyan nằm trong thế giới |

- **Phép thử khác biệt:** thu nhỏ ảnh 8 trạng thái và chuyển sang đen trắng. Mỗi trạng thái vẫn phải khác nhau nhờ độ sáng nền và hình khối.

## 3. Shape Language

### Triết lý bóng nhân vật
- **Phép thử:** tô đen sprite ở cỡ gốc (cao khoảng 38 điểm ảnh). Vẫn phải nhận ra vai và phe.
- Đặc điểm nhận diện là hình khối và đường chủ đạo, không phải chi tiết. Họa tiết trống đồng cần chỗ rộng: chỉ dùng ở thẻ tướng, nền, khung lớn.

| Vai | Hình gốc | Một đặc điểm nhận diện | Ví dụ |
|---|---|---|---|
| **Hộ vệ** | Hình thang đáy rộng, trọng tâm thấp | Một khối tròn lớn che phía trước thân | Khiên tròn của Sơn Tinh; vòng rồng cuộn của Lạc Long Quân |
| **Mãnh tướng** | Tam giác chéo, đổ người về trước | Vũ khí giơ cao vượt đỉnh đầu | Roi sắt của Gióng; búa của Thạch Sanh |
| **Xạ thủ** | Dáng mảnh, thẳng đứng | Một đường ngang dài ở tầm ngực chĩa sang phải | Nỏ của Cao Lỗ và An Dương Vương |
| **Quân sư** | Tròn, giọt nước, mềm | Gậy dọc cao cộng một vòng cung mềm | Gậy và nón của Chử Đồng Tử; cánh chim Lạc của Âu Cơ |

- **Ký chủ:** bóng chữ nhật hiện đại duy nhất: sơ mi bỏ thùng, cà vạt sọc dọc, thẻ nhân viên chữ nhật trước ngực; vai rũ, hơi khom, thấp hơn anh linh. Hài ở mặt và dáng (Nguyên tắc 2).
- **Anh linh:** đường dọc và đường cong cân, đứng thẳng, gần đối xứng.
- **Yêu quái:** đường chéo, móc câu, răng cưa, bất đối xứng, chúi về bên trái (về phía phe ta).
- **Phản tặc người:** hình người Văn Lang nhưng nghiêng lệch; vũ khí và mũ có góc nhọn gãy.
- **Hồ Tinh:** chín đuôi xòe thành vòng quạt; bóng lớn nhất màn hình và là hình tròn duy nhất thuộc phe địch (vẻ đẹp đánh lừa).

### Hình khối môi trường
- Núi: tam giác đỉnh tròn, chồng tầng ngang. Nước: vòng cung đồng tâm. Mây: xoắn ốc. Nhà sàn: mái cong hình thuyền (Đông Sơn).
- Bố cục chồng lớp theo chiều ngang cho màn hình ngang; đường đi lượn sóng chạy ngang.
- Vùng yêu quái: cùng bộ hình nhưng "gãy": vòng cung đứt, đá răng cưa, cây cong vẹo.

### Ngữ pháp hình khối giao diện

| | Khung Văn Lang | Bảng Hệ thống |
|---|---|---|
| Hình | Chữ nhật khuyết góc 1 điểm ảnh, viền vàng đồng, nền nâu tím sẫm | Chữ nhật khuyết góc 1 điểm ảnh, viền cyan, nền gần đen |
| Đang chọn | Nền đỏ sẫm, viền vàng sáng | Nền cyan tối, viền cyan nhạt |
| Hỏng / rối | Rung cả khung hình khi có đòn nặng | Nhiễu sóng: cắt ngang, dịch từng nấc 4 px, vệt hồng |
| Không bao giờ | Cyan | Vàng đồng, đỏ son, hoa văn trống đồng |

### Ánh sáng và mảng tối trên nhân vật
- Một nguồn sáng duy nhất: trăng ở trên trái. Mép trái trên sáng hơn một nấc, mép phải dưới tối hơn một nấc, tính trên cả thân người chứ không theo từng mảnh.
- Mỗi dải màu dùng đủ 4 nấc: khoảng 50% nấc giữa, 25% bóng, 15% sáng, không quá 5% nấc sáng nhất.
- Đường đen chỉ nằm giữa hai chất liệu khác nhau. Trong cùng chất liệu, dùng nấc tối nhất của chính nó.
- Cụm màu rộng từ 2 điểm ảnh trở lên. Không chấm xen kẽ trên nhân vật; chỉ dùng cho trời và mảng đất rộng.

### Hình chính và hình phụ
- **Hình chính** (anh linh, Ký chủ, quái, trùm): viền đen bao quanh 1 điểm ảnh, đủ màu, mỗi mảng có mặt sáng ở trên trái và mặt tối ở dưới phải.
- **Hình phụ** (dân làng, đạo cụ): viền 1 điểm ảnh, tối đa 2–3 màu.
- **Nền:** không viền đen, tối hơn, ít chi tiết.
- **Đang được chọn:** vòng vàng dưới chân. **Nhắm được:** ngoặc bốn góc, vàng cho mục tiêu đang trỏ, đỏ cho các mục tiêu còn lại.

## 4. Color System

### Bảng 36 màu: 9 dải, mỗi dải 4 nấc từ tối đến sáng

| Dải | Hex | Vai trò trong thế giới |
|---|---|---|
| Đen | #0D0B14 #1A1622 #2C2633 #4A4150 | Viền, bóng, nền khung giao diện |
| Ngà | #8F8064 #C4B38C #EFE3C8 #FFFAF0 | Chữ, vải sáng, ánh bắt |
| Đỏ son | #4A1220 #7D1F26 #B8322A #E0603C | Sức mạnh, máu, nguy hiểm, phe địch, lửa giặc |
| Vàng nghệ | #6B3F16 #A8702A #E3A82B #FFDC6A | Khí Vận, đồng, lễ hội, phần thưởng, thứ đang chọn |
| Chàm | #16213F #223763 #2E4A7A #5A80B8 | Phòng thủ và khiên, đá núi, nước, đêm |
| Lục | #10302B #1F5243 #3F8A66 #7CC48A | Sự sống, hồi máu, rừng tre, ruộng |
| Gỗ | #2E1A14 #4F2E1E #7A4E2D #A9774A | Thân cây, vũ khí, lông thú |
| Da | #8A4F3A #C48A62 #E6BF92 #FBE0B8 | Da người |
| Hệ thống | #08161F #12556B #2EE6FF #C8FAFF | Chỉ Hệ thống |

- Sáu màu gốc của bản trước (son, nghệ, chàm, lục, đen, ngà) nằm trong bảng này; các nấc còn lại mọc ra từ chúng.
- Sprite nhân vật chỉ dùng bảng này. Nền được thêm sắc tím hồng của trời chạng vạng. Phần lõi và quầng sáng của hiệu ứng được vượt bảng màu, vì chúng chỉ hiện dưới một giây.

### Dùng màu theo nghĩa (luôn kèm hình dạng dự phòng)
- **Sát thương:** số trắng có dấu trừ, thanh máu tụt, vệt chém hoặc tia va chạm.
- **Hồi máu:** xanh lục, kèm dấu cộng và vòng tròn lan ra.
- **Khiên:** xanh chàm, kèm vòng tròn dưới chân và nhãn "Khiên" có số.
- **Khí Vận:** vàng nghệ khi còn ở thế giới (sợi khí, bông lúa); **đổi sang cyan khi Hệ thống hút** (đã chốt). Bộ đếm Khí Vận nằm trên bảng Hệ thống.
- **Linh khí** (chỉ trong trận): hạt hình giọt đồng; đầy là vàng nghệ, rỗng là xám. Không trùng ngữ cảnh với Khí Vận (ngoài trận).
- **Năng lượng Hệ thống:** cyan, màu của Hệ thống, trong bảng Hệ thống.
- **Ý đồ địch** (nhãn trên đầu, luôn có chữ): đánh = đỏ cam; phòng thủ = khiên chàm nhạt; gồng chiêu = vòng xoáy vàng. "Quét dữ liệu" đổi nhãn sang cyan và ghi mục tiêu, sát thương.
- **Trạng thái** (luôn có nhãn chữ): Bỏng = ngọn lửa hai bên chân; Choáng = sao quay trên đầu; Nón phép = chiếc nón vàng bên vai; Yếu và Khiêu khích = chỉ nhãn chữ.

### Màu theo vùng

| Vùng | Nhiệt độ | Màu trội | Ghi chú |
|---|---|---|---|
| Rừng tre (mở đầu) | Mát, trung tính | Lục và ngà | Bản đồ: sáng sớm, tương phản vừa. Trận đấu: chạng vạng, nền tối |
| Phù Đổng | Ấm | Vàng nghệ (ruộng) và lục | Khi giặc đến thêm khói và lửa đỏ son |
| Phong Châu (kinh đô) | Ấm nhất, trang trọng | Vàng nghệ và đỏ son | Họa tiết trống đồng dày nhất; buổi trưa |
| Sông nước | Mát | Chàm và ngà, lục điểm xuyết | Sóng đồng tâm |
| Núi Tản Viên | Mát, cao | Chàm (núi tầng) và lục | Mây ngà, sương; tương phản cao |
| Hồ Tây (hang Hồ Tinh) | Lạnh nhất, đêm | Chàm đậm và đen | Đỏ son chỉ ở mắt và yêu khí; Hồ Tinh trắng ngà bệch |

### Màu của Hệ thống
- Cyan chính #2EE6FF; sáng nhất #C8FAFF; nền bảng #08161F, đặc, không trong suốt.
- Màu nhấn khi nhiễu #FF3DCB: chỉ cho vệt tách màu và chữ "HỎNG" của nhiệm vụ.
- **Tách biệt với chàm:** cyan rất sáng, chàm tối. Không đặt chữ cyan trực tiếp trên mảng chàm.

### An toàn cho người mù màu

| Cặp màu | Nhóm bị ảnh hưởng | Kết quả | Dự phòng |
|---|---|---|---|
| Đỏ son và lục | Mù đỏ, mù lục | Hỏng (độ sáng gần nhau) | Sát thương: răng cưa và dấu trừ. Hồi máu: dấu cộng và vòng lan. Không bao giờ chỉ dựa vào màu |
| Chàm và đen mực | Mọi người | Độ sáng quá gần | Không đặt thông tin trên cặp này |
| Cyan và lục / chàm | Mù xanh dương | Có thể lẫn | Bảng Hệ thống nhận ra bằng vị trí cố định và nền gần đen |
| Đỏ son và vàng nghệ | Mù đỏ | Tạm ổn (vàng sáng hơn hẳn) | Không cần thêm |

- Thanh máu phân biệt phe bằng vị trí (trái là ta, phải là địch), không bằng màu.
- Kiểm bằng trình giả lập mù màu trước khi chốt mỗi màn hình.

### Màu của hiệu ứng chiêu thức

| Người đánh | Màu chủ đạo |
|---|---|
| Sơn Tinh | Đá chàm, ánh ngà |
| Thánh Gióng | Lửa đỏ vàng; tre lục khi nhổ tre |
| Cao Lỗ | Vàng đồng |
| Chử Đồng Tử | Nước lam nhạt, lục hồi máu, vàng của nón |
| Hệ thống | Cyan (riêng phần máu hồi vẫn là lục) |
| Quái | Măng vàng lục, nọc tím, lửa đuốc, gai gỗ |

- Mỗi chiêu có ba nhịp: lấy đà, trúng đòn, tan. Số sát thương và thanh máu đổi đúng nhịp trúng đòn.
- Đòn thường nhỏ và nhanh. Chiêu tốn nhiều Linh khí mới được rung màn hình.
- Hiệu ứng lấy từ thư viện pixelfx (giấy phép MIT), đổi sang màu trong bảng trên.
- Độ sáng, độ rung, tốc độ chỉnh được trong `config.js` (`fxGlow`, `fxShake`, `fxSpeed`, `fxHitStop`).

### Phông tách nền cho sprite trận (đã chốt)
- Sprite trận sinh trên phông **magenta #FF00FF**, không dùng phông xanh lá #00B140 nữa (cùng họ sắc với lục #3F8A66, dễ mất mảng lục khi tách nền).
- Kiểm phần khử lem màu ở mảng đỏ son, vì có thể ánh hồng.
- `assets/heroes/son-tinh-battle.png` (sinh trên phông xanh lá) cần sinh lại.

## 5. Character Design Direction

### Cỡ và khung
- Khung sprite 64 × 64 điểm ảnh, chân ở dòng 60. Người cao khoảng 41–45 điểm ảnh, chưa kể vũ khí, nón và chùm lông mũ; Mộc Tinh khoảng 55, ba quái còn lại khoảng 38–39.
- Bảng Hệ thống không được che mặt tướng ở hàng trên. Vũ khí giơ cao có thể khuất sau bảng trong chốc lát.
- Phe ta nhìn sang phải, quái nhìn sang trái.
- Nền sprite trong suốt. Ảnh do AI sinh ra phải đưa về đúng lưới và đúng bảng màu trước khi dùng.

### Quân cờ trên bản đồ
- Cao 15–19 điểm ảnh (riêng Vua Hùng 25, để cao hơn người quanh ông), vẽ riêng, không thu nhỏ từ sprite trận. Ký chủ: vòng vàng dưới chân, có 2 khung bước. Quái: vòng đỏ, nhún khi đứng.
- Mộc Tinh chặn đèo dùng nguyên sprite trận, để người chơi thấy nó to từ xa.
- Vật đứng trước che vật đứng sau. Riêng Ký chủ và yêu quái không bao giờ bị che hẳn: phần tre che lên họ được làm thưa.
- Chỗ chưa đi phủ mây ngà cuộn xoắn, mép mây tan bằng chấm xen kẽ.

### Người trò chuyện và hộp thoại
- Bốn người ở Phong Châu có ba dáng đứng (thở 2 khung, nói) trên khung 64 × 64, và một chân dung 64 × 64 với hai khung miệng. Biểu cảm nằm ở chân dung.
- **Vua Hùng:** áo choàng đỏ viền vàng, mũ lông chim, mặt trống đồng trước ngực, hai tay đặt trên chuôi gươm; đứng thẳng, đối xứng, không dùng để gây cười.
- **Lạc hầu Sứ:** áo chàm, khăn trắng, ria mép, ống thư sau lưng.
- **Quan lang Dực:** mọi thứ lệch một bên: áo choàng một vai rách nhọn, lông trĩ gãy góc, tóc xõa một bên. Tránh búi tóc cài trâm kiểu Trung Hoa.
- **Bà Mo Bạch:** khăn trắng quấn ngang đầu có hai nút thắt, tóc đen dài, lông cò trắng, áo trắng, mặt hiền. Tránh khăn trùm kín đầu hoặc mũ trùm nhọn. Dấu hiệu Hồ Tinh chỉ được ngầm: mắt hổ phách, tay áo thuôn như đuôi, quạt chín lông. Không vẽ tai cáo.
- **Hộp thoại:** khung gỗ viền vàng ở đáy màn hình, chân dung bên trái, tên trên bảng đỏ. Không dùng cyan. Hệ thống im khi người đang nói.

### Cảnh mở đầu
- Năm khung, khoảng 10 giây: gõ phím lúc 2 giờ sáng, gục xuống bàn, điện thoại kêu "Ting!", rừng tre lan ra từ điện thoại, tỉnh dậy.
- Ký chủ, bàn và ghế đứng nguyên một chỗ; chỉ thế giới phía sau đổi.
- **Văn phòng:** chàm và đen, đèn thành phố vàng nhỏ. Màn hình máy tính sáng màu ngà. Cyan chỉ có từ lúc Hệ thống bật lên trong điện thoại.
- **Rừng lúc tỉnh:** sáng sớm, lục và ngà, sương thấp.

### Bản đồ Phong Châu
- **Sân triều** là mặt trống đồng đặt nằm: ngôi sao ở tâm, các vành họa tiết quanh. Điện vua mái cong hai tầng, đầu mái hình chim Lạc.
- **Nền:** cỏ úa vàng, đường đất ấm, ruộng lúa chín; sáng hơn Rừng tre. Vàng nghệ và đỏ son chỉ dồn vào điện, cờ và trống.
- **Cổng thành:** chòi canh gỗ và hàng cọc nhọn. Tránh cổng hai cột một xà (giống cổng đền Nhật).
- **Trại cướp:** lán lợp lá vá víu, cờ đen, cọc xiên. Tránh lều chóp (giống lều da Bắc Mỹ). Mây che kín cho tới nhiệm vụ 2.
- **Sông:** sóng là các cung tròn đồng tâm; thuyền mũi cong như trên trống đồng.

- **Ban đêm** (nhiệm vụ 3): phủ chàm, ánh đuốc và cửa sổ ấm. Quân cờ của Ký chủ và địch giữ nửa màu ban ngày để không chìm.

### Bản đồ Hồ Tây
- Xanh xám và sương, ít bão hòa hơn mọi vùng khác. Màu ấm chỉ ở chòi chài và mắt cáo.
- Hang là đầu cáo bằng đá há miệng, mắt vàng. Lửa ma màu xanh lá, không bao giờ cyan.

### Phân biệt phe trong một giây
- **Anh linh:** đứng thẳng, vũ khí rõ, màu trang phục đậm. Tướng đi chân trần, đeo vòng cổ chân, trang phục theo người trên trống đồng:
  - **Sơn Tinh:** lông chim dựng thẳng cài băng đỏ, ngực trần xăm chàm, tấm che ngực vuông bằng đồng, khố đỏ dài bay phía sau, khiên mặt trống đồng, gậy gỗ. Tránh: mũ miện, giáp vai vàng và áo choàng (giống lính La Mã); lông xòe hình quạt rộng (giống Bắc Mỹ).
  - **Thánh Gióng:** giáp sắt đen, băng đầu đỏ, hai lông dài, roi sắt.
  - **Cao Lỗ:** nón, râu bạc, áo chàm, nỏ cánh ngắn thân dày với ba mũi tên. Tránh cánh nỏ dài đứng (giống cung).
  - **Chử Đồng Tử:** ngực trần, khố trắng, khăn lục bay, gậy treo nón.
- **Ký chủ:** sơ mi trắng, cà vạt đỏ, điện thoại sáng cyan.
- **Quái:** dáng không phải người, mắt dễ thấy, chúi về bên trái.

### Bộ dáng trong trận

| Dáng | Ai có | Khi nào |
|---|---|---|
| Thở (2 khung) | Tất cả | Chờ lượt |
| Lấy đà | Tất cả | Trước khi đòn ra; quái còn dùng khi phòng thủ và gồng chiêu |
| Ra đòn | Tất cả | Từ lúc đòn ra tới khi chạm |
| Trúng đòn | Tất cả | Khoảng 0,3 giây sau khi mất máu |
| Thi triển | Sơn Tinh, Chử Đồng Tử, Ký chủ | Chiêu khiên, hồi máu, kỹ năng Hệ thống |
| Nhổ tre, quật tre | Thánh Gióng | Chiêu Nhổ tre đánh giặc; roi sắt đeo sau lưng |
| Gục | Phe ta | Hết máu; rút màu còn dải xám ngà |

- Tướng gục thì quỳ một gối, chống vũ khí, đầu còn ngẩng. Chỉ Ký chủ được gục hài.
- Quái không có dáng gục: chúng tan thành điểm ảnh.
- Tướng mới phải đủ các dáng ở bảng trên trước khi vào trận.

### Mức chi tiết
- Đầu rộng 12, cao 13 điểm ảnh, xoay ba phần tư: có mày, mắt, mũi, bóng dưới hàm. Mỗi người một kiểu mặt; có thêm mặt đau khi trúng đòn.
- Mỗi nhân vật tối đa 5 dải màu, cộng dải đen và ánh ngà.
- Chi tiết nhỏ hơn 2 điểm ảnh thì bỏ.

## 6. Environment Design Language

### Màn hình đầu
- Mặt trống đồng khổng lồ mọc lên như mặt trăng sau tre đen; chim Lạc tách khỏi vành trống bay đi. Bốn anh linh là bóng đen viền vàng, trang nghiêm, đứng trên mây.
- Ký chủ nhỏ, quay lưng, cạnh bàn và ghế văn phòng. Cyan chỉ có ở điện thoại và khung Hệ thống.

### Sân đấu
- Năm lớp: trời đêm và trăng, bụi tre xa mờ, bụi tre giữa, trống đồng rêu phủ ở giữa phía sau, thân tre gần đen đóng khung hai mép.
- Nền đất dưới hai đội tối và ít màu hơn nhân vật, in chìm vòng trống đồng. Không rải đá hay chấm lẻ.

- **Sân của Chương 1:** kho lúa cháy, trại cướp với trống đồng phủ bao gai, bến sông trăng, bờ Hồ Tây, hang cáo. Mỗi sân một vật mốc ở khoảng trống giữa hai đội.
- **Nhãn ý đồ:** đứng trên đầu, địch to thì ở khoảng đất trống trước mặt. Không che mặt, thân, tên hay số máu.

### Rừng tre
- Bốn kiểu bụi: cao, nghiêng, thưa, thấp rậm; thân đốt lộ rõ, lá gom thành khối sáng tối. Chỗ che đường, hang quái hay cửa nhà thì dùng bụi thưa hoặc thấp.
- Cỏ là mảng lớn, êm; hoa mọc thành cụm 5–9 điểm ảnh. Bàn làm việc là vật mốc sáng nhất ở điểm bắt đầu.
- Mây che có hai lớp núi mờ phía sau.

## 7. UI/HUD Visual Direction

- **Khung Văn Lang:** gỗ sơn sẫm, viền đồng sáng ở trên trái, đinh đồng bốn góc. Chỉ bảng lớn mới có dải hoa văn trống đồng, mặt trống và chim Lạc.
- **Chim Lạc:** mỏ dài thẳng, mào, cánh giơ, đuôi dài. Một mẫu dùng chung cho mọi nơi.
- **Khung Hệ thống:** phẳng, cyan, khuyết một góc, không có đồng hay hoa văn.
- **Trận:** thẻ chiêu dùng được nền đỏ viền vàng, không dùng được thì xám. Nút kết thúc lượt là chiêng đồng. Thanh máu có vạch mỗi phần tư; Mộc Tinh có thanh dài gần gấp đôi.
- Nhãn và khung không che đầu nhân vật. Ẩn các nút bản đồ khi đang nói chuyện.
- Mọi khung bám bội số của 4 điểm màn hình.
- **Chưa làm:** phông chữ pixel tiếng Việt đủ dấu, chữ lớn hơn cho điện thoại, nhãn trạng thái (Khiên, Bỏng, Yếu) theo kiểu mới.

## 8. Asset Standards

[To be designed] — file formats, naming convention, texture resolution tiers,
LOD levels, export settings, and the engine's hard limits (poly budgets per
asset category, texture memory, material slots). Where an art preference and a
technical limit disagree, record both and the trade-off chosen.

## 9. Reference Direction

[To be designed] — 3–5 references (games, films, art styles or artists). For
each: the specific element to take from it, and what to avoid so the result
does not read as a copy.
