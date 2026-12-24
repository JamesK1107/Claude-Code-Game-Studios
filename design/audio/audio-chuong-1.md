# Audio Design — Hệ Thống Lắm Mồm, Chương 1

> **Status**: Draft (duyệt Bước 1–2 với người dùng, 2026-12-23)
> **Nguồn**: `design/game-brief.md`, `design/quick-specs/combat.md`, `design/art/art-bible.md` (Mục 1–4)
> **Chi tiết từng track và từng event**: bản nháp làm việc trong `production/audio/chuong-1/` — `direction.md` (BGM, prompt AI từng bài), `sfx-spec.md` (142 event, prompt AI), `accessibility.md`.
> **Sound bible**: chưa có; tài liệu này tạm thay.
> **Engine validation**: NOT ASSESSED — chưa chọn engine (`engine.name` trống trong `project.yaml`).

## 1. Bản sắc âm thanh

**Quy tắc một dòng:** Văn Lang nghe bằng tay người (tre, đồng, đá, da, hơi thở); Hệ thống nghe bằng điện (synth, chiptune, glitch). Hai lớp được nối tiếp, ngắt nhau, nhường nhau, không bao giờ hòa vào cùng một khối âm. — khớp Art Bible Mục 1 (lớp Mực / lớp Ánh sáng).

- **Lớp Mực (Văn Lang):** nhạc cụ mộc, thang ngũ cung Việt (điệu Bắc / hơi Xuân, điệu Nam / hơi Ai, hơi Oán); không pad điện tử, không beat điện tử; reverb tự nhiên ngắn (≤ 1.8 s, Tản Viên và Hồ Tây ≤ 3 s); hơi lệch nhịp kiểu thủ công.
- **Lớp Ánh sáng (Hệ thống):** synth, chiptune 8-bit, bitcrush, glitch, tiếng thông báo; hòa âm 12 bình quân cố ý lạc điệu so với ngũ cung; khô, như loa điện thoại.
- **Hệ thống được dừng Mực, không được chạm vào Mực:** được nối tiếp, cắt cứng, duck; cấm xử lý âm Mực bằng hiệu ứng Ánh sáng, cấm nhạc cụ Mực trong sting Hệ thống, cấm remix trống đồng kiểu EDM.
- **Anh linh:** motif luôn Mực thuần, trang nghiêm; không bao giờ có bản meme của motif anh linh.
- **Phá lệ duy nhất — Thiên Đạo:** nhạc cụ Mực bị đóng băng, kéo giãn; synth sine lạnh rò vào bên dưới; không thang âm, không nhịp. Chỉ dùng cho cảnh cốt truyện Thiên Đạo.
- **Motif:** Văn Lang 5 nốt (điệu Bắc, mở bằng quãng 4 đi lên) nối các vùng; Hệ thống 3 nốt chiptune "ting-ting-ting".

## 2. Nhạc cụ và văn hóa (đã chốt)
- **Tầng lõi, dùng tự do:** trống đồng, đàn đá, cồng chiêng, khèn, chuông đồng nhỏ, ống tre và sáo tre, mõ và phách, giọng hát không lời.
- **Tầng cách điệu dân gian, có giới hạn:** đàn bầu chỉ dùng có chủ đích (Sông nước, Hồ Tây / Hồ Tinh, motif Chử Đồng Tử); đàn tranh hạn chế tối đa, không dùng ở đợt 1; t'rưng dùng được, ghi nguồn gốc Tây Nguyên. Lý do: game là "Văn Lang như dân gian kể lại", giống lựa chọn tranh Đông Hồ của Art Bible.
- Prompt AI luôn ghi "Vietnamese", tên nhạc cụ cụ thể và loại trừ âm hưởng Trung Hoa, Nhật; duyệt tai từng bản.
- Không dùng lời hát tiếng Việt do AI sinh. Hát Xoan chỉ gợi chất giọng, không sample hay nhái nguyên bài.

## 3. BGM (14 bài; 6 vùng dùng 4 sáng tác)

| ID | Tên | Dùng cho | BPM | Thang | Lớp tách | Đợt 1 |
|---|---|---|---|---|---|---|
| BGM-01 | Bếp Lửa Nhà Sàn | Menu, điểm nghỉ | 72 | Bắc | — | tùy chọn |
| BGM-02 | Rừng Tre Gió Thổi | Map Rừng tre | 88 | Bắc | 2 | ✔ |
| BGM-03 | Làng Gióng | Map Phù Đổng (biến tấu BGM-02) | 92 | Bắc | 2 | |
| BGM-04 | Kinh Đô Phong Châu | Map trung tâm | 80 | Bắc → Xuân | 2 | ✔ |
| BGM-05 | Thuyền Trên Sông Cái | Map Sông nước | 76 (6/8) | Nam / Ai nhẹ | 2 | |
| BGM-06 | Núi Tản Mây Phủ | Map Núi Tản Viên | 66 | Bắc (trầm) | 2 | |
| BGM-07 | Sương Hồ Tây | Map Hồ Tây (lớp chậm của BGM-09) | 60 | Oán | 2 | |
| BGM-08 | Trống Trận Văn Lang | Trận thường | 112 | Bắc | 4 | ✔ |
| BGM-09 | Hồ Tinh Mê Hoặc | Trùm Hồ Tinh | 96 | Oán | 4 + pha | |
| STG-01 | Triệu Hồi | Triệu hồi: neon → lặng → "cộp" khuôn gỗ + motif anh linh | tự do → 70 | Ánh sáng → Bắc | 3 đoạn | ✔ |
| STG-01T | Triệu hồi troll | Gà trống Đông Hồ (Mực) → glitch (Ánh sáng) → anh linh thật; nối tiếp, không chồng | — | — | — | tùy chọn |
| STG-02 | Hội Làng | Thắng: kết bằng nhát cồng, sau đó Hệ thống "hút" Khí Vận | 120 | Xuân | — | ✔ |
| STG-03 | Xịt Keo | Thua | tự do | Ai nhẹ | — | ✔ |
| BGM-10 | Thiên Đạo | Cảnh cốt truyện | không nhịp | không thang | 2 | |
| BGM-11 | Màn Hình Hệ Thống | Chỉ khi có màn Hệ thống toàn màn hình (chưa có kế hoạch) | 100 | 12-TET | — | |

- **Nhạc trận thích ứng (BGM-08):** lượt địch bỏ lớp giai điệu để người chơi đọc ý đồ địch; lớp dồn cường độ bật khi địch gồng chiêu lớn, máu đội ≤ 35%, hoặc còn 1 địch. Ngưỡng là dữ liệu cấu hình, không viết cứng.
- **Loop:** map 90–120 s, trận 60–90 s, menu 60–75 s, sting 2–8 s; loop liền mạch, đặt điểm loop đúng ô nhịp.
- **Chuyển cảnh:** crossfade 1.5 s vào đầu ô nhịp kế tiếp; sting cắt BGM, BGM mới vào sau sting.
- **Định dạng web:** master WAV 48 kHz; phát hành `.ogg` + `.m4a` (Safari / iOS); các lớp tách cùng độ dài, cùng điểm bắt đầu.

## 4. SFX (142 event; 97 cho đợt 1)

| Nhóm | Tổng | Đợt 1 |
|---|---|---|
| UI lớp Mực (UI-) | 11 | 9 |
| Hệ thống lớp Ánh sáng (SYS-) | 10 | 7 |
| Bản đồ, đi tự do, bước chân theo địa hình (MAP-) | 13 | 8 |
| Âm thanh nền theo vùng (AMB-) | 15 | 5 |
| Luồng trận (CMB-) | 29 | 24 |
| Kỹ năng Hệ thống, năng lượng, nhiệm vụ oái oăm (SSK-) | 10 | 9 |
| Linh khí (LK-) | 4 | 3 |
| Kỹ năng và tuyệt chiêu anh linh (HER-) | 16 | 5 |
| Hiệu ứng trạng thái (STA-) | 16 | 12 |
| Tiến triển: Khí Vận, cấp, di vật (PRG-) | 8 | 8 |
| Triệu hồi (SUM-) | 10 | 7 |
| **Cộng** | **142** | **97** |

- **Hệ thống không có giọng đọc:** chữ chạy kèm một tiếng bíp synth mỗi ký tự (1.5–4 kHz, khô); nên tổng hợp bằng Web Audio để chỉnh cao độ.
- Tổng số tiếng phát cùng lúc ≤ 24 (an toàn cho trình duyệt di động).
- Thông số từng event (trigger, lớp, nguồn, âm lượng, biến thể, ưu tiên, duck, prompt): `production/audio/chuong-1/sfx-spec.md`.

## 5. Mix

| Bus | Nội dung | Mức tham chiếu |
|---|---|---|
| MUS | BGM, lớp tách, sting Mực | BGM ≈ −18 LUFS; sting ≈ −16 LUFS |
| AMB | Âm thanh nền vùng | dưới MUS khoảng 6 dB |
| SFX_INK | Trận, bước chân, "cộp" | đỉnh ≤ −1 dBTP |
| SFX_SYS | Bíp, ping, glitch, chữ chạy của Hệ thống | đỉnh ≤ −1 dBTP |

- **Ưu tiên (cao → thấp):** triệu hồi / Thiên Đạo (độc chiếm) > Hệ thống nói > SFX trận quan trọng > UI > BGM > âm thanh nền.
- **Duck:** Hệ thống nói → MUS −5 dB, AMB −3 dB (attack 50 ms, release 400 ms; ưu tiên tắt lớp giai điệu sáo trước); kỹ năng anh linh, đòn mạnh → MUS −3 dB; sting cắt BGM; Thiên Đạo đưa mọi bus khác về 0 trừ SFX_INK tối thiểu; Hệ thống được cắt nhạc làm trò đùa (mute tức thì, khôi phục fade 0.5 s).
- **Loa điện thoại:** trống đồng phải có tiếng mặt trống ở 200 Hz–2 kHz vì loa không phát được dưới 150 Hz; kiểm trên loa điện thoại và tai nghe. Đàn bầu và giọng nữ (Hồ Tinh) không cùng giữ giai điệu.
- Mức tổng web/mobile khoảng −16 LUFS; chốt lại khi có bản build.

## 6. Tiếp cận (accessibility)
Không thông tin gameplay nào chỉ truyền bằng âm thanh. Các tín hiệu hình đã có trong Art Bible Mục 4 (sát thương đỏ + răng cưa + dấu trừ; hồi máu lục + dấu cộng + vòng lan; khiên chàm vòng tròn; ý đồ địch mũi giáo / khiên / vòng xoáy; thông tin Hệ thống cyan).

**Tín hiệu hình bổ sung (người dùng chốt 2026-12-23), giao art và UX vẽ:**

| Âm thanh | Tín hiệu hình |
|---|---|
| Bắt đầu lượt ta / lượt địch (CMB-02/03) | Thẻ gỗ "Lượt ta" hoặc "Lượt địch" trượt ngang ở giữa phía trên; ô của phe đang đi có viền đậm |
| Không đủ Linh khí (LK-03) | Nút kỹ năng mờ đi, số Linh khí cần hiện màu đỏ, hạt Linh khí còn thiếu nháy viền |
| Không đủ Năng lượng Hệ thống (SSK-) | Nút neon tắt sáng; bấm vào thì nhiễu sóng nhẹ |
| Quái lang thang phát hiện Ký chủ (MAP-09) | Dấu "!" mực đỏ trên đầu quái; quái ngoài màn hình có mũi tên ở mép chỉ hướng |
| Khiêu khích (STA-04/05) | Biểu tượng tù và bằng mực trên đầu tướng, kèm nét đứt nối từ địch tới tướng |

**Để sau (không thuộc đợt 1):** Mê hồn của Hồ Tinh (STA-15/16, CMB-11), phản sát thương của Long thân (CMB-26), chí mạng (CMB-21, nếu cơ chế được thêm). Mỗi mục cần tín hiệu hình trước khi đưa vào bản build.

- **Rủi ro tiếng đột ngột, to, cao tần:** glitch, tiếng "cộp" triệu hồi, nhát cồng — giới hạn đỉnh, có tùy chọn "giảm nhiễu glitch".
- **Cài đặt đề xuất:** thanh âm lượng riêng cho Nhạc, Hiệu ứng, Hệ thống, Âm thanh nền; bật/tắt tiếng bíp chữ chạy; giảm nhiễu glitch. Chi tiết: `production/audio/chuong-1/accessibility.md`.

## 7. Quyết định đã chốt
- Màn Hệ thống toàn màn hình: chưa có kế hoạch → BGM-11 để sau.
- Triệu hồi không chia hạng hiếm → một sting triệu hồi, cộng bản troll tùy chọn.
- Đàn bầu: dùng có chủ đích.
- Nguồn nhạc: AI sinh nhạc, chưa chọn công cụ. Khi chọn phải kiểm quyền thương mại, khả năng xuất lớp tách (BGM-08, BGM-09), loop liền mạch.
- Hệ thống: chữ kèm tiếng bíp, không lồng tiếng.

## 8. Việc kỹ thuật cho bản web (chưa làm)
- Loop liền mạch và phát đồng bộ các lớp tách cần Web Audio API (buffer + loopStart/loopEnd), không dùng thẻ `<audio loop>`.
- Mở AudioContext sau cú chạm đầu tiên của người chơi (trình duyệt chặn tự phát).
- Hook gameplay cần có: đổi lượt, lộ ý đồ theo loại, vạch đếm chiêu lớn, % sát thương, áp và hết hiệu ứng, Linh khí và năng lượng Hệ thống thay đổi, ký tự Hệ thống hiện ra, các pha triệu hồi, Khí Vận tụ và hút, lên cấp và chạm trần, địa hình dưới chân.
- Chưa có engine nên chưa có kiểm tra tích hợp theo engine, và chưa viết code âm thanh.

### Đã có trong bản web (2026-12-24)
Toàn bộ là âm tổng hợp tạm bằng Web Audio, chưa có bản thu nhạc cụ thật.
- Nhạc: Phong Châu, đêm ở bến sông, Hồ Tây, trùm hai chặng, đoạn kết. Hồ Tây và trùm dùng hơi Oán với tiếng giả đàn bầu.
- Lượt địch thì lớp giai điệu lùi đi. Địch gồng chiêu lớn hoặc đội còn dưới 35% máu thì thêm lớp gõ căng.
- Tiếng mới: khiên sương, mê hồn, cáo kêu, nước, đàn bầu, Khí Vận.
- Đã đo: mọi bài đều phát và không vỡ tiếng. **Chưa ai nghe duyệt bằng tai.**

## 9. Câu hỏi mở
1. Đợt 1 có những tướng nào (giả định hiện tại: Thánh Gióng đủ kỹ năng và tuyệt chiêu; Sơn Tinh, Cao Lỗ, Chử Đồng Tử chỉ kỹ năng).
2. Có cơ chế chí mạng không (combat spec chưa có).
3. Quái đợt 1 có gây Bỏng, Yếu, Choáng không; nếu không, bớt 7 event ở đợt 1.
4. Chọn công cụ AI sinh nhạc.
