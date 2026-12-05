// campaign.js — the shape of a whole sitting: three commissions in a row,
// one shared purse of points, one line of stars on the guild board.
// Screens flow title -> board -> anvil -> board -> ... -> the reckoning.

import { mulberry32 } from './rng.js';
import { COMMISSIONS, guildTitle } from './orders.js';
import { Heat } from './heats.js';

export class Campaign {
  constructor(seed) {
    this.seed = seed;
    this.rng = mulberry32(seed);
    this.index = 0; // which commission is on the anvil now
    this.heat = null; // the live Heat for the current commission
    this.starsByCommission = COMMISSIONS.map(() => 0);
    this.done = COMMISSIONS.map(() => false);
    this.totalScore = 0;
    this.totalBurned = 0;
    this.bestWord = { word: '', gained: 0 };
    this.screen = 'title'; // title | board | play | reckoning
  }

  get commission() {
    return COMMISSIONS[this.index];
  }

  get starsTotal() {
    return this.starsByCommission.reduce((a, b) => a + b, 0);
  }

  get title() {
    return guildTitle(this.starsTotal);
  }

  get allDone() {
    return this.done.every(Boolean);
  }

  // Put the current commission on the anvil (fresh rack, empty mould).
  beginCommission() {
    this.heat = new Heat(this.rng, this.commission);
    this.screen = 'play';
  }

  // The mould is full: bank the commission's score and stars, and either
  // move the board on to the next patron or close the sitting.
  bankCommission() {
    const heat = this.heat;
    this.starsByCommission[this.index] = heat.stars();
    this.done[this.index] = true;
    this.totalScore += heat.score;
    this.totalBurned += heat.tilesBurned;
    if (heat.bestWord.gained > this.bestWord.gained) this.bestWord = heat.bestWord;
    if (this.index < COMMISSIONS.length - 1) {
      this.index += 1;
      this.screen = 'board';
    } else {
      this.screen = 'reckoning';
    }
  }
}
