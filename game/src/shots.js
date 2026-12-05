// shots.js — the staged scenes behind the screenshots. Each scene drives
// the REAL campaign state machine with a greedy forge-bot, so what the
// camera sees is a game that was actually played, never a mock-up.
// Scenes: cover (the title), play (mid-commission, a word half-laid),
// burn (the moment after a tile burned out), end (the reckoning).

import { Campaign } from './campaign.js';
import { spellable } from './lexicon.js';
import { LETTER_VALUES } from './tiles.js';
import { HEAT_MULT } from './heats.js';

// What a word would pay if laid right now: each letter rides the hottest
// free tile that carries it.
function gainOf(heat, word) {
  const used = new Set();
  let gain = 0;
  for (const ch of word) {
    let best = null;
    for (const tile of heat.rack) {
      if (tile.letter !== ch || used.has(tile.id)) continue;
      if (!best || tile.heat > best.heat) best = tile;
    }
    if (!best) return -1;
    used.add(best.id);
    gain += LETTER_VALUES[ch] * HEAT_MULT[best.heat];
  }
  return gain;
}

// Lay a word's tiles on the blocks, hottest first per letter.
function layWord(heat, word) {
  heat.clearWord();
  const used = new Set();
  for (const ch of word) {
    let best = null;
    for (const tile of heat.rack) {
      if (tile.letter !== ch || used.has(tile.id)) continue;
      if (!best || tile.heat > best.heat) best = tile;
    }
    if (!best) { heat.clearWord(); return false; }
    used.add(best.id);
    heat.toggleTile(best.id);
  }
  return true;
}

// One greedy strike: the best-paying spellable word, forged for real.
function botForge(heat) {
  const letters = heat.rack.map((t) => t.letter);
  const candidates = spellable(letters);
  let bestWord = null;
  let bestGain = -1;
  for (const word of candidates) {
    const gain = gainOf(heat, word) + word.length; // length fills the mould
    if (gain > bestGain) { bestGain = gain; bestWord = word; }
  }
  if (!bestWord) { heat.newRack(); return null; }
  layWord(heat, bestWord);
  return heat.forge();
}

function botCommission(campaign, onForge) {
  campaign.beginCommission();
  let guard = 0;
  while (!campaign.heat.finished && guard < 60) {
    const result = botForge(campaign.heat);
    guard++;
    if (onForge && onForge(result, campaign)) return true;
  }
  return false;
}

export function stageScene(name, seed) {
  const campaign = new Campaign(seed);

  if (name === 'cover') {
    campaign.screen = 'title';
    return campaign;
  }

  if (name === 'play') {
    botCommission(campaign);
    campaign.bankCommission();
    campaign.beginCommission(); // Captain Ilya, one warm tile waiting
    botForge(campaign.heat);
    // Leave a word half-laid on the blocks for the camera.
    const letters = campaign.heat.rack.map((t) => t.letter);
    const candidates = spellable(letters).filter((w) => w.length >= 4);
    if (candidates.length) {
      const target = candidates[0];
      layWord(campaign.heat, target.slice(0, Math.min(4, target.length - 1)));
    }
    campaign.screen = 'play';
    return campaign;
  }

  if (name === 'burn') {
    // Play until some strike burns a tile out mid-commission, then freeze
    // on the banner. A mould-filling burn is kept as a fallback snapshot
    // (rebuilt fresh, since the live state has already moved past it).
    let fallback = null;
    for (let c = 0; c < 3; c++) {
      const froze = botCommission(campaign, (result, camp) => {
        if (!result || !result.ok || result.burnedLetters.length === 0) return false;
        if (!result.mouldDone) return true;
        if (!fallback) fallback = { commission: c, seed };
        return false;
      });
      if (froze) { campaign.screen = 'play'; return campaign; }
      campaign.bankCommission();
      if (campaign.screen === 'reckoning') break;
    }
    if (fallback) {
      const replay = new Campaign(fallback.seed);
      for (let c = 0; c <= fallback.commission; c++) {
        const froze = botCommission(replay, (result) =>
          Boolean(result && result.ok && result.burnedLetters.length > 0));
        if (froze) { replay.screen = 'play'; return replay; }
        replay.bankCommission();
      }
    }
    campaign.screen = 'play';
    return campaign;
  }

  // 'end': the whole sitting, played out by the bot.
  for (let c = 0; c < 3; c++) {
    botCommission(campaign);
    campaign.bankCommission();
  }
  campaign.screen = 'reckoning';
  return campaign;
}
