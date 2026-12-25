# Cân bằng Chương 1 (S10)

Đo bằng máy chơi: 100 lượt chơi, để tự động, đi đúng thứ tự vùng, nâng vũ khí trước rồi mới lên tầng. Hai cột dùng cùng một máy chơi, chỉ khác số trong `data/`. Đo lại: `N=100 npm run sim`, kết quả ở `test-results/sim-balance.txt` và `sim-combo.txt`.

| Điều cần đạt | Mục tiêu | Trước | Sau |
|---|---|---|---|
| Long Hoàng khi gặp Mộc Tinh | Khoảng Khai Tâm 9 | Khai Tâm 8 (8,2) | Khai Tâm 8 (8,2) |
| Long Hoàng trước Đại La | Dẫn Khí 9 | Dẫn Khí 9 | Dẫn Khí 9 |
| Trận thường | Từ 95% | 99,9% | 99,9% |
| Mộc Tinh, lần đầu | 30 tới 50% | 70% | 47% |
| Hồ Tinh, lần đầu | 30 tới 50% | 100% | 43% |
| Ngư Tinh, lần đầu | 30 tới 50% | 99% | 40% |
| Cao Biền, lần đầu | 30 tới 50% | 20% | 36% |
| Hết chương, không mua lượt gọi | Thắng được | 25/25 | 25/25 |
| Một tướng lên bậc 3, không mua lượt gọi | Kịp nếu chịu quét | 25/25, thêm 28 lần quét | 25/25, thêm 27 lần quét |
| Vũ khí trung bình khi gặp Ngư Tinh | Khoảng +5 | +5,5 | +5,9 |
| Món +10 trước Cao Biền | 1 hoặc 2 | 0,1 | 1,6 |

## Số đã đổi

| Số | Trước | Sau |
|---|---|---|
| Mộc Tinh, máu / công | 52000 / 2500 | 59000 / 2800 |
| Hồ Tinh, máu / công | 50000 / 2700 | 80000 / 4300 |
| Ngư Tinh, máu / công | 70000 / 2800 | 101000 / 4050 |
| Cao Biền, máu / công | 78000 / 2900 | 84000 / 3150 |
| `weapon.stones` | 3 | 5 |
| `battle.coinsPerLevel` | 38 | 48 |

## Ba bộ Boss dặn thử kỹ

30 trận, mỗi trận 100 lượt phe ta, địch gần như không chết, tướng tầng 36, vũ khí +10. Chưa đổi số nào ở đây.

| Đội | Bậc | Lượt ta mỗi lượt địch | Chuỗi lượt ta dài nhất | Địch mất lượt | Linh Hỏa đầy |
|---|---|---|---|---|---|
| Đội thường để so | 0 / 3 | 1,78 / 1,82 | 8 / 8 | 0% / 0% | 0% / 0% |
| Chim Lạc, Trống Hiệu | 0 / 3 | 2,08 / 2,18 | 10 / 10 | 0% / 0% | 0% / 0% |
| Thêm Cóc Tía, Ma Trơi, Tiên Dung | 0 / 3 | 2,64 / 2,66 | 12 / 11 | 0% / 4% | 9% / 26% |
| Trương Chi, Cóc Tía, Ma Trơi | 0 / 3 | 1,91 / 2,46 | 7 / 10 | **60% / 73%** | 26% / 25% |
| Cóc Tía, Ma Trơi, tự động | 0 / 3 | 1,80 / 1,87 | 7 / 8 | 0% / 3% | 8% / 11% |

- Không đội nào đi mãi không tới lượt địch.
- Trương Chi có Cóc Tía và Ma Trơi nuôi Linh Hỏa thì địch thường mất khoảng 3 trong 4 lượt. Chưa khoá hẳn, nhưng rất mạnh. Cần Boss quyết.
- Linh Hỏa không luôn đầy.
