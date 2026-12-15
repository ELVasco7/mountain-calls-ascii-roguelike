# When the Mountain Calls: Zombie Pass

[![make.fun bounty](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/elvasco7/mountain-calls-ascii-roguelike/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/elvasco7/mountain-calls-ascii-roguelike/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

A 2D top-down survival shooter in a snowy mountain pass, one self-contained
HTML file that plays offline in a desktop or mobile browser. Entry for the
make.fun bounty "When the Mountain Calls: The ASCII Roguelike":
https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890

## Play

Open `game/index.html`, or serve the folder: `node serve.ts` → http://localhost:8080

You lead a lone soldier across nine named regions of the pass — Pine Gate,
Wolf Hollow, Chasm of Bells, Darkroot Cave, Frozen Tarn, Rockfall Shrine,
Cultist Steps, Beastwood, Summit Shrine — linked by a lantern-lit hiking
trail past pine forest, snow-capped cliffs, frozen tarn, and shrine gates,
in falling snow and drifting fog. Infected climbers in bright parkas swarm
in waves of 15 seconds, each wave larger and named for the next region;
fast, exploder, and mutant zombies join as waves climb, yeti tanks shrug off
fire, and a giant boss yeti arrives on wave 3 (then 6, 9, …) with telegraphed
charge and slam attacks. Pick up squad items to grow your formation to 30
soldiers who follow the leader smoothly and auto-fire at the nearest zombie;
weapon items re-arm the whole squad (Pistol, Assault Rifle, Shotgun, SMG,
Sniper Rifle, Machine Gun). Death of the last soldier ends the run with a
full outcome report.

Keys: WASD / arrows or the on-screen joystick, `P`/`Esc` pause. All art is
drawn in code; no external assets, no network requests.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see `LICENSE`.
