// orders.js — the guild commission board: who is asking, what they want
// forged, how big the mould is, which side orders pay a bonus, and how many
// points a commission must earn before the guild calls it star work.
// Pure data plus the guild-title ladder; the play state lives in heats.js.

export const ORDER_BONUS = 15; // points paid the moment a side order is met
export const FULL_RACK_BONUS = 25; // a word that spends all seven tiles

export const COMMISSIONS = [
  {
    patron: 'Marta the Miller',
    item: 'a gate hinge for the harvest barn',
    quote: 'The old hinge snapped at dawn. Forge me letters strong enough to hold a harvest.',
    mould: 12,
    warmStart: 0,
    hotStart: 0,
    starScore: 105,
    orders: [
      { id: 'long5', label: 'Forge a word of 5 or more letters' },
      { id: 'clean3', label: 'Forge 3 words without burning a single tile' },
    ],
  },
  {
    patron: 'Captain Ilya of the River Bell',
    item: 'a bell rope that rings true',
    quote: 'The rope frayed in the storm. I need bright letters up there — letters that ring.',
    mould: 12,
    warmStart: 1,
    hotStart: 0,
    starScore: 125,
    orders: [
      { id: 'big30', label: 'Score 30 or more with a single word' },
      { id: 'burn1', label: 'Burn out a tile at full heat and collect its x3' },
    ],
  },
  {
    patron: "Queen Saffron's Winter Court",
    item: 'a crown of letters for the feast',
    quote: 'Nothing dull survives my court. Bring me a crown that blazes.',
    mould: 14,
    warmStart: 0,
    hotStart: 1,
    starScore: 118,
    orders: [
      { id: 'long6', label: 'Forge a word of 6 or more letters' },
      { id: 'pair5', label: 'Forge 2 words of 5 or more letters' },
    ],
  },
];

// The guild ranks its smiths by the stars hung on the board, 0 to 9.
export function guildTitle(stars) {
  if (stars >= 9) return 'MASTER OF THE GUILD';
  if (stars >= 8) return 'GUILD ARTISAN';
  if (stars >= 6) return 'SMITH OF THE HALL';
  if (stars >= 4) return 'JOURNEYMAN SMITH';
  if (stars >= 2) return 'APPRENTICE SMITH';
  return 'BELLOW BOY';
}
