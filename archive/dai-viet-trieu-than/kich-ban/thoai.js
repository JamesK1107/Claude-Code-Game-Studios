// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Thoại Chương 1 theo 5 hồi. Chỉ có chữ, không có luật hay số cân bằng.
// Nguồn: design/narrative/dai-viet-chuong-1-v3.md mục 5. Sửa thoại thì sửa cả hai nơi.
//
// hoi[i]   : một hồi. `mo`, `o[].canh`, `truoc`, `sau` là danh sách id cảnh, phát theo thứ tự.
//            mo: vào hồi lần đầu; o: ô cốt truyện; truoc / sau: quanh trận kết hồi (sau của hồi 5 là cảnh kết).
//            dauVet: chữ tả dấu vết của tướng chưa triệu hồi, [id tướng, chữ]. Có tướng rồi thì bỏ.
// chung    : id cảnh không gắn với hồi nào.
// canh[id] : { khi, neu?, coChe?, cho?, thoai: [[người nói, câu], ...] }. Mỗi cảnh phát một lần trong ván.
//            khi: lúc phát; neu: điều kiện, nghĩa ở `dieuKien`; coChe: cơ chế được mở;
//            cho: cơ chế phải có trước, chưa có thì bỏ qua cảnh.
// Bộ phát là thoai-chay.js: CH1.phatThoai(id hoặc danh sách id, xong).
// coChe    : cơ chế -> id cảnh có câu Hệ Thống mở nó.
// Chỗ điền: {han} là tune.ch1_deadline, {mat} là số tháng mất khi thua, {than} là hảo cảm để Gióng cắt hẳn đòn gồng (70).
// An toàn: người nói là tướng chưa triệu hồi thì bỏ qua câu đó.
// Câu lúc vừa triệu hồi nằm ở dientich.js, không lặp lại ở đây.
'use strict';
window.CH1 = window.CH1 || {};
CH1.thoai = {
  hoi: [
    { so: 1, ten: 'Đi Đày', khu: 'Bến Lưu Đày', mucTieu: 'Thoát thuyền tù, tìm đường ra khỏi bến, hạ Hổ Tinh',
      mo: ['mo_dau'],
      o: [
        { id: 'thuyen_tu', ten: 'Thuyền tù', canh: ['day_danh', 'xong_ho_tinh'] },
        { id: 'len_bo', ten: 'Lên bờ', canh: ['nhiem_vu_chinh', 'day_ban_do'] },
        { id: 'yeu_dau', ten: 'Yêu nhỏ đầu tiên', canh: ['day_diem_tu_vi'] },
      ],
      ketHoi: 'Hổ Tinh', truoc: ['gap_ho_tinh'],
      sau: ['cuu_thach_sanh'],
      dauVet: [
        ['datuong', 'Dấu chân voi in sâu xuống bùn, rồi dừng lại ngay giữa đường.'],
      ] },
    { so: 2, ten: 'Yêu Triều', khu: 'Xóm Chài', mucTieu: 'Hộ tống Thạch Sanh, gọi thêm người, giải vây xóm chài',
      mo: ['nhan_ho_tong', 'day_doi', 'day_thuong_the'],
      o: [
        { id: 'ky_ngo_dau', ten: 'Kỳ ngộ đầu tiên', canh: ['day_ky_ngo'] },
        { id: 'linh_dia_dau', ten: 'Linh địa đầu tiên', canh: ['day_linh_dia'] },
        { id: 'yeu_vay', ten: 'Yêu vây hai đầu', canh: ['yeu_vay', 'day_le_vat', 'day_diem_bao', 'nghe_hien', 'day_pham', 'day_hang'] },
        { id: 'tran_dau_nghe', ten: 'Trận đầu sau khi triệu hồi', canh: ['day_hao_cam'] },
      ],
      ketHoi: 'Giải vây xóm chài', truoc: ['truoc_giai_vay'],
      sau: ['xong_giai_vay', 'xong_xom_chai'],
      dauVet: [
        ['nghe', 'Gió đưa tới tiếng lục lạc, mà quanh đây không có con vật nào.'],
      ] },
    { so: 3, ten: 'Thành Cổ', khu: 'Cổ Loa', mucTieu: 'Vào thành, giúp Chu Văn An, lần theo gã áo trắng',
      mo: ['vao_thanh', 'day_bi_tich'],
      o: [
        { id: 'cho', ten: 'Chợ', canh: ['day_cho'] },
        { id: 'truong_lang', ten: 'Trường học bị đốt sách', canh: ['gap_chu_van_an', 'cuu_sach'] },
        { id: 'chu_van_an', ten: 'Chu Văn An theo phò', canh: ['chu_van_an_theo'] },
        { id: 'quan_nuoc', ten: 'Quán nước', canh: ['ao_trang'] },
        { id: 'nen_thanh_cu', ten: 'Bí cảnh: nền thành cũ', canh: ['vao_bi_canh', 'day_ngu_hanh', 'gap_ly_thong'] },
        { id: 'du_do_kiep', ten: 'Đủ tu vi và Yêu Đan', canh: ['truoc_do_kiep'] },
      ],
      ketHoi: 'Tâm Ma', truoc: ['vao_do_kiep', 'day_gong'],
      sau: ['len_truc_co', 'day_thien_menh', 'day_ssr'],
      dauVet: [
        ['coctia', 'Trống đình treo bên giếng cạn. Gõ thử một tiếng, mây trên trời khựng lại.'],
        ['tranhungdao', 'Một tờ hịch rách dán trên tường thành. Chữ nhòe hết, chỉ còn nét bút như gươm.'],
        ['kimquy', 'Lẫy nỏ gãy nằm trong bụi lau. Chạm vào, nó vẫn ấm.'],
      ] },
    { so: 4, ten: 'Nhổ Rễ', khu: 'Đất họ Lý', mucTieu: 'Tìm nơi họ Lý nộp người cho Chằn Tinh',
      mo: ['mo_nho_re'],
      o: [
        { id: 'xom_ho_ly', ten: 'Xóm tá điền', canh: ['ba_lao'] },
        { id: 'phu_ho_ly', ten: 'Phủ họ Lý (tùy chọn)', canh: ['cua_phu', 'truoc_ly_thong', 'thang_ly_thong'] },
      ],
      ketHoi: 'Đầu lĩnh canh miếu', truoc: ['truoc_canh_mieu'],
      sau: ['thang_canh_mieu', 'nhac_phu_ho_ly'],
      dauVet: [
        ['batrieu', 'Một chiếc bành voi trắng bỏ bên suối. Dây da còn mới, không ai dám lấy.'],
        ['thanhgiong', 'Vết chân lớn bằng cái nong, bên cạnh là bụi tre bị nhổ bật gốc.'],
      ] },
    { so: 5, ten: 'Hang Chằn Tinh', khu: 'Núi phía đông', mucTieu: 'Luyện cho đủ sức, hạ Chằn Tinh trước tháng {han}',
      mo: ['mo_nui', 'nhac_kim_dan'],
      o: [
        { id: 'cua_hang', ten: 'Cửa hang', canh: ['cua_hang_giong', 'cua_hang_giong_chua_than', 'cua_hang_giong_an', 'cua_hang_giong_o_nha', 'cua_hang_chua_co', 'canh_bao_kim_dan'] },
      ],
      ketHoi: 'Chằn Tinh', truoc: ['chan_tinh_mat_moi', 'chan_tinh_doi_nop', 'truoc_chan_tinh', 'tre_han'],
      sau: ['ket', 'ket_cao_trang', 'ket_dan_to', 'ket_dan_ho', 'ket_long_trang'],
      dauVet: [] },
  ],
  chung: ['thua_lan_dau', 'len_kim_dan', 'giong_pha_an', 'cau_ong_chai'],
  canh: {
    mo_dau: { khi: 'Mở hồi 1, trước trận trên thuyền', thoai: [
      ['Lính áp giải', 'Cười lên đi, tam hoàng tử! Ra biên ải đập đá mà còn ủ rũ à?'],
      ['Lạc Quân', 'Tôi mới chợp mắt ở văn phòng... Còng? Thuyền? Ai là hoàng tử?'],
      ['Hệ Thống', 'Ting! Thần Thoại Hệ Thống nhận chủ. Chủ hơi yếu. Đành chịu.'],
      ['Lính áp giải', 'Hồ tinh! Bỏ thuyền! Để hắn lại cho chúng ăn, đỡ tốn cơm tù!'],
      ['Hệ Thống', 'Quà nhập môn: một khẩu súng, một người đi cùng. Nhận ngay hay chết?'],
      ['Lạc Quân', 'Nhận! Nhận cả hai! Hỏi thừa!'],
      ['Tiên Dung', 'Thuyền đẹp mà chở tù thì phí. Còng này, thiếp tháo nhé?'],
      ['Lạc Quân', 'Tháo mau! Hai con cáo kia đang nhìn tôi như nhìn đùi gà!'],
    ] },
    day_danh: { khi: 'Lượt đầu tiên của trận trên thuyền', coChe: 'danh_theo_luot', thoai: [
      ['Hệ Thống', 'Ting! Đánh theo lượt. Chọn chiêu, chọn mục tiêu, đừng chọn chết.'],
    ] },
    xong_ho_tinh: { khi: 'Thắng hai Hồ Tinh trên thuyền', thoai: [
      ['Lính áp giải', 'Điện hạ... bọn tôi chỉ chạy đi gọi cứu viện thôi mà...'],
      ['Lạc Quân', 'Tốt. Vậy cởi giáp để lại, bơi về báo tin tôi còn sống.'],
    ] },
    nhiem_vu_chinh: { khi: 'Rời thuyền', thoai: [
      ['Hệ Thống', 'Ting! Nhiệm vụ chính: từ tay trắng, giành lại giang sơn.'],
      ['Lạc Quân', 'Bỏ qua nhiệm vụ được không?'],
      ['Hệ Thống', 'Được. Bỏ qua luôn mạng.'],
    ] },
    day_ban_do: { khi: 'Lần đầu mở bản đồ', coChe: 'ban_do', thoai: [
      ['Hệ Thống', 'Ting! Bản đồ đây. Đi một ô mất một tháng, nên đừng đi dạo.'],
      ['Lạc Quân', 'Đi chậm thì sao?'],
      ['Hệ Thống', 'Phía đông có Chằn Tinh đang đói. Quá tháng {han}, nó nổi điên.'],
    ] },
    day_diem_tu_vi: { khi: 'Thắng yêu nhỏ đầu tiên', coChe: 'diem_tu_vi', thoai: [
      ['Hệ Thống', 'Ting! Điểm để gọi tướng. Tu vi để ngươi bớt yếu. Gom cả hai đi.'],
    ] },
    gap_ho_tinh: { khi: 'Trước trận Hổ Tinh', thoai: [
      ['Thạch Sanh', 'Chạy đi! Con hổ này khỏe lắm, để tôi giữ chân nó cho!'],
      ['Hổ Tinh', 'Luyện Khí mà cũng dám đứng thẳng? Quỳ xuống ta nhai cho êm.'],
      ['Lạc Quân', 'Nó mạnh hơn tôi cả bậc. Vậy tu vi rơi ra cũng nhiều hơn, đúng không?'],
    ] },
    cuu_thach_sanh: { khi: 'Thắng Hổ Tinh', thoai: [
      ['Thạch Sanh', 'Hai vị cứu tôi một mạng! Tôi là Thạch Sanh, làm nghề đốn củi.'],
      ['Lạc Quân', 'Mạng thì khỏi trả. Có gì quý thì để lại.'],
    ] },
    nhan_ho_tong: { khi: 'Mở hồi 2', thoai: [
      ['Thạch Sanh', 'Hai vị cho tôi đi nhờ về Cổ Loa với. Nghĩa huynh tôi đang đợi.'],
      ['Lạc Quân', 'Không tiện đường. Tạm biệt.'],
      ['Hệ Thống', 'Ting! Nhiệm vụ phụ: hộ tống về Cổ Loa. Thưởng: một bí tịch.'],
      ['Lạc Quân', 'Người anh em! Đường xa nguy hiểm, sao tôi nỡ để anh đi một mình!'],
      ['Tiên Dung', 'Mặt điện hạ lật nhanh hơn thiếp lật nón.'],
    ] },
    day_doi: { khi: 'Bước đầu tiên ở hồi 2', coChe: 'doi_di_theo', thoai: [
      ['Hệ Thống', 'Ting! Từ giờ cả đội đi theo sau ngươi. Đừng dẫn họ xuống hố.'],
    ] },
    day_thuong_the: { khi: 'Ngay sau day_doi', coChe: 'thuong_the', thoai: [
      ['Tiên Dung', 'Vết cào của con hổ còn rát. Đi tiếp, hay nghỉ hả điện hạ?'],
      ['Hệ Thống', 'Ting! Thương tích không tự hết. Bế quan thì lành, đổi bằng tháng.'],
    ] },
    day_ky_ngo: { khi: 'Lần đầu vào ô kỳ ngộ', coChe: 'ky_ngo', thoai: [
      ['Hệ Thống', 'Ting! Kỳ ngộ có hai lối. Lối nào cũng có giá, đọc kỹ rồi chọn.'],
    ] },
    day_linh_dia: { khi: 'Lần đầu vào ô linh địa', coChe: 'linh_dia', thoai: [
      ['Hệ Thống', 'Ting! Linh địa: ngồi một tháng, thêm tu vi. Ngồi thôi cũng mạnh.'],
    ] },
    yeu_vay: { khi: 'Bước vào ô, trước lượt triệu hồi đầu', thoai: [
      ['Tiên Dung', 'Trước mặt là yêu, sau lưng cũng là yêu. Điện hạ chọn bên nào?'],
      ['Lạc Quân', 'Chọn bên có điểm. Hệ Thống, gọi thêm người!'],
    ] },
    day_le_vat: { khi: 'Lần đầu mở bàn lễ', coChe: 'trieu_hoi', thoai: [
      ['Hệ Thống', 'Ting! Giờ ngươi được triệu hồi. Dâng lễ gì: Gươm, Hương hay Lúa?'],
      ['Lạc Quân', 'Khác gì nhau?'],
      ['Hệ Thống', 'Gươm mời võ tướng, Hương mời thần linh, Lúa mời linh vật và dân gian.'],
    ] },
    day_diem_bao: { khi: 'Điềm báo của lượt triệu hồi đầu', coChe: 'diem_bao', thoai: [
      ['Tiên Dung', 'Có tiếng lục lạc... Ở đây làm gì có cổng làng nào?'],
      ['Hệ Thống', 'Ting! Đó là điềm báo. Nhìn điềm mà đoán ai sắp tới.'],
    ] },
    nghe_hien: { khi: 'Sau màn hiện thân của lượt triệu hồi đầu', neu: 'co_nghe', thoai: [
      ['Nghê', 'Gọi ta dậy vì bầy này? Nằm xuống hết!'],
      ['Thạch Sanh', 'Cả... cả rừng yêu nằm rạp rồi kìa!'],
      ['Lạc Quân', 'Giỏi quá! Từ nay theo tôi nhé?'],
      ['Nghê', 'Theo thì theo. Nhưng ta chưa phục, nên chỉ cắn nửa hàm thôi.'],
    ] },
    day_pham: { khi: 'Ngay sau nghe_hien', neu: 'co_nghe', coChe: 'pham_tuong', thoai: [
      ['Hệ Thống', 'Ting! Nghê phẩm R. Trên nữa là SR, SSR. Luyện Khí chưa gọi nổi SSR.'],
      ['Nghê', 'R thì sao? Ngươi thử bước qua cổng ta xem.'],
    ] },
    day_hang: { khi: 'Lần đầu mở màn đội hình, hoặc ngay sau day_pham', coChe: 'hai_hang', thoai: [
      ['Hệ Thống', 'Ting! Hàng trước đỡ đòn cho hàng sau. Da dày thì đứng trước.'],
      ['Lạc Quân', 'Vậy tôi đứng sau cùng nhé?'],
    ] },
    day_hao_cam: { khi: 'Thắng trận đầu có Nghê', neu: 'co_nghe', coChe: 'hao_cam', thoai: [
      ['Lạc Quân', 'Sao Nghê đánh như gãi ngứa vậy?'],
      ['Hệ Thống', 'Ting! Hảo cảm còn thấp. Đủ 100, tướng mới dốc hết sức.'],
      ['Nghê', 'Xóm dưới kia đang bị vây. Ngươi đi cứu, hay đi vòng?'],
    ] },
    truoc_giai_vay: { khi: 'Trước trận giải vây', thoai: [
      ['Dân chài', 'Cứu với! Chúng vây từ đêm qua, thuyền cháy hết rồi!'],
      ['Lạc Quân', 'Hệ Thống, cứu người có thưởng không?'],
      ['Hệ Thống', 'Ting! Có. Nhưng hỏi câu đó trước mặt dân thì nhỏ tiếng thôi.'],
    ] },
    xong_giai_vay: { khi: 'Thắng trận giải vây', thoai: [
      ['Dân chài', 'Ơn này cả xóm nhớ. Cứ men theo sông là tới Cổ Loa.'],
    ] },
    xong_xom_chai: { khi: 'Thắng trận giải vây, sau xong_giai_vay', neu: 'co_nghe', thoai: [
      ['Nghê', 'Xóm còn, người còn. Được, lần sau ta cắn cả hàm.'],
      ['Hệ Thống', 'Ting! Hảo cảm tăng. Tướng nào cũng có tâm nguyện. Tìm mà làm.'],
    ] },
    vao_thanh: { khi: 'Mở hồi 3, tới cổng thành', thoai: [
      ['Lính cổng', 'Phí vào thành. Phí ra thành. Phí đứng hỏi tại sao có phí.'],
    ] },
    day_bi_tich: { khi: 'Ngay sau vao_thanh, khi trao bí tịch', coChe: 'bi_tich', thoai: [
      ['Thạch Sanh', 'Đến nơi rồi! Tôi chỉ có cuốn sách cũ này, hai vị cầm lấy.'],
      ['Hệ Thống', 'Ting! Bí tịch. Mỗi người mang một cuốn, chọn người hợp mà trao.'],
    ] },
    day_cho: { khi: 'Lần đầu thấy hoặc vào chợ', coChe: 'cho', thoai: [
      ['Hệ Thống', 'Ting! Đằng kia là chợ. Có điểm thì mua được Yêu Đan, bí tịch.'],
    ] },
    gap_chu_van_an: { khi: 'Bước 1: bước vào ô, trước trận đuổi kẻ đốt sách', thoai: [
      ['Người nhà họ Lý', 'Dạy chữ cho lũ khố rách làm gì? Đốt hết sách đi!'],
      ['Chu Văn An', 'Sách cháy thì ta chép lại. Còn các ngươi, lấy gì chép lại lương tâm?'],
      ['Hệ Thống', 'Ting! Người này mang chính khí hiếm có. Được ông theo, nước mạnh lên.'],
      ['Lạc Quân', 'Thầy theo tôi đi, tôi trả lương cao!'],
      ['Chu Văn An', 'Ta không bán chữ. Điện hạ làm được gì cho dân, ta xem đã.'],
    ] },
    cuu_sach: { khi: 'Bước 2: đuổi xong kẻ đốt sách', thoai: [
      ['Chu Văn An', 'Cứu được mươi cuốn. Thế là đủ để dạy lại từ đầu.'],
      ['Lạc Quân', 'Vậy giờ thầy theo tôi được chưa?'],
      ['Chu Văn An', 'Cứu sách là việc một ngày. Ta còn xem ngày mai.'],
    ] },
    chu_van_an_theo: { khi: 'Bước 3: đã đưa lương cho dân, hoặc đã trở ra khỏi bí cảnh', neu: 'da_cuu_sach', coChe: 'van_trieu', thoai: [
      ['Chu Văn An', 'Người tham thưởng, nhưng chưa bỏ rơi ai. Thần xin theo.'],
      ['Hệ Thống', 'Ting! Vận Triều tăng. Lòng dân càng dày, cả đội đánh càng đau.'],
    ] },
    ao_trang: { khi: 'Bước vào ô', thoai: [
      ['Nghê', 'Gã áo trắng góc quán có mùi lông gà. Gà nghìn năm.'],
      ['Lạc Quân', 'Đâu? ...Ơ, ghế trống rồi.'],
      ['Nghê', 'Mùi dẫn xuống nền thành cũ. Chỗ đó xây bao lần sập bấy nhiêu lần.'],
    ] },
    vao_bi_canh: { khi: 'Bước vào bí cảnh', coChe: 'bi_canh', thoai: [
      ['Hệ Thống', 'Ting! Bí cảnh. Yêu đông, đồ quý, có Yêu Đan. Không ép, chỉ dụ.'],
      ['Tiên Dung', 'Rễ cây bò kín lối. Chém mãi nó vẫn mọc lại.'],
    ] },
    day_ngu_hanh: { khi: 'Trong bí cảnh, trước hai Mộc Tinh', coChe: 'ngu_hanh', cho: 'ngu_hanh', thoai: [
      ['Hệ Thống', 'Ting! Vạn vật có khắc. Kim khắc Mộc. Tìm đúng người mà đánh.'],
      ['Lạc Quân', 'Ra là hồi đi học ngủ gật bài này, giờ phải học lại.'],
    ] },
    gap_ly_thong: { khi: 'Trở ra khỏi bí cảnh', thoai: [
      ['Thạch Sanh', 'Nghĩa huynh! Em về rồi đây!'],
      ['Lý Thông', 'Em... còn sống à? Mừng quá! Đêm nay ra canh miếu hộ anh nhé.'],
      ['Tiên Dung', 'Miếu ấy thờ Chằn Tinh. Ai canh đêm cũng không về.'],
      ['Hệ Thống', 'Ting! Nhiệm vụ phụ: nhổ rễ nhà họ Lý. Dân mong lâu rồi. Thưởng lớn.'],
    ] },
    truoc_do_kiep: { khi: 'Nút Độ kiếp sáng lần đầu', coChe: 'do_kiep', thoai: [
      ['Hệ Thống', 'Ting! Đủ tu vi, đủ Yêu Đan. Còn một cửa: thắng chính ngươi.'],
    ] },
    vao_do_kiep: { khi: 'Trước trận Tâm Ma đầu tiên', thoai: [
      ['Tâm Ma', 'Bỏ hết thần tướng ra, ngươi vẫn là gã ngủ gục ở văn phòng.'],
      ['Lạc Quân', 'Ừ. Gã đó làm ba việc một lúc mà chưa từng nghỉ. Tới đi!'],
    ] },
    day_gong: { khi: 'Lần đầu địch gồng, hoặc ngay sau vao_do_kiep', coChe: 'don_gong', thoai: [
      ['Hệ Thống', 'Ting! Nó hít sâu là sắp ra đòn lớn. Dựng khiên, hồi máu ngay!'],
    ] },
    len_truc_co: { khi: 'Thắng Tâm Ma, lên Trúc Cơ', thoai: [
      ['Hệ Thống', 'Ting! Lên Trúc Cơ. Phong ấn nới ra, cả đội có chiêu mới.'],
    ] },
    day_thien_menh: { khi: 'Màn chọn Thiên Mệnh đầu tiên', coChe: 'thien_menh', thoai: [
      ['Hệ Thống', 'Ba Thiên Mệnh, chọn một. Không đổi, không trả, không khóc.'],
    ] },
    day_ssr: { khi: 'Sau khi chọn Thiên Mệnh đầu tiên', coChe: 'ssr', thoai: [
      ['Hệ Thống', 'Ting! Từ Trúc Cơ, SSR mới chịu nghe gọi. Hiếm lắm, đừng mơ nhiều.'],
    ] },
    mo_nho_re: { khi: 'Mở hồi 4', thoai: [
      ['Thạch Sanh', 'Nghĩa huynh dặn tôi đêm nay ra canh miếu. Tôi hứa rồi, phải đi.'],
      ['Tiên Dung', 'Vậy đi cùng. Thiếp muốn xem miếu gì mà chỉ có lối vào.'],
      ['Lạc Quân', 'Có người nộp người, tức là có sổ nợ. Tôi thích đòi nợ.'],
    ] },
    ba_lao: { khi: 'Bước vào ô', thoai: [
      ['Bà lão', 'Miếu ở cuối đường. Nhà tôi hai người vào đó, chưa ai về.'],
      ['Lạc Quân', 'Bà giữ cửa giúp tôi. Lần này có người về.'],
    ] },
    cua_phu: { khi: 'Trước cửa phủ, trước khi chọn đánh hay bỏ qua', coChe: 'doi_thu_thien_menh', thoai: [
      ['Hệ Thống', 'Ting! Hắn là con cưng của trời, rất mạnh. Bỏ qua cũng không ai cười.'],
    ] },
    truoc_ly_thong: { khi: 'Trước trận Lý Thông', thoai: [
      ['Lý Thông', 'Một tên tù đi đày mà dám đạp cửa nhà ta? Ngươi là ai?'],
      ['Lạc Quân', 'Lạc Quân, tam hoàng tử. Tên tù đó đấy, cảm ơn đã nhắc.'],
      ['Lý Thông', 'Hoàng tử bị phế thì khác gì dân đen? Đánh!'],
    ] },
    thang_ly_thong: { khi: 'Thắng Lý Thông', thoai: [
      ['Thạch Sanh', 'Nghĩa huynh, em chỉ hỏi một câu. Miếu đó, anh biết từ trước?'],
      ['Lý Thông', 'Chằn Tinh sẽ nuốt cả lũ! Cả cái thành này nữa!'],
      ['Nghê', 'Hắn chạy về phía hang. Mùi sợ nồng lắm, khỏi cần dấu chân.'],
    ] },
    truoc_canh_mieu: { khi: 'Trước trận canh miếu', thoai: [
      ['Đầu lĩnh canh miếu', 'Tới nộp mạng à? Đêm nay một người là đủ, còn lại xếp hàng.'],
      ['Thạch Sanh', 'Tôi tới canh miếu hộ nghĩa huynh mà?'],
      ['Đầu lĩnh canh miếu', 'Canh? Ngươi là mâm cỗ, ai lại để mâm cỗ đi canh.'],
      ['Lạc Quân', 'Nghe rõ chưa, người anh em? Đứng sau lưng tôi.'],
    ] },
    thang_canh_mieu: { khi: 'Thắng trận canh miếu', thoai: [
      ['Thạch Sanh', 'Trong miếu có bài vị... khắc sẵn tên tôi.'],
      ['Tiên Dung', 'Nét khắc còn mới. Con dấu trên đó là của phủ họ Lý.'],
      ['Hệ Thống', 'Ting! Đường lên núi phía đông đã mở.'],
    ] },
    nhac_phu_ho_ly: { khi: 'Ngay sau thang_canh_mieu', neu: 'chua_thang_ly_thong', thoai: [
      ['Hệ Thống', 'Ting! Phủ họ Lý vẫn còn đó. Ghé hay không, tùy gan ngươi.'],
    ] },
    mo_nui: { khi: 'Mở hồi 5', thoai: [
      ['Tiên Dung', 'Núi này không có tiếng chim. Con gì ở đây cũng bị ăn rồi.'],
      ['Lạc Quân', 'Vậy khoan vào vội. Tôi không định làm món khai vị.'],
    ] },
    nhac_kim_dan: { khi: 'Ngay sau mo_nui', neu: 'chua_kim_dan', thoai: [
      ['Hệ Thống', 'Ting! Lên Kim Đan mới có tuyệt chiêu. Chưa lên vẫn vào hang được, chỉ là dại.'],
    ] },
    cua_hang_giong: { khi: 'Trước cửa hang', neu: 'co_giong_than', thoai: [
      ['Thánh Gióng', 'Đợi nó hít sâu. Ngựa sắt phun lửa đúng lúc ấy, đòn lớn phải tắt.'],
    ] },
    cua_hang_giong_chua_than: { khi: 'Trước cửa hang', neu: 'co_giong_chua_than', thoai: [
      ['Hệ Thống', 'Ting! Gióng chưa đủ thân, ngựa sắt chỉ chặn được nửa đòn. Hảo cảm {than} mới cắt hẳn.'],
    ] },
    cua_hang_giong_an: { khi: 'Trước cửa hang', neu: 'co_giong_phong_an', thoai: [
      ['Hệ Thống', 'Ting! Phải phá ấn Gióng mới có ngựa sắt. Thân tới hảo cảm {than} mới cắt hẳn hơi hít sâu.'],
    ] },
    cua_hang_giong_o_nha: { khi: 'Trước cửa hang', neu: 'co_giong_ngoai_doi', thoai: [
      ['Hệ Thống', 'Ting! Gióng đang ở ngoài đội. Ngựa sắt là thứ cắt được hơi hít sâu của nó đấy.'],
    ] },
    cua_hang_chua_co: { khi: 'Trước cửa hang', neu: 'chua_co_giong', thoai: [
      ['Hệ Thống', 'Ting! Dân kể có ngọn lửa cắt được hơi hít sâu. Chưa mời được ai như thế thì dựng khiên.'],
    ] },
    canh_bao_kim_dan: { khi: 'Trước cửa hang, sau câu về ngựa sắt', neu: 'chua_kim_dan', thoai: [
      ['Hệ Thống', 'Ting! Chưa Kim Đan mà đòi vào? Được. Ta soạn sẵn lời chia buồn.'],
    ] },
    chan_tinh_mat_moi: { khi: 'Trước trận Chằn Tinh', neu: 'da_thang_ly_thong', thoai: [
      ['Chằn Tinh', 'Họ Lý nộp người đều lắm. Nay mất mối, ta đành tự đi chợ.'],
    ] },
    chan_tinh_doi_nop: { khi: 'Trước trận Chằn Tinh', neu: 'chua_thang_ly_thong', thoai: [
      ['Chằn Tinh', 'Họ Lý hẹn nộp người đêm nay. Hóa ra là các ngươi tự tới à?'],
    ] },
    truoc_chan_tinh: { khi: 'Trước trận Chằn Tinh, sau câu mở lời của nó', thoai: [
      ['Lạc Quân', 'Chợ hôm nay chỉ bán đạn. Mua một viên, tôi tặng cả băng.'],
      ['Chằn Tinh', 'Người trong cung dặn riêng: ăn tam hoàng tử thì đừng chừa xương.'],
      ['Tiên Dung', 'Anh cả của điện hạ chu đáo thật.'],
      ['Hệ Thống', 'Ting! Ta hết bài để dạy rồi. Nó hít sâu thì ngươi biết phải làm gì.'],
    ] },
    tre_han: { khi: 'Trước trận Chằn Tinh, cuối cùng', neu: 'qua_han', thoai: [
      ['Hệ Thống', 'Ting! Nó đói quá hóa điên rồi. Đã bảo đừng đi dạo mà.'],
    ] },
    ket: { khi: 'Cảnh kết, thắng Chằn Tinh', thoai: [
      ['Quan trấn thủ', 'Hạ quan... hạ quan định ra tay từ lâu, chỉ là chưa kịp!'],
    ] },
    ket_cao_trang: { khi: 'Cảnh kết', neu: 'chu_van_an_theo', thoai: [
      ['Chu Văn An', 'Họ Lý nộp mạng dân, cướp ruộng, giả công. Xin đọc từng tội.'],
    ] },
    ket_dan_to: { khi: 'Cảnh kết', neu: 'chu_van_an_chua_theo', thoai: [
      ['Dân thành', 'Họ Lý nộp mạng dân, cướp ruộng, giả công! Xin điện hạ làm chủ!'],
    ] },
    ket_dan_ho: { khi: 'Cảnh kết', thoai: [
      ['Dân thành', 'Tam hoàng tử! Tam hoàng tử!'],
      ['Lạc Quân', 'Lạ nhỉ. Lúc đi ai cũng cười, sao giờ nghe cay mắt thế.'],
      ['Hệ Thống', 'Ting! Cổ Loa về tay. Còn thiếu: cả nước. Tiến độ nhỏ đến phát buồn.'],
    ] },
    ket_long_trang: { khi: 'Cảnh kết, câu cuối cùng của chương', neu: 'co_nghe', thoai: [
      ['Nghê', 'Trên mái thành có một chiếc lông trắng. Gã kia xem từ đầu tới cuối.'],
    ] },
    thua_lan_dau: { khi: 'Lần đầu thua trận, ở bất cứ hồi nào', thoai: [
      ['Hệ Thống', 'Chưa chết, chỉ nhục. Dưỡng thương mất {mat} tháng, đổi cách đánh đi.'],
    ] },
    len_kim_dan: { khi: 'Lên Kim Đan, ở bất cứ hồi nào', coChe: 'tuyet_chieu', thoai: [
      ['Hệ Thống', 'Ting! Kim Đan. Tuyệt chiêu đã mở, đầy nộ mới tung được.'],
    ] },
    giong_pha_an: { khi: 'Lên Kim Đan, sau len_kim_dan', neu: 'co_giong', thoai: [
      ['Thánh Gióng', 'Ấn đã vỡ. Ngựa sắt đâu? Ta lên đường!'],
    ] },
    cau_ong_chai: { khi: 'Chọn "Câu cùng ông" ở kỳ ngộ Ông chài bên bãi sông', neu: 'co_tiendung', thoai: [
      ['Tiên Dung', 'Dáng ông lão buông câu ấy, thiếp thấy quen. Mà nhớ mãi không ra.'],
    ] },
  },
  coChe: {
    danh_theo_luot: 'day_danh',
    ban_do: 'day_ban_do',
    diem_tu_vi: 'day_diem_tu_vi',
    doi_di_theo: 'day_doi',
    thuong_the: 'day_thuong_the',
    ky_ngo: 'day_ky_ngo',
    linh_dia: 'day_linh_dia',
    trieu_hoi: 'day_le_vat',
    diem_bao: 'day_diem_bao',
    pham_tuong: 'day_pham',
    hai_hang: 'day_hang',
    hao_cam: 'day_hao_cam',
    bi_tich: 'day_bi_tich',
    cho: 'day_cho',
    van_trieu: 'chu_van_an_theo',
    bi_canh: 'vao_bi_canh',
    ngu_hanh: 'day_ngu_hanh',
    do_kiep: 'truoc_do_kiep',
    don_gong: 'day_gong',
    thien_menh: 'day_thien_menh',
    ssr: 'day_ssr',
    doi_thu_thien_menh: 'cua_phu',
    tuyet_chieu: 'len_kim_dan',
  },
  dieuKien: {
    co_nghe: 'Đã triệu hồi Nghê',
    co_tiendung: 'Tiên Dung trong đội',
    co_giong: 'Đã triệu hồi Thánh Gióng',
    co_giong_than: 'Thánh Gióng trong đội, đã Kim Đan, hảo cảm từ {than}',
    co_giong_chua_than: 'Thánh Gióng trong đội, đã Kim Đan, hảo cảm dưới {than}',
    co_giong_phong_an: 'Thánh Gióng trong đội, chưa Kim Đan',
    co_giong_ngoai_doi: 'Đã triệu hồi Thánh Gióng nhưng không ở trong đội',
    chua_co_giong: 'Chưa triệu hồi Thánh Gióng',
    chua_kim_dan: 'Lạc Quân chưa Kim Đan',
    da_thang_ly_thong: 'Đã thắng Lý Thông',
    chua_thang_ly_thong: 'Chưa thắng Lý Thông',
    da_cuu_sach: 'Đã phát cảnh cuu_sach',
    chu_van_an_theo: 'Chu Văn An đã theo phò',
    chu_van_an_chua_theo: 'Chu Văn An chưa theo phò',
    qua_han: 'Chằn Tinh đã nổi điên',
  },
  // Kỳ ngộ mới, chỉ có chữ. Giá và phần thưởng do code quyết.
  kyNgo: {
    dua_luong: { hoi: 3, t: 'Dân xin lương', d: 'Hạn ba tháng, giếng cạn. Trẻ con ngồi quanh chiếc nồi không.',
      chon: ['Đưa lương cho dân', 'Đi tiếp'],
      ketQua: ['Khói bếp lên lại. Dân dúi vào tay ngươi một món đồ cũ.', 'Ngươi đi qua. Không ai trách, chỉ có tiếng nồi va vào nhau.'] },
  },
  // Câu khi hảo cảm vừa đầy 100. thanhgiongFree dùng khi đã phá ấn.
  haoDay: {
    tiendung: 'Thuyền này thiếp quen chèo một mình. Nay đông người, thiếp chèo xa hơn.',
    nghe: 'Cổng của ngươi, từ nay là cổng của ta. Kẻ nào dám bước qua?',
    kimquy: 'Lần này ta tin đúng người. Mai vàng này che cho ngươi.',
    tranhungdao: 'Ít mà thắng đông là nhờ một lòng. Nay ta với ngươi một lòng.',
    batrieu: 'Ngươi không bỏ ai nằm lại. Lên voi, ta mở đường!',
    datuong: 'Điện hạ giữ được lòng người. Tôi xin chắn đường tới cùng.',
    coctia: 'Ngươi xử công bằng, ta phục. Ai ức hiếp ngươi, ta kiện tới trời!',
    thanhgiong: 'No rồi! Giặc đâu, chỉ con với!',
    thanhgiongFree: 'Bát gạo của dân, ta không quên. Giặc tới, ta đi trước.',
  },
};
