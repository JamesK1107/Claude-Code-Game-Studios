# Mốc A: kết quả kiểm cuối (2026-12-25)

**Bản game đã đo: 459c9b1fd3.** Mã này tính từ index.html và các file .js mà nó nạp; xem lại bằng dòng đầu của `node sim/rules.js`. Mã không đổi trong suốt lượt kiểm.

## Tỉ lệ thắng Chằn Tinh lần đầu
500 ván mỗi kiểu, seed từ 300001 (chưa dùng khi dò số). Bảng đầy đủ: `do-cuoi.md`.

| Kiểu chơi | Thắng | Khoảng tin 95% | Mục tiêu | Đạt | Kẹt |
|---|---|---|---|---|---|
| Lao thẳng tới trùm | 0,0% | 0,0 đến 0,8 | dưới 10% | Có | 0/534 |
| Đi kỹ, không có Gióng | 42,6% | 38,3 đến 47,0 | 35 đến 45% | Có | 0/802 |
| Đi kỹ, Gióng hảo cảm từ 70 | 80,4% | 76,7 đến 83,6 | 70 đến 80% | Sát trần, vượt 0,4 điểm | 0/606 |
| Gióng dưới 70, đi hang ngay | 6,6% | 4,7 đến 9,1 | tối đa 55% | Có | 0/557 |
| Gióng dưới 70, đến hang muộn | 47,8% | 43,5 đến 52,2 | tối đa 55% | Có | 0/556 |

Vì nhóm Gióng thân vượt trần 0,4 điểm, đã đo thêm 1.500 ván seed từ 500001: **78,8%** (76,7 đến 80,8), kẹt 2/1769 (`do-cuoi-giong-than.md`). Tỉ lệ thật nhiều khả năng dưới 80% một chút, nhưng chưa loại được khả năng vượt trần nhẹ.

"Kẹt" là tới tháng 160 vẫn chưa tới được hang trùm. Các ván này không tính vào tỉ lệ thắng. Không ván nào treo.

Kiểu phụ (`do-cuoi-doi-chieu.md`): chỉ bấm "Đánh nhanh" cả ván thì thắng 0% (500 ván), kẹt 18/525. Nhóm không Gióng không thấy lệch do loại ván: giữ lại 44,7%, bỏ đi 44,3%.

## Nhịp chương (số giữa, nhóm đi kỹ)

| Việc | Mục tiêu | Không Gióng | Có Gióng thân |
|---|---|---|---|
| Tháng lên Trúc Cơ | 12 đến 16 | 13 | 13 |
| Tháng lên Kim Đan | 26 đến 32 | 27 | 27 |
| Số lần quay | 11 đến 15 | 14 | 14 |
| Số vòng trận trùm | 10 đến 15 | 13 | 15 |
| Đủ 8 lần quay trước trùm | mọi ván | **85% ván** | gần 100% ván |

Số giữa đạt, nhưng từng ván dao động nhiều: nhóm không Gióng chỉ 52% ván lên Trúc Cơ và 44% ván lên Kim Đan trong đúng khoảng; 13% ván của nhóm này gặp trùm khi chưa tới Kim Đan.

## Trình duyệt
- Hai ván trọn (`node sim/cuoi.js 400001`), hồ sơ mới, đã xóa và tắt bộ nhớ tạm. Chuột thật bấm ở màn đầu và màn kết, người máy bấm phần giữa. Seed 400001 thắng trùm (29 trận, tháng 45), seed 400006 thua trùm (20 trận, tháng 73). Console và mạng sạch. Ảnh `man/cuoi-*.jpg`.
- 10 ván khác khớp từng trận với bản đo, console sạch (`kiem-man.md`). Ảnh từng màn trong `man/`.

## Bảng "Xong khi nào"

| Dòng | Kết quả | Bằng chứng |
|---|---|---|
| Đồng đội đi theo Lạc Quân trên bản đồ | Đạt | `man/map.jpg` |
| Hảo cảm 100 có đủ chỉ số, dưới 100 yếu theo công thức, thẻ ghi rõ | Đạt | rules.js, `man/team-9.jpg` |
| Tiên Dung 50, tướng mới 30; +3, +40, +10 | Đạt, cả 8 tâm nguyện | rules.js |
| Máu giữ sang trận sau, có ít nhất hai cách hồi | Đạt: bế quan, đan, về thành; sàn 30% | rules.js |
| Đánh đúng hành khắc | Không thuộc Mốc A | – |
| Trùm nổi điên tháng 48; thua mất 3 tháng | Đạt | rules.js |
| Tỉ lệ quay đúng bảng; thẻ ghi phẩm, cảnh giới hiện tại và đỉnh | Đạt | rules.js (40.000 lần mỗi ô), `man/team-9.jpg` |
| Bốn mức tỉ lệ thắng Chằn Tinh | Đạt 3 mức; mức Gióng thân sát trần (80,4% rồi 78,8%) | bảng trên |
| Người mới đi hết chương, mỗi lần chỉ gặp một cơ chế mới | Chưa làm, để sau Mốc A | – |

Luật thêm của ban lãnh đạo (cắt gồng theo hảo cảm 70, trùm mạnh dần, gỡ kẹt, ô "Cứu dân" còn lại khi thua, Dã Tượng nhóm Gươm): đạt. Tổng 67/67 mục trong `sim/rules.js`.

## Lỗi và việc còn lại

| Mức | Việc |
|---|---|
| Vừa, hiếm | Còn ván kẹt: 2/1769 ván đi kỹ có Gióng; 18/525 ván chỉ bấm "Đánh nhanh". Xem lại: `node sim/xem.js giongThan 500656`. Người thật có thể chơi khác người máy |
| Vừa | 15% ván đi kỹ không có Gióng chưa đủ 8 lần quay trước trùm, nên chưa mời đích danh được |
| Cần để ý | Mức Gióng thân sát trần; chỉnh trùm khó thêm một chút thì chắc hơn, nhưng nhóm không Gióng cũng giảm theo |
| Nhẹ | Số sát thương, "CẮT GỒNG!" và lửa che tên hoặc thanh máu khoảng 1 giây; coi là hiệu ứng cố ý |

Lỗi 1 đến 9 trong `loi.md` đã xử lý (lỗi 8 và 9 đã xem lại bằng ảnh). Lỗi 10 (kẹt) đã giảm nhiều, còn như bảng trên.

**Chưa kiểm:** âm thanh, màn hình nhỏ hoặc điện thoại, trình duyệt khác Chromium, và cảm giác chơi của người thật.
