# Sushi Kim — Trang style (bản 1)

Dùng khi gen art bằng công cụ AI chuyên pixel art (PixelLab, Retro Diffusion, Scenario...), chỉnh lại trong Aseprite, rồi đưa sprite vào `prototypes/sushi-kim/` thay cho art vẽ bằng code.

## 1. Tinh thần hình ảnh

Một quán sushi nhỏ, ấm, hơi lộn xộn, nhìn ngang như sân khấu: gỗ nâu, đèn lồng vàng, rèm chàm. Nhân vật tròn trịa, đầu to, biểu cảm phóng đại — cái hài nằm ở mặt và tư thế, không nằm ở chi tiết. Món ăn là thứ sáng và "ngon" nhất màn hình. Đêm thì quán chuyển sang izakaya: tối hơn, đỏ cam hơn, đèn lồng thành nguồn sáng chính.

**3 trụ cột**
1. **Đọc được ở cỡ điện thoại** — silhouette nhận ra trong 0,5 giây, ít chi tiết vụn.
2. **Ấm và ngon** — món ăn bão hòa cao nhất, nền trầm hơn một bậc.
3. **Hài bằng biểu cảm** — mắt, mồ hôi, đỏ mặt, giật mình; mỗi nhân vật có một "tật" hình ảnh.

## 2. Lưới pixel và kích thước

- **Một cỡ pixel duy nhất: 1 px art = 1 px logic** của khung 470x225, hiển thị nhân 3 (1410x675). Không scale lẻ: sprite được vẽ **đúng cỡ hiển thị**, nên bỏ dần scale 1.45 / 1.1 trong code (khi thay sprite, vẽ lại đúng cỡ đích).
- Nearest-neighbor, **không anti-alias**, không pixel nửa trong suốt (trừ hiệu ứng ở mục 6).

| Loại | Cỡ canvas (px) | Ghi chú |
|---|---|---|
| Nhân viên tiền cảnh (Kim, bếp, phục vụ) | 32x48 | chân chạm đáy canvas, sàn y=178 |
| Khách sau quầy | 40x56 (thấy từ ngực lên khi ngồi; vẽ đủ thân) | đáy y=136, giữ mốc điểm manh mối theo lưới 40x50 cũ, dời +6 px |
| Món ăn trên đĩa | 16x12 (đĩa 20x6) | món tuyệt phẩm cùng cỡ, thêm lấp lánh |
| Nguyên liệu / cá ở chợ | 24x16 | |
| Icon UI | 12x12 (nhỏ), 16x16 (nút) | |
| Nền quán | 470x225, tách lớp: tường/xa, quầy, sàn | quầy cao tới y≈136 |
| Gian hàng chợ, băng chuyền phố | 470x225 cùng hệ lớp | |

- **Tỉ lệ:** chibi **1 : 1,5** (đầu ~18-20 px cao, thân+chân ~28-30 px). Khách cùng tỉ lệ, chỉ to hơn do canvas. Mắt 2x3 px, có 1 px highlight.
- **Viền:** dày **1 px**, màu **`#2b1d14` (nâu mực D)**, không dùng đen thuần. Viền trong (giữa tay và thân) dùng bậc tối của màu vùng đó (selective outline). Nền KHÔNG có viền; chỉ nhân vật, món, icon có viền — để tách lớp.

## 3. Bảng màu (22 màu, giữ gốc từ object `C`)

| Tên | Hex | Vai trò |
|---|---|---|
| ink | `#140f0c` | bóng sâu nhất, chữ |
| D | `#2b1d14` | viền |
| woodD | `#5a3320` | gỗ tối, bóng quầy |
| wood | `#8a5530` | gỗ chính |
| woodL | `#c48a4a` | gỗ sáng, mép quầy |
| brown | `#7a4a3a` | tóc, áo nâu |
| skin2 | `#c98a63` | da bóng |
| skin | `#f2c79b` | da |
| paper | `#fff6e0` | giấy, áo trắng bếp, hộp thoại |
| rice | `#f4efe2` | cơm |
| lamp | `#f0c27a` | ánh đèn lồng, sáng ấm |
| star | `#ffe14d` | đồng xu, lấp lánh, sao |
| salmon | `#f59a6b` | cá hồi |
| tuna | `#e8584a` | cá ngừ |
| red | `#d9412b` | đèn lồng, noren đỏ, cảnh báo |
| pink | `#ff9fbf` | má hồng, tim, gừng |
| leaf | `#2f6b4f` | lá, wasabi, rèm xanh |
| wasabi | `#8cc46a` | wasabi sáng, lá sáng (mới) |
| silver | `#6fb3c9` | da cá bạc, kim loại |
| sweat | `#5ec8ff` | mồ hôi, nước, băng |
| indigo | `#2c3f73` | rèm chàm, tạp dề (mới) |
| indigoL | `#4f6aa8` | chàm sáng (mới) |

**Palette đêm / izakaya** (thay, không cộng thêm): `night0 #0e0b1a`, `night1 #1f1a33`, `night2 #3a2f52`, `emberD #7a2a1e`, `ember #c8502e`, giữ `lamp`, `red`, `star`, `paper`. Ban đêm: gỗ ánh xạ sang `night2/emberD`, mặt nhân vật giữ `skin` khi đứng gần đèn lồng.

## 4. Ánh sáng và bóng

- Nguồn sáng **trên-trái** (đèn trần); đêm: **từ đèn lồng** ở vị trí cố định.
- **3 bậc** mỗi vật liệu: bóng / gốc / sáng. Highlight 1 px chỉ cho mắt, cá, đồng xu.
- **Không dithering** trên nhân vật và món. Cho phép dither 2x2 thưa chỉ trên tường nền xa và bầu trời đêm.
- Bóng đổ dưới chân: elip 1 màu `woodD` (đêm `night0`), cao 2 px.

## 5. Nhân vật

| Nhân vật | Nhận diện | Màu chính | Biểu cảm riêng |
|---|---|---|---|
| Cô Kim (quản lý) | búi tóc cao + kẹp đỏ, sổ order trên tay | indigo, paper, red | chỉ tay ra lệnh, cười rạng rỡ |
| Tomo-san (bếp trưởng) | khăn quấn đầu trắng, ria, dao dài | paper, indigo, woodD | cau mày tập trung, gật đầu tự hào |
| Hậu-san (bếp) | khăn trùm đầu chàm, tay áo xắn | indigoL, skin2 | hát khi làm, ngáp |
| Tam-kun (tân binh) | kính tròn to, tóc dựng, áo hơi rộng | paper, silver | hoảng (mồ hôi to), làm rơi đồ |
| Như-chan (phục vụ) | tóc hai bím, khay tròn | pink, indigo | nháy mắt, chạy nhanh |
| Kiên-kun (phục vụ) | cao gầy nhất, khăn vắt vai | leaf, paper | ngơ ngác, cúi chào sâu |
| Anh Tạ (khách quen) | to bè, áo công sở nới cà vạt | brown, silver | ăn ngấu nghiến |
| Chị Lấp Lánh | tóc xoăn, khuyên tai vàng lấp lánh | pink, star | "wow" che miệng |
| Ngài Bông | mèo/thỏ trắng, mặt nghiêm, nơ cổ | paper, pink, ink | nhắm mắt thưởng thức, hắt xì |
| Bé Bơ | trẻ nhỏ, mũ vàng, ngồi ghế nâng | star, wasabi | phồng má, khóc nhè |

**Biểu cảm chung tối thiểu** (lớp mặt riêng 12x10 nếu được): idle, blink, happy, sweat, wow, sneeze, angry nhẹ, sleepy.

**Khung hoạt ảnh tối thiểu**
- Idle thở: 2 khung (500 ms/khung). Blink: 1 khung chèn ngẫu nhiên.
- Đi: 4 khung (120 ms). Chỉ cần hướng phải; trái = lật ngang.
- Làm việc: Kim ghi order 2 khung; bếp cắt/nắn cơm 4 khung (100 ms); phục vụ bưng khay đi 4 khung (dùng chung chân với "đi").
- Khách: ngồi idle 2, ăn 3, phản ứng 2 (happy / ghét).

## 6. Hiệu ứng

| Hiệu ứng | Cỡ | Khung | Màu |
|---|---|---|---|
| Hơi nóng (món nướng, trà) | 8x12 | 4, lặp 150 ms | paper, rice (không viền) |
| Đồng xu bay | 8x8 | 6 xoay, 80 ms | star, lamp, woodD viền |
| Lấp lánh tuyệt phẩm | 7x7 (sao 4 cánh) | 4, 100 ms, 2-3 sao lệch pha | star, paper |
| Khói nướng (izakaya) | 12x16 | 5, 140 ms, bay lên tan | night2, rice 50% (ngoại lệ trong suốt) |
| Tim bạn thân | 9x8 | 3 (nảy lên, phình, tan) | pink, red, D viền |
| Mồ hôi | 3x4 | 2 | sweat, paper |

## 7. UI và chữ

- **Font (đề xuất, chưa kiểm):** **Fusion Pixel Font 12px** (giấy phép OFL, độ phủ Latin rộng, có cả chữ Nhật cho thoại Japanglish) cho thân chữ; dự phòng **Unifont** (OFL/GPL kèm ngoại lệ font). Tiêu đề dùng cùng font cỡ x2. Bắt buộc render thử chuỗi "Ầ Ặ Ữ ợ ỹ đ Đ" ở cỡ thật trước khi chốt; dấu chồng không được dính dòng trên.
- Chữ tối thiểu 8 px logic cao (24 px màn hình). Màu chữ `ink` trên `paper`; trên nền đêm dùng `paper`.
- **Hộp thoại:** nền `paper`, viền 1 px `D` + bóng 1 px `woodD` phía dưới-phải, góc vát 1 px, đuôi bóng nói 4x4 chỉ về người nói. Thoại Japanglish: từ tiếng Nhật in màu `red`.
- **Phân cấp:** (1) món/order đang xử lý, (2) khách + bong bóng, (3) tiền/HUD, (4) trang trí.
- **Sửa lỗi hai bảng SUSHI KIM:** chỉ giữ **một** bảng tên — noren/biển gỗ trên cửa quán trong nền (thuộc thế giới). Bảng thứ hai trên HUD bỏ, thay bằng tên ngày/ca nhỏ ("Ngày 3 — Trưa") ở góc trái, cỡ chữ thường. Logo lớn chỉ xuất hiện ở màn tiêu đề.

## 8. Prompt mẫu

**Prompt gốc (dán trước mọi prompt):**
> pixel art, crisp 1px pixels, no anti-aliasing, limited palette of warm wood browns, lantern yellow, indigo, salmon and tuna reds, 1px dark brown outline (#2b1d14), light from top-left, 3-tone cel shading, no dithering, cute chibi proportions head 1 : body 1.5, side view, comedic expressive face, cozy small Japanese sushi bar mood, transparent background, single sprite, centered

**Kim:** `[gốc] + 32x48 sprite, young Vietnamese woman restaurant manager, tall hair bun with red hair clip, indigo apron over cream shirt, holding small order notebook, confident smile, standing idle, facing right`

**Tomo-san:** `[gốc] + 32x48 sprite, middle-aged sushi chef, white twisted headband, small mustache, white chef coat with indigo apron, holding long knife, focused frown, standing at work, facing right`

**Khách (Ngài Bông):** `[gốc] + 40x56 sprite, dignified white fluffy cat-rabbit gentleman sitting, small pink bow tie, eyes closed savoring food, upper body visible, facing left`

**Nền quán:** `pixel art background 470x225, side view interior of small sushi bar, wooden counter across lower third (top edge at y 136), indigo noren curtains, red paper lanterns, wall shelf with sake bottles, wooden floor line at y 178, warm lantern light, no characters, no outlines on background, no text`

**Negative prompt:** `blurry, anti-aliasing, gradient, soft shading, noise, jpeg artifacts, photorealistic, 3d render, text, letters, watermark, logo, signature, extra limbs, multiple characters, cropped, background (cho sprite), black outline, over-detailed, high resolution painting`

Sau gen: downscale về đúng cỡ pixel (nearest), ép về palette mục 3 trong Aseprite, làm lại viền và mắt bằng tay.

## 9. Đợt gen thử đầu tiên

| # | File | Cỡ |
|---|---|---|
| 1 | `prototypes/sushi-kim/assets/char_kim_idle_01.png` (+`_02`) | 32x48 |
| 2 | `prototypes/sushi-kim/assets/char_tomo_work_01-04.png` | 32x48 |
| 3 | `prototypes/sushi-kim/assets/char_nhu_walk_01-04.png` | 32x48 |
| 4 | `prototypes/sushi-kim/assets/guest_bong_idle_01.png` | 40x56 |
| 5 | `prototypes/sushi-kim/assets/dish_sake_plate.png`, `dish_toro_plate.png` | 20x16 |
| 6 | `prototypes/sushi-kim/assets/env_shop_day_bg.png` (3 lớp) | 470x225 |
| 7 | `prototypes/sushi-kim/assets/vfx_coin_spin_01-06.png` | 8x8 |
| 8 | `prototypes/sushi-kim/assets/ui_dialog_frame.png` (9-slice) | 24x24 |

Mỗi file ghi vào `prototypes/sushi-kim/assets/provenance.yaml`: `file`, `tool` (+ model/phiên bản), `date`, `prompt`, `negative`, `seed` nếu có, `edited_in: Aseprite`, `license_terms` (link điều khoản và gói tài khoản cho phép dùng thương mại), `author`.

## 10. Checklist duyệt asset

- [ ] Đúng cỡ canvas, 1 px = 1 px logic, nền trong suốt, không pixel bán trong suốt (trừ VFX được phép).
- [ ] Mọi màu nằm trong palette mục 3 (ngày hoặc đêm).
- [ ] Viền 1 px `#2b1d14`, sáng từ trên-trái, 3 bậc tô, không dither trên nhân vật/món.
- [ ] Silhouette nhận ra khi thu nhỏ về 1x; tỉ lệ đầu/thân 1 : 1,5.
- [ ] Không giống nhân vật, logo, layout của game/thương hiệu có sẵn; không có chữ/watermark.
- [ ] Tên file theo `[category]_[name]_[variant]_[nn].png`, đã có dòng trong `provenance.yaml`.
- [ ] Đặt thử trong game, chụp màn hình lưu ở `prototypes/sushi-kim/evidence/`.
