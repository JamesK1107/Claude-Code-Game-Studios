<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Hình cần vẽ cho Chương 1

**Hình Codex và 42 biểu tượng.** Boss lo toàn bộ: viết prompt, Codex vẽ, Boss kiểm và gắn. Biểu tượng Boss vẽ bằng SVG. Hình hỏng phải vẽ lại, nên số lượt Codex sẽ nhiều hơn số hình.

## Quy ước

- **Phong cách:** A, thủy mặc, viền sáng quanh nhân vật thêm bằng script.
- **Lead art toàn quyền** quyết số hình, tự đánh giá và tự duyệt, phối hợp với nhóm dev. Các tấm của một người cùng tỉ lệ thân và cùng điểm chân.
- **Nhân vật:** nền trong suốt, thấy trọn người. **Map:** `nen` là mặt đất nhìn từ trên, `canh-vat` là nhà, cây, đồ vật tách rời trên nền trong suốt.
- **Tên file:** `assets/<thư mục>/<id>_<tấm>.webp`; tranh là `assets/illustrations/<id>.webp`. Khai báo trong `assets/art.json`, ghi nguồn vào `assets/provenance.yaml`.
- Không có chữ trong hình, không giống mặt diễn viên thật.

## Số hình cho mỗi loại

Lead art chốt cùng nhóm dev: có hình khi code thật sự hiện nó lên màn hình.

| Loại | Số tấm | Tấm |
|---|---:|---|
| Người chơi | 9 | dung, chay, chay-2, da, danh, danh-2, chuong, trung, chan-dung |
| Đại hiệp (tỷ thí, kề vai) | 7 | dung, chay, chay-2, da, danh, trung, chan-dung |
| Trùm | 9 | dung, chay, da, danh, trung, chan-dung và 3 tấm cho các chiêu còn lại |
| Lính | 5 | dung, chay, da, danh, trung. Không có chân dung vì lính không nói chuyện |
| Nhân vật truyện chính | 2 | dung, chan-dung |
| Vai phụ | 1 | dung, chân dung cắt từ tấm này |
| Đồ vật trong map | 1 | mỗi món một hình riêng, dùng lại giữa các map |
| Mặt đất | 1 | tấm lát liền mạch, nhìn thẳng từ trên |

Khi có Quyền (GHVD-8), người chơi thêm bộ tay không khoảng 4 tấm: dung, chay, chay-2, da.

**Nhân vật cả chương: 124 hình** = 9 người chơi + 4 tay không + 3 đại hiệp × 7 + 3 trùm × 9 + 9 lính × 5 + 5 người × 2, và 8 vai phụ riêng. 4 người làng dùng chung cho cả ba hồi (thêm 4 hình): **tổng 128**. Số đồ vật của từng map chốt khi có GHVD-4.

## Chuỗi khung hình (từ 2026-12-26)

Người chơi chê hình tĩnh trông như trang truyện, nên người biết đánh dùng chuỗi khung hình thay cho từng tấm lẻ. Một lần vẽ ra một tấm lưới 8 hoặc 12 khung.

| Loại | Số tấm lưới | Khung |
|---|---:|---|
| Người chơi | 6 | đứng, chạy 8 khung, 3 đòn × 4 khung, chưởng, trúng đòn, lướt; đủ hai bộ **đao** và **tay không** |
| Đại hiệp | 2 | chạy 8, hai đòn × 4, đứng 4 |
| Trùm | 3 | chạy 8, đứng 4, bốn chiêu × 4 |
| Lính | 1 | chạy 8, đánh 4 |

Khung số 3 của mỗi đòn là lúc chạm. Hiệu ứng đánh là nét mực trắng (`assets/effects/muc.webp`), code tô màu theo hệ.

## Đợt 1: trận thử (42 hình)

| id | Tấm | Số |
|---|---|---:|
| `nguoi-choi` | đủ 9 | 9 |
| `kieu-phong` | đủ 7 | 7 |
| `cuu-ma-tri` | dung, chay, da, danh (Hỏa Diễm Đao), dap (Bát Nhã Chưởng), dam (Đại Kim Cương Quyền), goi (Ngũ Hỏa Liên Trảm), trung, chan-dung | 9 |
| `cuop-dao`, `cuop-cung` | đủ 5 | 10 |
| `san-nen`, `quan-ruou`, `den-long`, `vo-ruou`, `ban-ghe` | đồ vật | 5 |
| `dau-rong`, `dao-lua` | hiệu ứng | 2 |

Các bảng bên dưới liệt kê **ai và cái gì** cần vẽ; số tấm lấy theo bảng trên.

## Hồi 1: Kiều Phong (26 biểu tượng)

| Xong | Hình | id | Tấm | Thư mục |
|---|---|---|---|---|
| [ ] | Người chơi | `nguoi-choi` | theo bảng số hình | `characters/` |
| [ ] | Kiều Phong | `kieu-phong` | theo bảng số hình | `characters/` |
| [ ] | Đoàn Dự | `doan-du` | theo bảng số hình | `characters/` |
| [ ] | Cưu Ma Trí | `cuu-ma-tri` | theo bảng số hình | `characters/` |
| [ ] | Cướp cầm đao | `cuop-dao` | theo bảng số hình | `characters/` |
| [ ] | Cướp cầm cung | `cuop-cung` | theo bảng số hình | `characters/` |
| [ ] | Đệ tử Cái Bang | `de-tu-cai-bang` | theo bảng số hình | `characters/` |
| [ ] | Hào khách Tụ Hiền Trang | `hao-khach` | theo bảng số hình | `characters/` |
| [ ] | A Châu | `a-chau` | dung, chan-dung | `characters/` |
| [ ] | Khang Mẫn | `khang-man` | dung, chan-dung | `characters/` |
| [ ] | Toàn Quán Thanh | `toan-quan-thanh` | dung | `characters/` |
| [ ] | Tiết Mộ Hoa | `tiet-mo-hoa` | dung | `characters/` |
| [ ] | Chủ quán | `chu-quan` | dung | `characters/` |
| [ ] | Thợ rèn | `tho-ren` | dung | `characters/` |
| [ ] | Thầy thuốc | `thay-thuoc` | dung | `characters/` |
| [ ] | Người kể chuyện | `ke-chuyen` | dung | `characters/` |
| [ ] | Trấn Vô Tích, có Tùng Hạc Lâu | `vo-tich` | nen, canh-vat | `maps/` |
| [ ] | Rừng Hạnh | `rung-hanh` | nen, canh-vat | `maps/` |
| [ ] | Đường núi | `duong-nui` | nen, canh-vat | `maps/` |
| [ ] | Tụ Hiền Trang | `tu-hien-trang` | nen, canh-vat | `maps/` |
| [ ] | Tỉnh dậy trong đêm mưa | `mo-dau` | 1 tranh | `illustrations/` |
| [ ] | Đầu rồng Giáng Long | `dau-rong` | 1 tranh | `illustrations/` |
| [ ] | Tranh bìa, không có chữ | `bia` | 1 tranh | `illustrations/` |

**Biểu tượng:** 5 chiêu; 2 vũ khí × 3 phẩm chất; 3 giáp; 1 ám khí; 5 nguyên liệu (bạc, sắt, thảo dược, tàn trang, Ngũ hành thạch); 1 bình thuốc; 5 dấu ngũ hành.

## Hồi 2: Đoàn Dự (8 biểu tượng)

| Xong | Hình | id | Tấm | Thư mục |
|---|---|---|---|---|
| [ ] | Hư Trúc | `hu-truc` | theo bảng số hình | `characters/` |
| [ ] | Đinh Xuân Thu | `dinh-xuan-thu` | theo bảng số hình | `characters/` |
| [ ] | Lính gác Nhạn Môn | `linh-nhan-mon` | theo bảng số hình | `characters/` |
| [ ] | Đệ tử Tinh Túc | `de-tu-tinh-tuc` | theo bảng số hình | `characters/` |
| [ ] | Đoàn Chính Thuần | `doan-chinh-thuan` | dung, chan-dung | `characters/` |
| [ ] | A Tử | `a-tu` | dung | `characters/` |
| [ ] | Vương Ngữ Yên | `vuong-ngu-yen` | dung | `characters/` |
| [ ] | Tô Tinh Hà | `to-tinh-ha` | dung | `characters/` |
| [ ] | Trấn Tín Dương | `tin-duong` | nen, canh-vat | `maps/` |
| [ ] | Nhạn Môn Quan | `nhan-mon-quan` | nen, canh-vat | `maps/` |
| [ ] | Tiểu Kính Hồ, có cầu đá | `tieu-kinh-ho` | nen, canh-vat | `maps/` |
| [ ] | Lôi Cổ Sơn | `loi-co-son` | nen, canh-vat | `maps/` |
| [ ] | Cầu đá đêm mưa | `cau-da` | 1 tranh | `illustrations/` |

**Biểu tượng:** 5 chiêu; Kiếm × 3 phẩm chất.

## Hồi 3: Hư Trúc (8 biểu tượng)

| Xong | Hình | id | Tấm | Thư mục |
|---|---|---|---|---|
| [ ] | Mộ Dung Phục | `mo-dung-phuc` | theo bảng số hình | `characters/` |
| [ ] | Quân Liêu cầm thương | `lieu-thuong` | theo bảng số hình | `characters/` |
| [ ] | Quân Liêu cầm cung | `lieu-cung` | theo bảng số hình | `characters/` |
| [ ] | Tử sĩ Mộ Dung | `tu-si-mo-dung` | theo bảng số hình | `characters/` |
| [ ] | Mộ Dung Bác | `mo-dung-bac` | dung, chan-dung | `characters/` |
| [ ] | Tiêu Viễn Sơn | `tieu-vien-son` | dung, chan-dung | `characters/` |
| [ ] | Thiên Sơn Đồng Mỗ | `dong-mo` | dung | `characters/` |
| [ ] | Lý Thu Thủy | `ly-thu-thuy` | dung | `characters/` |
| [ ] | Tảo Địa Tăng | `tao-dia-tang` | dung | `characters/` |
| [ ] | Trấn dưới núi Thiếu Thất | `thieu-that` | nen, canh-vat | `maps/` |
| [ ] | Phiêu Diễu Phong và Linh Thứu Cung | `linh-thuu-cung` | nen, canh-vat | `maps/` |
| [ ] | Thiếu Lâm Tự | `thieu-lam` | nen, canh-vat | `maps/` |
| [ ] | Kết cục nguyên tác | `ket-nguyen-tac` | 1 tranh | `illustrations/` |
| [ ] | Kết cục dở dang | `ket-do-dang` | 1 tranh | `illustrations/` |
| [ ] | Kết cục thảo nguyên | `ket-thao-nguyen` | 1 tranh | `illustrations/` |

**Biểu tượng:** 5 chiêu; Côn × 3 phẩm chất.

Nhạn Môn Quan thời chiến ở hồi 3 dùng lại `nhan-mon-quan`, đổi màu và thêm cờ, lửa bằng code.
