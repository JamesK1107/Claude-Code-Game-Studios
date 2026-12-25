# Đề xuất: thêm cơ chế kiểu Quỷ Cốc Bát Hoang vào Đại Việt Triệu Thần

> **Trạng thái:** đề xuất 2026-12-25, chờ người dùng duyệt. Chưa sửa code.
> **Giữ nguyên:** chiến đấu theo lượt, triệu hồi, chỉ dùng lịch sử và thần thoại Việt Nam.
> **Nguồn:** `production/decisions/dai-viet-chuong-1.md`, `chapter1.js`, `design/narrative/dai-viet-chuong-1-v3.md`.
> Chỉ lấy ý hệ thống, không chép tên, chữ hay nội dung. Hiểu biết về Quỷ Cốc dựa trên
> trang giới thiệu trên Steam và trí nhớ, chưa đối chiếu wiki.

## Đề xuất ngắn

Chương 1 thêm **4 cơ chế**: đội đi theo, hảo cảm, thương thế, ngũ hành.
Hảo cảm và con số chính của nó **đã chốt**; ba cơ chế còn lại vẫn là đề xuất.
Mọi thứ khác để từ Chương 2. Chương 1 là chương làm quen, nên mỗi lần chỉ mở một thứ.

## Đã có và chưa có

| Cơ chế kiểu Quỷ Cốc | Trong game | Đề xuất |
|---|---|---|
| Bản đồ ô, thời gian trôi theo bước | Có | Giữ |
| Kỳ ngộ có lựa chọn | Có | Giữ, thêm manh mối theo truyện |
| Đột phá cần vật phẩm, đánh Tâm Ma | Có | Giữ |
| Chọn mệnh khi đột phá (Thiên Mệnh) | Có | Giữ |
| Bí tịch có phẩm | Có, mỗi người 1 ô | Giữ; chia nhiều ô ở Chương 2 |
| Chợ, bí cảnh, đối thủ thiên mệnh | Có, bản mỏng | Giữ |
| Đồng đội đi cùng trên bản đồ | Chưa | **Chương 1** |
| Hảo cảm ảnh hưởng chỉ số | Chưa (quay là đủ sức) | **Chương 1** (đã quyết) |
| Thương thế kéo dài, phải dưỡng | Chưa (hết trận là đầy máu) | **Chương 1** |
| Linh căn, hệ khắc nhau | Chưa | **Chương 1**, bản gọn |
| Kết nghĩa, đạo lữ | Chưa | Chương 2 |
| Nhiều ô công pháp (chiêu, thân pháp, tâm pháp) | Chưa | Chương 2 |
| Môn phái: gia nhập, nhiệm vụ, thăng chức | Chưa | Chương 2 |
| Luyện đan, luyện pháp bảo, khí linh | Chưa | Chương 3 |
| NPC tự sống, tự tu luyện | Chưa | Chương 3 trở đi |
| Đấu giá, phong thủy, thọ nguyên, chính tà | Chưa | Chưa hẹn |

## Bốn cơ chế cho Chương 1

### 1. Đội đi theo trên bản đồ
- Lạc Quân đi trước, đồng đội đã chiêu mộ đi sau thành hàng, mỗi người một hình.
- Trong thành hoặc khi dưỡng thương, có một câu thoại ngắn của một đồng đội.
- Công: **nhỏ**, khoảng 40 dòng code. Không đổi cân bằng.

### 2. Hảo cảm quyết định sức của tướng

> Người dùng (nguyên văn): "phần thử lòng có thể làm đơn giản là độ hảo cảm của tướng sẽ
> ảnh hưởng đến chỉ số của tướng nếu hảo cảm 100 thì chỉ số mới được ở mức 100% nếu không
> sẽ yếu đi"

Quay ra là tướng vào đội ngay. Bỏ tín vật và điều kiện gia nhập.

**Đã chốt** (người dùng: "Dùng mức đó", 2026-12-25; chưa chơi thử). Công thức:

```text
hệ số hảo cảm = sàn + (1 - sàn) × hảo cảm / 100      sàn = 0,6
máu, công, thủ = chỉ số gốc × cảnh giới × sao × hệ số hảo cảm (× phong ấn)
```

- Tốc không đổi, để thứ tự lượt không nhảy lung tung.
- Lạc Quân không có hảo cảm, luôn 100%.
- Hảo cảm từ 0 đến 100, ở Chương 1 không tụt.

| Hảo cảm | 0 | 30 | 50 | 60 | 80 | 100 |
|---|---|---|---|---|---|---|
| Sức | 60% | 72% | 80% | 84% | 92% | 100% |

**Hảo cảm ban đầu:** tướng mới triệu hồi 30 (kể cả Thánh Gióng); Tiên Dung 50.

**Cách tăng (đã chốt):**

| Cách | Cộng |
|---|---|
| Cùng thắng một trận | +3 |
| Làm xong tâm nguyện của tướng (một lần) | +40 |
| Quay trùng tướng | +10, kèm +1 sao như hiện nay |

Tâm nguyện (việc cụ thể là đề xuất): Nghê giải vây một làng; Bà Triệu thắng 2 trận đầu lĩnh
không ai gục; Thánh Gióng được góp gạo; Thần Kim Quy tìm lại lẫy nỏ; Trần Hưng Đạo thắng trận
địch đông hơn.

Nhịp theo các số này: từ 30, xong tâm nguyện và thắng thêm 10 trận là đủ 100. Không làm
tâm nguyện thì cần 24 trận.

**Thánh Gióng bị phong ấn:** hai hệ số **cộng dồn (nhân với nhau)**.

| Hảo cảm | Còn phong ấn (× 0,55) | Đã phá ấn |
|---|---|---|
| 30 | 40% | 72% |
| 70 | 48% | 88% |
| 100 | 55% | 100% |

Thẻ tướng ghi cả hai, để người chơi thấy vì sao yếu: "Phong ấn 55% · Hảo cảm 72%".

- Công: **vừa**, khoảng 90 dòng.

### 3. Thương thế
- Máu còn lại sau trận được giữ sang trận sau. Người gục thì dậy với 30% máu.
- Hồi bằng: bế quan (tốn tháng), về thành (tốn đường), hoặc mua đan ở chợ (tốn điểm).
- Đây là thứ làm nhịp chậm lại: phải chọn đi tiếp hay nghỉ.
- Công: **vừa**, khoảng 60 dòng.

### 4. Ngũ hành, bản gọn
- Mỗi tướng và mỗi địch có một hành. Khắc thì sát thương +30%, bị khắc thì -20%.
- Kim khắc Mộc, Mộc khắc Thổ, Thổ khắc Thủy, Thủy khắc Hỏa, Hỏa khắc Kim.
- Hành hiện trên thẻ bằng chữ và màu, chọn mục tiêu thì báo "Khắc" hoặc "Bị khắc".
- Lý do: brief đặt điều kiện dừng là "trận đấu chỉ là bấm chiêu mạnh nhất". Ngũ hành thêm một lựa chọn thật.
- Công: **vừa**, khoảng 80 dòng, cộng phần gán hành cho 7 tướng và 7 địch.

## Thứ tự giới thiệu theo mạch truyện

Theo 8 chặng của `dai-viet-chuong-1-v3.md`, mục 2.

| Chặng | Mở cơ chế, lần lượt | Người chơi học gì |
|---|---|---|
| 1. Đi đày | Đánh theo lượt, chọn chiêu | Hai người, hai Hồ Tinh, chưa có bản đồ |
| 2. Nhiệm vụ và tướng cướp | Bản đồ; tháng và hạn; điểm và tu vi | Mỗi bước đều tốn thời gian |
| 3. Hộ tống | Đội đi theo; thương thế, bế quan; kỳ ngộ, linh địa | Đi tiếp hay nghỉ; thấy hảo cảm Tiên Dung tăng sau mỗi trận thắng |
| 4. Yêu triều | Triệu hồi; **hảo cảm**; xếp hai hàng | Nghê vào đội ngay nhưng mới 72% sức |
| 5. Vào thành | Bí tịch; chợ; Vận Triều | Điểm dùng cho tướng hay cho đồ |
| 6. Áo trắng | Bí cảnh; ngũ hành; Yêu Đan, độ kiếp, đòn gồng, Thiên Mệnh | Chuẩn bị trước khi đột phá |
| 7. Nhổ rễ nhà họ Lý | Đối thủ thiên mệnh (tùy chọn) | Đánh liều lấy thưởng lớn |
| 8. Hang Chằn Tinh | Không có gì mới | Dùng hết những thứ đã học |

Ở chặng 3, hảo cảm chưa được giới thiệu thành lời; nó chỉ hiện con số trên thẻ Tiên Dung.
Mỗi cơ chế mở ra kèm một câu của Hệ Thống và chỉ hiện nút của nó từ lúc đó.

**Chỗ cốt truyện v3 cần sửa theo** (session cốt truyện làm, bản này không đụng):
- Mục 3 "Chiêu mộ không dễ" còn nói tín vật và tâm nguyện mới vào đội.
- Chặng 4: các câu "tín vật Nghê" và "cứu xong hẵng nói". Nghê nên theo ngay, việc
  giải vây xóm chài thành tâm nguyện +40.
- "Câu khi tướng nhận lời theo" thành câu khi xong tâm nguyện.
- Ba bước của Chu Văn An giữ nguyên: ông không ra trận nên không có hảo cảm.

## Công làm

| Việc | Cỡ | Thứ tự làm |
|---|---|---|
| Đội đi theo | Nhỏ | 1 |
| Thương thế | Vừa | 2 |
| Hảo cảm (chưa gồm tâm nguyện riêng) | Vừa | 3 |
| Tâm nguyện riêng (+40) | Vừa | 3, cùng hảo cảm |
| Ngũ hành | Vừa | 4 |
| Mở dần theo 8 chặng, ô cốt truyện cố định, thoại | Lớn | 5, sau khi chốt v3 |
| Cân bằng lại | Vừa | 6, sau cùng |

Tổng khoảng 500 dòng. `chapter1.js` hiện hơn 300 dòng và đang chèn lên hàm của
`index.html`, nên trước việc 2 nên tách mỗi cơ chế ra một file.

## Ảnh hưởng tới cân bằng hiện tại

- Bản cân bằng hiện có tính cho tướng đủ 100% sức và máu đầy mỗi trận. Cả hai sẽ đổi,
  nên sức địch phải **đo lại**.
- Đội tối đa 6 đã làm trong code. Với hảo cảm, quay ra là vào đội, nên cuối chương có thể
  đủ 6 người nhưng phần lớn chưa đủ sức. "Chiêu mộ không dễ" giờ nằm ở việc làm thân.
- Hạn boss: code đang là 36 tháng, chưa thống nhất. Thương thế làm tốn tháng hơn, nên đề
  xuất **48 tháng** khi có thương thế.
- Commit: người dùng đã cho để sau.

## Xong khi nào

- Đồng đội đã chiêu mộ hiện trên bản đồ và đi theo Lạc Quân.
- Tướng ở hảo cảm 100 có đúng 100% chỉ số; dưới 100 thì yếu đi theo công thức, thẻ tướng ghi rõ.
- Tiên Dung bắt đầu ở 50, tướng mới ở 30; cùng thắng +3, xong tâm nguyện +40, quay trùng +10.
- Máu sau trận giữ nguyên sang trận sau; có ít nhất hai cách hồi.
- Đánh đúng hành khắc cho sát thương cao hơn, và màn hình nói rõ.
- Người chơi mới đi hết Chương 1, mỗi lần chỉ gặp một cơ chế mới.

## Cần người dùng quyết

1. Bốn cơ chế cho Chương 1 như trên, hay bớt ngũ hành để chương gọn hơn?
2. Tâm nguyện riêng làm ngay ở Chương 1 hay để sau? Để sau thì chỉ còn hai cách tăng.
3. Thương thế có làm không? Nó đổi luật "hết trận là đầy máu".
