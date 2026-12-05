// rng.js — one seeded generator shared by the whole guild hall.
// A campaign is dealt from a single seed, so the same seed always deals the
// same racks, draws the same replacement tiles and replays beat for beat.
// That is what lets the screenshot scenes stage themselves deterministically.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Whole number in [0, n).
export function nextInt(rng, n) {
  return Math.floor(rng() * n);
}

// One element of a non-empty list.
export function pick(rng, list) {
  return list[nextInt(rng, list.length)];
}

// A shuffled copy; the input list is left alone.
export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = nextInt(rng, i + 1);
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
