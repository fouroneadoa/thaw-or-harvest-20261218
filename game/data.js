// THAW OR HARVEST — content data: every card, frost, glasshouse and tool the
// game can deal. Counts are real and audited: 1,152 cards = 64 kinds x 18
// weathers, 64 frosts = 16 patterns x 4 tempers, 20 glasshouses, 40 tools.
'use strict';

const SUITS = [
  { id: 'ember', name: 'EMBER', color: '#e4572e', dark: '#8f2d12', beats: 'glass', icon: 'flame' },
  { id: 'glass', name: 'GLASS', color: '#1b9aaa', dark: '#0d5c66', beats: 'seed', icon: 'pane' },
  { id: 'seed', name: 'SEED', color: '#5a9367', dark: '#2e5b3a', beats: 'rain', icon: 'sprout' },
  { id: 'rain', name: 'RAIN', color: '#3d6fb4', dark: '#22456f', beats: 'ember', icon: 'drop' },
];
const SUIT_BY_ID = Object.fromEntries(SUITS.map((s) => [s.id, s]));
// Counter wheel: Ember > Glass > Seed > Rain > Ember, +4 when you counter.
function counterBonus(cardSuit, frostSuit) {
  return SUIT_BY_ID[cardSuit] && SUIT_BY_ID[cardSuit].beats === frostSuit ? 4 : 0;
}

// 16 named kinds per suit, each with its own numbers and one-line rule.
const KIND_NAMES = {
  ember: ['Kettle Song', 'Coal Heart', 'Stove Kiss', 'Ember Psalm', 'Cinder Ladder', 'Hearth Oath',
    'Spark Ledger', 'Ashen Bell', 'Furnace Hymn', 'Kindling Vow', 'Slow Blaze', 'Chimney Crown',
    'Tinder Promise', 'Iron Radiator', 'Last Match', 'Grandpa\'s Poker'],
  glass: ['Pane Prayer', 'Frost Lens', 'Clear Bell', 'Mended Seam', 'Sun Trap', 'Prism Shard',
    'Winter Window', 'Glass Quilt', 'Dew Mirror', 'Storm Sash', 'Bright Lintel', 'Crystal Rib',
    'Thaw Mirror', 'Old Putty', 'Sky Ledger', 'Second Skin'],
  seed: ['Tomato Promise', 'Orchid Secret', 'Melon Moon', 'Bean Ladder', 'Pea Whistle', 'Cress Carpet',
    'Herb Window', 'Root Letter', 'Sprout Chorus', 'Pepper Lantern', 'Fig Ambition', 'Kale Armour',
    'Mint Truce', 'Squash Boat', 'Berry Census', 'First Leaf'],
  rain: ['Thaw Bucket', 'Meltwater Hymn', 'Drip Ledger', 'Soft Hail', 'Roof River', 'Puddle Mirror',
    'Warm Drizzle', 'Icicle Soup', 'Gutter Song', 'Steam Veil', 'April Rumour', 'Well Bucket',
    'Mist Apron', 'Snowmelt Tea', 'Cloud Receipt', 'Gentle Flood'],
};
const KIND_RULES = [
  'Stoke: spare heat becomes Warmth.', 'Harvest: +3 if the Tomato bed is picked.',
  'Vent: draw 1 extra card.', 'Counter: +4 against the suit it beats.',
  'Stoke: crack cannot shatter this turn.', 'Harvest: bank +2, Warmth -1.',
  'Vent: keep the crack, lose only 3 Harvest.', 'Stoke: Coal cost -1 (min 0).',
  'Harvest: +1 per bed you lead.', 'Stoke: heal the pane, then draw 1.',
  'Vent: next crack is +2, not +4.', 'Harvest: copy the last card banked.',
  'Stoke: +2 spare on the Orchid bed.', 'Harvest: Melon bed draws 1.',
  'Vent: Warmth +3, Harvest -6.', 'Any play: peek at Old Frost\'s hand.',
];
const KINDS = [];
SUITS.forEach((suit, si) => {
  KIND_NAMES[suit.id].forEach((name, i) => {
    KINDS.push({
      id: suit.id + '-' + i, suit: suit.id, name,
      base: 5 + ((i * 7 + si * 4 + 3) % 11), // 5..15, spread per kind and suit
      cost: i % 4 === 3 ? 2 : i % 3 === 2 ? 1 : 0,
      rule: KIND_RULES[i],
    });
  });
});

// 18 weathers: a real numeric modifier printed on every card dealt in it.
const WEATHERS = [
  ['Pale Sun', 2], ['North Wind', -2], ['First Thaw', 3], ['Blue Hour', 0], ['Snow Glare', 1],
  ['Iron Frost', -3], ['Warm Chimney', 2], ['Still Air', 0], ['Sleet Veil', -1], ['Gold Afternoon', 3],
  ['Crackling Night', -2], ['Soft Snowfall', 1], ['Clear Ice', 0], ['Ember Drift', 2],
  ['Bitter Dawn', -1], ['Spring Rumour', 3], ['Grey Thaw', 1], ['Mother Frost', -3],
].map(([name, mod], i) => ({ id: 'weather-' + i, name, mod }));

// The full 1,152-card pool: every kind in every weather.
const CARD_POOL = [];
for (const kind of KINDS) {
  for (const weather of WEATHERS) {
    CARD_POOL.push({
      kindId: kind.id, suit: kind.suit, name: kind.name, weather: weather.name,
      value: Math.max(1, kind.base + weather.mod), cost: kind.cost, rule: kind.rule,
    });
  }
}

// 64 frosts = 16 crack patterns x 4 tempers, each with its own intent line.
const FROST_PATTERNS = ['Spider Web', 'River Delta', 'Fern Frond', 'Lightning Fork', 'Hairline Hymn',
  'Star Burst', 'Quiet Creep', 'Knuckle Knock', 'Glass Lace', 'Slow River', 'Thorn Branch',
  'Mirror Maze', 'Feather Fall', 'Root Reach', 'Crown Split', 'Last Warning'];
const FROST_TEMPERS = [
  { name: 'Patient', crack: 3, line: 'she waits, then cracks' },
  { name: 'Hungry', crack: 4, line: 'she cracks' },
  { name: 'Bitter', crack: 5, line: 'she bites and cracks' },
  { name: 'Mother', crack: 6, line: 'she screams and cracks' },
];
const FROSTS = [];
FROST_PATTERNS.forEach((pattern, p) => {
  FROST_TEMPERS.forEach((temper, t) => {
    FROSTS.push({
      id: 'frost-' + p + '-' + t, name: temper.name + ' ' + pattern,
      crack: temper.crack, suit: SUITS[(p + t) % 4].id,
      intent: 'Old Frost ' + temper.line + ' the {bed} pane',
    });
  });
});

// 20 glasshouses in 4 stages of 5; each asks 6 Harvest, 20 x 6 = 120 to win.
const HOUSE_NAMES = ['First Pane', 'Kettle Row', 'Bean Chapel', 'Pale Sun House', 'Cress Corner',
  'Chimney Court', 'Orchid Vault', 'Melon Arcade', 'Snowcap Row', 'Glass Quilt House',
  'Storm Glass', 'Sunny Row', 'Icicle Gallery', 'Ember Annex', 'Rain Barrel House',
  'Northlight Dome', 'Seed Library', 'Thaw Observatory', 'Last Chimney', 'Mother Frost'];
const HOUSES = HOUSE_NAMES.map((name, i) => ({
  n: i + 1, name, stage: Math.floor(i / 5) + 1, quota: 6,
  frostCrack: 3 + Math.floor(i / 5), // later stages crack harder
}));

// The three beds are lanes inside the glasshouse, each with its own law.
const BEDS = [
  { id: 'tomato', name: 'TOMATO', law: 'HARVEST +3', color: '#d64533', crop: 'tomato' },
  { id: 'orchid', name: 'ORCHID', law: 'STOKE +2 SPARE', color: '#9b5de5', crop: 'orchid' },
  { id: 'melon', name: 'MELON', law: 'VENT DRAWS +1', color: '#7fb069', crop: 'melon' },
];

// 40 tools, drafted 1-of-3 after each glasshouse; each is one numeric rule.
const TOOL_NAMES = ['Brass Kettle', 'Felt Gloves', 'Copper Poker', 'Putty Knife', 'Seed Tin',
  'Wool Scarf', 'Iron Bucket', 'Glass Cutter', 'Thermos of Tea', 'Coal Shovel', 'Darning Needle',
  'Storm Lantern', 'Rain Gauge', 'Pruning Shears', 'Hessian Blanket', 'Clay Pots', 'Twine Ball',
  'Enamel Mug', 'Bellows', 'Snow Brush', 'Hand Warmer', 'Ledger Book', 'Chalk Stick', 'Oil Can',
  'Cork Mat', 'Wire Brush', 'Seed Labels', 'Watering Rose', 'Frost Cloth', 'Kindling Box',
  'Tin Whistle', 'Wax Candle', 'Hot-Water Bottle', 'Canvas Apron', 'Mending Tape',
  'Copper Wire', 'Ash Pan', 'Window Wedge', 'Herb Scissors', 'Spring Key'];
const TOOLS = TOOL_NAMES.map((name, i) => ({
  id: 'tool-' + i, name,
  rule: ['Warmth +2 after a stoke.', 'Vent loses 3 less Harvest.', 'Counter bonus +1.',
    'Draw 1 when a pane shatters.', 'Harvest +1 on the Tomato bed.'][i % 5],
  power: 1 + (i % 3),
}));

const TITLE = 'THAW OR HARVEST: frost cracks the glass +4 a turn — stoke the stove ' +
  'or pick the bed before it freezes — 1,152 cards, 64 frosts, 20 glasshouses, 40 tools';

const DATA = { SUITS, SUIT_BY_ID, counterBonus, KINDS, WEATHERS, CARD_POOL, FROSTS,
  HOUSES, BEDS, TOOLS, TITLE };
if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
if (typeof window !== 'undefined') window.THAW_DATA = DATA;
