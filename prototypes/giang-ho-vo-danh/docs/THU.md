# Cách chạy thử

Mọi lệnh gõ trong thư mục game. Tất cả đều tắt tiếng, ưu tiên thấp, chỉ dùng 2 nhân CPU.

| Vừa sửa | Chạy | Mất khoảng |
|---|---|---|
| Bất cứ code hay dữ liệu nào | `node tools/thu.mjs` | 0 đến 10 giây |
| Hình, hiệu ứng, map | `tools\nhe.cmd tools\chup.mjs map=duong-nui:0:1 chieu=ly-suong` | 20 giây |
| Độ khó | `tools\nhe.cmd tools\novice.mjs 5` | dưới 30 giây |
| Xong cả đợt việc, một lần | `node tools/thu.mjs --het`, rồi `tools\nhe.cmd tools\chup.mjs truyen` | 1 phút |

- `thu.mjs` nhớ bài nào đã đạt. File liên quan không đổi thì bỏ qua bài đó. `--xem` để chỉ liệt kê.
- `thu.mjs` có sẵn một lượt bot chơi hồi 1 không hình.
- `chup.mjs` gộp mọi cảnh trong một lần mở trình duyệt, tự dựng máy chủ riêng, không đụng bản đang chơi. Chỉ một trình duyệt thử chạy mỗi lúc, lượt sau tự chờ.
- Hình lưu ở thư mục tạm `ghvd-thu/hinh`, dùng lại một chỗ nên không đầy ổ C. Cần giữ làm bằng chứng thì chép vào `evidence/`.
- `chup.mjs mo map=...` chụp thêm cú máy mở cảnh; `chup.mjs laHan` chụp La Hán Trận.
- Cảnh cần chụp mà `chup.mjs` chưa có thì thêm một mục vào `WORK`, đừng viết công cụ mới.
