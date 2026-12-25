# Đại Việt Triệu Thần: art cần cho Chương 1

Lập 2026-12-25 từ brief, `art.js`, `index.html`, `chapter1.js` của `prototypes/dai-viet-trieu-than/`.
Phong cách: webtoon theo `assets/dai-viet-trieu-than/heroes/tran-hung-dao.png` (ảnh tham chiếu cho mọi lần vẽ).
Prompt: `design/art/prompts/dai-viet-trieu-than/<id>.txt`.

**Lưu ý:** game hiện vẽ mọi hình bằng code (`drawFigure`, `tileIcon`, `paper`). Vẽ xong ảnh
vẫn cần một việc riêng bên code để nạp và cắt ảnh.

## Đã có (đã duyệt)

| Nhân vật | File trong `assets/dai-viet-trieu-than/heroes/` | Chỗ còn chưa đúng |
|---|---|---|
| Trần Hưng Đạo | `tran-hung-dao.png` | |
| Tiên Dung | `tien-dung.png` | Đầu gậy sát mép trên. |
| Thánh Gióng (phá ấn) | `thanh-giong.png` | Không thấy rõ hai chân sau của ngựa. Lá tre chạm mép trên. |
| Thánh Gióng (phong ấn) | `thanh-giong-sealed.png` | Xiềng phong ấn nhìn giống vòng sáng hơn là xích. |

3 ảnh sau được duyệt ngày 2026-12-25 (`production/decisions/dai-viet-chuong-1.md`, mục 6).

**Vẽ tiếp chỉ sau khi ảnh đã có được ghép thử vào game** (cùng file, mục 7).

## Cần vẽ (23 ảnh)

Chân dung: 1024x1536 (2:3), nền đầy. Phe ta quay sang phải, địch quay sang trái. Game cắt vuông quanh mặt cho ô nhỏ.

Chỗ dùng chân dung: **T** ô trận (182 x tối đa 162) · **C** thẻ tướng ở Đội hình và Triệu hồi (200x270 đến 285x190, 260x340) · **M** ô bản đồ (96x86) · **S** màn thoại, đột phá, thua, kết chương · **TĐ** màn tiêu đề.

| Đợt | id | Là gì | Chỗ dùng |
|---|---|---|---|
| 1 Tướng | `lac-quan-webtoon` | Lạc Quân, chủ tướng | T C M S TĐ |
| 1 | `ba-trieu-webtoon` | Bà Triệu | T C S TĐ |
| 1 | `nghe-webtoon` | Nghê | T C S |
| 1 | `than-kim-quy-webtoon` | Thần Kim Quy | T C S |
| 2 Địch | `ho-tinh-webtoon` | Hồ Tinh (cáo chín đuôi), ô "Yêu quái" | T M S |
| 2 | `ho-vang-tinh-webtoon` | Hổ Tinh, ô "Đầu lĩnh" (tên file khác để không lẫn Hồ Tinh) | T M |
| 2 | `ngu-tinh-webtoon` | Ngư Tinh | T |
| 2 | `moc-tinh-webtoon` | Mộc Tinh | T |
| 2 | `chan-tinh-webtoon` | Chằn Tinh, boss | T M |
| 2 | `ly-thong-webtoon` | Lý Thông | T M |
| 2 | `tam-ma-webtoon` | Tâm Ma, trận độ kiếp | T |
| 3 Bản đồ | `bg-map` | Nền bản đồ, 1536x1024 cắt 16:9 | màn bản đồ 1280x720 |
| 3 | `icon-thanh` | Thành | M |
| 3 | `icon-hang` | Hang Chằn Tinh | M, chú giải |
| 3 | `icon-linh` | Linh địa | M, chú giải |
| 3 | `icon-bicanh` | Bí cảnh | M, chú giải |
| 3 | `icon-cho` | Chợ | M, chú giải |
| 3 | `icon-kyngo` | Kỳ ngộ | M, chú giải |
| 4 Nền trận | `bg-battle-song` | Bến sông (cột 0-3) | màn trận |
| 4 | `bg-battle-rung` | Rừng (cột 4-6) | màn trận |
| 4 | `bg-battle-nui` | Núi (cột 7-9) | màn trận |
| 4 | `bg-battle-hang` | Hang boss | trận Chằn Tinh |
| 4 | `bg-battle-tam-ma` | Tâm cảnh | trận độ kiếp |

Icon: 1024x1024, nền trong suốt, hiện cỡ khoảng 70 px. Ô "Yêu quái", "Đầu lĩnh", "Lý Thông" dùng lại chân dung cắt mặt, không vẽ icon riêng.

Thứ tự ưu tiên: đợt 1 và 2 (nhân vật) trước, rồi bản đồ, rồi nền trận.

## Tạm: nhân vật và cảnh mới theo kịch bản v3

Nguồn: `design/narrative/dai-viet-chuong-1-v3.md`, mục 10. **v3 chưa được duyệt toàn bộ**, nên phần này
còn có thể đổi. Chưa viết prompt. Đã chốt trong v3: Chu Văn An, Thạch Sanh đi cùng, Tiên Dung đi tìm Chử Đồng Tử.

| id (tạm) | Là gì | Chỗ dùng (chặng) |
|---|---|---|
| `thach-sanh-webtoon` | Thạch Sanh, người đi cùng, chưa vào đội | thoại 2, 3, 5, 6, 7 |
| `chu-van-an-webtoon` | Chu Văn An thời trẻ, người bản địa đầu tiên | thoại 5, 8 |
| `linh-ap-giai-webtoon` | Lính áp giải | thoại 1 |
| `quan-tran-thu-webtoon` | Quan trấn thủ Cổ Loa | thoại 8 |
| `ao-trang-webtoon` | Gã áo trắng (Bạch Kê Tinh), chỉ lộ bóng | thoại 6, 8 |
| `bg-thuyen-giai-tu` | Thuyền giải tù trên sông | thoại và trận 1 |
| `bg-co-loa` | Cổng và phố Cổ Loa (có thể cần 2 ảnh) | chặng 5, 8 |
| `bg-phu-ho-ly` | Phủ họ Lý | chặng 7 |
| `bg-nen-thanh-cu` | Nền thành cũ, bí cảnh | chặng 6 |

Chân dung cùng cỡ 1024x1536, nền cùng cỡ 1536x1024 như trên. Ước khoảng 9 đến 10 ảnh.

## Chưa tính

- Nền màn thoại, kỳ ngộ, chợ, đột phá: giữ nền giấy.
- `design/narrative/dai-viet-chuong-1.md` (kịch bản của bản web, bản nháp 2026-12-25): nháp 2, không thêm nhân vật mới. Được v3 thay nếu v3 được duyệt. Kỳ ngộ chỉ có chữ.
- `design/narrative/kich-ban-chuong-1.md` là kịch bản Chương 1 với dàn khác (Vua Hùng, Lạc hầu Sứ, Dực, Bà Mo, Sơn Tinh, Cao Lỗ, Chử Đồng Tử và các tướng khác). Code của bản thử này chưa dùng, nên chưa đưa vào. Nếu cốt truyện mới dùng thì bổ sung danh sách.
