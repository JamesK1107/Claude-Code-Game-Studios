# Game Brief: Giang Hồ Vô Danh *(guessed)*

## In your words

> "Tôi là một người lớn lên bằng những bộ phim kiếm hiệp tvb tôi luôn muốn trải nghiệm cuộc sống như một hiệp khách qua các thời kì"

> "Tôi muốn làm tựa game cho chính bản thân tôi chơi không phát hành gì hết"

> "Tôi muốn vào tất cả các thời kỳ từ tiểu thuyết cỗ long, kim dung được gặp tương tác, học skill của các nhân vật nỗi tiếng như kiều phong, đoàn dự, dương quá, tiểu lý phi đao vv"

> "Tôi muốn làm game thể loại rougelike, có thể tham khảo cơ chế chiến đấu của Legacy of Shadows"

**Pitch:** Mỗi ván là một đời hiệp khách lạc qua các thời kì Kim Dung và Cổ Long, gặp đại hiệp nào thì học võ công người đó, rồi ghép thành lối đánh của riêng mình.

**Genre:** Action roguelite

**Controls:** WASD di chuyển · chuột để ngắm · chuột trái đánh thường · Space lướt · Q/E/R/F tuyệt kỹ · chuột phải ném ám khí *(guessed)*

**Question:** Lướt né, áp sát và tung tuyệt kỹ của đại hiệp có đủ "đã" để muốn đánh lại ngay không? *(guessed)*

**Hooks:** Học võ từ chính các đại hiệp; cách đối đãi với họ tạo ra tâm cảnh, và tâm cảnh làm mạnh một hệ võ công. *(guessed)*

**Intent:** *payoff builds* *(provisional)*

## Look and references
- Look: thủy mặc, chiêu thức sáng rực trên nền trầm. Mỗi thời kì một màu nhấn: đỏ rượu, xanh cốc sâu, trắng tuyết. Người là hình phẳng đứng trong cảnh 3D, có viền sáng để tách khỏi nền. Tên chiêu và tên trùm hiện bằng thư pháp. Hình nào cũng được vẽ, không emoji, không hình tròn trơn. *(provisional)*
- References: Legacy of Shadows / 侠影录 (nhịp đánh, góc nhìn), phim TVB (nghĩa khí), truyện Kim Dung và Cổ Long (nhân vật, võ công)
- View: 2.5D · Camera: nghiêng từ trên xuống khoảng 54 độ, đi theo nhân vật

## First minute
Đêm mưa ngoài quán rượu, vài tên cướp dạy bạn đánh và lướt. Kiều Phong mời cạn bát rồi truyền Giáng Long. Cả đám cướp ập vào, và bạn thổi bay chúng bằng một chưởng. *(guessed)*

## Challenge
Trùm đầu tiên là trận khó thật sự. Chiêu lớn luôn được báo trước để né. Chết là hết đời, nhưng giữ điểm Kinh Mạch. Thời kì sau địch đông và nhanh hơn. *(provisional)*

## Core loop
- Dọn một khu, nhận 1 trong 3 chỉ điểm võ công.
- Gặp đại hiệp, trò chuyện, học hoặc nâng tuyệt kỹ, đổi tâm cảnh.
- Biết trước hệ của trùm, đổi bộ chiêu, hạ trùm, sang thời kì khác.
- Chết hoặc thắng đều đem điểm Kinh Mạch về mua nâng cấp vĩnh viễn, rồi sang đời mới.

**Đánh nhau:** lướt xuyên đòn rồi đánh trong 2 giây ra đòn phản kích. Đánh trúng làm đầy Thế, Thế đầy đổi thành chấm khí, mỗi tuyệt kỹ tốn một chấm.

**Ba hệ:** Nhu khắc Cương, Cương khắc Âm, Âm khắc Nhu. *(guessed)*

| Hệ | Tâm cảnh | Tuyệt kỹ | Trùm |
|---|---|---|---|
| Cương | Hào Khí | Giáng Long Thập Bát Chưởng (Kiều Phong) | Kim Luân Pháp Vương |
| Âm | Tương Tư | Ám Nhiên Tiêu Hồn Chưởng (Dương Quá) | Thượng Quan Kim Hồng |
| Nhu | Tĩnh Tâm | Lục Mạch Thần Kiếm (Đoàn Dự), Tiểu Lý Phi Đao (Lý Tầm Hoan) | Cưu Ma Trí |

## Goal & fail state
Qua 3 thời kì và hạ trùm cuối. Hết Mệnh là hết đời. *(provisional)*

## Features
- [ ] Trận thử: lướt, đánh thường, phản kích, Giáng Long, lính, trùm Kim Luân Pháp Vương
- [ ] 3 thời kì: Thiên Long, Thần Điêu, giang hồ Tiểu Lý Phi Đao; thứ tự khu và người gặp đổi theo ván
- [ ] 4 đại hiệp, 4 tuyệt kỹ; mỗi người nhớ cách bạn đối đãi
- [ ] Khoảng 20 chỉ điểm đổi cách đánh, không chỉ cộng số
- [ ] 4 loại lính, mỗi loại tấn công một kiểu
- [ ] 3 trùm, xuất hiện với chân dung lớn và tên thư pháp
- [ ] Ám khí hồi riêng, đếm combo
- [ ] Điểm Kinh Mạch giữ qua các đời, tự lưu

## Your systems
- Đi qua các thời kì: in the slice
- Gặp và tương tác với nhân vật: in the slice
- Học tuyệt kỹ: in the slice

## Keep

## Avoid
- Chép tên, hình, nhân vật hay giao diện của Legacy of Shadows *(guessed)*
- Chép nguyên văn truyện, lời phim, hoặc vẽ giống mặt diễn viên thật *(guessed)*

## Out of scope
- Xạ Điêu, Ỷ Thiên, Tiếu Ngạo, Lộc Đỉnh, Sở Lưu Hương, Lục Tiểu Phụng: grow it, mỗi lần một thời kì
- Rèn vũ khí, luyện đan, cốt truyện dài: grow it
- Đỡ đòn: change it after play

## Build order
1. **Trận thử** (sen code, theo `prototypes/giang-ho-vo-danh/docs/SEN.md`), hình tạm.
2. Người chơi chấm cảm giác đánh, chỉnh số. Chưa đạt thì chưa làm bước 3.
3. Một ván trọn vẹn qua 3 thời kì với thoại ngắn.
4. Cốt truyện sâu, viết vào file dữ liệu riêng.
5. Codex vẽ hình thật.

**Kill condition:** Sau hai lần chỉnh mà đánh vẫn không "đã". *(guessed)*

**Who it's for / what they feel:** Chỉ một người chơi, cảm giác mang tuyệt học của các đại hiệp trong người.

**Games you love / don't:** Legacy of Shadows (cách chiến đấu)
