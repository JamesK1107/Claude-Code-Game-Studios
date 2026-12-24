# Quick Spec: Chiến đấu và kỹ năng — Hệ Thống Lắm Mồm

Nguồn: [design/game-brief.md](../game-brief.md) (Features 4–6, Build order 1). Mọi con số là **giá trị để chỉnh sau khi chơi thử** (tuning), đặt trong config, không viết cứng.

**Đã thử bằng proto (2026-12-23):** [bản combat hình khối](../../prototypes/he-thong-lam-mom-combat-spike-2026-12-22/README.md), 2 trận, đội Ký chủ + Sơn Tinh + Thánh Gióng + Cao Lỗ. Chỗ ghi *(tạm theo proto)* là lựa chọn của bản thử, chưa chốt.

> **Luật đang chạy:** bản Chương 1 ở `prototypes/he-thong-lam-mom/` (2026-12-25), đủ 8 tướng. Số đúng nhất nằm trong `config.js` của bản đó. Quyết định của nhóm lãnh đạo, chưa có người chơi thật.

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

Auto chọn hành động theo thứ tự:
1. Gói cứu trợ khi có người còn ≤ 40% máu.
2. Hoán đổi khi một tướng hàng trước còn ≤ 25% máu và tướng hàng sau còn ≥ 70%.
3. Hack chỉ số khi có từ 4 Linh khí và vẫn đủ năng lượng để dành cho Gói cứu trợ.
4. Quét dữ liệu khi Năng lượng Hệ thống đầy.
5. Hộ vệ: tuyệt chiêu khi hàng trước có người còn ≤ 35% máu, kỹ năng khi còn ≤ 60%.
6. Quân sư: Gậy thần khi có người ≤ 50% máu; Mẹ Tiên khi có tướng gục; Bọc trăm trứng khi từ 2 người ≤ 60%.
7. Tấn công: dứt điểm địch còn ≤ 50% máu, không có thì đánh con đầu hàng. Đánh thường đủ hạ thì không tốn Linh khí.

Auto không dùng Nón phép, Đàn thần và không đánh Bà Mo. Bật/tắt bằng phím A hoặc nút dưới bảng Hệ thống.

## Năng lượng
| Loại | Của ai | Tích | Tối đa |
|---|---|---|---|
| Linh khí | cả đội dùng chung | bắt đầu trận 4; +3 đầu mỗi lượt, từ lượt 2 | 8 |
| Năng lượng Hệ thống | Ký chủ | bắt đầu trận 0; +1 đầu mỗi lượt, kể cả lượt 1; +3 khi xong nhiệm vụ oái oăm giữa trận | 5 |

## Kỹ năng tướng
- **Đánh thường:** không tốn Linh khí.
- **Kỹ năng:** tốn 1–3 Linh khí, có từ đầu.
- **Tuyệt chiêu:** tốn 4 Linh khí, **mở sẵn trong Chương 1**. Luật cũ (cấp 10 hoặc đủ di vật) để dành cho các chương sau, vì Chương 1 dừng ở cấp 6 mà trùm cần tuyệt chiêu.
- Linh khí dùng chung nên mỗi lượt phải chọn dồn cho ai: không đủ để mọi tướng cùng dùng kỹ năng.

| Tướng | Vai | Hàng | Kỹ năng (Linh khí) | Tuyệt chiêu (4 Linh khí) |
|---|---|---|---|---|
| Sơn Tinh | Hộ vệ | trước | Dựng núi (1): khiên 55 cho cả hàng trước, 2 lượt | Núi chồng núi: khiêu khích mọi địch đánh gần, giảm 50% sát thương nhận, 1 lượt |
| Lạc Long Quân | Hộ vệ | trước | Long thân (1): khiêu khích, giảm 25% sát thương nhận, phản 30% đòn đánh gần, 1 lượt | Gọi nước: địch đánh gần ở hàng trước mất lượt; quái lớn chỉ bị Yếu |
| Thánh Gióng | Mãnh tướng | trước | Roi sắt (2): 180% sát thương vào một địch | Nhổ tre đánh giặc: 120% vào cả hàng trước địch |
| Thạch Sanh | Mãnh tướng | trước | Búa xả (3): 150%, thêm × 1,4 lên quái lớn | Đàn thần: choáng toàn bộ địch 1 lượt, sau đó 3 lượt không choáng lại được |
| Cao Lỗ | Xạ thủ | sau | Nỏ liên châu (2): 3 phát × 60% vào mục tiêu ngẫu nhiên | Tên đồng: 200%, xuyên khiên |
| An Dương Vương | Xạ thủ | sau | Nỏ thần (3): 110% lên mọi địch cùng một làn, trước lẫn sau | Móng rùa vàng: 120%, rồi hạ tức thì nếu địch còn dưới 30% máu (trừ quái lớn) |
| Chử Đồng Tử | Quân sư | sau | Gậy thần (2): hồi 35% máu một đồng đội | Nón phép: giải hiệu ứng xấu và chắn đòn kế tiếp cho cả đội |
| Âu Cơ | Quân sư | sau | Bọc trăm trứng (3): hồi 20% máu cả đội | Mẹ Tiên: hồi sinh một tướng đã gục với 40% máu |

### Di vật Chương 1

| Di vật | Tướng | Ở đâu | Ngoài +10% chỉ số |
|---|---|---|---|
| Roi sắt gãy | Thánh Gióng | thân tre viền mực, Rừng tre | Roi sắt 180% → 210% |
| Khăn của Tiên Dung | Chử Đồng Tử | góc tây bắc Phong Châu | Gậy thần giải luôn hiệu ứng xấu |
| Vảy rồng cũ | Lạc Long Quân | bờ tây Hồ Tây | Long thân phản 60% |

Nhặt trước khi có tướng thì di vật được giữ, và lần triệu hồi sau gọi đúng tướng đó (sau khi đã đủ 4 vai). Mỗi di vật còn cho 10 Khí Vận.

### Thứ tự triệu hồi
Bốn lần đầu luôn ra bốn vai khác nhau, vai Hộ vệ đến ngay sau Thánh Gióng. Sau đó tới chủ của di vật đang giữ, rồi ngẫu nhiên trong số chưa có. Đủ 8 tướng thì thôi, không trừ Khí Vận.

## Trang bị

Thêm 2026-12-25 theo yêu cầu của người chơi thử. Thay cho dòng "Không trang bị chung" trong brief, vốn chỉ là phỏng đoán.

- **Hai ô mỗi người:** Vũ khí và Hộ thân. Ký chủ cũng mặc được.
- **Mỗi món chỉ có một bản.** Mặc cho người khác thì người cũ tự cởi. Đổi thoải mái ngoài trận, cả lúc nghỉ giữa hai chặng trùm.
- **Vũ khí theo vai, Hộ thân ai cũng mặc được.**
- **Giới hạn:** đồ cộng theo phần trăm chỉ số ở cấp hiện tại, nên cấp Ký chủ vẫn là trần sức mạnh của tướng.
- **Đổi đồ không hồi máu:** tỉ lệ máu giữ nguyên.
- **Không mất đồ khi thua.** Không có cửa hàng, không cường hóa trong Chương 1.
- **Tự mặc:** chỉ điền ô trống của người ra trận, lấy từ túi và từ tướng ngoài đội. Không động vào món đã chọn.

| Món | Ô | Ai dùng | Tác dụng | Lấy ở đâu |
|---|---|---|---|---|
| Áo vỏ cây | Hộ thân | mọi người | +10% Máu | thắng trận thứ hai |
| Gậy lõi trầm | Vũ khí | Quân sư | hồi máu mạnh thêm 20% | Mộc Tinh |
| Giáo đồng | Vũ khí | Hộ vệ, Mãnh tướng | +7% Công và Thủ | kho lúa, trận 1 |
| Khiên mây | Hộ thân | mọi người | vào trận có khiên 30, 2 lượt | kho lúa, trận 2 |
| Lẫy nỏ đồng | Vũ khí | Xạ thủ | +12% Công | cổng trại cướp |
| Áo da cọp | Hộ thân | mọi người | +6% Máu và Công | thủ lĩnh cướp |
| Tấm che ngực đồng | Hộ thân | mọi người | +25% Thủ | bến sông |
| Khuyên tai hai đầu thú | Hộ thân | mọi người | vào trận +1 Linh khí | bờ Hồ Tây |
| Rìu lưỡi xéo | Vũ khí | Mãnh tướng | +12% Công | quà nhiệm vụ oái oăm |
| Ná gỗ ổi | Vũ khí | Ký chủ | +50% Công | quà nhiệm vụ oái oăm |
| Vòng đồng lục lạc | Hộ thân | mọi người | không dính Yếu và Bỏng | quà nhiệm vụ oái oăm |
| Túi ngải cứu | Hộ thân | mọi người | hồi 3% máu mỗi lượt, không làm hỏng nhiệm vụ "không hồi máu" | quà nhiệm vụ oái oăm |
| Bùa nanh cọp | Hộ thân | mọi người | +12% đòn lên địch lớn | quà nhiệm vụ oái oăm |

Mỗi nhiệm vụ oái oăm làm xong (trừ trận đầu và trận trùm) cho ngẫu nhiên một món quà còn lại. Số nằm trong `config.js`, các dòng `gear…`.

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
- **Khiêu khích:** đòn đánh gần của địch buộc nhắm vào người này. Đánh xa và phép không bị ảnh hưởng. **Mê hồn** cũng theo luật này: người đang khiêu khích chịu đòn của tướng bị mê.
- **Choáng:** mất lượt kế tiếp.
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

Trận thường rút ngẫu nhiên một nhiệm vụ hợp với đội và quân địch:

| Nhiệm vụ | Hỏng khi | Auto tình cờ xong |
|---|---|---|
| Hạ con hàng sau trước tiên | con khác gục trước | 0% |
| Hai lượt đầu không tướng nào dùng chiêu tốn Linh khí | dùng chiêu trong hai lượt đó | 0% |
| Thắng mà Ký chủ không đánh thường | Ký chủ đánh thường | 0% |
| Hạ hai con trong cùng một lượt | hết trận | 6% |
| Để dành Linh khí cho đầy 8 | hết trận | 10% |
| Thắng trong số lượt cho trước (bằng số địch, quái rừng ít hơn 1) | quá lượt | 13% |
| Cả ba tướng đều ra chiêu tốn Linh khí | hết trận | 18% |
| Ký chủ tự tay hạ một con | hết trận | 24% |
| Kết liễu con cuối bằng Xạ thủ | người khác hạ | 30% |
| Không hồi máu, thắng thì ai cũng còn quá nửa máu | hồi máu, hoặc có người ≤ 50% | **44%, còn cao** |

Nhiệm vụ riêng: quét Mộc Tinh lúc nó gồng; cho tướng mạnh nhất nghỉ phép ở trận thủ lĩnh cướp; hai nhiệm vụ của trận trùm.

Đã bỏ: "Để Ký chủ ăn một đòn. Tin tôi đi." Địch tự đánh trúng Ký chủ nên Auto xong 64% mà không cần cố.

Xong giữa trận: +3 Năng lượng Hệ thống ngay. Sau trận: thêm Khí Vận (đủ Khí Vận thì triệu hồi anh linh). Hỏng nhiệm vụ chỉ mất thưởng, không bị phạt.

## Thắng / thua
- Thắng: mọi địch gục. Thưởng: kinh nghiệm cho tướng ra trận và Khí Vận. Proto dùng +10 Khí Vận mỗi trận thắng, +20 mỗi nhiệm vụ. *(tạm theo proto)*
- Thua: cả 3 tướng và Ký chủ gục.
- **Khi thua (đã chốt, theo brief):** giữ lại tướng, cấp và di vật. Đánh lại ngay thì mất nhiệm vụ oái oăm của trận đó; về điểm nghỉ thì hồi đầy và lần sau có nhiệm vụ mới.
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
- **Địch mạnh dần:** sau mỗi chu kỳ (3 lượt ở chặng 1, 4 lượt ở chặng 2), sát thương phe địch +15%, cộng dồn. Sang chặng 2 thì tính lại từ đầu. Mục đích: chặn kiểu hồi máu câu giờ.
- **Gói an ủi:** mỗi lần thua trùm, đòn của địch trong trận trùm yếu đi 7%, tối đa 28%. Hệ thống có nói rõ. Mục đích: không ai bị kẹt ở cuối chương.
- Tướng gục không vào được chặng 2, nhưng thay được bằng tướng còn sống ngoài đội.
- Thua ở chặng 2: đánh lại từ đầu chặng 2 với máu lúc vừa sang, được xếp lại đội. Nếu chọn về điểm nghỉ thì đánh lại từ chặng 1.

### Chặng 1: Dực và Bà Mo Bạch

| Địch | Hàng | Máu | Công | Thủ | Cách đánh |
|---|---|---|---|---|---|
| Quan lang Dực | trước | 850 | 110 | 30 | đánh gần |
| Tay sai cầm giáo | trước | 180 | 55 | 15 | đánh gần |
| Tay sai bắn nỏ | sau | 150 | 50 | 8 | đánh xa |
| Bà Mo Bạch | sau | không hạ được | 40 | 20 | theo chu kỳ dưới |

**Thắng khi Dực gục**, các địch khác rút. Đánh vào Bà Mo thì trừ trước máu của Hồ Tinh ở chặng 2, tối đa 200.

**Bà Mo luôn ra tay đầu tiên trong lượt địch**, để đòn của Dực không đánh vỡ Nón phép trước khi Mê hồn tới.

**Chu kỳ 3 lượt của Bà Mo**
1. **Khiên sương:** mỗi địch nhận khiên 120, kéo dài 2 lượt, không cộng dồn. Tên đồng xuyên qua.
2. **Gồng Mê hồn:** báo trước, không đánh. Quét dữ liệu cho biết ai bị nhắm.
3. **Mê hồn:** nhắm tướng có Công cao nhất, không nhắm Ký chủ.
   - Tướng đó lập tức đánh đồng đội ít máu nhất, 200% sát thương. Ai đang khiêu khích thì chịu thay.
   - Sau đó mất lượt kế tiếp.
   - Nón phép chặn được hoàn toàn. Khiên của đồng đội vẫn đỡ sát thương.

### Chặng 2: Hồ Tinh

| Địch | Hàng | Máu | Công | Thủ | Cách đánh |
|---|---|---|---|---|---|
| Hồ Tinh | sau | 700 | 120 | 35 | đánh xa, có chiêu lớn |
| Đuôi cáo ×3 | 2 trước, 1 sau | 60 | 45 | 10 | đánh gần |

- Ba đuôi có mặt từ đầu. **Còn đuôi nào thì Hồ Tinh giảm 50% sát thương nhận.**
- Hai đuôi trước chặn đòn đánh gần. Dọn hết hàng trước thì đánh gần tới được Hồ Tinh.

**Chu kỳ 4 lượt của Hồ Tinh**
1. **Đánh xa** một mục tiêu.
2. **Đánh xa**, lần này gây Yếu.
3. **Gồng Cửu vĩ.**
4. **Cửu vĩ:** 380% lên cả hàng trước. Ai đang khiêu khích thì chịu thay. Sau chiêu này, đuôi đã mất mọc lại đủ ba.

### Vai nào giải việc gì

| Vấn đề | Cách tốt nhất | Thiếu vai đó thì |
|---|---|---|
| Khiên sương | Xạ thủ: Tên đồng | Phá khiên bằng đòn thường, chậm hơn |
| Mê hồn | Quân sư: Nón phép | Cho Hộ vệ khiêu khích để đỡ thay, hoặc Đàn thần của Thạch Sanh cắt lượt |
| Cửu vĩ | Hộ vệ: Núi chồng núi, Long thân (rẻ hơn, đỡ kém hơn) | Hoán đổi người khỏe lên trước, dùng Gói cứu trợ |
| Ba đuôi | Mãnh tướng: Nhổ tre (hai đuôi trước) | Nỏ thần xuyên một làn, hoặc hạ từng đuôi |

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

### Kết quả bộ số đang dùng, 8 tướng (2026-12-25)

Máy đánh trên chính luật của game, cấp 6, vào hang đầy máu, mặc 11 món, có một tướng dự bị, tính ngay lần đầu. Chạy lại bằng `node tests/teams.mjs` và `node tests/tune.mjs boss` trong thư mục bản chơi; thêm chữ `bare` để đo khi không mặc đồ.

| Đội | Chỉ đánh thường | Auto | Đánh giỏi | Lượt (giỏi) |
|---|---|---|---|---|
| Đủ 4 vai, 16 cách ghép, đội hình tốt hơn trong hai cách | 0% | 17–74% | 81–100%, trung bình 95% | 9–20 |
| Như trên, **không mặc đồ** | không đo riêng | 3–35% | 24–100%, trung bình 61% | 12–27 |
| Thiếu Hộ vệ | 0% | 73% | 96% | 11 |
| Thiếu Mãnh tướng | 0% | 1% | 57% | 33 |
| Thiếu Quân sư | 0% | 45% | 97% | 13 |
| Thiếu Xạ thủ | 0% | 11% | 54% | 24 |

- Đội có Thạch Sanh thắng 90–100%, đội dùng Thánh Gióng 81–98%.
- Chặng 2 còn 5–13 lượt, dài nhất ở đội có Sơn Tinh và Chử Đồng Tử.
- Chơi trọn chương 4 lần đều tới kết: hai lần đánh giỏi thua trùm 3 và 0 lần, một lần không mặc đồ thua 4 lần, một lần toàn Auto thua 0 lần.

### Kết quả cũ, 4 tướng (2026-12-24)

60 trận mỗi dòng, cấp 6, vào hang đầy máu, có đổi đội giữa chặng, tính ngay lần đầu.

| Đội vào chặng 1 thiếu | Chỉ đánh thường | Đánh tạm được | Đánh giỏi | Lượt cả hai chặng (giỏi) |
|---|---|---|---|---|
| Xạ thủ | 0% | 72% | 93% | 17 |
| Quân sư | 0% | 47% | 35% | 22 |
| Mãnh tướng | 0% | 18% | 95% | 17 |
| Hộ vệ | 0% | 70% | 90% | 14 |

- Bộ số cũ (Dực 900, Hồ Tinh 1300, đuôi 100, mạnh dần 25%) chỉ thắng 1–20% khi đánh giỏi trên luật thật. Mô phỏng ngoài game bên dưới đã quá lạc quan, **đừng dùng lại**.
- Chặng 2 vẫn dài 9–16 lượt, quá mục tiêu 5–8.
- "Tạm được" hơn "giỏi" ở dòng thiếu Quân sư: máy giỏi giữ Linh khí cho chiêu lớn nên trận kéo dài. Coi các tỉ lệ là ước lượng thô.

### Kết quả mô phỏng cũ, ngoài game (2026-12-24)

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
- **Trang bị ảnh hưởng lớn tới trận trùm:** không mặc gì thì khó hơn hẳn. Cần xem người chơi thật có để ý nút Trang bị không.
- **Thiếu Hộ vệ lại dễ:** Auto thắng 73%, đội nên cần Hộ vệ hơn.
- **Chặng 2 dài** với đội có Chử Đồng Tử, mục tiêu là 5–8 lượt.
- **Nhạy với cấp:** cùng một đội, cấp 5 thắng 54%, cấp 7 thắng 97% (đo trước khi có trang bị).
- **Trận lính vẫn dễ khi biết dùng chiêu:** Auto thắng 86–100%. Chỉ đánh thường thì tùy đội, thấp nhất 0%.
- **Công 40 của Bà Mo chưa dùng tới**, vì chu kỳ của bà không có đòn đánh thường.
