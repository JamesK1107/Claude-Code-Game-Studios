<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Chia việc Chương 1: Thiên Long Bát Bộ

Thiết kế nằm trong `brief.md`. Danh sách hình nằm trong `docs/ART.md`.

## Ai làm gì

- **Claude lo cả code và hình** từ 2026-12-26, chia hai nhóm chạy song song. Sen dừng sau GHVD-3; chỗ nào bên dưới còn ghi Sen là nhóm dev.
- **Nhóm dev:** code, kiểm tra tự động. **Nhóm art:** số hình, vẽ, tự duyệt, gắn hình.
- **Đang làm:** bản chơi thử trọn hồi 1, theo `docs/HOI-1.md`.
- **Người chơi:** chơi thử và chấm.

## Để Boss gắn được mà không sửa luật chơi

- Mọi hình và tiếng khai báo ở một chỗ: `assets/art.json`, dạng `id → đường dẫn, chiều cao (mét), điểm chân`. Code chỉ gọi theo `id`, không viết đường dẫn ở chỗ khác.
- `id` lấy đúng theo `docs/ART.md`. Thiếu hình thì tự dùng bóng tạm, không báo lỗi.
- Đổi hình không được làm đổi vùng đánh, tốc độ hay thời gian đòn.
- Thoại, nhiệm vụ, vật phẩm và chiêu nằm trong file dữ liệu ở `data/`, không viết trong code.

Quy tắc kỹ thuật, nhánh và pull request: theo `docs/SEN.md`. Mỗi mã một nhánh `sen/ghvd-<số>`.

## Trận thử

| Mã | Ai | Việc |
|---|---|---|
| GHVD-1 | Sen, **xong** | Di chuyển, lướt, đánh thường, lính (`docs/SEN.md`, phần 1) |
| GHVD-2 | Sen, **xong** | Thế, chấm khí, Giáng Long (phần 2) |
| GHVD-3 | Sen, **xong** | Trùm (phần 3), đang là Kim Luân theo đề bài cũ |
| GHVD-3B | Dev, **xong** | Phản kích dễ thấy, tư thế chạy, đổi sang Cưu Ma Trí, `art.json` (phần 3B) |
| Chấm | Người chơi | Đánh có "đã" không? **Chưa đạt thì không làm tiếp bên dưới.** |
| GAN-1 | Boss | Gắn hình đợt 1 và tiếng đánh vào trận thử |

## Hồi 1: Kiều Phong

Boss viết đề bài chi tiết có con số cho từng mã sau khi trận thử đạt. Bảng này là phạm vi.

| Mã | Ai | Việc | Cần trước | Xong khi |
|---|---|---|---|---|
| GHVD-4 | Sen | 4 map nhỏ nối nhau, làng, tự lưu, chết về làng | 3 | Đi qua lại không mất tiến độ; tải lại trang vẫn còn; chết về làng và mất 10% bạc |
| GHVD-5 | Sen | Ngũ hành: khắc, sinh, liên chiêu | 3 | Test đủ 25 cặp hệ; thưởng cộng vào nhau, không vượt 65% |
| GHVD-6 | Sen | Cấp, kinh nghiệm, 5 nhánh Kinh Mạch, đổi điểm miễn phí | 4, 5 | Test lên cấp cho đúng điểm; đổi điểm trả lại đủ; địch thấp hơn 3 cấp cho 25% |
| GHVD-7 | Sen | 4 ô skill, 5 chiêu, 3 tầng, thành thục | 5 | Cả 5 chiêu tung được với mọi vũ khí; mỗi tầng thấy khác rõ |
| GHVD-8 | Sen | Đao và Quyền, giáp, ám khí, phẩm chất, minh văn, túi đồ | 5 | Đổi vũ khí là đổi nhịp đánh; 5 minh văn đều có test |
| GHVD-9 | Sen | Rơi đồ, rèn, phân rã, chế thuốc, cửa hàng | 4, 8 | Bạc và nguyên liệu không bao giờ âm; 3 bình thuốc miễn phí mỗi chuyến |
| GHVD-10 | Sen | Thoại, lựa chọn, nhiệm vụ, kết giao | 4 | Thêm một nhiệm vụ mới chỉ cần sửa file dữ liệu |
| GHVD-11 | Sen | Sự kiện ẩn và lời đồn | 10 | Nghỉ ở làng thì đổi chỗ; lời đồn luôn chỉ đúng nơi |
| GHVD-12 | Sen | Kiều Phong kề vai chiến đấu và tỷ thí | 7, 10 | Đồng đội không chắn đường, không cướp hết địch; thắng tỷ thí thì nhận chiêu |
| GHVD-13 | Sen | Ráp thô trọn hồi 1: 3 sự kiện và trùm | 4-12 | Chơi từ đầu đến hạ trùm bằng hình tạm, console không có lỗi |
| GAN-2 | Boss | Gắn hình hồi 1, biểu tượng, nhạc nền, tiếng | 13 | Không còn hình tạm nào trong hồi 1 |
| Chấm | Người chơi | Vòng nhiệm vụ và farm có vui không? | GAN-2 | |

Nên làm theo thứ tự 4, 5, 8, 7, 6, 9, 10, 11, 12, 13.

## Hồi 2: Đoàn Dự, và hồi 3: Hư Trúc

Đề bài viết sau khi người chơi chấm hồi 1.

| Mã | Ai | Việc |
|---|---|---|
| GHVD-14 | Sen | Kiếm và các chiêu mới của hồi 2 |
| GHVD-15 | Sen | Trùm Đinh Xuân Thu |
| GHVD-16 | Sen | Ráp thô hồi 2, có nhánh cứu A Châu |
| GAN-3 | Boss | Gắn hình và âm thanh hồi 2 |
| GHVD-17 | Sen | Côn và các chiêu mới của hồi 3 |
| GHVD-18 | Sen | Trùm Mộ Dung Phục, đổi hệ theo chiêu người chơi vừa dùng |
| GHVD-19 | Sen | Ráp thô hồi 3 và ba kết cục |
| GAN-4 | Boss | Gắn hình và âm thanh hồi 3 |
