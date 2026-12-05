// tiles.js — the letter tiles themselves: what a letter is worth, how the
// tile bag is stocked, and how a fresh rack of seven is dealt.
// A tile is a plain object: { id, letter, heat } where heat is 0, 1 or 2 and
// doubles as its score multiplier (x1, x2, x3) in heats.js.

import { pick, shuffled } from './rng.js';
import { SEED_WORDS } from './lexicon.js';

export const LETTER_VALUES = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1,
  M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8,
  Y: 4, Z: 10,
};

// The bag: common letters stocked deep, rare letters stocked thin.
const BAG =
  'EEEEEEEEEEEEAAAAAAAAAIIIIIIIIOOOOOOOONNNNNNRRRRRRTTTTTTLLLLSSSSUUUUDDDD' +
  'GGGBBCCMMPPFFHHVVWWYYKJXQZ';

let nextTileId = 1;

export function makeTile(letter, heat = 0) {
  return { id: nextTileId++, letter, heat };
}

// One cold tile drawn from the bag.
export function drawTile(rng) {
  return makeTile(BAG[Math.floor(rng() * BAG.length)]);
}

// A rack dealt from a seven-letter seed word, so every fresh rack is
// guaranteed to hold at least one real word before the bag gets a say.
export function dealRack(rng) {
  const seedWord = pick(rng, SEED_WORDS);
  return shuffled(rng, seedWord.split('')).map((ch) => makeTile(ch));
}

// A rack dealt from the bare bag (the "new rack" escape hatch).
export function dealBagRack(rng) {
  const tiles = [];
  for (let i = 0; i < 7; i++) tiles.push(drawTile(rng));
  return tiles;
}
