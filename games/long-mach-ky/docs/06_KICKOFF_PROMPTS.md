# CÁC PROMPT ĐỂ DÁN, THEO THỨ TỰ

Mỗi bước dán đúng một khối.

- **Dự án riêng:** mở Claude Code và Codex tại thư mục gốc của game, với tài liệu 01–05 đã nằm trong `docs/`. Bắt đầu từ bước 1.
- **Trong repo chung của team (Claude-Code-Game-Studios):** mở Claude Code tại thư mục gốc của repo và làm bước 0 trước.

## Bước 0 — Claude: đưa game vào repo chung

Chép các tài liệu vào `games/long-mach-ky/docs/` trước, rồi dán:

```text
Set up a new game, Long Mạch Ký, in games/long-mach-ky/. Its docs were written
for a standalone repo and must be adapted to this one.

Read the root CLAUDE.md, .claude/docs/claude-codex-split.md,
.claude/skills/art-codex/SKILL.md, docs/engine-reference/web/ and all files in
games/long-mach-ky/docs/.

Then adapt only the files in games/long-mach-ky/:
1. The game is a self-contained web project with its own package.json. Its root is
   games/long-mach-ky/ and all paths in the docs are relative to it. Use the
   versions pinned in docs/engine-reference/web/VERSION.md.
2. Codex never edits the repo. Art is requested through /art-codex, within its
   limits per request. Rewrite document 04 as the art bible and request plan,
   and update the ownership rules in 05 and the Codex steps in 06.
3. After I approve an image, Claude copies it from the root assets/long-mach-ky/ to
   the path in document 05 and updates the manifest. Map hyphens to underscores.
4. Follow this repo's approval and commit rules where the docs say to work
   autonomously. Branches are named lmk/<area>.
5. Create games/long-mach-ky/CLAUDE.md with these rules, and a Vietnamese
   README.md telling a teammate how to install, run and contribute.

Do not change the root project.yaml, the root CLAUDE.md, design/game-brief.md,
src/ or prototypes/. Do not write game code yet. Show me the plan first.
```

## Bước 1 — Claude: dựng nền (C1)

```text
Read docs/01_GAME_BRIEF.md, docs/02_WORLD_AND_ROSTER.md,
docs/03_CLAUDE_ENGINEERING.md and docs/05_ASSET_CONTRACT.md in full.

You are the engineering owner defined in document 03. Execute milestone C1 only.

First report the installed Node version, the package versions you will use, any contradiction you found in the
documents, and a short plan. Then proceed without waiting unless something blocks you.

Finish when a full greybox battle is playable, same-seed replays match, all tests
pass, npm run art:check works and docs/ART_REQUESTS.md lists every asset of
the vertical slice, with the A1 assets first. Run the game and inspect screenshots
yourself. Update docs/STATUS.md and tell me how to play the build.
```

## Bước 2 — Codex: chốt phong cách (A1)

```text
Read docs/01_GAME_BRIEF.md, docs/02_WORLD_AND_ROSTER.md,
docs/04_CODEX_ART.md and docs/05_ASSET_CONTRACT.md in full, then
docs/ART_REQUESTS.md.

You are the art owner defined in document 04. First confirm that you have an
image-generation tool; if not, stop and tell me. Work on branch art/a1.

Execute milestone A1 only: style guide, complete sets for thach_sanh and moc_tinh,
one phong_chau battle background set and two screen mock-ups. Follow the
reference-sheet method for consistency. Inspect every image, run
npm run art:check, update the manifest and request statuses.

Then stop and show me the results for approval, including any uncertain
historical details.
```

**Bạn duyệt:** nhân vật có ra chất Việt không, mặt và trang phục giữa các pose có
khớp không, thu nhỏ còn nhận ra không. Chưa ưng thì sửa ở đây, trước khi làm hàng loạt.

## Bước 3 — Codex: art cho vertical slice (A2)

```text
The A1 direction is approved. My notes: [GHI CHÚ, HOẶC "none"].

Execute milestone A2 from docs/04_CODEX_ART.md on branch art/a2, in priority order
from docs/ART_REQUESTS.md. Use the approved A1 images as style references. Deliver
in batches of at most 4 characters or one environment group, and validate and
commit each batch. Report rejected attempts and remaining flaws honestly.
```

## Bước 4 — Claude: vertical slice (C2)

Có thể chạy song song với bước 3, trong một git worktree riêng.

```text
Read docs/STATUS.md and documents 01, 02, 03 and 05. Execute milestone C2 only.

Build the complete vertical slice on placeholders first, then merge validated art
from the art/ branches as it arrives. Do not edit files in assets/art. Send
problems back as rework entries with a screenshot and one specific reason.

Before finishing, play from a fresh save to the freed vein using normal inputs,
quit and reload midway, check 16:9, 19.5:9 and 21:9, and run the summon, map and
economy simulations. Make a production build, and tell me how to open it on my phone
over the local network. Report load time, download size and measured frame rate.

Then stop. Tell me how to play it, what was tested, what remains unverified and
which parts you consider weakest.
```

**Bạn duyệt:** tự chơi từ đầu. Combat có đáng suy nghĩ không, đi map có chán không,
lúc đất hồi sinh có đã không? Chưa ổn thì dùng prompt "Sửa theo phản hồi" bên dưới.

## Bước 5 — Mở rộng nội dung (C3 và A3), lặp theo từng vùng

Thứ tự: `phong_chau`, `long_bien`, `hai_mon`, `dai_la`.

Claude:

```text
The vertical slice is approved. Read docs/STATUS.md and documents 01, 02, 03 and 05.

Execute milestone C3 for region [REGION_ID] only. Add its art requests first, so
Codex can start. Reuse existing systems; new content should be data unless a boss
needs a new mechanic. Match the quality of the vertical slice. Simulate balance,
test 500 map seeds and play the region from start to finish. Update
docs/STATUS.md and stop.
```

Codex:

```text
Read documents 02, 04 and 05, the approved style guide and docs/ART_REQUESTS.md.

Execute milestone A3 for region [REGION_ID] only, on branch art/[REGION_ID].
Work in batches of at most 4 characters or one environment group. Put new heroes
next to approved ones on a contact sheet and correct style drift before delivery.
Validate, commit and report each batch.
```

## Bước 6 — Codex: thức tỉnh và tranh cốt truyện (A4)

```text
Read documents 02, 04 and 05 and docs/ART_REQUESTS.md. Execute milestone A4 on
branch art/a4. Awakened forms must keep each hero's face and silhouette anchor while
showing a clear transformation. Validate, inspect, commit and report.
```

## Bước 7 — Claude: ghép toàn bộ (C4)

```text
Read docs/STATUS.md and documents 01, 02, 03 and 05. Execute milestone C4.

Add art requests for anything still missing. Connect the entire loop and verify
the player journey in document 01 section 16 from a fresh save. Tune the economy with
simulated average, unlucky and minimal players. Report where simulations and your own
playthrough disagree.
```

## Bước 8 — Hoàn thiện (A5 và C5)

Codex:

```text
Execute milestone A5 from docs/04_CODEX_ART.md on branch art/a5. Review the
whole roster on contact sheets and in the real screenshots Claude provided.
Fix the weakest 10% and every rework entry. No draft assets may remain.
```

Claude:

```text
Execute milestone C5 from docs/03_CLAUDE_ENGINEERING.md. Check every item in
document 01 section 16 and record pass, fail or unverified, with evidence. Fix
failures and retest. Do not mark anything passed from code inspection alone.
Finish with builds, screenshots, a test report, attribution and known limitations.
```

# PROMPT DÙNG KHI CẦN

## Tiếp tục phiên bị ngắt

```text
Read docs/STATUS.md, the recent git log and your role document. Verify that the
project still runs, then continue from the last verified step. Do not redo finished
work or start the next milestone.
```

## Sửa theo phản hồi

```text
I played the current build. Feedback:
- [Ở màn nào, tôi làm gì, thấy gì, muốn cảm giác thế nào]

For each point find the cause before changing anything. Fix it, verify it in the
running game, and list anything you disagree with or could not reproduce. Do not
change unrelated behavior.
```

## Thêm tướng mới

```text
Propose a new hero: [TÊN], rarity [R/SR/SSR], role [VAI TRÒ].

Research the figure and separate history, legend and invention, with sources. Give
an ID, visual anchor, three skills, awakening, team uses, counters and a lower-rarity
substitute. Check overlap with the current 24 heroes. Wait for my approval before
editing document 02, the data or the art requests.
```
