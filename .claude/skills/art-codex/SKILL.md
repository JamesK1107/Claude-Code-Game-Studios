---
name: art-codex
description: "The art team makes game art from an idea: writes the prompt, draws it with Codex, checks and fixes it, then shows finished candidates to approve. Use when the user gives an art idea or asks to draw, generate or redraw a character, monster, background or illustration. Not for specs without images (/asset-spec) or for editing game code."
argument-hint: "<idea, in any language> | check"
user-invocable: true
allowed-tools: Read, Glob, Grep, Write, Edit, Agent, AskUserQuestion, Bash, PowerShell
---

# Art with Codex

The user does two things: gives the idea and judges the result. The team does
everything between. Talk to the user in their language, in plain words.

**What the request approves.** Asking for art approves, for the assets in that
request only: writing `design/art/prompts/`, writing `assets/candidates/`, and up to
**4 Codex images per asset** on the user's ChatGPT plan. Pass this to the agents, so
nobody asks again. This is the user's standing choice for this skill, in place of
the usual question before each external call.
It does not approve: a paid API or `OPENAI_API_KEY`, any other image service, changing
the art bible, game code, overwriting a file, committing, or more than 4 images per
asset or 12 in one request. Ask before any of those.

## 1. Understand the idea

List the assets: id (lowercase, hyphens), kind (character, pose, monster, background,
illustration), facing, size shape. Ask **one** question only when two readings would
give clearly different pictures; otherwise choose, and name the choice in the report.
Over 12 images at one image each: propose a first batch and ask.

## 2. Ask the model, then check Codex

On the first art request of a session, ask which Codex model to use, before any Codex
run. Offer the `slug` values whose `visibility` is `list` in `~/.codex/models_cache.json`,
and say which one `~/.codex/config.toml` sets. File unreadable: say so and ask for the
name. Say that this picks the model that runs Codex, not the one inside `image_gen`.
Already answered in this session: use that answer and do not ask again. Not sure it was
(after a compaction): ask. No answer: stop, and report that no image was made. Only the
main session asks; spawned agents are given the model.

`check` needs no question: run it without `-Model`.

```
powershell -NoProfile -ExecutionPolicy Bypass -File tools/art/codex_gen.ps1 -Check -Model <model>
```

- `READY`: go on.
- `TOOL_UNAVAILABLE`, `NO_CODEX`, `SIGNED_OUT`: still do step 3, then stop. Give the
  prompt files, say plainly that **no image was made** and why, and that the user can
  paste them into ChatGPT and save the pictures to `assets/candidates/<game>/<id>/`. Step 5
  then runs on those files.
- `TIMED_OUT`, `FAILED`: run it once more, then treat it as unavailable.

Never replace a missing image tool with art drawn by code, and never call it done.

## 3. Prompt: `art-director`

Spawn `art-director` with the idea, the asset list and these inputs:

- Which game this is for. Style, facts and references come from that game only; never
  carry another game's style over because its files are in the repo.
- Style: that game's art bible (`design/art/art-bible.md`, once its title names this game)
  sections 1, 3, 4, 5 (6 for backgrounds), or its brief. A new game with no style yet:
  the director proposes 2 or 3 directions that fit the idea, the user picks one, and the
  first image drawn is its anchor.
- Say in the report which style was used. When two sources conflict and the user has
  chosen neither, ask the user before drawing.
- The character's facts, found by Grep in `design/`. A detail no document states is
  the director's proposal: list it.
- An approved image of the same character, or the approved anchor for the style, as the
  reference. An image nobody approved is **not** a reference.

It writes one file per asset, `design/art/prompts/<game>/<id>.txt`, in English, complete on its
own: style, subject, costume, props, pose, facing, silhouette, canvas, background
(transparent for characters), what to avoid. No text inside images. A new pose of an
existing character is an edit: change only the pose, and list everything that stays.

## 4. Draw: `technical-artist`

Spawn `technical-artist` to run, one asset at a time, with a tool timeout of 600000 ms:

```
powershell -NoProfile -ExecutionPolicy Bypass -File tools/art/codex_gen.ps1 -PromptFile design/art/prompts/<game>/<id>.txt -Out assets/candidates/<game>/<id>/<id>.png -Refs "<image>;<image>" -Model <model>
```

`<model>` is the answer from step 2; put it in the agent's brief. Leave `-Refs` out when there is none. A new character or style needs its anchor first:
make that one image, take it through step 6, and only then draw what depends on it.
The agent opens each saved image and returns the `SAVED` line, size, alpha, cropping,
leftover background and edge problems. Any other line than `SAVED` is reported as is.

## 5. Check and fix: `art-director`

`art-director` opens every candidate with Read, beside its reference, and judges:

| Check | Fails when |
|---|---|
| Style | line, shading or palette differs from the style used |
| Identity | face, costume or props drift from the reference |
| Costume | Roman, Chinese, Japanese or other borrowed dress; anything the bible forbids |
| Reading | role or side unclear at phone size; same silhouette as another hero |
| Drawing | wrong hands, limbs, counts (tails, feathers), text, crop, dirty edge |

Verdict per image: `PASS`, `FIX: <one change>` or `NOT ASSESSED: <why>`. An image nobody
opened is `NOT ASSESSED`, never `PASS`. For `FIX`, the director edits the prompt file for
that one change, passes the last image as the reference, and step 4 runs again. Stop at 4
images per asset; then show the best one with what is still wrong.

## 6. The user judges

Show the images themselves (send the files when a tool for that exists, otherwise
link them), best first. Name the Codex model used. For each: verdict, known flaws, images used out of 4, details the
team proposed. Then ask one question: approve, or what to change.

- **Change:** back to step 3 with their words. Their feedback opens a new round of 4.
- **Approve:** copy the image to `assets/<game>/<heroes|monsters|backgrounds|illustrations>/<id>.png`,
  never over an existing file, and add to `assets/provenance.yaml` its path,
  `origin: ai`, tool `Codex image_gen`, Codex model, prompt file, date and `ships: false`. Keep the candidates.
- No answer is not approval: leave everything in `assets/candidates/`.

Putting an approved image into the game is separate work. Offer it; do not start it.

`check` as the argument runs step 2 only and reports the answer.
