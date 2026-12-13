# Midillion

A daily 8-bit word game. Each prompt ("Name a famous scientist") wants the **average** answer: not the first thing everyone says, not the strangest. The answer in the middle flies furthest, and your score launches a traveller through seven pixel biomes.

**Play:** https://midillion.vercel.app

![Midillion title screen](docs/img/screenshot.png)

## Features

- Seven prompts a day, the same for everyone, with a new day at local midnight. 80 days of prompts so far.
- Each answer is scored by its place in a ranked list of answers. The rankings are estimates, and the game says so.
- A 30-second timer per prompt, with a "did you mean" check for typos.
- A canvas-drawn scene: parallax layers, seven biomes and an exact launch curve, so the traveller always lands where the score says.
- Save and resume, stats and streaks, an Endless mode, and a shareable result picture (1080 x 1350).
- Keyboard play, reduced-motion support and a setting to turn the timer off.

## Stack

React 19, TypeScript (strict), Vite, Vitest, the Astryx design system with a custom theme. Deployed on Vercel, with a Content-Security-Policy in `vercel.json`.

Game logic lives in `src/lib/` as pure functions with tests beside them (26 test files).

## Run it

```bash
npm install
npm run dev        # local server
npm test           # unit tests
npm run typecheck
npm run build
```

## How it was built

Designed and built by David Cuzmin, a first-year Computer Science student at the University of Bucharest, with AI-assisted development (Claude Code) for specs, code review and tests. The design spec and build plans are in `docs/superpowers/`.
