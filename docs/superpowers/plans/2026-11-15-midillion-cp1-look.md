# Midillion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build Midillion, a daily 8-bit game where you type the average answer (known, not the most obvious, not the most niche) and your score launches you sideways through parallax biomes. This plan details **CP1 (the look)** and outlines CP2 and CP3.

**Architecture:** A static React single-page app (Vite, TypeScript), no server, state in localStorage. Pure logic (terrain, biome picking, matching, scoring) lives in `src/lib/` with tests. The scene is drawn on a low-resolution canvas and scaled up crisp. UI uses Astryx with a Midillion theme; hand CSS only for the scene, the giant type and the page frame.

**Tech Stack:** React 19, Vite, TypeScript, Vitest, Astryx 0.7.15 (core, cli, theme-neutral as base), `@stylexjs/stylex`.

**Spec:** `docs/superpowers/specs/2026-11-15-midillion-design.md` (copy of the vault note `Projects/Midillion.md`, the section "Design draft").

## Global Constraints
- **Shares nothing with Whereish or Hueish** (David's rule for his games): no sprites, blimp, sky bands, fonts (not Jersey 10, Pixelify Sans or Silkscreen), sounds, share image, palette, theme or word lists. Only the 8-bit idea. Hard-linking `node_modules` from `~/Projects/Hueish` is allowed (dependencies only).
- Name: **Midillion**. Trademark not cleared; do not put it in a public marketing text until David decides.
- The crowd rankings are **estimated** (written by Claude) and the game says so. No accounts, ads, payments, backend, timer or translations in version 1.
- **Look:** a light, warm interface (cream paper panel, ink text, one vermilion accent) under a colourful scrolling scene. This is deliberate: Whereish is a navy night sky and Hueish is near-black. Heading font **Press Start 2P** (OFL, self-hosted, check the licence file); body text in the system font for readable typing.
- Astryx rules: no raw `<div>` outside the agreed exceptions (scene canvas, giant type, page frame in `src/styles/midillion.css`), tokens instead of hex or px in components, colours through the theme.
- Accessibility: the scene is decorative (`aria-hidden`); everything needed is in text; reduced motion stops the scroll; keyboard play; contrast at least 4.5 : 1 for text.
- Ask David before: deploy, domain, analytics, payments. The repo `CDavid123/Midillion` (private) is approved; push at each checkpoint.
- Disk is tight (about 380 MB free): check `df -h /` before installing or building.
- Stop after each checkpoint for David to judge real screenshots.

## Review Focus
1. Phone width 390 px: the input stays visible above the keyboard and the prompt wraps without overflow (Task 6 screenshot).
2. A biome pick for a day never repeats a biome within the day and is the same for everyone (Task 2 tests).
3. Terrain is deterministic: the same seed gives the same skyline, so a day looks the same on every device (Task 3 tests).
4. Reduced motion on: the scene does not scroll (Task 4).
5. The scene never costs real battery: it draws at low resolution and pauses when the tab is hidden (Task 4).

---

### Task 1: Scaffold the project
**Files:** Create `~/Projects/Midillion/` with `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, `CLAUDE.md`, `.gitignore`.
**Interfaces:** Produces scripts `dev`, `build`, `typecheck`, `test`, `astryx`.
- [ ] **Step 1:** Check `df -h /` shows more than 200 MB free. `git init -b main`; `.gitignore` (node_modules, dist, .env*, .vercel, .playwright-mcp, *.log).
- [ ] **Step 2:** Copy `package.json`, `tsconfig.json`, `vite.config.ts` from Hueish as a starting point (config files, not assets), rename the package `midillion`. `cp -al ~/Projects/Hueish/node_modules ./node_modules`.
- [ ] **Step 3:** `index.html` with title "Midillion: type the average answer", viewport meta, no icon yet. `src/main.tsx` imports the Astryx base styles and renders `<App/>`; `App` is a placeholder heading.
- [ ] **Step 4:** Write `CLAUDE.md` with the Global Constraints above and the commands.
- [ ] **Step 5: Verify.** `npm run typecheck && npx vitest run --passWithNoTests && npm run build` all exit 0.
- [ ] **Step 6:** Commit `chore: scaffold Midillion`. `gh repo create CDavid123/Midillion --private --source . --remote origin --push`.

### Task 2: Biomes and the day's route
**Files:** Create `src/data/biomes.ts`, `src/data/biomes.test.ts`, `src/lib/rng.ts` (own copy of a seeded shuffle and generator, not shared code), `src/lib/rng.test.ts`, `src/lib/route.ts`, `src/lib/route.test.ts`.
**Interfaces:** Produces:
- `type Biome = {id: string; name: string; sky: [string, string]; layers: [string, string, string, string]; ground: string; accent: string}` (hex colours; `layers` far to near)
- `BIOMES: readonly Biome[]` (at least 8, for example Forest, Desert, Tundra, Jungle, Volcano, Savanna, Swamp, Canyon)
- `seededShuffle<T>(items: readonly T[], seed: number): T[]`, `mulberry32(seed: number): () => number`
- `routeForDay(day: number): Biome[]` (5 distinct biomes, the same for the same day)
- [ ] **Step 1: Failing tests:** every biome has a unique id and name, valid `#rrggbb` hex values, four layers; `seededShuffle` is a permutation and deterministic; `routeForDay(d)` has 5 distinct biomes, is stable for repeated calls, and consecutive days differ in at least one biome.
- [ ] **Step 2 to 4: Implement, run.** Choose original palettes per biome (no sampling from Whereish or Hueish colours). **Step 5: Commit** `feat: biomes and the day's route`.

### Task 3: Terrain and the scene drawing
**Files:** Create `src/lib/terrain.ts`, `src/lib/terrain.test.ts`, `src/lib/scene.ts`.
**Interfaces:** Produces:
- `terrainProfile(seed: number, length: number, base: number, amplitude: number): number[]` (integer heights, one per column, smooth: neighbouring columns differ by at most 2)
- `drawScene(ctx: CanvasRenderingContext2D, biome: Biome, offset: number, width: number, height: number): void` (draws the sky bands, then four terrain layers at speeds 0.2, 0.4, 0.7 and 1.0 of `offset`, then the ground strip; crisp, integer pixels, no smoothing; layers tile seamlessly when `offset` wraps)
- [ ] **Step 1: Failing tests (`terrain.test.ts`):** the same seed gives the same array; different seeds differ; length matches; every value within `base ± amplitude`; adjacent difference at most 2; the array tiles (first value is within 2 of the last).
- [ ] **Step 2 to 4: Implement `terrainProfile`** (seeded value noise, smoothed, then clamped to the neighbour rule) **and `drawScene`** (not unit tested; checked by screenshot in Task 6). **Step 5: Commit** `feat: terrain and scene drawing`.

### Task 4: The scene component
**Files:** Create `src/components/Scene.tsx`.
**Interfaces:** Consumes `drawScene`, `Biome`. Produces `Scene({biome, isStill}: {biome: Biome; isStill: boolean})`: a `<canvas>` at 160 x 90 logical pixels scaled to the container width with `image-rendering: pixelated`, `aria-hidden="true"`; scrolls at a gentle constant speed with `requestAnimationFrame`; stops when `isStill` (reduced motion), and pauses when `document.hidden`.
- [ ] **Step 1: Failing test (`Scene.test.tsx`)** with `renderToStaticMarkup`: contains a canvas with `aria-hidden="true"` and no text.
- [ ] **Step 2 to 4: Implement, run.** **Step 5: Commit** `feat: scrolling scene component`.

### Task 5: Theme, font and page frame
**Files:** Create `src/themes/midillion/midillionTheme.ts` (built output by the CLI), `public/fonts/` (Press Start 2P and its OFL licence), `src/styles/midillion.css`; modify `src/main.tsx`.
- [ ] **Step 1:** Download Press Start 2P (regular) and its OFL text from the google/fonts repository into `public/fonts/`; check the licence file names the font.
- [ ] **Step 2:** Define `midillionTheme` extending the neutral theme: cream body `#f4ecd8`, panel `#fffaf0`, ink `#2a2a3a`, accent vermilion `#d9482b` with white text (check 4.5 : 1 or darken), square corners, hard 3 px ink outline on buttons and inputs, Press Start 2P for headings and system font for body. Build with `npx astryx theme build src/themes/midillion/midillionTheme.ts` and import the built CSS in `main.tsx`.
- [ ] **Step 3: `midillion.css`:** `@font-face`, the page frame (scene on top at 56% of the height on wide screens, full width on phones; panel below), giant heading class.
- [ ] **Step 4: Verify.** `npm run build` and `npx astryx doctor --built dist` show 0 failures. **Step 5: Commit** `feat: Midillion theme, font and frame`.

### Task 6: Title and prompt screens (static), screenshots, stop
**Files:** Create `src/components/TitleScreen.tsx`, `PromptScreen.tsx`; modify `App.tsx`.
**Interfaces:** `TitleScreen({onPlay})`: giant "MIDILLION" in Press Start 2P over the scrolling scene, one line of the rule ("Type the answer in the middle."), a Play button. `PromptScreen({prompt: string, index: number, total: number})`: the scene, "Prompt 2 of 5", the prompt as giant text, a text input and an "Answer" button (not wired yet), an "estimated crowd" note.
- [ ] **Step 1:** Build both screens with Astryx components (`Button`, `Text`, `VStack`, `Heading`, `TextInput` if present: read `npx astryx component TextInput` first). Sample prompt "Name a famous scientist."
- [ ] **Step 2:** Run `npm run dev`; capture 1440 x 900 and 390 x 844 screenshots of both screens with headless Chrome (`playwright-core` from the npx cache, Chromium in `~/.cache/ms-playwright/chromium-1140`), including two different biomes.
- [ ] **Step 3:** `npm run typecheck && npm test && npm run build && npx astryx doctor --built dist`. Expected 0 failures. Check the scene looks nothing like Whereish's sky or Hueish's wall.
- [ ] **Step 4:** Commit `feat: title and prompt screens`; push. **STOP and send David the screenshots.**

---

## CP2 outline (plan in detail after David approves CP1)
- `src/lib/normalize.ts` (case, accents, punctuation), `match.ts` (`matchAnswer(input, prompt): {kind: 'exact'|'close'|'none'; answer?: Answer}`: alias match, then edit distance at most 1 for short and 2 for long names; "Did you mean?" and "not on our list" flows), tests.
- `src/data/prompts.ts` with a `Prompt = {text: string; answers: Answer[]}` and `Answer = {name: string; aliases: string[]}` in popularity order (rank 1 first); 15 sample prompts (CP3 has 100). `src/lib/score.ts`: `p = (rank-1)/(N-1)`, `score = round(10 + 90 * (1 - 2*|p - 0.5|))`, unlisted = 10, feedback label (too obvious, close, in the middle, too niche); `distanceFor(score) = score * 10` metres. Tests with the Romanian example list (a 12-answer list puts the middle at rank 6).
- Reveal: ranked board pops in, your answer pulses, a thrust gauge; the creature launches and the scene scrolls fast then slows; five-prompt flow, end screen with the distance and the biome strip; own WebAudio sound; mute.

## CP3 outline
- Daily seed (local date, day 1 = the launch date David picks), a batch of 100 prompts with checked answer lists, save and resume, stats and streak, settings (sound, motion), how to play, the share picture (the biome strip with your distance), keyboard and screen reader pass, test mode on localhost only. Then David's phone test via a private artifact. Deploy, domain, analytics and trademark check need David's OK.

## Self-review
- Spec coverage: look and biomes (CP1); matching, scoring, reveal, thrust, distance, sound (CP2); daily, 100 prompts, save, stats, share, a11y (CP3). Backend and real crowd are non-goals.
- Types: `Biome`, `routeForDay`, `terrainProfile`, `drawScene`, `Scene` props are defined once and used consistently.
- Unconfirmed by David: the light cream look and Press Start 2P (judged in the CP1 screenshots), the 5-biome route, the launch date.
