// Screenshot scenes behind ?shot=start|play|burnout|end. Each scene plays the
// real rules forward from a fresh game with a fixed seed, steered by a simple
// autopilot (forge the longest word the rack can spell), so every frame is
// what a short game really looks like and the same seed always gives the
// same frame. No mock data: the rack, the heats, the score and the banners
// all come out of forge.js.
import { newGame, submitWord, newRack, pickTiles } from './forge.js';
import { wordsFromRack } from './words.js';
import { rackLetters as rackChars } from './letters.js';
import { makeRng } from './random.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_END } from './render.js';

const SHOT_SEED = 7;

/** Longest word the rack can spell, or null when the rack is dead. */
function bestWord(state) {
  const words = wordsFromRack(rackChars(state.rack));
  return words.length > 0 ? words[0] : null;
}

/** Forge the longest word, dealing a fresh rack when the rack is dead. */
function autopilotForge(state, guard) {
  for (let tries = 0; tries < 20; tries += 1) {
    const word = bestWord(state);
    if (word !== null) return submitWord(state, word);
    newRack(state);
  }
  return { ok: false, reason: 'no word after fresh racks' };
}

/** A 3-letter word on the rack with a doubled letter (EEL, SEE, TOO ...),
 * so three forges of it burn its tiles out at 9 of 12 ingot letters. */
function doubledWord(state) {
  const words = wordsFromRack(rackChars(state.rack)).filter((w) => w.length === 3);
  for (const w of words) {
    const seen = new Set();
    for (const ch of w) {
      if (seen.has(ch)) return w;
      seen.add(ch);
    }
  }
  return null;
}

/**
 * Set the game to the named scene and return the screen to draw plus the
 * word currently being built (empty unless the scene stages one).
 */
export function stageShot(name, seed = SHOT_SEED) {
  const rng = makeRng(seed);
  const state = newGame(rng, seed);
  const empty = { word: '', indexes: [] };

  if (name !== 'play' && name !== 'burnout' && name !== 'end') {
    return { state, screen: SCREEN_TITLE, current: empty };
  }

  if (name === 'end') {
    // Play the whole game: forge until all three ingots are done.
    for (let step = 0; step < 500 && !state.over; step += 1) autopilotForge(state);
    return { state, screen: SCREEN_END, current: empty };
  }

  if (name === 'burnout') {
    // Forge one doubled-letter word three times: the doubled tiles heat to
    // max on the second forge and burn out on the third, well before the
    // ingot fills (9 of 12 letters).
    for (let tries = 0; tries < 20; tries += 1) {
      const word = doubledWord(state);
      if (word !== null) {
        submitWord(state, word);
        submitWord(state, word);
        const result = submitWord(state, word);
        if (result.burned > 0) return { state, screen: SCREEN_PLAY, current: empty };
      }
      newRack(state);
    }
    // Fallback (should not happen with this lexicon): a plain mid-game frame.
    autopilotForge(state);
    autopilotForge(state);
    return { state, screen: SCREEN_PLAY, current: empty };
  }

  // play: forge until the mould is about half full, then stage a word
  // half-built, so the frame shows a live decision, not a settled board.
  for (let step = 0; step < 20 && state.ingotLetters < 6; step += 1) {
    if (!autopilotForge(state).ok) break;
    if (state.over) break;
  }
  const next = bestWord(state);
  if (next !== null && !state.over) {
    const part = next.slice(0, 3);
    const indexes = pickTiles(state, part);
    if (indexes !== null) return { state, screen: SCREEN_PLAY, current: { word: part, indexes } };
  }
  return { state, screen: SCREEN_PLAY, current: empty };
}
