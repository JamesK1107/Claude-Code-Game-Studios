# SFX Spec + Audio Event List — "Hệ Thống Lắm Mồm" (Chương 1)

- Trạng thái: DRAFT v0.1 — chờ duyệt
- Căn cứ: `production/audio/chuong-1/direction.md` (v0.2, đã duyệt), `design/quick-specs/combat.md`, `design/art/art-bible.md` §4
- Luật gốc (direction.md §1): **Hệ thống được dừng Mực, không được chạm vào Mực.** Mỗi sự kiện chỉ thuộc **một** lớp; sự kiện cần cả hai lớp thì tách thành hai event phát **nối tiếp**.

---

## 0. Quy ước

### Cột
- **Lớp:** INK (mộc, Văn Lang) / LIGHT (synth, Hệ thống).
- **Vol:** dB so với mức danh định của bus (0 = danh định). Khoảng = random mỗi lần phát hoặc theo cường độ.
- **Biến thể:** số file × pitch random; RR = round-robin không lặp liền.
- **Ưu tiên:** 1 (cao nhất) → 5. Khi hết voice, event ưu tiên thấp bị cắt trước.
- **Duck:** mã ở §0.3.
- **W1:** ✓ = cần cho prototype đợt 1.

### 0.1 Bus (khớp direction.md §3)
| Bus | Nội dung | Giới hạn voice (web) |
|---|---|---|
| MUS | BGM, stems, sting nhạc | 4 stems + 1 sting |
| AMB | Bed + detail vùng | 1 bed + 3 detail |
| SFX_INK | UI mộc, map, chiến đấu, anh linh, hiệu ứng | 12 |
| SFX_SYS | Blip chữ, bảng, kỹ năng Hệ thống, glitch | 4 (blip luôn đơn âm) |

- Tổng voice mục tiêu ≤ 24 (an toàn cho trình duyệt di động).
- Đỉnh mọi file ≤ −1 dBTP. Chuẩn hoá file one-shot về ≈ −18 LUFS ngắn hạn trước khi đặt Vol.

### 0.2 Biến thể mặc định
- UI: 3 file RR, pitch ±2%.
- Bước chân: 6 file RR, pitch ±5%, vol ±1.5 dB.
- Va chạm/đánh thường: 4 file RR, pitch ±3%.
- Kỹ năng/tuyệt chiêu anh linh: 1–2 file, pitch 0 (giữ chất trang nghiêm, không méo motif).
- Sting/cộp/motif: 1 file, pitch 0.

### 0.3 Mã ducking
| Mã | Tác động | Attack / Release |
|---|---|---|
| D-SYS | MUS −5 dB, AMB −3 dB (ưu tiên tắt stem giai điệu L3 nếu có) | 50 ms / 400 ms, giữ suốt chuỗi |
| D-HVY | MUS −3 dB | 30 ms / 300 ms |
| D-CUT | MUS cắt hẳn (BGM mới vào sau) | tức thì |
| D-SUM | MUS + AMB cắt; SFX_INK chỉ còn event triệu hồi | tức thì |
| — | không duck | |

- Nhiều mã cùng lúc: lấy mức giảm sâu nhất, không cộng dồn.

---

## 1. UI Ink (UI-)
Nguồn chung: phách tre, mõ gỗ, giấy dó, khuôn gỗ nhỏ. Khô, ngắn (< 250 ms).

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| UI-01 | Chạm/bấm nút thường | INK | Phách tre gõ nhẹ | −12..−10 | 3 RR ±2% | 4 | — | ✓ |
| UI-02 | Xác nhận | INK | Mõ gỗ 2 tiếng (thấp→cao) | −10..−8 | 2 RR | 4 | — | ✓ |
| UI-03 | Huỷ / quay lại | INK | Phách đơn trầm, tắt nhanh | −12..−10 | 2 RR | 4 | — | ✓ |
| UI-04 | Mở bảng/cuộn tranh (Mực) | INK | Giấy dó mở cuộn, sột ngắn | −12..−9 | 3 RR | 4 | — | ✓ |
| UI-05 | Đóng bảng/cuộn | INK | Cuộn giấy lại + chạm gỗ | −12..−9 | 3 RR | 4 | — | ✓ |
| UI-06 | Nhấc tướng (kéo) | INK | Giấy sột + vải phất | −14..−12 | 3 RR | 4 | — | ✓ |
| UI-07 | Thả tướng vào ô | INK | Khuôn gỗ nhỏ "tốc" (nhỏ, khác hẳn SUM-05) | −10..−8 | 3 RR ±2% | 4 | — | ✓ |
| UI-08 | Thả không hợp lệ / thao tác bị chặn | INK | Tre khô gõ lạc nhịp 2 tiếng | −10..−8 | 2 RR | 3 | — | ✓ |
| UI-09 | Hover (chỉ PC) | INK | Sột giấy rất nhỏ | −20..−18 | 3 RR ±3% | 5 | — | |
| UI-10 | Đổi tab | INK | Lật giấy | −14..−12 | 3 RR | 5 | — | |
| UI-11 | Dòng thoại NPC mới (mỗi dòng, không mỗi ký tự) | INK | Bút lông chấm "tách" trên giấy | −14..−12 | 3 RR ±3% | 4 | — | ✓ |

- Prompt UI-01: `single light bamboo clapper tap, dry, close mic, very short, game UI click, no reverb`

## 2. System / Light (SYS-)
Nguồn chung: synth square/FM, chiptune, bitcrush, tiếng thông báo điện thoại. Khô hoàn toàn. Hoà âm 12-TET, motif Hệ thống 3 nốt (direction.md §2.0).

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| SYS-01 | **Blip chữ** — mỗi ký tự Hệ thống hiện ra | LIGHT | Xem §2.1 | −14..−10 | xem §2.1 | 2 | D-SYS | ✓ |
| SYS-02 | Bảng Hệ thống bật lên | LIGHT | Ping 2 nốt đi lên + quét scanline ngắn | −8..−6 | 1 | 2 | D-SYS | ✓ |
| SYS-03 | Bảng Hệ thống tắt | LIGHT | Ping 2 nốt đi xuống + "tắt màn hình CRT" ngắn | −10..−8 | 1 | 3 | — | ✓ |
| SYS-04 | Hệ thống giao nhiệm vụ (ngoài trận) | LIGHT | Motif Hệ thống 3 nốt kiểu thông báo điện thoại | −8..−6 | 1 | 2 | D-SYS | ✓ |
| SYS-05 | Nhiệm vụ hoàn thành (ngoài trận) | LIGHT | Arpeggio chiptune trưởng 7 + "ting" | −8..−6 | 1 | 2 | D-SYS | ✓ |
| SYS-06 | Mất nhiệm vụ (khi thua) | LIGHT | Tiếng "xoá file": sweep xuống + bitcrush tắt | −10..−8 | 1 | 2 | D-SYS | |
| SYS-07 | Gag: Hệ thống tắt nhạc | LIGHT | Click công tắc điện tử khô; MUS mute tức thì (direction.md §3) | −10 | 1 | 2 | D-CUT | |
| SYS-08 | Punchline / nhấn mạnh câu đùa | LIGHT | Glitch stutter 150–300 ms | −12..−9 | 4 RR | 3 | D-SYS | ✓ |
| SYS-09 | Bấm nút trên bảng Hệ thống | LIGHT | Tick điện tử sạch (thay UI-01 khi ở trong bảng Hệ thống) | −14..−12 | 3 RR ±2% | 4 | — | ✓ |
| SYS-10 | Hệ thống "hừm"/nghi ngờ (cảm xúc) | LIGHT | Synth bend xuống 1/2 cung | −12..−10 | 2 | 3 | D-SYS | |

### 2.1 SYS-01 Blip chữ (Hệ thống không có giọng đọc — direction.md §5.5)
- Âm: square wave 50% duty, 30–40 ms, envelope attack 2 ms / decay nhanh, không reverb.
- Cao độ: chọn ngẫu nhiên trong 4 nốt của hợp âm trưởng 7 (C–E–G–B, quãng tám trên Đô giữa), thêm ±20 cent random. Fundamental ≤ 1 kHz, harmonic chủ yếu ≤ 4 kHz (xem accessibility.md).
- Không phát trên dấu cách, dấu câu; dấu "!" / "?" cuối câu → nốt cao nhất + dài 60 ms.
- Giới hạn tốc độ: tối đa 1 blip / 45 ms; chữ chạy nhanh hơn thì bỏ qua ký tự (phát mỗi ký tự thứ 2–3).
- Đơn âm: blip mới cắt blip cũ.
- Chạm để hiện hết chữ → dừng blip ngay, không phát dồn.
- Tuỳ chọn biến thể cảm xúc (sau): "mỉa mai" = dịch thấp 3 nửa cung; "hoảng" = nhanh + cao.
- Prompt: `tiny retro square-wave text blip, single short beep, 35 milliseconds, clean chiptune, no reverb` (sinh nhiều nốt hoặc tự tổng hợp bằng Web Audio — khuyến nghị tổng hợp để chỉnh cao độ theo luật trên).

## 3. Map & free roam (MAP-)

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| MAP-01 | Bước chân — đất nện | INK | Chân trần/dép cỏ trên đất | −16..−13 | 6 RR ±5% | 5 | — | ✓ |
| MAP-02 | Bước chân — lá tre khô (Rừng tre) | INK | Giẫm lá tre khô, lạo xạo | −16..−13 | 6 RR ±5% | 5 | — | ✓ |
| MAP-03 | Bước chân — cỏ/bờ ruộng (Phù Đổng) | INK | Cỏ ướt, bùn nhẹ | −16..−13 | 6 RR ±5% | 5 | — | |
| MAP-04 | Bước chân — đá (Tản Viên) | INK | Đá sỏi | −16..−13 | 6 RR ±5% | 5 | — | |
| MAP-05 | Bước chân — nước nông/bãi sông (Sông nước, Hồ Tây) | INK | Lội nước nông | −16..−13 | 6 RR ±5% | 5 | — | |
| MAP-06 | Bước chân — sàn gỗ/nhà sàn (Phong Châu, điểm nghỉ) | INK | Sàn gỗ/tre kẽo kẹt nhẹ | −16..−13 | 6 RR ±5% | 5 | — | ✓ |
| MAP-07 | Chạm chọn điểm đến | INK | Bút lông chấm mực "tách" | −12..−10 | 3 RR | 4 | — | ✓ |
| MAP-08 | Đến điểm sự kiện/NPC | INK | Phách đôi nhẹ | −12..−10 | 2 | 4 | — | |
| MAP-09 | Quái lang thang phát hiện Ký chủ (bắt đầu đuổi) | INK | Tiếng khè/gầm ngắn + giấy phất (theo loài quái) | −8..−5 | 3 RR ±4% | 2 | — | ✓ |
| MAP-10 | Chạm quái → vào trận | INK | Trống đồng một nhát mạnh + giấy xé ngắn | −4..−2 | 2 RR | 1 | D-CUT | ✓ |
| MAP-11 | Chuyển cảnh vào trận (cuộn tranh lật) | INK | Cuộn giấy quét nhanh "vụt", nối sau MAP-10 | −8..−6 | 1 | 2 | — | ✓ |
| MAP-12 | Chuyển vùng / qua cổng | INK | Gió quét + cuộn tranh mở | −10..−8 | 1 | 3 | — | |
| MAP-13 | Đến điểm nghỉ (bếp lửa bùng lên) | INK | Lửa bén "phụt" + củi nổ | −8..−6 | 1 | 3 | — | ✓ |

- Bước chân: phát theo khung hoạt ảnh bước, không theo thời gian; vùng chưa có file riêng dùng MAP-01.
- Prompt MAP-10: `single powerful bronze drum hit layered with a short paper tear, ancient ritual drum, punchy attack, short decay, no reverb tail beyond 1 second`

## 4. Ambience theo vùng (AMB-)
Bed = loop 60–90 s seamless; detail = one-shot rải ngẫu nhiên (khoảng cách 6–20 s, pan ngẫu nhiên). Tất cả INK. Bus AMB.

| ID | Vùng | Loại | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| AMB-01 | Rừng tre | bed | Gió luồn rừng tre, thân tre kẽo kẹt, lá xào xạc | −20..−18 | 1 loop | 5 | (D-SYS) | ✓ |
| AMB-02 | Rừng tre | detail | Chim rừng, tre va nhau "lốc cốc", cành gãy xa | −22..−18 | 6 | 5 | — | ✓ |
| AMB-03 | Phù Đổng | bed | Làng: gà, trâu xa, chày giã gạo, trẻ con xa (không lời rõ) | −20..−18 | 1 loop | 5 | (D-SYS) | |
| AMB-04 | Phù Đổng | detail (giặc đến) | Khói lửa, tiếng hô xa, chó sủa | −20..−16 | 4 | 5 | — | |
| AMB-05 | Phong Châu | bed | Chợ kinh đô: rì rầm người (vocable, không từ rõ), bước chân, gió | −20..−18 | 1 loop | 5 | (D-SYS) | ✓ |
| AMB-06 | Phong Châu | detail | Chiêng đình xa, trống đồng xa, chày giã gạo, gà gáy | −22..−18 | 6 | 5 | — | ✓ |
| AMB-07 | Sông nước | bed | Nước chảy, sóng vỗ mạn thuyền | −20..−18 | 1 loop | 5 | (D-SYS) | |
| AMB-08 | Sông nước | detail | Chim nước, mái chèo xa, cá quẫy | −22..−18 | 5 | 5 | — | |
| AMB-09 | Núi Tản Viên | bed | Gió núi rộng, mây (tiếng gió cao thấp) | −20..−18 | 1 loop | 5 | (D-SYS) | |
| AMB-10 | Núi Tản Viên | detail | Đá lăn xa, chim ưng kêu, thác xa | −22..−18 | 5 | 5 | — | |
| AMB-11 | Hồ Tây | bed | Đêm: côn trùng, nước lặng, gió lau sậy | −20..−18 | 1 loop | 5 | (D-SYS) | |
| AMB-12 | Hồ Tây | detail | Cáo kêu xa, chuông đồng nhỏ, tiếng cười nữ rất xa (khó nghe) | −24..−20 | 5 | 5 | — | |
| AMB-13 | Điểm nghỉ | bed | Lửa tí tách, củi nổ, đêm nhẹ | −18..−16 | 1 loop | 5 | (D-SYS) | ✓ |
| AMB-14 | Trận đấu (chung) | bed | Gió nhẹ nền theo vùng (bản mỏng của bed vùng) | −26..−24 | 1 loop | 5 | (D-SYS) | |
| AMB-15 | Thiên Đạo | bed | Gần như im: room tone lạnh, tiếng giấy rất khẽ (đi cùng BGM-10) | −30..−26 | 1 loop | 5 | — | |

- Chuyển vùng: crossfade bed 2 s.
- Prompt AMB-01: `bamboo forest ambience, wind through tall bamboo, creaking bamboo stalks, rustling leaves, no birds, no music, seamless loop, 60 seconds`

## 5. Chiến đấu — luồng trận (CMB-)

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| CMB-01 | Bắt đầu trận (đội hình vào vị trí) | INK | Trống đồng 3 hồi ngắn | −6..−4 | 1 | 2 | — | ✓ |
| CMB-02 | Lượt người chơi bắt đầu | INK | Phách đôi rõ + chiêng nhỏ | −8..−6 | 1 | 2 | — | ✓ |
| CMB-03 | Lượt địch bắt đầu | INK | Trống đồng tang trống 2 tiếng trầm | −8..−6 | 1 | 2 | — | ✓ |
| CMB-04 | Bấm "Kết thúc lượt" | INK | Mõ gỗ dứt khoát | −10..−8 | 1 | 3 | — | ✓ |
| CMB-05 | Chọn tướng hành động | INK | Chạm gỗ + vải phất | −12..−10 | 3 RR | 4 | — | ✓ |
| CMB-06 | Chọn / xác nhận mục tiêu | INK | Phách tre đanh | −12..−10 | 3 RR | 4 | — | ✓ |
| CMB-07 | Ý đồ địch lộ: **Đánh** | INK | Kim loại mũi giáo đồng "keng" ngắn | −10..−8 | 2 RR | 2 | — | ✓ |
| CMB-08 | Ý đồ địch lộ: **Phòng thủ** | INK | Khiên mây/da gõ "bộp" | −10..−8 | 2 RR | 2 | — | ✓ |
| CMB-09 | Ý đồ địch lộ: **Chuẩn bị chiêu lớn** | INK | Cồng rung nhẹ cuộn lên (gồng) | −8..−6 | 1 | 2 | — | ✓ |
| CMB-10 | Chiêu lớn: vạch đếm giảm 1 | INK | Mõ một tiếng, cao dần theo vạch | −10..−8 | 3 (theo vạch còn lại) | 2 | — | ✓ |
| CMB-11 | Ý đồ "Mê hồn" của Hồ Tinh lộ | INK | Chuông đồng nhỏ lắc + giọng nữ thì thầm (không lời) | −8..−6 | 1 | 2 | — | |
| CMB-12 | Đánh thường — Hộ vệ | INK | Khiên/thân đẩy nặng "bịch" | −8..−6 | 4 RR ±3% | 3 | — | ✓ |
| CMB-13 | Đánh thường — Mãnh tướng | INK | Vung vũ khí nặng "vù" + va | −8..−6 | 4 RR ±3% | 3 | — | ✓ |
| CMB-14 | Đánh thường — Xạ thủ | INK | Nỏ bật "tạch" + tên vút | −8..−6 | 4 RR ±3% | 3 | — | ✓ |
| CMB-15 | Đánh thường — Quân sư | INK | Gậy tre gõ đất + gió nhẹ | −8..−6 | 4 RR ±3% | 3 | — | ✓ |
| CMB-16 | Đánh thường — Ký chủ | INK | Cú đấm vụng + vải sột (nhẹ, hơi hài — hài của Ký chủ được phép) | −10..−8 | 4 RR ±4% | 3 | — | ✓ |
| CMB-17 | Đánh thường — quái thú | INK | Cào/cắn + giấy rách | −8..−6 | 4 RR ±4% | 3 | — | ✓ |
| CMB-18 | Đánh thường — người (giặc, tay sai, hoàng tử) | INK | Gươm/giáo đồng chém | −8..−6 | 4 RR ±3% | 3 | — | |
| CMB-19 | Trúng đòn (máu) | INK | Đập da/vải + mực văng (giấy tát) | −8..−4 (theo % sát thương) | 4 RR ±3% | 2 | — | ✓ |
| CMB-20 | Trúng đòn vào khiên (bị chặn) | INK | Gõ khiên đồng/mây trầm, không có tiếng da | −8..−6 | 3 RR ±3% | 2 | — | ✓ |
| CMB-21 | Chí mạng (**chưa có trong combat spec — dự phòng**) | INK | CMB-19 + trống đồng nhát đanh | −6..−3 | 2 | 2 | D-HVY | |
| CMB-22 | Nhận hồi máu | INK | Chuông đồng nhỏ + nước giọt đi lên | −10..−8 | 3 RR | 3 | — | ✓ |
| CMB-23 | Đồng đội gục | INK | Trống đồng bịt tiếng + vải rơi | −6..−4 | 2 | 2 | D-HVY | ✓ |
| CMB-24 | Địch gục | INK | Mực loang tan + xì khói | −8..−6 | 3 RR | 3 | — | ✓ |
| CMB-25 | Ký chủ gục | INK | Ngã "bịch" + thở hắt (không lời) | −6..−4 | 1 | 2 | D-HVY | ✓ |
| CMB-26 | Phản sát thương kích hoạt (Long thân) | INK | Vảy rồng cọ "xoẹt" + nước bắn ngược | −8..−6 | 2 | 3 | — | |
| CMB-27 | Boss đổi phase (Hồ Tinh lộ mặt) | INK | Cồng lớn + 1 ô nhịp im (đồng bộ BGM-09) | −4..−2 | 1 | 1 | D-HVY | |
| CMB-28 | Kết trận thắng (địch cuối gục) | INK | Khoảng lặng 0.3 s → gọi STG-02 (nhạc) | — | — | 1 | D-CUT | ✓ |
| CMB-29 | Kết trận thua | INK | Gió rút nhẹ → gọi STG-03 (nhạc) | −12 | 1 | 1 | D-CUT | ✓ |

- Đánh thường: một file "vung" + CMB-19/20 riêng cho "trúng" → tái sử dụng tốt.
- Khi nhiều địch hành động liên tiếp: giãn 150 ms giữa các CMB-19, tối đa 3 CMB-19 cùng lúc.
- Prompt CMB-07: `short bronze spear tip clang, ancient metal, bright but not harsh, 0.3 seconds, no reverb`
- Prompt CMB-09: `low bronze gong swell building tension, rolled softly, 1.5 seconds, no music`

## 6. Kỹ năng Hệ thống + năng lượng Hệ thống + nhiệm vụ oái oăm (SSK-)
Tất cả LIGHT (thông tin do Hệ thống lộ ra thuộc lớp Ánh sáng — Art Bible §4).

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| SSK-01 | **Quét dữ liệu** | LIGHT | Sweep radar synth trái→phải + tick dữ liệu khi số hiện trên từng địch | −8..−6 | 1 (+ tick 3 RR) | 2 | D-SYS | ✓ |
| SSK-02 | Hoán đổi | LIGHT | "Kéo thả file": whoosh điện tử ngắn + click | −10..−8 | 1 | 3 | D-SYS | ✓ |
| SSK-03 | Hack chỉ số | LIGHT | Arpeggio đi lên nhanh + bitcrush, kiểu "tải xong" | −8..−6 | 1 | 3 | D-SYS | ✓ |
| SSK-04 | Gói cứu trợ | LIGHT | Jingle khuyến mãi 3 nốt + "ting" thu ngân | −8..−6 | 1 | 3 | D-SYS | ✓ |
| SSK-05 | Năng lượng Hệ thống +1 (đầu lượt) | LIGHT | Tick nạp pin rất ngắn | −14..−12 | 1 | 4 | — | ✓ |
| SSK-06 | Năng lượng Hệ thống +3 (xong nhiệm vụ) | LIGHT | Ba tick nạp nhanh đi lên | −10..−8 | 1 | 3 | — | ✓ |
| SSK-07 | Năng lượng Hệ thống không đủ | LIGHT | Buzz lỗi 2 nhịp "bíp-bíp" thấp | −10..−8 | 1 | 2 | — | ✓ |
| SSK-08 | Nhiệm vụ oái oăm giữa trận: giao | LIGHT | Thông báo điện thoại (motif Hệ thống) | −8..−6 | 1 | 2 | D-SYS | ✓ |
| SSK-09 | Nhiệm vụ oái oăm giữa trận: hoàn thành | LIGHT | "Achievement unlocked" chiptune 1 s | −8..−6 | 1 | 2 | D-SYS | ✓ |
| SSK-10 | Nhiệm vụ oái oăm giữa trận: thất bại | LIGHT | Kèn chiptune "wah-wah" 3 nốt tụt (hài của Hệ thống) | −10..−8 | 1 | 3 | D-SYS | |

- Prompt SSK-01: `futuristic radar scan sweep, clean synth, digital data ticks, sci-fi UI, dry, 1 second`
- Prompt SSK-09: `short 8-bit achievement unlocked jingle, bright chiptune arpeggio, 1 second`

## 7. Linh khí (LK-)
Linh khí là năng lượng của thế giới (dùng chung cả đội) → INK. Nguồn: chuông đồng nhỏ, hơi thở qua ống tre.

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| LK-01 | +3 Linh khí đầu lượt | INK | 3 tiếng chuông đồng nhỏ nối nhanh | −12..−10 | 1 | 4 | — | ✓ |
| LK-02 | Tiêu Linh khí (dùng kỹ năng) | INK | Hơi thở qua ống tre "phù" ngắn, dài theo số điểm | −12..−10 | 3 (1/2–3/4 điểm) | 3 | — | ✓ |
| LK-03 | Không đủ Linh khí | INK | Chuông đồng bị bịt "cạch" + tre gõ lạc | −10..−8 | 1 | 2 | — | ✓ |
| LK-04 | Linh khí đầy (8/8) | INK | Chuông ngân dài một tiếng | −12..−10 | 1 | 4 | — | |

## 8. Anh linh — kỹ năng và tuyệt chiêu (HER-)
- Tất cả INK, thuần mộc. **Không** lớp Light, không đùa (direction.md §4).
- Kỹ năng: 0.8–1.5 s. Tuyệt chiêu: 2–3 s, có nhịp lên–đỉnh–lắng, D-HVY.
- Ưu tiên: kỹ năng 2, tuyệt chiêu 1. Vol kỹ năng −6..−4, tuyệt chiêu −4..−2.
- W1: Thánh Gióng (anh linh đầu tiên được triệu hồi; duy nhất trong combat spike) + kỹ năng một đại diện mỗi vai còn lại — **chờ xác nhận roster đợt 1**.

| ID | Anh linh / chiêu | Mô tả & nguồn | Duck | W1 |
|---|---|---|---|---|
| HER-01 | Sơn Tinh — Dựng núi (khiên hàng trước) | Đá nghiến trồi lên + đàn đá 2 nốt trầm | — | ✓ |
| HER-02 | Sơn Tinh — Núi chồng núi (khiêu khích tất cả) | Đất rung, đá chồng 3 tầng (3 nhát tăng dần) + cồng trầm ngân | D-HVY | |
| HER-03 | Lạc Long Quân — Long thân (khiêu khích, phản đòn) | Vảy cọ + nước cuộn + cồng trầm | — | |
| HER-04 | Lạc Long Quân — Gọi nước (đẩy lùi hàng trước) | Sóng lớn ập + ống tre lớn thổi gầm (tiếng "rồng" mộc, không synth) | D-HVY | |
| HER-05 | Thánh Gióng — Roi sắt (180% một địch) | Roi sắt vụt nặng + va sắt mộc | — | ✓ |
| HER-06 | Thánh Gióng — Nhổ tre đánh giặc (120% hàng trước) | Tre gãy "rắc" lớn + quét nhiều thân tre + trống đồng nhát cuối; tiếng hí ngựa sắt (ngựa thật + kim loại) | D-HVY | ✓ |
| HER-07 | Thạch Sanh — Búa xả | Búa rìu bổ gỗ nặng + vỡ | — | |
| HER-08 | Thạch Sanh — Đàn thần (choáng toàn bộ địch) | Một dây đàn gảy mạnh ngân dài (đàn bầu — dùng có chủ đích theo truyện) + rung nhẹ | D-HVY | |
| HER-09 | Cao Lỗ — Nỏ liên châu (3 phát) | 3 tiếng nỏ bật liên tiếp, tên vút lệch nhịp | — | ✓ |
| HER-10 | Cao Lỗ — Tên đồng (200%, xuyên khiên) | Kéo dây căng kẽo kẹt dài → bật nặng → tên đồng rít → khiên vỡ | D-HVY | |
| HER-11 | An Dương Vương — Nỏ thần (xuyên 2 hàng) | Nỏ lớn bật + tên xuyên 2 lần va | — | |
| HER-12 | An Dương Vương — Móng rùa vàng (hạ tức thì) | Gõ mai rùa + chuông đồng lớn + nỏ thần → im 0.3 s | D-HVY | |
| HER-13 | Chử Đồng Tử — Gậy thần (hồi 35% một người) | Gậy tre chạm đất + nước giọt + đàn bầu một nốt luyến lên | — | ✓ |
| HER-14 | Chử Đồng Tử — Nón phép (giải hiệu ứng, chắn đòn cả đội) | Nón lá xoay vút + chuông gió + vòm chắn (STA-13 + STA-14 kèm theo) | D-HVY | |
| HER-15 | Âu Cơ — Bọc trăm trứng (hồi 15% cả đội) | Nhiều vỏ trứng nứt nhẹ + giọng nữ ngân ngắn + gió | — | |
| HER-16 | Âu Cơ — Mẹ Tiên (hồi sinh) | Giọng nữ ngân dài + cánh chim lạc vỗ + cồng nhẹ | D-HVY | |

- Prompt HER-06: `massive bamboo stalks being ripped out and cracking, sweeping bamboo whoosh, ending with a huge bronze drum hit, ancient heroic, acoustic, 2.5 seconds, no synths`
- Prompt HER-13: `wooden staff tapping earth, gentle water droplets, single Vietnamese monochord đàn bầu note sliding upward, healing, acoustic, 1.2 seconds`

## 9. Hiệu ứng trạng thái (STA-)
Tất cả INK. Apply rõ hơn expire. Bỏng tick nhỏ để không gây mệt.

| ID | Trigger | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | W1 |
|---|---|---|---|---|---|---|
| STA-01 | Khiên: dựng | Khiên mây/đồng đặt xuống "bộp" vang ngắn | −10..−8 | 2 RR | 3 | ✓ |
| STA-02 | Khiên: vỡ (hết lượng chặn) | Khiên tre/mây vỡ "rắc" | −8..−6 | 2 RR | 2 | ✓ |
| STA-03 | Khiên: hết hạn | Khiên nhấc ra, ngân tắt | −14..−12 | 1 | 4 | ✓ |
| STA-04 | Khiêu khích: áp | Trống da gõ dồn 2 tiếng (thách) | −10..−8 | 1 | 3 | ✓ |
| STA-05 | Khiêu khích: hết | Trống tắt một tiếng nhỏ | −14..−12 | 1 | 4 | ✓ |
| STA-06 | Choáng: áp | Mõ gõ vang + chuông nhỏ xoay vòng (khớp "vòng sao quay") | −10..−8 | 1 | 3 | ✓ |
| STA-07 | Choáng: tỉnh lại | Lắc đầu: vải phất + mõ nhẹ | −14..−12 | 1 | 4 | ✓ |
| STA-08 | Bỏng: áp | Lửa bén "phụt" | −10..−8 | 2 RR | 3 | ✓ |
| STA-09 | Bỏng: tick đầu lượt | Lửa xèo ngắn | −14..−12 | 3 RR ±3% | 4 | ✓ |
| STA-10 | Bỏng: hết | Lửa tắt xì khói | −14..−12 | 1 | 4 | ✓ |
| STA-11 | Yếu: áp | Vũ khí gỗ/đồng gãy "rắc" khô | −10..−8 | 2 RR | 3 | ✓ |
| STA-12 | Yếu: hết | Vũ khí ráp lại "cạch" | −14..−12 | 1 | 4 | ✓ |
| STA-13 | Giải hiệu ứng xấu | Gió quét + chuông trong | −10..−8 | 1 | 3 | |
| STA-14 | Chắn đòn (Nón phép) kích hoạt | Đòn dội vào vòm nón "bùng" mềm | −10..−8 | 2 RR | 2 | |
| STA-15 | Mê hồn: áp (tướng quay sang đánh đồng đội) | Giọng nữ ngân luyến + chuông đồng lắc chậm | −8..−6 | 1 | 2 | |
| STA-16 | Mê hồn: hết | Chuông dừng đột ngột + hít thở mạnh | −12..−10 | 1 | 3 | |

- Buff "Hack chỉ số" là kỹ năng Hệ thống (SSK-03): hiệu ứng trên tướng không có âm Light — chỉ có lúc Hệ thống bấm.

## 10. Tiến triển — Khí Vận, cấp, di vật (PRG-)

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| PRG-01 | Khí Vận tụ lại (sợi vàng bốc lên) | INK | Gió ấm + chuông đồng nhỏ rải đi lên (lúa xào xạc) | −10..−8 | 1 + 3 RR chuông | 3 | — | ✓ |
| PRG-02 | Khí Vận bị Hệ thống hút → cyan | LIGHT | Sweep hút đi lên + motif Hệ thống + ping (= sting Light của STG-02 đoạn 2) | −8..−6 | 1 | 2 | D-SYS | ✓ |
| PRG-03 | Kinh nghiệm cộng (thanh chạy) | INK | Hạt lúa rơi rào rào nhẹ (lặp theo độ dài thanh) | −16..−14 | 1 loop | 4 | — | ✓ |
| PRG-04 | Tướng lên cấp | INK | Chiêng nhỏ + phách dồn, hơi Xuân | −8..−6 | 1 | 2 | — | ✓ |
| PRG-05 | Tướng chạm trần cấp Ký chủ | LIGHT | "Khoá": click ổ khoá điện tử + buzz ngắn (đây là luật của Hệ thống) | −10..−8 | 1 | 2 | D-SYS | ✓ |
| PRG-06 | Ký chủ lên cấp | LIGHT | Level-up chiptune 1.5 s (Ký chủ mạnh lên nhờ Hệ thống) | −8..−6 | 1 | 2 | D-SYS | ✓ |
| PRG-07 | Tìm thấy di vật | INK | Vải bọc mở + đồng va + cồng nhỏ ngân | −8..−6 | 1 | 2 | — | ✓ |
| PRG-08 | Nâng bậc di vật | INK | Rèn đồng: búa gõ 3 nhát + chuông ngân | −8..−6 | 1 | 2 | — | ✓ |

- PRG-01 → PRG-02 phát nối tiếp, không chồng (direction.md §1); PRG-02 bắt đầu khi PRG-01 đã tắt hoặc sau cồng kết STG-02.
- Tướng lên cấp = INK; Ký chủ lên cấp và trần cấp = LIGHT (vì do Hệ thống cấp/khoá).

## 11. Triệu hồi (SUM-)
Nối với STG-01 (direction.md §2.2). Không hạng hiếm → một luồng duy nhất + biến thể troll tuỳ chọn.

| ID | Trigger | Lớp | Mô tả & nguồn | Vol | Biến thể | Ưu tiên | Duck | W1 |
|---|---|---|---|---|---|---|---|---|
| SUM-01 | Bấm nút triệu hồi | LIGHT | Click xác nhận điện tử nặng + sub "thump" | −8..−6 | 1 | 1 | D-SUM | ✓ |
| SUM-02 | Pha neon (dài theo hoạt ảnh) | LIGHT | Lách cách quay số gacha + riser (bổ sung cho STG-01 đoạn 1) | −8..−6 | 1 loop | 1 | D-SUM | ✓ |
| SUM-03 | Glitch bùng theo hoạt ảnh | LIGHT | Glitch stutter đồng bộ khung hình | −12..−9 | 4 RR | 2 | — | ✓ |
| SUM-04 | Neon rút | LIGHT | Tắt toàn bộ SFX_SYS + MUS, im 0.3–0.5 s (event điều khiển) | — | — | 1 | D-SUM | ✓ |
| SUM-05 | **"CỘP" khuôn gỗ** | INK | Khuôn gỗ lớn đập xuống giấy: gỗ dày + thân trầm, đuôi ngắn ≤ 0.8 s | −4..−2 | 1 | 1 | D-SUM | ✓ |
| SUM-06 | Mực in loang (anh linh hiện) | INK | Mực thấm giấy, sột nhẹ | −14..−12 | 1 | 2 | — | ✓ |
| SUM-07 | Motif anh linh (nhạc, MUS) | INK | Motif riêng mỗi vị (direction.md §2.2); W1: motif Văn Lang chung + Thánh Gióng | — | 8 (1/vị) | 1 | — | ✓ |
| SUM-08 | Troll: gà Đông Hồ được "in" | INK | "Cộp" (dùng lại SUM-05, vol −3 dB) + gà trống gáy thật, hơi ngắc ngứ | −6..−4 | 1 | 1 | — | |
| SUM-09 | Troll: Hệ thống "sửa lỗi" | LIGHT | Glitch dài + tiếng tua lại (rewind) điện tử + SYS-01 chữ "Nhầm file" | −10..−8 | 1 | 1 | D-SYS | |
| SUM-10 | Bỏ qua/tua nhanh triệu hồi | LIGHT | Click nhanh; nhảy thẳng tới SUM-05 | −10 | 1 | 2 | — | |

- Troll: SUM-01→02→03→04→**SUM-08**→**SUM-09**→04 (im lần 2)→05→06→07. Gà là Mực nguyên vẹn (Light không xử lý tiếng gà — chỉ cắt sau đó). Motif anh linh sau troll vẫn trang nghiêm đầy đủ. Tần suất troll: tuning knob (gợi ý ≤ 1/5 lần, không bao giờ ở lần triệu hồi đầu tiên).
- Prompt SUM-05: `single heavy wooden woodblock printing stamp slamming onto thick paper, deep woody thud, very short tail, close mic, dry, no reverb`
- Prompt SUM-08: `rooster crowing, slightly hesitant and short, natural farm recording, no music`

---

## 12. Tổng số event
| Nhóm | Tổng | W1 |
|---|---|---|
| UI | 11 | 9 |
| SYS | 10 | 7 |
| MAP | 13 | 8 |
| AMB | 15 | 5 |
| CMB | 29 | 24 |
| SSK | 10 | 9 |
| LK | 4 | 3 |
| HER | 16 | 5 |
| STA | 16 | 12 |
| PRG | 8 | 8 |
| SUM | 10 | 7 |
| **Cộng** | **142** | **97** |

## 13. Câu hỏi mở / chờ xác nhận
1. Roster anh linh trong prototype đợt 1 (hiện giả định: Thánh Gióng đủ kỹ năng + tuyệt chiêu; Sơn Tinh, Cao Lỗ, Chử Đồng Tử chỉ kỹ năng).
2. Chí mạng: combat spec chưa có — CMB-21 để dự phòng.
3. Quái đợt 1 có gây Bỏng/Yếu/Choáng không? Nếu không, STA-06..12 lùi sang sau (W1 giảm 7).
4. Hook cho lập trình viên (không phải code): đổi lượt, lộ ý đồ (theo loại), vạch đếm chiêu lớn, % sát thương (cho Vol CMB-19), áp/hết hiệu ứng, Linh khí thay đổi, năng lượng Hệ thống thay đổi, ký tự Hệ thống hiện ra, các pha triệu hồi, Khí Vận tụ/hút, lên cấp/chạm trần, địa hình dưới chân.
