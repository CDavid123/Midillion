# Midillion

A daily 8-bit web game: five prompts a day ("Name a famous scientist"), you type the AVERAGE answer, known but not the most obvious and not the most niche, and your score launches you sideways through parallax biomes. Solo project by David, with Claude as the main collaborator. Design: `docs/superpowers/specs/2026-11-15-midillion-design.md`. Plans: `docs/superpowers/plans/`. Vault note: `Projects/Midillion.md` in the Obsidian vault.

## Hard rules
- **Shares nothing with Whereish or Hueish** (David's rule for his games): no sprites, sky, fonts (not Jersey 10, Pixelify Sans or Silkscreen), sounds, share image, palette, theme or word lists. Only the 8-bit idea. `node_modules` was hard-linked from `~/Projects/Hueish` (dependencies only); do not run `npm install` here without checking it will not write through to shared files.
- The crowd rankings are **estimated** (written by Claude) and the game says so. Free only; no accounts, ads, payments, backend, timer or translations in version 1.
- Look: a light warm interface (cream panel, ink text, one vermilion accent) under a colourful scrolling scene. Heading font Press Start 2P (OFL, self-hosted), body text in the system font.
- Name "Midillion" is not trademark-cleared. Ask David before a deploy, a domain, analytics or payments.
- Disk is tight: check `df -h /` before installing or building.

## Stack and rules
- React 19, Vite, TypeScript (strict), Vitest, Astryx 0.7.15 with its own Midillion theme. Hand CSS only for the agreed exceptions in `src/styles/midillion.css` (scene canvas, the revealed ranking board, giant type, page frame).
- Pure logic in `src/lib/` with tests beside it. The scene is decorative (`aria-hidden`); reduced motion stops the scroll.
- Commands: `npm run dev`, `npm run typecheck`, `npm test`, `npm run build`.
- Work in small steps and stop after each checkpoint (CP1 look, CP2 play loop, CP3 daily game). English everywhere.
