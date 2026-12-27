<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Hồi 1: bản chơi thử trọn vẹn

Luật và số lấy theo `brief.md` (Ngũ hành, Weapons, Skills, Economy). File này là hợp đồng giữa hai nhóm dev.

## Chia code

| Nhóm | Sở hữu | Việc |
|---|---|---|
| **A: thế giới và chiến đấu** | `main.js`, `index.html`, `config.js`, `sim/`, `view/`, `assets/art.json` | 4 map, chuyển map, lính, 5 chiêu, Đao và Quyền, đồng đội, tỷ thí, trùm, ráp mọi thứ |
| **B: nhập vai và bảng** | `rpg/`, `ui/`, `data/balance.js`, `data/items.js`, `tests/rpg.test.js` | Cấp, Kinh Mạch, ngũ hành, đồ, rèn, cửa hàng, nhiệm vụ, kết giao, sự kiện ẩn, lưu; các bảng DOM |
| **Boss** | `data/story.js`, hình | Thoại, nhiệm vụ, lời đồn |

`rpg/` không đụng DOM hay Three.js, nhận bộ sinh số có seed, trạng thái là JSON thuần để lưu.

## Map

| id | Tên | Lối đi | Địch (cấp) |
|---|---|---|---|
| `vo-tich` | Trấn Vô Tích, sân quán rượu hiện nay | đông → `duong-nui` | Không có sau khi mở đầu xong. Có `chu-quan`, `tho-ren`, `thay-thuoc`, `ke-chuyen` |
| `duong-nui` | Đường núi | tây → `vo-tich`, bắc → `rung-hanh`, đông → `tu-hien-trang`, nam → `thieu-that` | `cuop-dao`, `cuop-cung` (1-4), ra lại khi vào map |
| `rung-hanh` | Rừng Hạnh | nam → `duong-nui` | `de-tu-cai-bang` (3-6): gậy dài, quét rộng, chậm |
| `thieu-that` | Chân núi Thiếu Thất, nhà cha mẹ nuôi Kiều Phong | nam → `duong-nui`, bắc → `thieu-lam` | Đêm truyện: võ tăng `tang`. Sau hồi 1: cướp, kiếm khách (4-6) |
| `thieu-lam` | Thiếu Lâm Tự | nam → `thieu-that` | Đêm truyện: võ tăng, La Hán Trận. Sau đó: kiếm khách (4-7) |
| `tu-hien-trang` | Tụ Hiền Trang | tây → `duong-nui` | `hao-khach` (5-8): kiếm, đâm nhanh 2 nhịp |

`rung-hanh` mở ở bước 1, `tu-hien-trang` mở ở bước 3. Phím E để nói chuyện hoặc qua cổng.

## Mạch truyện (`rpg.step`)

| Bước | Diễn biến | Xong khi |
|---|---|---|
| 0 `mo-dau` | Trận mở đầu đang có: dạy phản kích, Kiều Phong truyền Kháng Long, 16 cướp ập vào | Hết cướp |
| 1 `duong-nui` | Chủ quán nhờ dẹp cướp | Hạ 12 cướp |
| 2 `rung-hanh` | Thoại Rừng Hạnh, lựa chọn, đánh 2 đợt Cái Bang | Hết địch |
| 3 `ty-thi` | Tỷ thí Kiều Phong ở Rừng Hạnh, không ai chết, dừng ở 20% máu. Thắng được Lý Sương Băng Chí | Thắng |
| 4, chặng 1 | Kiều Phong về nhà, cha mẹ nuôi vừa mất, võ tăng tới hỏi tội: 3 đợt | Cờ `xong:thieu-that` |
| 4, chặng 2 | Huyền Khổ viên tịch; 3 đợt, đợt cuối là La Hán Trận (`ring`: 8 người khép vòng). Phá xong có cờ `xong:la-han`, chết không phải phá lại. A Châu trộm kinh, chọn đỡ chưởng thay (mất 30% máu, thêm thân) hay gọi Kiều Phong; 2 đợt cuối | Cờ `chon:a-chau`, lúc này mới mở Tụ Hiền Trang |
| 4, chặng 3 `tu-hien-trang` | Kiều Phong kề vai, đánh 3 đợt hào khách, thoại A Châu | Hết địch |
| 5 `cuu-ma-tri` | Trùm, ngay tại Tụ Hiền Trang, một mình | Hạ trùm |
| 6 `het` | Màn "Hết hồi 1", vẫn đi lại và farm được | |

## Giao diện nhóm B đưa cho nhóm A (`rpg/index.js`)

```js
createRpg({ seed, save })           // save: JSON đã lưu hoặc null
rpg.state                           // JSON thuần
rpg.combat()                        // { hpMax, damage, defense, crit, energyGain, dashCooldown, regenOnKill,
                                    //   weapon: { type: 'dao'|'quyen', element, bonus, runes }, 
                                    //   skills: [ { id, element, tier, cost } | null, ×4 ] }  các số là hệ số nhân, trừ hpMax
rpg.hit({ element, targetElement, chain, weaponMatch })  // hệ số sát thương, gồm khắc, sinh, đúng vũ khí
rpg.enemy(kind, level)              // { hp, damage, element } hệ số theo cấp
rpg.kill({ kind, level, x, z })     // cộng kinh nghiệm, đếm nhiệm vụ; trả về [ { type, id, n, x, z } ] đồ rơi
rpg.pick(drop)
rpg.skillHit(id, n)                 // thành thục
rpg.potion()                        // máu hồi (tỉ lệ) hoặc 0; phím 1
rpg.enter(mapId)                    // { locked, hidden: { id, x, z } | null }
rpg.rest()                          // hồi đầy, đổi chỗ sự kiện ẩn, 3 bình thuốc, lưu
rpg.die()                           // mất 10% bạc, trả về map 'vo-tich'
rpg.advance(step)                   // sang bước truyện kế
rpg.on(fn)                          // 'level' | 'learn' | 'quest' | 'item' | 'save' …
```

`ui/index.js`: `createUi({ rpg, root, art, onClose })` có `talk(sceneId)` trả về Promise kết quả lựa chọn, `openNpc(npcId)`, `openMenu(tab)`, `toast(text)`, `tracker()`, `isOpen`. Khi `isOpen` thì nhóm A dừng luật chơi. Phím: Tab, I hoặc nút góc trái dưới mở bảng (Nhân vật, Võ học, Kinh Mạch, Nhiệm vụ), Esc đóng.

`data/story.js` xuất `SCENES`, `QUESTS`, `RUMORS`, `HIDDEN`, `NAMES`:

```js
SCENES['rung-hanh'] = [ { who: 'khang-man', text: '…' }, { choice: [ { id, text, bond?, flag?, next?: [dòng…] } ] } ]
QUESTS = [ { id, step?, name, text, goal: { kill?: [kinds], count?, talk?, item? }, reward: { bac?, exp?, item? }, from } ]
HIDDEN = [ { id, scene, maps: [mapId…], rumor, reward: { skill?, item?, bond?, flag? }, needs? } ]
```

## Màn hình Nhân vật, nhặt đồ, nghỉ trước trùm

- **Nhân vật** (`sheet()` trong `ui/index.js`): bên trái là người đang cầm đúng vũ khí, ba ô Đao, Quyền, Giáp và bốn ô chiêu; ở giữa là chỉ số và Kinh Mạch cộng điểm tại chỗ; bên phải là túi có lọc, chọn một món thì hiện hơn kém bao nhiêu so với món cùng loại đang dùng. Bán và phân rã phải bấm hai lần.
- **Phím X** đổi giữa hai món trong ô Đao và ô Quyền (`state.hands`), không tự chọn món khác.
- **Nhặt đồ**: đồ trong `world.pickup` mét tự bay về người. Đổi tầm và độ nhanh ở `config.js` (`pickup`, `pickupPull`).
- **Trước Cưu Ma Trí** được nghỉ, có thợ rèn và thầy thuốc ở Tụ Hiền Trang. Nói chuyện với Kiều Phong thì trận mới bắt đầu.
- **Đao đầu tiên hệ Mộc** để không bị cướp đao và trùm (hệ Hỏa) khắc. Số sát thương ghi thêm "Khắc!" hoặc "Bị khắc".
- **Tự lưu** khi lên cấp, học chiêu, đóng bảng, sang map và khi đóng trang.

## Truyện có hậu quả, đầu lĩnh, tái đấu

- **Máy quay lúc thoại** lia tới người đang nói (`view.watch`, số chỉnh `camera.talk*`). Câu thoại có `mood: 'buon' | 'gian'` thì dùng chân dung `chan-dung-buon`, `chan-dung-gian`; chưa có hình thì dùng chân dung thường. Câu có `when: 'co'` hoặc `'co=gia tri'` chỉ hiện khi đúng cờ (`rpg.holds`).
- **Bênh Kiều Phong ở Rừng Hạnh** thì ông đánh cùng trận đó; im lặng thì đánh một mình. Lời thoại sau trận và lúc uống rượu đổi theo.
- **Uống rượu** ngay sau trận tỷ thí. Đủ thân thì ông truyền Cầm Long Công lúc ấy; đủ thân khi ông vắng mặt thì để dành tới lần gặp sau.
- **Kết hồi**: ba người uống rượu ở Tụ Hiền Trang. Tranh `uong-ruou`, `ket-hoi-1` có trong `art.json` là tự hiện, chưa có thì diễn trên sân.
- **Đầu lĩnh** (`e.chief`): to hơn, nhiều máu, đòn thường không cắt được đòn của hắn. Vòng dưới chân là thế; phản kích hoặc chiêu phá thế ngay. Trong map và `FIGHTS`, ghi `chief: '<loại>'`.
- **Cưu Ma Trí dưới nửa máu** có thể nối hai chiêu, sau đó nghỉ dài hơn. **Sau hồi 1** nói chuyện với Đoàn Dự ở Vô Tích để tái đấu, trùm mạnh theo cấp người chơi.

## Chiều sâu 2.5D

- **Máy quay** nhìn xuống khoảng 67 độ (`camera.y`, `camera.z`), dồn lên phía bắc `camera.north` để thấy nhiều cảnh phía trước.
- **Vật chắn trong sân**: `blocks` trong `data/maps.js`, có va chạm (`sim/geometry.js`), có bóng đổ, hiện trên bản đồ nhỏ. Hai vật phải cách nhau đủ cho người đi lọt; đặt xa người và cổng (test kiểm tra).
- **Khối ở rìa**, lối mòn, vũng nước, cỏ, lớp xa và lớp gần: `data/decor.js`. Khối che người chơi thì tự thủng lưới chấm quanh người (`see` trong `view/scene.js`).
- **Độ sâu của hình người** tính như người đứng thẳng ở chỗ chân, nên đứng sát trước hay sau cột đều đúng.

## Tiếng, nhạc và sức nặng

- **Tiếng** dựng bằng `python tools/lam-tieng.py <thư mục nguồn>`, script ghi luôn `art.json` và `provenance.yaml`. Tên kết thúc bằng `-1`, `-2` là biến thể, game tự đổi lượt. Nghe thử từng tiếng: mở `tools/nghe-thu.html`.
- **Đòn thường**: `dao-vung`, `dao-trung`, `quyen-vung`, `quyen-trung`, thêm `-manh` cho nhịp ba và nhát hạ địch. **Chiêu**: `<id>-tu` lúc tụ lực, `<id>-ra` lúc tung, `<id>-trung` khi trúng. Thêm chiêu mới thì thêm đủ ba tiếng (test kiểm tra).
- **Nhạc**: `nhac-em` ở trấn và lúc yên, `nhac-danh` khi đánh, `nhac-trum` khi gặp trùm hoặc tỷ thí. Bài trùm là CC BY 4.0, phải giữ dòng ghi tên tác giả ở màn hình đầu.
- **Sức nặng** (`weight` trong `config.js`): địch rung khi khựng hình, ngửa ra sau, văng xa và lên cao khi bị hạ; máy quay giật theo hướng đòn. Nút Rung cũng giảm phần giật này.

## Tuyệt kỹ vũ khí, ngoại hình và ngã

- **Đòn thứ ba** và **giữ chuột** của từng món: số ở `arts` và `hold` trong `config.js`, tên ở `ARTS` trong `data/items.js`, nét vẽ và thế đứng ở `view/arms.js`. Đang vận sức mà trúng đòn thì vẫn mất máu nhưng không bị ngắt.
- **Khác biệt của món đồ**: chỉ số riêng ở `model` trong `data/balance.js`; biểu tượng `assets/icons/<loại>-<bậc>.svg`. Thêm món thì thêm đủ các chỗ trên (test kiểm tra).
- **Ngoại hình theo đồ**: `LOOKS` trong `data/items.js` cho màu áo, khăn, vũ khí. Tấm màu `_mau.webp` do `python tools/tach-mau.py` tách, chạy lại khi thay hình người chơi. Quầng sáng tăng theo bậc và mức rèn, lấy màu hệ.
- **Sắc riêng của mỗi nơi**: `mood`, `water`, `fires` trong `data/decor.js`.
- **Trúng đòn, ngã, chết**: `fall` trong `config.js`. Đang xoay cả hình; có tấm `nga` thật thì game tự dùng.
- **Lên cấp** thì đầy máu.

## Hàng đợi hình

`tools/hang-doi-hinh.json` có đủ prompt, hình tham chiếu, model, tiêu chí đạt cho từng hình.

1. `node tools/ve-hang-doi.mjs` vẽ lần lượt, hết lượt thì dừng, chạy lại là vẽ tiếp. Thêm `--xem` để kiểm tra mà không vẽ, `--loai icons,fx` để chỉ vẽ vài loại. Ngày 27/12/2026 cả 27 hình đã vẽ và gắn xong.
2. Mỹ thuật mở từng hình, đối chiếu mục `check`. Hỏng thì đổi tên file cũ, sửa prompt rồi chạy lại.
3. `python tools/gan-hinh.py <tên>` cắt, nén, ghi `art.json` và `provenance.yaml`. Game tự dùng, không phải sửa code.

## Cắt khỏi bản này

Ám khí, chuyển hệ vũ khí ở cửa hàng nếu thiếu giờ, tầng 4 trở lên, hồi 2 và 3.

## Hiệu ứng đánh

`view/fx.js` phát dải 12 khung vẽ riêng (`assets/effects/`, nền đen, 4x3 ô), cộng sáng lên cảnh và hắt sáng xuống đất. Thiếu dải nào thì nơi gọi quay về nét mực của `view/ink.js`.

| Dải | Dùng cho |
|---|---|
| `khang-long`, `ly-suong`, `cam-long`, `thai-to`, `ngu-ho` | Năm chiêu của người chơi; Kiều Phong kề vai cũng dùng `khang-long` |
| `no-don` | Mọi đòn trúng, nhuộm theo màu hệ; lúc trùm nổi giận |
| `van-suc` | Giữ chuột vận sức, lên bậc Khí thế, lên cấp |

Thư viện Effekseer trong `effects/` chỉ còn dùng `Cure1` khi hồi máu. Ba hiệu ứng kia quá đơn giản nên không dùng nữa.

## Hai việc phụ có lựa chọn

Test ở `tests/quests.test.js`. Số chỉnh ở nhóm `escort` trong `config.js`. Việc phụ kiểu này dùng `goal: { event }`, world gọi `rpg.happen(event)` khi xong.

- **Người hái thuốc** (thầy thuốc giao, từ bước 1). Tiểu Thảo trốn sau cỗ xe gãy ở Đường núi, `sim/escort.js` cho cô chạy theo người chơi. Địch gần thì ngồi thụp; một nửa số cung thủ nhắm vào cô; trúng 3 đòn thì ngã, rơi một bó thuốc, 3 giây sau tự dậy. Không có thua vì cô ngã.
  - *Lấy giỏ thuốc*: qua trại cướp, 5 tên ập tới. Về trấn thêm 5 thảo dược, từ đó mỗi lần nghỉ có thêm 1 bình (`gio-thuoc`).
  - *Về luôn*: an toàn, không có thêm (`mat-gio`).
  - Xong việc cô ở lại cạnh thầy thuốc, lời nói đổi theo lựa chọn.
- **Gậy trúc và lẽ phải** (người kể chuyện giao, từ bước 4). Đấu với Thạch Lục ở phía tây Rừng Hạnh, hắn hết máu thì quỳ, lại gần bấm E để quyết định.
  - *Tha*: thêm 1 kết giao, hắn mách chỗ lá thư của Khang Mẫn, rồi ra Vô Tích khuân rượu.
  - *Hạ*: được 150 bạc, hắn không còn xuất hiện.
  - Người kể chuyện kể lại khác nhau, màn hết hồi cũng nhắc lại.
- Chết giữa chừng thì việc vẫn còn, làm lại từ chỗ gặp. Bản lưu cũ đang làm hai việc đếm địch cũ thì bỏ, đã xong mà chưa lĩnh thì trả 100 bạc.

## Khí thế, câu nói giữa trận

- Cứ 10 liên trảm lên một bậc Khí thế, tối đa 3 bậc, mỗi bậc thêm 8% sát thương (`heat` trong `config.js`). Đứt liên trảm là mất.
- `sim/barks.js` chọn ai nói gì, câu chữ ở `data/barks.js`. Mỗi lúc một câu, cách nhau ít nhất 7 giây (`barks`).
- Trùm xuống dưới mốc máu thì khựng một nhịp, nói một câu rồi đổi thế (`boss.rageStop`).
- Rừng Hạnh và Tụ Hiền Trang có đám đông đứng nửa vòng trong cảnh thoại.
- Màn hết hồi nhắc lại ba điều người chơi đã chọn trước, số liệu để sau.
- Biểu tượng đồ, chiêu, nguyên liệu là tranh `assets/icons/*.webp`, lấy đường dẫn qua `iconSrc()` trong `data/items.js`. Chỉ `ket-giao` còn là SVG.

## Lực đòn, cảnh động và máy quay (2026-12-27)

- `sim/smash.js`: người bị hạ văng nhanh thì xô ngã người đứng sau (nhiều nhất 2 người); vò rượu, bàn ghế khai ở `breaks` của map, đánh trúng là vỡ, có khi ra bạc.
- Hạ người cuối cùng của một đợt thì cả sân chậm lại nửa giây.
- `view/impact.js`: đất nứt nằm lại 9 giây, đá văng, lá cuốn theo gió đòn, đàn chim bay qua lúc yên bình. Số chỉnh ở nhóm `impact` và `weight` trong `config.js`.
- Máy quay: tới nơi mới thì nhìn toàn cảnh rồi hạ về người chơi (`openTime`); đi lại vẫn giữ góc cao, chỉ lùi ra chút ít (`roam`; `roamLow` = 0 vì người dùng chốt góc cao); vận sức thì thu vào.
- Nhạc riêng: bỏ file vào `nhac-rieng/`, xem `nhac-rieng/DOC-TRUOC.md`. Git bỏ qua file nhạc ở đó.

## Góp ý của ban lãnh đạo chưa làm

- Khi trùm nổi giận: tắt đèn, để lại lửa trên đất, đổi nhạc.
- Chỉnh màu cả khung hình một lần cuối; sương thấp ở rìa xa, cành cây mờ ở góc màn hình.
