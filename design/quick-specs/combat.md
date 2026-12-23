# Quick Spec: Chiến đấu và kỹ năng — Hệ Thống Lắm Mồm

Nguồn: [design/game-brief.md](../game-brief.md) (Features 4–6, Build order 1). Mọi con số là **giá trị để chỉnh sau khi chơi thử** (tuning), đặt trong config, không viết cứng.

**Đã thử bằng proto (2026-12-23):** [bản combat hình khối](../../prototypes/he-thong-lam-mom-combat-spike-2026-12-22/README.md), 2 trận, đội Ký chủ + Sơn Tinh + Thánh Gióng + Cao Lỗ. Chỗ ghi *(tạm theo proto)* là lựa chọn của bản thử, chưa chốt.

## Đội hình
- 2 hàng × 2 ô. Ký chủ luôn đứng 1 ô hàng sau, 3 tướng chiếm 3 ô còn lại.
- Đánh gần chỉ trúng hàng trước. Khi hàng trước gục hết thì hàng sau mới bị đánh gần.
- Đánh xa và phép trúng mọi ô.
- Tướng đứng hàng nào cũng đánh gần được; hàng chỉ quyết định ai bị đánh gần. *(tạm theo proto)*

## Lượt (đã chốt: theo phe, ý đồ địch lộ một phần)
- Lượt của người chơi: mỗi tướng và Ký chủ hành động **một lần, theo thứ tự người chơi chọn**. Bấm "Kết thúc lượt" thì đến địch.
- Ký chủ có một đòn đánh thường tầm xa, yếu, mỗi lượt một lần. Kỹ năng Hệ thống chỉ tốn năng lượng, không tốn lượt đánh đó. *(tạm theo proto)*
- Lượt của địch: mỗi địch thực hiện ý đồ đã báo.
- **Ý đồ địch:** biểu tượng trên đầu (đánh / phòng thủ / chuẩn bị chiêu lớn), không lộ mục tiêu và lượng sát thương. "Quét dữ liệu" lộ cả hai trong lượt đó.
- Địch chọn ý đồ và mục tiêu từ đầu lượt người chơi. Nếu mục tiêu đã gục hoặc không còn với tới được, địch chuyển sang người có tỉ lệ máu thấp nhất trong tầm; thông tin quét cập nhật theo. *(tạm theo proto)*
- Địch đánh xa dễ nhắm Ký chủ gấp đôi so với mỗi tướng. *(tạm theo proto)*

### Chiêu lớn của quái lớn *(tạm theo proto)*
- Lặp theo chu kỳ 3 lượt: đánh → "Gồng chiêu lớn" → "Chiêu lớn!".
- Chiêu lớn gây 340% sát thương lên **cả hàng trước**. Nếu có người đang khiêu khích thì chỉ người đó chịu.
- Cách đối phó chính: để dành 4 Linh khí cho Núi chồng núi của Sơn Tinh.

## Auto và tự chơi (đã chốt: nút bật/tắt)
- **Tắt (mặc định):** người chơi tự chọn mọi kỹ năng và mục tiêu.
- **Bật:** cả đội tự đánh thường, dùng kỹ năng, tuyệt chiêu và kỹ năng Hệ thống, rồi tự kết thúc lượt. Auto theo đúng luật và chi phí như người chơi.
- Đổi được bất cứ lúc nào trong trận, kể cả lượt địch. Tắt giữa chừng thì đòn đang đánh vẫn xong; tướng chưa đánh vẫn điều khiển được trong lượt đó.
- Khi bật, mỗi đòn hiện kỹ năng và mục tiêu 0,6 giây trước khi đánh. Mọi thao tác khác bị bỏ qua, kèm lời nhắc.
- Lựa chọn được giữ qua các trận. Màn hình giữa hai trận vẫn chờ người chơi bấm.
- **Điểm yếu cố ý:** Auto không đọc ý đồ địch và không biết nhiệm vụ oái oăm, nên không chủ động đỡ chiêu lớn hay làm nhiệm vụ. Tự chơi phải luôn có lợi hơn.

Auto chọn hành động theo thứ tự *(tạm theo proto)*:
1. Gói cứu trợ khi có người còn ≤ 40% máu.
2. Hoán đổi khi một tướng hàng trước còn ≤ 25% máu và có tướng hàng sau còn ≥ 70%.
3. Hack chỉ số khi có từ 4 Linh khí và vẫn đủ năng lượng để dành cho Gói cứu trợ.
4. Quét dữ liệu khi Năng lượng Hệ thống đầy.
5. Sơn Tinh: Núi chồng núi khi hàng trước có người còn ≤ 35% máu; Dựng núi khi còn ≤ 60%.
6. Tấn công: dứt điểm địch còn ≤ 50% máu, không có thì đánh con đầu hàng. Đánh thường đủ hạ thì không tốn Linh khí.

## Năng lượng
| Loại | Của ai | Tích | Tối đa |
|---|---|---|---|
| Linh khí | cả đội dùng chung | bắt đầu trận 4; +3 đầu mỗi lượt, từ lượt 2 | 8 |
| Năng lượng Hệ thống | Ký chủ | bắt đầu trận 0; +1 đầu mỗi lượt, kể cả lượt 1; +3 khi xong nhiệm vụ oái oăm giữa trận | 5 |

## Kỹ năng tướng
- **Đánh thường:** không tốn Linh khí.
- **Kỹ năng:** tốn 1–3 Linh khí, có từ đầu.
- **Tuyệt chiêu:** tốn 4 Linh khí, mở ở cấp 10 hoặc khi đủ di vật. Proto mở sẵn để thử.
- Linh khí dùng chung nên mỗi lượt phải chọn dồn cho ai: không đủ để mọi tướng cùng dùng kỹ năng.

| Tướng | Vai | Hàng | Kỹ năng (Linh khí) | Tuyệt chiêu (4 Linh khí) |
|---|---|---|---|---|
| Sơn Tinh | Hộ vệ | trước | Dựng núi (1): khiên 55 cho cả hàng trước, 2 lượt | Núi chồng núi: khiêu khích mọi địch đánh gần, giảm 50% sát thương nhận, 1 lượt |
| Lạc Long Quân | Hộ vệ | trước | Long thân (1): khiêu khích, phản 30% sát thương | Gọi nước: đẩy lùi cả hàng trước địch (mất lượt đánh gần) |
| Thánh Gióng | Mãnh tướng | trước | Roi sắt (2): 180% sát thương vào một địch | Nhổ tre đánh giặc: 120% vào cả hàng trước địch |
| Thạch Sanh | Mãnh tướng | trước | Búa xả (3): 150%, gấp đôi lên quái lớn | Đàn thần: choáng toàn bộ địch 1 lượt |
| Cao Lỗ | Xạ thủ | sau | Nỏ liên châu (2): 3 phát × 60% vào mục tiêu ngẫu nhiên | Tên đồng: 200%, xuyên khiên |
| An Dương Vương | Xạ thủ | sau | Nỏ thần (3): 110% xuyên từ hàng trước ra hàng sau | Móng rùa vàng: hạ tức thì địch dưới 30% máu (không áp dụng lên trùm) |
| Chử Đồng Tử | Quân sư | sau | Gậy thần (2): hồi 35% máu một đồng đội | Nón phép: giải hiệu ứng xấu và chắn đòn kế tiếp cho cả đội |
| Âu Cơ | Quân sư | sau | Bọc trăm trứng (3): hồi 15% máu cả đội | Mẹ Tiên: hồi sinh một tướng đã gục với 40% máu |

## Kỹ năng Hệ thống (Ký chủ)
| Kỹ năng | Tốn | Hiệu ứng | Hệ thống nói |
|---|---|---|---|
| Quét dữ liệu | 1 | lộ mục tiêu và sát thương của mọi địch lượt này | "Đã quét. Nó định đấm ông đấy." |
| Hoán đổi | 1 | đổi chỗ 2 tướng, không tốn lượt của ai; Ký chủ không đổi chỗ, tướng đã gục vẫn đổi được *(tạm theo proto)* | "Kéo thả thôi mà, dễ như xếp file." |
| Hack chỉ số | 2 | +30% sức đánh cả đội trong 1 lượt | "Đừng hỏi tôi lấy chỉ số ở đâu ra." |
| Gói cứu trợ | 3 | hồi 30% máu cả đội, mỗi trận một lần | "Khuyến mãi duy nhất hôm nay." |

Hệ thống chỉ cà khịa Ký chủ và chính nó, không chế giễu các anh hùng.

## Hiệu ứng
- **Khiên:** chặn một lượng sát thương, hết sau số lượt ghi. Không cộng dồn: giữ lượng lớn hơn và tính lại số lượt. *(tạm theo proto)*
- **Khiêu khích:** đòn đánh gần của địch buộc nhắm vào người này. Đánh xa và phép không bị ảnh hưởng. *(tạm theo proto)*
- **Choáng:** mất lượt kế tiếp. Chưa có trong proto.
- **Bỏng:** mất 5% máu tối đa đầu mỗi lượt, 3 lượt.
- **Yếu:** giảm 30% sức đánh, 2 lượt.
- Bỏng và Yếu chỉ dính khi đòn đánh vượt qua được khiên. *(tạm theo proto)*

## Công thức
- Sát thương = `Công × hệ_số_kỹ_năng × 100 / (100 + Thủ)`
- Chỉ số theo cấp = `chỉ_số_gốc × (1 + 0,1 × cấp)`
- Cấp tướng ≤ cấp Ký chủ. Kinh nghiệm thừa khi chạm trần thì không mất, giữ lại chờ Ký chủ lên cấp.
- Mỗi bậc di vật: +10% chỉ số và một hiệu ứng riêng của tướng đó.

## Nhiệm vụ oái oăm giữa trận
**Nguyên tắc:** nhiệm vụ phải buộc người chơi đổi cách đánh. Nếu Auto thường xuyên tình cờ làm xong thì nhiệm vụ chưa đạt.

| Nhiệm vụ | Luật | Trạng thái |
|---|---|---|
| "Hạ Quạ Đen trước tiên." | Quạ Đen (hàng sau, đánh xa) phải là địch đầu tiên gục; con khác gục trước thì hỏng | đã chốt cho trận 1 của proto; Auto xong 0% |
| "Kết liễu con quái lớn bằng Xạ thủ." | đòn cuối phải của Xạ thủ; người khác hạ quái, hoặc Xạ thủ gục trước, thì hỏng *(tạm theo proto)* | trận 2 của proto; Auto tình cờ xong 39%, cần xem lại |
| "Không dùng hồi máu trong 3 lượt." | chưa rõ chi tiết | ý tưởng, chưa thử |

Đã bỏ: "Để Ký chủ ăn một đòn. Tin tôi đi." Địch tự đánh trúng Ký chủ nên Auto xong 64% mà không cần cố.

Xong giữa trận: +3 Năng lượng Hệ thống ngay. Sau trận: thêm Khí Vận (đủ Khí Vận thì triệu hồi anh linh). Hỏng nhiệm vụ chỉ mất thưởng, không bị phạt.

## Thắng / thua
- Thắng: mọi địch gục. Thưởng: kinh nghiệm cho tướng ra trận và Khí Vận. Proto dùng +10 Khí Vận mỗi trận thắng, +20 mỗi nhiệm vụ. *(tạm theo proto)*
- Thua: cả 3 tướng và Ký chủ gục.
- **Khi thua (đã chốt, theo brief):** quay về điểm nghỉ gần nhất và mất nhiệm vụ đang làm; giữ lại tướng, cấp và di vật. Proto chưa có bản đồ và điểm nghỉ nên vẫn cho đánh lại ngay, chỉ để tiện thử.
- **Máu giữa các trận (đã chốt):** không tự hồi sau trận; máu còn bao nhiêu mang sang trận sau, chỉ hồi đầy ở điểm nghỉ. Kỹ năng hồi máu trong trận vẫn dùng bình thường. Proto hiện vẫn hồi đầy giữa hai trận, nên kết quả thử trận 2 bên dưới chưa phản ánh luật này.

## Số liệu proto (điểm khởi đầu để cân bằng)
Nguồn đúng nhất là [config.js](../../prototypes/he-thong-lam-mom-combat-spike-2026-12-22/config.js); bảng này chép lại ngày 2026-12-23. Proto chưa có cấp nên dùng thẳng chỉ số gốc.

| Phe ta | Máu | Công | Thủ |
|---|---|---|---|
| Sơn Tinh | 260 | 40 | 60 |
| Thánh Gióng | 200 | 60 | 30 |
| Cao Lỗ | 140 | 54 | 15 |
| Ký chủ | 120 | 22 | 10 |

| Địch | Trận, hàng | Máu | Công | Thủ | Cách đánh |
|---|---|---|---|---|---|
| Chồn Tinh | 1, trước | 170 | 44 | 15 | đánh gần |
| Rùa Đá | 1, trước | 190 | 30 | 45 | lượt lẻ: khiên 30 cho cả phe địch; lượt chẵn: đánh gần |
| Quạ Đen | 1, sau | 130 | 34 | 5 | đánh xa |
| Chằn Tinh | 2, trước | 580 | 75 | 30 | quái lớn, đánh gần, có chiêu lớn |
| Rắn Độc | 2, trước | 200 | 48 | 15 | đánh gần, gây Yếu |
| Ma Trơi | 2, sau | 160 | 44 | 5 | đánh xa, gây Bỏng |

Trừ Rùa Đá và Chằn Tinh, mỗi lượt địch có 15% khả năng phòng thủ (tự tạo khiên 30) thay vì đánh.

**Kết quả cho máy đánh thử** (chưa có người chơi thật):

| Trận | Cách đánh | Thắng | Số lượt thường gặp |
|---|---|---|---|
| 1 | Auto | 300/300 | 4 |
| 2 | chỉ đánh thường | 1/150 | 6 |
| 2 | Auto | 191/300 (64%) | 7 |
| 2 | biết đỡ chiêu lớn | 150/150 | 7 |

## Còn phải quyết
- Chơi thật có thấy mỗi lượt đáng cân nhắc không?
- Trận 2 có quá an toàn khi đã biết đỡ chiêu lớn không? Muốn khó hơn thì tăng Công của Chằn Tinh hoặc hệ số chiêu lớn.
- Nhiệm vụ trận 2 có cần đổi để Auto khó tình cờ làm xong không?
- Tướng gục trong trận thắng thì sang trận sau ra sao: vẫn gục tới điểm nghỉ, hay đứng dậy với ít máu?
- Cân lại độ khó các trận theo luật máu mang sang trận sau.

## Trận trùm Chương 1: Hồ Tinh

Đã duyệt 2026-12-24, theo [kịch bản Chương 1](../narrative/kich-ban-chuong-1.md). Số liệu chỉnh theo máy đánh thử ngày 2026-12-24, với Ký chủ và tướng cấp 6. Chưa có người chơi thật.

### Luật chung hai chặng
- Thắng chặng 1 thì mở màn Đội hình, rồi vào chặng 2.
- **Giữ nguyên:** máu, tướng đã gục, Năng lượng Hệ thống. Gói cứu trợ chỉ dùng một lần cho cả hai chặng.
- **Làm mới:** Linh khí về 4, xóa khiên và hiệu ứng.
- **Địch mạnh dần:** sau mỗi chu kỳ (3 lượt ở chặng 1, 4 lượt ở chặng 2), sát thương phe địch +25%, cộng dồn. Sang chặng 2 thì tính lại từ đầu. Mục đích: chặn kiểu hồi máu câu giờ.
- Tướng gục không vào được chặng 2, nhưng thay được bằng tướng còn sống ngoài đội.
- Thua ở chặng 2: đánh lại từ đầu chặng 2 với máu lúc vừa sang, được xếp lại đội. Nếu chọn về điểm nghỉ thì đánh lại từ chặng 1.

### Chặng 1: Dực và Bà Mo Bạch

| Địch | Hàng | Máu | Công | Thủ | Cách đánh |
|---|---|---|---|---|---|
| Quan lang Dực | trước | 900 | 85 | 30 | đánh gần |
| Tay sai cầm giáo | trước | 180 | 55 | 15 | đánh gần |
| Tay sai bắn nỏ | sau | 150 | 50 | 8 | đánh xa |
| Bà Mo Bạch | sau | không hạ được | 40 | 20 | theo chu kỳ dưới |

**Thắng khi Dực gục**, các địch khác rút. Đánh vào Bà Mo thì trừ trước máu của Hồ Tinh ở chặng 2, tối đa 200.

**Bà Mo luôn ra tay đầu tiên trong lượt địch**, để đòn của Dực không đánh vỡ Nón phép trước khi Mê hồn tới.

**Chu kỳ 3 lượt của Bà Mo**
1. **Khiên sương:** mỗi địch nhận khiên 120, kéo dài 2 lượt, không cộng dồn. Tên đồng xuyên qua.
2. **Gồng Mê hồn:** báo trước, không đánh. Quét dữ liệu cho biết ai bị nhắm.
3. **Mê hồn:** nhắm tướng có Công cao nhất, không nhắm Ký chủ.
   - Tướng đó lập tức đánh đồng đội ít máu nhất, 175% sát thương.
   - Sau đó mất lượt kế tiếp.
   - Nón phép chặn được hoàn toàn. Khiên của đồng đội vẫn đỡ sát thương.

### Chặng 2: Hồ Tinh

| Địch | Hàng | Máu | Công | Thủ | Cách đánh |
|---|---|---|---|---|---|
| Hồ Tinh | sau | 1300 | 90 | 35 | đánh xa, có chiêu lớn |
| Đuôi cáo ×3 | 2 trước, 1 sau | 100 | 45 | 10 | đánh gần |

- Ba đuôi có mặt từ đầu. **Còn đuôi nào thì Hồ Tinh giảm 50% sát thương nhận.**
- Hai đuôi trước chặn đòn đánh gần. Dọn hết hàng trước thì đánh gần tới được Hồ Tinh.

**Chu kỳ 4 lượt của Hồ Tinh**
1. **Đánh xa** một mục tiêu.
2. **Đánh xa**, lần này gây Yếu.
3. **Gồng Cửu vĩ.**
4. **Cửu vĩ:** 300% lên cả hàng trước. Ai đang khiêu khích thì chịu thay. Sau chiêu này, đuôi đã mất mọc lại đủ ba.

### Vai nào giải việc gì

| Vấn đề | Cách tốt nhất | Thiếu vai đó thì |
|---|---|---|
| Khiên sương | Xạ thủ: Tên đồng | Phá khiên bằng đòn thường, chậm hơn |
| Mê hồn | Quân sư: Nón phép | Dựng khiên cho đồng đội, chịu mất một lượt |
| Cửu vĩ | Hộ vệ: Núi chồng núi | Hoán đổi người khỏe lên trước, dùng Gói cứu trợ |
| Ba đuôi | Mãnh tướng: Nhổ tre (hai đuôi trước) | Hạ từng đuôi |

Không vai nào là bắt buộc tuyệt đối, để người chơi mất một tướng không bị kẹt. Nếu máy thử cho thấy bỏ hẳn một vai vẫn thắng dễ thì tăng số.

### Nhiệm vụ oái oăm
- **Chặng 1:** "Đừng để ai bị mê hồn. Tình công sở, tôi cấm."
- **Chặng 2:** "Hạ cả ba đuôi trong một lượt. Mua 3 tính tiền 1."

### Tiêu chí đạt khi cho máy đánh thử

| Cách đánh | Tỉ lệ thắng cả hai chặng |
|---|---|
| Chỉ đánh thường | dưới 5% |
| Đánh đúng cách, đổi đội giữa chặng | 80–95% |
| Đánh đúng cách, không đổi đội | 40–60% |

Mỗi chặng dài khoảng 5–8 lượt.

### Kết quả máy đánh thử (2026-12-24)

Mô phỏng riêng ngoài game, 300 trận mỗi dòng, cấp 6, chưa có di vật, tính thắng cả hai chặng ngay lần đầu.

| Cách đánh | Thắng | So với tiêu chí |
|---|---|---|
| Chỉ đánh thường | 0% | đạt |
| Đánh giỏi, đổi đội giữa chặng | 86–93% | đạt |
| Đánh tạm được, đổi đội | 53–73% | chưa đặt tiêu chí |
| Giỏi, không đổi, thiếu Hộ vệ | 54% | đạt |
| Giỏi, không đổi, thiếu Mãnh tướng | 69% | hơi cao |
| Giỏi, không đổi, thiếu Quân sư | 22% | thấp |
| Giỏi, không đổi, thiếu Xạ thủ | 90% | **không đạt** |

Bộ số đầu tiên (Dực 700 máu, Hồ Tinh 1100 máu, không có luật mạnh dần) quá dễ: 91–100% với mọi đội biết dùng chiêu.

### Còn vướng, chỉnh sau khi có người chơi
- **Xạ thủ chưa thật sự cần.** Đã thử khiên sương giảm nửa sát thương và tay sai nỏ mạnh hơn, không giải quyết được. Có lẽ phải chỉnh chiêu của Cao Lỗ.
- **Quân sư gần như bắt buộc:** Gậy thần hồi 35% máu với 2 Linh khí đang rất mạnh.
- **Chặng 2 dài 8–11 lượt**, quá mục tiêu 5–8.
- **Rất nhạy với cấp** (100 trận mỗi mức): cấp 5 thắng 41%, cấp 7 thắng 94%. Phải bảo đảm người chơi tới trùm ở cấp 6.
- **Công 40 của Bà Mo chưa dùng tới**, vì chu kỳ của bà không có đòn đánh thường.
