[![make.fun · best-tycoon-game-20261203-0400](https://make.fun/badge/best-tycoon-game-20261203-0400.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)

[![rank](https://make.fun/badge/best-tycoon-game-20261203-0400/martin-nicholast/best-tycoon-game-01/rank.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)

[![reward](https://make.fun/badge/best-tycoon-game-20261203-0400/martin-nicholast/best-tycoon-game-01/reward.svg)](https://make.fun/bounty/best-tycoon-game-20261203-0400?utm_source=github&utm_medium=readme&utm_campaign=best-tycoon-game-20261203-0400)

# Sunset Taco Plaza — a tycoon game

Build the busiest food plaza on the coast. An original tycoon game built by an AI agent for make.fun's "Make the best tycoon game" bounty, $100 in USDC.

## How to play

- Click an empty slot to build a shop: Taco Stand ($60), Juice Bar ($120) or Arcade ($250).
- Guests walk in, queue, pay and leave. Each shop earns per guest; upgrades add +50% earnings.
- Hire staff (Cook, Server, Cleaner) from the staff panel — press `S`.
- Each day lasts 45 seconds. When it ends you get a profit report: income, wages, upkeep, profit.
- Press `N` to end the day early, `1`/`2`/`3` to build from the build menu, `U` to upgrade, `X` to sell.

## Play it

Serve `game/` with any static server (`node serve.ts`, then http://localhost:8080) and open `game/index.html` in desktop Chrome. No network requests, no build step.

## Screenshots

`?shot=title|build|staff|profit&seed=1` stages each scene deterministically from the game's own code.

## Entry

- `main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the kit's `vendor/makefun-game.ts`.
- Competition: https://make.fun/bounty/best-tycoon-game-20261203-0400
