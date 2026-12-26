<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Đề bài cho sen: trận thử Giang Hồ Vô Danh

Game kiếm hiệp nhập vai hành động, nhìn nghiêng từ trên xuống, chơi trên trình duyệt máy tính, chỉ một người chơi. Đề bài này chỉ làm **một trận thử** để trả lời một câu: đánh có "đã" không?

Đọc thêm: `brief.md` (bản sao của `design/game-brief.md`), mục Look and references và Core loop. Chưa làm gì khác trong đó.

## Ai làm gì

- **Sen:** toàn bộ code trong `prototypes/giang-ho-vo-danh/`.
- **Boss:** thiết kế, con số, duyệt code, vẽ hình và gắn hình, tiếng thật sau khi code thô xong. Muốn đổi luật chơi thì hỏi Boss trước.
- **Người chơi:** chấm cảm giác sau phần 3.

Không sửa file ngoài `prototypes/giang-ho-vo-danh/`. Không sửa `vendor/` và `effects/`.

## Cách làm việc

- Làm lần lượt 3 phần. Mỗi phần một nhánh từ `main` (`sen/ghvd-1`, `sen/ghvd-2`, `sen/ghvd-3`) và một pull request.
- Phần trước được duyệt và gộp rồi mới làm phần sau.
- Mỗi pull request ghi: đã làm gì, điều kiện nào ở mục "Xong khi" đã đạt, điều gì chưa đạt. Kèm ảnh chụp trong `evidence/`.

## Chạy

Từ gốc repo:

```powershell
python -m http.server 8130 --bind 127.0.0.1 --directory prototypes/giang-ho-vo-danh
```

Mở http://127.0.0.1:8130. Mở thẳng file `index.html` sẽ không chạy, vì Effekseer phải tải file `.wasm` qua máy chủ.

## Kỹ thuật

- JavaScript ES module, không framework, không bước build. Three.js dựng cảnh, Effekseer làm hiệu ứng.
- **Mọi con số chỉnh được nằm trong `config.js`** (`globalThis.CONFIG`, để cả trình duyệt lẫn test đọc được). Mỗi số có `value`, `min`, `max`, `step` và đơn vị; thêm một `seed`. Game đọc trực tiếp khi đang chạy. Không viết số chơi game trong code. Đây là điều quan trọng nhất: người chơi và Boss sẽ tự chỉnh.
- Tách luật chơi khỏi hình: `sim/` không import Three.js, không đọc DOM, không dùng `Math.random()` mà nhận bộ sinh số có seed.
- Luật chạy bước cố định 1/60 giây; hình vẽ theo tốc độ màn hình.
- Mỗi file code mở đầu bằng dòng chú thích `PROTOTYPE - NOT FOR PRODUCTION`.
- Khi chạy không gọi ra mạng. Thêm file vào `assets/` thì ghi nguồn vào `assets/provenance.yaml`; hình tạm có `placeholder: true` và `_ph` trước đuôi file.
- Test cho `sim/` đặt trong `tests/`, chạy bằng `node --test`.
- Mở `window.game = { state, step(dt), spawn(kind, n), cfg }` để Boss chạy thử và chụp hình.

```text
prototypes/giang-ho-vo-danh/
├── brief.md       bản tóm tắt game (có sẵn)
├── index.html
├── main.js        nối luật chơi, hình, phím bấm
├── config.js      mọi con số
├── sim/           luật chơi thuần
├── view/          cảnh, nhân vật, hiệu ứng, giao diện
├── tests/
├── evidence/      ảnh chụp
├── assets/        hình, tiếng, provenance.yaml
├── vendor/        Three.js, Effekseer (có sẵn)
└── effects/       4 hiệu ứng (có sẵn)
```

### Khởi động Effekseer cùng Three.js

Đoạn này Boss đã chạy thử với đúng thư viện trong thư mục.

```html
<script src="vendor/effekseer.min.js"></script>
<script type="importmap">{"imports":{"three":"./vendor/three.module.js"}}</script>
<script type="module" src="main.js"></script>
```

```js
await new Promise((ok, no) => effekseer.initRuntime('vendor/effekseer.wasm', ok, no));
const fx = effekseer.createContext();
fx.init(renderer.getContext(), { instanceMaxCount: 4000, squareMaxCount: 8000 });
const load = (n) => new Promise((ok, no) => {
  const e = fx.loadEffect(`effects/${n}.efkefc`, 1, () => ok(e), (m, p) => no(new Error(`${m} ${p}`)));
});

// mỗi khung hình
fx.update(dt * 60);
renderer.render(scene, camera);
camera.updateMatrixWorld();
fx.setProjectionMatrix(camera.projectionMatrix.elements);
fx.setCameraMatrix(camera.matrixWorldInverse.elements);
fx.draw();
renderer.resetState();   // thiếu dòng này thì khung sau Three.js vẽ sai
```

### Đã biết trước, đừng mất công dò lại

- **`ToonHit` bị mặt đất cắt ngang** nếu đặt thấp. Ở tỉ lệ 0.6 và cao 0.5 là đã bị cắt. Hãy nâng lên ngang ngực (khoảng 1.5) hoặc thu nhỏ.
- **Hình nhân tối trên nền tối thì chìm mất.** Nhân vật cần viền sáng, hoặc nền sáng hơn nhân vật.
- **Hiệu ứng thư viện phình ra rồi mới tới đỉnh.** Cho `ToonHit` chạy sớm khoảng 0.1 giây trước lúc đòn chạm.
- **Lần phát đầu dễ giật.** Phát thử mọi hiệu ứng một lần khi còn ở màn hình tải.
- **Windows của người chơi đang tắt hiệu ứng động,** nên `prefers-reduced-motion` luôn là true. Đừng tự tắt rung theo nó. Làm nút "Rung: Mạnh / Vừa / Tắt" dễ thấy, mặc định Mạnh, có lưu lựa chọn.
- **Bộ hiệu ứng chỉ có 4 món:** `ToonHit` (đập), `ToonWater` (nước), `Light` (vòng sáng), `Cure1` (hồi phục). Không có rồng.

### Hình

Boss chưa có hình thật. Dùng bóng người vẽ bằng canvas: người chơi đội nón lá, lính cầm đao, lính cầm cung, trùm là nhà sư Thổ Phồn đầu trọc, cao gầy, áo cà sa rộng nâu đỏ sẫm, đeo chuỗi hạt, tay không, hai bàn tay bốc lửa. Nhìn bóng phải phân biệt được ngay. Không dùng emoji hay hình tròn trơn thay người.

Mỗi nhân vật có 5 tư thế: đứng, chạy, lấy đà, đánh, trúng đòn. Người **nghiêng cả khối**, không uốn cong thân. Sen làm code thô với hình tạm, Boss gắn hình và tiếng thật sau. Khai báo mọi hình và tiếng trong `assets/art.json`, xem `docs/TASKS.md`; `id` theo `docs/ART.md`.

---

## Phần 1: Di chuyển, lướt, đánh thường, lính

**Mục tiêu:** chưa có tuyệt kỹ mà đánh lính đã thấy sướng tay.

Đơn vị: 1 = 1 mét, người cao 2. Các số dưới đây là điểm khởi đầu.

| Thứ | Số |
|---|---|
| Camera | FOV 40, lệch (0, 15, 11) so với người chơi, bám theo mượt |
| Sân | 30 × 22, có tường bao; sân quán rượu đêm mưa |
| Máu người chơi | 100 |
| Tốc độ chạy | 6.5 m/giây, không có quán tính |
| Lướt | 4.5 m trong 0.18 giây, bất tử 0.22 giây tính từ khung đầu, hồi 0.6 giây |
| Đánh thường 3 nhịp | sát thương 10 / 10 / 18; dài 0.28 / 0.28 / 0.42 giây; chạm ở giây 0.08 |
| Vùng đánh | tầm 2 m, góc 110 độ theo hướng chuột, mỗi nhịp nhích tới 0.6 m |
| Phản kích | sát thương ×2.5, vùng tròn 2.5 m, đẩy lùi 2 m |
| Khựng hình | 0.05 giây đòn thường, 0.09 nhịp ba, 0.11 phản kích |

**Luật:**
- Lướt theo hướng đang chạy; đứng yên thì theo hướng chuột. Lướt cắt ngang được đòn thường bất cứ lúc nào.
- Bấm đánh hoặc lướt sớm tối đa 0.15 giây vẫn được nhớ và thực hiện.
- **Phản kích:** thời gian bất tử của lướt làm một đòn địch bị trượt thì người chơi sáng lên trong 2 giây. Đòn thường kế tiếp trong lúc đó là đòn phản kích. Lướt suông không tính.
- Khựng hình dừng luật chơi, hiệu ứng vẫn chạy. Nhiều khựng chồng nhau thì lấy cái dài nhất, không cộng dồn.
- Tối đa 3 lính tấn công cùng lúc; số còn lại vây quanh.

| Lính | Máu | Cách đánh |
|---|---|---|
| Đao khách | 30 | Áp sát, giơ đao báo 0.5 giây, chém 10 sát thương |
| Cung thủ | 20 | Giữ khoảng 8 m, vạch đường ngắm 0.8 giây, bắn tên 8 sát thương |

Ba đợt: 5 đao, rồi 6 đao + 2 cung, rồi 9 đao + 3 cung. Trúng đòn thì chớp sáng, bật lùi và khựng lại. Có đếm combo, số sát thương, tiếng đánh trúng.

**Xong khi:**
- [ ] Bấm lướt thì khung hình kế tiếp đã di chuyển và bất tử.
- [ ] Test: lướt xuyên đòn bật phản kích, lướt suông thì không, quá 2 giây thì mất.
- [ ] Test: không bao giờ có hơn 3 lính cùng tấn công.
- [ ] Mọi đòn của lính đều thấy trước được và né được.
- [ ] `window.game.spawn('dao', 30)` vẫn giữ 60 khung hình/giây; ghi số đo và tên máy vào pull request.
- [ ] Hết máu thì hiện "Bại", bấm R chơi lại ngay, không tải lại trang.
- [ ] Ảnh: đang chém đám đông, đang phản kích, lúc thua.

---

## Phần 2: Thế, chấm khí, Giáng Long

**Mục tiêu:** một chưởng thổi bay cả đám, khoảnh khắc đáng nhớ nhất của trận.

| Thứ | Số |
|---|---|
| Thế | 100 Thế đổi thành 1 chấm khí, giữ tối đa 3 chấm |
| Nạp Thế | +6 mỗi địch trúng đòn, tối đa +18 mỗi nhát; phản kích +40 |
| Giáng Long | phím Q, tốn 1 chấm, lấy đà 0.25 giây |
| Vùng đánh | thẳng 12 m, rộng 3 m theo hướng chuột |
| Sát thương | 60; đẩy lùi 6 m; đập vào tường thêm 20 |
| Khựng hình, rung | 0.16 giây; rung mạnh nhất trong game |

**Luật:**
- Lướt hủy được lúc lấy đà và trả lại chấm khí. Chưởng đã ra thì không hủy được.
- Lấy đà khóa hướng ở cuối nhịp, nên vẫn chỉnh hướng được trong 0.25 giây.
- Trúng nhiều địch chỉ khựng hình một lần. Giáng Long không nạp Thế.
- Hết khí mà bấm Q: chấm khí nháy và có tiếng báo, không im lặng.

**Hiệu ứng rồng:** tự làm, vì thư viện không có. Dùng một dải lưới dài lượn sóng, sáng vàng, lao theo đường chưởng, đầu to đuôi nhỏ. Cộng `Light` dưới chân lúc lấy đà và `ToonHit` ở mỗi địch trúng đòn (tối đa 6 cái cùng lúc). Nền tối đi 0.2 giây để rồng nổi bật. Boss sẽ đưa hình đầu rồng sau, nên chừa chỗ thay ảnh.

**Diễn biến:** dọn xong đợt 1, Kiều Phong bước ra và trò chuyện. Game dừng, bấm Space đi tiếp:

> **Kiều Phong:** Một mình giữa vòng vây mà không lùi nửa bước. Khá lắm! Cạn bát này, ta dạy ngươi một chưởng.
>
> *Học được: Giáng Long Thập Bát Chưởng, Kháng Long Hữu Hối (Q)*

Người chơi nhận ngay 1 chấm khí. Đợt 2 đổi thành 16 đao khách ập vào từ một phía, để chưởng đầu tiên trúng thật nhiều. Tên chiêu "Kháng Long Hữu Hối" hiện chữ lớn khi tung ra, không quá 0.8 giây, không che nhân vật.

**Xong khi:**
- [ ] Test: nạp Thế đúng mức trần, đổi chấm đúng, không vượt 3 chấm.
- [ ] Test: hủy lúc lấy đà thì được trả chấm khí; ra chưởng rồi thì không.
- [ ] Test: đập tường cộng đúng 20, mỗi địch một lần mỗi chưởng.
- [ ] Chưởng đầu tiên trúng ít nhất 8 lính khi nhắm vào giữa đám.
- [ ] Tung Giáng Long vào 30 lính không tụt dưới 50 khung hình/giây.
- [ ] Nút Rung có 3 mức và được nhớ sau khi tải lại trang.
- [ ] Ảnh: lúc lấy đà, lúc rồng trúng đám đông, lúc trò chuyện.

---

## Phần 3: Cưu Ma Trí

**Mục tiêu:** trùm khó nhưng công bằng. Thua thì biết vì sao, và muốn đánh lại ngay.

Sau đợt 3, trùm xuất hiện: bóng lớn chiếm nửa màn hình cùng tên "Cưu Ma Trí", khoảng 1.5 giây, bấm phím bất kỳ để bỏ qua.

Máu 2000. Một trận nên dài 60–120 giây. Trùm không bị đẩy lùi, chỉ chớp sáng khi trúng đòn. Lúc nghỉ trùm đứng thẳng, chắp tay; dưới 50% máu thì áo tung lên và lửa ở tay cháy lớn hơn.

| Chiêu | Báo trước | Đòn |
|---|---|---|
| Hỏa Diễm Đao | vạch thẳng 0.7 giây | Đao lửa bay 12 m rồi vòng về tay, trúng cả hai lượt, 15 sát thương mỗi lượt |
| Bát Nhã Chưởng | vòng tròn 4 m quanh trùm, 0.8 giây | Vỗ chưởng xuống đất, vòng lửa bung ra, 20 sát thương |
| Đại Kim Cương Quyền | vạch thẳng 6 m, 0.6 giây | Lao tới đấm, 25 sát thương |
| Ngũ Hỏa Liên Trảm (máu dưới 50%) | 5 vòng tròn 2 m, 1 giây, một vòng nhắm vào người chơi | 5 đao lửa bổ xuống lần lượt cách nhau 0.25 giây, 20 sát thương mỗi đao |

**Luật:**
- Sau mỗi chiêu, trùm đứng nghỉ 1.2 giây để người chơi đánh. Dưới 50% máu còn 0.9 giây.
- Không lặp một chiêu quá 2 lần liền. Chọn chiêu theo khoảng cách, bằng bộ sinh số có seed.
- Màu báo trước chỉ dùng cho nguy hiểm, không trùng màu hiệu ứng của người chơi. Vùng báo đầy dần để thấy khi nào đòn rơi, và có viền trắng để không lẫn với lửa của trùm.
- Lửa của trùm màu đỏ cam đậm, không lẫn với rồng vàng của người chơi. Lửa tắt ngay khi đòn xong, không cháy lại trên sân và không gây thiêu đốt.
- Hạ trùm: chậm lại 1 giây, hiện "Thắng" cùng thời gian, combo cao nhất, số lần phản kích.
- Thua ở trùm: bấm R đánh lại **từ đầu trận trùm**, đầy máu, 1 chấm khí. Bấm T chơi lại từ đầu.

**Xong khi:**
- [ ] Test: đủ 4 chiêu, chiêu thứ tư chỉ có khi máu dưới 50%, không lặp quá 2 lần liền.
- [ ] Test: thời gian báo và nghỉ đúng `config.js`.
- [ ] Mọi chiêu né được bằng lướt và đều bật được phản kích.
- [ ] Từ lúc thua đến lúc đánh lại dưới 1 giây.
- [ ] Chơi trọn từ đầu đến thắng và đến thua, console không có lỗi.
- [ ] Ảnh: trùm xuất hiện, mỗi chiêu một ảnh lúc đang báo, lúc thắng.

---

## Phần 3B: Sửa sau khi người chơi thử

Nhánh `sen/ghvd-3b`, lấy từ `main` mới nhất. Phần 1 đến 3 đã gộp và chạy tốt. Người chơi thử xong nói: **chưa thấy rõ phản kích** và **chưa thấy nhân vật di chuyển**.

**Mục tiêu:** chơi lần đầu, không đọc gì, vẫn hiểu và tung được phản kích; nhìn là biết ai đang chạy.

### Phản kích

| Lúc | Thấy gì |
|---|---|
| Địch sắp chém | Lưỡi đao lóe trắng 0.15 giây trước khi đòn chạm; với trùm là hai bàn tay lóe trắng |
| Né đúng | Khựng 0.08 giây, vòng xanh ngọc nổ ra quanh người, chữ "Né!" ngay trên đầu |
| Đang có phản kích | Vòng vàng dưới chân thu nhỏ dần cho tới khi hết 2 giây, kiếm rực sáng. Bỏ chữ "Phản kích!" ở mép dưới |
| Tung phản kích | Chữ lớn "PHẢN KÍCH" trên đầu, không quá 0.6 giây; khựng 0.11 → 0.16 giây; đẩy lùi 2 → 3.5 m |

**Dạy trong đợt 1:** mở đầu chỉ có 1 đao khách. Khi hắn giơ đao, hiện "Đao sắp chém: bấm Space!". Né đúng thì hiện "Đánh ngay!". Tung được 1 lần phản kích thì thả 4 đao khách còn lại. Lính tập này không chết trước khi người chơi làm được, và đòn của nó không trừ máu. Sau 3 lần hụt thì cho qua, không bắt làm mãi. Bấm T chơi lại từ đầu thì bỏ qua phần dạy nếu đã làm được.

### Di chuyển

- Thêm tư thế **chạy** cho người chơi, hai loại lính và trùm. Khi chạy thì đổi qua lại giữa "chạy" và "đứng" theo nhịp bước, khoảng 7 lần mỗi giây; nhịp nhanh chậm theo tốc độ thật.
- Nhún cao gấp đôi hiện nay. Cả khối nghiêng về hướng chạy, lính cũng vậy. Không uốn cong thân.
- Mỗi bước có nước bắn nhỏ dưới chân, lướt thì để lại vệt nước dài.
- Không đổi tốc độ, vùng đánh hay thời gian đòn.

### Việc kèm theo

- Đổi trùm Kim Luân Pháp Vương sang **Cưu Ma Trí** theo phần 3 ở trên: tên, hình tạm, 4 chiêu, màu lửa. Số và nhịp giữ nguyên.
- Thêm `assets/art.json` theo `docs/TASKS.md`; nhân vật dùng `id` trong `docs/ART.md` (`nguoi-choi`, `kieu-phong`, `cuu-ma-tri`, `cuop-dao`, `cuop-cung`, `dau-rong`).
- Chữ "Đợt 1 / 3" đang đè lên bảng hiệu "Quán Rượu" khi đứng gần quán. Cho nó một nền tối hoặc dời chỗ.
- Hồi đầy máu ngay trước khi trùm xuất hiện.

**Xong khi:**
- [ ] Test: đợt 1 chỉ thả thêm lính sau khi phản kích được hoặc hụt 3 lần; lính tập không trừ máu.
- [ ] Test: né đúng thì khựng, lướt suông thì không; máu đầy khi trùm xuất hiện.
- [ ] Mọi số mới nằm trong `config.js`. Các test cũ vẫn đạt.
- [ ] Xóa một dòng trong `art.json` thì game vẫn chạy bằng hình tạm.
- [ ] `window.game.spawn('dao', 30)` vẫn giữ 60 khung hình/giây.
- [ ] Không còn chữ "Kim Luân" trong code.
- [ ] Ảnh: đao lóe sáng, né đúng, vòng vàng đang đếm, tung phản kích, đang chạy, 4 chiêu của Cưu Ma Trí.

---

## Chưa làm trong trận thử

Ám khí, đỡ đòn, ngũ hành, tuyệt kỹ khác, map và nhiệm vụ, lưu tiến trình, điện thoại, tay cầm. Thấy nên có thì ghi vào pull request, đừng tự thêm.

## Nguồn thư viện

| Thành phần | Nguồn | Giấy phép |
|---|---|---|
| Three.js | `vendor/three.*.js` | MIT, `vendor/three-LICENSE.txt` |
| Effekseer 170e | github.com/effekseer/EffekseerForWebGL | MIT, `vendor/effekseer-LICENSE.txt` |
| `effects/` | cùng kho, `tests/Resources` | MIT, theo giấy phép của kho |
