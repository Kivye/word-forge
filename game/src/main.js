// Wires WORD FORGE together: input (mouse + keyboard), screens, and the
// forge state. The game is turn-based: click tiles or type letters to build
// a word, Enter forges it. No timer, no network, nothing leaves the page.
import { newGame, submitWord, newRack, shuffleRack } from './forge.js';
import { makeRng } from './random.js';
import {
  renderPlay, renderEnd, showScreen,
  SCREEN_TITLE, SCREEN_PLAY, SCREEN_END, SCREEN_HELP,
} from './render.js';
import { stageShot } from './shots.js';

let state = null;
let current = { word: '', indexes: [] };
let screenBeforeHelp = SCREEN_TITLE;
let screenNow = SCREEN_TITLE;

function params() {
  return new URLSearchParams(window.location.search);
}

/** Rebuild the current word from its tile indexes. */
function refreshCurrent() {
  current.word = current.indexes.map((i) => state.rack[i].ch).join('');
}

/** Redraw the play screen. */
function draw() {
  refreshCurrent();
  renderPlay(state, current);
}

/** Forge the word on the table, then redraw (or show the end screen). */
function forge() {
  if (current.indexes.length < 3 || state.over) return;
  const result = submitWord(state, current.word, [...current.indexes]);
  current = { word: '', indexes: [] };
  if (result.gameOver) {
    renderEnd(state);
    const endEvent = document.getElementById('end-event');
    if (endEvent) endEvent.textContent = state.event.text;
    showScreen(SCREEN_END);
    screenNow = SCREEN_END;
  } else {
    draw();
  }
}

/** Add a rack tile to the word being built. */
function pickTile(index) {
  if (screenNow !== SCREEN_PLAY || state.over) return;
  const at = current.indexes.indexOf(index);
  if (at !== -1) current.indexes.splice(at, 1);
  else current.indexes.push(index);
  draw();
}

/** Type a letter: use the first free tile carrying it. */
function typeLetter(ch) {
  if (screenNow !== SCREEN_PLAY || state.over) return;
  for (let i = 0; i < state.rack.length; i += 1) {
    if (state.rack[i].ch === ch && !current.indexes.includes(i)) {
      current.indexes.push(i);
      draw();
      return;
    }
  }
}

function startGame() {
  const seed = Math.floor(Math.random() * 100000);
  state = newGame(makeRng(seed), seed);
  current = { word: '', indexes: [] };
  draw();
  showScreen(SCREEN_PLAY);
  screenNow = SCREEN_PLAY;
}

function openHelp() {
  screenBeforeHelp = screenNow;
  showScreen(SCREEN_HELP);
  screenNow = SCREEN_HELP;
}

function closeHelp() {
  showScreen(screenBeforeHelp);
  screenNow = screenBeforeHelp;
}

function wire(id, fn) {
  const node = document.getElementById(id);
  if (node) node.addEventListener('click', fn);
}

wire('btn-start', startGame);
wire('btn-play-again', startGame);
wire('btn-forge', forge);
wire('btn-clear', () => { current = { word: '', indexes: [] }; draw(); });
wire('btn-shuffle', () => { shuffleRack(state); draw(); });
wire('btn-newrack', () => { newRack(state); current = { word: '', indexes: [] }; draw(); });
wire('btn-help', openHelp);
wire('btn-help-close', closeHelp);
wire('btn-help-title', openHelp);

document.getElementById('rack').addEventListener('click', (event) => {
  const button = event.target.closest('[data-index]');
  if (button) pickTile(Number(button.dataset.index));
});

document.addEventListener('keydown', (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const key = event.key;
  if (screenNow === SCREEN_HELP) {
    if (key === 'Escape' || key === 'h' || key === 'H' || key === '?') closeHelp();
    return;
  }
  if (screenNow === SCREEN_TITLE) {
    if (key === 'Enter' || key === ' ') startGame();
    if (key === 'h' || key === 'H' || key === '?') openHelp();
    return;
  }
  if (screenNow === SCREEN_END) {
    if (key === 'Enter' || key === ' ') startGame();
    return;
  }
  if (/^[a-zA-Z]$/.test(key)) typeLetter(key.toLowerCase());
  else if (key === 'Enter') forge();
  else if (key === 'Backspace') { current.indexes.pop(); draw(); }
  else if (key === 'Escape') { current = { word: '', indexes: [] }; draw(); }
  else if (key === 's' || key === 'S') { shuffleRack(state); draw(); }
  else if (key === 'n' || key === 'N') { newRack(state); current = { word: '', indexes: [] }; draw(); }
  else if (key === 'h' || key === 'H' || key === '?') openHelp();
});

// Boot: a ?shot= scene stages a deterministic frame for screenshots;
// otherwise a fresh game waits on the title screen.
const shot = params().get('shot');
const seedParam = Number(params().get('seed') ?? '7');
if (shot) {
  const staged = stageShot(shot, Number.isInteger(seedParam) ? seedParam : 7);
  state = staged.state;
  current = staged.current;
  if (staged.screen === SCREEN_END) {
    renderEnd(state);
    const endEvent = document.getElementById('end-event');
    if (endEvent) endEvent.textContent = state.event.text;
  } else if (staged.screen === SCREEN_PLAY) {
    draw();
  }
  showScreen(staged.screen);
  screenNow = staged.screen;
} else {
  const seed = Math.floor(Math.random() * 100000);
  state = newGame(makeRng(seed), seed);
  showScreen(SCREEN_TITLE);
  screenNow = SCREEN_TITLE;
}
