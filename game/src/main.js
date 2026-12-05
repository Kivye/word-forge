// main.js — the wiring: which campaign is on the table, which clicks and
// keys move it, and when the hall gets redrawn. All rules live in heats.js
// and campaign.js; this file only carries the player's hands to them.

import { Campaign } from './campaign.js';
import { render } from './render.js';
import { stageScene } from './shots.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));

let campaign;
if (shotName) {
  campaign = stageScene(shotName, Number.isInteger(seedParam) && seedParam > 0 ? seedParam : 7);
} else {
  const seed = Number.isInteger(seedParam) && seedParam > 0
    ? seedParam
    : (Date.now() % 900000) + 1;
  campaign = new Campaign(seed);
}

function draw() {
  render(app, campaign);
}

function doForge() {
  const heat = campaign.heat;
  if (!heat) return;
  heat.forge();
  draw();
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  const heat = campaign.heat;
  switch (action) {
    case 'to-board':
      campaign.screen = 'board';
      break;
    case 'begin':
      campaign.beginCommission();
      break;
    case 'tile':
      if (heat) heat.toggleTile(Number(el.dataset.tile));
      break;
    case 'forge':
      doForge();
      return; // doForge already drew
    case 'clear':
      if (heat) heat.clearWord();
      break;
    case 'shuffle':
      if (heat) heat.shuffleRack();
      break;
    case 'newrack':
      if (heat) heat.newRack();
      break;
    case 'bank':
      campaign.bankCommission();
      break;
    case 'to-reckoning':
      campaign.screen = 'reckoning';
      break;
    case 'again':
      campaign = new Campaign((Date.now() % 900000) + 1);
      campaign.screen = 'board';
      break;
    default:
      return;
  }
  draw();
});

document.addEventListener('keydown', (event) => {
  if (campaign.screen !== 'play' || !campaign.heat) return;
  const heat = campaign.heat;
  const key = event.key;
  if (key === 'Enter') {
    event.preventDefault();
    if (heat.finished) campaign.bankCommission();
    else heat.forge();
  } else if (key === 'Backspace') {
    event.preventDefault();
    heat.backspace();
  } else if (key === 'Escape') {
    heat.clearWord();
  } else if (key === 's' || key === 'S') {
    heat.shuffleRack();
  } else if (key === 'n' || key === 'N') {
    heat.newRack();
  } else if (/^[a-zA-Z]$/.test(key)) {
    heat.typeLetter(key.toUpperCase());
  } else {
    return;
  }
  draw();
});

draw();
