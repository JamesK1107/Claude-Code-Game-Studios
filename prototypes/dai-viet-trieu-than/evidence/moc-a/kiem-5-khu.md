# Bản đồ 5 khu: kiểm độc lập sau cân bằng

Bản game 511489fcf2, 25/12/2026. 500 ván mỗi kiểu, seed từ 1000001 (chưa ai dùng để dò số).

| Kiểu chơi | Đo độc lập (khoảng tin 95%) | Lõi đo | Gộp 1.000 ván | Mục tiêu | Đạt |
|---|---|---|---|---|---|
| Lao thẳng | 0,2% (0 đến 1,1) | 0% | 0,1% | dưới 10% | Có |
| Đi kỹ, không Gióng | 41,2% (37,0 đến 45,6) | 42,2% | 41,7% | 35 đến 45% | Có |
| Đi kỹ, Gióng từ 70 | 72,6% (68,5 đến 76,3) | 77,4% | 75,0% | 70 đến 80% | Có |
| Gióng dưới 70, đi ngay | 7,2% (5,2 đến 9,8) | 9,6% | 8,4% | tối đa 55% | Có |
| Gióng dưới 70, đến muộn | 34,2% (30,2 đến 38,5) | 36,2% | 35,2% | tối đa 55% | Có |

Nhịp (số giữa, hai nhóm đi kỹ): Trúc Cơ tháng 15, Kim Đan tháng 29, 12 lần quay, trận trùm 13 và 15 vòng. Đều đạt.
Luật 71/71. Không lộ tướng. 10/10 ván trình duyệt khớp Node, console sạch. Lưu và mở lại đúng.

## Độ khó các ô cố định, người đi kỹ không Gióng

Máu cả đội lúc thấp nhất trong trận thắng. Không ô nào bị thua.

| Ô | Ván giữa | 10% ván căng nhất |
|---|---|---|
| Hổ Tinh | 58% | 51% trở xuống |
| Giải vây | 58% | 50% trở xuống |
| Chu Văn An | 78% | 63% trở xuống |
| Đầu lĩnh hồi 3 | 95% | 76% trở xuống |
| Bí cảnh | 95% | 89% trở xuống |
| Lý Thông | 96% | 90% trở xuống |
| Canh miếu | 96% | 88% trở xuống |

Từ đầu lĩnh hồi 3 trở đi, trận cốt truyện gần như không làm đội kỹ mất máu, dù đã tăng sức.
Lao thẳng thì Lý Thông và canh miếu còn 84% và 87% ở ván giữa.

## Người chỉ bấm Đánh nhanh

| Ô | Tỉ lệ thua mỗi lần đánh | Thua nhiều nhất trong một ván | Ván rồi cũng thắng |
|---|---|---|---|
| Hổ Tinh | 25% | 1 | 100% |
| Giải vây | 24% | 2 | 100% |
| Bí cảnh (tùy chọn) | 74% | 3 | 23% |
| Lý Thông (tùy chọn) | 52% | 4 | 99% |
| Canh miếu (bắt buộc) | 37% | 3 | 100% |

Không chặn đường: canh miếu ván nào cũng qua. Nhưng ván giữa thua 4 trận trước trùm, 88% tới trùm từ tháng 48 (trùm đã nổi điên), và không ván nào thắng trùm.
1 trong 525 ván không tới được trùm trước tháng 160 (seed 1000247).

## Đã xem, không phải lỗi

Bản trước của file này ghi chữ "Nộ" lố khung 4 đến 6 px. Đó là báo nhầm: chỉ có ở ván tua nhanh, khi nhiều thẻ cùng lao tới 34 px và đè mép nhau thoáng qua.
Máy dò đã đọc đúng canh chữ và bề rộng tối đa từ trước. Nay nó bỏ qua lúc thẻ đang lao ở ván tua nhanh; ván nhịp thật vẫn dò đủ.
