# WORD FORGE — Guild Commissions

A word game about heat. Three patrons walk into the guild hall with three
commissions — a miller's gate hinge, a river captain's bell rope, a queen's
crown of letters. You forge for each of them from one rack of seven letter
tiles, and every tile you spend comes back hotter:

- **Cold x1 → Warm x2 → Hot x3.** A tile's score is its letter value times
  its heat.
- **A tile played at full heat pays the x3 — then burns out.** It leaves
  your rack for good, and a cold stranger takes its place.
- **Pour letters into the mould** (12, 12, then 14 letters) to deliver each
  commission. Two side orders per patron pay +15 each the moment you meet
  them; a word that spends the whole rack pays a +25 masterstroke.
- **Up to 9 stars** across the sitting decide your guild title, from
  Bellow Boy to Master of the Guild.

No timer, no network, no build step: keyboard or mouse, one sitting of
three commissions, a word-hoard of over a thousand words.

![Competition](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)
![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kivye/word-forge/rank.svg)
![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Kivye/word-forge/reward.svg)

Entry for [Build a Word Game People Want to Play](https://make.fun/competitions/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) on make.fun.

## Play it at a desk

```sh
node serve.ts            # serves game/ at http://localhost:8123
```

Then open the address in a browser. Type letters or tap tiles, Enter to
forge. `?shot=play&seed=7` (also `cover`, `burn`, `end`) stages the
deterministic scenes used for the screenshots.

## Layout

- `game/src/lexicon.js` — the word-hoard, shelved by length.
- `game/src/tiles.js` — letter values, the tile bag, rack dealing.
- `game/src/orders.js` — the commission board: patrons, moulds, side orders.
- `game/src/heats.js` — one commission at the anvil: heat, burnout, scoring.
- `game/src/campaign.js` — the sitting: three commissions, stars, titles.
- `game/src/render.js` — the four screens.
- `game/src/shots.js` — the staged screenshot scenes, played by a forge-bot.
- `game/src/main.js` — input wiring.
- `main.ts` — the grader hand-in (builds `dossier.json`).
