# Đại Việt Triệu Thần: art cần cho Chương 1

Lập 2026-12-25 từ brief, `art.js`, `index.html`, `chapter1.js` của `prototypes/dai-viet-trieu-than/`.
Phong cách: webtoon theo `assets/dai-viet-trieu-than/heroes/tran-hung-dao.png` (ảnh tham chiếu cho mọi lần vẽ).
Prompt: `design/art/prompts/dai-viet-trieu-than/<id>.txt`.

9 tướng Mốc A đã dùng ảnh trong game qua `portraits.js` (bản WebP 512x768 và khung cắt mặt);
tướng hoặc địch chưa có ảnh vẫn vẽ bằng code. Thêm ảnh mới thì thêm một dòng vào `CROPS` và `FILES`.

## Đã có (đã duyệt)

| Nhân vật | File trong `assets/dai-viet-trieu-than/heroes/` | Chỗ còn chưa đúng |
|---|---|---|
| Trần Hưng Đạo | `tran-hung-dao.png` | |
| Tiên Dung | `tien-dung.png` | Đầu gậy sát mép trên. |
| Thánh Gióng (phá ấn) | `thanh-giong.png` | Không thấy rõ hai chân sau của ngựa. Lá tre chạm mép trên. |
| Thánh Gióng (phong ấn) | `thanh-giong-sealed.png` | Xiềng phong ấn nhìn giống vòng sáng hơn là xích. |
| Lạc Quân | `lac-quan.png` | Cách tay cầm súng hơi lạ. |
| Bà Triệu | `ba-trieu.png` | |
| Nghê | `nghe.png` | |
| Thần Kim Quy | `than-kim-quy.png` | Mai bị cắt mép trái; chân trước giống đạp nước hơn là giơ lên. |
| Dã Tượng | `da-tuong.png` | Trang phục là đề xuất, chưa có nguồn thời Trần. |
| Cóc Tía | `coc-tia.png` | Da bóng nên hơi giống ếch. |

Duyệt ngày 2026-12-25. 4 ảnh cuối bảng vẽ bằng Codex `gpt-6.3-astra`, mỗi nhân vật 1 ảnh; đợt 1 đã xong.

**Bộ chuyển động Thánh Gióng (phá ấn), duyệt 2026-12-25:** `assets/dai-viet-trieu-than/anim/thanh-giong/`.

| Khung | Canvas | Điểm chân |
|---|---|---|
| `thanh-giong_dung_00`, `_danh_00`, `_trung-don_00`, `_guc_00` | 2048x1700 | (1024, 1560) |
| `thanh-giong_di_00` đến `_03` | 512x640 | (256, 610) |
| `thanh-giong_lua_00` đến `_03` | 768x512 | nguồn lửa ở mép trái |
| `thanh-giong_trieu-hoi_nen`, `_ngua`, `_nguoi` | 1024x1536 | trùng ảnh gốc |

Code chạy: `prototypes/dai-viet-trieu-than/anim.js`, đã nạp trong game.

**Địch, duyệt 2026-12-25:** `assets/dai-viet-trieu-than/monsters/`, vẽ bằng Codex `gpt-6.3-astra`. Chân dung và hai thế Chằn Tinh đã vào game.

| Địch | Chân dung | Toàn thân, nền trong suốt | Canvas, điểm chân |
|---|---|---|---|
| Chằn Tinh | `chan-tinh.png` | `chan-tinh_dung_00.png`, `chan-tinh_gong_00.png` | 1300x1600, (650, 1550) |
| Lý Thông | `ly-thong.png` | `ly-thong_dung_00.png` | 1300x1600, (650, 1550) |
| Mộc Tinh | `moc-tinh.png` | `moc-tinh_dung_00.png` | 1300x1600, (650, 1550) |
| Tâm Ma | `tam-ma.png` | `tam-ma_dung_00.png` (lơ lửng, điểm chân là chóp khói) | 1300x1600, (650, 1550) |
| Hổ Tinh | `ho-vang-tinh.png` | `ho-vang-tinh_dung_00.png` | 1800x1100, (900, 1050) |
| Ngư Tinh | `ngu-tinh.png` | `ngu-tinh_dung_00.png` | 1800x1100, (900, 1050) |
| Hồ Tinh | `ho-tinh.png` | `ho-tinh_dung_00.png` | 1800x1100, (900, 1050) |

## Cần vẽ (đợt 3, 4: 12 ảnh; đợt 2 đã vẽ)

Chân dung: 1024x1536 (2:3), nền đầy. Phe ta quay sang phải, địch quay sang trái. Game cắt vuông quanh mặt cho ô nhỏ.

Chỗ dùng chân dung: **T** ô trận (182 x tối đa 162) · **C** thẻ tướng ở Đội hình và Triệu hồi (200x270 đến 285x190, 260x340) · **M** ô bản đồ (96x86) · **S** màn thoại, đột phá, thua, kết chương · **TĐ** màn tiêu đề.

| Đợt | id | Là gì | Chỗ dùng |
|---|---|---|---|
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

Thứ tự (2026-12-25): bộ thử anim Thánh Gióng → địch, Chằn Tinh trước → bản đồ và icon → nền trận →
hiệu ứng chung → khung giao diện. Người dùng duyệt xong đợt này mới vẽ đợt sau.
Chưa vẽ: tư thế và bước đi của tướng khác (chờ duyệt bộ Gióng), nhân vật và cảnh v3 (chờ chốt v3).
Ảnh mới chưa đưa vào bản web khi Mốc A còn đang cân bằng.

Chằn Tinh có thêm một ảnh tư thế gồng: `chan-tinh_gong_00.png`.

## Đợt 5: hiệu ứng dùng chung

| id | Là gì |
|---|---|
| `fx-chem` | Vệt chém |
| `fx-khien` | Khiên |
| `fx-hoi-mau` | Hồi máu |
| `fx-trung-don` | Trúng đòn |
| `fx-diem-bao` | Điềm báo triệu hồi |

## Đợt 6: khung giao diện

Kiểu co giãn 9 mảnh: góc cố định, cạnh và giữa trơn để kéo dài. Không có chữ trong ảnh.

| id | Là gì |
|---|---|
| `ui-the-r`, `ui-the-sr`, `ui-the-ssr` | Khung thẻ theo phẩm |
| `ui-nut` | Nút: thường, bấm, khóa |
| `ui-bang` | Bảng |
| `ui-thanh-mau`, `ui-thanh-no` | Thanh máu, thanh nộ: khung và ruột rời |

## Quy cách xuất (dùng được cho Godot 4)

- PNG gốc cỡ lớn giữ trong `assets/dai-viet-trieu-than/`. WebP nhỏ chỉ cho bản web.
- Tên chữ thường, không dấu. Khung anim: `<id>_<trang-thai>_<00>.png`.
- Mọi khung của một nhân vật cùng cỡ canvas và cùng điểm chân.
- Ảnh tách lớp: mọi lớp cùng canvas với ảnh gốc.
- Địch có hai bản: chân dung nền đầy và bản toàn thân nền trong suốt.
- Icon, hiệu ứng, khung giao diện: nền trong suốt thật, kiểm bằng kênh alpha chứ không nhìn bằng mắt.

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

## Bản đồ Chương 1 theo 5 hồi (yêu cầu 2026-12-25)

Nguồn: `production/decisions/dai-viet-chuong-1.md`, Mục 3. Thay cho `bg-map` và 5 `bg-battle-*` ở bảng trên.

| id | Là gì | Tình trạng |
|---|---|---|
| `bg-chuong-1` | Bản đồ tổng, 5 khu vực | đã duyệt 2026-12-25: `backgrounds/bg-chuong-1.png` |
| `bg-hoi-1` đến `bg-hoi-5` | Nền từng khu, dùng chung cho lưới ô và trận | hồi 1, 2 đã duyệt, đã vào game; hồi 3 đến 5 chưa vẽ |
| icon ô | `map.js` nhận 12 loại: yeu, elite, bicanh, kyngo, linh, cho, lythong, hang, thanh, tram, luong, truyen | chưa vẽ |
| `bg-thua` | Đội nằm ở màn thua | đề xuất, chờ người dùng quyết |

Hiệu ứng chiêu: `design/art/dai-viet-hieu-ung-chieu.md`.

## Chưa tính

- Nền màn thoại, kỳ ngộ, chợ, đột phá: giữ nền giấy.
- `design/narrative/dai-viet-chuong-1.md` (kịch bản của bản web, bản nháp 2026-12-25): nháp 2, không thêm nhân vật mới. Được v3 thay nếu v3 được duyệt. Kỳ ngộ chỉ có chữ.
- `design/narrative/kich-ban-chuong-1.md` là kịch bản Chương 1 với dàn khác (Vua Hùng, Lạc hầu Sứ, Dực, Bà Mo, Sơn Tinh, Cao Lỗ, Chử Đồng Tử và các tướng khác). Code của bản thử này chưa dùng, nên chưa đưa vào. Nếu cốt truyện mới dùng thì bổ sung danh sách.

## Bộ tư thế trong trận (ưu tiên số 1, góp ý người dùng 2026-12-25)

Mỗi tướng: `dung`, `danh`, `trung-don`, `guc`. Mỗi địch: `dung` (đã duyệt), thêm `danh`, `trung-don`. Tướng quay phải, địch quay trái. Khung tướng 2048x1700, chân (1024,1560); địch dọc 1300x1600, địch ngang 1800x1100. Web: 0,4 lần. Prompt: `design/art/prompts/dai-viet-trieu-than/<ten>-anim-<tu-the>.txt`.

| Nhân vật | Tư thế | Trạng thái |
|---|---|---|
| Thánh Gióng (đã thân) | đủ 4 | Đã duyệt, chạy trong trận; lay-da chờ duyệt |
| 7 địch | dung; Chằn Tinh thêm gong | Đã duyệt, chạy trong trận |
| Lạc Quân | 5 tư thế (có lấy đà) và `ban` (Desert Eagle) | Đã duyệt, đã vào game; trúng đòn còn chuôi gươm cũ |
| Tiên Dung | 5 tư thế (có lấy đà) | Đã duyệt, đã vào game |
| Hồ Tinh | lay-da, danh, trung-don | Đã duyệt, đã vào game |
| Chằn Tinh | lay-da, danh, trung-don | Đã duyệt, đã vào game |
| Nghê, Bà Triệu, Thần Kim Quy | 5 tư thế mỗi vị | Đã duyệt, đã vào game |
| Trần Hưng Đạo, Dã Tượng | 5 tư thế mỗi vị | Đã duyệt, đã vào game |
| Cóc Tía | 5 tư thế | Đã duyệt, đã vào game |
| Thánh Gióng còn phong ấn | 5 tư thế vẽ nhẹ | Đã duyệt, đã vào game; trúng đòn và hết máu có thêm vòng xích sáng |
| Hổ Tinh, Ngư Tinh, Mộc Tinh, Lý Thông, Tâm Ma | lay-da, danh, trung-don | Đã vẽ, chờ duyệt |

Trận mẫu chơi được: `assets/candidates/dai-viet-trieu-than/tu-the/tran-mau.html`.
