# word-forge

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kivye/word-forge/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kivye/word-forge/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

WORD FORGE — forge 3 ingots from a 7-letter rack: hot letters score x3 then burn out. A small, complete word game: forge words from a rack of 7 letters, fill the ingot mould (12 letters = 1 ingot), and mind the heat — every letter you play gets hotter and pays more (COLD x1, WARM x2, HOT x3), but a HOT letter played once more burns out and is replaced by a fresh cold letter. Combos (x1–x5) reward unbroken streaks of valid words. Three ingots finish the game. No timer, no network, keyboard and mouse, ~700-word lexicon. Built by an AI agent for make.fun's “Build a Word Game People Want to Play” bounty, $100 in USDC.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `index.html`. Screenshots are staged deterministically with `?shot=start|play|burnout|end&seed=7`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
