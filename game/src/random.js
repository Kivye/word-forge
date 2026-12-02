// A tiny seeded random generator (mulberry32) so screenshot scenes and
// playtests are reproducible from one seed, and the game is fair: the same
// seed always deals the same racks.
/** A function returning a float in [0, 1) from an integer seed. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [0, n) from `rng`. */
export function randInt(rng, n) {
  return Math.floor(rng() * n);
}

/** Pick one element of `items` using `rng`. */
export function randPick(rng, items) {
  return items[randInt(rng, items.length)];
}

/** Fisher-Yates shuffle, in place, using `rng`. Returns the same array. */
export function shuffle(rng, items) {
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = randInt(rng, i + 1);
    const tmp = items[i];
    items[i] = items[j];
    items[j] = tmp;
  }
  return items;
}
