# Claude and Codex: who does what

Decided by the user on 2026-12-25. Applies to every game in this repo.

The user gives ideas and approves results. Claude runs the studio and calls Codex as a
tool.

| Work | Done by | Checked by |
|---|---|---|
| Design, story, dialogue | Claude and its agents | the user |
| Game code, balance, tests | Claude | Codex review, when the user wants a second opinion |
| Interface, effects, all on-screen text | Claude, in code | screenshots |
| Characters, monsters, backgrounds, illustrations | Codex, through `/art-codex` | `art-director` |
| Image prompts | `art-director` | the result |

## Rules

1. **One side edits a part.** Codex does not edit game code or design docs in this repo.
   It draws images and reviews.
2. **The maker does not grade its own work.** Claude checks what Codex draws; Codex may
   review what Claude codes. Verify a Codex finding before acting on it.
3. **The user has the last word** on every image and every result.
4. **Characters are not drawn by code** as final art. If Codex cannot make images
   (`/art-codex check`), say so, hand over the prompts for ChatGPT, and mark any stand-in
   as a placeholder.
5. **No paid API or `OPENAI_API_KEY`** unless the user agrees for that task.
6. **Ask for the model once per session.** Before the first image of a session, ask the
   user which Codex model to use, and pass it to every run as `-Model`. The answer holds
   until the session ends or the user changes it. No answer: draw nothing. The model in
   `~/.codex/config.toml` is an option to offer, never a silent default.
