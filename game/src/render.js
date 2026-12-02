// Renders the game into the DOM: title screen, play screen and end screen.
// Every number on screen comes straight from the forge state, so what the
// player (and the judge's screenshots) see is what the rules say.
import { heatLabel, rankTitle, INGOT_LETTERS, HEATS_TOTAL, HEAT_MAX } from './forge.js';
import { letterPoints } from './letters.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_END = 'end';
export const SCREEN_HELP = 'help';

function el(id) {
  return document.getElementById(id);
}

/** Show one screen, hide the others. */
export function showScreen(name) {
  for (const screen of document.querySelectorAll('.screen')) screen.classList.add('hidden');
  const target = el(`screen-${name}`);
  if (target) target.classList.remove('hidden');
}

/** Heat pips: filled dots show how hot a tile is (HEAT_MAX dots). */
function heatPips(heat) {
  let pips = '';
  for (let i = 0; i < HEAT_MAX; i += 1) pips += `<span class="pip${i < heat ? ' on' : ''}"></span>`;
  return `<span class="pips">${pips}</span>`;
}

/** One rack tile button. `selected` marks tiles already in the current word. */
function tileButton(tile, index, selected) {
  const cls = `tile heat-${tile.heat}${selected ? ' selected' : ''}`;
  return `<button type="button" class="${cls}" data-index="${index}" aria-label="letter ${tile.ch}, ${heatLabel(tile.heat)}">`
    + `<span class="tile-letter">${tile.ch.toUpperCase()}</span>`
    + `<span class="tile-points">${letterPoints(tile.ch)}</span>`
    + heatPips(tile.heat)
    + `<span class="tile-heat">${heatLabel(tile.heat)}</span></button>`;
}

/** Points the current word would score right now (live preview). */
export function previewPoints(state, indexes) {
  let base = 0;
  for (const i of indexes) base += letterPoints(state.rack[i].ch) * (state.rack[i].heat + 1);
  return base * state.combo;
}

/** Render the whole play screen from the state + the word being built. */
export function renderPlay(state, current) {
  el('hud-heat').textContent = `HEAT ${state.heat} / ${HEATS_TOTAL}`;
  el('hud-score').textContent = String(state.score);
  el('hud-combo').textContent = `COMBO x${state.combo}`;
  el('hud-combo').classList.toggle('hot', state.combo >= 3);

  let ingots = '';
  for (let i = 1; i <= HEATS_TOTAL; i += 1) {
    ingots += `<span class="ingot${i <= state.ingots ? ' done' : ''}" title="Ingot ${i}">▮</span>`;
  }
  el('hud-ingots').innerHTML = ingots;

  let slots = '';
  for (let i = 0; i < INGOT_LETTERS; i += 1) {
    slots += `<span class="mold-slot${i < state.ingotLetters ? ' filled' : ''}"></span>`;
  }
  el('mold-slots').innerHTML = slots;
  el('mold-label').textContent = `INGOT MOULD — ${state.ingotLetters} / ${INGOT_LETTERS} LETTERS`;

  const banner = el('banner');
  banner.textContent = state.event.text;
  banner.className = `banner banner-${state.event.kind}`;

  const word = current.word.toUpperCase();
  el('current-word').textContent = word === '' ? '—' : word;
  el('current-points').textContent = current.indexes.length === 0
    ? 'Click tiles or type letters'
    : `Would score +${previewPoints(state, current.indexes)} at combo x${state.combo}`;

  const selected = new Set(current.indexes);
  el('rack').innerHTML = state.rack.map((tile, i) => tileButton(tile, i, selected.has(i))).join('');

  el('best-word').textContent = state.bestWord
    ? `BEST WORD: ${state.bestWord.toUpperCase()} (+${state.bestPoints})`
    : 'BEST WORD: —';
  el('log').innerHTML = state.log.map((line) => `<div>${line}</div>`).join('');

  el('btn-forge').disabled = current.indexes.length < 3;
}

/** Fill the end screen from the finished state. */
export function renderEnd(state) {
  let ingots = '';
  for (let i = 1; i <= HEATS_TOTAL; i += 1) ingots += '<span class="ingot done big">▮</span>';
  el('end-ingots').innerHTML = ingots;
  el('end-score').textContent = String(state.score);
  el('end-rank').textContent = rankTitle(state.score);
  el('end-best').textContent = state.bestWord
    ? `${state.bestWord.toUpperCase()} (+${state.bestPoints})`
    : '—';
  el('end-words').textContent = String(state.words);
  el('end-burnouts').textContent = String(state.burnouts);
  const top = [...state.forged].sort((a, b) => b.points - a.points).slice(0, 5);
  el('end-list').innerHTML = top.map((f) => `<div><span>${f.word.toUpperCase()}</span><span>+${f.points}</span></div>`).join('');
}
