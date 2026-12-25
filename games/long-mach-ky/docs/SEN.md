# PHIẾU VIỆC CỦA SEN

Boss giao ngày 2026-12-25. Nhánh gốc: `lmk/chapter-1`.
Kéo về là làm từ **S00**, theo thứ tự, mỗi lần một phiếu.

## Ai làm gì

| Người | Việc |
|---|---|
| **Chủ dự án** | Ra ý tưởng, chơi thử, có tiếng nói cuối cùng |
| **Boss** (Claude của chủ dự án) | Chốt thiết kế, luật chơi, con số mục tiêu; viết truyện, chữ; làm art; duyệt code của sen |
| **Sen** | Code, test, công cụ, sửa lỗi, đưa dữ liệu Boss đã chốt vào `data/*.json` |

**Sen không làm:** vẽ hoặc chọn ảnh, viết hay sửa lời thoại, tự đổi luật chơi, tự thêm tính năng.
Thiếu ảnh thì dùng hình tạm có sẵn. Thiếu quyết định thì hỏi Boss theo mẫu ở cuối file.

## Bắt đầu

`<remote>` là tên remote trỏ tới repo của chủ dự án, xem bằng `git remote -v`.

1. Còn phần nào chưa push thì commit vào nhánh riêng `sen/dang-do` rồi push, báo Boss.
2. Lấy nhánh gốc:

```bash
git fetch <remote>
git switch -c lmk/chapter-1 --track <remote>/lmk/chapter-1
```

3. Trong `games/long-mach-ky`:

```bash
npm ci
npm test
npm run dev
```

4. Đọc [DIRECTION.md](DIRECTION.md) trước khi code. Tài liệu 01 và 02 khác chỗ nào thì theo DIRECTION. Phiếu này khác DIRECTION thì **hỏi Boss**.

## Cách làm mỗi phiếu

1. Tạo nhánh từ `lmk/chapter-1` mới nhất: `sen/s01-tu-vi`, `sen/s02-ra-tran`...
2. Viết test trước cho luật chơi. Sửa lỗi thì phải thấy test rớt trước khi sửa.
3. Mở PR vào `lmk/chapter-1`. Boss duyệt xong mới gộp, rồi mới sang phiếu sau.

**PR phải có**
- `npm run typecheck`, `npm test` và `npm run test:flow` đều đạt. Cái nào rớt thì ghi rõ, không tắt test.
- Ảnh chụp mỗi màn hình bị đổi, lưu ở `production/qa/evidence/`.
- Vài dòng: đã làm gì, chưa làm gì, chỗ nào thấy nghi.

**Luật code**
- Luật chơi ở `src/core/`, không dính giao diện. Con số nằm trong `data/*.json`, không viết cứng trong code.
- Trận đấu cùng seed và cùng lệnh phải ra cùng kết quả.
- Đổi cấu trúc save thì tăng `SAVE_VERSION`. Từ S01 trở đi, mỗi lần tăng phải có bước nâng cấp trong `src/core/save.ts`.
- Không push thẳng vào `lmk/chapter-1` hay `main`, không force push, không xoá `lmk/demo`.

---

## Bảng phiếu

Làm theo thứ tự trong bảng, từ trên xuống.

| Phiếu | Việc | Cần xong trước |
|---|---|---|
| S00 | Dọn lỗi đã thấy khi đọc code | |
| **S12** | Chỗ cho art vào game. **Làm ngay sau S00** | S00 |
| S01 | Tu vi thay cho cấp và sao | S00 |
| S02 | Long Hoàng ra trận | S01 |
| S03 | Trận đột phá và 3 thiên phú | S02 |
| S04 | Thức tỉnh 3 bậc | S01 |
| **S11** | Vũ khí thay Linh Ấn. **Làm ngay sau S04** | S04, S02 |
| S05 | Kho 14 tướng, hai loại gacha | S11 |
| **S13** | Hiệu ứng vẽ tay | S05, S12 |
| S06 | Di vật, quét ải, rương | S05 |
| S07 | Bản đồ mở, cảnh báo quái mạnh | S01 |
| **S14** | Khung truyện: lựa chọn, điều kiện, thoại trong trận | S05 |
| S08 | Đưa truyện mới vào game | S14, S07, S11 |
| S09 | Cao Biền xoá tên | S02, S08 |
| **S15** | Kết chương, hướng dẫn luật mới, dọn chữ cũ | S06, S08, S09 |
| S10 | Cân bằng cả Chương 1 | tất cả |

---

## S00. Dọn lỗi

Boss tìm thấy khi đọc code, **chưa tái hiện**. Sen kiểm tra từng cái: đúng thì sửa, không đúng thì ghi lý do.

- [ ] `tests/unit/art.test.ts`: trên Windows báo EPERM khi xoá thư mục tạm. Thử `maxRetries` cho `rmSync` và `sharp.cache(false)`. Boss sẽ chạy lại trên Windows.
- [ ] `src/ui/summon.ts`: `touchNow` chỉ hẹn lưu sau 500 ms, tải lại trang ngay sau khi quay có thể quay lại từ đầu. Phải lưu xong rồi mới mở kết quả.
- [ ] `src/scenes/worldScene.ts`, `face()`: đổi ảnh trước và sau nhưng khung hình vẫn của ảnh cũ. Hai ảnh khác tỉ lệ sẽ bị méo.
- [ ] `src/scenes/worldScene.ts`, `syncRoam()`: cảnh đã đóng mà ảnh mới tải xong thì ảnh không được giải phóng.
- [ ] `tools/art.mjs`: hệ số cỡ `k` chỉ áp dụng cho loại `pose` và `boss`. Kiểm tra ảnh trên bản đồ có bị lệch cỡ không.
- [ ] `npm run build` không chạy `art:check`. Thêm vào, chỉ chặn khi có lỗi mức `error`.
- [ ] `src/core/battle/battle.ts`: `moc_tinh` viết cứng 3 chỗ. Chuyển thành thuộc tính trong `data/bosses.json`, kết quả trận không được đổi.

**Xong khi:** mỗi mục có kết luận; mục đã sửa có test hoặc ảnh.

## S12. Chỗ cho art vào game

Làm **ngay sau S00**. Boss đang chờ phiếu này để gắn ảnh. **Boss gắn ảnh, sen chỉ làm code**: ảnh thật Boss đẩy vào `assets/art/`, sen `git pull` rồi chạy lại `npm run dev` là thấy.

**1. Cỡ riêng cho từng nhân vật**
- `tools/art.mjs` đang căn mọi nhân vật cao bằng nhau (`TARGET_H`), nên cậu bé Gióng và Cóc Tía to như người lớn.
- Thêm `data/art_scale.json`, tra theo đường dẫn ảnh, không có tên thì là 1:

```json
{
"heroes/thanh_giong": 0.62,
"heroes/thanh_giong_awakened": 1.3,
"heroes/coc_tia": 0.65,
"heroes/nghe_da": 0.8,
"heroes/ma_troi": 0.6,
"heroes/chim_lac": 0.7,
"enemies/ho_tinh_rung": 0.8,
"enemies/cao_con": 0.6,
"enemies/ma_ga": 0.55,
"enemies/linh_cua": 0.65,
"enemies/binh_dau": 0.7
}
```

- Trong `src/scenes/battleScene.ts`, nhân số này vào `UnitView.size`, để hình, bóng, vòng lượt, thanh máu và số sát thương cùng theo. Đổi hình giữa trận (`morph`) thì bóng và vòng cũng phải cập nhật.
- Chỉ là hình ảnh: không đụng `unit.scale`, vị trí đứng, chỉ số hay kết quả trận. Hình tạm cũng dùng số này.

**2. Thẻ tướng có nền**
- Ảnh cũ của Boss là tranh dọc có sẵn cảnh nền. `portrait` bắt buộc nền trong suốt nên không nhận được.
- Thêm loại ảnh `card`, 1024×1536, không cần trong suốt, không bắt buộc phải có: `heroes/<mã>/card`, `heroes/<mã>_awakened/card`, `heir/male/card`, `bosses/<mã>/card`.
- Thứ tự tìm: `card`, `portrait`, rồi `idle`. Tướng bậc 3 tìm hết trong thư mục `_awakened` rồi mới lùi về thư mục thường.
- Dùng `card` ở: thẻ trong danh sách tướng, màn hình chi tiết tướng, đài trống và kết quả quay, hồ sơ Long Hoàng. `card` phủ kín khung, giữ tỉ lệ, ưu tiên phần mặt ở trên.
- Cảnh cắt tuyệt kỹ và khung thoại vẫn dùng `portrait` nền trong suốt.
- Cập nhật `tools/art-spec.mjs` và `docs/05_ASSET_CONTRACT.md` cho khớp.

**3. Trang xem ảnh cho Boss**
- Mở `http://localhost:5173/?art` (đúng cổng đang chạy) khi `npm run dev`. Không có trong bản build.
- Mỗi nhân vật một hàng: đủ các dáng, đúng cỡ và cùng một mặt đất như trong trận, kèm thẻ và icon. Có một người mẫu cao cỡ 1 đứng cạnh để so.
- Ghi rõ ô nào là ảnh thật, ô nào là hình tạm, ô nào đang mượn dáng khác. Có nút lọc chỉ hiện nhân vật đã có ảnh thật.

**Test cần có:** cỡ theo đường dẫn ảnh, thứ tự tìm `card`, `card` có nền không báo lỗi trong `art:check`, cùng seed vẫn ra cùng kết quả trận. Dùng ảnh nhỏ tự tạo trong test, không cần chờ ảnh của Boss.

**Xong khi:** test đạt; có ảnh chụp trang xem ảnh, một trận đấu và màn hình tướng.

## S01. Tu vi

**Luật**
- 8 cảnh giới × 9 tầng, thay cho cấp và 5 bậc cũ trong `data/realms.json`. Lưu một số `step`: 1 là Khai Tâm tầng 1, 10 là Dẫn Khí tầng 1, 72 là Vạn Xuân tầng 9.
- **Tướng và quái:** `step` dùng thẳng thay cho cấp cũ. Quái cấp 17 trong dữ liệu là Dẫn Khí tầng 8. Giữ nguyên con số cấp trong `regions.json`.
- **Long Hoàng:** mỗi tầng mạnh bằng 2 tầng của tướng, vì cả Chương 1 chỉ đi từ step 1 tới 18.
- **Trần của tướng:** cảnh giới Long Hoàng + 2, tối đa tầng 9. Long Hoàng ở Khai Tâm thì tướng tối đa step 27, ở Dẫn Khí thì 36.
- **Trần của Chương 1:** Long Hoàng tối đa Dẫn Khí tầng 9. Đặt trong dữ liệu để chương sau mở ra.
- **Công đức (`merit`) đổi thành tu vi của Long Hoàng.** Không còn dùng để trả phí. Nguồn: thắng trận, hồi sinh đất, kỳ ngộ, và bế quan (nghỉ 3 ngày).
- Kỳ ngộ có lựa chọn trừ `merit`: chỉ trừ phần tu vi đang tích trong tầng hiện tại, không bao giờ tụt tầng.
- Nhiệm vụ "Nâng cấp tướng 5 lần" đổi thành "Nâng tầng tu vi cho tướng 5 lần".
- Tướng lên tầng bằng kinh nghiệm và Đồng Tiền như cũ. SSR cần ít hơn R 20% kinh nghiệm, SR ít hơn 10%, N bằng R.
- **Bỏ sao:** xoá `star`, `starUp`, `starCost`, giới hạn cấp theo sao. Công thức `growth` dùng `starFor(step)` cho cả hai phe, để cân bằng gần như cũ.

**Save**
- `SAVE_VERSION` lên 2. Save bản demo (version 1) **không nâng cấp**: giữ nguyên trong ô, hiện "Hành trình của bản demo", chỉ cho tải file gốc và xoá. Dùng tiếp cơ chế ô hỏng trong `readSlot`, không được ghi đè.

**Chỉ làm nhân vật nam** (chủ dự án chốt ngày 2026-12-25)
- Truyện Chương 1 viết cho nam. Ẩn lựa chọn "Công chúa" ở màn tạo nhân vật (`ui/title.ts`), chỉ còn ô nhập tên. Game mới luôn là `male`.
- **Không xoá code:** giữ `gender` trong save, đường dẫn `heir/female` và cách lùi về ảnh nam, để sau này mở lại được. Bật tắt bằng một chỗ trong dữ liệu.
- `tools/art-spec.mjs`: ảnh `heir/female/*` không còn bắt buộc, không tính vào số ảnh còn thiếu. Chạy lại `npm run art:list`, sửa số ảnh trong `data.test.ts` cho khớp.

**File chính:** `core/game.ts`, `core/config.ts`, `core/save.ts`, `data/realms.json`, `data/economy.json`, `ui/heroes.ts`, `ui/world.ts`.

**Xong khi**
- Test: game mới luôn là nhân vật nam, màn tạo nhân vật không còn lựa chọn nữ.
- Test: đổi `step` sang tên và ngược lại; trần của tướng khi Long Hoàng ở hai cảnh giới; save version 1 không bị ghi đè.
- Mọi màn hình ghi "Dẫn Khí tầng 3", không còn chữ "cấp" của tướng hay sao.
- `npm run sim` vẫn đi hết chiến dịch.

## S02. Long Hoàng ra trận

- Đội là Long Hoàng và tối đa 5 tướng. Long Hoàng luôn có mặt.
- Long Hoàng có máu thật, bị nhắm mục tiêu, dính hiệu ứng và ngã được. Bỏ máu 9999. Máu khoảng bằng một tướng SR cùng sức.
- **Long Hoàng ngã:** mỗi vạch Linh Hỏa cần gấp đôi số lượt, cho tới khi được hồi sinh. Các chiêu trống không dùng được. Không thua ngay.
- Thua khi cả đội ngã, tính cả Long Hoàng, hoặc quá 100 lượt.
- `goi_hon` không tự hồi sinh Long Hoàng. Chử Đồng Tử hồi sinh được.
- Tự động đánh phải biết hồi sinh Long Hoàng khi có thể.

**File chính:** `core/battle/battle.ts` (tìm `heir`), `core/game.ts` (`heirSetup`), `data/heir.json`, `ui/battle.ts`. Cập nhật `docs/BATTLE_RULES.md`.

**Xong khi:** có test cho lúc ngã, lúc hồi sinh, tốc độ Linh Hỏa trước và sau, điều kiện thua. Ảnh chụp trận có thanh máu Long Hoàng và lúc "Mất tiếng trống".

## S03. Trận đột phá

- Chương 1 có 1 lần: **Khai Tâm lên Dẫn Khí**. Điều kiện: Long Hoàng tầng 9 **và** đã hạ Mộc Tinh. Không tốn gì.
- **Luật "Hai người là đủ":** chỉ Long Hoàng và 1 tướng người chơi chọn. Trụ được **8 lượt phe ta** là thắng, hạ hết địch cũng thắng.
- Thua không mất gì, không mất ngày.
- Thắng thì chọn 1 trong 3, không đổi lại được:
  - **Trống Đầy:** vào trận với 6 Linh Hỏa.
  - **Người Nhớ Tên:** đồng đội ngã thì nhận 1 Linh Hỏa.
  - **Chân Đất:** đi được qua núi cao. Thay cho hiệu ứng cũ.
- Gỡ các thiên phú cũ khác khỏi game. Sáu lần đột phá sau **chưa làm**.

**File chính:** `core/game.ts` (`trialFight`, `trialBlock`, `pickTrait`, `lose`), `core/world.ts` (`tileCost`), `data/realms.json`.

**Xong khi:** có test cho điều kiện mở, thắng nhờ trụ đủ lượt, thua không mất ngày, từng thiên phú.

## S04. Thức tỉnh 3 bậc

| Bậc | Được gì |
|---|---|
| 1 | **+10%** máu, công, giáp; thêm chỉ số riêng trong `awaken.stats` hiện có |
| 2 | **+20%** máu, công, giáp; biến đổi chiêu: dùng `awaken.skill` và `awaken.passive` hiện có |
| 3 | **+40%** máu, công, giáp; đổi hình theo `awaken.art`, đổi tên thành `awaken.name`, tuyệt kỹ mới thay chiêu 3 |

- Mức +10, +20, +40 là **tổng ở bậc đó, không cộng dồn**, và không tính cho Tốc. Thay cho hệ số 1,08 đang có trong `heroStats`. Để trong `economy.json`.
- Thức tỉnh và vũ khí (S11) nhân với nhau: bậc 3 và vũ khí +10 là 1,4 × 1,4.
- `awake: boolean` đổi thành `awaken: 0 | 1 | 2 | 3`. Không cần điều kiện nào ngoài vật phẩm.
- Cấp chiêu đi theo bậc: bậc 0, 1, 2, 3 là chiêu cấp 1, 2, 3, 5. Bản trùng không còn tăng cấp chiêu.
- Giá để trong `economy.json`, bắt đầu từ:

| Bậc | Nguyên liệu vùng | Di vật của tướng đó |
|---|---|---|
| 1 | 10 | 0 |
| 2 | 20 | 10 |
| 3 | 35 | 30 |

- "Di vật" chính là `shards` đang có, đổi tên hiển thị thành "Di vật <tên tướng>".
- **Thạch Sanh:** lên bậc 3 thì độ hiếm hiển thị thành SSR. Tướng khác không đổi.
- **Thánh Gióng:** bậc 0, 1, 2 là cậu bé ba tuổi, `motion` là `light`, chỉ số nhân 0,75, 0,85, 0,95. Bậc 3 nhân 1, cưỡi ngựa. Ảnh dùng `heroes/thanh_giong` cho cậu bé và `heroes/thanh_giong_awakened` cho bậc 3.
- **Tuyệt kỹ bậc 3 của 14 tướng và cách chia art:** đã duyệt, dữ liệu nhập sẵn trong [ULTIMATES_CHAPTER_1.md](ULTIMATES_CHAPTER_1.md). Tiên Dung chưa có trong game thì nhập ở S05.

**Xong khi:** test từng bậc, giá, tuyệt kỹ mới thay chiêu 3 mà không cộng dồn hiệu ứng bậc 2 của chiêu 3, Thạch Sanh lên SSR, sức Thánh Gióng bậc 0 lệch không quá 10% so với trung bình tướng R cùng tầng.

## S11. Vũ khí thay Linh Ấn

Làm **sau S04, trước S05**. Bỏ hẳn Linh Ấn. Mỗi tướng có một vũ khí riêng, có sẵn từ lúc về đội, không tháo, không đổi, không có kho đồ.

**Luật**
- Nâng từ +0 tới +10. Mỗi cấp thêm 4% máu, công, giáp gốc, tối đa +40%. Không cộng Tốc.
- +5 mở hiệu ứng riêng, +10 hiệu ứng mạnh lên.
- Giá mỗi cấp, để trong dữ liệu:

| Lên | +1 | +2 | +3 | +4 | +5 | +6 | +7 | +8 | +9 | +10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Tinh Thạch | 2 | 3 | 4 | 5 | 7 | 9 | 12 | 15 | 18 | 25 |
| Đồng Tiền | 300 | 500 | 800 | 1200 | 1700 | 2300 | 3000 | 3800 | 4700 | 6000 |

| Tướng | Vũ khí | Ở +5 | Ở +10 | Mã |
|---|---|---|---|---|
| Thánh Gióng | Roi Sắt | Đòn đánh có 20% gây Thiêu đốt | 35% | `burnOnHit` |
| Sơn Tinh | Gậy Thần Tản Viên | Vào trận với khiên bằng 10% máu | 15% | `startShield` |
| Thủy Tinh | Đinh Ba Nước Bạc * | Đòn đánh có 20% làm Chậm | 35% | `slowOnHit` |
| Thạch Sanh | Rìu Gốc Đa | Bỏ qua 15% giáp | 30% | `pierce` |
| Chử Đồng Tử | Gậy và Nón Phép | Khi hồi máu, 25% xoá 1 hiệu ứng xấu | 40% | `healCleanse` |
| Tiên Dung | Dải Lụa Bến Sông * | Vào trận với +15% thanh lượt | 25% | `startGauge` |
| Mai An Tiêm | Quả Dưa Đỏ | Khi hồi máu, 25% xoá 1 hiệu ứng xấu | 40% | `healCleanse` |
| Chú Cuội | Lá Đa Thần | Một lần mỗi trận, sống sót với 1 máu | Sống sót với 15% máu thay vì 1 máu | `undying` |
| Tấm | Quả Thị | +20% sát thương lên địch còn trên 70% máu | 35% | `vsHealthy` |
| Trương Chi | Mái Chèo | Đòn đánh có 20% làm Chậm | 35% | `slowOnHit` |
| Cóc Tía | Hàm Răng Nghiến | Tới lượt, 20% nhận 1 Linh Hỏa | 35% | `fireOnTurn` |
| Nghê Đá | Móng Đá Đình Làng * | 15% phản đòn khi bị đánh | 30% | `counter` |
| Ma Trơi | Đốm Lửa Đồng * | Đòn đánh có 20% gây Thiêu đốt | 35% | `burnOnHit` |
| Chim Lạc | Lông Vũ Mặt Trống * | Vào trận với +15% thanh lượt | 25% | `startGauge` |

\* Boss tự nghĩ, trong tích không có.

**Long Hoàng:** cầm **Chổi của Mão**. Sau cảnh 20 đổi thành **Dùi Trống Đồng**, giữ nguyên cấp. Cả hai cùng hiệu ứng `fireOnTurn`: 20% ở +5, 35% ở +10.

Dữ liệu cho file mới `data/weapons.json`:

```json
{
"thanh_giong": {"name": "Roi Sắt", "kind": "burnOnHit", "v5": 0.2, "v10": 0.35},
"son_tinh": {"name": "Gậy Thần Tản Viên", "kind": "startShield", "v5": 0.1, "v10": 0.15},
"thuy_tinh": {"name": "Đinh Ba Nước Bạc", "kind": "slowOnHit", "v5": 0.2, "v10": 0.35},
"thach_sanh": {"name": "Rìu Gốc Đa", "kind": "pierce", "v5": 0.15, "v10": 0.3},
"chu_dong_tu": {"name": "Gậy và Nón Phép", "kind": "healCleanse", "v5": 0.25, "v10": 0.4},
"tien_dung": {"name": "Dải Lụa Bến Sông", "kind": "startGauge", "v5": 0.15, "v10": 0.25},
"mai_an_tiem": {"name": "Quả Dưa Đỏ", "kind": "healCleanse", "v5": 0.25, "v10": 0.4},
"chu_cuoi": {"name": "Lá Đa Thần", "kind": "undying", "v5": 1, "v10": 1},
"tam": {"name": "Quả Thị", "kind": "vsHealthy", "v5": 0.2, "v10": 0.35},
"truong_chi": {"name": "Mái Chèo", "kind": "slowOnHit", "v5": 0.2, "v10": 0.35},
"coc_tia": {"name": "Hàm Răng Nghiến", "kind": "fireOnTurn", "v5": 0.2, "v10": 0.35},
"nghe_da": {"name": "Móng Đá Đình Làng", "kind": "counter", "v5": 0.15, "v10": 0.3},
"ma_troi": {"name": "Đốm Lửa Đồng", "kind": "burnOnHit", "v5": 0.2, "v10": 0.35},
"chim_lac": {"name": "Lông Vũ Mặt Trống", "kind": "startGauge", "v5": 0.15, "v10": 0.25},
"heir": {"name": "Chổi của Mão", "after": {"flag": "mao", "name": "Dùi Trống Đồng"}, "kind": "fireOnTurn", "v5": 0.2, "v10": 0.35}
}
```

**Phần phải gỡ hoặc đổi**
- Gỡ màn hình Linh Ấn, đeo nhanh, phân rã, `seals.json`, `s.seals`, `hero.seals`. Hiệu ứng trong lõi trận đấu giữ lại, đổi tên `seals` của đơn vị thành `weapon`.
- `undying` ở +10 cần sửa nhỏ: sống sót với 15% máu.
- Mỗi Linh Ấn được thưởng đổi thành 3 Tinh Thạch: thắng trận, miếu, hang, thắng cảnh, đinh, `events.json`.
- Bỏ Hộp Linh Ấn khỏi chợ. Động Khắc Ấn thành **Lò Rèn Cổ**, rơi Tinh Thạch. Kho Đồng Cổ chỉ còn rơi Đồng Tiền.
- Sắc phong tăng tỉ lệ Linh Ấn (`realms.json`) đổi thành tăng cùng tỉ lệ cho Tinh Thạch.
- `goals.json`: việc nâng ấn thành nâng vũ khí, thành tựu ấn +15 thành vũ khí +10, thưởng ấn thành Tinh Thạch.
- Danh sách ảnh: thay `icons/seals/*` bằng `icons/weapons/<mã tướng>`, `icons/weapons/heir_1` và `heir_2`. Boss vẽ. Icon hiện cạnh tên vũ khí ở màn hình tướng, chưa có ảnh thì dùng ký hiệu tạm.
- Tăng `SAVE_VERSION`, viết bước nâng cấp: xoá ấn, đổi mỗi ấn đang có thành 3 Tinh Thạch.

**Xong khi:** test chỉ số từng cấp, hiệu ứng ở +4, +5, +10, đổi vũ khí của Long Hoàng, nâng cấp save; không còn chữ "Linh Ấn" trong game; `npm run sim` vẫn chạy hết. Địch có thể tạm quá mạnh vì mất Linh Ấn: ghi lại trong PR, cân ở S10.

## S05. Kho 14 tướng và gacha

**Kho Chương 1:** `thanh_giong`, `son_tinh`, `thuy_tinh`, `thach_sanh`, `chu_dong_tu`, `tien_dung` (mới), `mai_an_tiem`, `chu_cuoi`, `tam`, `truong_chi`, `coc_tia`, `nghe_da`, `ma_troi`, `chim_lac`.

- 10 tướng còn lại giữ trong dữ liệu, thêm trường `chapter`. Chưa tới chương thì không hiện ở đâu cả.
- Thưởng di vật trong `events.json` cho tướng chưa mở (`my_chau`) đổi thành nguyên liệu vùng cùng giá trị. `son_tinh`, `thuy_tinh` giữ được.
- Bỏ đổi 50 mảnh lấy tướng (`redeemShards`), vì nó cho phép lấy Sơn Tinh mà không cần quay.

**Tiên Dung** (SR, hỗ trợ, `motion: light`, màu `#F6AD55`, biểu tượng 👑)
- Chỉ số gốc: máu 10800, công 2300, giáp 430, tốc 114, bạo kích 0,05.
- Chiêu 1 **Dải Lụa**, 0 Linh Hỏa: 0,75 sát thương, 25% đẩy lùi 15% thanh lượt.
- Chiêu 2 **Thuyền Rồng**, 2 Linh Hỏa: khiên cả đội bằng 14% máu của Tiên Dung.
- Chiêu 3 **Chọn Người Bến Sông**, 3 Linh Hỏa: một đồng đội được đẩy 50% thanh lượt và xoá 1 hiệu ứng xấu.
- Thức tỉnh **Tiên Dung Dạ Trạch**: bậc 1 máu +10%; bậc 2 chiêu 2 xoá thêm 1 hiệu ứng xấu; bậc 3 xem ULTIMATES_CHAPTER_1.md.
- Tích và lời thoại, chép vào mục Tiên Dung trong `heroes.json`, giữ nguyên từng chữ:

```json
{
"lore": {"mark": "Truyền thuyết", "text": "Công chúa con vua Hùng, không chịu lấy chồng, chỉ thích đi thuyền ngắm sông nước. Nàng quây màn tắm trên bãi cát, nước dội trôi cát, lộ ra chàng trai nghèo Chử Đồng Tử đang trốn. Nàng cho là duyên trời, tự quyết cưới chàng. Vua cha giận, hai vợ chồng ở lại bến sông mở chợ, dạy dân buôn bán. Khi quân vua kéo tới, chỉ trong một đêm, cả lâu đài bay về trời, để lại Đầm Một Đêm.", "src": "Lĩnh Nam chích quái, truyện Đầm Một Đêm"},
"voice": ["Thuyền ta, ta lái. Chồng ta, ta chọn.", "Mất ngai thì mở chợ, có gì mà khóc?"]
}
```

**Hai loại gacha**

| | Gọi Thường | Gọi Thần |
|---|---|---|
| Ra | N 65%, R 35% | SR 97%, SSR 3% |
| Bảo hiểm | 5 lượt chắc có R | 60 lượt chắc có SSR |
| Lượt | Mỗi tháng tặng 1, dừng khi Long Hoàng đạt Thông Mạch. Mua thêm bằng Đồng Tiền, tối đa 5 lượt mỗi tháng | Vé Thần: nhiệm vụ, nhổ đinh; hoặc gom 100 Linh Ngọc đổi 1 vé |
| Mở | Sau miếu đầu tiên, tặng sẵn 3 lượt | Hạ Cao Biền xong, tặng 10 vé |

- Gọi Thần giữ cách chọn trước SSR: trúng SSR thì 50% là người đó, trượt thì lần sau chắc chắn.
- `tokens` cũ đổi thành Vé Thần. Vé và Linh Ngọc vẫn gom được trong Chương 1, màn hình Gọi Thần hiện khoá kèm lý do.
- Trùng tướng thì đổi thành di vật của chính tướng đó: N 3, R 5, SR 10, SSR 20.
- Màn hình tỉ lệ phải hiện đúng số đang dùng.
- Ẩn Tháp Cổ Loa và ba thành tựu `tower*`, **không xoá code**.
- Thành tựu số tướng 8, 16, 24 đổi thành **8, 11, 14**.

**Test phải sửa:** `data.test.ts` đang khoá cứng 24 tướng và 551 ảnh. Đổi sang kiểm tra danh sách 14 tướng Chương 1. Chạy `npm run art:list` để danh sách ảnh tự cập nhật; nội dung art để Boss lo.

**Xong khi:** test tỉ lệ, hai loại bảo hiểm, khoá và mở, trùng tướng, không bao giờ ra tướng ngoài kho.

## S13. Hiệu ứng vẽ tay

Làm **sau S05**. Boss có 7 hình hiệu ứng trắng viền đen, game tô màu theo tướng.

- Thêm loại ảnh `fx`, 512×512, nền trong suốt, không bắt buộc phải có. Hình vẽ hướng sang phải, phe địch thì lật lại.

| Ảnh | Dùng khi |
|---|---|
| `fx/slash` | Đánh gần (`melee`) |
| `fx/smash` | Đập mạnh (`smash`) |
| `fx/shot` | Trúng đòn đánh xa (`ranged`) |
| `fx/stab` | Chiêu có ghi `"fx": "stab"` |
| `fx/fire` | Sát thương Thiêu đốt, hoặc chiêu có ghi `"fx": "fire"` |
| `fx/shield` | Nhận khiên |
| `fx/heal` | Hồi máu |

- Chiêu có thể ghi `"fx"` trong dữ liệu để đổi hình mặc định. Tướng nào dùng hình nào Boss điền sau.
- Nhân màu với ảnh, hoà trộn thường, để giữ viền đen. Hiện nhanh, phóng to rồi tan, theo tốc độ trận.
- Chưa có ảnh thì giữ nguyên hiệu ứng bằng code đang có. Bật giảm chuyển động thì không phóng to, không xoay.
- Đánh nhiều mục tiêu cùng lúc phải dùng lại vật thể, không tạo mới mỗi đòn.
- Thêm 7 hình này vào trang xem ảnh `?art`.

**Xong khi:** test chọn đúng hình theo chiêu và lùi về hiệu ứng cũ khi thiếu ảnh; kết quả trận không đổi; ảnh chụp từng hiệu ứng.

## S06. Di vật, quét ải, rương

- Thắng một ải lần đầu thì mở **Quét**: nhận thưởng ngay, không đánh lại, tốn 1 ngày trong game.
- Mỗi ải rơi di vật của 2 hoặc 3 tướng cố định trong kho Chương 1. Tổng các ải phủ đủ 14 tướng. Danh sách để trong dữ liệu.
- Bắt đầu với 20% mỗi lần quét, bảo hiểm: 6 lần liền không ra thì lần 7 chắc chắn. Hiện rõ tỉ lệ và số lần còn lại.
- **Rương Văn Lang:** mua bằng Đồng Tiền, ra nguyên liệu vùng hoặc di vật ngẫu nhiên. Hiện tỉ lệ. Tách hẳn khỏi quay tướng.
- Không giới hạn số lần quét, chỉ tốn ngày.

**Xong khi:** test bảo hiểm, tỉ lệ, chỉ quét được ải đã thắng, mọi tướng đều có chỗ kiếm di vật.

## S07. Bản đồ mở

- Vào được cả 3 vùng ngay từ đầu, bỏ khoá theo cảnh giới (`regionOpen`). Đại La vẫn cần nhổ đủ 3 đinh.
- Bấm vào quái hoặc ải: hiện cảnh giới của nó. Mạnh hơn trung bình đội từ 6 tầng thì cảnh báo, rồi vẫn cho vào.
- Thắng quái mạnh hơn 6 tầng trở lên: thưởng nhân 2. Thua thì về miếu gần nhất đã hồi sinh, mất 1 ngày như cũ.
- Gợi ý "việc tiếp theo" vẫn dẫn theo thứ tự Phong Châu, Long Biên, Hải Môn, Đại La.

**Xong khi:** test vào vùng 3 ngay từ đầu, cảnh báo, thưởng nhân đôi, chỗ xuất hiện sau khi thua.

## S14. Khung truyện

Phần máy chạy truyện, làm **trước S08**. `src/ui/story.ts` hiện chỉ chạy khung nối tiếp, chưa đủ cho kịch bản mới.

**Khung truyện cần thêm**

| Thứ | Cách chạy |
|---|---|
| Lựa chọn | 2 hoặc 3 nút, mỗi nút một nhánh, xong nhánh thì về mạch chung. Lưu vào save |
| Điều kiện | Khung chỉ hiện khi đã có hoặc chưa có một tướng, một cờ, một lựa chọn |
| Chữ trong kịch bản | `**đậm**` hiện đậm. `*(chỉ dẫn)*` hiện nghiêng, nhỏ, trước câu thoại |
| Khung lắng | Cờ `hush`: nhạc nhỏ hẳn, không rung, không chữ tiếng động to. Dùng ở cảnh 18 và 20 |
| Thoại trong trận | Bong bóng nhỏ cạnh người nói, tự tắt sau khoảng 2 giây theo tốc độ trận, không dừng trận. Gắn với: đầu trận, trùm còn nửa máu, tuyệt kỹ, thắng |

- **Người chỉ có trong truyện:** thêm `data/cast.json`, ảnh ở `cast/<mã>/portrait`, không bắt buộc phải có. Danh sách: `mao`, `huong_dan_vien`, `nguoi_ban_ca`, `me_co_sen`, `ba_chai`, `lac_long_quan`, `au_co`, `dan_lang`. Giọng nói không rõ mặt thì không hiện ảnh. Những người này không xuất hiện trên bản đồ.
- `mao` hiện tên "Lính gác" cho tới lúc An gọi tên ở cảnh 20.
- Hai Thạch Sanh ở cảnh 12 dùng chung ảnh `thach_sanh`.
- Tên người chơi mặc định đổi từ "Lạc An" thành **"An"**. Chỗ hô "AN!" thì viết hoa tên người chơi.

**Không được mất đồ vì truyện**
- Đang có `flags.story_*` bật từ lúc cảnh **bắt đầu**. Đổi thành: xem hết hoặc bỏ qua thì mới đánh dấu và trao tướng, cùng một lần lưu. Tải lại trang giữa cảnh thì xem lại cảnh đó từ đầu.
- **Bỏ qua** dừng ở lựa chọn kế tiếp, vì lựa chọn đổi làng chài. Chọn xong thì bỏ qua tiếp được.

**Công cụ cho Boss:** `?story` khi `npm run dev` hiện danh sách cảnh, bấm là xem ngay, chọn được có hay chưa có Thánh Gióng. Không đụng vào save. Không có trong bản build.

**Xong khi:** test nhánh, điều kiện, bỏ qua dừng ở lựa chọn, tải lại giữa cảnh không mất tướng; ảnh chụp một cảnh có lựa chọn và một trận có thoại.

## S08. Truyện Chương 1

- Chép [STORY_CHAPTER_1.md](STORY_CHAPTER_1.md) vào `data/story.json`, thay toàn bộ truyện cũ. **Giữ nguyên từng chữ.** Câu nào dài quá khung thì tách khung, không cắt câu.
- Trong kịch bản, nhân vật chính tên An. Đưa vào dữ liệu thì thay bằng `{heir}`.

**Cảnh nào ở đâu.** Người chơi đi tự do nên mỗi cảnh gắn với nơi chốn, không gắn với thứ tự:

| Cảnh | Khi nào | Ảnh nền | Trao gì |
|---|---|---|---|
| 1 | Bắt đầu game | `story/museum` | |
| 2, 3, trận 1, 4 | Ngay sau cảnh 1 | `story/prologue_storehouse` | Thạch Sanh |
| 5 | Hồi sinh miếu đầu của Phong Châu | `story/forest_shrine` | Mở Gọi Thường |
| 6 | Lần đầu tới đài trống ở bất cứ vùng nào | `key/summon_scene` | Thánh Gióng |
| 7 | Trước trận Mộc Tinh | `battle_bg/phong_chau/far` | |
| 8 | Nhổ đinh Phong Châu | `story/nail_phong_chau` | |
| 9 | Ngay sau cảnh 8 | `story/ancestors` | |
| 10 | Lần đầu vào chợ Long Biên | `story/market_long_bien` | |
| 11 | Hồi sinh miếu đầu của Long Biên | `story/lake` | Chử Đồng Tử, Tiên Dung |
| 12 | Trước trận Hồ Tinh | `battle_bg/long_bien/far` | |
| 13 | Nhổ đinh Long Biên | `story/nail_long_bien`, rồi `story/market_long_bien` | |
| 14 | Hồi sinh miếu đầu của Hải Môn | `story/hai_mon_shore` | |
| 15 | Trước trận Ngư Tinh | `battle_bg/hai_mon/far` | |
| 16 | Nhổ đinh Hải Môn | `story/nail_hai_mon` | |
| 17 | Trước trận Cao Biền | `battle_bg/dai_la/far` | |
| 18 | Trong trận Cao Biền, xem S09 | | |
| 19 | Thắng Cao Biền | `story/dai_la_fall` | |
| 20 | Ngay sau cảnh 19 | `story/prologue_storehouse` | Cờ `mao`: Chổi của Mão thành Dùi Trống Đồng |
| 21 | Ngay sau cảnh 20 | `story/ending` | Danh hiệu **Long Hoàng** |

**Đi sai thứ tự**
- Tới trận trùm mà chưa xem cảnh trước đó của vùng (6 với Mộc Tinh, 10 và 11 với Hồ Tinh, 14 với Ngư Tinh) thì phát bù ngay trước cảnh gặp trùm. Nhờ vậy vào Đại La chắc chắn đã có đủ 4 tướng truyện.
- Cảnh 6 phát bù thì vẫn trao Thánh Gióng.
- Cảnh 9: đã nhổ đinh Long Biên thì bỏ câu cuối của Âu Cơ ("Trên đinh có ấn của Cao Biền...").
- Gặp chỗ vô lý khác thì hỏi Boss.

**Lựa chọn**
- Cảnh 8: dựng nhà thì làng có nhà mới, trả rừng thì rừng quanh đó dày thêm. Cảnh 13: tha hoặc đuổi cáo con. Hai lựa chọn này chỉ đổi thoại và cảnh vật, không đổi sức mạnh.
- Cảnh 14 có 3 nhánh, làng chài hiện khác nhau. Tên ảnh: `map/hai_mon/sites/village_dike`, `village_wharf`, `village_both`. Chưa có Thánh Gióng thì Thạch Sanh nói câu thay thế ghi trong truyện.

- Sơn Tinh, Thủy Tinh, Mai An Tiêm là khách trong truyện, không vào đội.
- Danh sách ảnh truyện trong `tools/art-spec.mjs` thay bằng các ảnh nền ở bảng trên. Chưa có ảnh thì dùng hình tạm.

**Xong khi:** `test:flow` đi từ cảnh 1 tới "Hết Chương 1"; một test vào Hải Môn trước tiên vẫn không vỡ truyện; bỏ qua truyện vẫn nhận đủ tướng; ảnh chụp mỗi cảnh.

## S09. Cao Biền xoá tên

- Còn 50% máu, Cao Biền xoá lần lượt từng tướng khỏi trận. Trận dừng để người chơi trả lời.
- Mỗi tướng một câu hỏi 3 đáp án về tích của họ. Đúng: quay lại với máu cũ. Sai: vắng mặt 2 lượt phe ta rồi được trả lời lại.
- **Khớp với cảnh 18:** trả lời đúng Thạch Sanh, Thánh Gióng, Chử Đồng Tử hoặc Tiên Dung thì An nói câu của người đó trong cảnh 18, rồi TÙNG!, rồi câu của tướng. Tướng khác chỉ có TÙNG! và câu của tướng.
- Sau đó Cao Biền xoá tên Long Hoàng, chạy thoại cảnh 18 từ "Vậy còn tên ngươi?". Không có câu hỏi: cả đội gọi "AN!", đủ 8 Linh Hỏa.
- Chỉ xảy ra một lần mỗi trận. Chế độ tự động **dừng lại chờ người chơi**, riêng máy mô phỏng thì chọn đúng.
- Câu trả lời là một lệnh của trận, để cùng seed và cùng lệnh vẫn ra cùng kết quả.
- Câu hỏi để trong `data/tales.json`, dữ liệu nhập sẵn trong [TALES_CHAPTER_1.md](TALES_CHAPTER_1.md).

**Xong khi:** test trả lời đúng, sai, trả lời lại, đội chỉ còn Long Hoàng, chơi lại cùng seed.

## S15. Kết chương và hướng dẫn

**Hết Chương 1** (sau cảnh 21)
- Màn "HẾT CHƯƠNG 1": số ngày đã đi, số tướng đã gọi về, số đất đã hồi sinh, các lựa chọn đã làm. Có nút "Đi tiếp".
- Trao 10 Vé Thần và mở Gọi Thần ở đây, dời từ chỗ S05 đang trao lúc hạ Cao Biền. Chỉ trao một lần, tải lại trang không được trao thêm.
- Đi tiếp thì về bản đồ chơi tự do: quét ải, nâng tướng, quay Gọi Thần. Đại La hiện "Cánh cổng chưa mở" cho Chương 2.
- Lưu `chapterDone: 1` để chương sau dùng.

**Hướng dẫn cho luật mới.** Mỗi câu hiện một lần, đúng lúc, tắt được, không chặn thao tác. Lưu là đã xem:

| Lúc nào | Câu |
|---|---|
| Trận đầu có Long Hoàng, sau trận mở đầu | "Người gõ trống mà ngã thì Linh Hỏa hồi chậm hẳn. Nhớ giữ người đó." |
| Tướng chạm trần tu vi | "Tướng đã chạm trần. Long Hoàng lên cảnh giới mới thì cả đội mới đi tiếp được." |
| Đủ điều kiện đột phá | "Long Hoàng đột phá được rồi. Chọn một tướng đi cùng và trụ 8 lượt." |
| Đủ nguyên liệu nâng vũ khí lần đầu | "Vũ khí nâng được rồi. Lên +5 thì mở hiệu ứng riêng." |
| Đủ nguyên liệu thức tỉnh lần đầu | "Đủ di vật để thức tỉnh. Mỗi bậc là một phần ký ức trở về." |
| Mở Quét lần đầu | "Ải đã thắng thì quét được: nhận thưởng ngay, tốn 1 ngày." |

**Màn hình tướng:** chỉ còn 3 mục nâng cấp là Tu vi, Thức tỉnh, Vũ khí. Mỗi mục ghi đang ở đâu, lên nữa được gì, còn thiếu gì và kiếm ở đâu.

**Dọn chữ cũ:** lời khuyên lúc thua trong `ui/flow.ts`, trợ giúp, nhiệm vụ và thành tựu không còn nhắc sao, Linh Ấn, tháp hay 24 tướng. Cập nhật `STATUS.md` và `BATTLE_RULES.md`.

**Xong khi:** test quà hết chương chỉ trao một lần, mỗi hướng dẫn chỉ hiện một lần; `test:flow` chơi tiếp được sau khi hết chương; ảnh chụp màn hết chương và màn hình tướng.

## S10. Cân bằng Chương 1

Chỉ chỉnh số trong `data/`. Dùng `npm run sim`, cập nhật máy chơi cho luật mới. Mục tiêu:

| Điều cần đạt | Mục tiêu |
|---|---|
| Long Hoàng chạm Khai Tâm tầng 9 | Khoảng lúc gặp Mộc Tinh |
| Long Hoàng chạm Dẫn Khí tầng 9 | Trước khi vào Đại La |
| Trận thường, để tự động | Thắng ít nhất 95% |
| Trùm, đánh lần đầu, để tự động | Thắng 30 tới 50% |
| Cao Biền | Không cần quay Gọi Thần vẫn thắng được |
| Một tướng lên bậc 3 | Kịp trong Chương 1 nếu chịu quét |
| Vũ khí của đội chính | Khoảng +5 khi gặp Ngư Tinh, một hoặc hai món +10 trước Cao Biền |

Trong PR ghi bảng số trước và sau. Không đạt mục tiêu nào thì báo, đừng đổi luật để ép cho đạt.

---

## Boss còn nợ sen

Chỉ còn **art thật**, không chặn phiếu nào. Chưa có ảnh thì dùng hình tạm. Phần chữ đã đủ:

| Nội dung | Ở đâu | Cho phiếu |
|---|---|---|
| Truyện, cả 3 lựa chọn cảnh 14 | [STORY_CHAPTER_1.md](STORY_CHAPTER_1.md) | S14, S08 |
| Câu hướng dẫn luật mới | Phiếu S15 ở trên | S15 |
| Tuyệt kỹ bậc 3 | [ULTIMATES_CHAPTER_1.md](ULTIMATES_CHAPTER_1.md) | S04, S05 |
| Tích và lời thoại Tiên Dung | Phiếu S05 ở trên | S05 |
| 14 câu hỏi về tích | [TALES_CHAPTER_1.md](TALES_CHAPTER_1.md) | S09 |

## Hỏi Boss

Ghi trong PR hoặc nhắn chủ dự án chuyển cho Boss:

> **Phiếu:** S0x
> **Vướng:** một câu
> **Cách 1 / Cách 2:** mỗi cách một câu
> **Sen nghiêng về:** cách nào, vì sao

Trong lúc chờ, làm phần khác của cùng phiếu.
