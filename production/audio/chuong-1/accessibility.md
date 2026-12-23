# Audio Accessibility — "Hệ Thống Lắm Mồm" (Chương 1)

- Trạng thái: DRAFT v0.1 — chờ duyệt
- Căn cứ: `production/audio/chuong-1/sfx-spec.md`, `direction.md`, `design/art/art-bible.md` §4 (Color System, An toàn cho người mù màu), `design/quick-specs/combat.md`
- Nguyên tắc: **không có thông tin gameplay nào chỉ nằm trong âm thanh.** Người chơi tắt tiếng (rất phổ biến trên mobile) vẫn chơi được trọn vẹn. Âm thanh là lớp củng cố, không phải kênh duy nhất.
- Ghi chú: `design/accessibility-requirements.md` (chuẩn chung của dự án) chưa tồn tại — các mục ở đây nên được gộp vào đó khi tài liệu ấy được lập.

---

## 1. Sự kiện mang thông tin gameplay → fallback hình ảnh
Trạng thái: **OK** = Art Bible đã định nghĩa fallback; **BLOCKING** = chưa có fallback hình ảnh nào được định nghĩa (cần art/UX bổ sung trước khi chốt prototype); **CẦN XÁC NHẬN** = có nhưng chưa đủ rõ.

| Event | Thông tin | Fallback hình ảnh | Trạng thái |
|---|---|---|---|
| CMB-19 Trúng đòn | Mất máu, bao nhiêu | Đỏ son + số + vệt chém răng cưa + dấu trừ (§4) | OK |
| CMB-22 Nhận hồi máu, HER-13/15 | Hồi máu | Xanh lục + dấu cộng + vòng tròn lan (§4) | OK |
| STA-01 Khiên dựng / CMB-20 đòn vào khiên | Có khiên, đòn bị chặn | Xanh chàm + viền khiên tròn quanh ô (§4) | OK (dựng). Đòn bị chặn: CẦN XÁC NHẬN — số "0"/"chặn" hiển thị thế nào |
| STA-02 Khiên vỡ / STA-03 hết hạn | Mất khiên | Viền khiên biến mất | CẦN XÁC NHẬN — cần hoạt ảnh vỡ phân biệt "vỡ" với "hết hạn" |
| CMB-07 Ý đồ Đánh | Địch sẽ đánh | Mũi giáo đỏ son trên đầu (§4) | OK |
| CMB-08 Ý đồ Phòng thủ | Địch sẽ thủ | Khiên tròn chàm (§4) | OK |
| CMB-09/10 Chiêu lớn + vạch đếm | Địch gồng chiêu lớn, còn mấy lượt | Vòng xoáy vàng nghệ có vạch đếm (§4) | OK |
| SSK-01 Quét dữ liệu | Mục tiêu + sát thương địch | Mục tiêu và số bằng cyan (§4) | OK |
| STA-06/07 Choáng | Mất lượt | Vòng sao quay (§4) | OK |
| STA-08/09/10 Bỏng | Mất máu mỗi lượt | Ngọn lửa đỏ (§4) + số đỏ khi tick | OK |
| STA-11/12 Yếu | Giảm sức đánh | Vũ khí gãy màu đen (§4) | OK |
| STA-04/05 **Khiêu khích** | Đòn gần của địch buộc nhắm vào tướng này | **Không có biểu tượng trong Art Bible** | **BLOCKING** |
| STA-15/16 + CMB-11 **Mê hồn** (Hồ Tinh) | Tướng sẽ đánh đồng đội | **Không có biểu tượng** | **BLOCKING** (chỉ khi làm boss — không chặn đợt 1) |
| CMB-26 **Phản sát thương** (Long thân) | Đòn đánh bị phản | **Không định nghĩa** | **BLOCKING** (chưa trong đợt 1) |
| STA-14 Chắn đòn (Nón phép) / STA-13 Giải hiệu ứng | Đòn bị chắn / hiệu ứng xấu bị xoá | Không định nghĩa (icon hiệu ứng biến mất là ngầm định) | CẦN XÁC NHẬN (sau) |
| CMB-21 Chí mạng (dự phòng) | Đòn mạnh bất thường | Không định nghĩa | BLOCKING nếu cơ chế chí mạng được thêm |
| CMB-02/03 Lượt người / lượt địch bắt đầu | Đến lượt ai | **Không có băng rôn/chỉ báo lượt trong Art Bible** | **BLOCKING** |
| LK-01/02/03 Linh khí +/−/**không đủ** | Còn bao nhiêu Linh khí, kỹ năng có dùng được không | Thanh/số Linh khí ngầm định trong HUD nhưng **chưa định nghĩa trạng thái "không đủ"** (nút xám? rung?) | **BLOCKING** (trạng thái "không đủ") |
| SSK-05/06/07 Năng lượng Hệ thống +/không đủ | Năng lượng Hệ thống | Cyan trên bảng Hệ thống (§4); **trạng thái "không đủ" chưa định nghĩa** | **BLOCKING** (trạng thái "không đủ") |
| SSK-08/09/10, SYS-04/05/06 Nhiệm vụ | Giao/xong/thất bại | Văn bản Hệ thống (cyan) — đã là chữ | OK |
| UI-08 Thao tác không hợp lệ | Thả sai ô | Không định nghĩa | CẦN XÁC NHẬN (đề xuất: tướng bật về chỗ cũ + viền đỏ son nháy) |
| CMB-23/24/25 Gục | Ai đã gục | Ngầm định (hoạt ảnh gục/ảnh mờ) — Art Bible chưa nêu | CẦN XÁC NHẬN |
| MAP-09 **Quái lang thang phát hiện Ký chủ** | Đang bị đuổi | **Không định nghĩa** (quái có thể ở rìa/ngoài màn hình) | **BLOCKING** |
| MAP-10 Chạm quái → vào trận | Sắp vào trận | Chuyển cảnh cuộn tranh (MAP-11) | OK |
| PRG-01/02 Khí Vận tụ / bị hút | Nhận Khí Vận, nộp cho Hệ thống | Sợi vàng nghệ → cyan, bộ đếm trên bảng Hệ thống (§4) | OK |
| PRG-04/05/06 Lên cấp / chạm trần | Cấp tăng / bị khoá | Ngầm định trên UI; trạng thái "chạm trần" chưa có ký hiệu | CẦN XÁC NHẬN (đề xuất: biểu tượng khoá cyan cạnh cấp) |
| SYS-01 Blip chữ | Hệ thống đang nói | Chữ hiện trên bảng — vốn đã là phụ đề | OK |

**Tổng BLOCKING:** 7 mục (3 ảnh hưởng đợt 1: chỉ báo lượt, trạng thái "không đủ" Linh khí/Năng lượng Hệ thống, quái phát hiện Ký chủ; thêm Khiêu khích nếu Sơn Tinh/Lạc Long Quân có trong đợt 1). Chủ sở hữu: art-director (biểu tượng) + ux-designer (HUD). Sound không tự giải được.

Ghi chú mù màu (Art Bible §4): mọi fallback trên đều phải có **hình dạng** chứ không chỉ màu — đặc biệt cặp đỏ son/lục (sát thương/hồi máu) và cyan/chàm (Hệ thống/khiên). Các biểu tượng mới (Khiêu khích, Mê hồn, chỉ báo lượt, "không đủ") phải tuân theo luật này.

---

## 2. Phụ đề / chú thích âm thanh
- Hệ thống: đã là chữ → không cần phụ đề thêm. Đảm bảo chữ không biến mất trước khi đọc xong (cho phép chạm để qua, không tự qua quá nhanh — tốc độ chữ chỉnh được).
- NPC: chữ (UI-11) → không cần thêm.
- Chú thích âm thanh ("[tiếng cáo kêu xa]", "[tiếng trống trận]"): **khuyến nghị cho cảnh cốt truyện** (Hồ Tây, Thiên Đạo, giặc đến Phù Đổng) khi âm thanh mang ý nghĩa truyện. Không cần cho đợt 1. Bật/tắt trong cài đặt, mặc định tắt.
- Thiên Đạo: Hệ thống im lặng là chi tiết truyện → nếu bật chú thích, hiện "[im lặng]" / "[âm thanh đóng băng]".

---

## 3. Rủi ro âm thanh đột ngột / to / tần số cao

| Nguồn | Rủi ro | Giảm thiểu (mặc định) | Khi bật "Giảm âm đột ngột" |
|---|---|---|---|
| SYS-08, SUM-03, SUM-09 Glitch/stutter | Nhiễu dải rộng, tần số cao, khó chịu với người nhạy cảm âm thanh, đau tai khi đeo tai nghe | Low-pass 10 kHz; độ dài ≤ 300 ms; không lặp > 3 lần liền; vol ≤ −9 dB | Thay bằng sine sweep mềm (xem "Giảm nhiễu glitch") |
| SUM-04 → SUM-05 Im lặng → "CỘP" | Giật mình (đây là chủ đích kịch tính) | Đỉnh ≤ −2 dB so bus, đuôi ≤ 0.8 s, không có transient > 3 dB trên mức stings khác | Giảm 6 dB, làm mềm attack 10 ms |
| MAP-10 Trống đồng vào trận | Giật mình, đặc biệt lúc đang thong thả trên map | Như trên | Giảm 6 dB |
| CMB-27, HER-* tuyệt chiêu, STG-* cồng | Cồng ngân dài nhiều năng lượng trung–cao | Cắt đuôi ≤ 2.5 s; limiter trên MUS và SFX_INK | Giảm 4 dB |
| SYS-01 Blip chữ | Beep cao lặp liên tục gây mệt (chuỗi dài) | Fundamental ≤ 1 kHz, harmonic chủ yếu ≤ 4 kHz; tối đa 1 blip/45 ms; vol ≤ −10 dB | — (có tuỳ chọn riêng, §4) |
| SSK-07, LK-03 Buzz lỗi | Âm báo lỗi lặp khi người chơi bấm nhiều | Cooldown 400 ms, không phát chồng | — |
| STA-09 Bỏng tick | Lặp nhiều mỗi lượt | Nhỏ (−14 dB), tối đa 2 tick cùng lúc | — |
| Toàn bộ | Mobile không có giới hạn âm lượng hệ thống khi đeo tai nghe | Mix tổng ≈ −16 LUFS; true peak ≤ −1 dBTP; không âm sine liên tục > 8 kHz | — |

- Không âm thanh nào nhấp nháy theo nhịp > 3 Hz đồng thời với hiệu ứng nhấp nháy hình ảnh (glitch hình ảnh thuộc phần photosensitivity của art — ngoài phạm vi audio, nhưng SUM-03 phải dừng khi tắt hiệu ứng nhấp nháy).

---

## 4. Cài đặt âm thanh (đề xuất)

| Cài đặt | Loại | Mặc định | Ghi chú |
|---|---|---|---|
| Âm lượng tổng | Thanh trượt 0–100 | 80 | |
| Nhạc (MUS) | Thanh trượt | 70 | |
| Âm thanh thế giới (SFX_INK) | Thanh trượt | 80 | |
| Hệ thống (SFX_SYS: blip, bíp, glitch) | Thanh trượt | 80 | Tách riêng để người chơi giảm tiếng Hệ thống mà không mất tiếng chiến đấu |
| Môi trường (AMB) | Thanh trượt | 70 | |
| **Giảm nhiễu glitch** | Bật/tắt | Tắt | Thay mọi glitch/stutter/bitcrush bằng sine sweep mềm, low-pass 6 kHz. Không đổi lớp (vẫn là Light) |
| **Giảm âm đột ngột** | Bật/tắt | Tắt | Áp mục §3 cột cuối: cộp, trống vào trận, cồng nhỏ hơn và mềm attack |
| Blip chữ Hệ thống | Mỗi ký tự / mỗi từ / Tắt | Mỗi ký tự | "Mỗi từ" giảm ~80% số blip |
| Tốc độ chữ | Chậm / Vừa / Nhanh / Tức thì | Vừa | Blip tuân luật giới hạn 45 ms |
| Âm thanh đơn kênh (mono) | Bật/tắt | Tắt | Cho người nghe một tai / tai nghe một bên; ambience pan ngẫu nhiên gộp về giữa |
| Tắt tiếng khi ẩn tab/ứng dụng | Bật/tắt | Bật | Web: theo sự kiện visibility |
| Chú thích âm thanh (cảnh truyện) | Bật/tắt | Tắt | Sau đợt 1 |
| Rung (chỉ Android/trình duyệt hỗ trợ) | Bật/tắt | Tắt | Rung ngắn cho SUM-05, MAP-10, ý đồ chiêu lớn — lớp củng cố, không thay fallback hình ảnh |

- Cài đặt lưu cục bộ (localStorage), áp dụng ngay không cần tải lại.
- Đợt 1 tối thiểu: 4 thanh trượt (Tổng, Nhạc, SFX gộp INK+SYS, Môi trường) + "Giảm nhiễu glitch" + "Blip chữ". Phần còn lại sau.

---

## 5. Kiểm thử (đề xuất)
- Chơi trọn một trận và một lượt map ở **tắt tiếng hoàn toàn**: mọi quyết định phải đưa ra được chỉ từ hình ảnh.
- Chạy lại với trình giả lập mù màu (Art Bible §4) trên các biểu tượng mới.
- Nghe trên loa điện thoại + tai nghe ở âm lượng tối đa: không âm nào gây khó chịu (đặc biệt chuỗi triệu hồi và chuỗi chữ Hệ thống dài).
