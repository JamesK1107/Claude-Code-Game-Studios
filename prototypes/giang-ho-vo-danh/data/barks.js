// PROTOTYPE - NOT FOR PRODUCTION
// Câu nói giữa trận. Nói một câu ngắn trên đầu người nói, lần lượt từng câu, hết thì quay lại câu đầu.
export const BARKS = {
  kieu: { // Kiều Phong đứng cùng phe
    counter: ['Đỡ rồi đánh trả, gọn lắm!', 'Đúng lúc! Ta cũng chỉ làm được thế.', 'Mắt ngươi tinh thật.'],
    chief: ['Tên kia là đầu lĩnh. Đánh cho hắn mất thế đã!', 'Coi chừng tên to con!'],
    palm: ['Kháng Long Hữu Hối!', 'Tránh ra cả đi, chưởng ta nặng lắm!', 'Nhường ta tên này!'],
    skill: ['Ha ha, chưởng ấy có hình có dạng rồi!', 'Khá! Lần sau dồn lực ở eo nữa.', 'Giáng Long mà đánh thế, ta uống được ba bát.'],
    hurt: ['Lùi lại thở đã, để ta chặn!', 'Bị thương thì uống thuốc đi, đừng cố!', 'Ngươi mà ngã thì ta uống rượu với ai?'],
    heat: ['Đang đà đấy, đừng dừng tay!', 'Đánh thế mới gọi là đánh!'],
    clear: ['Xong. Ngươi có sao không?', 'Hết người rồi à? Rượu còn chưa nguội.'],
    rage: ['Hắn nổi giận rồi. Giữ khoảng cách!'],
  },
  spar: { // Kiều Phong lúc tỷ thí
    counter: ['Hay! Đỡ được chưởng ta, giang hồ không mấy người.', 'Lại nào!'],
    hurt: ['Đừng nhìn tay ta, nhìn vai ấy!', 'Chưa xong đâu, đứng vững!'],
    heat: ['Ha ha! Đã lâu ta chưa đánh sướng thế này.'],
    rage: ['Được! Vậy ta không nương tay nữa.'],
  },
  boss: { // Cưu Ma Trí
    counter: ['Thí chủ đỡ được Hỏa Diễm Đao?', 'Thú vị, thú vị.', 'Chiêu này… tiểu tăng chưa từng thấy.'],
    hurt: ['Buông tay đi, tiểu tăng không muốn sát sinh.', 'Kiếm phổ thôi mà, thí chủ hà tất liều mạng?'],
    heat: ['Kẻ vô danh mà ép được tiểu tăng?'],
    rage: ['A di đà Phật… Vậy tiểu tăng đành thất lễ!'],
  },
  foe: { // lính còn lại
    few: ['Chết rồi, còn có mấy đứa mình!', 'Hắn… hắn là người hay quỷ?', 'Chạy thôi đại ca ơi!'],
    see: ['Có kẻ tới kìa!', 'Đứng lại! Để bạc lại đây!', 'Vây lấy hắn!'],
    chief: ['Lũ vô dụng, tránh ra để ta!'],
  },
};
/** Cái Bang và hào khách không phải cướp, nên nói khác. */
export const FOE_LINES = {
  gay: { few: ['Hắn mạnh quá, gọi trưởng lão đi!'], see: ['Kẻ lạ! Giữ hắn lại!'], chief: ['Đệ tử Cái Bang, dàn trận!'] },
  tang: { few: ['A di đà Phật… thí chủ, đừng ép bần tăng!'], see: ['Thí chủ dừng bước!'], chief: ['La Hán Trận, khép vòng!'] },
  kiem: { few: ['Người này… không phải hạng tầm thường.'], see: ['Bằng hữu, xin dừng bước!'], chief: ['Để lão phu lĩnh giáo!'] },
};
