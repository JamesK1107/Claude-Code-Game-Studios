<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Review của ban lãnh đạo: Sushi Kim iteration 24 (27/12/2026)

Nguồn: 10 lượt chạy ngầm 14 ngày ([so-lieu.md](so-lieu.md)), ảnh chụp các màn trong thư mục này, và đọc code.
Chưa có người chơi thật trong đợt này: số liệu cho biết luật chạy thế nào, không cho biết chơi có vui không.

## Kết luận chung

Nền tảng chạy ổn, nhưng nâng cấp và AUTO đang thay người chơi đọc khách, và sau ngôi sao thì hết đích.
Sửa lõi trước, vẽ lại hàng loạt sau. Kim vest đen, mái ngố: đạt, cần chỉnh nhỏ.

## A. Lỗi phải sửa

| # | Lỗi | Kiểm chứng | Cách sửa |
|---|---|---|---|
| 1 | Khay chỉ hiện 12 món nhẹ nhất, giấu món đậm và đắt. Kaiseki có thể đòi vị của món bị giấu | Chạy 100 ngày khi đủ 6 món mới và đủ món chợ: Nhím biển bị giấu 100/100, Toro 38/74; 54/2000 thực đơn kaiseki không thể làm đúng hết | Khay hai trang; AUTO và kaiseki dùng đủ kho |
| 2 | Đóng game giữa ca tối rồi mở lại: ca chạy lại từ đầu, xu vẫn giữ | Phục vụ 3 khách, có 207 xu; mở lại vẫn 207 xu, đủ 6 khách chờ lại | Lưu bản chụp đầu ca |
| 3 | Bếp đang cháy mà gần khách nhất vẫn được giao món, dù bếp khác rảnh; lửa không bao giờ tự tắt | 30/30 đơn thử; một ca treo quá 20 phút tới khi dập lửa | Bỏ bếp cháy khỏi danh sách nhận món; lửa tự tắt |
| 4 | Chuyển sang ứng dụng khác 1 giờ, quay lại hũ gần như không tăng | Hũ +0,1 xu, băng chuyền ghi 1.440 xu/giờ | Tính thu nhập vắng mặt khi quay lại |
| 5 | Chạm lúc đang có cận mặt khách bị nuốt mất | Chạm khách: không mở được | Tắt cận mặt rồi xử lý luôn cú chạm |
| 6 | Bỏ dở ca Izakaya là mất ca đêm đó | Đọc code, chưa chạy thử | Dùng chung bản chụp ở lỗi 2 |
| 7 | Một khách ngồi hai chỗ cùng lúc | Thấy ở ảnh play-day6 khi có phòng riêng; hiếm khi chưa có phòng riêng (1/60 tối) | Ưu tiên khách chưa ngồi trong quán |

## B. Cân lại lõi

- Bỏ chợ và bật AUTO vẫn có sao ngày 6, khách hài lòng 100 từ ngày 10.
- Nguyên nhân: khách vào đã 25 điểm, trang trí đủ cấp thêm 16, năm món ★5 thêm 50; tổng 91, vượt mốc khen 90 dù không trúng vị nào.
- Đề xuất:
  1. Khách chưa được mời trúng món thèm thì hài lòng dừng ở 85.
  2. Điểm vui theo cấp món chỉ cộng khi món trúng vị.
  3. Trang trí không còn hạ điểm nhà phê bình cần.
  4. AUTO không tự giành sao: nhà phê bình phải do người chơi mời.
- Đích đo lại: AUTO bỏ chợ không có sao trong 14 ngày; người đọc khách kỹ vẫn có sao ngày 5-6.

## C. Hình ảnh và giao diện

- Chợ: bảng "Nhiệm vụ hôm nay" che hàng cá thứ hai (4 giây đầu).
- Đêm, tab Quán: mô tả phòng riêng chui dưới nút giá.
- Khay 12 món trên điện thoại: thẻ quá hẹp, khó đọc số lượng.
- Chợ, đọc khách, tiêu đề: nửa phải gần như trống trên màn ngang.
- Tiêu đề chưa có Kim.
- Tám tab ban đêm: gộp còn Quán, Thực đơn, Nhân viên, Izakaya; Sưu tập và Nhiệm vụ vào nút sổ.
- Kim mới: dọn mắt phải, chấm ở tay; giày đổi đen cho nổi trên sàn gỗ. Giữ cỡ hiện tại, không phóng gấp đôi (quán sẽ chật lại).

## D. Phát triển thêm

- Khách có tâm trạng: mỗi tối 2 khách đổi một vị, lộ qua một món đồ mới, để sổ không giải sẵn hết.
- Nhà phê bình trở lại: sao 2 và sao 3, mỗi sao mở thêm hàng để mua.
- Trang sổ bị gặm: mời trúng món thèm tự đọc ra thì được một mảnh, ghép thành chuyện của ông chú và từng khách.

## Đã bỏ khỏi danh sách

- "Điện thoại dọc bị cắt mép": lỗi của cách chụp. Chụp lại ở 600x1300 thì đủ.
- "Phóng Kim gấp đôi": trái với yêu cầu quán đỡ chật.

## Thứ tự đề nghị

1. Sửa lỗi A, cân lại lõi B và chỗ chữ bị che ở C.
2. Vẽ lại nhân viên rồi khách theo Kim mới.
3. Phần D và gộp tab.
