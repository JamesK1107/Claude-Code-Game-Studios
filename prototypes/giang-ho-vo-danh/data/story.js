// PROTOTYPE - NOT FOR PRODUCTION
// Thoại, nhiệm vụ, lời đồn của hồi 1. {ten} là tên người chơi, {map} là tên map đang giấu sự kiện.

export const NAMES = {
  'nguoi-choi': '{ten}', 'kieu-phong': 'Kiều Phong', 'doan-du': 'Đoàn Dự', 'a-chau': 'A Châu',
  'khang-man': 'Khang Mẫn', 'toan-quan-thanh': 'Toàn Quán Thanh', 'cuu-ma-tri': 'Cưu Ma Trí',
  'tiet-mo-hoa': 'Tiết Mộ Hoa', 'chu-quan': 'Chủ quán', 'tho-ren': 'Thợ rèn', 'thay-thuoc': 'Thầy thuốc',
  'ke-chuyen': 'Người kể chuyện', 'hao-khach': 'Hào khách', 'tieu-thao': 'Tiểu Thảo', 'thach-luc': 'Thạch Lục',
  'vo-tich': 'Trấn Vô Tích', 'duong-nui': 'Đường núi', 'rung-hanh': 'Rừng Hạnh', 'tu-hien-trang': 'Tụ Hiền Trang',
  'thieu-that': 'Chân núi Thiếu Thất', 'thieu-lam': 'Thiếu Lâm Tự', 'huyen-kho': 'Huyền Khổ', 'vo-tang': 'Võ tăng',
};

const me = 'nguoi-choi';
const kp = 'kieu-phong';

export const SCENES = {
  'mo-dau': [
    { who: '', text: 'Đêm qua bạn ngủ quên bên cuốn Thiên Long Bát Bộ. Tỉnh dậy, mưa đang tạt vào mặt, tay cầm một thanh đao thật.' },
    { who: me, text: 'Biển hiệu quán rượu, thành Vô Tích… Khoan. Nếu đúng là chỗ này, người ngồi trong kia phải là Kiều Phong.' },
    { who: '', text: 'Có tiếng chân đạp nước. Bọn cướp không cho bạn thời gian nghĩ tiếp.' },
  ],
  'truyen-chuong': [
    { who: kp, text: 'Một mình giữa vòng vây mà không lùi nửa bước. Khá lắm! Cạn bát này, ta dạy ngươi một chưởng.' },
    { who: me, text: 'Tôi từng tưởng tượng bát rượu này cả trăm lần. Không ngờ nó cay đến thế.' },
    { who: kp, text: 'Ha ha! Nhớ lấy: chưởng ra bảy phần, giữ lại ba phần. Có đường lui thì mới dám tiến.' },
    { who: '', text: 'Học được: Kháng Long Hữu Hối (Q)' },
  ],
  'sau-mo-dau': [
    { who: kp, text: 'Đánh hay lắm. Ta họ Kiều, tên Phong. Huynh đệ xưng hô thế nào?' },
    { who: me, text: 'Tôi là {ten}. Kiều bang chủ, nếu sắp tới có ai mời anh ra Rừng Hạnh, xin hãy cẩn thận.' },
    { who: kp, text: 'Rừng Hạnh? Đúng là anh em trong bang vừa hẹn ta ở đó. Sao ngươi biết?' },
    { choice: [
      { id: 'noi-that', text: 'Tôi đã đọc chuyện của anh trong một cuốn sách.', bond: 2, next: [{ who: kp, text: 'Lời lạ tai, nhưng mắt ngươi không nói dối. Ta sẽ nhớ lời này.' }] },
      { id: 'giau', text: 'Tôi nghe người ta đồn trong quán.', bond: 0, next: [{ who: kp, text: 'Miệng lưỡi giang hồ. Dù sao cũng cảm ơn huynh đệ.' }] },
    ] },
  ],
  'chu-quan-nho': [
    { who: 'chu-quan', text: 'Khách quan cứu quán tôi rồi! Nhưng bọn cướp vẫn chặn đường núi phía đông, chẳng ai dám đi giao rượu.' },
    { who: 'chu-quan', text: 'Dẹp giúp tôi mười hai tên, tôi xin gửi tạ lễ. Rừng Hạnh cũng ở phía ấy, qua đường núi là tới.' },
  ],
  'rung-hanh': [
    { who: 'toan-quan-thanh', text: 'Các vị trưởng lão! Người dẫn dắt Cái Bang bao năm nay không phải người Hán. Hắn là giống Khiết Đan!' },
    { who: 'khang-man', text: 'Tiên phu để lại một phong thư. Thiếp là phận góa bụa, nào dám đặt điều cho Kiều bang chủ…' },
    { who: me, text: '(Bà ta đang nói dối. Mình biết, nhưng ở đây chẳng ai tin một kẻ lạ mặt.)' },
    { who: kp, mood: 'buon', text: 'Kiều mỗ sống ba mươi năm, chưa từng làm điều gì hổ thẹn với anh em. Thân thế ra sao, ta sẽ tự đi tìm.' },
    { choice: [
      { id: 'benh', text: 'Bước ra: "Tôi tin Kiều bang chủ. Bức thư này có điều mờ ám!"', bond: 3, flag: 'benh-kieu-phong', next: [
        { who: 'khang-man', text: 'Vị thiếu hiệp này lạ mặt quá. Hay cũng là người của Khiết Đan?' },
        { who: kp, mood: 'buon', text: 'Giữa mấy trăm người, chỉ mình ngươi bước ra. Câu này Kiều mỗ sẽ không quên.' },
        { who: 'toan-quan-thanh', text: 'Bắt cả hai! Kẻ nào bênh hắn cũng là giống Khiết Đan!' },
        { who: kp, mood: 'gian', text: 'Muốn đụng vào huynh đệ của ta, hỏi đôi chưởng này trước đã!' },
      ] },
      { id: 'im-lang', text: 'Im lặng đứng nhìn.', bond: 0, flag: 'im-lang', next: [
        { who: kp, mood: 'buon', text: 'Không trách ai cả. Đường này ta tự đi.' },
        { who: 'toan-quan-thanh', text: 'Còn kẻ lạ mặt kia đi cùng hắn từ Vô Tích. Bắt lấy, tra cho ra!' },
        { who: me, text: '(Kiều Phong đã quay lưng đi rồi. Lần này phải tự lo.)' },
      ] },
    ] },
  ],
  'sau-rung-hanh': [
    { who: kp, when: 'benh-kieu-phong', text: 'Thôi, dừng tay! Đánh nữa là đánh vào anh em mình. Ta trả lại gậy trúc, từ nay không còn là người Cái Bang.' },
    { who: kp, when: 'im-lang', mood: 'buon', text: 'Ta nghe tiếng đánh nhau nên quay lại. Bọn họ tìm ta, sao lại làm khó ngươi…' },
    { who: me, when: 'im-lang', text: 'Lúc nãy tôi đã không lên tiếng. Xin lỗi anh.' },
    { who: kp, when: 'im-lang', text: 'Ngươi vẫn còn đứng đây, thế là đủ. Gậy trúc ta đã trả lại họ rồi.' },
  ],
  'ty-thi': [
    { who: kp, mood: 'buon', text: 'Làm bang chủ tám năm, hôm nay chỉ còn lại đôi tay này.' },
    { who: kp, text: 'Huynh đệ, đánh với ta một trận đi. Trong lòng bức bối, phải có người đỡ chưởng mới thoải mái!' },
    { who: me, text: 'Được. Nhưng anh nhớ giữ lại ba phần đấy.' },
  ],
  'ty-thi-thang': [
    { who: kp, text: 'Ha ha ha! Thống khoái! Lâu rồi mới có người ép ta lùi ba bước.' },
    { who: kp, text: 'Chiêu này tên là Lý Sương Băng Chí. Giẫm lên sương thì biết băng sắp tới. Gặp kẻ dùng lửa, nó hữu dụng lắm.' },
    { who: '', text: 'Học được: Lý Sương Băng Chí (hệ Thủy)' },
  ],
  'uong-ruou': [
    { who: '', text: 'Mưa tạt qua rừng hạnh. Kiều Phong lôi từ gốc cây ra hai vò rượu, đập vỡ lớp niêm đất, đưa cho bạn một vò.' },
    { who: kp, text: 'Trước kia ta uống với anh em cả bang. Hôm nay chỉ có ngươi. Uống!' },
    { who: me, text: 'Ở chỗ tôi, bao nhiêu người ngồi trước màn hình chỉ mong được uống với anh một bát.' },
    { who: kp, when: 'chon:sau-mo-dau=noi-that', text: 'Lại là cuốn sách ấy? Vậy trong sách, cuối cùng ta có tìm ra mình là ai không?' },
    { who: me, when: 'chon:sau-mo-dau=noi-that', text: 'Có. Nhưng cái giá đắt lắm. Lần này tôi đi cùng anh.' },
    { who: kp, when: 'chon:sau-mo-dau=giau', text: 'Màn hình? Ngươi nói chuyện lạ thật. Hôm trước còn bảo nghe đồn trong quán.' },
    { who: kp, when: 'benh-kieu-phong', text: 'Sáng nay ngươi bước ra giữa rừng người. Ta sống ngần này tuổi, chưa thấy ai ngốc như vậy. Bát này ta kính ngươi.' },
    { who: kp, when: 'im-lang', mood: 'buon', text: 'Sáng nay ngươi im lặng. Ta không giận. Người biết sợ mà vẫn ở lại uống rượu, hiếm lắm.' },
    { choice: [
      { id: 'khet-dan', text: 'Hán hay Khiết Đan, anh vẫn là Kiều Phong.', bond: 2, next: [{ who: kp, mood: 'buon', text: '…Câu này, ta đợi cả ngày hôm nay mới có người nói.' }] },
      { id: 'uong', text: 'Không nói nữa. Cạn!', bond: 2, next: [{ who: kp, text: 'Ha ha! Đúng rồi, rượu ngon thì đừng nói nhiều!' }] },
    ] },
  ],
  'ty-thi-thua': [
    { who: kp, text: 'Đứng lên được không? Nghỉ một lát rồi ta đánh lại. Ngươi nóng quá, chưa thấy chưởng đã vội lướt.' },
  ],
  've-nha': [
    { who: kp, text: 'Rượu cạn rồi. Ta muốn về chân núi Thiếu Thất, hỏi cha mẹ một câu: ta rốt cuộc là con ai.' },
    { who: me, text: '(Chân núi Thiếu Thất… Đoạn này trong sách, mình đã phải gấp lại một lúc mới đọc tiếp được.)' },
    { who: me, text: 'Tôi đi với anh. Đi ngay, đừng nghỉ.' },
    { who: kp, text: 'Ngươi nóng lòng hơn cả ta. Được! Ra Đường núi rồi rẽ xuống phía nam.' },
  ],
  'thieu-that': [
    { who: kp, text: 'Mái tranh kia kìa. Hồi nhỏ ta hay trèo lên đó, bị cha cầm chổi rượt quanh sân. Cha! Mẹ! Phong nhi về đây!' },
    { who: '', text: 'Không ai thưa. Đèn trong nhà còn sáng, nồi cháo trên bếp còn ấm. Hai ông bà nằm bên nhau dưới nền đất.' },
    { who: kp, mood: 'buon', text: '…Ngực còn ấm. Chỉ chậm một khắc. Ai? Là ai!' },
    { who: me, text: '(Mình đã chạy hết sức. Vẫn không kịp.)' },
    { choice: [
      { id: 'noi', text: 'Người ra tay muốn anh không còn đường về. Đừng để hắn đạt được.', bond: 2, next: [{ who: kp, mood: 'gian', text: 'Ngươi biết hắn là ai? …Không, đừng nói. Ta sẽ tự tay tìm ra.' }] },
      { id: 'quy', text: 'Quỳ xuống, cùng anh lạy hai ông bà.', bond: 3, next: [{ who: kp, mood: 'buon', text: 'Cha, mẹ. Đây là huynh đệ của con. Hai người… yên lòng.' }] },
    ] },
    { who: 'vo-tang', text: 'Kiều Phong! Ngươi giết cả cha mẹ nuôi! Đồ Khiết Đan lòng lang dạ sói!' },
    { who: kp, mood: 'gian', text: 'Cha mẹ ta vừa nằm xuống. Ai dám làm ồn trước cửa nhà này?' },
  ],
  'sau-thieu-that': [
    { who: kp, mood: 'buon', text: 'Họ là đệ tử Thiếu Lâm, ta không muốn làm khó. Nhưng bấy nhiêu người tới đúng lúc như vậy, không phải tình cờ.' },
    { who: me, text: 'Sư phụ dạy võ cho anh cũng ở trên chùa, phải không?' },
    { who: kp, text: 'Huyền Khổ đại sư… Không xong! Đi mau, lên chùa!' },
  ],
  'thieu-lam': [
    { who: '', text: 'Thiền phòng chỉ có một ngọn nến. Vị sư già ngồi xếp bằng, ngực áo thấm máu, vẫn mỉm cười khi nghe tiếng bước chân.' },
    { who: 'huyen-kho', text: 'Phong nhi đó à… Người đánh ta, dáng dấp giống con như đúc. Ta biết không phải con.' },
    { who: kp, mood: 'buon', text: 'Sư phụ! Đệ tử tới muộn.' },
    { who: 'huyen-kho', text: 'Không muộn. Con còn đứng đây, là ta dạy không sai người. Đừng hận…' },
    { who: '', text: 'Ngọn nến lay một cái. Đại sư cúi đầu, không nói nữa. Ngoài cửa, chuông chùa đổ dồn.' },
  ],
  'thieu-lam-vay': [
    { who: 'vo-tang', text: 'Kiều Phong giết sư phụ! Khép cổng! Bày La Hán Trận!' },
    { who: kp, mood: 'buon', text: 'Họ vây thành vòng, đánh một người thì hai người bên cạnh đỡ. Phá trận phải hất văng một người vào những người còn lại!' },
    { who: me, text: 'Hiểu rồi. Chơi bi-a.' },
    { who: kp, text: 'Bi… gì?' },
  ],
  'a-chau-lo': [
    { who: '', text: 'Vòng vây vừa vỡ, một chú tiểu ôm bọc vải chạy từ Tàng Kinh Các ra. Chưởng phong của một vị cao tăng đuổi sát sau lưng.' },
    { who: me, text: '(Chú tiểu gì mà có mùi hoa thế kia… A Châu! Cô ấy sắp trúng chưởng!)' },
    { choice: [
      { id: 'do', text: 'Lao ra đỡ bớt chưởng ấy cho cô.', bond: 3, flag: 'do-chuong', next: [
        { who: '', text: 'Chưởng lực như búa tạ. Bạn đỡ được một nửa, nửa còn lại vẫn hất cô gái ngã xuống bậc đá.' },
        { who: 'a-chau', text: 'Công tử… không quen tôi, sao lại…' },
      ] },
      { id: 'goi', text: 'Hét lớn: "Kiều huynh, cứu chú tiểu!"', bond: 1, flag: 'goi-kieu', next: [
        { who: kp, text: 'Tránh ra!' },
        { who: '', text: 'Kiều Phong vung tấm gương đồng chặn lại. Gương vỡ tan, chưởng lực vẫn lọt qua một phần.' },
      ] },
    ] },
    { who: 'vo-tang', text: 'Có kẻ trộm kinh! Đồng bọn của Kiều Phong! Chặn cả lại!' },
  ],
  'a-chau': [
    { who: '', text: 'Ra khỏi cổng chùa, mũ tiểu rơi xuống, mái tóc dài xõa ra. Kiều Phong bế cô gái mặt trắng bệch trên tay.' },
    { who: 'a-chau', when: 'do-chuong', text: 'Nếu không có công tử đỡ giúp một nửa, chắc tôi nằm lại trong đó rồi. Tôi tên A Châu.' },
    { who: 'a-chau', when: 'goi-kieu', text: 'Tôi tên A Châu. Tôi chỉ… mượn một cuốn kinh thôi mà.' },
    { who: kp, mood: 'buon', text: 'Cô nương này trúng chưởng vì ta. Khắp vùng chỉ có Tiết thần y cứu được, mà ông ấy đang ở Tụ Hiền Trang.' },
    { who: 'a-chau', text: 'Kiều đại gia, trong đó toàn người muốn giết ông. Vì một a hoàn như tôi, không đáng đâu.' },
    { who: kp, text: 'Mạng người không có đáng hay không đáng.' },
    { choice: [
      { id: 'cung-di', text: 'Tôi đi cùng hai người.', bond: 2, flag: 'hua-a-chau', next: [{ who: 'a-chau', text: 'Vị công tử này nhìn tôi lạ quá. Cứ như đã quen tôi từ lâu.' }] },
      { id: 'can-ngan', text: 'Đó là bẫy. Nhưng nếu anh vẫn đi, tôi cũng đi.', bond: 3, next: [{ who: kp, text: 'Biết là bẫy mà vẫn đi, thế mới gọi là huynh đệ!' }] },
    ] },
  ],
  'tu-hien-trang': [
    { who: 'tiet-mo-hoa', text: 'Kiều Phong! Ngươi dám một mình tới anh hùng yến, còn xin ta cứu người?' },
    { who: kp, mood: 'gian', text: 'Cứu cô nương này, còn ta đứng đây cho các vị hỏi tội. Trước khi đánh, xin mời ai từng là bằng hữu cạn với ta bát rượu tuyệt giao!' },
    { who: 'hao-khach', text: 'Uống xong bát này, ân nghĩa đứt đoạn. Cùng lên!' },
  ],
  'sau-tu-hien-trang': [
    { who: 'tiet-mo-hoa', text: 'Thôi đủ rồi! Cô nương này ta sẽ cứu. Ta là thầy thuốc, không phải đao phủ.' },
    { who: kp, text: 'Đa tạ… Vết thương này không sao. Huynh đệ, coi chừng! Có cao thủ đang tới, hơi thở của hắn nóng như lò lửa.' },
  ],
  'cuu-ma-tri': [
    { who: 'cuu-ma-tri', text: 'A di đà Phật. Tiểu tăng chỉ tìm Đoàn công tử để mượn Lục Mạch Thần Kiếm Phổ. Không ngờ lại gặp được chuyện vui.' },
    { who: 'doan-du', text: 'Đại sư ơi, đã nói là không có kiếm phổ mà! {ten} huynh, vị hòa thượng này đuổi theo ta mấy trăm dặm rồi!' },
    { who: 'cuu-ma-tri', text: 'Kiều thí chủ đã kiệt sức. Vậy còn ai ngăn được Hỏa Diễm Đao của tiểu tăng?' },
    { who: me, text: 'Còn tôi.' },
  ],
  'cuu-ma-tri-bai': [
    { who: 'cuu-ma-tri', text: 'Chưởng pháp của Kiều Phong, bộ pháp thì chẳng giống ai… Thí chủ rốt cuộc là người ở đâu tới?' },
    { who: 'doan-du', text: 'Hắn đi rồi! {ten} huynh, từ hôm nay huynh là đại ân nhân của ta. Không, là huynh đệ của ta!' },
  ],
  'ket-hoi-1': [
    { who: '', text: 'Trời gần sáng, mưa tạnh. Ba người ngồi trên bậc đá Tụ Hiền Trang, giữa đống bàn ghế gãy, chia nhau vò rượu cuối cùng.' },
    { who: 'doan-du', text: 'Ta không biết võ, cũng chẳng biết uống. Nhưng rượu của hai huynh thì phải uống!' },
    { who: kp, text: 'Ha ha! Một thư sinh, một kẻ không rõ thân thế, một người từ đâu rơi xuống. Trời xếp bàn rượu này cũng khéo.' },
    { who: kp, when: 'chon:uong-ruou=khet-dan', text: 'Ngươi nói Hán hay Khiết Đan cũng vẫn là ta. Nhưng ta vẫn phải biết cha mẹ mình là ai.' },
    { who: kp, mood: 'buon', text: 'Sáng mai ta lên Nhạn Môn Quan, hỏi cho ra thân thế của mình.' },
    { who: me, text: '(Nhạn Môn Quan. Rồi tới Tiểu Kính Hồ, cây cầu đá, và A Châu… Lần này mình phải kịp.)' },
    { who: '', text: 'Hết hồi 1. Hẹn gặp ở hồi 2: Đoàn Dự.' },
  ],
  'tai-dau': [
    { who: 'doan-du', text: '{ten} huynh! Hòa thượng kia vẫn lảng vảng quanh trấn. Lần này ông ta bảo muốn gặp huynh, không gặp ta.' },
    { choice: [
      { id: 'danh', text: 'Vậy thì ra gặp ông ta.', next: [{ who: 'cuu-ma-tri', text: 'Tiểu tăng về nghĩ mãi mấy chiêu của thí chủ. Xin lĩnh giáo thêm một lần.' }] },
      { id: 'thoi', text: 'Để hôm khác.', next: [{ who: 'doan-du', text: 'Phải đấy, phải đấy. Đánh nhau có gì hay đâu, ta trốn thêm một hôm.' }] },
    ] },
  ],
  'tai-dau-thang': [
    { who: 'cuu-ma-tri', text: 'A di đà Phật… Thí chủ lại tiến bộ rồi. Tiểu tăng xin về luyện thêm.' },
    { who: 'doan-du', text: 'Lần nào huynh thắng ta cũng thấy như chính mình thắng vậy!' },
  ],
  'ket-giao-sau': [
    { who: kp, text: 'Ta có một môn công phu chưa dạy ai, tên là Cầm Long Công. Cách ba trượng vẫn kéo được đồ vật về tay.' },
    { who: kp, text: 'Trước nay ta chỉ dùng nó để lấy bầu rượu. Vào tay huynh đệ, chắc sẽ có ích hơn.' },
    { who: '', text: 'Học được: Cầm Long Công (hệ Kim)' },
  ],
  // Việc phụ: người hái thuốc
  'hai-thuoc-gap': [
    { who: 'tieu-thao', text: 'Suỵt! Cúi xuống! Bọn cướp có cung, thấy người đi đường là bắn.' },
    { who: me, text: 'Cô là Tiểu Thảo? Ông cô nhờ tôi tới đón.' },
    { who: 'tieu-thao', text: 'Ông tôi á? Vậy là ông biết tôi trốn đi rồi… Nhưng tôi chưa về được. Giỏ thuốc to còn nằm trong trại cướp, cạnh đống lửa.' },
    { who: 'tieu-thao', text: 'Con trai bác chèo đò sốt ba ngày rồi. Không có mẻ thuốc ấy thì khó qua khỏi.' },
    { choice: [
      { id: 'lay-gio', text: 'Vậy thì qua trại cướp lấy giỏ thuốc đã.', bond: 1, next: [{ who: 'tieu-thao', text: 'Thật chứ? Tôi chạy nhanh lắm, không vướng chân đâu. Có tên bay thì tôi ngồi thụp xuống!' }] },
      { id: 've-luon', text: 'Mạng cô quan trọng hơn. Về trấn ngay.', next: [{ who: 'tieu-thao', text: '…Tôi hiểu. Đi thôi, đi nhanh kẻo tôi đổi ý.' }] },
    ] },
  ],
  'hai-thuoc-lai': [
    { who: 'tieu-thao', text: 'Huynh còn sống! Tôi chạy về chỗ cũ trốn, tim đập như trống. Mình thử lại nhé?' },
  ],
  'hai-thuoc-ve': [
    { who: 'thay-thuoc', text: 'Tiểu Thảo! Con có biết ông đứng ở cổng từ sáng tới giờ không?' },
    { who: 'tieu-thao', when: 'gio-thuoc', text: 'Ông mắng con sau! Giỏ thuốc đây, ông sắc ngay cho con bác chèo đò đi!' },
    { who: 'thay-thuoc', when: 'gio-thuoc', text: 'Đủ cho thằng bé, còn dư mấy thang. Thiếu hiệp, từ nay mỗi sáng ta để dành cho cậu thêm một bình.' },
    { who: 'tieu-thao', when: 'mat-gio', text: 'Con về rồi đây. Nhưng giỏ thuốc thì… con không mang về được.' },
    { who: 'thay-thuoc', when: 'mat-gio', text: 'Người về là được. Còn thằng bé nhà chèo đò, đêm nay ta sẽ thức với nó, có gì dùng nấy.' },
  ],
  'gap-tieu-thao': [
    { who: 'tieu-thao', when: 'gio-thuoc', text: 'Thằng bé nhà chèo đò hết sốt rồi! Nó đòi lớn lên cũng đội nón lá, cầm đao như huynh.' },
    { who: 'tieu-thao', when: 'mat-gio', text: 'Thằng bé qua khỏi rồi, nhưng yếu đi nhiều. Hôm nào hết mưa, tôi lại lên núi. Lần này tôi sẽ nói trước với ông.' },
  ],
  // Việc phụ: Thạch Lục
  'thach-luc-gap': [
    { who: 'thach-luc', text: 'Lại là ngươi, kẻ đi cùng Kiều Phong hôm đại hội. Tới tìm ta làm gì?' },
    { who: me, text: 'Chính anh đưa phong thư tới Rừng Hạnh. Anh có biết trong thư viết gì không?' },
    { who: 'thach-luc', text: 'Ta không cần biết! Kiều Phong là người Khiết Đan. Cha ta chết dưới đao Khiết Đan!' },
    { who: 'thach-luc', text: 'Muốn hỏi thì thắng cây gậy này trước đã!' },
  ],
  'thach-luc-lai': [
    { who: 'thach-luc', text: 'Còn dám quay lại? Được, đánh cho xong!' },
  ],
  'thach-luc-thua': [
    { who: 'thach-luc', text: 'Khụ… Ta thua rồi. Tám năm trước, ta đói lả giữa tuyết. Người cõng ta về là Kiều bang chủ.' },
    { who: 'thach-luc', text: 'Toàn đà chủ bảo ta đưa thư, ta đưa. Đêm nào ta cũng thấy lại mặt ông ấy lúc trả gậy trúc… Ra tay đi.' },
    { choice: [
      { id: 'tha', text: 'Đứng lên đi. Kiều Phong không hận anh đâu, tôi cũng vậy.', bond: 1, flag: 'tha-thach-luc', next: [
        { who: 'thach-luc', text: '…Được. Vậy ta nói cho ngươi hay: Mã phu nhân còn giấu một lá thư nữa. Ta đã thấy bà ta lén đem đi đốt.' },
        { who: '', text: 'Hắn nhặt hai khúc gậy gãy, cúi đầu thật thấp, rồi đi về phía Vô Tích.' },
      ] },
      { id: 'ha', text: 'Vì phong thư đó, một người vô tội mất tất cả.', flag: 'ha-thach-luc', next: [
        { who: 'thach-luc', text: 'Phải. Ta không trách ngươi.' },
        { who: '', text: 'Một đòn, rồi khu rừng lại im. Trong áo hắn có túi bạc Toàn Quán Thanh thưởng, chưa tiêu đồng nào.' },
      ] },
    ] },
  ],
  'thach-luc-ke': [
    { who: 'ke-chuyen', when: 'tha-thach-luc', text: 'Hắn vừa ngồi đúng chỗ kia, kể hết với cả quán. Từ nay nhắc tới phong thư, ta sẽ kể thêm một đoạn: có kẻ thắng mà không ra tay.' },
    { who: 'ke-chuyen', when: 'ha-thach-luc', text: 'Thạch Lục chết rồi à… Vậy là không còn ai nói được phong thư ấy từ đâu ra. Chuyện này, ta đành để trống một đoạn.' },
  ],
  'gap-thach-luc': [
    { who: 'thach-luc', text: 'Ta bỏ sáu cái túi rồi, giờ khuân rượu cho quán. Gặp Kiều bang chủ, nhờ ngươi nói giúp… Thôi, để ta tự nói.' },
  ],
  'an-thai-to': [
    { who: '', text: 'Dưới gốc cây có một lão quân già đang múa quyền trong mưa. Từng thế rất đơn giản, nhưng không thừa một động tác.' },
    { who: me, text: 'Thái Tổ Trường Quyền. Môn quyền mà ai cũng biết, nhưng hiếm người luyện tới nơi.' },
    { who: '', text: 'Lão quân cười, ném cho bạn cuốn sách cũ rồi đi thẳng. Học được: Thái Tổ Trường Quyền (hệ Mộc)' },
  ],
  'an-ngu-ho': [
    { who: '', text: 'Bên xác một cỗ xe đổ có người tiêu sư bị thương, tay vẫn ôm chặt một gói vải.' },
    { choice: [
      { id: 'cuu', text: 'Băng bó cho ông ta.', bond: 1, next: [{ who: '', text: 'Người tiêu sư run run mở gói vải: "Đao phổ nhà họ Tần. Thiếu hiệp cầm lấy, đừng để nó rơi vào tay bọn cướp."' }] },
      { id: 'lay', text: 'Hỏi xem trong gói có gì.', next: [{ who: '', text: 'Ông ta thở dài: "Đao phổ. Người còn chẳng giữ nổi mình, giữ nó làm gì." Rồi đưa gói vải cho bạn.' }] },
    ] },
    { who: '', text: 'Học được: Ngũ Hổ Đoạn Môn Đao (hệ Hỏa)' },
  ],
  'an-thu-khang-man': [
    { who: '', text: 'Một mảnh giấy cháy dở kẹt trong khe đá. Nét chữ mềm mại của phụ nữ.' },
    { who: me, text: '"…chỉ cần hắn thân bại danh liệt, muốn ta làm gì cũng được…" Là chữ của Khang Mẫn, viết cho Toàn Quán Thanh!' },
    { who: me, text: '(Giữ lấy. Tới Tiểu Kính Hồ, mảnh giấy này có thể cứu một mạng người.)' },
  ],
  'an-ngu-hanh-thach': [
    { who: '', text: 'Sau tấm bia đổ là một hòn đá năm màu, còn hơi ấm như vừa được ai nung.' },
    { who: '', text: 'Nhận được: Ngũ hành thạch. Thợ rèn có thể dùng nó đổi hệ vũ khí.' },
  ],
};

export const QUESTS = [
  { id: 'dep-cuop', step: 1, name: 'Dẹp cướp đường núi', from: 'chu-quan', text: 'Hạ 12 tên cướp trên Đường núi, phía đông trấn.', goal: { kill: ['cuop-dao', 'cuop-cung'], count: 12 }, reward: { bac: 200, exp: 60 } },
  { id: 'hoi-rung-hanh', step: 2, name: 'Đại hội Rừng Hạnh', from: 'kieu-phong', text: 'Tới Rừng Hạnh, phía bắc Đường núi.', goal: { kill: ['de-tu-cai-bang'], count: 8 }, reward: { bac: 200, exp: 90 } },
  { id: 'ty-thi-kieu-phong', step: 3, name: 'Tỷ thí với Kiều Phong', from: 'kieu-phong', text: 'Kiều Phong đang đợi ở Rừng Hạnh.', goal: { talk: 'kieu-phong' }, reward: { exp: 80 } },
  { id: 'anh-hung-yen', step: 4, name: 'Anh hùng yến', from: 'kieu-phong',
    lead: [ // hai chặng trước khi tới Tụ Hiền Trang
      { until: 'xong:thieu-that', name: 'Mái tranh dưới núi', text: 'Cùng Kiều Phong về nhà cha mẹ nuôi ở Chân núi Thiếu Thất, phía nam Đường núi.' },
      { until: 'chon:a-chau', name: 'Chuông chùa Thiếu Lâm', text: 'Lên Thiếu Lâm Tự, phía bắc Chân núi Thiếu Thất. Phá La Hán Trận.' },
    ],
    text: 'Cùng Kiều Phong đưa A Châu tới Tụ Hiền Trang, phía đông Đường núi.', goal: { kill: ['hao-khach'], count: 12 }, reward: { bac: 200, exp: 140 } },
  { id: 'hoa-diem-dao', step: 5, name: 'Hỏa Diễm Đao', from: 'doan-du', text: 'Có cao thủ đang tới. Chuẩn bị xong thì nói chuyện với Kiều Phong. Địch hệ Hỏa, sợ chiêu hệ Thủy.', goal: { kill: ['cuu-ma-tri'], count: 1 }, reward: { bac: 500, exp: 250 } },
  { id: 'sat-ren', name: 'Sắt cho lò rèn', from: 'tho-ren', text: 'Hạ 10 tên cướp cầm đao, đao của chúng nấu lại được.', goal: { kill: ['cuop-dao'], count: 10 }, reward: { bac: 100, exp: 40, item: 'sat' } },
  { id: 'hai-thuoc', name: 'Người hái thuốc', from: 'thay-thuoc', text: 'Tiểu Thảo, cháu thầy thuốc, kẹt lại sau cỗ xe gãy ở góc đông bắc Đường núi. Tìm và đưa cô ấy về trấn.', goal: { event: 'hai-thuoc' }, reward: { bac: 100, exp: 60 } },
  { id: 'thach-luc', name: 'Gậy trúc và lẽ phải', from: 'ke-chuyen', needs: { step: 4 }, text: 'Thạch Lục là người đưa phong thư tới Rừng Hạnh. Tìm hắn ở phía tây khu rừng, hỏi cho ra lẽ.', goal: { event: 'thach-luc' }, reward: { bac: 100, exp: 90, item: 'tan-trang' } },
  { id: 'kiem-khach', name: 'Chuyện để kể', from: 'ke-chuyen', text: 'Đánh bại 10 hào khách Tụ Hiền Trang.', goal: { kill: ['hao-khach'], count: 10 }, reward: { bac: 100, exp: 90, item: 'tan-trang' } },
];

export const HIDDEN = [
  { id: 'thai-to', scene: 'an-thai-to', maps: ['duong-nui', 'rung-hanh'], rumor: 'Có lão quân già đêm nào cũng múa quyền ở {map}. Quyền thường thôi, mà cướp không đứa nào dám lại gần.', reward: { skill: 'thai-to' } },
  { id: 'ngu-ho', scene: 'an-ngu-ho', maps: ['duong-nui', 'rung-hanh'], rumor: 'Đoàn tiêu nhà họ Tần mất tích gần {map}. Nghe nói họ mang theo đao phổ gia truyền.', reward: { skill: 'ngu-ho' } },
  { id: 'thu-khang-man', scene: 'an-thu-khang-man', maps: ['rung-hanh', 'tu-hien-trang'], needs: { step: 3 }, rumor: 'Sau hôm đại hội, có người thấy Mã phu nhân lén đốt thư ở {map}.', reward: { flag: 'thu-khang-man', bond: 2 } },
  { id: 'ngu-hanh-thach', scene: 'an-ngu-hanh-thach', maps: ['duong-nui', 'rung-hanh', 'tu-hien-trang'], needs: { step: 2 }, rumor: 'Mấy đêm nay {map} cứ có ánh sáng năm màu, không ai dám tới xem.', reward: { item: 'ngu-hanh-thach' } },
];

export const RUMORS = [
  'Vị hòa thượng Thổ Phồn kia đánh ra lửa từ tay không. Lửa thì phải lấy nước mà trị.',
  'Muốn né đao thì đừng lướt sớm. Đợi lưỡi đao lóe sáng rồi hẵng lướt, xong đánh trả ngay.',
  'Mộc sinh Hỏa, Hỏa sinh Thổ, Thổ sinh Kim, Kim sinh Thủy, Thủy sinh Mộc. Tung chiêu nối theo vòng ấy thì chiêu sau mạnh hơn.',
];
