# "Ai còn sống cũng phải thấy hình": đang dở, dừng ngày 25/12/2026

Người dùng bảo dừng. Script: `sim/thay-hinh.js`. Chưa kết luận xong, chưa commit.

## Đã có
Lỗi gốc (Thần Kim Quy còn 1 máu mà không hiện hình) chưa tái hiện được, nguyên nhân chưa chứng minh.

| Bản | Môi trường | Seed | Số trận | Còn sống mà không vẽ ra |
|---|---|---|---|---|
| 01824e7970 (còn `ctx.filter`) | vẽ bằng phần mềm | 1 đến 64 | 64 | 0 |
| 01824e7970 | RTX 3060 Ti | 1 đến 64 | 64 | 0 |
| 01824e7970, ép 1 máu nhiều hơn | RTX 3060 Ti | từ 201 | 44, bị ngắt | 0 |
| 1214cd771b, ép 1 máu nhiều hơn | RTX 3060 Ti | 301 đến 364 | 64 | 0 |

- Máy điều khiển giờ trong trận (mỗi bước 1/60 giây), chưa phải tốc độ thật khi máy nặng.
- Máy dò bắt được 5 kiểu lỗi cài sẵn trên bản 01824e7970. Trên 1214cd771b chỉ 3 kiểu áp dụng được, vì Kim Quy đã có hình toàn thân.
- Lượt seed 1 đến 64 không đếm riêng cảnh Kim Quy còn 1 máu.
- Nghi vấn, chưa chứng minh: người bị che gần kín hoặc kín hẳn 0,1 đến 0,35 giây khi có người hay hiệu ứng ở trước mặt. Gặp ở 1214cd771b: seed 329 bước 319 đến 337 (Lạc Quân), seed 362 bước 505 đến 511 (Hồ Tinh). Chưa có ảnh.
- Giá một lần vẽ, đội 6 đấu Chằn Tinh, RTX 3060 Ti, bản cũ 01824e7970: giữa 2,5 đến 4,1 ms, p99 dưới 7,5 ms, chậm nhất 29,6 ms. Bản trung gian (không ghi mã): giữa 2,4 đến 2,9 ms, p99 dưới 7 ms, chậm nhất 47 ms. Một khung có 16,7 ms.

## Còn lại
1. Kiểm bản b66e126813: 1 máu, sắp gục, được cứu, Tự đánh.
2. Chơi ở tốc độ thật khi máy nặng.
3. Chụp ảnh hai cảnh bị che ở trên, xem có giống điều người chơi thấy không.
4. Chụp lại bộ "người lạ" trên sân đấu mới.

Trình duyệt mở từ dòng lệnh trên máy này không thấy card đồ họa; trình duyệt trong app thì thấy. Lượt chạy gần nhất của script (sau khi thêm phần đo giá vẽ và lưu ảnh cảnh bị che) bị dừng trước khi có kết quả, nên hai phần mới đó chưa chạy thử trọn vẹn.
