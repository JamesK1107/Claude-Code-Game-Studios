# Audio Direction + BGM — "Hệ Thống Lắm Mồm" (Chương 1)

- Trạng thái: v0.2 — người dùng đã duyệt Bước 1 (2026-12-23); tài liệu này đóng vai trò sound bible tạm
- Người soạn: sound-designer (kiêm vai audio-director bước 1, team.size individual)
- Căn cứ: game brief (bản tóm tắt từ điều phối), Art Bible `design/art/art-bible.md` (đã khoá: Mực vs Ánh sáng, mood theo trạng thái, "cộp" khuôn gỗ khi triệu hồi)
- Ngày: 2026-12-23

---

## 1. Sonic Identity

### Quy tắc một dòng
**Văn Lang nghe bằng tay người — tre, đồng, đá, da, hơi thở; Hệ thống nghe bằng điện — synth, chiptune, glitch. Hai lớp được nối tiếp, ngắt nhau, nhường nhau — không bao giờ hoà vào cùng một khối âm.**

### Lớp MỰC (Ink) — mọi thứ thuộc Văn Lang
- Chất liệu: nhạc cụ mộc, thu thật hoặc sample mộc; không pad điện tử, không sidechain, không beat điện tử, không reverb "điện ảnh" dài lấp lánh.
- Không gian: phòng/núi/sông tự nhiên; reverb ngắn–vừa (tail ≤ 1.8 s, trừ Tản Viên và Hồ Tây ≤ 3 s).
- Thang âm: ngũ cung Việt (xem mục 2.0). Không dùng hoà âm chức năng phương Tây (I–IV–V) làm xương sống.
- Phẳng, thủ công: hơi lệch nhịp nhẹ, tiếng gõ có "gỗ", được phép nghe thấy tiếng thở/tiếng ngón — giống nét khắc Đông Hồ không hoàn hảo.

### Lớp ÁNH SÁNG (Light) — chỉ Hệ thống
- Chất liệu: synth (saw/square/FM), chiptune 8-bit, bitcrush, glitch/stutter, tiếng thông báo điện thoại, tiếng quạt máy tính/hum, "ping" UI.
- Hoà âm: hệ 12 bình quân, hợp âm trưởng/thứ hiện đại, kể cả hợp âm 7/9 "lofi văn phòng" — cố ý **lạc điệu** so với ngũ cung Văn Lang để tai người chơi nhận ra "đây là thứ ngoại lai".
- Âm sắc hẹp, sạch, khô (gần như không reverb) — như phát qua loa điện thoại.

### Ranh giới — được phép / cấm
| Được phép | Cấm |
|---|---|
| Nối tiếp: nhạc Mực kết thúc → sting Hệ thống vang sau | Synth pad/bass đệm dưới giai điệu Mực |
| Ngắt: Hệ thống cắt cứng (hard cut / mute) nhạc Mực để chen lời (gag) | Xử lý âm Mực bằng hiệu ứng Light (bitcrush trống đồng, glitch tiếng sáo, tape-stop nhạc làng) |
| Nhường: nhạc Mực duck khi Hệ thống "nói" (mục 3) | Nhạc cụ Mực xuất hiện trong nhạc/sting Hệ thống (không có "chiptune đàn bầu") |
| Hai lớp phát trên hai bus khác nhau, không cùng giai điệu | Remix "EDM trống đồng", trap beat dưới cồng chiêng |

- Quy tắc ngắn gọn cho người làm: **Hệ thống được dừng Mực, không được chạm vào Mực.**
- Hệ quả tôn trọng: anh linh (Thánh Gióng, Sơn Tinh…) không bao giờ có lớp Light trong motif của mình — khớp Art Bible Nguyên tắc 2 (neon không đè lên anh linh).

### Khoảnh khắc phá lệ duy nhất — Thiên Đạo
- Chỉ ở đây Light được **chạm vào** Mực: nhạc cụ Mực bị đóng băng (spectral freeze), kéo giãn (paulstretch), đảo ngược, rè nhẹ; một nốt sáo/đàn đá treo lơ lửng không tắt; synth sine lạnh rò vào bên dưới như ánh sáng thấm qua giấy.
- Không thang âm, không nhịp: cluster, quãng tritone, im lặng dài.
- Hiếm: chỉ dùng cho cảnh cốt truyện Thiên Đạo đã được đánh dấu. Không tái dùng làm hiệu ứng hài, không dùng cho boss thường.

---

## 2. BGM

### 2.0 Quy ước chung
- **Motif Văn Lang (motif chính):** 5 nốt, điệu Bắc, mở bằng quãng 4 đi lên (ví dụ Sol–Đô–Rê–Đô–La). Xuất hiện biến tấu trong menu, Phong Châu, chiến thắng. Là "sợi chỉ" nối các vùng.
- **Motif Hệ thống:** 3 nốt chiptune, hợp âm trưởng 7 "ting-ting-ting" kiểu thông báo. Chỉ dùng trong sting Light.
- **Thang âm gợi ý (ngũ cung Việt, gọi theo "điệu/hơi"):**
  - Điệu Bắc / hơi Xuân — sáng, vui, mở (dạng Đô–Rê–Fa–Sol–La). Dùng cho map, làng, lễ hội.
  - Điệu Nam / hơi Ai — buồn nhẹ, mềm (dạng Đô–Mi♭–Fa–Sol–Si♭, có nốt nhấn/luyến). Dùng cho thất bại, sông nước đêm.
  - Hơi Oán — u uất, có nốt rung/nhấn lệch cao độ (Mi♭ và Si♭ nhấn non/già). Dùng cho Hồ Tinh, Hồ Tây.
  - Không thang âm — chỉ Thiên Đạo.
- **Chiều dài loop:** map 90–120 s; chiến đấu 60–90 s; menu 60–75 s; sting 2–8 s (không loop). Loop phải seamless (đặt điểm loop đúng ô nhịp, không fade).
- **Định dạng (web):** xuất 48 kHz WAV master; bản phát hành `.ogg` (Opus/Vorbis) + `.m4a` (AAC) cho Safari/iOS. Stems cùng độ dài, cùng điểm bắt đầu.
- **Chuyển cảnh mặc định:** crossfade 1.5 s, lượng tử hoá vào đầu ô nhịp kế tiếp (nếu engine hỗ trợ); sting luôn cắt BGM rồi BGM mới vào sau sting.

### 2.1 Bảng tổng hợp
| ID | Tên | Trạng thái | BPM | Thang | Loop | Stems | Prototype |
|---|---|---|---|---|---|---|---|
| BGM-01 | Bếp Lửa Nhà Sàn | Menu / nghỉ | 72 | Bắc | 60–75 s | không | **Đợt 1 (tuỳ chọn)** |
| BGM-02 | Rừng Tre Gió Thổi | Map Rừng tre | 88 | Bắc | 100–120 s | 2 | **Đợt 1** |
| BGM-03 | Làng Gióng | Map Phù Đổng (biến tấu BGM-02) | 92 | Bắc | 100–120 s | 2 | Sau |
| BGM-04 | Kinh Đô Phong Châu | Map hub | 80 | Bắc → Xuân | 100–120 s | 2 | **Đợt 1** |
| BGM-05 | Thuyền Trên Sông Cái | Map Sông nước | 76 (6/8) | Nam/Ai nhẹ | 100–120 s | 2 | Sau |
| BGM-06 | Núi Tản Mây Phủ | Map Núi Tản Viên | 66 | Bắc (trầm) | 100–120 s | 2 | Sau |
| BGM-07 | Sương Hồ Tây | Map Hồ Tây (lớp thấp của BGM-09) | 60 | Oán | 100–120 s | 2 | Sau |
| BGM-08 | Trống Trận Văn Lang | Chiến đấu thường | 112 | Bắc | 64–80 s | 4 | **Đợt 1** |
| BGM-09 | Hồ Tinh Mê Hoặc | Boss Hồ Tinh | 96 | Oán | 80–90 s | 4 + phase | Sau |
| STG-01 | Triệu Hồi | Sting triệu hồi | tự do → 70 | Light → Bắc | 6–8 s | 3 đoạn | **Đợt 1** |
| STG-02 | Hội Làng | Sting chiến thắng | 120 | Xuân | 5–7 s + loop kết quả 30 s | — | **Đợt 1** |
| STG-03 | Xịt Keo | Sting thất bại | tự do | Ai nhẹ | 3–4 s + loop 20 s | — | **Đợt 1** |
| BGM-10 | Thiên Đạo | Cảnh cốt truyện | không nhịp | không thang | 60–90 s (drone) | 2 | Sau |
| BGM-11 | Màn Hình Hệ Thống | (TUỲ CHỌN — chờ xác nhận có màn này) | 100 | 12-TET trưởng | 45–60 s | không | Sau |

**Chia sẻ theme giữa 6 vùng:**
- Rừng tre + Phù Đổng: chung theme "Đồng quê" — BGM-02 (bản rừng: sáo, ống tre, mõ) / BGM-03 (bản làng: thêm cồng chiêng, khèn, cài motif Gióng ở câu B).
- Hồ Tây map + boss Hồ Tinh: chung theme — BGM-07 là lớp thấp/chậm của BGM-09.
- Phong Châu, Sông nước, Tản Viên: theme riêng (mỗi vùng có anh linh/huyền thoại riêng: Hùng Vương, Chử Đồng Tử, Sơn Tinh) nhưng cài motif Văn Lang.
- → 4 sáng tác vùng thực sự cho 6 vùng.

### 2.2 Chi tiết từng track

#### BGM-01 Bếp Lửa Nhà Sàn — Menu / nghỉ
- Mục đích: an toàn, ấm, "về nhà" giữa các phiên 15–20 phút.
- Mood: ấm, chậm, bếp lửa nhà sàn đêm.
- 72 BPM, điệu Bắc, nhịp 4/4 thả lỏng.
- Nhạc cụ: sáo trúc (giai điệu motif Văn Lang chậm), đàn đá (vài nốt rải), mõ gỗ nhẹ, tiếng lửa tí tách (ambience riêng bus, không nướng vào nhạc).
- Stems: không.
- Chuyển: vào từ mọi màn bằng fade 2 s; ra bằng fade 1 s.
- Ghi chú web: trình duyệt chặn autoplay → menu cần một cú chạm "Bắt đầu" trước khi phát nhạc.
- Prompt: `Warm, gentle Vietnamese folk lullaby for a game menu, 72 BPM, Vietnamese bamboo flute (sáo trúc) melody, soft stone lithophone notes, light wooden temple block, intimate hearth atmosphere, acoustic only, no synths, no Chinese erhu or guzheng, seamless loop, instrumental`

#### BGM-02 Rừng Tre Gió Thổi — Map Rừng tre (ĐỢT 1)
- Mục đích: khám phá; vùng đầu tiên, giới thiệu "tai Văn Lang".
- Mood: tò mò, thong thả, hơi tinh nghịch.
- 88 BPM, điệu Bắc, 4/4.
- Nhạc cụ: sáo trúc (giai điệu), ống tre gõ / t'rưng (ostinato), mõ + phách (nhịp), khèn bè (giữ âm nền thay pad), trống đồng gõ mặt nhẹ mỗi 2 ô nhịp.
- Stems: (A) nền — t'rưng, khèn, mõ; (B) giai điệu — sáo. Gần vùng nguy hiểm/kẻ địch: tắt B, giữ A (căng nhẹ). Khi mở hộp thoại dài: giữ A.
- Cấu trúc: A (16 ô) – B (16 ô, giai điệu thứ hai) – A' – cầu 4 ô về đầu.
- Chuyển: vào chiến đấu = cắt khi sting "bắt gặp" (SFX) rồi BGM-08 vào; ra = fade.
- Prompt: `Playful exploratory bamboo forest music, ancient Vietnamese Bronze Age folk style, 88 BPM, major pentatonic, bamboo flute lead, bamboo xylophone (t'rung) ostinato, khene mouth organ drone, wooden clappers, soft bronze drum accents, airy and curious, acoustic only, no synths, no Chinese or Japanese instruments, seamless loop, instrumental`

#### BGM-03 Làng Gióng — Map Phù Đổng (biến tấu BGM-02)
- Mục đích: làng quê của Thánh Gióng; cùng hoà thanh/giai điệu khung với Rừng tre nhưng "có người ở".
- Mood: thong thả, ấm, có nét hào hùng ngầm.
- 92 BPM, điệu Bắc.
- Nhạc cụ: như BGM-02 + cồng chiêng nhỏ, tiếng trống làng; câu B cài motif Gióng (3 nốt đi lên mạnh, trống đồng).
- Stems: (A) nền; (B) giai điệu + motif Gióng.
- Prompt: `Vietnamese ancient village theme, variation of a bamboo forest folk tune, 92 BPM, major pentatonic, bamboo flute, khene, small bronze gongs, village drum, a rising heroic three-note motif on bronze drum, warm and lively, acoustic only, no synths, seamless loop, instrumental`

#### BGM-04 Kinh Đô Phong Châu — Map hub (ĐỢT 1)
- Mục đích: hub, triều đình Hùng Vương; người chơi quay lại nhiều nhất → giai điệu phải dễ nhớ, không gây mệt.
- Mood: trang trọng mà thân thiện, nắng, chợ và cung điện.
- 80 BPM, điệu Bắc chuyển hơi Xuân ở câu B.
- Nhạc cụ: trống đồng (nhịp chủ đạo, tiếng mặt và tang trống), cồng chiêng (dàn nhỏ, chồng nhịp), khèn, sáo trúc, phách tre; câu B: giọng hát vocable (không lời, gợi hát Xoan Phú Thọ — "hà… hừ…").
- Stems: (A) nền — trống, chiêng, khèn; (B) giai điệu + giọng. Trong cung điện/đối thoại với Hùng Vương: tắt B.
- Motif Văn Lang trình bày đầy đủ nhất ở đây.
- Prompt: `Regal yet friendly capital city theme of ancient Vietnam (Văn Lang kingdom, Hùng kings), 80 BPM, major pentatonic, Đông Sơn bronze drum groove, small gong ensemble, khene mouth organ, bamboo flute melody, wordless folk vocal chant inspired by Xoan singing, sunny and dignified, acoustic only, no synths, no Chinese orchestra, seamless loop, instrumental`

#### BGM-05 Thuyền Trên Sông Cái — Map Sông nước
- Mục đích: vùng Chử Đồng Tử; nhịp chèo thuyền.
- Mood: lững lờ, thơ, hơi vương buồn.
- 76 BPM, nhịp 6/8 (nhịp chèo), điệu Nam/hơi Ai nhẹ (không bi).
- Nhạc cụ: đàn bầu (giai điệu — xem mục 4), sáo, tiếng mái chèo/phách gỗ theo phách 1 và 4, đàn đá thưa.
- Stems: (A) nền — nhịp chèo, đàn đá; (B) đàn bầu + sáo.
- Prompt: `Gentle flowing river theme, ancient Vietnamese, 76 BPM in 6/8 rowing rhythm, soft melancholic pentatonic, monochord đàn bầu melody with expressive pitch bends, bamboo flute, wooden oar-like percussion, sparse stone lithophone, calm and poetic, acoustic only, no synths, seamless loop, instrumental`

#### BGM-06 Núi Tản Mây Phủ — Map Núi Tản Viên
- Mục đích: vùng Sơn Tinh; hùng vĩ, cao, gió núi.
- Mood: kính sợ, rộng, chậm.
- 66 BPM, điệu Bắc ở quãng trầm.
- Nhạc cụ: đàn đá (chủ đạo — "đá núi"), trống đồng lớn thưa, cồng trầm ngân dài, khèn trầm, sáo cao xa (vọng).
- Reverb dài hơn (≤ 3 s) — ngoại lệ có chủ đích.
- Stems: (A) đá + trống + cồng; (B) sáo + khèn.
- Prompt: `Majestic sacred mountain theme, ancient Vietnamese Bronze Age, 66 BPM, low pentatonic, stone lithophone lead, deep bronze drum hits, long resonant low gongs, khene drone, distant echoing bamboo flute, misty and awe-inspiring, acoustic only, no synths, no choir, seamless loop, instrumental`

#### BGM-07 Sương Hồ Tây — Map Hồ Tây (lớp thấp của BGM-09)
- Mục đích: báo trước Hồ Tinh; người chơi đi trong sương.
- Mood: kỳ bí, đêm, mê hoặc nhưng chưa nguy hiểm.
- 60 BPM (nửa tốc BGM-09 → chuyển sang boss khớp nhịp), hơi Oán.
- Nhạc cụ: đàn bầu nhấn nhá xa, chuông đồng nhỏ lắc thưa, mõ rất nhẹ, tiếng nước (ambience), giọng nữ ngân không lời rất xa.
- Stems: (A) nền chuông + nước + đàn đá; (B) đàn bầu + giọng.
- Prompt: `Eerie misty lake at night, ancient Vietnamese folklore, nine-tailed fox spirit nearby, 60 BPM, sorrowful pentatonic with bent notes, distant đàn bầu monochord, small bronze bells, faint wordless female vocal, sparse wooden knocks, haunting and seductive, acoustic only, no synths, seamless loop, instrumental`

#### BGM-08 Trống Trận Văn Lang — Chiến đấu thường (ĐỢT 1)
- Mục đích: chiến đấu theo lượt; người chơi đang **suy nghĩ** → căng vừa, không ồn, không đè lời Hệ thống.
- Mood: tập trung, căng vừa, nhịp trống thúc.
- 112 BPM, điệu Bắc, 4/4.
- Stems (4, cùng độ dài):
  - L1 Pulse — trống đồng (mặt + tang), phách: luôn bật.
  - L2 Ostinato — khèn + t'rưng, câu lặp 2 ô: luôn bật.
  - L3 Giai điệu — sáo trúc (về sau có thể thay bằng motif vùng: Rừng tre = sáo, Sông nước = đàn bầu, Tản Viên = đàn đá).
  - L4 Cường độ — cồng chiêng dồn + trống đồng phách đôi.
- Quy tắc adaptive (đổi tại ranh giới lượt, lượng tử vào ô nhịp, fade stem 1 ô):
  - Lượt người chơi: L1+L2+L3.
  - Lượt địch: L1+L2 (bỏ giai điệu → nhường chỗ đọc intent).
  - L4 bật khi: intent địch có đòn mạnh/đánh lan, HOẶC tổng máu đội ≤ 35%, HOẶC còn 1 địch cuối. Tắt khi điều kiện hết.
  - Ngưỡng 35% là tuning knob (data-driven).
- Chuyển: vào sau sting bắt gặp; ra bằng cắt → STG-02/03.
- Prompt: `Focused turn-based battle music, ancient Vietnamese Bronze Age warriors, 112 BPM, major pentatonic, driving Đông Sơn bronze drum pulse, bamboo clappers, khene and bamboo xylophone ostinato, bamboo flute melody, gong ensemble build-up, tense but not overwhelming, leaves space for thinking, acoustic only, no synths, no orchestra, seamless loop, instrumental, provide stems: drums, ostinato, melody, intensity`

#### BGM-09 Hồ Tinh Mê Hoặc — Boss Hồ Tinh
- Mục đích: trận boss cuối chương; kẻ địch quyến rũ, đánh lừa.
- Mood: kỳ quái, bị bỏ bùa, đêm, sương.
- 96 BPM (gấp đôi BGM-07 nửa tốc → chuyển mượt), hơi Oán, có nốt nhấn lệch.
- Stems: L1 trống đồng nghẹt + mõ; L2 đàn bầu ostinato luyến; L3 giọng nữ không lời "dụ dỗ"; L4 cồng chiêng dồn + trống dày.
- Phase: Phase 1 (hoàng tử nổi loạn đứng trước) — L1+L2; Phase 2 (Hồ Tinh lộ mặt) — +L3; HP boss ≤ 30% — +L4. Chuyển phase bằng nhát cồng lớn + 1 ô nhịp im.
- Ghi chú: giọng nữ là giọng Mực (người), không vocoder — dù quỷ quái, Hồ Tinh vẫn thuộc Văn Lang.
- Prompt: `Bewitching boss battle against a nine-tailed fox spirit, ancient Vietnamese folklore, 96 BPM, sorrowful pentatonic with bent unstable notes, muffled bronze drum, wooden temple blocks, đàn bầu monochord ostinato with slides, seductive wordless female vocal, gong ensemble climax, night and mist, eerie and hypnotic, acoustic only, no synths, seamless loop, instrumental, provide stems`

#### STG-01 Triệu Hồi — Sting triệu hồi (ĐỢT 1)
- Mục đích: khoảnh khắc lớn nhất của vòng lặp; mirror Art Bible: neon chiếm ưu thế → neon rút → "cộp" khuôn gỗ in anh linh.
- BGM đang phát: cắt hẳn (không duck) khi bắt đầu.
- 3 đoạn nối tiếp (không chồng):
  1. LIGHT (2–4 s, kéo dài được theo animation): synth riser, tiếng quay số/lách cách gacha chiptune, glitch, sub hum; có thể chen bark Hệ thống.
  2. RÚT (0.3–0.5 s): cắt sạch về im lặng tuyệt đối (khoảng lặng là "neon rút đi").
  3. MỰC (3–4 s): "CỘP" khuôn gỗ (SFX, đầu đoạn) + trống đồng một nhát lớn + cồng ngân; theo sau là motif anh linh 2–4 ô (70 BPM, điệu Bắc, trang nghiêm).
- Motif anh linh (sau, mỗi vị một motif — gợi ý): Thánh Gióng = trống đồng + 3 nốt đi lên; Sơn Tinh = đàn đá trầm; Thạch Sanh = sáo + mõ (giản dị, dũng); Cao Lỗ / An Dương Vương = tiếng nỏ/tre căng + trống; Chử Đồng Tử = đàn bầu; Âu Cơ = giọng nữ ngân; Lạc Long Quân = cồng trầm + tiếng nước. Đợt 1: dùng một motif Văn Lang chung.
- Hạng hiếm (nếu có): đoạn 1 dài hơn, đoạn 3 thêm dàn cồng — chờ xác nhận hệ hạng.
- Prompt (đoạn 1): `Short futuristic gacha summon build-up, neon cyber glitch, chiptune arpeggio, rising synth riser, digital clicks and stutters, sub bass hum, ends abruptly, 3 seconds, no acoustic instruments`
- Prompt (đoạn 3): `Solemn short reveal sting, ancient Vietnamese, single huge bronze drum hit with long resonant gong, then a dignified 4-bar pentatonic bamboo flute motif at 70 BPM, sacred and heroic, acoustic only, 4 seconds, no synths`

#### STG-02 Hội Làng — Chiến thắng (ĐỢT 1)
- Mục đích: vui như hội làng; sau đó Khí Vận vàng chuyển cyan khi Hệ thống hút.
- 120 BPM, hơi Xuân.
- Cấu trúc (nối tiếp, không chồng — giữ luật Mực/Ánh sáng):
  1. Sting Mực 5–7 s: trống hội dồn, cồng chiêng, khèn, sáo — kết bằng nhát cồng.
  2. Ngay sau nhát cồng: sting Light 1–1.5 s "hút" (synth sweep đi lên + motif Hệ thống 3 nốt + ping) — trùng animation vàng → cyan. Là SFX bus System, không phải nhạc.
  3. Loop màn kết quả 30 s: bản nhẹ của Hội Làng (khèn + mõ + sáo), Mực thuần.
- Prompt (đoạn 1): `Joyful Vietnamese village festival victory fanfare, ancient Bronze Age, 120 BPM, bright major pentatonic, festive bronze drums, gong ensemble, khene, bamboo flute flourish, ends on a big gong hit, acoustic only, 6 seconds, no synths`
- Prompt (đoạn 3): `Light cheerful village festival loop for a results screen, ancient Vietnamese, 120 BPM, khene, bamboo flute, wooden clappers, relaxed and happy, acoustic only, seamless 30 second loop`

#### STG-03 Xịt Keo — Thất bại (ĐỢT 1)
- Mục đích: xì hơi, không bi kịch; mở chỗ cho Hệ thống mỉa mai.
- Mood: hụt hẫng, hơi buồn cười.
- Nhịp tự do, hơi Ai nhẹ.
- Cấu trúc: 3–4 s — sáo trúc 3 nốt đi xuống, nốt cuối luyến tụt (như hụt hơi) + một tiếng mõ đơn → im 1 s (chỗ cho bark Hệ thống) → loop 20 s nhẹ (sáo + đàn đá thưa) cho màn thử lại.
- Cấm: dây/choir bi thương, trống tang lễ.
- Prompt: `Short deflated defeat sting, ancient Vietnamese folk, bamboo flute playing three descending notes with the last note sagging flat, single wooden block knock, slightly comical not tragic, acoustic only, 3 seconds, no synths`

#### BGM-10 Thiên Đạo — Cảnh cốt truyện (phá lệ duy nhất)
- Mục đích: "có gì đó sai"; bí ẩn dài hạn.
- Mood: lạnh, đóng băng.
- Không nhịp, không thang; drone 60–90 s.
- Chất liệu: một nốt sáo/đàn đá thật bị spectral-freeze treo mãi; cồng đảo ngược; tiếng giấy sột soạt kéo giãn; dưới cùng sine lạnh rất nhỏ + tiếng rè điện thấp — Light rò vào Mực.
- Stems: (A) Mực bị đóng băng; (B) Light rò (tăng dần theo cảnh).
- Vào: cắt mọi nhạc → 1–2 s im tuyệt đối → drone vào. Hệ thống trong cảnh này **không** phát tiếng bíp vui (nó cũng "sợ").
- Prompt: `Cold frozen ambient drone, something is deeply wrong, a single acoustic bamboo flute note spectrally frozen and stretched, reversed bronze gong, stretched paper rustle, faint cold sine tone and electrical hum leaking underneath, no rhythm, no melody, unsettling, 90 seconds`

#### BGM-11 Màn Hình Hệ Thống — TUỲ CHỌN
- Chỉ làm nếu game có màn Hệ thống riêng (cửa hàng/bảng trạng thái full-screen).
- Lofi chiptune văn phòng, 100 BPM, hợp âm 7 trưởng, khô — lớp Light thuần; vào = cắt Mực, ra = cắt Light.
- Prompt: `Lo-fi chiptune office elevator music, sarcastic AI assistant menu, 100 BPM, major seventh chords, square wave melody, soft bitcrushed beat, dry and clean, seamless loop, no acoustic instruments`

### 2.3 Danh sách Đợt 1 (prototype)
- BGM-02 Rừng tre, BGM-04 Phong Châu, BGM-08 Chiến đấu (đủ 4 stem), STG-01 Triệu hồi (motif chung), STG-02 Chiến thắng, STG-03 Thất bại.
- Tuỳ chọn: BGM-01 Menu (nếu prototype có menu; không thì Phong Châu dùng tạm).
- Còn lại: sau.

---

## 3. Mix Priorities + Adaptive Rules

### Bus
| Bus | Nội dung | Mức tham chiếu |
|---|---|---|
| MUS | BGM, stems, sting Mực | BGM loop ≈ −18 LUFS (tích hợp); sting ≈ −16 LUFS |
| AMB | Ambience vùng (gió tre, nước, lửa) | dưới MUS ~6 dB |
| SFX_INK | Chiến đấu, bước chân, "cộp" | đỉnh ≤ −1 dBTP |
| SFX_SYS | Bíp, ping, glitch, text-blip của Hệ thống | đỉnh ≤ −1 dBTP |

- Mức tổng gợi ý cho web/mobile ≈ −16 LUFS; chốt lại khi có bản build.

### Thứ tự ưu tiên (cao → thấp)
1. Sting triệu hồi / Thiên Đạo (độc chiếm — mọi nhạc khác tắt).
2. Hệ thống "nói" (text-blip + bark) — lõi hài kịch, phải luôn nghe rõ.
3. SFX chiến đấu quan trọng (đòn mạnh, intent nguy hiểm, kỹ năng anh linh).
4. UI thường.
5. BGM.
6. Ambience.

### Ducking
- SFX_SYS (Hệ thống nói) → MUS −5 dB, AMB −3 dB; attack 50 ms, release 400 ms; giữ duck suốt khung thoại.
- Kỹ năng anh linh / đòn mạnh → MUS −3 dB, release 300 ms.
- Sting (STG-*) → BGM cắt (không duck); BGM mới vào sau sting.
- Thiên Đạo → mọi bus khác về 0 trừ SFX_INK tối thiểu.
- Hệ thống cắt ngang (gag "tắt nhạc"): mute MUS tức thì, khôi phục bằng fade 0.5 s — được phép vì là "ngắt", không phải "xử lý" (mục 1).

### Tránh che tần số
- Text-blip/bíp Hệ thống đặt ở 1.5–4 kHz, khô → giai điệu sáo cũng ở dải này: khi Hệ thống nói, ưu tiên duck/tắt stem giai điệu (L3) trước khi duck cả MUS (nếu engine hỗ trợ stems).
- Trống đồng: loa điện thoại không phát được < 150 Hz → bản mix phải có tiếng "tang"/mặt trống ở 200 Hz–2 kHz để nghe được trên mobile; kiểm tra trên loa điện thoại + tai nghe.
- Đàn bầu và giọng nữ (Hồ Tinh) chung dải trung — không để cả hai cùng giữ giai điệu.

### Ghi chú kỹ thuật cho lập trình viên (không phải spec code)
- Loop seamless trên web: thẻ `<audio loop>` có khoảng hở — cần Web Audio API (buffer + loopStart/loopEnd).
- Stems: phát đồng bộ từ cùng một thời điểm bắt đầu, điều khiển gain từng stem.
- Autoplay: cần cử chỉ người dùng đầu tiên trước khi mở AudioContext.
- Ngưỡng adaptive (35% HP, số địch) là dữ liệu cấu hình, không hardcode.

---

## 4. Respect — Chính xác văn hoá / nhạc cụ

### Phân tầng nhạc cụ
- **Tầng lõi (hợp thời đại đồ đồng, có cơ sở khảo cổ/dân tộc học):** trống đồng (Đông Sơn — trên mặt trống có khắc người thổi khèn, giã gạo), đàn đá (lithophone tiền sử, có hiện vật), cồng chiêng, khèn bầu/khèn bè, chuông đồng nhỏ, ống tre/sáo tre, mõ/phách gỗ-tre, giọng hát không lời. → Dùng tự do; đây là xương sống của lớp Mực.
- **Tầng cách điệu dân gian (muộn hơn Văn Lang nhiều):**
  - Đàn bầu — tư liệu chắc chắn muộn (hàng nghìn năm sau thời Hùng Vương).
  - Đàn tranh — nguồn gốc từ đàn tranh/zheng Trung Hoa, du nhập muộn.
  - T'rưng — nhạc cụ tre của các dân tộc Tây Nguyên, là truyền thống sống nhưng không phải "của Văn Lang" theo nghĩa hẹp.
- **Đề xuất:** cho phép tầng cách điệu, có giới hạn. Lý do: Art Bible đã chọn tranh Đông Hồ (cũng muộn hơn nhiều so với Văn Lang) làm ngôn ngữ hình ảnh → game là "Văn Lang như dân gian kể lại", không phải tái hiện bảo tàng. Âm thanh theo cùng khung đó là nhất quán.
  - Đàn bầu: chỉ dùng có chủ đích (Sông nước, Hồ Tây/Hồ Tinh, motif Chử Đồng Tử) — không làm âm sắc mặc định của mọi track.
  - Đàn tranh: hạn chế tối đa (dễ khiến bản nhạc nghe "Trung Hoa"); không dùng trong Đợt 1.
  - T'rưng: dùng được như màu tre, ghi credit nguồn gốc Tây Nguyên nếu có trang credit.
- Lựa chọn khác người dùng có thể chọn: (a) nghiêm ngặt — chỉ tầng lõi, đàn bầu thay bằng sáo/giọng; (b) như đề xuất; (c) thoải mái — mọi nhạc cụ truyền thống Việt. Khuyến nghị (b).

### Tránh nhầm lẫn văn hoá
- AI tạo nhạc hay trả về âm hưởng Trung Hoa (nhị, cổ tranh, dàn nhạc "kungfu") hoặc Nhật (koto, shakuhachi) khi gặp chữ "ancient Asian" → prompt luôn ghi "Vietnamese", tên nhạc cụ cụ thể, và loại trừ rõ ("no Chinese erhu or guzheng, no Japanese koto"). Duyệt tai mọi bản sinh ra theo tiêu chí này.
- Không dùng lời hát tiếng Việt do AI sinh (dễ sai thanh điệu, vô nghĩa) — chỉ vocable không lời. Nếu cần lời: thu giọng người thật.
- Hát Xoan (Phú Thọ, gắn tín ngưỡng thờ Hùng Vương, di sản UNESCO): chỉ **gợi** chất giọng, không sample/nhái nguyên bài; nếu muốn dùng thật cần nghệ nhân và xin phép.
- Anh linh được tôn kính: motif anh linh luôn Mực thuần, trang nghiêm; không có bản "meme remix" của motif anh linh, kể cả khi Hệ thống đùa. Hệ thống đùa bằng âm thanh **của nó**, không bằng nhạc của anh linh.

---

## 5. Quyết định đã chốt (người dùng duyệt Bước 1, 2026-12-23)
1. Màn Hệ thống full-screen: **chưa có kế hoạch** → BGM-11 giữ trạng thái tuỳ chọn / sau.
2. Triệu hồi **không có hạng hiếm** (anh linh khác nhau ở bộ kỹ năng, không ở sức mạnh) → chỉ **một** sting STG-01. Thêm biến thể tuỳ chọn **STG-01T "Triệu hồi troll"**: Hệ thống giả vờ triệu hồi một con gà Đông Hồ → glitch → lộ anh linh thật. Luật lớp vẫn giữ: gà Đông Hồ là Mực (tiếng gà gáy mộc), glitch là Light, nối tiếp không chồng; motif anh linh sau đó vẫn trang nghiêm, không bị đùa. (Chi tiết SFX: `sfx-spec.md`.) Phần "Hạng hiếm" ở STG-01 mục 2.2 coi như huỷ.
3. Đàn bầu: **cho phép, chỉ dùng có chủ đích** — theo đề xuất (b) mục 4.
4. Nguồn nhạc: **AI sinh nhạc, chưa chọn công cụ**. Khi chọn cần kiểm: quyền thương mại, khả năng xuất stems (BGM-08/09), loop seamless.
5. Hệ thống **không có giọng đọc**: chữ + một tiếng blip synth mỗi ký tự (SFX_SYS). Ducking mục 3 áp dụng cho chuỗi blip.

## 6. Bước tiếp theo
- Bước 2: SFX spec + audio event list (chiến đấu, triệu hồi, UI, text-blip Hệ thống, ambience 6 vùng) theo quy tắc mục 1.
- Bàn giao cho lập trình viên: danh sách hook adaptive (đổi lượt, intent mạnh, ngưỡng HP, chuyển phase boss, bắt đầu/kết thúc triệu hồi, Khí Vận hấp thụ).
