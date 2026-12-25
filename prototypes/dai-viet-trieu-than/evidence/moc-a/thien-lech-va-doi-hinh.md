# Kiểm người máy đo: loại ván ra Gióng và chọn đội (2026-12-25)

Đo ở bản 01c8b610bf, chỉnh tạm `stage4_power=15, boss_swallow_mult=1.6` để tỉ lệ thắng nằm giữa thang (nếu 0% hay 100% thì không thấy được lệch). Chưa đo lại ở bản có "trùm mạnh dần sau mỗi lần gồng".

## Nhóm "đi kỹ, không có Gióng" có bị lệch không: không thấy lệch
Cách đo chính bỏ các ván quay ra Gióng (chơi 1.112 ván, giữ 402). Cách đối chiếu không bỏ ván nào, ra Gióng thì cho ngồi ngoài.

| Nhóm (Gióng luôn ngồi ngoài) | Ván | Thắng | Khoảng tin 95% | Lần quay | Kim Đan (tháng, TB) |
|---|---|---|---|---|---|
| Mọi ván | 420 | 61,7% | 56,9 đến 66,2 | 24,1 | 12,9 |
| Không ra Gióng (loại được giữ) | 160 | 63,1% | 55,4 đến 70,2 | 23,9 | 12,8 |
| Có ra Gióng (loại bị bỏ) | 260 | 60,8% | 54,7 đến 66,5 | 24,2 | 12,9 |

Chênh 2,3 điểm, nằm trong sai số; phép đo này chỉ thấy chắc được lệch từ khoảng 10 điểm trở lên. Nhóm đo chính với bộ seed khác ra 67,3% (62,5 đến 71,7), cao hơn một chút nhưng khoảng tin vẫn chồng nhau.

Đã kiểm lại sau khi siết nhịp (bản b4805b270d): giữ lại 42,9% (296 ván), bỏ đi 45,0% (120 ván), vẫn không thấy lệch. Chạy lại: `node sim/run.js --games 400 --kinds khongGiong,khongGiongGhe`.

## Người máy có chọn đội hợp lý không: có
Đứng trước hang, thử mọi đội có thể (`node sim/team-lab.js`), 24 ván, 4 trận mỗi đội, nên số chỉ để tham khảo:

| Kiểu | Đội người máy chọn | Trung bình mọi đội | Đội tốt nhất từng ván (chọn sau khi biết kết quả, nên cao hơn thật) |
|---|---|---|---|
| Có Gióng, trùm 18 | 67% | 10% | 71% |
| Không Gióng, trùm 14 | 75% | 29% | 90% |

Thần Kim Quy giúp nhiều nhất khi không có Gióng (+41 điểm so với vắng mặt); Tiên Dung (−26) và Cóc Tía (−23) kém nhất ở trận trùm.
