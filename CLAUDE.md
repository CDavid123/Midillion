# Midillion

A daily 8-bit web game: seven prompts a day ("Name a famous scientist"), you type the AVERAGE answer, known but not the most obvious and not the most niche, and your score launches you sideways through parallax biomes. Solo project by David, with Claude as the main collaborator. Design: `docs/superpowers/specs/2026-11-15-midillion-design.md`. Plans: `docs/superpowers/plans/`. Vault note: `Projects/Midillion.md` in the Obsidian vault.

## Hard rules
- **Shares nothing with Whereish or Hueish** (David's rule for his games): no sprites, sky, fonts (not Jersey 10, Pixelify Sans or Silkscreen), sounds, share image, palette, theme or word lists. Only the 8-bit idea. `node_modules` was hard-linked from `~/Projects/Hueish` (dependencies only); do not run `npm install` here without checking it will not write through to shared files.
- The crowd rankings are **estimated** (written by Claude) and the game says so. Version 1 was free with no accounts or backend; the plan `~/.claude/plans/i-still-want-a-joyful-avalanche.md` (approved 2026-11-16) adds a ranking, Google accounts and a paid Unlimited unlock in checkpoints A, B, C.
- Look: a light warm interface (cream panel, ink text, one vermilion accent) under a colourful scrolling scene. Heading font Press Start 2P (OFL, self-hosted), body text in the system font.
- Name "Midillion" is not trademark-cleared. Ask David before a deploy, a domain, analytics or payments.
- Disk is tight: check `df -h /` before installing or building.

## Stack and rules
- React 19, Vite, TypeScript (strict), Vitest, Astryx 0.7.15 with its own Midillion theme. Hand CSS only for the agreed exceptions in `src/styles/midillion.css` (the full-screen scene, floating HUD and cards, giant type).
- Pure logic in `src/lib/` with tests beside it. The scene is decorative (`aria-hidden`); reduced motion stops the scroll.
- Commands: `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`.
- Work in small steps and stop after each checkpoint (CP1 look, CP2 play loop, CP3 daily game). English everywhere.

## The daily game (CP3, built 2026-11-15)
- Day 1 is `2026-11-17` (`LAUNCH_DATE` in `src/lib/day.ts`), by the player's **local** date. One play a day: after finishing there is a countdown to local midnight and no replay.
- Seven prompts a day from `promptsForDay(day)` (`src/data/daily.ts`). Prompts come in **batches of 70** (ten days of seven): batch 1 is `prompts.ts` (15) plus `promptsB.ts` (55); batch 2 (days 11 to 20) is `batch2.ts`, one ranked string per prompt; batch 3 (days 21 to 30) is `batch3.ts`; batch 4 (days 31 to 40) is `batch4.ts`; batch 5 (days 41 to 50) is `batch5.ts`; batch 6 (days 51 to 60) is `batch6.ts`; batch 7 (days 61 to 70) is `batch7.ts`; batch 8 (days 71 to 80) is `batch8.ts`; batch 9 is needed before day 81 (2027-02-05). Each batch is its own shuffled deck, so adding a batch (a new file appended to `BANK`) never changes days already played, as long as it is added before day 11 repeats batch 1. Rankings are estimates (see the top of `prompts.ts`); a test checks that no typed form means two answers.
- The route (`routeForDay`): plains first, then six biomes from calm to dramatic. **The biome follows the distance, not the prompt number** (David, 2026-11-16): seven biomes spread over the first 5,000 m, so the last one needs an average score of about 71 (`biomeIndexAt` and `LAST_BIOME_AT` in `route.ts`), so weak answers stay on the plains and a trip of middle answers reaches the last biome. No "now entering" banner.
- Saved in localStorage: `midillion-save-v1`, `midillion-history-v1`, `midillion-settings-v1` (the old `midillion-muted` is migrated). Every read is defensive.
- Dialogs (Astryx `Dialog`): How to play, Stats, Settings (sound, motion). Share: `shareImage.ts` draws a 1080 x 1350 strip of the day's seven biomes with the distance and the seven verdict icons; `share.ts` tries share sheet, copy picture, save picture, copy text.
- **Timer** (2026-11-16): 30 seconds per question (`src/lib/timer.ts`); the last 10 are the hurry phase (red clock, pulsing answer bar and screen edge, a tick each second). At zero the game accepts an open "did you mean", sends typed text, or passes. Settings has a "30 second timer" switch (accessibility), default on. A reload restarts the question's clock.
- **Keyboard:** Enter presses the main button when focus is on nothing (`src/lib/keys.ts`); Escape leaves "did you mean" back to typing.
- **Headers:** `vercel.json` sets the Content-Security-Policy and other security headers; add new hosts there before calling any outside service. `package-lock.json` is committed; `npm audit` was clean on 2026-11-16.
- The `?day=N` test mode was removed on 2026-11-16.
- **Endless mode** (2026-11-16): the title screen's Endless button plays a random seven from the whole bank except today's seven, replayable, nothing saved, no share (`App.tsx`: `App` keys a `Game` by the endless seed). It can show prompts of future days.
- Not tested: a real screen reader, a real phone, the sound by ear, the share sheet on a phone, waiting through a real midnight.


## The scene engine (upgraded 2026-11-15)
- `src/lib/world.ts` runs everything drawn: a biome change is a soft seam per layer, far to near (`layerProgress`, 2.6 s); a launch follows an exact curve (`launch.ts`, `launchShape`, `launchCovered` in `physics.ts`), so the traveller lands at a known spot and `markers.ts` can stand tier flags, kilometre posts and the finish arch beside the road. Everything about a launch comes from `launchProfile(power)`.
- Scenery is built once in `layers.ts` (sky, far skyline, four hill layers with a landmark, ground detail, blades, close silhouettes, animals) and `props.ts`; per-biome choices are fields in `biomes.ts`. `fx.ts` holds the puffs (trail, dust).
- Time steps can be negative on the first frame; `Scene.tsx` clamps them.
