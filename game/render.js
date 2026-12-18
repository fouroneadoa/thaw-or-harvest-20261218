// THAW OR HARVEST — render: the play table. The glass dome is the hero
// (>=55% of the frame); Old Frost's hand and the three priced moves sit in
// one right column; your hand runs along the bottom. Same renderer for the
// cover moment, the boss moment and live play — only the state changes.
'use strict';
const RENDER = (() => {
  const A = window.THAW_ART, D = window.THAW_DATA, E = window.THAW_ENGINE;
  const INK = '#17323b', CREAM = '#fff8e9', TEAL = '#0d3b42';
  let hits = [];

  function domePath(c, x, y, w, h) {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + h * 0.42);
    c.quadraticCurveTo(x, y, x + w / 2, y);
    c.quadraticCurveTo(x + w, y, x + w, y + h * 0.42);
    c.lineTo(x + w, y + h);
    c.closePath();
  }
  function glasshouse(c, s, x, y, w, h, opts) {
    const o = opts || {};
    const base = y + h;
    A.shadow(c, x + w / 2, base + 8, w * 0.94);
    domePath(c, x, y, w, h);
    const g = c.createLinearGradient(x, y, x + w * 0.7, base);
    if (o.melt) { g.addColorStop(0, '#dff3e4'); g.addColorStop(1, '#fff3cf'); }
    else if (o.dark) { g.addColorStop(0, '#7fb6c4'); g.addColorStop(0.6, '#cfe8dd'); g.addColorStop(1, '#ffe9bd'); }
    else { g.addColorStop(0, '#bfe8ef'); g.addColorStop(0.55, '#e6f4e2'); g.addColorStop(1, '#ffedb8'); }
    c.fillStyle = g; c.fill();
    c.save(); domePath(c, x, y, w, h); c.clip();
    // sun shafts from the top-left, the one light direction
    c.fillStyle = 'rgba(255,214,110,0.20)';
    for (let i = 0; i < 3; i++) {
      c.beginPath();
      c.moveTo(x + 60 + i * 190, y);
      c.lineTo(x + 190 + i * 190, y);
      c.lineTo(x + 420 + i * 190, base);
      c.lineTo(x + 250 + i * 190, base);
      c.closePath(); c.fill();
    }
    // back pane grid, paler with distance
    c.strokeStyle = 'rgba(27,122,140,0.35)'; c.lineWidth = 3;
    for (let i = 1; i < 8; i++) {
      c.beginPath(); c.moveTo(x + (w / 8) * i, y + 26); c.lineTo(x + (w / 8) * i, base); c.stroke();
    }
    for (let i = 1; i < 4; i++) {
      c.beginPath(); c.moveTo(x, y + (h / 4) * i); c.lineTo(x + w, y + (h / 4) * i); c.stroke();
    }
    // back crop silhouettes
    c.fillStyle = 'rgba(62,122,68,0.35)';
    for (let i = 0; i < 12; i++) {
      const px = x + 40 + i * (w - 80) / 11;
      c.beginPath(); c.ellipse(px, base - 128, 30, 52, 0, 0, 7); c.fill();
    }
    // chimney pipe Grandpa is holding, smoke handled outside the clip
    c.fillStyle = '#4a4542';
    c.fillRect(x + w - 128, y + 42, 17, 190);
    c.fillStyle = '#6b6560'; c.fillRect(x + w - 134, y + 34, 29, 14);
    // the three bed-lanes, inside the world, each with its law and score
    const bedY = base - 108, bedW = (w - 56) / 3;
    D.BEDS.forEach((bed, i) => {
      const bx = x + 16 + i * (bedW + 12);
      hits.push({ x: bx, y: bedY - 66, w: bedW, h: 174, kind: 'bed', index: i });
      c.fillStyle = '#6b4630';
      c.beginPath();
      c.moveTo(bx, base - 6); c.lineTo(bx + 12, bedY);
      c.lineTo(bx + bedW - 12, bedY); c.lineTo(bx + bedW, base - 6);
      c.closePath(); c.fill();
      c.fillStyle = '#7d543a'; c.fillRect(bx + 12, bedY, bedW - 24, 12);
      A.crop(c, bed.crop, bx + 18, bedY + 8, bedW - 36, 31 + i * 17);
      if (!o.plain && i === s.bed) {
        c.strokeStyle = '#f2b705'; c.lineWidth = 5;
        A.rr(c, bx - 2, bedY - 70, bedW + 4, 176, 14); c.stroke();
      }
      if (!o.plain && i === s.crackBed && s.crack > 0) {
        c.strokeStyle = 'rgba(214,69,51,0.85)'; c.lineWidth = 3.4;
        c.setLineDash([9, 7]);
        A.rr(c, bx + 4, bedY - 64, bedW - 8, 164, 12); c.stroke();
        c.setLineDash([]);
      }
      // name plate on the bed itself: law + YOU vs FROST, big
      if (o.plain) return;
      A.panel(c, bx + 8, base - 62, bedW - 16, 54, CREAM, bed.color, 10);
      A.txt(c, bed.name, bx + 20, base - 38, 21, bed.color, 'left', 800);
      A.txt(c, bed.law, bx + 20, base - 16, 13.5, INK, 'left', 700);
      A.txt(c, 'YOU ' + s.bedScores[i].you, bx + bedW - 20, base - 38, 19, '#2e7d46', 'right', 800);
      A.txt(c, 'FROST ' + s.bedScores[i].frost, bx + bedW - 20, base - 16, 15, '#1d6f9f', 'right', 800);
    });
    if (!o.noPeople) {
      A.stove(c, x + 44, base - 112, 0.92);
      A.mina(c, x + w * 0.36, base - 108, 172, o.hug);
      A.grandpa(c, x + w - 168, base - 108, 162);
    }
    if (s.crack > 0) {
      const cx = x + w * 0.65, cy = y + h * 0.37;
      A.crackDraw(c, cx, cy, o.dark ? 104 : 88, 5);
      A.panel(c, cx - 76, cy - 128, 152, 40, '#d64533', '#ffffff', 20);
      A.txt(c, 'CRACK ' + s.crack, cx, cy - 100, 25, '#ffffff', 'center', 800);
      A.txt(c, 'shatters at 20', cx, cy - 72, 15, '#8f2d12', 'center', 800);
      // dashed heat arrow: stove -> cracked pane, priced on the arrow
      const f = E.forecast(s);
      c.save();
      c.strokeStyle = '#e4572e'; c.lineWidth = 5; c.setLineDash([11, 8]);
      c.beginPath(); c.moveTo(x + 128, base - 196);
      c.quadraticCurveTo(x + w * 0.34, y + h * 0.3, cx - 92, cy + 26); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#e4572e';
      c.beginPath(); c.moveTo(cx - 78, cy + 30); c.lineTo(cx - 104, cy + 12);
      c.lineTo(cx - 98, cy + 44); c.closePath(); c.fill();
      A.panel(c, x + w * 0.16, y + h * 0.24, 196, 38, '#e4572e', '#ffffff', 19);
      A.txt(c, '+' + f.heat + ' COVERS ' + s.crack, x + w * 0.16 + 98, y + h * 0.24 + 27, 20, '#fff', 'center', 800);
      c.restore();
    }
    c.restore();
    // dome outline, ribs, snow cap, icicles
    domePath(c, x, y, w, h);
    c.strokeStyle = o.dark ? '#17323b' : '#14626d'; c.lineWidth = 7; c.stroke();
    c.strokeStyle = 'rgba(20,98,109,0.65)'; c.lineWidth = 4;
    for (const f of [0.22, 0.5, 0.78]) {
      c.beginPath();
      c.moveTo(x + w * f, base);
      c.quadraticCurveTo(x + w * f, y + h * 0.1, x + w / 2, y + 4);
      c.stroke();
    }
    if (!o.melt) {
      c.strokeStyle = '#ffffff'; c.lineWidth = 17; c.lineCap = 'round';
      c.beginPath();
      c.moveTo(x + 26, y + h * 0.34);
      c.quadraticCurveTo(x + 60, y + 26, x + w * 0.46, y + 8);
      c.stroke();
      c.fillStyle = 'rgba(220,242,252,0.95)';
      for (let i = 0; i < 7; i++) {
        const ix = x + w * 0.58 + i * 42, iy = y + 26 + i * 13;
        c.beginPath(); c.moveTo(ix - 6, iy); c.lineTo(ix + 6, iy);
        c.lineTo(ix, iy + 30 + (i % 3) * 12); c.closePath(); c.fill();
      }
    }
    if (s.crack > 0 && !o.plain) {
      const cx = x + w * 0.65, cy = y + h * 0.37, f = E.forecast(s);
      A.panel(c, x + w * 0.16, y + h * 0.24, 196, 38, '#e4572e', '#ffffff', 19);
      A.txt(c, '+' + f.heat + ' COVERS ' + s.crack, x + w * 0.16 + 98, y + h * 0.24 + 27, 20, '#fff', 'center', 800);
      A.panel(c, cx - 76, cy - 128, 152, 40, '#d64533', '#ffffff', 20);
      A.txt(c, 'CRACK ' + s.crack, cx, cy - 100, 25, '#ffffff', 'center', 800);
      A.panel(c, cx - 62, cy - 86, 124, 24, 'rgba(255,248,233,0.94)', null, 12);
      A.txt(c, 'shatters at 20', cx, cy - 69, 15, '#8f2d12', 'center', 800);
    }
    // chimney smoke, drifting right (wind away from the sun)
    c.fillStyle = 'rgba(255,255,255,0.8)';
    [[0, 44, 13], [28, 30, 17], [62, 20, 21], [100, 14, 25]].forEach(([dx, dy, r]) => {
      c.beginPath(); c.arc(x + w - 120 + dx, y + 22 + dy, r, 0, 7); c.fill();
    });
  }

  function playerCard(c, x, y, w, h, card, opts) {
    const o = opts || {};
    const suit = D.SUIT_BY_ID[card.suit];
    A.shadow(c, x + w / 2, y + h + 5, w * 0.8);
    A.panel(c, x, y, w, h, CREAM, o.selected ? '#f2b705' : suit.dark, 14);
    if (o.selected) { c.strokeStyle = '#f2b705'; c.lineWidth = 7; A.rr(c, x, y, w, h, 14); c.stroke(); }
    c.save(); A.rr(c, x, y, w, 34, 14); c.clip();
    c.fillStyle = suit.color; c.fillRect(x, y, w, 34); c.restore();
    A.txt(c, suit.name, x + 12, y + 24, 17, '#ffffff', 'left', 800);
    A.txt(c, 'COAL ' + card.cost, x + w - 12, y + 24, 15, '#ffffff', 'right', 800);
    A.suitIcon(c, card.suit, x + 34, y + 76, 21, suit.color);
    A.txt(c, String(card.value), x + w - 14, y + 98, 52, suit.dark, 'right', 800, A.SERIF);
    A.txt(c, 'HEAT', x + 14, y + 112, 12.5, INK, 'left', 800);
    A.wrap(c, card.name, x + 12, y + 132, w - 24, 19, 17.5, INK, 'left', 800);
    if (o.counter) {
      A.panel(c, x + 8, y + h - 28, w - 16, 24, '#f2b705', '#8a6d00', 12);
      A.txt(c, 'COUNTER +4', x + w / 2, y + h - 11, 15, '#4a3a00', 'center', 800);
    } else {
      A.fitTxt(c, card.rule, x + 12, y + h - 12, w - 24, 13.5, '#4a5a60', 'left', 600);
    }
    if (o.key) {
      c.fillStyle = '#efe3c2'; c.beginPath(); c.arc(x + w - 15, y + 48, 11, 0, 7); c.fill();
      A.txt(c, o.key, x + w - 15, y + 53, 13, '#7a6430', 'center', 800);
    }
  }
  function frostCard(c, x, y, w, h, card) {
    const suit = D.SUIT_BY_ID[card.suit];
    A.panel(c, x, y, w, h, '#dff1fb', '#1d6f9f', 12);
    c.save(); A.rr(c, x, y, w, 26, 12); c.clip();
    c.fillStyle = '#1d6f9f'; c.fillRect(x, y, w, 26); c.restore();
    A.fitTxt(c, suit.name, x + 9, y + 19, 44, 13.5, '#fff', 'left', 800);
    A.fitTxt(c, 'COST ' + card.cost, x + w - 9, y + 19, 44, 12.5, '#fff', 'right', 800);
    A.wrap(c, card.name, x + 9, y + 44, w - 18, 15.5, 13, INK, 'left', 800);
    A.fitTxt(c, 'CRACK +' + card.crack, x + 9, y + h - 9, w - 16, 18, '#b03a2a', 'left', 800, A.SERIF);
  }

  function topBar(c, s) {
    c.fillStyle = TEAL; c.fillRect(0, 0, 1280, 56);
    A.fitTxt(c, 'THAW OR HARVEST', 24, 37, 252, 21, CREAM, 'left', 800, A.SERIF);
    const house = D.HOUSES[s.house - 1];
    A.fitTxt(c, 'GLASSHOUSE ' + s.house + '/20 · ' + house.name.toUpperCase() + ' · TURN ' + s.turn,
      478, 36, 372, 16.5, '#bfe8ef', 'center', 700);
    A.fitTxt(c, 'WARMTH ' + s.warmth + '/' + s.warmthMax + ' · HARVEST ' + s.harvest + '/' +
      s.harvestGoal + ' · COAL ' + s.coal + '/' + s.coalMax, 1256, 36, 430, 16.5, '#ffd66e', 'right', 800);
  }
  function footer(c) {
    c.fillStyle = TEAL; c.fillRect(0, 776, 1280, 24);
    A.txt(c, '1,152 CARDS · 64 FROSTS · 20 GLASSHOUSES · 40 TOOLS — crack +4 a turn; ' +
      'stoke, harvest, or vent before the pane shatters at 20', 640, 793, 15.5, CREAM, 'center', 700);
  }
  function decisionPanel(c, s, x, y, w) {
    const f = E.forecast(s);
    A.panel(c, x, y, w, 252, 'rgba(255,248,233,0.96)', TEAL, 16);
    A.fitTxt(c, 'CHOOSE ONE — EVERY PRICE SHOWN', x + w / 2, y + 30, w - 32, 19, TEAL, 'center', 800);
    const rows = [
      { n: '1', key: 'Q', title: 'STOKE ' + D.BEDS[s.crackBed].name + ' PANE', color: '#e4572e',
        tag: 'VS CRACK',
        detail: s.crack + 4 >= 20
          ? 'Heat ' + f.heat + '−' + s.crack + '=' + (f.spare >= 0 ? '+' : '') + f.spare +
            ' · Warmth ' + s.warmth + '→' + f.stoke.warmth
          : 'Warmth ' + s.warmth + '→' + f.stoke.warmth + ' · Coal ' + s.coal + '→' + f.stoke.coal },
      { n: '2', key: 'W', title: 'HARVEST ' + D.BEDS[s.bed].name, color: '#2e7d46',
        tag: f.harvest.shatters ? 'SHATTERS −' + s.crack : 'SHATTERS 20',
        detail: 'Harvest ' + s.harvest + '→' + f.harvest.harvest + ' · Crack ' + s.crack + '→' +
          f.harvest.crack },
      { n: '3', key: 'E', title: 'VENT THE GLASS', color: '#1d6f9f', tag: 'BAD HAND',
        detail: 'Crack holds ' + s.crack + ' · Harvest ' + s.harvest + '→' + f.vent.harvest +
          ' · Draw ' + f.vent.draw },
    ];
    rows.forEach((row, i) => {
      const ry = y + 42 + i * 70;
      hits.push({ x: x + 10, y: ry, w: w - 20, h: 64, kind: 'action',
        action: ['stoke', 'harvest', 'vent'][i] });
      A.panel(c, x + 10, ry, w - 20, 64, '#ffffff', row.color, 12);
      c.fillStyle = row.color;
      c.beginPath(); c.arc(x + 40, ry + 32, 21, 0, 7); c.fill();
      A.txt(c, row.n, x + 40, ry + 41, 24, '#fff', 'center', 800);
      A.fitTxt(c, row.title, x + 72, ry + 28, w - 196, 20, INK, 'left', 800);
      A.txt(c, row.tag, x + w - 22, ry + 20, 12, row.color, 'right', 800);
      A.fitTxt(c, row.detail, x + 72, ry + 52, w - 128, 15.5, '#3d4f57', 'left', 700);
      A.txt(c, row.key, x + w - 22, ry + 52, 15, '#8a7a5a', 'right', 800);
    });
  }
  function frostPanel(c, s, x, y, w) {
    A.panel(c, x, y, w, 184, 'rgba(223,241,251,0.96)', '#1d6f9f', 16);
    A.fitTxt(c, "OLD FROST'S HAND", x + 16, y + 28, 208, 19, '#144a6b', 'left', 800);
    const counterSuit = D.SUITS.find((su) => su.beats === s.frostSuit);
    A.fitTxt(c, D.SUIT_BY_ID[s.frostSuit].name + ' — ' + counterSuit.name + ' +4',
      x + w - 16, y + 28, 140, 14.5, '#b03a2a', 'right', 800);
    s.frostHand.forEach((card, i) => {
      frostCard(c, x + 14 + i * ((w - 28) / 3), y + 38, (w - 44) / 3, 88, card);
    });
    A.wrap(c, E.intentLine(s), x + 16, y + 144, w - 32, 17, 14, '#8f2d12', 'left', 800);
  }
  function wheelPanel(c, s, x, y, w, h) {
    const f = E.forecast(s);
    A.panel(c, x, y, w, h, 'rgba(255,248,233,0.96)', TEAL, 16);
    A.txt(c, 'COUNTER WHEEL  +4', x + 16, y + 28, 18, TEAL, 'left', 800);
    const order = ['ember', 'glass', 'seed', 'rain', 'ember'];
    order.forEach((id, i) => {
      const cx = x + 44 + i * ((w - 88) / 4);
      A.suitIcon(c, id, cx, y + 62, 17, D.SUIT_BY_ID[id].color);
      A.txt(c, D.SUIT_BY_ID[id].name, cx, y + 98, 12.5, D.SUIT_BY_ID[id].dark, 'center', 800);
      if (i < 4) A.txt(c, '>', cx + (w - 88) / 8, y + 70, 20, INK, 'center', 800);
    });
    const parts = ['HEAT ' + f.card.value];
    if (f.counter) parts.push('COUNTER ' + f.counter);
    if (f.orchid) parts.push('ORCHID ' + f.orchid);
    if (s.toolHeat) parts.push('KETTLE ' + s.toolHeat);
    A.fitTxt(c, parts.join(' + ') + ' = ' + f.heat, x + w / 2, y + 130, w - 32, 19, '#8f2d12', 'center', 800);
    A.wrap(c, 'TOOLS: ' + (s.tools.length ? s.tools.join(' · ') : 'none yet — draft 1 of 3 per house'),
      x + 16, y + 158, w - 32, 18, 14.5, INK, 'left', 700);
  }
  function lossInset(c, x, y, w, h) {
    A.panel(c, x, y, w, h, '#17323b', '#d64533', 16);
    A.crackDraw(c, x + 74, y + 84, 52, 9);
    A.fitTxt(c, 'FROZEN SOLID', x + 134, y + 60, w - 150, 30, '#bfe9ff', 'left', 800, A.SERIF);
    A.fitTxt(c, 'Warmth 0 — glasshouse freezes.', x + 134, y + 90, w - 150, 15.5, CREAM, 'left', 700);
    A.fitTxt(c, 'The loss screen: one pick too many.', x + 134, y + 114, w - 150, 14, '#9fc6d8', 'left', 600);
    A.panel(c, x + 134, y + 130, 232, 46, '#d64533', '#ffffff', 12);
    A.txt(c, 'ENTER — RETRY WINTER', x + 250, y + 160, 16, '#fff', 'center', 800);
    hits.push({ x: x + 134, y: y + 130, w: 232, h: 46, kind: 'retry' });
  }

  // The play frame: cover (day) and boss (sunset) differ by state + sky.
  function play(c, s, mode) {
    hits = [];
    A.sky(c, 1280, 800, mode === 'boss' ? 'sunset' : 'day', mode === 'boss' ? 23 : 11);
    topBar(c, s);
    const f = E.forecast(s);
    c.fillStyle = '#fff6df'; c.fillRect(0, 56, 1280, 60);
    c.fillStyle = '#e8d9ae'; c.fillRect(0, 112, 1280, 4);
    if (s.crack + 4 >= 20) {
      A.txt(c, 'CRACK ' + s.crack + ' + 4 = ' + (s.crack + 4) + ' ≥ 20 — PANE SHATTERS −' + s.crack,
        640, 100, 38, '#b03a2a', 'center', 800, A.SERIF);
    } else {
      A.txt(c, 'HEAT ' + f.heat + ' − CRACK ' + s.crack + ' = +' + f.spare + ' SPARE · GLASS HOLDS',
        640, 100, 40, TEAL, 'center', 800, A.SERIF);
    }
    glasshouse(c, s, 24, 122, 830, 438, { dark: mode === 'boss' });
    // dialogue bubble, the human moment, over the dome's top-left
    A.panel(c, 44, 134, 356, 62, 'rgba(255,248,233,0.97)', '#7a4a2b', 16);
    A.wrap(c, '“' + s.dialogue + '”', 60, 160, 326, 21, 17.5, '#5b3a26', 'left', 700);
    c.fillStyle = 'rgba(255,248,233,0.97)';
    c.beginPath(); c.moveTo(238, 196); c.lineTo(268, 196); c.lineTo(262, 220);
    c.closePath(); c.fill();
    frostPanel(c, s, 868, 122, 388);
    decisionPanel(c, s, 868, 312, 388);
    A.panel(c, 16, 562, 846, 24, 'rgba(255,248,233,0.94)', null, 10);
    A.fitTxt(c, 'YOUR HAND — click a card · 1-5 select · Q/W/E play · click a bed',
      24, 579, 520, 15.5, INK, 'left', 800);
    A.fitTxt(c, 'DECK ' + s.deck.length + ' · HAND ' + s.hand.length + ' · DISCARD ' + s.discard +
      ' = ' + (s.deck.length + s.hand.length + s.discard), 854, 579, 300, 16.5, TEAL, 'right', 800);
    const n = Math.max(1, s.hand.length);
    const cw = Math.min(200, (830 - (n - 1) * 10) / n);
    s.hand.forEach((card, i) => {
      const cx = 24 + i * (cw + 10), cy = 592 - (i === s.selected ? 6 : 0);
      hits.push({ x: cx, y: cy, w: cw, h: 180, kind: 'card', index: i });
      playerCard(c, cx, cy, cw, 180, card, {
        selected: i === s.selected, key: String(i + 1),
        counter: D.counterBonus(card.suit, s.frostSuit) > 0 && i === s.selected,
      });
    });
    if (mode === 'boss') lossInset(c, 868, 566, 388, 206);
    else wheelPanel(c, s, 868, 566, 388, 206);
    if (s.log && mode === 'live') {
      A.panel(c, 24, 522, 830, 34, 'rgba(13,59,66,0.92)', null, 10);
      A.txt(c, s.log, 439, 545, 16, CREAM, 'center', 700);
    }
    footer(c);
    A.grain(c, 1280, 800, 99);
    return hits;
  }
  return { play, glasshouse, playerCard, topBar, footer, lossInset,
    get hits() { return hits; }, set hits(v) { hits = v; } };
})();
if (typeof window !== 'undefined') window.THAW_RENDER = RENDER;
