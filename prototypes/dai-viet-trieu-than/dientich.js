// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Điển tích của tám tướng. Chỉ có chữ, không có luật hay số cân bằng.
//
// Trong `story` và `gearStory`: "Sử chép" là chính sử, "Tương truyền" hoặc "Truyện kể" là truyền thuyết,
// "Trong game" là phóng tác. Điềm báo (`omen`) và câu nói (`line`) của các vị đều là phóng tác,
// riêng câu của Bà Triệu dựa theo lời tương truyền.
// Thánh Gióng có hai câu hiện thân: `line` khi còn phong ấn, `lineFree` khi đã phá ấn (Kim Đan).
// `omen` hiện cả khi chưa triệu hồi: không nêu tên, con vật hay vật chỉ một vị có.
// `basis` ghi nguồn gọn cho người làm game, màn hình không hiện. "Chưa đối chiếu" là chưa đọc được nguyên bản.
'use strict';
window.CH1 = window.CH1 || {};
CH1.lore = {
  tiendung: {
    title: 'Công chúa Tiên Dung, người đầm Nhất Dạ',
    story: 'Truyện kể nàng là con gái vua Hùng, thích dong thuyền ngao du. Nàng gặp chàng Chử Đồng Tử nghèo khó ở bãi sông rồi tự ý kết duyên, khiến vua cha nổi giận. '
      + 'Hai người học đạo, được trao cây gậy và chiếc nón có phép. Khi quân vua kéo tới, nàng không chống lại cha; sau một đêm, cả lâu đài bay về trời, chỉ còn lại đầm nước.',
    omen: 'Mặt đầm lặng gió. Một chiếc nón trôi ngược dòng, dừng lại đúng chỗ ngươi đứng.',
    line: 'Thiếp đã chọn đường nào thì đi hết đường ấy. Điện hạ có theo kịp không?',
    gear: 'Gậy và Nón Thần',
    gearStory: 'Truyện kể cắm gậy, úp nón lên trên thì nửa đêm hiện ra cả tòa thành. Trong game, bóng nón che người bị thương, giúp hồi máu mạnh hơn.',
    wish: 'Có mặt trong đội khi chọn "Câu cùng ông" ở kỳ ngộ Ông chài bên bãi sông.',
    group: '', // có sẵn từ đầu, không triệu hồi
    basis: 'Truyền thuyết: Lĩnh Nam chích quái, truyện Đầm Một Đêm. Phép chữa bệnh chỉ thấy ở dị bản muộn; "Cải Tử Hoàn Sinh" chưa tìm được nguồn, coi là phóng tác.',
  },
  tranhungdao: {
    title: 'Hưng Đạo Đại Vương Trần Quốc Tuấn',
    story: 'Sử chép ông cầm quân nhà Trần chống quân Nguyên, viết hịch khích lệ tướng sĩ và thắng trận cọc gỗ trên sông Bạch Đằng năm 1288. '
      + 'Cha ông mang hận với nhà vua, dặn con giành lại ngôi báu, nhưng ông gác thù nhà để giữ nước. '
      + 'Trước khi mất, ông khuyên vua khoan thư sức dân, coi đó là kế sâu rễ bền gốc.',
    omen: 'Nước sông rút xuống trong đêm. Gió lặng, mà đâu đó có tiếng quân reo rất khẽ.',
    line: 'Quân không cốt đông, cốt một lòng. Ngươi giữ được lòng người, ta giữ cho ngươi thế trận.',
    gear: 'Gươm Sát Thát',
    gearStory: 'Sử có chép quân sĩ nhà Trần thích hai chữ "Sát Thát" lên cánh tay. Thanh gươm mang tên ấy là phóng tác trong game; gươm tuốt ra, cả đội thêm hăng.',
    wish: 'Có mặt trong trận, thắng khi đội ta ít người hơn địch.',
    group: 'guom',
    basis: 'Chính sử: Đại Việt sử ký toàn thư, đọc qua bài báo và Wikipedia trích lại, chưa đối chiếu nguyên bản. Gươm Sát Thát: phóng tác.',
  },
  batrieu: {
    title: 'Nhụy Kiều tướng quân Triệu Thị Trinh',
    story: 'Sử chép năm 248, bà cùng nghĩa quân ở Cửu Chân nổi lên chống nhà Ngô. '
      + 'Tương truyền bà thu phục con voi trắng một ngà chuyên phá ruộng, rồi mặc giáp vàng cưỡi voi ra trận. '
      + 'Khi được khuyên lấy chồng, bà đáp chỉ muốn cưỡi cơn gió mạnh, đạp luồng sóng dữ. Thế cùng, bà tuẫn tiết trên núi Tùng, năm ấy mới ngoài hai mươi.',
    omen: 'Đất rung từng nhịp nặng. Gió từ núi đổ xuống, thổi ngược cả sóng.',
    line: 'Ta cưỡi gió mạnh, đạp sóng dữ, không khom lưng trước ai. Muốn đi cùng ta thì đứng cho thẳng!',
    gear: 'Giáo Voi Trắng',
    gearStory: 'Voi trắng một ngà là truyền thuyết xứ Thanh. Cây giáo là phóng tác trong game: mượn đà voi xông tới, đâm xuyên giáp địch hàng trước.',
    wish: 'Có mặt khi thắng hai trận đầu lĩnh mà không ai trong đội gục.',
    group: 'guom',
    basis: 'Khởi nghĩa 248: chính sử. Voi trắng, núi Tùng: truyền thuyết địa phương. Câu "cưỡi cơn gió mạnh": Thanh Hóa kỷ thắng (Vương Duy Trinh), sử cũ hơn không chép. Tuổi mất: các nguồn ghi 21 đến 23.',
  },
  nghe: {
    title: 'Nghê, linh thú giữ cổng làng',
    story: 'Nghê là linh vật trong tín ngưỡng dân gian, mang dáng chó nhà pha nét sư tử, không phải nhân vật lịch sử. '
      + 'Người Việt đặt tượng nghê trước cổng làng, đình, đền để xua tà khí và canh giữ sự bình yên. '
      + 'Dân gian còn tin nghê biết soi xét, phân biệt kẻ ngay với kẻ gian.',
    omen: 'Leng keng... tiếng lục lạc vang từ đầu làng, mà quanh đó không một bóng người.',
    line: 'Ngửi qua rồi: ngươi láu cá, nhưng không gian. Tạm cho đứng sau lưng ta.',
    gear: 'Lục Lạc Đồng',
    gearStory: 'Nhiều tượng nghê cổ có chạm chuỗi đeo ở cổ. Lục lạc đồng là phóng tác trong game: chuông rung báo có yêu, Nghê dựng sẵn khiên trước khi địch tới.',
    wish: 'Cứu dân ở xóm chài: thắng trận giải vây.',
    group: 'lua',
    basis: 'Tín ngưỡng dân gian và mỹ thuật đình làng. Chuỗi đeo cổ: mới thấy ở một mô tả tượng thế kỷ 17. Tính kiêu và lời nói: phóng tác.',
  },
  kimquy: {
    title: 'Thần Kim Quy, sứ giả Thanh Giang',
    story: 'Truyện kể An Dương Vương xây thành Cổ Loa, cứ xây lại đổ, cho tới khi Rùa Vàng nổi lên mặt nước, giúp vua trừ yêu gà trắng để thành đứng vững. '
      + 'Trước khi về nước, thần trao một chiếc vuốt để làm lẫy nỏ. '
      + 'Về sau lẫy bị tráo, thành mất. Rùa Vàng hiện lên lần cuối, chỉ cho vua thấy giặc ngồi ngay sau lưng.',
    omen: 'Mặt nước lặng bỗng gợn từng vòng đều đặn. Có ai đang nghe, rất kiên nhẫn.',
    line: 'Thành cao đến mấy cũng đổ từ bên trong. Lần này, hãy nghe ta, nhìn sau lưng trước.',
    gear: 'Vuốt Nỏ Thần',
    gearStory: 'Truyện kể vuốt rùa làm lẫy thì nỏ thần bắn đâu thắng đó. Trong game, thần giữ lại một chiếc vuốt để gia cố mai vàng, khiên che đội dày hơn.',
    wish: 'Tìm lại chiếc lẫy nỏ gãy của An Dương Vương.',
    group: 'huong',
    basis: 'Truyền thuyết: Lĩnh Nam chích quái, truyện Rùa Vàng. Người làm nỏ là Cao Lỗ. Vuốt tăng khiên: phóng tác.',
  },
  thanhgiong: {
    title: 'Phù Đổng Thiên Vương, một trong Tứ Bất Tử',
    story: 'Truyện kể đời vua Hùng, cậu bé làng Phù Đổng lên ba vẫn chưa biết nói. Nghe sứ giả tìm người cứu nước, cậu cất tiếng xin đi đánh giặc Ân. '
      + 'Dân làng góp gạo nuôi, cậu lớn nhanh như thổi, vươn vai thành tráng sĩ, cưỡi ngựa sắt phun lửa ra trận. '
      + 'Tan giặc, Gióng lên núi Sóc, cởi giáp sắt để lại rồi cùng ngựa bay về trời.',
    omen: 'Sáng ra, ruộng lúa in những vết chân rất lớn. Bếp cả làng đã đỏ lửa từ nửa đêm.',
    line: 'Mẹ ơi, cho con đi đánh giặc! Con còn bé, nhưng con không sợ đâu!',
    lineFree: 'Giặc còn thì ta còn đánh. Xong việc, ta không xin gì cho mình.',
    gear: 'Tre Sắt',
    gearStory: 'Truyện kể vũ khí gãy giữa trận, Gióng nhổ tre bên đường quật giặc. Tre hóa sắt là phóng tác trong game; phá ấn mới cầm nổi, mỗi nhát quét thêm một địch.',
    wish: 'Được dân góp gạo. Bấm Góp gạo trên thẻ của Gióng ở màn đội hình.',
    group: 'huong',
    basis: 'Truyền thuyết: Lĩnh Nam chích quái, truyện Đổng Thiên Vương. Vũ khí gãy, nhổ tre: bản Nguyễn Đổng Chi, không có trong Lĩnh Nam chích quái. Phong ấn: phóng tác.',
  },
  datuong: {
    title: 'Dã Tượng, người thuần voi nhà Trần',
    story: 'Sử chép ông là gia nô thân tín của một vị đại vương nhà Trần. Khi thủy quân tan trận, chủ tướng định rút đường núi, ông can rằng người bạn giữ thuyền chưa thấy chủ thì nhất định không đi; quả đúng như vậy. '
      + 'Có lần được hỏi chuyện giành ngôi, ông khuyên chủ giữ trọn trung hiếu, thà già đời làm gia nô. '
      + 'Tương truyền ông giỏi thuần voi, từng chỉ huy voi chiến nhà Trần.',
    omen: 'Cây rừng lay từng nhịp chậm. Một lối mòn mới mở ra, không có dấu rìu.',
    line: 'Tôi là Dã Tượng. Không cần chức tước. Cần người chắn đường thì gọi tôi.',
    gear: 'Móc Voi',
    gearStory: 'Người quản tượng dùng móc để điều khiển voi. Chiếc móc này là phóng tác trong game: ghì voi đứng vững, đỡ đòn nhẹ hơn khi khiêu khích địch.',
    wish: 'Có mặt khi thắng một trận đầu lĩnh mà Lạc Quân không gục.',
    group: 'guom',
    basis: 'Chủ tướng là Trần Hưng Đạo, bạn giữ thuyền là Yết Kiêu; không nêu tên trên màn hình vì có thể chưa triệu hồi. Chuyện Bãi Tân và lời khuyên trung hiếu: Đại Việt sử ký toàn thư, đọc qua bài trích lại, chưa đối chiếu nguyên bản. Thuần voi, chỉ huy tượng binh: chỉ thấy ở bài viết đời sau.',
  },
  coctia: {
    title: 'Cóc Tía, cậu ông Trời',
    story: 'Truyện kể trời hạn lâu ngày, muôn loài chết khát, Cóc bèn lên thiên đình kiện Trời; dọc đường có thêm nhiều con vật xin đi cùng. '
      + 'Cóc xếp bạn mai phục rồi đánh trống đòi lẽ, quân nhà trời ra bao nhiêu cũng thua. '
      + 'Trời đành làm hòa, cho mưa xuống và dặn từ nay cần mưa thì chỉ việc nghiến răng.',
    omen: 'Trống vang ba hồi giữa trời nắng gắt. Mây đen ùn ùn kéo tới, như bị ai đòi nợ.',
    line: 'Ta nhỏ thật, nhưng lẽ phải thì không nhỏ. Trời ta còn kiện, sợ gì ai!',
    gear: 'Trống Thiên Đình',
    gearStory: 'Truyện có cảnh Cóc đánh trống trước cửa nhà Trời. Mang trống theo người là phóng tác trong game: vào trận đã hăng, có sẵn nộ.',
    wish: 'Có mặt trong đội khi chọn "Đưa lương cho dân" ở kỳ ngộ Dân xin lương.',
    group: 'lua',
    basis: 'Truyện cổ tích Cóc kiện Trời, nhiều dị bản, khác nhau ở các con vật đi cùng. Tên "Cóc Tía": cách gọi dân gian.',
  },
};
