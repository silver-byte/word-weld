# Word Weld — Fuse the Pair

[![make.fun competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/silver-byte/word-weld/rank.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![make.fun reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/silver-byte/word-weld/reward.svg)](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

![Word Weld title screen and operator’s guide](screenshots/1-cover.jpg)

One half of a compound word is on the workbench. Read the clue, build the missing word from the tile bank, and weld the pair. Every third round, work backwards: look at a finished compound and choose which two words made it.

## Play

Run `node serve.ts` with Node 22.18+ and open <http://localhost:8080> in Chrome. Any static server serving `game/` works. The game requires no build step, packages, or internet connection.

- Play ten rounds with 25 seconds per round. Click tiles or type **A–Z**. Click a placed tile to remove it, or use **Backspace** to remove the last letter.
- On reverse rounds, click a pair or use **1–3**. **Enter** welds, confirms a split, or advances after a result.
- A wrong weld costs three seconds. **Hint** locks the next correct letter or rules out a wrong split for a 25-point deduction if you solve that round. A pass or timeout resets the streak.
- Each successful weld starts at 100 points, plus four per second left (rounded up). Consecutive welds raise the multiplier by 0.25 per additional weld, to a maximum of ×2. Hint deductions apply after the multiplier.

## Review and packaging

Use `?shot=start`, `?shot=play`, `?shot=reverse`, or `?shot=end` to see the fixed screenshot scenes. `?seed=20261203` on the normal game gives a repeatable first shift.

To build the dossier locally, run `MAKEFUN_OUTPUT_DIR=out node main.ts` into a clean output directory. It copies `game/` and `screenshots/` and builds `dossier.json` with the kit’s unmodified library.
