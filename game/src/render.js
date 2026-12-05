// render.js — every screen the guild hall can show, drawn from campaign
// state and nothing else. Buttons and tiles carry data-action / data-tile
// attributes; main.js owns the wiring, this file owns the words and layout.
//
// The screens: title (the wager + how to play), board (the three patrons
// and the stars they have paid), play (one commission at the anvil),
// reckoning (the whole sitting, judged).

import { COMMISSIONS, FULL_RACK_BONUS, ORDER_BONUS } from './orders.js';
import { HEAT_MULT, HEAT_NAMES } from './heats.js';
import { LETTER_VALUES } from './tiles.js';

const starRow = (n) => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);

function tileHtml(tile, selected) {
  const mult = HEAT_MULT[tile.heat];
  const pips = '●'.repeat(tile.heat + 1);
  return `<button class="tile heat-${tile.heat}${selected ? ' laid' : ''}" data-action="tile" data-tile="${tile.id}">
    <span class="tile-letter">${tile.letter}</span>
    <span class="tile-value">${LETTER_VALUES[tile.letter]}</span>
    <span class="tile-heat">${HEAT_NAMES[tile.heat]} x${mult} ${pips}</span>
  </button>`;
}

function mouldHtml(heat) {
  const cells = [];
  for (let i = 0; i < heat.commission.mould; i++) {
    cells.push(`<span class="mould-cell${i < heat.mouldFilled ? ' full' : ''}"></span>`);
  }
  return `<div class="mould"><div class="mould-label">MOULD — ${heat.commission.item}: ${heat.mouldFilled}/${heat.commission.mould} letters poured</div><div class="mould-cells">${cells.join('')}</div></div>`;
}

function ordersHtml(heat) {
  const rows = heat.commission.orders.map((order) => {
    const done = heat.ordersDone.has(order.id);
    return `<li class="${done ? 'met' : ''}">${done ? '✔' : '○'} ${order.label} <em>(+${ORDER_BONUS})</em></li>`;
  });
  return `<div class="orders"><div class="orders-label">SIDE ORDERS</div><ul>${rows.join('')}</ul></div>`;
}

function bannerHtml(heat) {
  const r = heat.lastResult;
  if (!r) return '<div class="banner idle">Lay tiles on the blocks, then strike FORGE.</div>';
  if (!r.ok) return `<div class="banner bad">${r.reason}</div>`;
  let line = `<strong>"${r.word}" +${r.gained}</strong>`;
  if (r.spentWholeRack) line += ` — the whole rack spent, MASTERSTROKE +${FULL_RACK_BONUS} folded in.`;
  if (r.burnedLetters.length) {
    line += ` And tiles BURNED OUT (${r.burnedLetters.join(', ')})! Cold strangers take their places.`;
  }
  if (r.metNow.length) line += ` Side order met (+${ORDER_BONUS} each).`;
  if (r.mouldDone) line += ' <strong>The mould is full — the patron is called.</strong>';
  return `<div class="banner good">${line}</div>`;
}

export function renderTitle() {
  return `<section class="screen title-screen">
    <div class="kicker">THE GUILD OF LETTER-SMITHS PRESENTS</div>
    <h1>WORD FORGE</h1>
    <h2>GUILD COMMISSIONS</h2>
    <p class="wager">Three patrons. Three moulds. One rack of seven letters that heats up every time you spend it.<br>
    <strong>How hot dare you play a letter before it burns out of your rack?</strong></p>
    <div class="howto">
      <div><b>1 · FORGE</b><br>Spell words of 3+ letters from your rack. Every letter scores its value times its heat.</div>
      <div><b>2 · HEAT</b><br>Cold x1 → Warm x2 → Hot x3. A tile played at full heat pays x3 — then BURNS OUT and a cold stranger replaces it.</div>
      <div><b>3 · DELIVER</b><br>Pour letters into the patron's mould to finish the commission. Clear side orders for +${ORDER_BONUS} each; earn up to 9 stars.</div>
    </div>
    <p class="inventory">3 patrons · moulds of 12, 12 and 14 letters · 6 side orders · a word-hoard of 1,000+ words</p>
    <button class="big-btn" data-action="to-board">TAKE THE COMMISSIONS</button>
    <p class="controls-line">Play with mouse or keyboard: type letters · Enter = forge · Backspace = lift a tile · S = shuffle · N = new rack</p>
  </section>`;
}

export function renderBoard(campaign) {
  const cards = COMMISSIONS.map((c, i) => {
    const done = campaign.done[i];
    const next = !done && i === campaign.index;
    return `<div class="patron-card${done ? ' done' : ''}${next ? ' next' : ''}">
      <div class="patron-name">${i + 1}. ${c.patron}</div>
      <div class="patron-item">wants ${c.item}</div>
      <div class="patron-quote">"${c.quote}"</div>
      <div class="patron-meta">Mould ${c.mould} letters · star score ${c.starScore} · ${done ? `paid ${starRow(campaign.starsByCommission[i])}` : next ? 'AT THE ANVIL NEXT' : 'waiting'}</div>
    </div>`;
  }).join('');
  const last = campaign.allDone;
  return `<section class="screen board-screen">
    <h2>THE COMMISSION BOARD</h2>
    <p class="board-line">Campaign score so far: <strong>${campaign.totalScore}</strong> · Stars on the board: <strong>${campaign.starsTotal}/9</strong></p>
    ${cards}
    <button class="big-btn" data-action="${last ? 'to-reckoning' : 'begin'}">${last ? 'FACE THE RECKONING' : `BEGIN: ${campaign.commission.patron.toUpperCase()}`}</button>
  </section>`;
}

export function renderPlay(campaign) {
  const heat = campaign.heat;
  const c = heat.commission;
  const preview = heat.preview();
  const blocks = heat.current.length
    ? heat.current.map((id) => {
        const t = heat.tileById(id);
        return `<span class="block-tile heat-${t.heat}">${t.letter}<small>${LETTER_VALUES[t.letter]}x${HEAT_MULT[t.heat]}</small></span>`;
      }).join('')
    : '<span class="blocks-empty">— the blocks are empty —</span>';
  const rack = heat.rack.map((t) => tileHtml(t, heat.current.includes(t.id))).join('');
  return `<section class="screen play-screen">
    <header class="play-head">
      <div><strong>${c.patron}</strong> — ${c.item}</div>
      <div>Commission score <strong>${heat.score}</strong> · Campaign <strong>${campaign.totalScore + heat.score}</strong></div>
    </header>
    <p class="play-quote">"${c.quote}"</p>
    ${mouldHtml(heat)}
    ${ordersHtml(heat)}
    ${bannerHtml(heat)}
    <div class="blocks">${blocks}</div>
    <div class="preview">${preview.word ? `On the blocks: <strong>${preview.word}</strong> — ${preview.legal ? `worth ${preview.gained}` : preview.word.length >= 3 ? 'not in the word-hoard' : 'too short'}` : 'Type or tap tiles to build a word.'}</div>
    <div class="rack">${rack}</div>
    <div class="actions">
      <button class="forge-btn" data-action="forge">FORGE (Enter)</button>
      <button data-action="clear">Clear</button>
      <button data-action="shuffle">Shuffle (S)</button>
      <button data-action="newrack">New rack (N)</button>
      ${heat.finished ? '<button class="big-btn" data-action="bank">DELIVER THE COMMISSION</button>' : ''}
    </div>
  </section>`;
}

export function renderReckoning(campaign) {
  const rows = COMMISSIONS.map((c, i) =>
    `<div class="reckon-row"><span>${c.patron}</span><span>${starRow(campaign.starsByCommission[i])}</span></div>`).join('');
  return `<section class="screen reckoning-screen">
    <h2>THE RECKONING</h2>
    <div class="final-score">${campaign.totalScore}</div>
    <div class="final-title">${campaign.title}</div>
    ${rows}
    <p class="reckon-line">Best word of the sitting: <strong>${campaign.bestWord.word || '—'} (+${campaign.bestWord.gained})</strong><br>
    Tiles burned out along the way: <strong>${campaign.totalBurned}</strong> · Stars: <strong>${campaign.starsTotal}/9</strong></p>
    <button class="big-btn" data-action="again">WORK ANOTHER SITTING</button>
  </section>`;
}

export function render(app, campaign) {
  if (campaign.screen === 'title') app.innerHTML = renderTitle();
  else if (campaign.screen === 'board') app.innerHTML = renderBoard(campaign);
  else if (campaign.screen === 'play') app.innerHTML = renderPlay(campaign);
  else app.innerHTML = renderReckoning(campaign);
}
