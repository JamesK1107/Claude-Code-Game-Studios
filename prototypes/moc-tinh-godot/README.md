<!-- PROTOTYPE - NOT FOR PRODUCTION. Date: 2026-12-25 -->
# Trận Mộc Tinh bằng Godot

**Giả thuyết:** chuyển sang Godot 4.7 (vẫn 2D pixel) làm trận Mộc Tinh đẹp hơn rõ rệt so với bản web, mà luật chơi giữ nguyên tuyệt đối và chạy ổn định 60 fps.

**Trạng thái:** đã dựng và đo xong, chờ người làm game chấm phần nhìn (tiêu chí 2).

## Chạy
```
G:\_Learning\_AI\Godot\Godot_v4.7.2-stable_win64.exe --path G:\_Learning\_AI\_ClaudeCode\Claude-Code-Game-Studios\prototypes\moc-tinh-godot
```
Q W E chọn chiêu, 1–4 chọn người, Tab đổi mục tiêu, Enter đánh, Z X C V là Hệ thống, Space kết thúc lượt, Esc thôi. Chuột dùng được cho mọi thứ.
Thêm `-- demo` để xem một trận ghi sẵn, `-- seed=7` để cố định trận.

## Kết quả
| Tiêu chí | Kết quả |
|---|---|
| Luật giống bản web | 400 trận ghi từ bản web, 27.900 bước: 0 trận lệch (máu, Linh khí, hiệu ứng, ý định địch, số ngẫu nhiên). Cố tình cài một lỗi làm tròn thì phép so báo ngay 70 trận lệch |
| Đẹp hơn rõ | `evidence/so-sanh-*.png`, cùng trận, cùng thời điểm. Người làm game chấm |
| 60 fps | RTX 3060 Ti, 1280×720, bỏ giới hạn: trung bình khoảng 510 fps, 99% khung dưới 2,8 ms, chậm nhất 5,4 ms (12.000 khung). Một lần đo khác, ngay sau các phép thử khác, có 2 khung vượt 16,7 ms (chậm nhất 147 ms); lần sau không lặp lại |

- Sau khi thắng, bản web tung thêm số ngẫu nhiên để rớt trang bị; bản này không có phần đó nên phép so bỏ qua số ngẫu nhiên sau cú đánh thắng.
- Bản này dùng nguyên sprite và hiệu ứng của bản web. Cái mới là ánh sáng: trăng, đuốc hắt màu lên người và đất, bóng đổ, sương, tàn lửa, bụi, lá rơi.
- Không có: tự đánh, âm thanh, bản đồ, triệu hồi, cốt truyện, trang bị, bản điện thoại.

## Kiểm tra lại
- `node tools/export-art.mjs all`: xuất lại hình và số liệu từ bản web (chỉ đọc bản web)
- `node tools/record-golden.mjs`: ghi lại 400 trận mẫu, cần chạy trước khi so
- `Godot_console --headless --path . -s tests/compare.gd`: so luật
- `Godot_console --path . --fixed-fps 60 --disable-vsync -s tests/play.gd -- seed=7`: chơi bằng chuột và phím thật
- `Godot_console --path . -- demo fps=12000`: đo khung hình
