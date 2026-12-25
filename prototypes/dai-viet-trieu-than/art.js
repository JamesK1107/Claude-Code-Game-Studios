// PROTOTYPE - NOT FOR PRODUCTION
// Question: Vòng đánh - có điểm - triệu hồi - đột phá - đánh trận khó hơn có làm người chơi muốn chơi tiếp không?
// Date: 2026-12-25
// Tướng có ảnh đã duyệt dùng ảnh (portraits.js); còn lại là hình vẽ tạm bằng code.
'use strict';
const INK = '#1d1410', SKIN = '#e9b98a', RED = '#b5321f', GOLD = '#e0a92c', INDIGO = '#2d3b73',
  GREEN = '#3f6b45', PINK = '#d8728a', BROWN = '#6e4526', WHITE = '#f4ecd8', GREY = '#8d8a85', TEAL = '#2f7a80';

// Draws one figure inside a 100x100 box centred on (cx, cy), scaled by s. realm changes Thánh Gióng.
function drawFigure(g, id, cx, cy, s, realm = 1) {
  if (window.CH1?.portrait?.(g, id, realm, cx - 43 * s, cy - 36 * s, 86 * s, 86 * s)) return;
  g.save(); g.translate(cx, cy); g.scale(s, s);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK;
  const paint = (c, w = 2.2) => { if (c) { g.fillStyle = c; g.fill(); } g.lineWidth = w; g.stroke(); };
  const poly = (pts, c, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); paint(c, w); };
  const ell = (x, y, rx, ry, c, w, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); paint(c, w); };
  const line = (pts, c, w) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c || INK; g.lineWidth = w || 2.2; g.stroke(); g.strokeStyle = INK; };
  const curve = (a, b, c, d, col, w) => { g.beginPath(); g.moveTo(...a); g.bezierCurveTo(...b, ...c, ...d); g.strokeStyle = col; g.lineWidth = w; g.stroke(); g.strokeStyle = INK; };
  const face = (x, y, r) => { ell(x, y, r, r * 1.1, SKIN); ell(x - r * .38, y - r * .1, 1.2, 1.2, INK, 1); ell(x + r * .38, y - r * .1, 1.2, 1.2, INK, 1); line([[x - r * .25, y + r * .5], [x + r * .25, y + r * .5]], INK, 1.4); };

  switch (id) {
    case 'lacquan': // hoàng tử trẻ: búi tóc, áo chàm, tay cầm súng
      poly([[-22, 48], [-16, -2], [16, -2], [22, 48]], INDIGO);
      line([[-12, 0], [6, 26]], GOLD, 4); poly([[-18, 20], [18, 20], [17, 28], [-17, 28]], RED);
      face(0, -18, 14); poly([[-15, -22], [-8, -36], [10, -34], [15, -20], [4, -27]], INK); ell(2, -40, 6, 6, INK); line([[-6, -40], [12, -40]], GOLD, 3);
      line([[14, 4], [30, 10]], INDIGO, 8); poly([[28, 3], [48, 3], [48, 10], [38, 10], [36, 18], [29, 18]], GREY);
      break;
    case 'tiendung': // công chúa: nón quai thao, áo tứ thân
      poly([[-28, 48], [-10, -4], [10, -4], [28, 48]], PINK); poly([[-7, -2], [7, -2], [10, 48], [-10, 48]], GREEN);
      poly([[-12, 14], [12, 14], [13, 20], [-13, 20]], GOLD);
      face(0, -16, 13); ell(0, -30, 36, 9, '#d9b25f'); ell(0, -32, 16, 5, BROWN);
      curve([-28, -28], [-20, 8], [-14, 6], [-8, -4], RED, 2.5); curve([28, -28], [20, 8], [14, 6], [8, -4], RED, 2.5);
      break;
    case 'tranhungdao': // lão tướng: mũ trụ chóp sen, râu bạc, áo choàng đỏ, gươm
      poly([[-12, -4], [-36, 46], [-8, 40]], RED);
      poly([[-21, 48], [-18, -4], [18, -4], [21, 48]], INDIGO); poly([[-16, 0], [16, 0], [13, 32], [-13, 32]], BROWN);
      for (let y = 8; y < 30; y += 8) line([[-13, y], [13, y]], GOLD, 1.5); ell(0, 9, 6, 6, GOLD);
      face(0, -19, 13); poly([[-9, -11], [9, -11], [0, 10]], WHITE);
      poly([[-16, -23], [-12, -35], [0, -40], [12, -35], [16, -23]], GOLD); poly([[0, -52], [5, -44], [0, -39], [-5, -44]], GOLD); curve([3, -46], [16, -52], [18, -40], [28, -42], RED, 4);
      line([[26, -8], [38, 44]], GREY, 5); line([[20, 2], [34, -2]], GOLD, 4);
      break;
    case 'batrieu': // Bà Triệu cưỡi voi trắng ngà
      ell(4, 22, 34, 22, GREY); poly([[-28, 36], [-16, 36], [-16, 50], [-28, 50]], GREY); poly([[18, 36], [30, 36], [30, 50], [18, 50]], GREY);
      ell(-28, 10, 18, 17, GREY); ell(-18, 8, 9, 13, '#a8a49c'); curve([-40, 14], [-52, 30], [-48, 46], [-36, 40], INK, 9); curve([-40, 14], [-52, 30], [-48, 46], [-36, 40], GREY, 5);
      poly([[-36, 22], [-48, 30], [-33, 28]], WHITE); ell(-33, 6, 1.6, 1.6, INK);
      poly([[-6, 2], [22, 2], [24, 14], [-8, 14]], RED);
      poly([[0, 2], [2, -22], [16, -22], [18, 2]], GOLD); face(9, -31, 9); poly([[1, -36], [9, -47], [18, -36]], RED); curve([16, -38], [30, -36], [30, -26], [36, -22], INK, 4);
      line([[20, -16], [38, -48]], BROWN, 3); poly([[38, -48], [34, -40], [43, -40]], GREY);
      break;
    case 'nghe': // nghê đá: bờm xoáy, đuôi lửa, ngồi chầu
      curve([22, 30], [46, 18], [30, -14], [44, -30], INK, 12); curve([22, 30], [46, 18], [30, -14], [44, -30], TEAL, 8);
      ell(6, 26, 22, 18, TEAL); poly([[-18, 20], [-8, 22], [-10, 48], [-22, 48]], TEAL); poly([[14, 34], [28, 36], [30, 48], [14, 48]], TEAL);
      for (let a = 0; a < 9; a++) { const t = a / 9 * Math.PI * 2; ell(-12 + Math.cos(t) * 22, -10 + Math.sin(t) * 20, 8, 8, GOLD); }
      ell(-12, -10, 20, 18, TEAL); ell(-20, -16, 5, 6, WHITE); ell(-4, -16, 5, 6, WHITE); ell(-20, -15, 2, 2, INK); ell(-4, -15, 2, 2, INK);
      poly([[-26, -2], [2, -2], [-4, 10], [-20, 10]], RED); poly([[-21, -2], [-17, 5], [-14, -2]], WHITE); poly([[-10, -2], [-6, 5], [-3, -2]], WHITE);
      break;
    case 'kimquy': // rùa vàng: mai lục giác, đầu vươn, móng nỏ
      poly([[-30, 30], [-20, 30], [-22, 46], [-34, 46]], GREEN); poly([[20, 30], [30, 30], [34, 46], [22, 46]], GREEN);
      ell(-36, 4, 13, 11, GREEN); ell(-40, 1, 2, 2, INK); line([[-46, 9], [-34, 10]], INK, 1.8);
      g.beginPath(); g.ellipse(4, 30, 36, 40, 0, Math.PI, 0); g.closePath(); paint(GOLD, 3);
      poly([[-6, -2], [12, -2], [20, 12], [12, 26], [-6, 26], [-14, 12]], null, 2);
      line([[-6, -2], [-14, -8]]); line([[12, -2], [20, -8]]); line([[20, 12], [38, 14]]); line([[-14, 12], [-31, 14]]);
      curve([24, -28], [42, -40], [42, -18], [28, -14], RED, 4); line([[24, -28], [28, -14]], INK, 1.5);
      break;
    case 'thanhgiong':
      if (realm < (window.CONFIG?.giong_free_realm?.value ?? 3)) { // cậu bé ba tuổi bị phong ấn
        ell(0, 22, 18, 20, RED); poly([[-12, 8], [12, 8], [0, 30]], GOLD); face(0, -8, 17);
        ell(-14, -24, 7, 7, INK); ell(14, -24, 7, 7, INK); line([[-10, 40], [-14, 48]], INK, 5); line([[10, 40], [14, 48]], INK, 5);
        curve([-34, 4], [-20, -44], [20, -44], [34, 4], TEAL, 2);
      } else { // tráng sĩ cưỡi ngựa sắt phun lửa
        poly([[-26, 12], [26, 8], [30, 32], [-24, 34]], '#4d4a52'); line([[-18, 32], [-24, 50]], INK, 7); line([[20, 30], [28, 50]], INK, 7); line([[-4, 34], [2, 50]], INK, 7);
        poly([[-22, 14], [-38, -14], [-28, -20], [-12, 10]], '#4d4a52'); poly([[-38, -14], [-48, 0], [-32, -2]], '#4d4a52'); line([[-28, -20], [-22, -28]], INK, 5);
        poly([[-46, 2], [-52, 22], [-44, 14], [-38, 26], [-36, 2]], GOLD); curve([28, 12], [46, 8], [40, 30], [50, 36], RED, 7);
        poly([[-4, 10], [-6, -20], [14, -20], [16, 10]], RED); face(5, -29, 10); poly([[-6, -34], [5, -48], [17, -34]], GOLD);
        line([[14, -14], [42, -40]], GREEN, 6); for (let k = 0; k < 4; k++) line([[20 + k * 6, -19 - k * 6], [25 + k * 6, -14 - k * 6]], GREEN, 2.5);
        if (realm >= 3) curve([-40, -40], [-10, -60], [30, -56], [46, -24], GOLD, 4);
      }
      break;
    case 'datuong': // Dã Tượng: vạm vỡ, khố nâu, móc voi, đầu voi xám bên vai
      ell(24, 6, 22, 24, GREY); ell(36, -2, 11, 17, '#a8a49c'); curve([14, 14], [4, 30], [8, 44], [20, 40], INK, 10); curve([14, 14], [4, 30], [8, 44], [20, 40], GREY, 6); ell(16, 0, 1.8, 1.8, INK);
      poly([[-36, 48], [-32, -2], [-4, -2], [2, 48]], SKIN); poly([[-34, 22], [0, 22], [-4, 34], [-16, 30], [-30, 34]], BROWN); poly([[-22, 30], [-12, 30], [-15, 46], [-20, 46]], BROWN);
      face(-18, -18, 13); poly([[-31, -24], [-24, -34], [-10, -33], [-5, -22], [-18, -27]], INK); ell(-17, -37, 6, 5, INK); line([[-31, -26], [-5, -26]], RED, 3);
      line([[-42, 46], [-42, -36]], BROWN, 4); curve([-42, -36], [-42, -50], [-28, -48], [-30, -38], GREY, 4);
      break;
    case 'coctia': // Cóc Tía: cóc đỏ tía đứng thẳng bên trống, mây mưa phía sau
      for (const [x, y, r] of [[-24, -32, 14], [-6, -38, 17], [14, -33, 14]]) ell(x, y, r, r * .7, '#6a7590');
      for (const x of [-30, -12, 8, 24]) line([[x, -20], [x - 4, -10]], TEAL, 2);
      ell(-8, 22, 24, 22, '#8a3560'); ell(-8, 30, 14, 13, '#e6c49a'); poly([[-30, 34], [-40, 48], [-18, 46]], '#8a3560'); poly([[14, 34], [22, 48], [2, 46]], '#8a3560');
      ell(-20, 0, 8, 8, '#8a3560'); ell(4, 0, 8, 8, '#8a3560'); ell(-20, 0, 4, 4, GOLD); ell(4, 0, 4, 4, GOLD); ell(-20, 0, 1.6, 1.6, INK); ell(4, 0, 1.6, 1.6, INK);
      curve([-22, 13], [-12, 17], [-4, 17], [6, 13], INK, 2.5); for (const [x, y] of [[-24, 20], [8, 22], [-18, 40], [2, 40]]) ell(x, y, 2.5, 2.5, '#5e2142', 1);
      ell(34, 26, 14, 20, RED); ell(34, 9, 14, 6, WHITE); ell(34, 9, 5, 2, GOLD, 1); line([[10, 22], [26, 8]], BROWN, 4);
      break;
    case 'holy': // hồ tinh chín đuôi
      for (let i = 0; i < 9; i++) { const a = -2.5 + i * .34; curve([10, 24], [10 + Math.cos(a) * 24, 24 + Math.sin(a) * 30], [14 + Math.cos(a) * 36, 20 + Math.sin(a) * 36], [12 + Math.cos(a) * 44, 14 + Math.sin(a) * 46], i % 2 ? WHITE : '#d9763a', 7); }
      ell(2, 28, 14, 20, '#d9763a'); poly([[-24, -10], [-14, -36], [-6, -16], [8, -34], [10, -8], [-8, 8]], '#d9763a');
      poly([[-18, -8], [-8, -5], [-16, -3]], GOLD); poly([[6, -10], [-2, -5], [6, -4]], GOLD); ell(-8, 7, 2.5, 2.5, INK); line([[-6, 40], [-10, 49]], INK, 5);
      break;
    case 'ngutinh': // ngư tinh: cá khổng lồ, vây gai
      poly([[24, 4], [48, -24], [42, 6], [48, 36]], TEAL); poly([[-16, -18], [-4, -44], [4, -22], [16, -38], [18, -14]], RED);
      ell(-4, 8, 36, 27, TEAL); g.beginPath(); g.arc(-4, 8, 22, -1.2, 1.2); paint(null, 1.5); g.beginPath(); g.arc(8, 8, 18, -1.1, 1.1); paint(null, 1.5);
      ell(-24, -2, 8, 8, WHITE); ell(-26, -2, 3, 3, INK); poly([[-40, 12], [-18, 14], [-36, 28]], INK);
      for (let k = 0; k < 4; k++) poly([[-37 + k * 5, 13], [-34 + k * 5, 19], [-32 + k * 5, 13]], WHITE, 1);
      curve([-30, 6], [-52, 2], [-48, -14], [-42, -16], GOLD, 2.5); curve([-40, 42], [-24, 34], [-8, 50], [8, 42], INDIGO, 4);
      break;
    case 'moctinh': // mộc tinh: thân cây có mặt, cành là tay, tán lá
      for (const [x, y, r] of [[-22, -30, 17], [20, -34, 18], [0, -40, 17]]) ell(x, y, r, r * .8, GREEN);
      poly([[-18, -28], [18, -28], [14, 24], [30, 48], [8, 40], [0, 50], [-10, 40], [-32, 48], [-14, 22]], BROWN);
      line([[-14, -4], [-38, -10], [-46, -26]], BROWN, 7); line([[14, 0], [38, 6], [46, -8]], BROWN, 7); line([[-38, -10], [-48, -6]], BROWN, 4);
      poly([[-12, -14], [-3, -10], [-11, -6]], GOLD); poly([[12, -14], [3, -10], [11, -6]], GOLD); poly([[-9, 4], [-4, 10], [0, 5], [4, 10], [9, 4], [4, 18], [-4, 18]], INK);
      break;
    case 'hotinh': // hổ tinh: hổ vằn đứng chồm
      curve([24, 26], [50, 24], [44, -8], [32, -10], INK, 10); curve([24, 26], [50, 24], [44, -8], [32, -10], '#dc8a2e', 6);
      ell(6, 22, 26, 20, '#dc8a2e'); line([[-12, 34], [-16, 48]], '#dc8a2e', 10); line([[22, 34], [26, 48]], '#dc8a2e', 10);
      ell(-26, -30, 8, 8, '#dc8a2e'); ell(2, -30, 8, 8, '#dc8a2e'); ell(-12, -12, 23, 21, '#dc8a2e');
      for (const [a, b] of [[[-12, -32], [-12, -22]], [[-34, -12], [-24, -10]], [[10, -12], [0, -10]], [[8, 6], [12, 22]], [[20, 6], [24, 20]]]) line([a, b], INK, 4);
      poly([[-24, -18], [-15, -14], [-23, -12]], GOLD); poly([[0, -18], [-9, -14], [-1, -12]], GOLD); ell(-12, -4, 11, 8, WHITE); poly([[-18, -2], [-15, 6], [-12, -1], [-9, 6], [-6, -2]], RED);
      break;
    case 'chantinh': // chằn tinh: trăn khổng lồ ngóc đầu, mào và sừng
      for (const [y, rx] of [[36, 40], [20, 31]]) ell(6, y, rx, 13, '#566b2c', 3);
      curve([20, 16], [46, -10], [-4, -10], [-6, -28], INK, 24); curve([20, 16], [46, -10], [-4, -10], [-6, -28], '#566b2c', 19);
      ell(-10, -30, 22, 16, '#566b2c', 3); poly([[-2, -44], [8, -58], [8, -40]], RED); poly([[8, -38], [24, -48], [16, -30]], RED); poly([[-18, -44], [-24, -58], [-9, -46]], WHITE);
      ell(-18, -34, 5, 4, GOLD); ell(-18, -34, 1.5, 4, INK); poly([[-32, -26], [0, -22], [-26, -12]], INK);
      poly([[-28, -26], [-25, -18], [-22, -25]], WHITE, 1); poly([[-10, -23], [-9, -15], [-5, -23]], WHITE, 1); line([[-30, -17], [-44, -10], [-48, -15]], RED, 3);
      break;
    case 'tamma': // tâm ma: mặt nạ trôi trên làn khói, hai vuốt
      poly([[-26, -8], [-34, 30], [-18, 18], [-8, 46], [2, 22], [16, 44], [18, 16], [34, 28], [26, -8]], '#43264f');
      poly([[-18, -38], [0, -30], [18, -38], [14, -2], [0, 10], [-14, -2]], WHITE); poly([[-12, -22], [-3, -16], [-11, -14]], RED); poly([[12, -22], [3, -16], [11, -14]], RED);
      line([[-8, -2], [0, -6], [8, -2]], INK, 3); line([[-28, 0], [-46, -14]], '#43264f', 6); line([[28, 0], [46, -14]], '#43264f', 6);
      for (const d of [-1, 1]) for (const k of [0, 7, 14]) line([[46 * d, -14], [(44 + k / 2) * d, -28 + k]], INK, 2.5);
      break;
    case 'lythong': // Lý Thông: khăn xếp, ria, áo nâu, dao găm sau lưng
      poly([[-20, 48], [-12, -4], [14, -2], [24, 48]], '#4a3350'); poly([[-16, 18], [17, 20], [18, 27], [-17, 25]], GOLD);
      face(2, -18, 13); poly([[-13, -24], [-10, -38], [14, -38], [18, -24]], INK); line([[-10, -31], [15, -31]], RED, 3);
      curve([-8, -11], [-2, -17], [2, -12], [2, -12], INK, 2.5); curve([14, -9], [8, -17], [3, -12], [3, -12], INK, 2.5);
      line([[16, 8], [34, 22]], '#4a3350', 8); poly([[32, 20], [50, 4], [40, 26]], GREY);
      break;
  }
  g.restore();
}

/** Nạp ảnh; lỗi mạng thì tự thử lại vài lần rồi mới thôi (lúc mở game tải mấy chục ảnh cùng lúc, máy chủ có thể từ chối bớt). */
window.CH1 = window.CH1 || {};
CH1.nap = (img, url) => {
  let lan = 0;
  img.addEventListener?.('error', () => { if (++lan <= 5) setTimeout(() => { img.src = url; }, 250 * 2 ** lan); });
  img.src = url;
  return img;
};
