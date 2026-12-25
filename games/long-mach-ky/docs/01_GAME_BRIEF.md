# PRODUCT MISSION

Create a polished 2.5D turn-based hero-collection RPG with the working title
**"Long Mạch Ký"** (Chronicle of the Dragon Veins), built as a web game.

This is the shared brief. Two agents read it:

- **Claude** owns code, game flow, systems, data, balancing, audio integration and testing (`03_CLAUDE_ENGINEERING.md`).
- **Codex** owns all visual art (`04_CODEX_ART.md`).
- Both obey `05_ASSET_CONTRACT.md`. Story and roster live in `02_WORLD_AND_ROSTER.md`.

Treat this as a real commercial production. Deliver a cohesive, playable game
that players would choose to download, replay and recommend. Do not stop when
the game becomes technically playable.

If two documents conflict: asset paths and formats follow 05, names and story
follow 02, everything else follows this brief. Report the conflict.

# 1. PRODUCT VISION

## High concept

A neglected heir of a fallen mountain court inherits a cracked bronze drum
that can wake the heroic spirits of Vietnamese history and myth. The land's
dragon veins have been nailed shut, and the world is fading into an uncolored sketch.
The player travels a living map, summons spirits, fights tactical turn-based
battles, and rises from village chief to sovereign as the land regains color.

## Target audience

- Players aged 16–35 who enjoy hero collection, team building and turn-based tactics.
- Players curious about Vietnamese history, folklore and cultivation fantasy.
- Playable in 5–15 minute sessions, with depth for longer ones.

## Platform

- A web game played in the browser, with no install. Landscape.
- Main targets: Chrome on Android and Safari on iOS. Desktop Chrome, Safari and Edge are also supported.
- Can be added to the home screen as an app (PWA). Store versions are a later option, outside this version.
- Touch first, full mouse and keyboard support.
- Aspect ratios from 16:9 to 21:9, with safe areas.
- Playable offline after the needed content has been downloaded. Vietnamese is the primary language, English the second.

## Experience goals

- Wonder on seeing the faded land regain color.
- Curiosity about what lies in the next unexplored tile.
- Tension when deciding who spends the last Spirit Fire.
- Satisfaction when a speed and synergy plan comes together.
- Excitement during a summon, and attachment to the spirit that answers.
- Pride in Vietnamese stories told with care.

## Product benchmarks

Take one quality from each reference:

| Reference | Take | Leave out |
|---|---|---|
| Onmyoji | Speed-bar combat, shared skill resource, rarity summoning, 6-slot equipment sets, awakening | Its characters, Japanese motifs, UI layouts, skill names, art, exact rates |
| Tale of Immortal | Tile overworld, time cost of travel, fog, events, NPC relationships, realm breakthroughs gating regions | Its action combat, setting, map layouts, event text |
| The novel *Tối Cường Thần Thoại Đế Hoàng* | The fantasy: a scorned prince summons mythic figures and builds an empire | Its characters, names, plot scenes, "system" device, realm list, prose |

The result must stand as an original work. Never reproduce assets, characters,
text, maps or screen compositions from any reference.

# 2. UNIQUE SELLING POINT

**You are restoring a country, and you can see it.**

Every region begins like an unfinished webtoon page: grey line art and flat tone.
Freeing a dragon vein paints it in. It sends color,
people, weather and music back through the surrounding tiles.

- Dead tiles: grey line art, silent, hostile, few services.
- Restored tiles: full color, moving foliage and water, villagers, markets, new events.
- Restoration changes gameplay: safer travel, new shops, new NPC requests, new summon lore.
- Battles echo this: the arena gains color as the player wins control of the fight.

The second signature is the **bronze drum**: the shared combat resource is shown
as flames lit around the drum's central star, and summoning is a drum ritual.

# 3. CORE GAMEPLAY — COMBAT

## Formation

- Player side: 5 heroes plus the player's avatar, the Heir.
- Enemy side: 1–3 waves of up to 6 units, or one boss with parts or minions.
- Allies left, enemies right, on a 2.5D stage.
- Controls: tap a skill, then a target. Default target is preselected. Tapping a unit shows its stats and effects.
- Auto-battle, x1/x2 speed, target focus mark, skippable long animations.

## Turn order

- Every unit has an action gauge from 0 to 100%, filled at a rate proportional to SPD.
- The unit reaching 100% acts, then resets to 0.
- Skills can push or pull gauges.
- Ties resolve by SPD, then player side first, then slot number.
- A visible track shows every unit's current gauge position.

## Spirit Fire (Linh Hỏa)

- Shared by the player side. Starts at 4, capped at 8.
- Each allied turn, the Heir's included, adds 1 pip to a 5-pip ring.
- Filling the ring grants 3 fire the first time, 4 the second, and 5 every time after.
- Basic skills cost 0. Other active skills cost 1–3.
- Enemies use cooldowns and telegraphs in place of fire.

## Skills

- Each hero has 3 skills: a free basic, a passive or utility skill, and a signature (usually 3 fire).
- Skills level from 1 to 5 using duplicate heroes.
- The Heir has 6 skills and equips 2 plus a basic. They provide support: shield, gauge push, cleanse, mark, fire gain, revive.
- Heroes gain a defining change on awakening, never only a stat increase.

## Formulas (initial, configurable)

- Damage = ATK × skill multiplier × 300 / (300 + DEF) × modifiers.
- Critical damage starts at 150%.
- Effect chance = clamp(base chance × (1 + Effect Hit) / (1 + Effect Resist), 0, 1).
- All randomness uses a seeded generator so that battles can be replayed exactly.

## Status effects

Launch set, each with a unique icon and one-line explanation: Stun, Sleep
(breaks on damage), Silence, Taunt, Slow, Burn, Poison, Defense Break, Mark,
Shield, Regeneration, Haste, Immunity, Revive.

## Fairness

- Show expected effect chance and enemy intent for boss signature moves.
- No unavoidable team wipe without at least one earlier telegraph.
- A repeated crowd-control effect on a boss has diminishing effect.

# 4. CORE GAMEPLAY — OVERWORLD

## Map and movement

- Each region is a 40 × 40 tile map seen from a tilted 2.5D camera.
- Hand-placed landmarks and story sites, seeded procedural terrain, resources and minor events between them.
- Tap a tile to preview path, day cost and danger, tap again to travel. Keyboard movement on desktop.
- Terrain costs days: road 1, plain 1, forest 2, hill 2, river 3 without a boat, high mountain impassable until flight is unlocked.
- Fog of war clears within 2 tiles, more with the right hero or item.
- Fast travel between restored shrines.

## Time

- The calendar advances only through player actions: travel, rest, training, some events. It never uses the real clock.
- Every 30 days a monthly report resolves: income from restored tiles, NPC changes, new wanderers and roaming monsters.
- Time must create interesting choices. It never causes a hidden game over.

## Sites

Village, market, shrine (fast travel, healing), drum altar (summoning), dungeon,
monster den, wandering NPC, event tile, and the dragon vein nail (region objective).

## Encounters and events

- Roaming monsters are visible on the map and can be avoided, ambushed or fought.
- Events offer 2–3 choices with visible requirements and honest consequences.
- At least 20 events per region, drawing on Vietnamese folklore.

## NPCs

- 6 named NPCs per region with a role, personality traits, home and a relationship value from −100 to 100.
- They move, remember key choices, offer requests, trade, spar, and can become allies or enemies.
- Relationships change prices, requests, events and at least one story outcome per region.

## Realms and breakthroughs

The Heir advances through five realms, named after offices of the legendary
Văn Lang state: **Bồ Chính → Lạc Tướng → Lạc Hầu → Quan Lang → Hùng Vương**.

- Progress comes from battles, events and restoring veins.
- Each breakthrough requires materials plus a trial battle with a special rule.
- The player picks 1 of 3 destiny traits (Mệnh Cách) at each breakthrough. Traits alter play, for example "gain 1 fire when an ally falls".
- Realms raise the hero level limit and open regions: region 2 needs Lạc Tướng, region 3 needs Lạc Hầu, the finale needs Quan Lang.

## Decrees (Sắc Phong)

Freeing a vein lets the Heir issue one of 3 permanent decrees for that area,
for example open granaries, muster militia or restore the shrine. Each has a
clear benefit and a trade-off. This carries the sovereign fantasy; do not
expand it into a city builder.

# 5. HEROES, SUMMONING AND BUILD DEPTH

## Rarity

Internal codes N, R, SR, SSR. Rarity describes how deeply a spirit sleeps.
It is never a judgement of historical worth, and the game says so.

## Summoning

| Rule | Value |
|---|---|
| R / SR / SSR rates | 79% / 18% / 3% |
| Cost | 100 Linh Ngọc, or 1 Drum Token (Phù Trống) |
| 10-pull | At least one SR or higher |
| Pity | SSR guaranteed on or before pull 60 without one; counter resets on any SSR |
| Featured banner | An SSR is the featured hero 50% of the time; if not, the next SSR is |
| N heroes | Common summon using coins, never in the main pool |

- With these rules an SSR takes about 28 pulls on average, a featured SSR about 42. Verify by simulation.
- Pity and guarantee persist between banners. Show the rates, pity count and full history in game.
- Resolve and save the result before the animation starts. Animations are skippable.
- Every named hero can also be earned through play with 50 soul shards.
- The ritual: the player taps a rhythm on the bronze drum, the star's flames show the rarity, then the spirit appears. The tapping is presentation only; never imply that it changes the odds.

## Growth

- Stars from 2 to 6; level cap by star: 20, 25, 30, 35, 40.
- Awakening at 4 stars or more, using region materials.
- Skill levels through duplicates.

## Spirit Seals (Linh Ấn)

Equipment with 6 slots, 2-piece and 4-piece set bonuses.

| Slot | Main stat |
|---|---|
| 1 | Flat ATK |
| 2 | ATK%, HP%, DEF% or SPD |
| 3 | Flat DEF |
| 4 | ATK%, HP%, DEF%, Effect Hit or Effect Resist |
| 5 | Flat HP |
| 6 | ATK%, HP%, DEF%, Crit Rate or Crit Damage |

- Up to 4 substats. Level 15 maximum, with a substat roll every 3 levels.
- 10 sets at launch, each supporting a distinct strategy.
- Provide filters, comparison, lock, auto-equip, and bulk salvage with a confirmation.

## Team depth

At least 5 viable archetypes: speed control, critical burst, damage over time,
shield and counter, revive and sustain. Every SSR must have a workable
lower-rarity substitute. The campaign must be completable without any SSR
from the summon pool.

# 6. LOOPS

**Turn:** read the gauge track → choose skill and target → spend or save fire → see the result → adapt.

**Session:** open the map → pick a goal → travel → event or battle → gain materials → strengthen or summon → restore an area → see the next goal.

**Long term:** free veins → break through realms → open regions → collect and awaken spirits → refine seals → complete the Codex → harder dungeons.

Every loop must be implemented and connected.

# 7. CONTENT REQUIREMENTS (FULL VERSION)

- 3 regions plus a finale, as described in document 02.
- 24 heroes: 3 N, 8 R, 8 SR, 5 SSR. 2 Heir avatars, male and female, with identical gameplay.
- 12 regular enemies and 4 bosses with distinct mechanics.
- 3 story chapters, a prologue and a finale: about 40 story battles.
- 3 repeatable dungeon types (seals, awakening materials, coins and experience), 10 floors each.
- 1 challenge tower of 30 floors with fixed special rules.
- 60 events, 18 named NPCs, 9 decrees, 15 destiny traits.
- 10 seal sets, 20 achievements, a rotating set of daily tasks.
- A Codex with a sourced folklore or history entry for each hero, boss and landmark.
- Target campaign length: 10–14 hours. This is a hypothesis to test.

Difficulty rises through new enemy behavior and combinations, not only larger stats.

# 8. ART DIRECTION

**Style: modern webtoon.** The game should look like a high-end, full-color
digital webtoon in the action-fantasy genre, brought to life in 2.5D: clean
line art, crisp cel shading, expressive attractive faces, dramatic light and
cinematic framing. The style is contemporary; the content is Vietnamese.

- Characters: 2D webtoon art with fine, clean digital lines, 2–3 shading steps, detailed eyes and hair, and strong rim light.
- Backgrounds: painted webtoon scenery, softer and less contrasted than characters, with atmospheric depth.
- Vietnamese identity comes from faces, costumes, architecture, landscape and motifs: Đông Sơn drum patterns, Lạc birds, Lý–Trần dragons, communal-house wood carving. Use them as design details, not as an old-paper filter.
- Costumes must suit each figure's era. Do not default to Chinese hanfu, Japanese kimono, onmyōji dress, torii or generic xianxia robes.
- 2.5D: 2D sprites as billboards, layered backgrounds with parallax, simple 3D ground, real-time light, fog and particles.
- Dead-land state is made by a shader from the full-color art, never by a second set of art.
- Heroes fight in key poses animated in code, like webtoon panels coming alive. Overworld figures are chibi versions that move with a bouncy hop. Make this limit look like a deliberate style.

## Webtoon storytelling

- **Signature skills:** a diagonal panel cut-in using the hero's portrait, speed lines, then the impact.
- **Story scenes:** panels slide and zoom into place over the scene, with speech bubbles and short captions. The player taps to advance.
- **Sound lettering:** large Vietnamese effects such as "ẦM!", "VÚT!" and "TÙNG!", rendered as text by the engine so they can be localized. Reserve them for major moments.
- Cut-ins are short, skippable and can be turned off.

Avoid generic AI-looking gloss, plastic skin, inconsistent faces between poses,
the same face on every character, unreadable silhouettes, excessive glow and
sexualized designs. Do not imitate a specific existing webtoon or artist.

# 9. AUDIO DIRECTION

- Blend Vietnamese instruments (đàn bầu, đàn tranh, sáo trúc, trống đồng, cồng chiêng) with modern cinematic percussion.
- Required: title, 3 region themes each with dead and restored layers, battle, boss, summon, victory, defeat; plus UI, skill, hit, status and event sounds.
- The restored layers fade in as tiles recover color.
- Use only original or properly licensed audio, and record origin and licence for every file.
- Claude owns integration, mixing and sourcing. If good music cannot be produced, ship clearly labelled temporary audio, list it as unfinished, and never call it final.
- Separate volume controls for music and SFX.

# 10. GAME FEEL

- Combat: anticipation, hit stop, recoil, impact flash, damage numbers, short camera push for signature skills, drum hits on major effects.
- Overworld: bouncy hop, dust, leaves, path preview, color bloom spreading from a freed vein.
- Summon: build-up, a pause, reveal. SSR reveals should be spectacular.
- Hierarchy: basic actions are pleasant, signature skills rewarding, vein restoration unforgettable.
- Effects never hide information needed for the next decision. Offer a reduced-motion setting.

# 11. UI/UX

Clean modern webtoon-app look: bold typography, solid color blocks, angled panel
shapes, speech-bubble callouts and small drum-pattern accents. Full Vietnamese
diacritics in every font. No web dashboards, developer UI or walls of text.

Required screens: Title, Overworld with HUD, Site and Event, Battle Preparation,
Battle, Results, Summon with rates and history, Heroes, Hero Detail, Seals,
Heir (realm, traits, skills), Codex, Tasks and Achievements, Shop (earned
currency only), Settings.

- Battle HUD: gauge track, fire drum, skills, HP, statuses, wave, speed, auto, pause.
- Settings: music, SFX, text size, battle speed, reduced motion, language, tutorial replay, save export and import.
- Touch targets at least 48 dp. Status is never communicated by color alone.
- Every visible button works. No fake features.

# 12. ECONOMY

| Currency | Source | Use |
|---|---|---|
| Đồng Tiền (coins) | Battles, monthly income | Upgrades, common summons, shops |
| Linh Ngọc | Story, first clears, achievements, daily tasks | Main summons |
| Phù Trống | Milestones, events | Main summons |
| Mảnh Hồn (soul shards) | Dens, NPC requests, dungeons | Obtaining a specific hero |

- Tutorial: receive Thạch Sanh as a story hero, then one free 10-pull.
- Campaign target: about 6 pulls per hour of new content, 60–84 across the campaign, roughly 2–3 SSR.
- No region may require grinding for more than 20 minutes when the player uses reasonable teams. Verify by simulation and play.
- Duplicates always give something useful.
- **This version has no real-money purchases, ads or backend, and no buttons suggesting them.** No stamina limit and no punitive streaks.

# 13. FIRST-TIME EXPERIENCE

- **First 10 seconds:** a drumbeat, a grey land, the Heir and a cracked drum.
- **First minute:** the first battle, with Thạch Sanh answering the drum. Teach skill and target.
- **First 5 minutes:** learn Spirit Fire and the gauge, travel a few tiles, restore the first small shrine and see color return.
- **First 15 minutes:** free 10-pull, build a team, equip a seal, defeat a mini-boss, see the nail on the horizon.

Teach through play. One idea at a time, one or two short sentences each.
Introduce seals, NPC relationships and decrees only when first relevant.

# 14. CULTURAL AND LEGAL CARE

- Label every Codex entry as history, legend, or invented for this game. Cite sources for the first two; do not invent sources.
- Treat national heroes and worshipped figures with dignity: no comic humiliation, sexualization or villain role. Defeat reads as "the spirit returns to the drum".
- Lạc Long Quân and Âu Cơ appear in the story as ancestors and cannot be summoned.
- No figures or conflicts after 1802.
- The world map is fictional. No real modern borders, sea claims, flags or national maps, in any asset or text.
- A knowledgeable human should review names, costumes and Codex text before any public release.

# 15. PRODUCTION MILESTONES

| Milestone | Outcome | Gate |
|---|---|---|
| 1. Direction | Project skeleton, playable battle on placeholders; style guide and 2 sample heroes | User approves the art style |
| 2. Vertical slice | Prologue and a compact 20 × 20 version of region 1, finished quality | User plays and approves |
| 3. Content | All regions, heroes, bosses and dungeons | Full run possible |
| 4. Integration | Economy, onboarding, Codex, tasks, achievements, saving, full loop | Fresh install to finale works |
| 5. Polish and QA | Balance, performance, feel, fixes | Section 16 verified |

**Vertical slice content:** heroes `thach_sanh`, `cao_lo`, `mai_an_tiem`,
`nghe_da`, `ma_troi`, `thanh_giong`; male Heir; enemies `ma_cay`, `ho_tinh_rung`,
`binh_dau`; boss `moc_tinh`; a 20 × 20 section of region 1 with one vein; 8 battles;
5 events; 2 NPCs; 3 seal sets; summoning, growth, decree, saving and results.

In the slice the summon pool is limited: R is `cao_lo` or `mai_an_tiem`, SR is
`thach_sanh`, SSR is `thanh_giong`. N heroes come from the common summon.

The slice is the quality benchmark. Do not expand content while its combat,
map or visuals are unsatisfactory.

# 16. QUALITY ACCEPTANCE CRITERIA

**Combat:** choices matter; a planned team beats a random one of equal level; no infinite loops or soft locks; replays with the same seed match.

**Overworld:** every objective is reachable for every tested seed; travel is a choice rather than a chore; restoration is visible and changes play.

**Summoning:** 1,000,000 simulated pulls match the stated rules; pity, guarantee and history survive restart; closing the app mid-animation neither loses nor duplicates a result.

**Visuals:** consistent across heroes, poses and regions; recognisably Vietnamese; no unlisted placeholders; readable from 16:9 to 21:9.

**Audio:** loops cleanly, no clipping, themes are distinct, licences recorded.

**Player journey:** fresh install → prologue → first summon → team → vein → breakthrough → next region → close → reopen → everything retained.

**Technical:** no script errors or progression blockers; stable 60 FPS on representative mid-range phones where one is available to measure.

Test poor, average and skilled play, plus unlucky summoning.

# 17. HONEST REPORTING

Separate what is implemented, tested, assumed and unverified. Never claim the
game is fun, balanced or release-ready without evidence. If limits stop the work,
leave a working build, record the state in `docs/STATUS.md` and continue from the
last verified milestone. Never silently reduce scope.

# FINAL CREATIVE PRINCIPLE

The player should feel that each old story they wake brings a piece of the
country back to life. Prioritize tactical choices, a map worth exploring and
stories told with care above feature count.
