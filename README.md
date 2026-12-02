[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tanakatsu33/backwords/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/tanakatsu33/backwords/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# BACKWORDS
### Catch the Word Before It Lands

An original, offline canvas typing game. Falling words read **backwards**; type them **forwards**. See `NOOM`, type `MOON`. Your correct letters light up underneath the falling card.

## Rules and the twist
- Catch words before the floor. Each landed word costs one of three lives.
- A round ends after 90 seconds or three misses.
- Longer words and earlier catches earn more points: `round(length × (10 + remaining height / 10))`, then the bonus multiplier.
- Gold **palindromes** (LEVEL, RADAR…) read identically in either direction and score **×2**.
- **Mirror shards** sweep sideways faster and score **×3**.
- Every five consecutive catches increases falling speed. Wrong keys or landed words reset the combo, but not accumulated speed.
- Results show score, caught words, best combo, accuracy, and a rank title. Ranks: Shard Seeker, Word Weaver (2,000), Reflection Ranger (5,000), Mirror Master (10,000).

## Controls
**Enter** starts or restarts. Just type A–Z; your first letter locks a matching word, choosing the lowest if several match. Finish that word before switching. Wrong letters do not erase progress. **Escape** releases your target and clears its progress. **P** pauses/resumes (the vocabulary deliberately excludes P). Changing tabs pauses automatically. Start and replay also support mouse clicks. Sound is optional and only starts after a gesture.

## Run locally
No build, install, external libraries, fonts, or network access are needed. With Node 22.18+:

```
node serve.ts
```

Open `http://localhost:8080` in desktop Chrome. Any static server rooted at `game/` also works.

Package the deliverable with:

```
MAKEFUN_OUTPUT_DIR=/tmp/backwords-output node main.ts
```

`main.ts` copies the static game and four screenshots and builds `dossier.json` with the unchanged kit library and house caps. Do not set output to the repository.

## File map
- `game/index.html` — responsive canvas and keyboard-accessible start control.
- `game/src/main.js` — boot, state transitions, animation, automatic pause.
- `game/src/input.js` — target selection, typing progress, keyboard controls.
- `game/src/words.js` — original vocabulary, seeded random, spawn lanes and bonus cadence.
- `game/src/falling.js` — motion, catches, height scoring, speed, lives, round end.
- `game/src/render.js` — original canvas art, word cards, title/tutorial, results.
- `game/src/hud.js` — score, lives, combo, timer, banners, pause overlay.
- `game/src/audio.js` — original oscillator blips, no sound assets.
- `game/src/shots.js` — fixed-seed staged states rendered by the normal game renderer.
- `shots.json`, `screenshots/` — four real browser renders: tutorial, play, bonuses, results.
- `serve.ts`, `main.ts` — local static serving and standard-library-only hand-in.
- `vendor/makefun-game.ts` — unchanged house dossier builder.
- `.makefun/owner.json` — wallet ownership claim.
- `tests/` — gameplay, packaging, and real-browser checks.

Screenshot scenes use `?shot=start&seed=1`, `?shot=play&seed=1`, `?shot=bonus&seed=1`, and `?shot=end&seed=1`. They freeze a representative state; Enter starts a fresh round from the title/results. The images are captured directly from the unmodified browser viewport at 1280 × 720.

## Checks

```
node tests/gameplay.mjs
MAKEFUN_OUTPUT_DIR=/tmp/backwords-output node main.ts
MAKEFUN_OUTPUT_DIR=/tmp/backwords-output node tests/package.ts
```

`node tests/browser.mjs` captures the screenshots and tests browser controls with an existing development-only Playwright installation. Override `PLAYWRIGHT_MODULE` (absolute path to its `index.mjs`) and `CHROME_PATH` for another machine. Neither tool is shipped in or loaded by the game.

MIT licensed. No make.fun submission is performed by this repository.
