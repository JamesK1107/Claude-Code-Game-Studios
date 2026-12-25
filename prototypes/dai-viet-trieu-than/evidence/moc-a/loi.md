# Mốc A: lỗi và chỗ cần xem (2026-12-25)

Kiểm ba lượt: bản 6fa7148ee1 (5 tướng), 8b87cd4369 (thêm Dã Tượng, Cóc Tía) và 9db8e021a8 (luật mới của ban lãnh đạo). Cột "Bản mới" là tình trạng mới nhất; kết luận cuối ở `ket-qua-cuoi.md`

Không tự sửa. Chạy lại: `node sim/rules.js` (luật), `node sim/check.js` (trình duyệt), `node sim/run.js` (tỉ lệ thắng).

| # | Mức | Lỗi | Cách làm lại | File nghi ngờ | Giữ | Bản mới |
|---|---|---|---|---|---|---|
| 1 | Nặng | Game quá dễ: chỉ đạt 0/4 mức tỉ lệ thắng trùm. Xem `do-1-ban-dau.md` | `node sim/run.js --games 500` | `config.js` | ch1-can-bang | Đã cân bằng ở bản 459c9b1fd3, xem `ket-qua-cuoi.md` |
| 2 | Vừa, hiếm (2 trong 3.689 ván) | Trận bí cảnh không dứt: tới vòng 200 hai Mộc Tinh vẫn hồi máu cho nhau, đội có khiên cộng dồn 602 nên cũng không chết. Không có nút rút lui, người chơi kẹt hẳn | Kiểu `rush` seed 86, bí cảnh cột 8 ở tháng 8, Luyện Khí, 4 người | `index.html` (`foeTurn` Mộc Tinh, khiên không hết hạn) | ch1-can-bang | Đã có luật trận dài, chưa gặp lại |
| 3 | Vừa | Người còn 10% máu sau trận giữ 10%, người gục lại dậy với 30%: để tướng gục thì lợi hơn giữ sống | `node sim/rules.js`, dòng HỎNG duy nhất | `journey.js` (`endBattle`, thiếu mức sàn `hurt_revive`) | moc-a-hanh-trinh | Đã sửa: còn đứng hay gục đều còn 30% |
| 4 | Nhẹ | Tên trong khung máu trên bản đồ bị ép ngang còn 70% (Trần Hưng Đạo) và 73% (Thần Kim Quy) ở cỡ 13px, khó đọc | Vào bản đồ khi đội có hai tướng đó; ảnh `man/map.jpg` | `journey.js` (`drawHealth`, bề ngang 58) | moc-a-hanh-trinh | Đã sửa |
| 5 | Nhẹ | Chữ nổi trang bị đầu trận che tên tướng khi đội 6 người ("Công +10%" đè "Trần Hưng Đạo", "Thánh Gióng"); "Lục Lạc Đồng: khiên" lố ra ngoài thẻ. Tự hết sau 1 giây | Đội 6 có Trần Hưng Đạo và Nghê; ảnh `man/battle.jpg` | `gear.js` (`tag`) | moc-a-trang-bi | Đã sửa phần trang bị, phần còn lại là lỗi 8 |
| 6 | Nặng | Đủ 9 tướng thì thẻ thứ 9 ở màn đội hình rơi xuống đáy màn: nút bí tịch, vào đội, đổi hàng, góp gạo đều nằm ngoài màn hình, không bấm được. Nếu là Thánh Gióng thì không góp gạo được | Quay đủ 7 tướng rồi mở Đội hình (`khongGiong` seed 2); ảnh `man/team.jpg` | `chapter1.js` (`MODES.team`, 4 thẻ một hàng, cao 262) | ch1-can-bang | Đã sửa, xem đủ 9 tướng ở `man/team-9.jpg` |
| 7 | Vừa | Từ 8 tướng, hàng tướng ở màn đột phá tràn hai mép: Lạc Quân và người cuối bị cắt | Đột phá Kim Đan khi có 8 tướng; ảnh `man/unseal.jpg` | `index.html` (`MODES.unseal`, bước 176) | ch1-can-bang | Đã sửa, xem đủ 9 tướng ở `man/unseal-9.jpg` |
| 8 | Nhẹ | Chữ nổi "Khiên" che tên tướng trên thẻ thấp (đội 5 đến 6 người): "Dã Tượng" chỉ còn đọc được "Tượng". Tự hết sau khoảng 1 giây | Đội 6 có Thần Kim Quy, dùng Mai Vàng; ảnh `man/battle.jpg` | `index.html` (`useSkill`, nhánh `shield`, và `pop`) | ch1-can-bang | Đã sửa, xem `man/battle.jpg` |
| 9 | Nhẹ | Dòng "Nguyện" ở màn đội hình bị ép ngang còn 70 đến 71% với Bà Triệu và Dã Tượng, 80% với Trần Hưng Đạo, khó đọc | Mở Đội hình khi có các tướng đó; ảnh `man/team.jpg` | `growth.js` (chữ tâm nguyện dài) | ch1-can-bang | Đã sửa, xem `man/team-9.jpg` |
| 10 | Vừa, hiếm (3 trong 290 ván đi kỹ, 6 trong 214 ván lao thẳng) | Từ khi siết nhịp, có ván thua rồi quay lại mãi, tới tháng 160 vẫn ở Luyện Khí và chưa tới được hang trùm. Không phải treo máy: người chơi vẫn đi được, nhưng không mạnh lên. Người thật có thể chơi khác người máy | `node sim/xem.js khongGiong 185` | `config.js` (nhịp tu vi, sức quái), luật thua | ch1-can-bang | Đã giảm nhiều nhờ luật gỡ kẹt; còn 2/1769 ván đi kỹ, 18/525 ván chỉ đánh nhanh (bản 459c9b1fd3) |

## Đã xem, không tính là lỗi
- "CẮT GỒNG!" đè lên thẻ tướng trong 1,3 giây: hiệu ứng cố ý.
- Số sát thương nổi đè lên tên địch trong dưới 1 giây.

## "Xong khi nào" của Mốc A

| Dòng | Kết quả |
|---|---|
| Đồng đội đi theo Lạc Quân trên bản đồ | Đạt, xem `man/map.jpg` |
| Hảo cảm: công thức, 50 và 30, +3, +40, +10, thẻ ghi rõ | Đạt (cả 8 tâm nguyện) |
| Máu giữ qua trận, có ít nhất hai cách hồi | Đạt: bế quan, đan, về thành |
| Ngũ hành | Không thuộc Mốc A |
| Trùm nổi điên tháng 48, thua mất 3 tháng | Đạt |
| Tỉ lệ quay đúng bảng; Luyện Khí không ra SSR; lần đầu ra Nghê; mời đích danh đúng cảnh giới | Đạt, 40.000 lần mỗi ô |
| Thẻ ghi phẩm, cảnh giới hiện tại và đỉnh | Đạt |
| Cắt gồng hủy đòn nuốt; 8 trang bị riêng | Đạt |
| Bốn mức tỉ lệ thắng Chằn Tinh | Xem `ket-qua-cuoi.md` |
| Mỗi lần chỉ gặp một cơ chế mới | Chưa làm, kế hoạch để sau Mốc A |

Luật: 67/67 mục đạt ở bản 459c9b1fd3 (gồm cắt gồng theo hảo cảm 70, Dã Tượng nhóm Gươm). Console và mạng: sạch qua 10 ván trong Chromium. Cả 10 ván khớp từng trận với bản đo bằng Node.

Chưa kiểm: âm thanh, màn hình nhỏ hoặc điện thoại, cảm giác chơi của người thật.
