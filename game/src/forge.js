// The forge itself: pure game rules, no DOM. A game is 3 heats. Each heat
// deals a rack of 7 letters; the player forges words (3+ letters, from the
// lexicon). Forged letters fill the ingot mould: 12 letters completes one
// ingot. Two layered systems:
//
//   1. HEAT — a tile used while hot scores more (heat 0..2 pays x1..x3) but
//      a tile at heat 2 that is used again BURNS OUT: it scores x3, then it
//      is gone, replaced by a fresh cold tile.
//   2. INGOT + COMBO — forged letters fill the mould (12 = one ingot, 3
//      ingots end the game); consecutive valid forges raise the combo
//      multiplier (x1..x5), and an invalid word resets it to x1.
//
// Everything random flows through one seeded rng, so a game replays exactly.
import { isWord, fitsRack } from './words.js';
import { buildRack, drawReplacement, letterPoints, rackLetters } from './letters.js';

export const HEAT_MAX = 2;
export const INGOT_LETTERS = 12;
export const HEATS_TOTAL = 3;
export const COMBO_MAX = 5;
export const INGOT_BONUS = 50;

/** Heat names, shown beside the pips. */
export function heatLabel(heat) {
  return ['COLD', 'WARM', 'HOT'][heat] ?? 'COLD';
}

/** Rank title for a final score, shown on the end screen. */
export function rankTitle(score) {
  if (score >= 1000) return 'GRAND FORGE-MASTER';
  if (score >= 600) return 'MASTER SMITH';
  if (score >= 300) return 'JOURNEYMAN SMITH';
  return 'APPRENTICE SMITH';
}

/** A fresh game. `rng` is the seeded generator; `seed` is shown on screen. */
export function newGame(rng, seed) {
  const rack = buildRack(rng);
  return {
    rng,
    seed,
    heat: 1,
    score: 0,
    streak: 0,
    combo: 1,
    ingotLetters: 0,
    ingots: 0,
    rack: rack.tiles,
    seedWord: rack.seed,
    forged: [],
    words: 0,
    burnouts: 0,
    bestWord: null,
    bestPoints: 0,
    over: false,
    event: { kind: 'start', text: 'Forge your first word — 12 letters fills the ingot.' },
    log: ['Welcome to the forge.'],
  };
}

/** Push a line to the event log, keeping the last 4. */
function logLine(state, line) {
  state.log.push(line);
  if (state.log.length > 4) state.log.shift();
}

/**
 * Pick the rack tiles a word consumes. When the player clicks tiles, their
 * indexes are passed in; otherwise the hottest matching tiles are used, so
 * the autopilot and the keyboard path play the same rules.
 */
export function pickTiles(state, word) {
  const used = new Set();
  const indexes = [];
  for (const ch of word) {
    let best = -1;
    for (let i = 0; i < state.rack.length; i += 1) {
      if (used.has(i) || state.rack[i].ch !== ch) continue;
      if (best === -1 || state.rack[i].heat > state.rack[best].heat) best = i;
    }
    if (best === -1) return null;
    used.add(best);
    indexes.push(best);
  }
  return indexes;
}

/**
 * Forge `word`. Returns { ok, reason?, gained?, burned?, ingotDone? } and
 * mutates the state. Invalid words cost nothing but the combo.
 */
export function submitWord(state, word, indexes = null) {
  const w = String(word ?? '').trim().toLowerCase();
  if (state.over) return { ok: false, reason: 'The forge is done — start a new game.' };
  if (w.length < 3) {
    state.streak = 0;
    state.combo = 1;
    state.event = { kind: 'invalid', text: `"${w.toUpperCase()}" is too short — words need 3+ letters.` };
    logLine(state, `Too short: ${w.toUpperCase()}`);
    return { ok: false, reason: 'too short' };
  }
  if (!isWord(w)) {
    state.streak = 0;
    state.combo = 1;
    state.event = { kind: 'invalid', text: `"${w.toUpperCase()}" is not in the forge lexicon.` };
    logLine(state, `Not a word: ${w.toUpperCase()}`);
    return { ok: false, reason: 'not a word' };
  }
  const letters = rackLetters(state.rack);
  if (!fitsRack(w, letters)) {
    state.streak = 0;
    state.combo = 1;
    state.event = { kind: 'invalid', text: `"${w.toUpperCase()}" needs letters that are not on the rack.` };
    logLine(state, `Not on rack: ${w.toUpperCase()}`);
    return { ok: false, reason: 'not on rack' };
  }
  const picked = indexes ?? pickTiles(state, w);
  if (picked === null) {
    state.streak = 0;
    state.combo = 1;
    state.event = { kind: 'invalid', text: `"${w.toUpperCase()}" needs letters that are not on the rack.` };
    return { ok: false, reason: 'not on rack' };
  }

  // Score with the heat the tiles have BEFORE this forge: heat 0..2 pays x1..x3.
  let base = 0;
  for (const i of picked) base += letterPoints(state.rack[i].ch) * (state.rack[i].heat + 1);
  state.streak += 1;
  state.combo = Math.min(state.streak, COMBO_MAX);
  const gained = base * state.combo;

  // Heat every used tile; tiles already at max heat burn out instead.
  const burned = [];
  for (const i of picked) {
    if (state.rack[i].heat >= HEAT_MAX) burned.push(i);
    else state.rack[i].heat += 1;
  }
  const burnedChars = burned.map((i) => state.rack[i].ch.toUpperCase());
  for (const i of burned) state.rack[i] = drawReplacement(state.rng);
  state.burnouts += burned.length;

  state.score += gained;
  state.words += 1;
  state.ingotLetters += w.length;
  state.forged.push({ word: w, points: gained });
  if (gained > state.bestPoints) {
    state.bestPoints = gained;
    state.bestWord = w;
  }

  const ingotDone = state.ingotLetters >= INGOT_LETTERS;
  if (ingotDone) {
    const bonus = INGOT_BONUS * state.heat;
    state.score += bonus;
    state.ingots += 1;
    state.ingotLetters = 0;
    const burnNote = burned.length > 0
      ? ` — and ${burnedChars.join(', ')} BURNED OUT!`
      : '';
    if (state.ingots >= HEATS_TOTAL) {
      state.over = true;
      state.event = {
        kind: 'gameover',
        text: `INGOT ${state.ingots} DONE — the forge is complete! Bonus +${bonus}.${burnNote}`,
        points: gained + bonus,
      };
      logLine(state, `Ingot ${state.ingots} done! +${bonus}`);
      return { ok: true, gained: gained + bonus, burned: burned.length, ingotDone: true, gameOver: true };
    }
    const next = buildRack(state.rng);
    state.rack = next.tiles;
    state.seedWord = next.seed;
    state.heat += 1;
    state.event = {
      kind: 'ingot',
      text: `INGOT ${state.ingots} DONE! +${bonus} bonus — fresh rack for heat ${state.heat}.${burnNote}`,
      points: gained + bonus,
    };
    logLine(state, `Ingot ${state.ingots} done! +${bonus}`);
    return { ok: true, gained: gained + bonus, burned: burned.length, ingotDone: true, gameOver: false };
  }

  if (burned.length > 0) {
    const names = burnedChars.join(', ');
    state.event = {
      kind: 'burnout',
      text: `"${w.toUpperCase()}" +${gained} — and ${burned.length === 1 ? 'a tile' : 'tiles'} BURNED OUT (${names})! Fresh cold tile${burned.length === 1 ? '' : 's'} dealt.`,
      points: gained,
    };
    logLine(state, `Burnout! ${names} replaced.`);
  } else {
    state.event = {
      kind: 'forged',
      text: `"${w.toUpperCase()}" forged for +${gained} (combo x${state.combo}).`,
      points: gained,
    };
    logLine(state, `${w.toUpperCase()} +${gained}`);
  }
  return { ok: true, gained, burned: burned.length, ingotDone: false, gameOver: false };
}

/** Deal a fresh rack mid-heat (the escape hatch for a dead rack). Resets combo. */
export function newRack(state) {
  if (state.over) return;
  const next = buildRack(state.rng);
  state.rack = next.tiles;
  state.seedWord = next.seed;
  state.streak = 0;
  state.combo = 1;
  state.event = { kind: 'rack', text: 'Fresh rack dealt — combo reset to x1.' };
  logLine(state, 'Fresh rack dealt.');
}

/** Reorder the rack's tiles (free, keeps heat and combo). */
export function shuffleRack(state) {
  if (state.over) return;
  const tiles = state.rack;
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = Math.floor(state.rng() * (i + 1));
    const tmp = tiles[i];
    tiles[i] = tiles[j];
    tiles[j] = tmp;
  }
  state.event = { kind: 'shuffle', text: 'Rack shuffled.' };
}
