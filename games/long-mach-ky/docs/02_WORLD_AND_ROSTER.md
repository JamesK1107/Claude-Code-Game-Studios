# WORLD, STORY AND ROSTER

Shared source of truth for names, IDs, story and character identity.
IDs are final and are used in code, data and asset paths.

The story borrows only a broad fantasy from its inspiration (a scorned prince,
mythic summons, the rise to sovereign). All characters, events and text must be
original or drawn from Vietnamese history and folklore. Rows describe a starting
point: check facts before writing Codex entries.

# 1. PREMISE

**Lĩnh Cảnh** is a fictional realm where every age of the Vietnamese past exists
as a living echo. Dragon veins under the land carry memory. The echo of the
geomancer Cao Biền has driven nails into them, following the old legend that he
tried to suppress the land's vital energy. Where a nail stands, color, names and
stories disappear.

**The Heir** (default name Lạc An, player can rename) is the forgotten youngest
child of the Phong Châu court, raised beside a storehouse and mocked for having no
spirit gift. When the court falls silent, the Heir finds the cracked bronze drum
**Trống Linh**. Striking it calls spirits who are remembered by someone. The Heir
survives by remembering.

**Theme:** a ruler's legitimacy comes from whom they remember and protect, not from birth.

**Tone:** warm, adventurous, sometimes eerie, with dry humor. Spirits are partners who may disagree with the Heir. They are never property.

# 2. STORY

| Part | Place | Realm | Story beat | Boss |
|---|---|---|---|---|
| Prologue | Phong Châu storehouse | Bồ Chính | The drum wakes; Thạch Sanh answers; the first shrine regains color | Large `ma_cay` |
| 1 | Rừng Phong Châu | Bồ Chính → Lạc Tướng | The Heir earns villagers' trust and learns who drove the nails | `moc_tinh` |
| 2 | Đầm Long Biên | Lạc Tướng → Lạc Hầu | A thriving town hides that people are being replaced; whom to trust? | `ho_tinh` |
| 3 | Hải Môn | Lạc Hầu → Quan Lang | Sơn Tinh and Thủy Tinh's old feud endangers the coast; the Heir mediates or takes a side | `ngu_tinh` |
| Finale | Đại La mộng cảnh | Quan Lang → Hùng Vương | The Heir confronts Cao Biền's echo, whose army of bean soldiers has been woken too soon | `cao_bien` |

The three region monsters come from *Lĩnh Nam chích quái*, where Lạc Long Quân
defeats them. The Heir retraces the ancestor's path. Lạc Long Quân and Âu Cơ speak
through visions between chapters.

Each region needs one choice that changes a decree, an NPC's fate and the closing
scene. All endings allow continued play.

# 3. REGIONS

| ID | Name | Landscape | Dead state | Gameplay emphasis |
|---|---|---|---|---|
| `phong_chau` | Rừng Phong Châu | Midland hills, palms, tea, old forest, stilt houses | Leafless trees, fog | Learning, forest ambushes, landmarks |
| `long_bien` | Đầm Long Biên | Lakes, lotus, dykes, ferries, market town | Black water, empty stalls | Boats, disguised enemies, NPC trust |
| `hai_mon` | Hải Môn | Karst coast, tides, fishing villages, salt fields | Drained sea, stranded hulls | Tides opening paths, storms, flight |
| `dai_la` | Đại La mộng cảnh | Fragmented citadel in a torn, half-drawn sky | Always unstable | Linear final gauntlet, no free exploration |

All geography is fictional even where names echo real places.

# 4. HEROES

Kits give the identity; Claude completes numbers and wording. Visual anchors are
mandatory for Codex. Marks: H = history, L = legend or folktale, F = folk belief.

## SSR (5)

| ID | Name | Role | Kit identity | Visual anchor |
|---|---|---|---|---|
| `thanh_giong` | Thánh Gióng (L) | Area damage | Grows stronger each turn; at full growth attacks all enemies | Iron horse breathing fire, uprooted bamboo, youthful giant |
| `son_tinh` | Sơn Tinh (L) | Shield tank | Raises a mountain; shields grow when enemies attack repeatedly | Layered stone mantle, mountain ridge silhouette |
| `thuy_tinh` | Thủy Tinh (L) | Control, area damage | Rising water level; at high tide pulls enemy gauges back | Wave-shaped hair, storm staff, scale armor |
| `hai_ba_trung` | Hai Bà Trưng (H) | Fighter pair | Two sisters act as one unit and alternate assault and support stances | Two riders on war elephants, gold parasol, paired swords |
| `tran_hung_dao` | Trần Hưng Đạo (H) | Commander | Pushes ally gauges; plants stakes that trigger when enemies act | Trần-era armor, sheathed sword, river stakes |

## SR (8)

| ID | Name | Role | Kit identity | Visual anchor |
|---|---|---|---|---|
| `trieu_thi_trinh` | Triệu Thị Trinh (H/L) | Counter fighter | Counters when allies are hit; rallies at low HP | White war elephant, golden tunic |
| `an_duong_vuong` | An Dương Vương (L) | Multi-hit damage | Volley of many bolts; stronger with a marked target | Magic crossbow, golden turtle claw trigger |
| `ly_thuong_kiet` | Lý Thường Kiệt (H) | Buffer | A verse at the river raises defense and immunity | Lý-era armor, scroll, river mist |
| `thach_sanh` | Thạch Sanh (L) | Balanced damage | Bonus against monsters; the lute cleanses an ally | Stone axe, golden bow, đàn thần |
| `chu_dong_tu` | Chử Đồng Tử (L) | Healer | Heals; revives one ally per battle | Conical hat over a staff, riverside white cloth |
| `yet_kieu` | Yết Kiêu (H/L) | Assassin | Submerges to become untargetable, then pierces defense | Diver's build, drill and chisel, water rings |
| `tu_dao_hanh` | Từ Đạo Hạnh (H/L) | Controller | Silences; copies one status effect | Monk robes, prayer beads, cave light |
| `pham_ngu_lao` | Phạm Ngũ Lão (H) | Taunt tank | Unmoved by pain: delays part of damage taken | Bamboo weaving in lap, spear, calm face |

## R (8)

| ID | Name | Role | Kit identity | Visual anchor |
|---|---|---|---|---|
| `cao_lo` | Cao Lỗ (L) | Defense break | Bolts pierce a line and break defense | Crossbow workshop tools, bronze arrowheads |
| `da_tuong` | Dã Tượng (H) | Bruiser | Elephant charge pushes back a gauge | Elephant goad, broad shoulders |
| `mai_an_tiem` | Mai An Tiêm (L) | Healer | Plants watermelons that heal over time | Watermelon, island castaway clothing |
| `chu_cuoi` | Chú Cuội (L) | Trickster support | Banyan leaves heal; bluff redirects attacks | Banyan tree, axe, crescent moon |
| `tam` | Tấm (L) | Survivor | Returns in a new form after falling | Golden bird, thị fruit, embroidered slipper |
| `my_chau` | Mỵ Châu (L) | Marker | Goose feathers mark enemies for allies | Goose-feather cloak, pearl |
| `truong_chi` | Trương Chi (L) | Sleep control | A song puts enemies to sleep | Small boat, bamboo flute, crystal cup |
| `coc_tia` | Cóc Tía (L) | Fire support | Croaks for rain: gains Spirit Fire, clears burn | Purple-brown toad, tiny court drum |

## N (3)

| ID | Name | Role | Kit identity | Visual anchor |
|---|---|---|---|---|
| `nghe_da` | Nghê Đá (F) | Taunt | Weathered guardian with a simple shield | Mossy stone nghê |
| `ma_troi` | Ma Trơi (F) | Fire support | Generates fire, fragile | Pale blue flame with a shy face |
| `chim_lac` | Chim Lạc (F) | Speed support | Small gauge push | Bronze-drum bird come alive |

# 5. HEIR SKILLS

Trống Hiệu (gauge push), Khiên Đồng (team shield), Gọi Hồn (revive), Tịnh Âm
(cleanse), Điểm Mệnh (mark), Nhóm Lửa (gain fire).

# 6. ENEMIES

| Region | IDs |
|---|---|
| `phong_chau` | `ma_cay` (haunted tree), `ho_tinh_rung` (tiger spirit), `ma_xo` (corner ghost), `binh_dau` (bean soldier) |
| `long_bien` | `ma_da` (drowned ghost), `cao_con` (fox kit), `quy_nhap_trang` (possessed corpse), `ma_ga` (chicken ghost) |
| `hai_mon` | `thuong_luong` (water serpent), `chan_tinh` (ogre serpent), `dai_bang_tinh` (giant eagle), `linh_cua` (crab soldier) |

| Boss ID | Name | Core mechanic |
|---|---|---|
| `moc_tinh` | Mộc Tinh | Roots shield the trunk. Break the right root before the crush attack. |
| `ho_tinh` | Hồ Tinh, nine-tailed fox | Copies a party member. Read behavior to find the real fox. |
| `ngu_tinh` | Ngư Tinh | Swallows a hero. Deal enough damage before they are lost for the fight. |
| `cao_bien` | Cao Biền's echo | Nails lock Spirit Fire slots. Bean soldiers awaken early if hit too soon. |

`ho_tinh_rung` is a tiger; `ho_tinh` is the fox boss. Never mix the IDs.

# 7. SPIRIT SEAL SETS

| ID | Name | Four-piece effect direction |
|---|---|---|
| `trong_dong` | Trống Đồng | Chance to gain fire on taking a turn |
| `chim_lac_set` | Lạc Vũ | Gauge gain at battle start |
| `tre_nga` | Tre Đằng Ngà | More damage to healthy enemies |
| `mai_rua` | Mai Rùa | Shield at battle start |
| `no_than` | Nỏ Thần | Ignores part of defense |
| `hoa_sen` | Hoa Sen | Healing cleanses at a chance |
| `lua_thieng` | Lửa Thiêng | Attacks may burn |
| `suong_dem` | Sương Đêm | Better effect hit, chance to slow |
| `coc_go` | Cọc Gỗ | Counterattack chance |
| `cay_da` | Cây Đa | Survives a lethal hit once |

The vertical slice uses `trong_dong`, `tre_nga` and `mai_rua`.

# 8. WRITING RULES

- Write in natural Vietnamese first, then English. Do not write translated-sounding Vietnamese.
- Dialogue lines: 2 sentences at most. Each spirit has a distinct voice.
- Use historical forms of address suited to the speaker, but keep the text readable for teenagers.
- Codex entries: 80–150 words with mark (history, legend, folk belief, invented) and sources.
