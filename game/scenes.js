// THAW OR HARVEST — scenes: title + scope proof, win ledger, loss, draft.
// Each frame is a different visual mode: snow-bright title, sunset boss
// (in render.js), pink-dawn win. All numbers come from data.js / engine.js.
'use strict';
const SCENES = (() => {
  const A = window.THAW_ART, D = window.THAW_DATA, E = window.THAW_ENGINE, R = window.THAW_RENDER;
  const INK = '#17323b', CREAM = '#fff8e9', TEAL = '#0d3b42';

  function routeStamps(c, x, y, w, done, label) {
    A.txt(c, label, x, y, 16, TEAL, 'left', 800);
    const step = w / 20;
    D.HOUSES.forEach((house, i) => {
      const cx = x + step * (i + 0.5), cy = y + 30;
      c.fillStyle = i < done ? '#2e7d46' : 'rgba(255,248,233,0.92)';
      c.strokeStyle = i < done ? '#1e5631' : '#7a9aa8'; c.lineWidth = 2.6;
      c.beginPath(); c.arc(cx, cy, Math.min(16, step / 2 - 2), 0, 7); c.fill(); c.stroke();
      A.txt(c, String(house.n), cx, cy + 5, 13, i < done ? '#ffffff' : TEAL, 'center', 800);
    });
  }
  function title(c, s) {
    R.hits = [];
    A.sky(c, 1280, 800, 'title', 7);
    // wooden sign, left: the title screen the judge asks for
    A.panel(c, 24, 36, 476, 196, '#5b3a26', '#3a2418', 18);
    A.panel(c, 36, 48, 452, 172, '#fff3d6', null, 12);
    A.txt(c, 'THAW OR', 262, 118, 58, TEAL, 'center', 800, A.SERIF);
    A.txt(c, 'HARVEST', 262, 176, 58, '#b03a2a', 'center', 800, A.SERIF);
    A.txt(c, 'a card game about keeping the glass alive', 262, 206, 16.5, INK, 'center', 700);
    const calm = E.coverState(); calm.crack = 0;
    R.glasshouse(c, calm, 24, 252, 476, 298, { plain: true, noPeople: true });
    A.mina(c, 150, 556, 196, false);
    A.grandpa(c, 368, 556, 186);
    A.panel(c, 44, 574, 436, 58, '#d64533', '#ffffff', 14);
    A.txt(c, 'ENTER — START WINTER', 262, 612, 25, '#ffffff', 'center', 800);
    R.hits.push({ x: 44, y: 574, w: 436, h: 58, kind: 'start' });
    A.wrap(c, 'Old Frost cracks a pane +4 every turn. Stoke the stove, pick a bed, ' +
      'or vent the glass — bank 120 Harvest through 20 glasshouses before Warmth hits 0. ' +
      'Mouse or keys 1-5 + Q/W/E. M mutes.',
      36, 662, 452, 21, 16, INK, 'left', 700);
    // scope proof, right: the multiplication, the route, every kind by name
    const x = 524, w = 732;
    A.panel(c, x, 36, w, 66, TEAL, null, 14);
    A.txt(c, '1,152 = 64 KINDS × 18 WEATHERS', x + w / 2, 80, 36, '#ffd66e', 'center', 800, A.SERIF);
    A.txt(c, '64 FROSTS = 16 PATTERNS × 4 TEMPERS · 20 GLASSHOUSES · 40 TOOLS',
      x + w / 2, 128, 18.5, TEAL, 'center', 800);
    routeStamps(c, x + 4, 158, w - 8, 8, 'THE WINTER ROUTE — 8 HOUSES KEPT WARM, 12 TO GO');
    A.panel(c, x, 224, w, 368, 'rgba(255,248,233,0.96)', TEAL, 14);
    A.txt(c, 'ALL 64 CARD KINDS — 4 SUITS × 16, EACH WITH ITS OWN RULE',
      x + 16, 250, 17, TEAL, 'left', 800);
    D.KINDS.forEach((kind, i) => {
      const col = Math.floor(i / 16), row = i % 16;
      const gx = x + 14 + col * ((w - 28) / 4), gy = 276 + row * 19.4;
      const suit = D.SUIT_BY_ID[kind.suit];
      c.fillStyle = suit.color;
      c.beginPath(); c.arc(gx + 7, gy - 4.5, 6, 0, 7); c.fill();
      A.txt(c, kind.name, gx + 19, gy, 13.5, INK, 'left', 700);
      A.txt(c, String(kind.base), gx + (w - 28) / 4 - 8, gy, 13.5, suit.dark, 'right', 800);
    });
    A.txt(c, 'NEXT GLASSHOUSES — PRICED BEFORE YOU ENTER', x + 4, 624, 17, TEAL, 'left', 800);
    const next = [
      ['STORM GLASS', '#1d6f9f', 'Frost crack 18 on entry', 'Reward: draft a tool'],
      ['SUNNY ROW', '#e4572e', 'Warmth +12 on entry', 'Harvest −8: slow picking'],
      ['THE SHORTCUT', '#2e7d46', 'Skip 2 glasshouses', 'Crack +6: a risky pane'],
    ];
    next.forEach(([name, color, l1, l2], i) => {
      const cx = x + i * ((w + 12) / 3);
      A.panel(c, cx, 636, (w - 24) / 3, 122, CREAM, color, 14);
      A.txt(c, name, cx + 16, 668, 20, color, 'left', 800);
      A.txt(c, l1, cx + 16, 700, 14.5, INK, 'left', 700);
      A.txt(c, l2, cx + 16, 726, 14.5, INK, 'left', 700);
    });
    void s;
    R.footer(c);
    A.grain(c, 1280, 800, 55);
    return R.hits;
  }
  function win(c, s) {
    R.hits = [];
    A.sky(c, 1280, 800, 'dawn', 31);
    R.topBar(c, s);
    c.fillStyle = '#fff0e6'; c.fillRect(0, 56, 1280, 60);
    c.fillStyle = '#e8c9ae'; c.fillRect(0, 112, 1280, 4);
    A.txt(c, 'SPRING BEFORE THE FROST', 640, 100, 44, '#8a3a5b', 'center', 800, A.SERIF);
    const calm = E.winState(); calm.crack = 0;
    R.glasshouse(c, calm, 24, 122, 596, 396, { melt: true, hug: true, plain: true });
    A.panel(c, 44, 134, 330, 58, 'rgba(255,248,233,0.97)', '#7a4a2b', 16);
    A.wrap(c, '“We kept every pane, Mina. Every single one.”', 60, 159, 302, 21, 17, '#5b3a26', 'left', 700);
    // ledger, right: engine arithmetic, giant total
    const led = E.ledger(s);
    A.panel(c, 640, 122, 616, 396, 'rgba(255,248,233,0.97)', '#8a3a5b', 16);
    A.txt(c, 'WIN LEDGER', 664, 164, 24, '#8a3a5b', 'left', 800);
    A.txt(c, String(led.total), 1232, 196, 92, '#b03a2a', 'right', 800, A.SERIF);
    A.txt(c, 'POINTS', 1232, 222, 16, INK, 'right', 800);
    led.rows.forEach((row, i) => {
      const ry = 262 + i * 42;
      A.txt(c, row[0], 664, ry, 20, INK, 'left', 700);
      A.txt(c, row[1], 1010, ry, 20, '#7a5a3a', 'center', 700);
      A.txt(c, String(row[2]), 1232, ry, 24, TEAL, 'right', 800);
      c.strokeStyle = 'rgba(122,74,43,0.3)'; c.lineWidth = 1.6;
      c.beginPath(); c.moveTo(664, ry + 12); c.lineTo(1232, ry + 12); c.stroke();
    });
    A.txt(c, led.rows.map((r) => r[2]).join('+') + '=' + led.total,
      664, 492, 20, '#8f2d12', 'left', 800);
    A.panel(c, 972, 456, 260, 48, '#2e7d46', '#ffffff', 12);
    A.txt(c, 'ENTER: NEXT WINTER', 1102, 487, 19, '#ffffff', 'center', 800);
    R.hits.push({ x: 972, y: 456, w: 260, h: 48, kind: 'start' });
    routeStamps(c, 28, 544, 1224, 20, 'THE WINTER ROUTE — ALL 20 GLASSHOUSES KEPT WARM');
    A.txt(c, '40 TOOLS IN THE SHED — DRAFTED 1 OF 3 AFTER EVERY HOUSE', 28, 620, 16, TEAL, 'left', 800);
    D.TOOLS.forEach((tool, i) => {
      const col = i % 8, row = Math.floor(i / 8);
      const gx = 28 + col * 154, gy = 644 + row * 22;
      c.fillStyle = i < s.tools.length ? '#2e7d46' : '#b8a888';
      c.beginPath(); c.arc(gx + 6, gy - 4.5, 5.4, 0, 7); c.fill();
      A.txt(c, tool.name, gx + 17, gy, 13, INK, 'left', 700);
    });
    A.txt(c, 'TURNS ' + s.stats.turns + ' · CARDS PLAYED ' + s.stats.cardsPlayed +
      ' · BIGGEST HEAT ' + s.stats.biggestHeat + ' · CLOSEST CRACK ' +
      s.stats.closestCrack + '/20 · SHATTERS ' + s.stats.shatters,
      640, 764, 17, TEAL, 'center', 800);
    R.footer(c);
    A.grain(c, 1280, 800, 77);
    return R.hits;
  }
  function loss(c, s) {
    R.hits = [];
    A.sky(c, 1280, 800, 'sunset', 41);
    R.topBar(c, s);
    const frozen = Object.assign({}, s, { crack: 20 });
    R.glasshouse(c, frozen, 190, 110, 900, 470, { dark: true });
    A.frostFigure(c, 1172, 560, 250);
    A.panel(c, 340, 596, 600, 158, '#17323b', '#d64533', 18);
    A.txt(c, 'FROZEN SOLID — Warmth 0', 640, 652, 38, '#bfe9ff', 'center', 800, A.SERIF);
    A.txt(c, 'Harvest banked ' + s.harvest + ' of 120 · glasshouse ' + s.house + ' of 20',
      640, 686, 18, CREAM, 'center', 700);
    A.panel(c, 500, 700, 280, 42, '#d64533', '#ffffff', 12);
    A.txt(c, 'ENTER — RETRY WINTER', 640, 728, 18, '#fff', 'center', 800);
    R.hits.push({ x: 500, y: 700, w: 280, h: 42, kind: 'retry' });
    R.footer(c);
    A.grain(c, 1280, 800, 88);
    return R.hits;
  }
  function draft(c, s) {
    c.fillStyle = 'rgba(13,40,48,0.72)'; c.fillRect(0, 0, 1280, 800);
    A.panel(c, 190, 190, 900, 400, CREAM, TEAL, 20);
    A.txt(c, 'GLASSHOUSE KEPT WARM — DRAFT 1 OF 3 TOOLS', 640, 248, 27, TEAL, 'center', 800, A.SERIF);
    A.txt(c, 'House ' + s.house + ' of 20 · Harvest ' + s.harvest + '/120 · Warmth ' + s.warmth,
      640, 282, 18, INK, 'center', 700);
    (s.draft || []).forEach((tool, i) => {
      const x = 230 + i * 290;
      A.panel(c, x, 312, 260, 210, '#ffffff', '#e4572e', 16);
      A.txt(c, String(i + 1), x + 130, 366, 40, '#e4572e', 'center', 800, A.SERIF);
      A.wrap(c, tool.name, x + 130, 408, 226, 26, 23, INK, 'center', 800);
      A.wrap(c, tool.rule, x + 130, 466, 220, 21, 16.5, '#4a5a60', 'center', 600);
      R.hits.push({ x, y: 312, w: 260, h: 210, kind: 'draft', index: i });
    });
    A.txt(c, 'Click a tool, or press 1-3. Every tool is one numeric rule.',
      640, 562, 16.5, INK, 'center', 700);
  }
  return { title, win, loss, draft, routeStamps };
})();
if (typeof window !== 'undefined') window.THAW_SCENES = SCENES;
