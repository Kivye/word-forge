// heats.js — one commission at the anvil: the rack, the word on the blocks,
// the heat on every tile, the mould filling up, and the side-order tally.
// Pure state and rules, no DOM — render.js draws whatever this holds.
//
// The wager at the heart of the game: a tile scores its letter value times
// its heat (cold x1, warm x2, hot x3). Playing a tile raises its heat. A tile
// played while hot pays the full x3 and then BURNS OUT — it leaves the rack
// and a cold stranger takes its place. Heat is money and heat is risk.

import { isWord } from './lexicon.js';
import { LETTER_VALUES, dealBagRack, dealRack, drawTile } from './tiles.js';
import { ORDER_BONUS, FULL_RACK_BONUS } from './orders.js';

export const HEAT_NAMES = ['COLD', 'WARM', 'HOT'];
export const HEAT_MULT = [1, 2, 3];

export class Heat {
  constructor(rng, commission) {
    this.rng = rng;
    this.commission = commission;
    this.rack = dealRack(rng);
    // A patron can demand a head start: some tiles arrive already warm or hot.
    let toWarm = commission.warmStart;
    let toHot = commission.hotStart;
    for (const tile of this.rack) {
      if (toHot > 0) { tile.heat = 2; toHot--; }
      else if (toWarm > 0) { tile.heat = 1; toWarm--; }
    }
    this.current = []; // tile ids, in the order they were laid on the blocks
    this.mouldFilled = 0;
    this.score = 0;
    this.wordsForged = 0;
    this.tilesBurned = 0;
    this.cleanWords = 0; // words forged without a single burnout
    this.longWords = 0; // words of five letters or more
    this.ordersDone = new Set();
    this.bestWord = { word: '', gained: 0 };
    this.lastResult = null; // what the banner has to say, set by forge()
    this.finished = false;
  }

  get word() {
    return this.current
      .map((id) => this.rack.find((t) => t.id === id).letter)
      .join('');
  }

  get mouldLeft() {
    return Math.max(0, this.commission.mould - this.mouldFilled);
  }

  tileById(id) {
    return this.rack.find((t) => t.id === id);
  }

  // Lay a tile on the blocks, or lift it back off if it is already there.
  toggleTile(id) {
    const at = this.current.indexOf(id);
    if (at >= 0) this.current.splice(at, 1);
    else if (this.current.length < 7) this.current.push(id);
  }

  // Type a letter: lay the first free tile that carries it (hottest first,
  // so the keyboard spends heat the way a smith would reach for it).
  typeLetter(ch) {
    const free = this.rack
      .filter((t) => !this.current.includes(t.id) && t.letter === ch)
      .sort((a, b) => b.heat - a.heat);
    if (free.length) this.current.push(free[0].id);
  }

  backspace() {
    this.current.pop();
  }

  clearWord() {
    this.current = [];
  }

  // Shuffle the rack's display order; heats and letters ride along.
  shuffleRack() {
    for (let i = this.rack.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      const tmp = this.rack[i];
      this.rack[i] = this.rack[j];
      this.rack[j] = tmp;
    }
  }

  // The escape hatch: sweep the whole rack away and deal seven cold tiles.
  // The mould keeps what it has already swallowed; the word on the blocks
  // and every heat on the rack are gone.
  newRack() {
    this.rack = dealBagRack(this.rng);
    this.current = [];
  }

  // Would this word score, and for how much? Used by the live preview.
  preview() {
    const word = this.word;
    if (word.length < 3) return { word, gained: 0, legal: false };
    let gained = 0;
    for (const id of this.current) {
      const tile = this.tileById(id);
      gained += LETTER_VALUES[tile.letter] * HEAT_MULT[tile.heat];
    }
    if (this.current.length === 7) gained += FULL_RACK_BONUS;
    return { word, gained, legal: isWord(word) };
  }

  // Strike the word. Returns a result object describing exactly what
  // happened; render.js turns it into the banner line.
  forge() {
    const word = this.word;
    const reject = (reason) => {
      this.lastResult = { ok: false, word, reason };
      return this.lastResult;
    };
    if (word.length < 3) return reject('Too short — the guild takes words of 3 letters or more.');
    if (!isWord(word)) return reject('Not in the guild word-hoard. The mould spits it back.');

    const tiles = this.current.map((id) => this.tileById(id));
    let gained = 0;
    for (const tile of tiles) gained += LETTER_VALUES[tile.letter] * HEAT_MULT[tile.heat];
    const spentWholeRack = tiles.length === 7;
    if (spentWholeRack) gained += FULL_RACK_BONUS;

    // Heat rises after the strike; whatever was hot burns out and is
    // replaced by a cold tile drawn from the bag.
    const burnedLetters = [];
    const survivors = [];
    for (const tile of this.rack) {
      if (!this.current.includes(tile.id)) { survivors.push(tile); continue; }
      if (tile.heat >= 2) {
        burnedLetters.push(tile.letter);
        survivors.push(drawTile(this.rng));
      } else {
        tile.heat += 1;
        survivors.push(tile);
      }
    }
    this.rack = survivors;
    this.current = [];

    this.score += gained;
    this.wordsForged += 1;
    this.tilesBurned += burnedLetters.length;
    this.mouldFilled = Math.min(this.commission.mould, this.mouldFilled + word.length);
    if (burnedLetters.length === 0) this.cleanWords += 1;
    if (word.length >= 5) this.longWords += 1;
    if (gained > this.bestWord.gained) this.bestWord = { word, gained };

    // Side orders are checked against the strike that was just made.
    const metNow = [];
    const meet = (id, yes) => {
      if (yes && !this.ordersDone.has(id) && this.commission.orders.some((o) => o.id === id)) {
        this.ordersDone.add(id);
        this.score += ORDER_BONUS;
        metNow.push(id);
      }
    };
    meet('long5', word.length >= 5);
    meet('long6', word.length >= 6);
    meet('pair5', this.longWords >= 2);
    meet('clean3', this.cleanWords >= 3);
    meet('big30', gained >= 30);
    meet('burn1', burnedLetters.length > 0);

    if (this.mouldFilled >= this.commission.mould) this.finished = true;

    this.lastResult = {
      ok: true,
      word,
      gained,
      burnedLetters,
      metNow,
      spentWholeRack,
      mouldDone: this.finished,
    };
    return this.lastResult;
  }

  // Stars for the board: one for finishing the mould, one for clearing
  // every side order, one for beating the patron's star score.
  stars() {
    if (!this.finished) return 0;
    let n = 1;
    if (this.ordersDone.size >= this.commission.orders.length) n += 1;
    if (this.score >= this.commission.starScore) n += 1;
    return n;
  }
}
