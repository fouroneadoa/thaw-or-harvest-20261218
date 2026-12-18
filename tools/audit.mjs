// One-run audit for THAW OR HARVEST: every number printed on the four
// screenshots is recomputed here from data.js + engine.js. Run after any
// pixel fix: node tools/audit.mjs (exit 1 on the first failed check).
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const D = require('../game/data.js');
const E = require('../game/engine.js');

let failures = 0;
function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? 'PASS' : 'FAIL') + ' ' + name + ' = ' + JSON.stringify(got) +
    (ok ? '' : ' (want ' + JSON.stringify(want) + ')'));
  if (!ok) failures++;
}

// Content counts: the scope multiplication is real data, not title text.
check('kinds 4 suits x 16', D.KINDS.length, 64);
check('weathers', D.WEATHERS.length, 18);
check('card pool 64 x 18', D.CARD_POOL.length, 1152);
check('frosts 16 patterns x 4 tempers', D.FROSTS.length, 64);
check('glasshouses', D.HOUSES.length, 20);
check('house quotas sum to win goal', D.HOUSES.reduce((a, h) => a + h.quota, 0), 120);
check('tools', D.TOOLS.length, 40);
check('unique kind names', new Set(D.KINDS.map((k) => k.name)).size, 64);
check('unique tool names', new Set(D.TOOLS.map((t) => t.name)).size, 40);
check('title length <= 200', D.TITLE.length <= 200, true);
console.log('     title (' + D.TITLE.length + ' chars): ' + D.TITLE);

// Counter wheel: Ember > Glass > Seed > Rain > Ember, +4 each, 0 otherwise.
for (const suit of D.SUITS) {
  check('counter ' + suit.id + ' beats ' + suit.beats, D.counterBonus(suit.id, suit.beats), 4);
}
check('counter non-pair is 0', D.counterBonus('ember', 'seed'), 0);

// Cover frame arithmetic (glasshouse 9, crack 14).
const cover = E.coverState(), cf = E.forecast(cover);
check('cover deck+hand+discard', cover.deck.length + cover.hand.length + cover.discard, 26);
check('cover heat 10+4+2', [cf.card.value, cf.counter, cf.orchid, cf.heat], [10, 4, 2, 16]);
check('cover spare 16-14', cf.spare, 2);
check('cover stoke warmth/coal', [cf.stoke.warmth, cf.stoke.coal], [36, 0]);
check('cover harvest/crack', [cf.harvest.harvest, cf.harvest.crack, cf.harvest.shatters], [87, 18, false]);
check('cover vent harvest/crack/draw', [cf.vent.harvest, cf.vent.crack, cf.vent.draw], [72, 14, 2]);

// Boss frame arithmetic (glasshouse 20, crack 18 + 4 shatters).
const boss = E.bossState(), bf = E.forecast(boss);
check('boss deck+hand+discard', boss.deck.length + boss.hand.length + boss.discard, 26);
check('boss heat 15+4+2+2', [bf.card.value, bf.counter, bf.orchid, boss.toolHeat, bf.heat], [15, 4, 2, 2, 23]);
check('boss spare 23-18', bf.spare, 5);
check('boss stoke warmth', bf.stoke.warmth, 16);
check('boss harvest shatters', [bf.harvest.harvest, bf.harvest.crack, bf.harvest.shatters, bf.harvest.warmth],
  [100, 22, true, -7]);
check('boss vent harvest/crack', [bf.vent.harvest, bf.vent.crack], [85, 18]);

// Win ledger: rows sum to the giant total.
const led = E.ledger(E.winState());
check('ledger rows', led.rows.map((r) => r[2]), [200, 120, 64, 69, 75]);
check('ledger total 200+120+64+69+75', led.total, 528);

// Bots: pricing the crack wins, always picking freezes. Deterministic.
const greedy = E.botRun('greedy', 20261218);
const reckless = E.botRun('reckless', 20261218);
check('greedy bot result', greedy.screen, 'win');
check('reckless bot result', reckless.screen, 'loss');
console.log('     greedy: harvest ' + greedy.harvest + ', warmth ' + greedy.warmth +
  ', turns ' + greedy.stats.turns + ', shatters ' + greedy.stats.shatters);
console.log('     reckless: harvest ' + reckless.harvest + ', warmth ' + reckless.warmth +
  ', turns ' + reckless.stats.turns + ', shatters ' + reckless.stats.shatters);
const again = E.botRun('greedy', 20261218);
check('bot run is deterministic',
  [again.harvest, again.warmth, again.stats.turns],
  [greedy.harvest, greedy.warmth, greedy.stats.turns]);

console.log(failures === 0 ? 'AUDIT PASS — all checks green' : 'AUDIT FAIL — ' + failures + ' check(s)');
process.exit(failures === 0 ? 0 : 1);
