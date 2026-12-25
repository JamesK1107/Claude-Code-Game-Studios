# Đại Việt Triệu Thần: hiệu ứng chiêu

Lập 2026-12-25 từ `HEROES`, `ENEMIES`, `useSkill`, `foeTurn` trong `prototypes/dai-viet-trieu-than/`.
Hình vẽ bằng Codex, phần chuyển động ở `prototypes/dai-viet-trieu-than/fx.js`.

## Cách làm

- **Hiệu ứng chung:** mỗi loại một ảnh trắng xám, nền trong suốt. Game nhuộm màu theo tướng, nên một ảnh dùng cho nhiều chiêu.
- **Tuyệt chiêu:** mỗi tướng một ảnh màu riêng theo điển tích.
- Hiệu ứng nằm trên thẻ tướng, dưới số sát thương, dòng nhật ký, nút và chữ cắt gồng. Dài tối đa 0,7 giây.
- Thiếu ảnh thì `fx.js` vẽ nét đơn giản bằng code. Không đụng luật, số, `rng()` hay nhịp trận.

## Loại chung (16)

| Loại | File | Tình trạng |
|---|---|---|
| Chém | `fx-chem` | đã duyệt 2026-12-25 |
| Khiên | `fx-khien` | đã duyệt 2026-12-25 |
| Hồi máu | `fx-hoi-mau` | đã duyệt 2026-12-25 |
| Đâm | `fx-dam` | đã duyệt (ban lãnh đạo, 2026-12-25), đã vào game |
| Bắn | `fx-ban` | đã duyệt (ban lãnh đạo, 2026-12-25), đã vào game |
| Va đập | `fx-va` | đã duyệt (ban lãnh đạo, 2026-12-25), đã vào game |
| Lửa | `fx-lua` | đã duyệt (ban lãnh đạo, 2026-12-25), đã vào game |
| Sét | `fx-set` | chưa vẽ |
| Nước, mưa | `fx-nuoc` | chưa vẽ |
| Gió | `fx-gio` | chưa vẽ |
| Tăng công | `fx-tang-cong` | chưa vẽ |
| Giảm công | `fx-giam-cong` | chưa vẽ |
| Choáng | `fx-choang` | chưa vẽ |
| Khiêu khích | `fx-khieu-khich` | chưa vẽ |
| Chằn Tinh gồng | `fx-gong` | chưa vẽ |
| Đòn nuốt | `fx-nuot` | chưa vẽ |

Va đập, gió và tăng công không có trong yêu cầu ban đầu; thêm vào vì có chiêu không khớp loại nào khác.

## Tướng (9 x 4)

| Tướng, màu | Chiêu 1 | Chiêu 2 | Chiêu 3 | Tuyệt chiêu (ảnh riêng) |
|---|---|---|---|---|
| Lạc Quân, chàm và vàng | Chém: chém | Desert Eagle: bắn | Hệ Thống Gia Trì: tăng công | Long Hỏa: rồng lửa, dòng dõi Lạc Long Quân |
| Tiên Dung, hồng | Phất Nón: bắn (nón xoay) | Nón Tiên: hồi máu | Mưa Cam Lộ: nước, hồi máu | Cải Tử Hoàn Sinh: gậy và nón thần, tòa thành hiện lên một đêm |
| Trần Hưng Đạo, đỏ | Gươm Lệnh: chém | Hịch Tướng Sĩ: tăng công | Cọc Bạch Đằng: đâm từ dưới lên, choáng | Vạn Kiếp: thuyền chiến và mưa tên lửa (đã duyệt) |
| Bà Triệu, vàng nghệ | Giáo Dài: đâm | Voi Xung Trận: voi trắng húc | Cưỡi Cơn Gió Mạnh: gió | Đạp Sóng Dữ: voi trắng trên đầu sóng, chém cá kình |
| Nghê, đồng | Cắn: chém (vết răng) | Gầm Giữ Cổng: khiêu khích, khiên | Đuôi Lửa: lửa | Trấn Yêu: Nghê đá khổng lồ trước cổng đình, choáng |
| Thần Kim Quy, vàng kim | Đập Mai: va đập | Mai Vàng: khiên | Nỏ Thần: bắn (mưa tên) | Kim Quang Hộ Thể: mai rùa vàng úp trên cả đội |
| Dã Tượng, nâu đất | Quật Vòi: va đập | Voi Chắn Đường: khiêu khích, khiên | Voi Giẫm: voi xám húc | Phá Vây: voi xám phá vòng vây |
| Cóc Tía, tía và lục | Phun Nọc: bắn | Nghiến Răng Gọi Mưa: nước, giảm công | Mưa Rào: nước, hồi máu | Trống Kiện Trời: trống trời và sét |
| Thánh Gióng, đỏ lửa | Đấm: va đập; có Tre Sắt thì chém màu tre | Vươn Vai: tăng công, hồi máu | Tre Đằng Ngà: chém màu tre | Ngựa Sắt Phun Lửa: đã có trong `anim.js` |

## Địch (7)

| Địch | Đòn | Hiệu ứng |
|---|---|---|
| Hồ Tinh (`holy`) | Mê hoặc | giảm công, tím |
| Hổ Tinh (`hotinh`) | Vồ | chém, đỏ cam |
| Ngư Tinh | Quật sóng | nước, xanh ngọc |
| Mộc Tinh | Đánh / hút nhựa cây | va đập / hồi máu, lục |
| Lý Thông | Đâm lén | đâm, tím sẫm |
| Tâm Ma | Vuốt | chém, tím |
| Chằn Tinh | Đánh / gồng / nuốt | va đập / gồng / nuốt |

## Số ảnh

16 loại chung và 8 tuyệt chiêu (Thánh Gióng đã có) là 24 ảnh. Đợt mẫu 4, còn lại 20, chưa tính ảnh phải vẽ lại.
