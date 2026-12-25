# TUYỆT KỸ BẬC 3, CHƯƠNG 1

Chủ dự án duyệt ngày 2026-12-25. Dùng cho phiếu S04 và S05 trong [SEN.md](SEN.md).

## Luật chung

- Lên bậc 3 thì tuyệt kỹ này **thay hẳn chiêu 3**, vẫn mang mã `"3"` để icon và cấp chiêu không đổi.
- Hiệu ứng bậc 2 cộng vào chiêu 3 (`awaken.skill["3"]` của Sơn Tinh và Thủy Tinh) **không cộng vào tuyệt kỹ mới**, vì tuyệt kỹ đã tính sẵn. Nội tại và hiệu ứng bậc 2 ở chiêu 1, 2 vẫn giữ.
- Con số là mức gốc. Cấp chiêu nhân thêm như các chiêu khác.
- Câu hô hiện trong cảnh cắt khi tung tuyệt kỹ. Giữ nguyên từng chữ.
- `sfx` là chữ tượng thanh Boss chọn thêm để đủ dữ liệu.
- Chỉ dùng hiệu ứng đã có trong `src/core/types.ts`, không cần thêm loại mới.

## Danh sách

| Hạng | Tướng | Tuyệt kỹ | Linh Hỏa | Tác dụng | Câu hô |
|---|---|---|---|---|---|
| SSR | **Thánh Gióng** | **Ngựa Sắt Phun Lửa** | 3 | 230% công lên mọi kẻ địch, 60% gây Thiêu đốt 2 lượt. Đủ 5 tầng Vươn Vai thì thêm một nhịp 50% công | Bảy nong cơm, trả giặc một lần! |
| SSR | **Sơn Tinh** | **Nước Dâng, Núi Dâng** | 3 | Khiên cả đội bằng 16% máu Sơn Tinh, Tăng giáp 2 lượt. 70% khiêu khích mọi địch 1 lượt, bản thân Phản đòn 2 lượt | Nước lên một thước, núi lên một trượng. |
| SSR | **Thủy Tinh** | **Năm Nào Cũng Đánh** | 3 | 155% công lên mọi kẻ địch, 50% làm Chậm 1 lượt. Đủ 3 tầng Triều thì đẩy lùi 35% thanh lượt, 40% gây Vỡ giáp 2 lượt, rồi dùng hết Triều | Ta tới muộn. Nhưng ta tới. |
| SR | **Thạch Sanh** | **Cung Vàng Bắn Đại Bàng** | 3 | 300% công lên một địch, bỏ qua 30% giáp, thêm 20% với yêu quái. Gắn Điểm Mệnh 2 lượt | Ta vẫn không giận. |
| SR | **Chử Đồng Tử** | **Một Đêm Dựng Thành** | 3 | Một lần mỗi trận: hồi sinh một đồng đội với 70% máu, cả đội nhận khiên bằng 12% máu của mỗi người | Trời chưa sáng, chưa ai được đi. |
| SR | **Tiên Dung** | **Quây Màn Bến Cát** | 3 | Một đồng đội được đẩy 50% thanh lượt, xoá 1 hiệu ứng xấu, Ẩn thân 1 lượt. Cả đội nhận khiên bằng 8% máu của mỗi người | Ta tự chọn. Cha ta không chọn. |
| R | **Mai An Tiêm** | **Thả Dưa Ra Biển** | 3 | Hồi cả đội bằng 16% máu Mai An Tiêm, Hồi dần 3 lượt, xoá 1 hiệu ứng xấu | Ai vớt được thì ăn, khỏi trả tiền! |
| R | **Chú Cuội** | **Cây Đa Bay Mất** | 3 | Hồi cả đội bằng 17% máu Chú Cuội, 70% Giảm công mọi địch 2 lượt. Đồng đội yếu nhất Ẩn thân 1 lượt | Lần này tôi nói thật! Cây bay thật! |
| R | **Tấm** | **Quả Thị Rụng** | 3 | 250% công lên một địch, tự hồi 20% máu, Tăng công 2 lượt | Giết ta mấy lần rồi, đếm chưa? |
| R | **Trương Chi** | **Chén Ngọc Tan** | 4 | Đẩy lùi mọi địch 15% thanh lượt, 70% làm Ngủ 2 lượt | Nghe thôi, đừng nhìn. |
| R | **Cóc Tía** | **Kiện Lên Thiên Đình** | 1, hồi 3 lượt | Nhận 4 Linh Hỏa, xoá 1 hiệu ứng xấu cho cả đội, 40% làm một địch ngẫu nhiên Choáng 1 lượt | Gọi Trời ra đây nói chuyện! |
| N | **Nghê Đá** | **Bước Khỏi Cửa Đình** | 2 | 85% khiêu khích mọi địch 1 lượt, tự nhận khiên bằng 20% máu, Tăng giáp và Phản đòn 2 lượt | Ngồi nghìn năm, tê chân lắm rồi. |
| N | **Ma Trơi** | **Đèn Dẫn Lối** | 0, hồi 3 lượt | Nhận 2 Linh Hỏa, 50% gây Thiêu đốt mọi địch 2 lượt | Theo ta. Lạc thì thôi. |
| N | **Chim Lạc** | **Bầy Lạc Quanh Mặt Trời** | 2, hồi 2 lượt | Đẩy cả đội 20% thanh lượt, Nhanh 2 lượt | (cả bầy cùng kêu) |

Chim Lạc không có lời: câu hô để trống, chỉ hiện chữ tượng thanh.

## Dữ liệu để nhập

Thêm vào `awaken.ultimate` của từng tướng trong `data/heroes.json`.

```json
{
"thanh_giong": {"id": "3", "name": "Ngựa Sắt Phun Lửa", "cost": 3, "target": "enemies", "anim": "smash", "sfx": "PHỪNG PHỪNG!", "shout": "Bảy nong cơm, trả giặc một lần!", "effects": [{"t": "dmg", "m": 2.3}, {"t": "dmg", "m": 0.5, "need": {"k": "Vươn Vai", "n": 5}}, {"t": "status", "s": "burn", "ch": 0.6, "turns": 2}]},
"son_tinh": {"id": "3", "name": "Nước Dâng, Núi Dâng", "cost": 3, "target": "allies", "anim": "cast", "sfx": "RẦM RẦM!", "shout": "Nước lên một thước, núi lên một trượng.", "effects": [{"t": "shield", "of": "hp", "m": 0.16}, {"t": "status", "s": "defup", "ch": 1, "turns": 2}, {"t": "status", "s": "taunt", "ch": 0.7, "turns": 1, "to": "enemies"}, {"t": "status", "s": "counter", "ch": 1, "turns": 2, "to": "self"}]},
"thuy_tinh": {"id": "3", "name": "Năm Nào Cũng Đánh", "cost": 3, "target": "enemies", "anim": "cast", "sfx": "ÀO ÀO!", "shout": "Ta tới muộn. Nhưng ta tới.", "effects": [{"t": "dmg", "m": 1.55}, {"t": "status", "s": "slow", "ch": 0.5, "turns": 1}, {"t": "gauge", "v": -0.35, "need": {"k": "Triều", "n": 3}}, {"t": "status", "s": "defbreak", "ch": 0.4, "turns": 2, "need": {"k": "Triều", "n": 3}}, {"t": "stack", "k": "Triều", "v": -3, "max": 3, "to": "self", "need": {"k": "Triều", "n": 3}}]},
"thach_sanh": {"id": "3", "name": "Cung Vàng Bắn Đại Bàng", "cost": 3, "target": "enemy", "anim": "ranged", "sfx": "PHẬP!", "shout": "Ta vẫn không giận.", "effects": [{"t": "dmg", "m": 3.0, "pierce": 0.3, "vsTag": {"tag": "yeu", "x": 1.2}}, {"t": "status", "s": "mark", "ch": 1, "turns": 2}]},
"chu_dong_tu": {"id": "3", "name": "Một Đêm Dựng Thành", "cost": 3, "uses": 1, "target": "dead_ally", "anim": "cast", "sfx": "BỪNG!", "shout": "Trời chưa sáng, chưa ai được đi.", "effects": [{"t": "revive", "hp": 0.7}, {"t": "shield", "of": "targetHp", "m": 0.12, "to": "allies"}]},
"tien_dung": {"id": "3", "name": "Quây Màn Bến Cát", "cost": 3, "target": "ally", "anim": "cast", "sfx": "XOẠT!", "shout": "Ta tự chọn. Cha ta không chọn.", "effects": [{"t": "gauge", "v": 0.5}, {"t": "cleanse", "n": 1}, {"t": "status", "s": "hidden", "ch": 1, "turns": 1}, {"t": "shield", "of": "targetHp", "m": 0.08, "to": "allies"}]},
"mai_an_tiem": {"id": "3", "name": "Thả Dưa Ra Biển", "cost": 3, "target": "allies", "anim": "cast", "sfx": "TÙM!", "shout": "Ai vớt được thì ăn, khỏi trả tiền!", "effects": [{"t": "heal", "of": "hp", "m": 0.16}, {"t": "status", "s": "regen", "ch": 1, "turns": 3}, {"t": "cleanse", "n": 1}]},
"chu_cuoi": {"id": "3", "name": "Cây Đa Bay Mất", "cost": 3, "target": "allies", "anim": "cast", "sfx": "XÀO XẠC!", "shout": "Lần này tôi nói thật! Cây bay thật!", "effects": [{"t": "heal", "of": "hp", "m": 0.17}, {"t": "status", "s": "atkdown", "ch": 0.7, "turns": 2, "to": "enemies"}, {"t": "status", "s": "hidden", "ch": 1, "turns": 1, "to": "lowest_ally"}]},
"tam": {"id": "3", "name": "Quả Thị Rụng", "cost": 3, "target": "enemy", "anim": "smash", "sfx": "BỊCH!", "shout": "Giết ta mấy lần rồi, đếm chưa?", "effects": [{"t": "dmg", "m": 2.5}, {"t": "heal", "of": "hp", "m": 0.2, "to": "self"}, {"t": "status", "s": "atkup", "ch": 1, "turns": 2, "to": "self"}]},
"truong_chi": {"id": "3", "name": "Chén Ngọc Tan", "cost": 4, "target": "enemies", "anim": "cast", "sfx": "HÒ Ơ...", "shout": "Nghe thôi, đừng nhìn.", "effects": [{"t": "gauge", "v": -0.15}, {"t": "status", "s": "sleep", "ch": 0.7, "turns": 2}]},
"coc_tia": {"id": "3", "name": "Kiện Lên Thiên Đình", "cost": 1, "cd": 3, "target": "allies", "anim": "cast", "sfx": "KÈN KẸT!", "shout": "Gọi Trời ra đây nói chuyện!", "effects": [{"t": "fire", "v": 4}, {"t": "cleanse", "n": 1}, {"t": "status", "s": "stun", "ch": 0.4, "turns": 1, "to": "random_enemy"}]},
"nghe_da": {"id": "3", "name": "Bước Khỏi Cửa Đình", "cost": 2, "target": "enemies", "anim": "cast", "sfx": "GỪ!", "shout": "Ngồi nghìn năm, tê chân lắm rồi.", "effects": [{"t": "status", "s": "taunt", "ch": 0.85, "turns": 1}, {"t": "shield", "of": "hp", "m": 0.2, "to": "self"}, {"t": "status", "s": "defup", "ch": 1, "turns": 2, "to": "self"}, {"t": "status", "s": "counter", "ch": 1, "turns": 2, "to": "self"}]},
"ma_troi": {"id": "3", "name": "Đèn Dẫn Lối", "cost": 0, "cd": 3, "target": "enemies", "anim": "cast", "sfx": "PHỪNG!", "shout": "Theo ta. Lạc thì thôi.", "effects": [{"t": "fire", "v": 2}, {"t": "status", "s": "burn", "ch": 0.5, "turns": 2}]},
"chim_lac": {"id": "3", "name": "Bầy Lạc Quanh Mặt Trời", "cost": 2, "cd": 2, "target": "allies", "anim": "cast", "sfx": "VÙ VÙ!", "shout": "", "effects": [{"t": "gauge", "v": 0.2}, {"t": "status", "s": "haste", "ch": 1, "turns": 2}]}
}
```

## Chia art bậc 3

| Tướng | Ảnh bậc 3 |
|---|---|
| Thánh Gióng, Sơn Tinh, Thủy Tinh, Thạch Sanh | Bộ mới đầy đủ: mọi tư thế, chân dung, icon |
| 10 tướng còn lại | Chân dung mới. Trong trận dùng hình cũ kèm hào quang |

**Boss vẽ, sen chỉ làm phần code:**
- Thêm trường `awaken.art`: `"full"` cho 4 tướng đầu, `"portrait"` cho 10 tướng còn lại. Thay cho chỗ đang xét `rarity === 'SSR'` trong `core/game.ts`, `ui/heroes.ts` và `tools/art-spec.mjs`.
- `"full"` dùng thư mục `heroes/<id>_awakened/`. `"portrait"` chỉ xin thêm `heroes/<id>_awakened/portrait`.
- Hào quang vẽ bằng code, lấy màu `color` của tướng, nhẹ, không che mặt. Tắt chuyển động khi bật "Giảm chuyển động".
- Chưa có ảnh thì lùi về ảnh thường như hiện nay.

## Cần chơi thử kỹ

- **Chim Lạc cùng Trống Hiệu:** cả hai đẩy lượt cả đội. Không được có đội nào đi mãi không tới lượt địch.
- **Trương Chi:** Ngủ 2 lượt lên cả đội địch, dùng lại liên tục có khoá được trận thường không.
- **Cóc Tía cùng Ma Trơi:** Linh Hỏa có luôn đầy không.

Quá mạnh thì sen báo Boss kèm số đo, đừng tự đổi số.
