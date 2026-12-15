# When the Mountain Calls — ASCII Roguelike

[![make.fun bounty](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/elvasco7/mountain-calls-ascii-roguelike/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/elvasco7/mountain-calls-ascii-roguelike/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

An original ASCII roguelike that plays offline in a desktop browser. Entry for
the make.fun bounty "When the Mountain Calls: The ASCII Roguelike":
https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890

## Play

Open `game/index.html`, or serve the folder: `node serve.ts` → http://localhost:8080
Pick a pass with `?seed=YOURS` — the same seed always builds the same mountain.

One `@` adventurer crosses nine connected regions (Pine Gate → Summit Shrine),
one keyboard turn at a time. Each seed sets one quest — recover the relic,
break the curse, or drive out the beast — with a true clue in the panel.
Gear found in the pass gates the danger: rope for the chasm, lantern for the
dark cave, frost boots for the ice, bombs for rockfall, a bell for beasts,
the ember blade for the curse. Enemies telegraph their strikes as red `!`
tiles, so ordinary encounters are about positioning: sidestep the wolf's
lunge, break the cultist's bolt line, flank the golem, or spend a bomb.
Finish the quest and the pass changes behind you — storm, snow, wraiths —
for the journey home. Death ends the run (permadeath) and reports its outcome.

Keys: arrows / WASD / hjkl (+ yubn diagonals), bump to attack, `[1]` potion,
`[2]` bomb, `[3]` bell, `.` wait, `R` new run. All ASCII art and code are
original; no external assets, no network requests. Source is split by job:
`game/src/rng.js`, `world.js` (generation), `game.js` (turn logic),
`render.js` (drawing), `main.js` (input/boot).

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
