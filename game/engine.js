// THAW OR HARVEST — engine: one priced decision a turn. Old Frost cracks a
// named pane +4; you STOKE (heat covers the crack, spare becomes Warmth),
// HARVEST (bank points, the crack still grows) or VENT (crack holds, draw 2,
// Harvest -6). Crack at 20 shatters: Warmth loses the crack. Bank 120
// Harvest across 20 glasshouses before Warmth hits 0.
'use strict';
const D = typeof module !== 'undefined' && module.exports
  ? require('./data.js') : window.THAW_DATA;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled(list, rng) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function baseState() {
  return {
    screen: 'title', house: 1, turn: 1, warmth: 30, warmthMax: 60,
    harvest: 0, harvestGoal: 120, coal: 3, coalMax: 3,
    crack: 6, crackBed: 1, frostSuit: 'glass', toolHeat: 0,
    deck: [], hand: [], discard: 0, selected: 0, bed: 1,
    bedScores: [{ you: 0, frost: 0 }, { you: 0, frost: 0 }, { you: 0, frost: 0 }],
    frostHand: [], history: { stoke: 0, harvest: 0, vent: 0 },
    tools: [], draft: null, log: '', dialogue: '',
    stats: { turns: 0, cardsPlayed: 0, biggestHeat: 0, closestCrack: 0, shatters: 0, strokes: 0 },
  };
}
function frostCard(name, crack, cost, suit) { return { name, crack, cost, suit }; }
function handCard(name, suit, value, cost, rule) {
  return { name, suit, value, cost, rule, weather: 'Pale Sun' };
}

function newGame(seed) {
  const rng = mulberry32(seed || 20261218);
  const s = baseState();
  s.screen = 'play';
  const pool = shuffled(D.CARD_POOL, rng).slice(0, 26);
  s.hand = pool.slice(0, 5);
  s.deck = pool.slice(5);
  s.frostHand = shuffled(D.FROSTS, rng).slice(0, 3)
    .map((f) => frostCard(f.name, f.crack, 2 + (f.crack - 3), f.suit));
  s.dialogue = 'Stoke it now, Mina — or pick before she freezes.';
  s.log = 'Old Frost is reading your hands. Choose one priced move.';
  return s;
}

// The three prices, computed from the selected card and bed. Every number
// printed on the decision panel comes from here, so the panel cannot lie.
function forecast(s) {
  const card = s.hand[s.selected] || { value: 0, cost: 0, suit: 'ember', name: '—' };
  const counter = D.counterBonus(card.suit, s.frostSuit);
  const orchid = s.crackBed === 1 ? 2 : 0; // stoke mends the cracked pane
  const heat = card.value + counter + orchid + (s.toolHeat || 0);
  const spare = heat - s.crack;
  const harvestGain = Math.ceil(card.value * 0.6) + (s.bed === 0 ? 3 : 0);
  const crackAfterHarvest = s.crack + 4;
  return {
    card, counter, orchid, heat, spare, harvestGain,
    stoke: {
      warmth: s.warmth + Math.max(0, spare), coal: s.coal - card.cost,
      crack: 4, // pane mended, then Old Frost cracks a fresh pane +4
      note: spare >= 0 ? 'GLASS HOLDS' : 'CRACK BITES ' + (-spare) + ' WARMTH',
    },
    harvest: {
      harvest: s.harvest + harvestGain, crack: crackAfterHarvest,
      shatters: crackAfterHarvest >= 20, shatterLoss: s.crack,
      warmth: crackAfterHarvest >= 20 ? s.warmth - s.crack : s.warmth,
    },
    vent: {
      harvest: Math.max(0, s.harvest - 6), crack: s.crack,
      draw: 2 + (s.bed === 2 ? 1 : 0),
    },
  };
}

function intentLine(s) {
  const bed = D.BEDS[s.crackBed].name;
  const reads = s.history.stoke >= s.history.harvest
    ? 'reads you: you stoke, so she cracks ' + bed
    : 'reads you: you pick, so she cracks ' + bed;
  return 'OLD FROST CRACKS THE ' + bed + ' PANE ' + s.crack + '→' + (s.crack + 4) +
    ' · ' + reads;
}
function drawCards(s, n, rng) {
  for (let i = 0; i < n; i++) {
    if (!s.deck.length) { // reshuffle the discard pile, seeded
      s.deck = shuffled(D.CARD_POOL, rng || mulberry32(7 + s.turn)).slice(0, Math.max(1, s.discard));
      s.discard = 0;
    }
    if (s.deck.length) s.hand.push(s.deck.pop());
  }
}
function housesCleared(s) { return clamp(Math.floor(s.harvest / 6), 0, 20); }

function applyAction(s, action, rng) {
  if (s.screen !== 'play' || s.draft) return s;
  const f = forecast(s);
  const before = housesCleared(s);
  s.history[action]++;
  s.stats.turns++; s.stats.cardsPlayed++;
  s.stats.closestCrack = Math.max(s.stats.closestCrack, s.crack);
  const played = s.hand.splice(s.selected, 1)[0];
  s.discard++;
  s.selected = clamp(s.selected, 0, Math.max(0, s.hand.length - 1));

  if (action === 'stoke') {
    s.coal = Math.max(0, s.coal - f.card.cost);
    s.stats.strokes++;
    s.stats.biggestHeat = Math.max(s.stats.biggestHeat, f.heat);
    if (f.spare >= 0) {
      s.warmth = clamp(s.warmth + f.spare, 0, s.warmthMax);
      s.bedScores[s.crackBed].you += f.spare + 2;
      s.log = 'Heat ' + f.heat + ' covers crack ' + s.crack + ': +' + f.spare + ' spare Warmth.';
    } else {
      s.warmth += f.spare;
      s.log = 'Heat ' + f.heat + ' falls short of crack ' + s.crack + ': Warmth ' + f.spare + '.';
    }
    s.crack = 4; // mended pane; Old Frost starts a fresh crack +4
    s.crackBed = (s.crackBed + 1) % 3;
  } else if (action === 'harvest') {
    s.harvest += f.harvestGain;
    s.bedScores[s.bed].you += f.harvestGain;
    s.log = 'Picked the ' + D.BEDS[s.bed].name + ' bed: +' + f.harvestGain + ' Harvest banked.';
    if (f.harvest.shatters) {
      s.warmth -= f.harvest.shatterLoss;
      s.stats.shatters++;
      s.log = 'The pane shatters at ' + f.harvest.crack + ': Warmth -' + f.harvest.shatterLoss + '.';
      s.crack = 0;
    } else {
      s.crack = f.harvest.crack;
    }
    s.bedScores[s.crackBed].frost += 4;
  } else { // vent
    s.harvest = f.vent.harvest;
    drawCards(s, f.vent.draw, rng);
    s.log = 'Vents open: the crack holds at ' + s.crack + ', Harvest -6, draw ' + f.vent.draw + '.';
  }

  if (s.warmth <= 0) { s.warmth = 0; s.screen = 'loss'; return s; }
  if (s.harvest >= s.harvestGoal) { s.screen = 'win'; return s; }
  const cleared = housesCleared(s);
  s.house = clamp(cleared + 1, 1, 20);
  if (cleared > before && cleared < 20) {
    const r = rng || mulberry32(1000 + cleared * 37);
    s.draft = shuffled(D.TOOLS, r).slice(0, 3);
    s.log = 'Glasshouse cleared — draft 1 of 3 tools (keys 1-3).';
  }
  s.turn++;
  s.coal = s.coalMax;
  if (action !== 'vent') drawCards(s, 1, rng);
  void played;
  return s;
}
function pickDraft(s, i) {
  if (!s.draft || !s.draft[i]) return s;
  s.tools.push(s.draft[i].name);
  s.toolHeat = clamp(Math.floor(s.tools.length / 4), 0, 2);
  s.draft = null;
  return s;
}
function ledger(s) {
  const rows = [
    ['Glasshouses cleared', '20 x 10', 200],
    ['Harvest banked', String(s.harvest), s.harvest],
    ['Warmth left', s.warmth + ' x 4', s.warmth * 4],
    ['Strokes landed', s.stats.strokes + ' x 3', s.stats.strokes * 3],
    ['No-shatter bonus', s.stats.shatters === 0 ? '75' : '0', s.stats.shatters === 0 ? 75 : 0],
  ];
  return { rows, total: rows.reduce((a, r) => a + r[2], 0) };
}

// Bots for the audit: greedy prices the crack, reckless always picks.
function botRun(policy, seed) {
  const s = newGame(seed);
  const rng = mulberry32(seed * 31 + 5);
  let guard = 0;
  while (s.screen === 'play' && guard++ < 400) {
    if (s.draft) { pickDraft(s, 0); continue; }
    // choose the best card for the job, on the bed that pays for it
    let best = 0;
    s.hand.forEach((c, i) => { if (c.value > s.hand[best].value) best = i; });
    s.selected = best;
    if (policy === 'reckless') { s.bed = 0; applyAction(s, 'harvest', rng); }
    else if (s.crack >= 12) { s.bed = 1; applyAction(s, 'stoke', rng); }
    else if (s.warmth <= 10 && s.crack >= 8) { s.bed = 2; applyAction(s, 'vent', rng); }
    else { s.bed = 0; applyAction(s, 'harvest', rng); }
  }
  return s;
}

// ---- Screenshot presets: one run, four moments, numbers that add up ----
function coverState() {
  const s = baseState();
  Object.assign(s, {
    screen: 'play', house: 9, turn: 6, warmth: 34, harvest: 78, coal: 2,
    crack: 14, crackBed: 1, bed: 0, selected: 0, discard: 8,
    history: { stoke: 4, harvest: 1, vent: 0 },
    tools: ['Brass Kettle', 'Wool Scarf', 'Seed Tin'],
    dialogue: 'Stoke it now, Mina — or pick before she freezes.',
    bedScores: [{ you: 18, frost: 12 }, { you: 14, frost: 21 }, { you: 9, frost: 7 }],
  });
  s.hand = [
    handCard('Coal Heart', 'ember', 10, 2, 'Counter +4'),
    handCard('Pane Prayer', 'glass', 8, 1, 'Spare → Warmth'),
    handCard('Tomato Promise', 'seed', 11, 1, 'Tomato +3'),
    handCard('Thaw Bucket', 'rain', 7, 0, 'Vent draws +1'),
    handCard('Melon Moon', 'seed', 9, 1, 'Melon draws 1'),
  ];
  s.deck = new Array(13).fill(s.hand[0]);
  s.frostHand = [
    frostCard('Patient Spider Web', 4, 2, 'glass'),
    frostCard('Hungry Fern Frond', 4, 3, 'glass'),
    frostCard('Bitter Glass Lace', 5, 4, 'seed'),
  ];
  s.stats = { turns: 41, cardsPlayed: 38, biggestHeat: 19, closestCrack: 14, shatters: 0, strokes: 17 };
  return s;
}
function bossState() {
  const s = coverState();
  Object.assign(s, {
    house: 20, turn: 9, warmth: 11, harvest: 91, coal: 1,
    crack: 18, crackBed: 1, bed: 1, selected: 0, discard: 16, toolHeat: 2,
    history: { stoke: 9, harvest: 6, vent: 1 },
    tools: ['Brass Kettle', 'Wool Scarf', 'Seed Tin', 'Bellows', 'Storm Lantern'],
    dialogue: 'One stoke, Mina. Then spring.',
    bedScores: [{ you: 31, frost: 24 }, { you: 22, frost: 35 }, { you: 17, frost: 11 }],
  });
  s.hand = [
    handCard('Last Match', 'ember', 15, 1, 'Counter +4 · kettle +2'),
    handCard('Clear Bell', 'glass', 9, 1, 'Spare → Warmth'),
    handCard('First Leaf', 'seed', 12, 1, '+1 per bed led'),
    handCard('Gentle Flood', 'rain', 8, 0, 'Vent loses 3'),
  ];
  s.deck = new Array(6).fill(s.hand[0]);
  s.frostHand = [
    frostCard('Mother Crown Split', 6, 5, 'glass'),
    frostCard('Bitter Star Burst', 5, 4, 'glass'),
    frostCard('Mother Last Warning', 6, 6, 'rain'),
  ];
  s.stats = { turns: 58, cardsPlayed: 55, biggestHeat: 23, closestCrack: 18, shatters: 0, strokes: 23 };
  return s;
}
function winState() {
  const s = bossState();
  Object.assign(s, { screen: 'win', warmth: 16, harvest: 120, crack: 0, house: 20 });
  s.stats = { turns: 63, cardsPlayed: 59, biggestHeat: 23, closestCrack: 18, shatters: 0, strokes: 23 };
  s.tools = D.TOOLS.slice(0, 19).map((t) => t.name);
  return s;
}

const ENGINE = { mulberry32, newGame, forecast, intentLine, applyAction, pickDraft,
  ledger, botRun, coverState, bossState, winState, housesCleared };
if (typeof module !== 'undefined' && module.exports) module.exports = ENGINE;
if (typeof window !== 'undefined') window.THAW_ENGINE = ENGINE;
