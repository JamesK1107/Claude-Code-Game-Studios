# CÂU HỎI TÍCH TƯỚNG, CHƯƠNG 1

Chủ dự án duyệt ngày 2026-12-25. Dùng cho phiếu S09 trong [SEN.md](SEN.md): Cao Biền xoá tên, người chơi chọn điều An nhớ.

## Cách dùng

- Cao Biền hỏi, hiện 3 đáp án. Xáo trộn thứ tự theo seed của trận, để chơi lại cùng seed vẫn giống nhau.
- **Đúng:** hiện TÙNG!, rồi tới câu của tướng khi trở về.
- **Sai:** Cao Biền nói câu chung, tướng vắng mặt 2 lượt phe ta.
- **Được trả lời lại:** An nói câu chung, hỏi lại đúng câu đó.
- Đây là cảnh lắng: không thêm câu đùa hay câu chửi. Giữ nguyên từng chữ.
- `caption` là lời dẫn, không phải lời thoại: Nghê Đá và Chim Lạc không biết nói.
- Sơn Tinh, Thủy Tinh chỉ quay được sau khi hạ Cao Biền, nên hai câu đó chỉ gặp nếu sau này cho đánh lại.

## Danh sách

| Tướng | Cao Biền hỏi | Đúng | Sai | Sai | Khi trở về |
|---|---|---|---|---|---|
| Thạch Sanh | Gã tiều phu ấy có gì đáng nhớ? | **Bị cướp công mà vẫn tha** | Cướp công của Lý Thông | Đốn cả gốc đa bán lấy tiền | Ngươi nhớ đúng rồi. |
| Thánh Gióng | Đứa trẻ ấy đánh giặc xong đi đâu? | **Cưỡi ngựa bay về trời** | Về kinh nhận chức tướng quân | Về làng ăn thêm bảy nong cơm | Giặc còn không? |
| Chử Đồng Tử | Kẻ khố rách ấy đã làm gì? | **Nhường cha chiếc khố duy nhất** | Lấy trộm khố của vua | Bán khố mua thuyền | Cha ta vẫn ấm. |
| Tiên Dung | Nàng công chúa ấy chọn ai? | **Chàng trai nghèo bến sông** | Hoàng tử nước láng giềng | Không ai, nàng đi tu | Ta chưa từng hối hận. |
| Sơn Tinh | Kẻ ấy thắng nhờ đâu? | **Mang sính lễ tới trước** | Tát cạn nước biển | Đấu vật thắng vua Hùng | Núi còn đây. |
| Thủy Tinh | Kẻ thua cuộc ấy làm gì sau đó? | **Năm nào cũng dâng nước đánh** | Bỏ đi, không quay lại | Cưới công chúa khác | Ta lại tới. |
| Mai An Tiêm | Kẻ bị đày ấy sống bằng gì? | **Trồng dưa hấu trên đảo hoang** | Đóng thuyền trốn về | Mò ngọc trai bán cho vua | Dưa chín rồi đấy! |
| Chú Cuội | Kẻ nói dối ấy đang ở đâu? | **Trên cung trăng, dưới gốc đa** | Trong hang của hổ | Dưới đáy giếng làng | Tôi bảo có người nhớ mà! |
| Tấm | Con bé ấy chết rồi hoá thành gì? | **Chim vàng anh, rồi quả thị** | Con cá bống | Bông sen giữa ao | Ta lại về. |
| Trương Chi | Gã lái đò ấy để lại gì? | **Trái tim hoá thành ngọc** | Một con đò bằng vàng | Bài thuốc chữa câm | Nàng nghe thấy không? |
| Cóc Tía | Con vật xấu xí ấy lên trời làm gì? | **Kiện Trời vì không cho mưa** | Xin làm con rể Trời | Học nghề gõ trống | Trời còn nợ ta một trận mưa! |
| Nghê Đá | Cục đá ấy có ích gì? | **Ngồi giữ cửa đình, cửa đền** | Kéo xe cho nhà vua | Trấn giữ đáy sông | *Gầm một tiếng, ngồi xuống đúng chỗ.* |
| Ma Trơi | Đốm lửa ấy là gì? | **Lửa lập loè trên đồng vắng** | Đèn của thuyền câu | Tàn lửa từ lò rèn | Còn người thấy ta à? |
| Chim Lạc | Loài chim ấy bay ở đâu? | **Quanh mặt trống đồng** | Trên lưng ngựa sắt | Trong lồng của vua Hùng | *Cả bầy cùng kêu.* |

## Dữ liệu cho `data/tales.json`

```json
{
"common": {"right_sfx": "TÙNG!", "wrong": {"who": "cao_bien", "text": "Sai rồi. Lại thêm một người không ai nhớ."}, "retry": {"who": "heir", "text": "Khoan. Cho tôi nhớ lại lần nữa."}},
"heroes": {
"thach_sanh": {"ask": "Gã tiều phu ấy có gì đáng nhớ?", "right": "Bị cướp công mà vẫn tha", "wrong": ["Cướp công của Lý Thông", "Đốn cả gốc đa bán lấy tiền"], "back": "Ngươi nhớ đúng rồi."},
"thanh_giong": {"ask": "Đứa trẻ ấy đánh giặc xong đi đâu?", "right": "Cưỡi ngựa bay về trời", "wrong": ["Về kinh nhận chức tướng quân", "Về làng ăn thêm bảy nong cơm"], "back": "Giặc còn không?"},
"chu_dong_tu": {"ask": "Kẻ khố rách ấy đã làm gì?", "right": "Nhường cha chiếc khố duy nhất", "wrong": ["Lấy trộm khố của vua", "Bán khố mua thuyền"], "back": "Cha ta vẫn ấm."},
"tien_dung": {"ask": "Nàng công chúa ấy chọn ai?", "right": "Chàng trai nghèo bến sông", "wrong": ["Hoàng tử nước láng giềng", "Không ai, nàng đi tu"], "back": "Ta chưa từng hối hận."},
"son_tinh": {"ask": "Kẻ ấy thắng nhờ đâu?", "right": "Mang sính lễ tới trước", "wrong": ["Tát cạn nước biển", "Đấu vật thắng vua Hùng"], "back": "Núi còn đây."},
"thuy_tinh": {"ask": "Kẻ thua cuộc ấy làm gì sau đó?", "right": "Năm nào cũng dâng nước đánh", "wrong": ["Bỏ đi, không quay lại", "Cưới công chúa khác"], "back": "Ta lại tới."},
"mai_an_tiem": {"ask": "Kẻ bị đày ấy sống bằng gì?", "right": "Trồng dưa hấu trên đảo hoang", "wrong": ["Đóng thuyền trốn về", "Mò ngọc trai bán cho vua"], "back": "Dưa chín rồi đấy!"},
"chu_cuoi": {"ask": "Kẻ nói dối ấy đang ở đâu?", "right": "Trên cung trăng, dưới gốc đa", "wrong": ["Trong hang của hổ", "Dưới đáy giếng làng"], "back": "Tôi bảo có người nhớ mà!"},
"tam": {"ask": "Con bé ấy chết rồi hoá thành gì?", "right": "Chim vàng anh, rồi quả thị", "wrong": ["Con cá bống", "Bông sen giữa ao"], "back": "Ta lại về."},
"truong_chi": {"ask": "Gã lái đò ấy để lại gì?", "right": "Trái tim hoá thành ngọc", "wrong": ["Một con đò bằng vàng", "Bài thuốc chữa câm"], "back": "Nàng nghe thấy không?"},
"coc_tia": {"ask": "Con vật xấu xí ấy lên trời làm gì?", "right": "Kiện Trời vì không cho mưa", "wrong": ["Xin làm con rể Trời", "Học nghề gõ trống"], "back": "Trời còn nợ ta một trận mưa!"},
"nghe_da": {"ask": "Cục đá ấy có ích gì?", "right": "Ngồi giữ cửa đình, cửa đền", "wrong": ["Kéo xe cho nhà vua", "Trấn giữ đáy sông"], "caption": "Gầm một tiếng, ngồi xuống đúng chỗ."},
"ma_troi": {"ask": "Đốm lửa ấy là gì?", "right": "Lửa lập loè trên đồng vắng", "wrong": ["Đèn của thuyền câu", "Tàn lửa từ lò rèn"], "back": "Còn người thấy ta à?"},
"chim_lac": {"ask": "Loài chim ấy bay ở đâu?", "right": "Quanh mặt trống đồng", "wrong": ["Trên lưng ngựa sắt", "Trong lồng của vua Hùng"], "caption": "Cả bầy cùng kêu."}
}
}
```
