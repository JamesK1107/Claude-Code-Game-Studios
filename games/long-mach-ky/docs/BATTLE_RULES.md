# LUẬT TRẬN ĐẤU

Mã nguồn: `src/core/battle/battle.ts`. Cùng seed và cùng lệnh luôn cho cùng kết quả.

## Lượt

Mỗi đơn vị có thanh lượt 0–100%, đầy theo Tốc. Ai đầy trước đi trước. Bằng nhau thì xét Tốc, rồi phe ta, rồi vị trí.

Thứ tự trong một lượt: Cọc ngầm, Thiêu đốt, Độc, sát thương hoãn → Hồi dần → hiệu ứng đầu lượt → vạch Linh Hỏa → kiểm tra Choáng và Ngủ → hành động → hiệu ứng cuối lượt → giảm hồi chiêu và thời gian hiệu ứng.

## Linh Hỏa

Bắt đầu 4, tối đa 8, cả đội dùng chung. Mỗi lượt phe ta thêm một vạch. Đủ 5 vạch hồi 3, lần sau hồi 4, từ lần thứ ba hồi 5.

**Mất tiếng trống:** Long Hoàng ngã thì mỗi vạch cần gấp đôi số lượt và không dùng được chiêu trống, tới khi được hồi sinh.

## Sát thương

`Công × hệ số chiêu × 300 / (300 + Giáp) × bạo kích × (0,97 đến 1,03)`

- Điểm Mệnh: mục tiêu nhận thêm 20%.
- Tỉ lệ dính hiệu ứng: `tỉ lệ gốc × (1 + Chính xác) / (1 + Kháng)`.
- Trùm kháng khống chế: tỉ lệ còn 70%, mỗi lần dính giảm tiếp còn 60%.
- Khiên cộng dồn tối đa 50% máu.

## Thắng thua

Hạ hết các đợt địch là thắng. Cả đội ngã, tính cả Long Hoàng, hoặc quá 100 lượt phe ta, là thua. Đột phá thì trụ đủ số lượt phe ta ghi trong thử thách là thắng. Đội là Long Hoàng và tối đa 5 tướng. Long Hoàng có máu, bị nhắm và dính hiệu ứng như tướng.

## Trùm

| Trùm | Cách đánh |
|---|---|
| Mộc Tinh | Còn Rễ thì thân chỉ nhận 25% sát thương. Phá Rễ phát sáng để chặn Nghiền Nát |
| Hồ Tinh | Ở 70% và 35% máu, hóa thành ba người giống nhau. Hai kẻ giả đánh rất nhẹ |
| Ngư Tinh | Nuốt một tướng. Gây đủ sát thương trong thời hạn để cứu |
| Bóng Cao Biền | Đinh khóa ô Linh Hỏa. Hạt đậu đánh sớm thì nở ra binh yếu. Còn 50% máu thì xóa tên cả đội |

**Xóa tên:** một lần mỗi trận, xảy ra giữa hai lượt. Máu Cao Biền dừng ở 50% cho tới khi mọi tướng được gọi lại và cả đội gọi tên người chơi. Từng tướng còn đứng bị xóa, trận dừng chờ một câu hỏi 3 đáp án. Đúng thì tướng về với máu, khiên, hiệu ứng và hồi chiêu cũ. Sai thì vắng 2 lượt phe ta rồi được hỏi lại đúng câu đó. Không còn ai đứng thì câu hỏi quay lại ngay, không tính thua. Đủ người rồi thì tới tên Long Hoàng: không có câu hỏi, đinh trấn rơi hết và Linh Hỏa đầy 8. Câu trả lời là một lệnh của trận. Tự động vẫn dừng chờ người chơi.
