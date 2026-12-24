# Bộ prompt thử phong cách: webtoon mộc bản

> **Trạng thái:** bản nháp để thử, chưa chạy. `design/art/art-bible.md` vẫn là quy định hiện hành cho tới khi chủ dự án chốt.
> **Ngày:** 2026-12-25
> **Công cụ:** Codex, `image_gen` có sẵn
> **Ảnh ra:** `assets/style-test/`

Mở repo này trong Codex và dán 9 tin nhắn dưới đây **lần lượt trong cùng một cuộc trò chuyện**. Không sửa code game trong phép thử này.

## 1. Khóa phong cách (dán trước, chưa sinh ảnh)

```text
We are testing one art style for a 2D turn-based RPG. Do not generate anything yet. Do not edit any code or existing file. Apply these rules to every image in this conversation, using the built-in image_gen tool, one call per image.

STYLE: modern webtoon character drawing crossed with Vietnamese folk woodblock print. Confident dark-brown ink lines: thick outer contour, thinner inner lines. Flat colors with exactly one hard-edged cel shadow and very few highlights. No gradients, no paper texture on characters.
PALETTE: cinnabar red #B8322A, turmeric gold #E3A82B, indigo #2E4A7A, green #3F8A66, wood brown #7A4E2D, ivory #EFE3C8, ink #1A1622. Three dominant colors per character. Cyan #2EE6FF is forbidden except on the office worker's phone screen.
LIGHT: one cool moonlight source from the upper left.
WORLD: legendary Bronze Age Van Lang, northern Vietnam, Dong Son culture. Heroes are solemn and dignified, with adult Vietnamese faces.
CHARACTER SHEET RULES: one character only, whole body and weapon in frame, eye-level side-on battle view, feet on one invisible ground line, empty margin on all sides, portrait 2:3, genuinely transparent background with clean alpha, no ground, no cast shadow.
NEVER: pixel art, chibi, photorealism, 3D render, text, letters, seal, watermark, Roman armor, muscle cuirass, metal crown, Chinese hanfu, lamellar armor, hair topknot with pin, samurai gear, wide fan-shaped feather war bonnet.

After each image, check it against these rules, tell me what fails, and copy the selected image to assets/style-test/ under the filename I give. Never overwrite a file; add -v2, -v3. Reply "ready".
```

## 2. Sơn Tinh, ảnh neo

```text
Generate son-tinh-idle.png, following all the style rules.
Subject: Son Tinh, the Mountain Spirit, the team's guardian. About six and a half heads tall, broad shoulders, powerful legs, calm stern face, short black beard.
Costume: narrow upright bird feathers tucked into a red headband, bare chest with indigo tattoos, a small square bronze chest plate on cords, long red loincloth with a bronze-drum bird pattern and trailing ends, bronze anklets, bare feet.
Props: large round bronze shield shaped like a Dong Son drum face with a many-pointed sun, held in front of the body; plain heavy wooden staff in the other hand.
Pose: idle guard, turned three-quarters to the right, wide low stance, shield covering the torso but not the face.
Silhouette: a wide immovable trapezoid.
No cape, no shoulder armor, no sandals.
```

**Dừng ở đây để duyệt.** Chỉ gửi tiếp khi chủ dự án thực sự thích hình này, vì mọi hình sau đều dựa vào nó.

## 3. Sơn Tinh, lấy đà

```text
Edit son-tinh-idle.png into son-tinh-windup.png. Change ONLY the pose: weight on the back leg, torso twisted away, staff drawn back over the shoulder, shield pulled close, eyes fixed to the right. Keep the same face, beard, feathers, tattoos, chest plate, loincloth, shield pattern, colors, line weight, body proportions, character scale and ground line. Transparent background.
```

## 4. Sơn Tinh, ra đòn

```text
Edit son-tinh-idle.png into son-tinh-attack.png. Change ONLY the pose: a deep lunge to the right, staff striking forward at chest height, shield swung back for balance, loincloth trailing left. No motion lines, no effects. Keep the same face, beard, feathers, tattoos, chest plate, loincloth, shield pattern, colors, line weight, body proportions, character scale and ground line. The canvas may be wider so the staff is not cropped. Transparent background.
```

## 5. Sơn Tinh, trúng đòn

```text
Edit son-tinh-idle.png into son-tinh-hurt.png. Change ONLY the pose and expression: knocked back to the left, knees bent, shield lowered, teeth clenched, still dignified and not comical. No blood. Keep the same face, beard, feathers, tattoos, chest plate, loincloth, shield pattern, colors, line weight, body proportions, character scale and ground line. Transparent background.
```

## 6. Lạc Long Quân

```text
Generate lac-long-quan-idle.png. Use son-tinh-idle.png ONLY as a reference for line, shading, color handling and scale. This must be a clearly different person: do not reuse Son Tinh's face, headband, chest plate, shield, staff or pose.
Subject: Lac Long Quan, Dragon Lord of the sea, ancestor of the Vietnamese people. Older and regal, tall and lean, long loose wet-looking black hair, long thin moustache, serene commanding gaze.
Costume: deep indigo mantle of overlapping fish scales over one shoulder, indigo wave tattoos on bare arms, green and ivory loincloth with concentric wave patterns, shell and bronze necklace, bare feet.
Props: a long straight single-point bronze fishing spear held upright, not a trident. A slender river dragon coils around his waist in one large ring, its head rising beside his shoulder. The dragon follows Dong Son bronze motifs: long crocodile-like snout, thin body, simple scales, no antlers, not a Chinese imperial dragon.
Pose: upright and still, turned three-quarters to the right, free hand open to command the water.
Silhouette: a tall vertical figure crossed by one big dragon ring.
Dominant colors: indigo, green, ivory. Very little red or gold.
```

## 7. Ký chủ

```text
Generate ky-chu-idle.png. Use son-tinh-idle.png ONLY as a reference for line, shading, color handling and scale.
Subject: a present-day Vietnamese office worker, late twenties, pulled into the Bronze Age after an all-nighter. Ordinary slim build, half a head shorter than Son Tinh, messy short black hair, tired eyes with dark circles, a sarcastic "are you serious" expression.
Costume: wrinkled untucked white shirt with rolled sleeves, loosened red tie, blank ID badge on a lanyard, dark trousers, scuffed office shoes.
Prop: a smartphone held up in the hand nearest the enemy, its blank screen glowing cyan #2EE6FF. This is the only cyan in the image. No icons or text on the screen.
Pose: turned three-quarters to the right, slouched, reluctantly ready to fight, other hand slightly raised.
Silhouette: a narrow modern rectangle. Funny through face and posture only; keep realistic proportions.
```

## 8. Hồ Tinh

```text
Generate ho-tinh-idle.png. Use son-tinh-idle.png ONLY as a reference for line, shading and color handling. Override the portrait format: use a square canvas.
Subject: Ho Tinh, the nine-tailed fox demon of West Lake, final boss. A huge four-legged fox, not a human and not a fox-woman. She is beautiful at first glance and wrong at the second: lean long body, slender black-tipped legs, narrow elegant muzzle, thin smile showing too many teeth, glowing amber eyes.
Design: pale ivory fur in large flat shapes, cinnabar markings around the eyes, a few faint spiral marks on the shoulder. Exactly nine long tails, clearly countable, spread behind her in one great circular fan, each ivory with a dark red tip.
Pose: facing LEFT toward the heroes, head low, front paw forward, about to pounce, tails raised.
Scale: drawn to stand about twice Son Tinh's height with the tails.
Silhouette: one huge circle with a sharp low head. No clothes, no jewelry, no Japanese mask, no shrine motifs, no flames.
```

## 9. Nền trận: hang Hồ Tinh

```text
Generate bg-hang-ho-tinh.png. Landscape 16:9, opaque, wide side-on battle background. Use son-tinh-idle.png ONLY as a color and line reference. No characters, no animals.
Scene: the fox demon's limestone cave beside West Lake at night. A large opening in the back center shows a pale moon over misty water. A few stolen bronze drums and jars sit in shadow at the far left and right edges.
Layout: the lower 60 percent is a flat, open, uncluttered stone floor where two teams will stand, left and right. Keep the center clear. Keep the top left and top right quiet, and the bottom 20 percent plain, for the game interface.
Rendering: large flat shapes in deep indigo and near-black, subtle handmade-paper grain, no black outlines, low contrast, much darker and simpler than the characters. The moonlit opening is the only bright area. Two tiny warm embers at most. No swirling patterns, skulls, bones, cyan or text.
```

## Cách chấm

- **Sửa hình:** mỗi lần chỉ yêu cầu một điểm, ví dụ `Change only the headband; keep everything else unchanged.` Mỗi hình tối đa 4 lần sinh, quá mức đó thì tính là trượt.
- **Bốn dáng Sơn Tinh:** đặt cạnh nhau phải vẫn là một người, chú ý mặt, hoa văn khiên và số lông chim.
- **Hai tướng:** thu nhỏ xuống cỡ điện thoại vẫn phân biệt được ngay.
- **Hồ Tinh:** đếm đủ chín đuôi.
- **Viền:** xem trên cả nền sáng và nền tối, nhất là kẽ tay cầm gậy.
- **Chốt:** đặt cạnh bản pixel, chủ dự án thích hơn thì khóa phong cách đến hết Chương 1.

## Chi tiết mới, chờ duyệt

Tài liệu hiện có chưa tả kỹ hai nhân vật này. Các chi tiết sau là đề xuất:

- Lạc Long Quân: rồng mõm dài kiểu Đông Sơn, giáo một mũi.
- Hồ Tinh: dạng cáo bốn chân.
