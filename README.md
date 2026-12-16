# Twin Postcards: Archipelago Atlas

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yunusdelano/twin-postcards-makefun/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/yunusdelano/twin-postcards-makefun/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

![Twin Postcards cover — two near-identical harbor postcards, five differences stamped, six left](screenshots/1-cover.jpg)

A spot-the-difference game about a fictional tropical archipelago whose
postcards keep arriving in pairs — and the twin always arrives changed.
Every scene is hand-drawn SVG generated in code: layered skies, seas,
terraces and bazaars populated by 38 kinds of objects (sailboats, kites,
lanterns, temple gates, crabs, teapots…). No image files, no network,
no build step.

## The atlas

- **24 postcard scenes** — Coral Harbor, Floating Market, Lighthouse Point,
  Rice Terraces, Kite Festival, Coastal Railway, Spice Garden, Fishing
  Village, Volcano Lake, Night Bazaar, Mangrove Maze, Temple Gate, Pearl
  Divers Bay, Windmill Isle, Tea Highlands, Coral Reef Shallows, Old Town
  Lane, Waterfall Camp, Salt Flat Mirrors, Bamboo Bridge, Lantern Festival,
  Coffee Port, Orchid Cliff and Starlight Pier.
- **11 differences per scene, 264 in total.** Each difference is exactly one
  object changing exactly one property: vanishing, recolouring, resizing,
  flipping, moving, changing pattern, gaining/losing an accessory, or
  changing the count of its small details. `node test.mjs` proves this
  invariant for every scene and seed it samples (7,000+ checks).
- **7 mechanically distinct modes:**
  1. **Voyage** — the classic campaign through all 24 postcards (3:00, 3 hints).
  2. **Cartographer** — timed survey with 3 lives; wrong clicks cost a life.
  3. **Monsoon Blitz** — 75 seconds, fast-decaying combo, wrong clicks steal 6s.
  4. **Drift Zen** — no timer, no penalty, recharging hints.
  5. **Daily Postcard** — one scene seeded by today's date, same for everyone.
  6. **Endless Atlas** — marathon: each cleared card adds 25s, 3 lives per run.
  7. **Mirror Mail** — the right postcard is printed mirrored; think in reverse.

## How to play

Click a difference on **either** card. Found differences get a numbered
gold stamp on both postcards, the big red counter counts down how many are
left, and the casebook logs what changed ("№3 the sailboat changed colour").
Fast consecutive finds build a combo multiplier; wrong clicks shake the
card and cost time or a life depending on mode.

Tools: **Hint** rings one hiding difference, **Magnifier** zooms under your
cursor, **Blink compare** flashes the original over the twin so changed
objects flicker. Clearing a card earns up to ★★★, saved per postcard in the
atlas (localStorage), with achievements for streaks, mirror clears and
completing all 24.

Keyboard: `H` hint · `M` magnifier · `B` blink · `P` pause · `R` new card ·
`A` atlas · `1`–`7` switch mode · arrow keys + `Enter` for the keyboard
cursor, `Tab` swaps panels. Sound is a tiny WebAudio synth (finds, misses,
the postmark stamp) with a mute toggle.

Screenshot presets for reviewers: `?shot=cover&seed=7`,
`?shot=atlas&seed=7`, `?shot=detail&seed=11` (see `shots.json`).

## Run it

```sh
node serve.ts        # serves game/ — open the printed localhost URL
node test.mjs        # generator test suite
MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes dossier.json
```

The game is static files under `game/` and plays fully offline in desktop
Chrome; every script, style and sound is a file under `game/` or generated
in code. Node 22 standard library only, no dependencies.

## Structure

```
game/index.html        page shell: masthead, mode strip, HUD, two postcards
game/styles.css        airmail-paper styling, markers, atlas, lens
game/src/themes.js     the 24 postcard scenes and their palettes/object pools
game/src/generator.js  seeded RNG, scene builder, 7 mode definitions, hit test
game/src/artwork.js    layered SVG backdrops + 38 hand-drawn object painters
game/src/audio.js      WebAudio synth (find / miss / stamp / win)
game/src/app.js        state, input, HUD, hint/magnifier/blink, atlas, casebook
main.ts                hand-in program (copies game/ + screenshots/, dossier.json)
vendor/makefun-game.ts vendored make.fun dossier library (byte-for-byte from kit)
screenshots/           3 JPEG renders of the game itself (1-cover.jpg is the cover)
shots.json             screenshot preset list
serve.ts               tiny static server for local play
test.mjs               generator tests (scene/diff/mode counts, invariants)
```

## License

MIT — see [LICENSE](LICENSE).
