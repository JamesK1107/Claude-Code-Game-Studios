<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Game Brief: Trống Trận

## In your words
Bạn có biết game âm nhạc dạng rhythm nào không ví dụ như magic tile 3

1. Thiết bị: chạy thử thì chơi trên web nhưng cần có thể chạy trên device như android
2. Hướng game: Đánh nhau theo nhịp
3. Âm thanh: Nhạc cụ thì tạm dùng các âm thanh của trống được tách ra từ bài nhạc ví dụ như timing chuẩn thì âm đánh ra mới khớp với bài hát

After play: 1. Dùng bài nhạc này để làm nhạc nền đồng thời tách âm trống ra khỏi bài nhạc https://www.youtube.com/watch?v=7wtfhZwyrcc&list=RD7wtfhZwyrcc&start_radio=1

After play: 2. Nhìn vào không biết khi nào nên ấn mũi tên nào

After play: game đang quá khó, và không giống ý của tôi, bạn hãy tham khảo phong cách chiến đấu của dead as dissco

After play: Góc nhìn: 2.5D, nhìn chéo · Độ khó: Dễ thở

After play: Các thứ đã ổn tuy nhiên game đang chưa có nhịp điệu tôi cần bạn thiết kế level design để đảm bảo nếu tôi đánh hết các con quái trong một màn chơi thì nhịp trống khi tạo ra sẽ phối hợp với nhạc nên trở thành một bài nhạc hoàn hảo. có thể dùng file mp3 này

After play: giảm tiếng nhạc xuống và tăng tiếng trống lên hiện tại tiếng trống đang chìm quá

**Pitch:** Bạn là tay trống chiến binh giữa sàn nhảy neon, đánh theo bài nhạc MP3 của chính bạn: mỗi con quái là vài tiếng trống của bài, vòng sáng thu vào nó báo đúng lúc phải đánh. Hạ hết quái trong màn thì tiếng trống của bạn thành cả bộ trống của bài.

**Genre:** rhythm (beat-'em-up theo nhạc, đánh tự do giữa đám đông)

**Controls:** J / Space ĐÁNH (nốt hồng, kick: tự lướt tới con quái của nốt); K PHẢN đòn (nốt vàng, snare); L / Shift NÉ (nốt đỏ, crash). WASD đi lại nếu muốn, không bắt buộc. Điện thoại: chạm nửa trái là ĐÁNH, nút PHẢN / NÉ bên phải. F ở màn đầu: chọn file nhạc khác. Bài đo độ trễ trước bài hát.

**Question:** đánh nhau giữa đám quái mà mỗi cú đấm là một tiếng trống có làm người chơi thấy mình "vào guồng" với bài hát không?

**Hooks:** màn chơi được dựng từ chính bài nhạc: game dò từng phách và từng tiếng trống trong MP3, mỗi tiếng trống thành một nốt, mỗi vài nốt thành một con quái. Hạ hết quái = đánh đủ mọi nốt = bộ trống trọn vẹn. Trượt nốt thì nhạc bị đục đi một nhịp và con quái thoát mất.

**Intent:**

## Look and references
- Look: sàn nhảy neon về đêm *(provisional)*, ô sàn nhìn chéo sáng theo phách, loa và chùm đèn phía sau. Nhân vật là chiến binh nhỏ đeo trống bên hông, dùi trống làm vũ khí. Quái là sinh vật bóng tối có mắt neon, nhún nhảy theo nhạc. Bấm trúng nhịp toé vòng sóng âm, Perfect có vệt sáng và chữ PERFECT. Chi tiết đặc trưng: hàng "nhịp tim" ở đáy màn hình, các vạch phách trôi vào giữa để người chơi thấy lúc nào cần bấm. Mọi hình đều được vẽ: không emoji, không chấm tròn trơn.
- References: Dead as Disco (đánh tự do theo nhạc giữa đám đông, phản đòn khi quái báo hiệu); Crypt of the NecroDancer (quái có kiểu đánh riêng); Magic Tiles 3 (cảm giác bấm theo nhạc, chấm Perfect/Good). Tham khảo, không sao chép.
- View: 2.5D · Camera: nhìn chéo từ trên xuống, tĩnh, cả sàn nhảy trong một khung hình

## First minute
Màn hình đầu mời bạn chạm 8 lần theo tiếng tíc để đo độ trễ của máy. Vài tiếng đếm nhịp, rồi bài nhạc của bạn vang lên; 8 giây đầu chỉ để nghe. Hai con Dơi Nhịp bay vào, trên đầu có chữ J; một vòng hồng thu dần vào con thứ nhất, nốt J trôi về mặt trống dưới đáy. Bấm J đúng lúc vòng chạm con dơi: bạn lướt tới, "bùm" tiếng kick khớp với tiếng trống trong bài, PERFECT. Đánh đủ 2 nốt thì con dơi vỡ. Vào đoạn "Lên Đường", Nhện Nhảy lao tới với chữ K: bấm K đúng lúc, "chát" tiếng snare, phản đòn.

## Challenge
Dễ thở: khung chấm ±0,15 s, đầu bài một nốt mỗi 2 phách, phần lớn bài cũng vậy; chỉ "Bước Đều", "Dồn Dập" và đoạn boss mới mỗi phách một nốt. Trượt nốt ĐÁNH chỉ mất combo; trượt nốt PHẢN (nhện) hay NÉ (boss đập đất) thì mất máu. 100 máu, hồi khi PERFECT và đầu mỗi đoạn; hết máu chơi lại cả bài *(provisional)*. Bài ~2 phút 52, 9 đoạn: Mở Màn, Khởi Động, Lên Đường, Bước Đều, Vượt Núi, Khoảng Lặng (nghỉ, hồi máu), Dồn Dập, Trống Lớn (boss), Kết.

## Core loop
- Quái hiện ra theo bài, mỗi con mang vài nốt (chữ J / K / L trên đầu, nốt trôi ở làn dưới).
- Vòng sáng thu vào con quái: bấm đúng phím đúng lúc, tiếng trống của bạn rơi đúng vào tiếng trống của bài.
- Đánh đủ nốt thì quái vỡ; trượt nốt thì nhạc đục đi, quái thoát mất.
- Hết bài: bảng kết quả đếm số nốt khớp và số quái hạ; đủ hết là BÀI NHẠC HOÀN HẢO.

## Goal & fail state
- Thắng: sống tới hết bài; hoàn hảo khi hạ đủ 88 quái, tức đánh đủ 210 nốt *(provisional)*. Thua: hết máu *(provisional)*.

## Features
- [x] Nhạc là file MP3 của bạn (assets/song.mp3, không đưa lên git); không có file thì bấm F để chọn từ máy
- [x] Bản đồ màn chơi dựng từ bài: dò phách từng nhịp (bài thu tay, tốc độ trôi nhẹ) và tiếng trống trong bài; mỗi nốt là một tiếng trống, mỗi vài nốt là một con quái (tools/make_map.py, chia đoạn trong tools/plan.json)
- [x] Mỗi nốt phát đúng tiếng trống của nó khi bấm trúng: ĐÁNH = kick, PHẢN = snare, NÉ = crash
- [x] Chấm PERFECT / GOOD / LỆCH NHỊP / SAI PHÍM ngay tại nhân vật; trượt nốt thì nhạc đục đi một nhịp rưỡi
- [x] Vòng sáng thu vào con quái báo đúng lúc phải đánh, chữ phím trên đầu, làn nốt dưới đáy chạy theo phách thật của bài
- [x] 3 loại quái (Dơi Nhịp 1–2 nốt ĐÁNH, Bọ Giáp 3–4 nốt ĐÁNH, Nhện Nhảy nốt PHẢN) và boss Trống Lớn (nốt ĐÁNH và NÉ)
- [x] 9 đoạn theo cấu trúc bài, mỗi đoạn có tên, hồi máu khi sang đoạn; bảng bên trái đánh dấu đoạn nào sạch, đoạn nào trượt
- [x] Thanh máu, combo, điểm, bảng kết quả (nốt khớp, quái hạ, quái thoát), chơi lại bằng một phím
- [x] Bài đo độ trễ trước bài hát
- [ ] Điều khiển cảm ứng (nửa trái ĐÁNH, nút PHẢN / NÉ) trên trình duyệt điện thoại Android

## Keep
-

## Avoid
- Tên, hình, nhân vật và giao diện của Magic Tiles 3, Crypt of the NecroDancer hay Dead as Disco

## Out of scope
- Tách hẳn tiếng trống gốc ra khỏi bài (bài vẫn phát nguyên bản, trống của bạn đánh chồng lên): not tested yet: ask for it after play and the AI will try it untested
- Danh sách bài hát có bản quyền: grow it
- Bảng xếp hạng: needs a server: not built yet
- Rung khi bấm trúng: not tested yet: ask for it after play and the AI will try it untested
- Tùy chọn nốt nhanh hơn, nốt ẩn: change it after play
- Bản app Android cài đặt (lần này chạy trong trình duyệt điện thoại)

## Build order
1. Lát cắt: một bài ~2 phút, 4 phòng tới boss, có tim, thua và chơi lại, kết thúc ở bảng kết quả.

---
**Kill condition:** nếu sau hai lần chỉnh, tiếng trống vẫn nghe lệch với bài dù đã bấm đúng.

**Who it's for / what they feel:** người thích game nhịp điệu, muốn cảm giác chính mình đang đánh trống cho ban nhạc.

**Games you love / don't:** Magic Tiles 3 (bấm theo nhạc).
