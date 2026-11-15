# Midillion CP3 (the daily game) plan

**Goal:** Turn the CP2 loop into a real daily game: seven prompts a day, the same for everyone by local date, saved progress, stats and streak, settings, how to play, a share picture, one play a day, and an accessibility pass.

**Spec:** `docs/superpowers/specs/2026-11-15-midillion-design.md`. Builds on the CP1 and CP2 plans. Same global constraints (nothing shared with Whereish or Hueish; estimated rankings labelled; no accounts, ads, payments, backend; no deploy, domain or analytics without David).

## Decisions (Claude's calls, to check)
- Day 1 is `2026-11-17` (one constant, `LAUNCH_DATE`), by the player's local date. One play a day: after finishing there is a countdown to local midnight and no replay.
- Prompts come in **batches of 70** (10 days of 7). Each batch is its own shuffled deck, so adding a batch never changes days already played. Batch 1 is the 15 CP2 prompts plus 55 new ones.
- Keys: `midillion-save-v1`, `midillion-history-v1`, `midillion-settings-v1` (the CP2 `midillion-muted` key is migrated).
- Test mode `?day=N` only on localhost or a dev build.
- Share picture: 1080 x 1350, a strip of the seven biomes of the day, the distance, and the seven verdict icons with names.

## Tasks
1. Day number, `promptsForDay`, 70-prompt batch with tests (valid lists, no shared typed forms, deck covers each prompt once per 10 days, adding a batch never changes earlier days).
2. Save, history and stats as pure code with tests (bad data is ignored, a half-played prompt restarts, streak rules).
3. Settings (sound, motion) and one motion rule with tests.
4. Daily wiring in the app: resume, finished state, countdown, test mode.
5. How to play, Stats and Settings dialogs.
6. Share picture and text with fallbacks that never throw.
7. Accessibility pass: focus, keyboard-only run, 200% zoom, phone sideways, contrast.
8. Verify, screenshots, update notes, stop for David.
