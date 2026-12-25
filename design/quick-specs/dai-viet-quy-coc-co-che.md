# Đề xuất: thêm cơ chế kiểu Quỷ Cốc Bát Hoang vào Đại Việt Triệu Thần

> **Trạng thái:** 4 cơ chế và các mục liên quan đã chốt 2026-12-25 ("Chốt cả 9"), thêm phẩm tướng
> và phong ấn ("Thêm cả hai"), rồi chốt thiết kế triệu hồi ("Chốt triệu hồi"; số chưa đo trong game). Chưa sửa code; chờ lệnh bắt đầu Mốc A.
> **Giữ nguyên:** chiến đấu theo lượt, triệu hồi, chỉ dùng lịch sử và thần thoại Việt Nam.
> **Nguồn:** `production/decisions/dai-viet-chuong-1.md`, `chapter1.js`, `design/narrative/dai-viet-chuong-1-v3.md`.
> Chỉ lấy ý hệ thống, không chép tên, chữ hay nội dung. Hiểu biết về Quỷ Cốc dựa trên
> trang giới thiệu trên Steam và trí nhớ, chưa đối chiếu wiki.

## Đề xuất ngắn

Chương 1 thêm **4 cơ chế**: đội đi theo, hảo cảm, thương thế, ngũ hành.
Cả bốn **đã chốt**, ngũ hành làm cuối. Con số hảo cảm đã chốt; con số của thương thế, ngũ hành
và việc cụ thể của từng tâm nguyện vẫn là đề xuất.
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

## Triệu hồi (Mốc A)

Phần đặc sắc nhất của game: không quá dễ, không quá khó, mỗi tướng đúng tính cách và điển tích.
Mục này **đã chốt**, trừ chỗ ghi *(đề xuất)* hoặc để trống.

### Một lần quay

1. Dâng lễ vật để tăng cơ hội một nhóm: **Gươm** (võ tướng), **Hương** (thần linh),
   **Lúa** (linh vật và dân gian).
2. Điềm báo.
3. Tướng hiện thân, có động tác và câu nói riêng.
4. Vào đội, hảo cảm 30.

- Một lần 100 điểm. Lần đầu luôn ra **Nghê**.
- *(đề xuất)* Lễ vật làm tướng đúng nhóm có trọng số gấp đôi so với tướng cùng phẩm. Không đổi tỉ lệ phẩm.

### Tỉ lệ theo cảnh giới Lạc Quân

| Cảnh giới | SSR | SR | R | Mời đích danh (đủ 8 lần, tính dồn từ đầu chương) |
|---|---|---|---|---|
| Luyện Khí | 0% | 30% | 70% | Chưa có |
| Trúc Cơ | 8% | 40% | 52% | Chỉ R và SR |
| Kim Đan | 15% | 45% | 40% | Cả SSR |

*(đề xuất)* Trong cùng một phẩm, các tướng chia đều.

### Nhóm Chương 1 (10 tướng)

| Tướng | Phẩm | Lễ vật *(đề xuất)* | Mốc |
|---|---|---|---|
| Thánh Gióng | SSR | Hương | A |
| Trần Hưng Đạo | SSR | Gươm | A |
| Bà Triệu | SR | Gươm | A |
| Thần Kim Quy | SR | Hương | A |
| Cao Lỗ | SR | Gươm | B |
| Phạm Ngũ Lão | SR | Gươm | B |
| Yết Kiêu | SR | Gươm | B |
| Nghê | R | Lúa | A |
| Dã Tượng | R | Gươm | A |
| Cóc Tía | R | Lúa | A |

Tiên Dung có sẵn, không xếp phẩm.

**Đã chốt:** Dã Tượng và Cóc Tía vào Mốc A để giảm quay trùng. Dã Tượng thuộc lễ Gươm, vì nếu cả ba
tướng R cùng lễ Lúa thì chọn lễ vật ở bậc R không có tác dụng.

### Chỉ số theo phẩm

| Phẩm | Hệ số máu, công, thủ |
|---|---|
| SSR | 1,25 |
| SR | 1,1 *(đề xuất, chưa duyệt riêng)* |
| R | 1,0 *(đề xuất)* |

SSR mới quay còn 1,25 × 72% = **90%**, thua tướng R hảo cảm 100.

### Chìa khóa Chương 1: Thánh Gióng

- Chiêu ngựa sắt **cắt được đòn gồng** của Chằn Tinh, mở ở Kim Đan.
- Không có Gióng vẫn thắng được nhưng khó hơn hẳn.
- Trong code: chiêu choáng hiện không tác dụng lên trùm, nên cần luật riêng. Chiêu này là
  tuyệt chiêu, cần đủ 100 nộ, nên phải thử xem nộ có kịp đầy trước đòn gồng không.
- Chìa khóa các chương sau (dự kiến): Hai Bà Trưng, Lê Lợi, Lạc Long Quân.

### Mỗi tướng

- Một trang điển tích ngắn. Tướng mới chỉ giới thiệu điển tích, không sửa cốt truyện.
- Một chiêu riêng từ điển tích, ba chiêu chung theo vai.
- Một trang bị riêng (bảng dưới).
- Tâm nguyện dùng việc có sẵn trong game. Vị được thờ phụng giữ trang nghiêm.

Năm tướng hiện có đang có bốn chiêu riêng mỗi người. Đổi sang "một riêng, ba chung" hay giữ
nguyên cho họ thì chưa quyết.

### Trang bị riêng

Đã quyết là mỗi tướng triệu hồi phải có. **Tên và tác dụng chưa duyệt**, để trống.

| Tướng | Tên | Tác dụng |
|---|---|---|
| Thánh Gióng | Tre sắt (người dùng nêu) | |
| Trần Hưng Đạo | | |
| Bà Triệu | | |
| Thần Kim Quy | | |
| Cao Lỗ | | |
| Phạm Ngũ Lão | | |
| Yết Kiêu | | |
| Nghê | | |
| Dã Tượng | | |
| Cóc Tía | | |

Trang bị tháo lắp được (vũ khí, giáp, pháp bảo): để sau.

### Tướng cũ còn giá trị

- Lớn theo cảnh giới Lạc Quân.
- Duyên giữa các tướng ra trận cùng nhau (tác dụng chưa thiết kế).
- Nhóm quay chương sau có khoảng 30% tướng cũ.

## Phong ấn (Mốc A)

**Đã chốt:** thẻ mỗi tướng ghi cảnh giới đỉnh và cảnh giới hiện tại (bằng Lạc Quân);
đột phá thì phong ấn nới ra.

**Cách hiện (đề xuất):**

```text
SSR  Trần Hưng Đạo
Cảnh giới: Trúc Cơ  /  đỉnh: Thánh Nhân
[ổ khóa] Phong ấn: còn bị giữ theo Lạc Quân
Hảo cảm 45 (sức 78%)
```

- Đỉnh (đề xuất): SSR là **Thánh Nhân**, SR là **Kim Tiên**, R là **Địa Tiên**, lấy từ thang cảnh giới trong brief.
  Ở Chương 1 đỉnh chỉ để nhìn, không đổi chỉ số.
- Viền thẻ: SSR vàng, SR chàm, R nâu, có chữ phẩm ở góc để không phải phân biệt bằng màu.
- Khi đột phá, màn "nới phong ấn" hiện từng tướng lên một bậc và chiêu mới mở.
- Ổ khóa là hình vẽ, không dùng emoji.
- **Thánh Gióng** có thêm một lớp riêng: phong ấn thân trẻ (55% sức ở Luyện Khí, như hiện nay).
  Trên thẻ ghi "Thân trẻ 55%" để không lẫn với phong ấn cảnh giới.
- Thẻ hiện khá chật, nên thêm các dòng này phải xếp lại thẻ ở màn đội hình và màn triệu hồi.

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

## Kế hoạch làm

### Mốc A (đã chốt danh sách, làm trước)

Mốc commit đã tạo. Mỗi bước chạy được trước khi sang bước sau.

| Bước | Việc | Cỡ | Xong khi |
|---|---|---|---|
| A1 | Hạn boss **48 tháng** (config, brief); nút ghi "Đánh nhanh (đòn thường)" | Nhỏ | Hai chỗ hiện đúng |
| A2 | Tách `chapter1.js` thành mỗi cơ chế một file, không đổi cách chơi | Nhỏ | Chơi như trước |
| A3 | Triệu hồi: ba phẩm, tỉ lệ theo cảnh giới, lễ vật, mời đích danh, Nghê ra đầu, điềm báo và hiện thân, trang điển tích | Lớn | Tỉ lệ đúng bảng; Luyện Khí không ra SSR |
| A4 | Hảo cảm, gồm tâm nguyện | Vừa | Chỉ số đúng công thức |
| A5 | Phong ấn và xếp lại thẻ tướng | Vừa | Thẻ ghi cảnh giới hiện tại, đỉnh, hảo cảm, không đè chữ |
| A6 | Thương thế (và màn thua ghi mất 3 tháng) | Vừa | Máu giữ qua trận, có ít nhất hai cách hồi |
| A7 | Đội đi theo trên bản đồ | Nhỏ | Đồng đội đi sau Lạc Quân |
| A8 | Đòn cắt gồng của Thánh Gióng | Nhỏ | Trúng lúc trùm gồng thì đòn nuốt bị hủy |
| A9 | Đo lại, chỉnh sức địch và trùm; người dùng chơi thử | Vừa | Đạt bốn mức tỉ lệ thắng dưới đây |

Khoảng 550 dòng code.

Trang bị riêng vào sau khi tên và tác dụng được duyệt.

### Tiêu chí cân bằng: tỉ lệ thắng Chằn Tinh

| Tình huống | Thắng |
|---|---|
| Lao tới trùm sớm | dưới 10% |
| Đi kỹ, không có Thánh Gióng | 35% đến 45% |
| Đi kỹ, Thánh Gióng đã thân | 70% đến 80% |
| Thánh Gióng vừa quay, chưa thân | không quá 55% |

- Đo bằng mô phỏng ít nhất 500 ván mỗi tình huống, rồi người dùng chơi thử.
- *(đề xuất)* "Đã thân" là hảo cảm từ 70 trở lên; thắng tính theo lần đánh trùm đầu tiên.
- Khoảng cách hiện tại rất xa: bản đang chạy, lao thẳng tới trùm thắng 75% (mô phỏng, đội 6).
  Cần tăng mạnh sức trùm và có thể phải thêm luật, không chỉ chỉnh số.

### Sau Mốc A

| Việc | Cỡ | Cần trước |
|---|---|---|
| Mốc B: năm tướng Cao Lỗ, Phạm Ngũ Lão, Yết Kiêu, Dã Tượng, Cóc Tía | Vừa | Mốc A |
| Mở dần theo 8 chặng, ô cốt truyện cố định, thoại, Chu Văn An, Thạch Sanh | Lớn | Kịch bản v3 được duyệt, sửa chỗ còn nói "tín vật" |
| Ghép ảnh đã có vào game, rồi mới vẽ tiếp | Vừa | A5 (thẻ đã xếp lại) |
| Ngũ hành (làm cuối) | Vừa | Các mục trên |

### Tình trạng Mốc A (2026-12-25)

Bước 0, A1, A4 và A5 đã có trong code (`growth.js`); A2 bỏ, thay bằng các file mới.
Điều kiện tâm nguyện đang chạy:

| Tướng | Điều kiện |
|---|---|
| Nghê | Thắng "Giải vây xóm chài" có Nghê trong đội (kỳ ngộ tiếp theo sẽ là Dân làng kêu cứu) |
| Thần Kim Quy | Chọn một trong hai ở kỳ ngộ Nỏ gãy (kỳ ngộ tiếp theo sẽ là nó) |
| Bà Triệu | Thắng 2 trận đầu lĩnh có Bà Triệu, không ai gục |
| Trần Hưng Đạo | Thắng một trận có ông mà đội ít người hơn địch |
| Thánh Gióng | Góp gạo ở màn đội hình, 80 điểm (`wish_rice_cost`) |
| Dã Tượng | Có trong đội khi thắng một trận đầu lĩnh mà Lạc Quân không gục |
| Cóc Tía | Có trong đội khi chọn "Đưa lương cho dân" |
| Tiên Dung | Có trong đội khi chọn "Câu cùng ông" (kỳ ngộ "Ông chài bên bãi sông") |

Thứ tự kỳ ngộ chờ: Nghê, Kim Quy, Tiên Dung, Cóc Tía.
Thánh Gióng phá ấn ở Kim Đan (`giong_free_realm` 3). Sau vòng 20 sát thương hai bên tăng 15% mỗi vòng
(`long_fight_round`, `long_fight_step`).
Chiêu Dã Tượng: Quật Vòi, Voi Chắn Đường, Voi Giẫm, Phá Vây. Cóc Tía: Phun Nọc, Nghiến Răng Gọi Mưa, Mưa Rào,
Trống Kiện Trời.

### Bảng chiêu trong trận (góp ý chơi thử, 2026-12-25)

- Luôn hiện ở đáy màn trận: ảnh và tên tướng, nhãn "Chiêu", 4 ô. Chưa tới lượt mình thì bảng mờ đi và hiện tướng sắp tới lượt.
- Mỗi ô có biểu tượng loại, tên, tác dụng và trạng thái (dùng được, đang hồi mấy lượt, nộ, khóa tới cảnh giới nào).
- Chữ tác dụng sinh từ dữ liệu chiêu bằng `skillText()`; số lượt và tỉ lệ dùng chung `SKILL_FX` với luật. Trong trận, máu hồi và khiên ghi số thật, đã cộng trang bị.
- Số lượt ghi là số lượt thật: tăng công cả đội 2 lượt, Vươn Vai 3 lượt, giảm công 2 lượt, hút đòn 2 lượt.
- Dải vàng nhắc "chọn chiêu", rồi "chọn mục tiêu". Trận đầu có chỉ dẫn từng bước (`coach()`).
- "Đánh nhanh" (phím 5) và "Tự đánh" nhỏ, nhạt, nằm ở góc phải. Enter đánh mục tiêu gợi ý (còn ít máu nhất) sau khi đã chọn chiêu.
- Thẻ: mặt bên trái; tên, trạng thái và chữ nổi ở nửa phải, không che mặt và thanh máu. Hàng quá ba người thì tách hai cột, có nhãn "Hàng trước", "Hàng sau"; luật hàng không đổi.
- Trạng thái ghi mức và số lượt còn hiệu lực, ví dụ "Công -25%, 2 lượt".
- Rê chuột lên ô chiêu: sáng người chịu tác dụng, mờ người cùng phe không bị nhắm; dải vàng giải thích nộ, cảnh giới, đòn cắt gồng.
- Thanh "Thứ tự" hiện 8 lượt kế tiếp, gồm cả vòng sau.
- Màn tiêu đề chỉ có Lạc Quân và Tiên Dung.

### Bản đồ 5 hồi (2026-12-25)

- Dữ liệu năm khu ở `hoi.js`, luật ở `chapter1.js`, phần vẽ ở `map.js`.
- Độ sâu của ô: `muc(x) = bac + hoi_step * cột` (hoi_step 0,25). Sức địch, loại địch, thưởng, phẩm bí tịch đều theo số này.
- Trận cốt truyện có sức cố định (`suc`), không tăng theo năm. Thua thì vẫn yếu dần theo luật cũ.
- Sang khu mất 1 tháng mỗi khu đi qua. Khu mở khi mọi hồi trước đã xong. Vào khu lần đầu mới rải ô.
- Cơ chế mở theo hồi (`mo`), chặn cả nút lẫn hành động. Triệu hồi chờ tới ô "Yêu vây hai đầu": ô này bù cho đủ điểm và bắt gọi người đầu tiên. Tới ô giải vây trước thì chuyện này xảy ra ngay tại đó.
- "Dân xin lương" thay "Dân làng kêu cứu". Tâm nguyện Nghê xong khi thắng giải vây; Cóc Tía xong khi đưa lương.
- Chu Văn An theo phò (Vận Triều tăng) sau khi cứu trường học và thêm một trong hai: đưa lương, hoặc xong bí cảnh.
- Mỗi ván một seed mới; `?seed=` hoặc `manual=1` thì cố định.
- Tự lưu khi về bản đồ (localStorage). Bản lưu hỏng hoặc khác `PHIEN` thì bỏ qua. Đổi cấu trúc state hay cỡ khu thì tăng `PHIEN`.
- Thua trận mở đầu thì đánh lại, không mất tháng. Thua chỗ khác về trạm nghỉ, mất `defeat_months` (3) tháng.

### Cân bằng bản 5 khu (2026-12-25, bản 511489fcf2, 500 ván mỗi kiểu, seed từ 920001) — số đang dùng

| Tình huống | Thắng Chằn Tinh lần đầu | Mục tiêu |
|---|---|---|
| Lao tới trùm sớm | 0% | dưới 10% |
| Đi kỹ, không có Thánh Gióng | 42,2% | 35 đến 45% |
| Đi kỹ, Thánh Gióng đã thân | 77,4% | 70 đến 80% |
| Thánh Gióng chưa thân, đi hang ngay | 9,6% | không quá 55% |
| Thánh Gióng chưa thân, đến hang muộn | 36,2% | không quá 55% |

Nhịp khi đi kỹ (số giữa): Trúc Cơ tháng 15, Kim Đan tháng 29, 12 lần quay, trận trùm 13 đến 15 vòng.

| Ô cốt truyện | Thưởng thêm | Sức địch |
|---|---|---|
| Hổ Tinh | 20 tu vi | 1 |
| Giải vây xóm chài | 45 tu vi, 30 điểm | 1,06 |
| Trường học bị đốt | 25 tu vi | 1,1 |
| Đầu lĩnh giữ đường | 35 tu vi, 30 điểm | 1,15 |
| Bí cảnh nền thành cũ | 50 tu vi | 1,3; vào sau tháng 14 thì mỗi tháng +0,08 |
| Phủ họ Lý | 75 tu vi | 2,8 (trước 2,3) |
| Đầu lĩnh canh miếu | 75 tu vi | 3,2 (trước 1,9) |

`stage4_power` từ 4,5 xuống 4,45. Mốc tu vi giữ 280 và 580: kéo nhịp bằng thưởng, không hạ mốc.
Chưa đạt: người đi kỹ thắng bí cảnh, canh miếu, Lý Thông vẫn còn 99 đến 100% máu (muốn 60 đến 80%). Tăng sức tới mức thua một nửa số trận thì
máu còn lại vẫn trên 85%, vì đội hồi máu lại trước khi trận hết. Muốn khó hơn thì phải đổi kiểu trận, không phải tăng số.
Bảng đầy đủ: `prototypes/dai-viet-trieu-than/evidence/moc-a/can-bang-5-khu.md`.

**Đo độc lập** (session kiểm thử, cùng bản, 500 ván mỗi kiểu, seed từ 1000001): 0,2% / 41,2% / 72,6% / 7,2% / 34,2%, theo thứ tự bảng trên; đạt mọi mức
và nhịp. Chi tiết: `prototypes/dai-viet-trieu-than/evidence/moc-a/kiem-5-khu.md`.

### Cân bằng Mốc A, bản một khu cũ (2026-12-25, bản 459c9b1fd3, 500 ván mỗi kiểu)

| Tình huống | Thắng Chằn Tinh | Mục tiêu |
|---|---|---|
| Lao tới trùm sớm | 0% | dưới 10% |
| Đi kỹ, không có Thánh Gióng | 42,8% | 35 đến 45% |
| Đi kỹ, Thánh Gióng đã thân | 77,2% | 70 đến 80% |
| Thánh Gióng chưa thân, đi hang ngay | 4,2% | không quá 55% |
| Thánh Gióng chưa thân, đến hang muộn | 38,4% | không quá 55% |

Nhịp khi đi kỹ (số giữa): Trúc Cơ tháng 13, Kim Đan tháng 27, 14 lần quay, trận trùm 13 đến 15 vòng.

| Khóa | Trước | Sau | Lý do |
|---|---|---|---|
| `ch1_points_mult` | (mới) | 0,6 | Điểm từ trận trên bản đồ còn 60%, để còn khoảng 14 lần quay |
| `realm2_cost`, `realm3_cost` | 120, 200 | 280, 580 | Kéo đột phá về tháng 13 và 27 |
| `ch1_power_base`, `ch1_power_step`, `ch1_threat_step` | 0,6; 0,11; 0,15 | 0,7; 0,18; 0,25 | Trận trước trùm có thể thua |
| `ch1_kiep1`, `ch1_kiep2` | 1; 1,35 | 1,2; 1,6 | Như trên |
| `stage4_power` | 2,6 | 4,5 | Sức chung ở hang, gồm cả hai yêu đi cùng |
| `boss_hp_mult` | (mới) | 2 | Chỉ máu Chằn Tinh |
| `boss_charge_grow` | (mới) | 0,75 | Mỗi lần gồng công trùm nhân 1,75, kể cả khi bị cắt |
| `boss_swallow_mult` | 1,6 | 1,2 | Sức trùm dồn vào cuồng nộ thì lợi thế của một lần cắt gồng nhỏ lại |
| `giong_cut_hao`, `giong_cut_weak` | (mới) | 70; 0,5 | Gióng dưới 70 hảo cảm chỉ làm đòn nuốt yếu một nửa |
| `loss_ease_step`, `loss_ease_max` | (mới) | 0,15; 0,45 | Thua không làm kẹt ván |

**Luật gỡ kẹt:** mỗi lần thua ở một ô, máu và công của địch ở đúng ô đó giảm 15%, tối đa 45%. Độ kiếp đếm riêng.
Chằn Tinh không yếu đi. Thắng thì đếm lại từ đầu. Màn thua báo mức yếu đi, bản đồ ghi số phần trăm trên ô.
Số lần thua nằm ở `state.map[y][x].lost` và `state.kiepLost`.

Người chơi thấy trùm mạnh lên qua chữ "Cuồng nộ! Công +75%" và dấu "Cuồng ×N" trên thẻ trùm.
Đo lại: `node sim/run.js --games 500`. Bảng đầy đủ: `prototypes/dai-viet-trieu-than/evidence/moc-a/can-bang-2.md`.

**Đo cuối độc lập** (session kiểm thử, cùng bản, 500 ván mỗi kiểu, seed từ 300001): 0% / 42,6% / 80,4% / 6,6% / 47,8%, theo thứ tự
bảng trên. Nhóm Gióng thân vượt trần 0,4 điểm; đo thêm 1.500 ván ra 78,8%. Chi tiết: `prototypes/dai-viet-trieu-than/evidence/moc-a/ket-qua-cuoi.md`.
Sau đó nạp thêm `anim.js` (bản 1ded3a40b8), chỉ đổi hình: 6 ván đối chiếu cho kết quả y hệt.

Chỗ cần xem khi người thật chơi:
- Chỉ bấm Đánh nhanh thì không thắng được trùm (0%) và thua khoảng 2,5 trận trước đó.
- Người đi kỹ gần như không thua trước trùm (0,01 đến 0,2 lần mỗi ván), vì máy biết né ô quá sức.
- "Không Gióng" sát trần 45%: sai số của phép đo là 38,5 đến 47,2%.
- 14% ván không có Gióng chưa đủ 8 lần quay trước trùm.
- Ván kẹt (tháng 160 chưa tới hang): 2 trong 1.769 ván có Gióng thân, 18 trong 525 ván chỉ bấm Đánh nhanh.

## Ảnh hưởng tới cân bằng hiện tại

- Bản cân bằng hiện có tính cho tướng đủ 100% sức, máu đầy mỗi trận và hạn 36 tháng. Cả
  ba sẽ đổi, nên sức địch phải đo lại ở bước A9. Giữa chừng game có thể khó hơn hẳn.
- Đội tối đa 6 đã làm trong code. Quay ra là vào đội, nên "chiêu mộ không dễ" nằm ở việc
  làm thân.

## Xong khi nào

- Đồng đội đã chiêu mộ hiện trên bản đồ và đi theo Lạc Quân.
- Tướng ở hảo cảm 100 có đúng 100% chỉ số; dưới 100 thì yếu đi theo công thức, thẻ tướng ghi rõ.
- Tiên Dung bắt đầu ở 50, tướng mới ở 30; cùng thắng +3, xong tâm nguyện +40, quay trùng +10.
- Máu sau trận giữ nguyên sang trận sau; có ít nhất hai cách hồi.
- Đánh đúng hành khắc cho sát thương cao hơn, và màn hình nói rõ.
- Boss nổi điên ở tháng 48; thua trận mất 3 tháng.
- Tỉ lệ quay đúng bảng theo cảnh giới; thẻ ghi phẩm, cảnh giới hiện tại và đỉnh.
- Đạt bốn mức tỉ lệ thắng Chằn Tinh.
- Người chơi mới đi hết Chương 1, mỗi lần chỉ gặp một cơ chế mới.

## Còn chờ người dùng

- Lệnh bắt đầu Mốc A.
- Hệ số SR 1,1.
- Tên và tác dụng trang bị riêng.
- Đưa Dã Tượng và Cóc Tía vào Mốc A?
- Năm tướng cũ có đổi sang một chiêu riêng, ba chiêu chung không?
