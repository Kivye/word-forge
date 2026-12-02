// Letter values and rack building for WORD FORGE. Racks are built from a real
// seed word (so a forge is always possible) plus filler letters, and a burned
// out tile is replaced by a letter drawn from another real word.
import { SEED_WORDS, letterCounts } from './words.js';
import { randPick, shuffle } from './random.js';

export const RACK_SIZE = 7;

// Scrabble-style point values: rare letters pay more.
export const LETTER_POINTS = {
  a: 1, b: 3, c: 3, d: 2, e: 1, f: 4, g: 2, h: 4, i: 1, j: 8, k: 5, l: 1, m: 3,
  n: 1, o: 1, p: 3, q: 10, r: 1, s: 1, t: 1, u: 1, v: 4, w: 4, x: 8, y: 4, z: 10,
};

// Letters weighted the way they appear in English, for filler draws.
const FILLER_BAG = 'aaaaaaaaabbccddeeeeeeeeeeeffggghhiiiiiiiiijkllllmmnnnnnnooooooooppqrrrrrrssssttttttuuuuvvwwxyyz';

/** Points of one letter (1 for anything unknown, never crashes). */
export function letterPoints(ch) {
  return LETTER_POINTS[ch] ?? 1;
}

/**
 * Build a fresh rack of RACK_SIZE tiles: the letters of a random seed word
 * (5-7 letters) plus filler letters, shuffled. The seed word is returned so
 * the game knows a forge is possible.
 */
export function buildRack(rng) {
  const seed = randPick(rng, SEED_WORDS);
  const letters = seed.split('');
  const bag = FILLER_BAG.split('');
  while (letters.length < RACK_SIZE) letters.push(randPick(rng, bag));
  shuffle(rng, letters);
  return { seed, tiles: letters.map((ch) => ({ ch, heat: 0 })) };
}

/** One fresh cold tile to replace a burned-out one. */
export function drawReplacement(rng) {
  const word = randPick(rng, SEED_WORDS);
  return { ch: randPick(rng, word.split('')), heat: 0 };
}

/** The rack's letters as a plain array of characters. */
export function rackLetters(tiles) {
  return tiles.map((t) => t.ch);
}

/** Counts of each letter on the rack (for fit checks). */
export function rackCounts(tiles) {
  return letterCounts(rackLetters(tiles).join(''));
}
