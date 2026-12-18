// THAW OR HARVEST — art: one snow-bright world drawn in code. Pale sun from
// the top-left, long shadows to the lower-right, three depth layers (pines
// and hills behind, the glass dome, Mina and Grandpa in front), hand grain.
'use strict';
const ART = (() => {
  const SERIF = "Georgia,'DejaVu Serif',serif";
  const SANS = "'DejaVu Sans',Verdana,sans-serif";
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function txt(c, text, x, y, size, color, align, weight, family) {
    c.fillStyle = color;
    c.font = (weight || 700) + ' ' + size + 'px ' + (family || SANS);
    c.textAlign = align || 'left'; c.textBaseline = 'alphabetic';
    c.fillText(text, x, y);
  }
  // Draw text, shrinking the size until it truly fits maxW (measured).
  function fitTxt(c, text, x, y, maxW, size, color, align, weight, family) {
    let s2 = size;
    c.font = (weight || 700) + ' ' + s2 + 'px ' + (family || SANS);
    while (c.measureText(text).width > maxW && s2 > 10) {
      s2 -= 0.5;
      c.font = (weight || 700) + ' ' + s2 + 'px ' + (family || SANS);
    }
    txt(c, text, x, y, s2, color, align, weight, family);
    return s2;
  }
  function wrap(c, text, x, y, maxW, lh, size, color, align, weight) {
    c.font = (weight || 700) + ' ' + size + 'px ' + SANS;
    const words = String(text).split(' ');
    let line = '', yy = y;
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (c.measureText(test).width > maxW && line) {
        txt(c, line, x, yy, size, color, align, weight); line = word; yy += lh;
      } else line = test;
    }
    if (line) txt(c, line, x, yy, size, color, align, weight);
    return yy + lh;
  }
  function panel(c, x, y, w, h, fill, stroke, r) {
    rr(c, x, y, w, h, r || 14);
    c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); }
  }
  function shadow(c, x, y, w) {
    c.save(); c.fillStyle = 'rgba(38,64,84,0.28)';
    c.beginPath(); c.ellipse(x + w * 0.16, y, w * 0.62, w * 0.11, 0, 0, 7); c.fill(); c.restore();
  }
  function pine(c, x, baseY, h, color) {
    c.fillStyle = '#5b3a26'; c.fillRect(x - 3, baseY - h * 0.14, 6, h * 0.14);
    c.fillStyle = color;
    for (let i = 0; i < 3; i++) {
      const w = h * (0.52 - i * 0.13), yy = baseY - h * (0.1 + i * 0.27);
      c.beginPath(); c.moveTo(x - w / 2, yy); c.lineTo(x + w / 2, yy);
      c.lineTo(x, yy - h * 0.42); c.closePath(); c.fill();
    }
    c.fillStyle = 'rgba(255,255,255,0.85)';
    c.beginPath(); c.moveTo(x - h * 0.09, baseY - h * 0.82);
    c.lineTo(x + h * 0.09, baseY - h * 0.82); c.lineTo(x, baseY - h * 1.02);
    c.closePath(); c.fill();
  }
  // Sky modes: 'day' pale snow sun, 'sunset' gold-violet boss, 'dawn' pink win.
  function sky(c, W, H, mode, seed) {
    const palettes = {
      day: ['#bfe3f2', '#eaf6fb', '#fff6df'], sunset: ['#5b4a8a', '#c96f4a', '#f7c873'],
      dawn: ['#f7c8d8', '#fdeeda', '#fff8e6'], title: ['#a8d8ea', '#eaf6fb', '#fff6df'],
    };
    const p = palettes[mode] || palettes.day;
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, p[0]); g.addColorStop(0.55, p[1]); g.addColorStop(1, p[2]);
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // sun, top-left, with rays (the one light source in every frame)
    const sx = mode === 'sunset' ? 1120 : 120, sy = mode === 'sunset' ? 150 : 96;
    const glow = c.createRadialGradient(sx, sy, 8, sx, sy, 190);
    glow.addColorStop(0, 'rgba(255,214,110,0.95)'); glow.addColorStop(1, 'rgba(255,214,110,0)');
    c.fillStyle = glow; c.fillRect(sx - 200, sy - 200, 400, 400);
    c.fillStyle = '#ffd66e'; c.beginPath(); c.arc(sx, sy, 34, 0, 7); c.fill();
    c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(sx, sy, 25, 0, 7); c.fill();
    const r = rng(seed || 11);
    c.fillStyle = mode === 'sunset' ? 'rgba(255,220,190,0.5)' : 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 7; i++) { // clouds
      const cx = r() * W, cy = 40 + r() * 130, cw = 90 + r() * 150;
      c.beginPath(); c.ellipse(cx, cy, cw / 2, 17 + r() * 10, 0, 0, 7); c.fill();
      c.beginPath(); c.ellipse(cx + cw * 0.25, cy + 8, cw / 3, 13, 0, 0, 7); c.fill();
    }
    // far hills + pine forest (atmospheric layer, paler with distance)
    c.fillStyle = mode === 'sunset' ? '#7a5f9e' : '#cfe8f2';
    c.beginPath(); c.moveTo(0, H * 0.62);
    for (let x = 0; x <= W; x += 80) c.lineTo(x, H * 0.62 - Math.sin(x * 0.008 + 2) * 46 - 20);
    c.lineTo(W, H); c.lineTo(0, H); c.fill();
    for (let i = 0; i < 16; i++) {
      const x = (i / 15) * W + (r() - 0.5) * 40;
      pine(c, x, H * 0.7 + r() * 26, 74 + r() * 66,
        mode === 'sunset' ? '#4a3a6e' : '#7fb3c8');
    }
    c.fillStyle = mode === 'sunset' ? '#e8d8e8' : '#ffffff'; // snow ground
    c.beginPath(); c.moveTo(0, H * 0.74);
    for (let x = 0; x <= W; x += 64) c.lineTo(x, H * 0.74 + Math.sin(x * 0.01) * 12);
    c.lineTo(W, H); c.lineTo(0, H); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.9)'; // falling snow
    for (let i = 0; i < 110; i++) {
      c.beginPath(); c.arc(r() * W, r() * H * 0.8, 1.4 + r() * 2.4, 0, 7); c.fill();
    }
  }
  function grain(c, W, H, seed) {
    const r = rng(seed || 99);
    c.save(); c.strokeStyle = 'rgba(70,50,30,0.07)'; c.lineWidth = 1.4;
    for (let i = 0; i < 420; i++) {
      const x = r() * W, y = r() * H, a = r() * 0.9 - 0.45, l = 5 + r() * 11;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    c.restore();
  }
  function crop(c, kind, x, y, w, seed) {
    const r = rng(seed);
    c.strokeStyle = '#3e7a44'; c.lineWidth = 4; c.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const px = x + (i + 0.5) * (w / 5);
      c.beginPath(); c.moveTo(px, y);
      c.quadraticCurveTo(px + (r() - 0.5) * 22, y - 34, px + (r() - 0.5) * 30, y - 58 - r() * 22);
      c.stroke();
      c.fillStyle = '#5a9367';
      c.beginPath(); c.ellipse(px - 10, y - 34, 13, 6, -0.6, 0, 7); c.fill();
      c.beginPath(); c.ellipse(px + 11, y - 46, 13, 6, 0.6, 0, 7); c.fill();
      if (kind === 'tomato') {
        c.fillStyle = '#d64533';
        c.beginPath(); c.arc(px + (r() - 0.5) * 16, y - 40 - r() * 26, 10, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,0.55)';
        c.beginPath(); c.arc(px - 4, y - 46 - r() * 20, 3.4, 0, 7); c.fill();
      } else if (kind === 'orchid') {
        c.fillStyle = '#9b5de5';
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2;
          c.beginPath();
          c.ellipse(px + Math.cos(a) * 9, y - 62 + Math.sin(a) * 9, 8, 5.5, a, 0, 7); c.fill();
        }
        c.fillStyle = '#ffd66e'; c.beginPath(); c.arc(px, y - 62, 4.6, 0, 7); c.fill();
      } else {
        c.fillStyle = '#7fb069';
        c.beginPath(); c.ellipse(px, y - 12, 19, 13, 0, 0, 7); c.fill();
        c.strokeStyle = '#4e7a45'; c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(px, y - 12, 10, 12, 0, 0, 7); c.stroke();
        c.strokeStyle = '#3e7a44'; c.lineWidth = 4;
      }
    }
  }
  function stove(c, x, baseY, s) {
    shadow(c, x + 34 * s, baseY + 4, 92 * s);
    c.fillStyle = '#33302e'; rr(c, x, baseY - 86 * s, 74 * s, 86 * s, 10 * s); c.fill();
    const g = c.createRadialGradient(x + 37 * s, baseY - 42 * s, 4, x + 37 * s, baseY - 42 * s, 52 * s);
    g.addColorStop(0, 'rgba(255,170,60,0.95)'); g.addColorStop(1, 'rgba(255,90,20,0)');
    c.fillStyle = g; c.fillRect(x - 30 * s, baseY - 110 * s, 140 * s, 120 * s);
    c.fillStyle = '#ff8c2e'; rr(c, x + 13 * s, baseY - 66 * s, 48 * s, 44 * s, 8 * s); c.fill();
    c.fillStyle = '#ffd66e';
    c.beginPath(); c.moveTo(x + 24 * s, baseY - 26 * s);
    c.quadraticCurveTo(x + 37 * s, baseY - 66 * s, x + 50 * s, baseY - 26 * s);
    c.quadraticCurveTo(x + 37 * s, baseY - 36 * s, x + 24 * s, baseY - 26 * s); c.fill();
    c.fillStyle = '#4a4542'; c.fillRect(x + 50 * s, baseY - 190 * s, 15 * s, 108 * s); // pipe
    c.fillStyle = '#6b6560'; rr(c, x + 6 * s, baseY - 104 * s, 44 * s, 20 * s, 9 * s); c.fill(); // kettle
    rr(c, x + 4 * s, baseY + 4 * s, 66 * s, 19 * s, 9 * s); c.fillStyle = 'rgba(255,248,233,0.92)'; c.fill();
    txt(c, 'STOVE', x + 37 * s, baseY + 18 * s, 13 * s, '#5b3a26', 'center');
  }
  function mina(c, x, baseY, h, hug) {
    shadow(c, x, baseY + 4, h * 0.52);
    const u = h / 100;
    c.strokeStyle = '#7a2d1e'; c.lineWidth = 11 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 8 * u, baseY - 34 * u); c.lineTo(x - 13 * u, baseY - 2 * u); c.stroke();
    c.beginPath(); c.moveTo(x + 9 * u, baseY - 34 * u); c.lineTo(x + 15 * u, baseY - 2 * u); c.stroke();
    c.fillStyle = '#1b7f8c'; // teal coat
    c.beginPath(); c.moveTo(x - 21 * u, baseY - 30 * u); c.lineTo(x - 15 * u, baseY - 76 * u);
    c.lineTo(x + 16 * u, baseY - 76 * u); c.lineTo(x + 23 * u, baseY - 30 * u);
    c.closePath(); c.fill();
    c.fillStyle = '#14626d'; c.fillRect(x - 21 * u, baseY - 38 * u, 44 * u, 7 * u);
    c.strokeStyle = '#1b7f8c'; c.lineWidth = 10 * u;
    if (hug) {
      c.beginPath(); c.moveTo(x + 14 * u, baseY - 70 * u);
      c.quadraticCurveTo(x + 38 * u, baseY - 62 * u, x + 44 * u, baseY - 44 * u); c.stroke();
    } else {
      c.beginPath(); c.moveTo(x + 15 * u, baseY - 70 * u);
      c.lineTo(x + 34 * u, baseY - 46 * u); c.stroke(); // arm to coal bucket
      c.beginPath(); c.moveTo(x - 15 * u, baseY - 70 * u);
      c.lineTo(x - 30 * u, baseY - 50 * u); c.stroke();
      c.fillStyle = '#6b6560'; // coal bucket
      c.beginPath(); c.moveTo(x + 22 * u, baseY - 44 * u); c.lineTo(x + 52 * u, baseY - 44 * u);
      c.lineTo(x + 47 * u, baseY - 16 * u); c.lineTo(x + 27 * u, baseY - 16 * u);
      c.closePath(); c.fill();
      c.fillStyle = '#191919';
      [[30, -46], [39, -49], [46, -45]].forEach(([dx, dy]) => {
        c.beginPath(); c.arc(x + dx * u, baseY + dy * u, 6.5 * u, 0, 7); c.fill();
      });
      txt(c, 'COAL', x + 37 * u, baseY - 24 * u, 10 * u, '#fff', 'center');
    }
    c.fillStyle = '#f2c09a'; c.beginPath(); c.arc(x, baseY - 88 * u, 14.5 * u, 0, 7); c.fill();
    c.fillStyle = '#3a2418'; // hair + bun
    c.beginPath(); c.arc(x, baseY - 93 * u, 14.5 * u, Math.PI * 0.95, Math.PI * 2.05); c.fill();
    c.beginPath(); c.arc(x + 13 * u, baseY - 100 * u, 6.5 * u, 0, 7); c.fill();
    c.fillStyle = '#d64533'; // red scarf, the warm accent in every frame
    rr(c, x - 15 * u, baseY - 79 * u, 31 * u, 9 * u, 4 * u); c.fill();
    c.beginPath(); c.moveTo(x + 8 * u, baseY - 72 * u); c.lineTo(x + 20 * u, baseY - 72 * u);
    c.lineTo(x + 15 * u, baseY - 52 * u); c.closePath(); c.fill();
    c.fillStyle = '#26221f';
    c.beginPath(); c.arc(x - 5 * u, baseY - 88 * u, 1.9 * u, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 5.5 * u, baseY - 88 * u, 1.9 * u, 0, 7); c.fill();
    c.strokeStyle = '#8a4b2a'; c.lineWidth = 2 * u;
    c.beginPath(); c.arc(x, baseY - 83 * u, 5.5 * u, 0.25, Math.PI - 0.25); c.stroke();
    rr(c, x - 30 * u, baseY + 5 * u, 60 * u, 19 * u, 9 * u); c.fillStyle = 'rgba(255,248,233,0.92)'; c.fill();
    txt(c, 'MINA', x, baseY + 19 * u, 13 * u, '#5b3a26', 'center');
  }
  function grandpa(c, x, baseY, h) {
    shadow(c, x, baseY + 4, h * 0.5);
    const u = h / 100;
    c.strokeStyle = '#4a3626'; c.lineWidth = 11 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 8 * u, baseY - 32 * u); c.lineTo(x - 12 * u, baseY - 2 * u); c.stroke();
    c.beginPath(); c.moveTo(x + 9 * u, baseY - 32 * u); c.lineTo(x + 14 * u, baseY - 2 * u); c.stroke();
    c.fillStyle = '#7a4a2b'; // brown coat
    c.beginPath(); c.moveTo(x - 20 * u, baseY - 28 * u); c.lineTo(x - 14 * u, baseY - 74 * u);
    c.lineTo(x + 15 * u, baseY - 74 * u); c.lineTo(x + 22 * u, baseY - 28 * u);
    c.closePath(); c.fill();
    c.strokeStyle = '#7a4a2b'; c.lineWidth = 10 * u;
    c.beginPath(); c.moveTo(x + 14 * u, baseY - 68 * u);
    c.lineTo(x + 30 * u, baseY - 92 * u); c.stroke(); // hand up on the chimney pipe
    c.beginPath(); c.moveTo(x - 14 * u, baseY - 68 * u);
    c.lineTo(x - 27 * u, baseY - 44 * u); c.stroke();
    c.strokeStyle = '#5b3a26'; c.lineWidth = 4.5 * u; // cane
    c.beginPath(); c.moveTo(x - 27 * u, baseY - 46 * u); c.lineTo(x - 31 * u, baseY - 2 * u); c.stroke();
    c.fillStyle = '#e8b58c'; c.beginPath(); c.arc(x, baseY - 86 * u, 13.5 * u, 0, 7); c.fill();
    c.fillStyle = '#e9e4da'; // beard
    c.beginPath(); c.moveTo(x - 11 * u, baseY - 84 * u);
    c.quadraticCurveTo(x, baseY - 58 * u, x + 11 * u, baseY - 84 * u);
    c.quadraticCurveTo(x, baseY - 76 * u, x - 11 * u, baseY - 84 * u); c.fill();
    c.fillStyle = '#33566b'; // flat cap
    c.beginPath(); c.ellipse(x, baseY - 97 * u, 15 * u, 6.5 * u, 0, Math.PI, 7); c.fill();
    c.fillRect(x - 4 * u, baseY - 99 * u, 24 * u, 4 * u);
    c.strokeStyle = '#26221f'; c.lineWidth = 1.8 * u; // glasses
    c.beginPath(); c.arc(x - 5.5 * u, baseY - 87 * u, 4.6 * u, 0, 7); c.stroke();
    c.beginPath(); c.arc(x + 5.5 * u, baseY - 87 * u, 4.6 * u, 0, 7); c.stroke();
    rr(c, x - 42 * u, baseY + 5 * u, 84 * u, 19 * u, 9 * u); c.fillStyle = 'rgba(255,248,233,0.92)'; c.fill();
    txt(c, 'GRANDPA', x, baseY + 19 * u, 13 * u, '#5b3a26', 'center');
  }
  function frostFigure(c, x, y, h) {
    c.save(); c.globalAlpha = 0.82;
    const u = h / 100;
    c.fillStyle = '#cfe9f7';
    c.beginPath(); c.moveTo(x - 34 * u, y); c.quadraticCurveTo(x - 26 * u, y - 62 * u, x, y - 66 * u);
    c.quadraticCurveTo(x + 28 * u, y - 62 * u, x + 36 * u, y); c.closePath(); c.fill();
    c.beginPath(); c.arc(x, y - 80 * u, 17 * u, 0, 7); c.fill();
    c.fillStyle = '#eaf7ff'; // icicle hair
    for (let i = -3; i <= 3; i++) {
      c.beginPath(); c.moveTo(x + i * 7 * u - 3.4 * u, y - 92 * u);
      c.lineTo(x + i * 7 * u + 3.4 * u, y - 92 * u);
      c.lineTo(x + i * 7 * u, y - (58 + Math.abs(i) * 4) * u); c.closePath(); c.fill();
    }
    c.fillStyle = '#1d4e6b';
    c.beginPath(); c.arc(x - 6 * u, y - 80 * u, 2.4 * u, 0, 7); c.fill();
    c.beginPath(); c.arc(x + 6 * u, y - 80 * u, 2.4 * u, 0, 7); c.fill();
    c.strokeStyle = '#1d4e6b'; c.lineWidth = 2.4 * u;
    c.beginPath(); c.arc(x, y - 68 * u, 6 * u, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    c.strokeStyle = '#cfe9f7'; c.lineWidth = 11 * u; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x - 24 * u, y - 52 * u);
    c.quadraticCurveTo(x - 58 * u, y - 44 * u, x - 72 * u, y - 24 * u); c.stroke();
    c.restore();
    txt(c, 'MOTHER FROST', x, y + 22, 15, '#eaf7ff', 'center');
  }
  function crackDraw(c, x, y, r, seed) {
    const rand = rng(seed || 5);
    c.save(); c.lineCap = 'round';
    for (const [color, width] of [['rgba(20,60,80,0.55)', 7], ['#ffffff', 4], ['#bfe9ff', 2]]) {
      c.strokeStyle = color; c.lineWidth = width;
      for (let b = 0; b < 9; b++) {
        const a = (b / 9) * Math.PI * 2 + rand() * 0.3;
        let px = x, py = y, ang = a;
        c.beginPath(); c.moveTo(px, py);
        const steps = 4;
        for (let i = 0; i < steps; i++) {
          ang += (rand() - 0.5) * 0.55;
          px += Math.cos(ang) * (r / steps); py += Math.sin(ang) * (r / steps);
          c.lineTo(px, py);
          if (i === 2) { // side branch
            const bx = px + Math.cos(ang + 0.8) * r * 0.3;
            const by = py + Math.sin(ang + 0.8) * r * 0.3;
            c.moveTo(px, py); c.lineTo(bx, by); c.moveTo(px, py);
          }
        }
        c.stroke();
      }
      // concentric fracture rings
      c.lineWidth = width * 0.55;
      for (const f of [0.42, 0.72]) {
        c.beginPath();
        for (let i = 0; i <= 9; i++) {
          const a = (i / 9) * Math.PI * 2;
          const rad = r * f * (0.86 + rand() * 0.28);
          const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
          if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
        }
        c.stroke();
      }
    }
    c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill();
    c.restore();
  }
  function suitIcon(c, suit, x, y, s, color) {
    c.save(); c.fillStyle = color; c.strokeStyle = color;
    if (suit === 'ember') {
      c.beginPath(); c.moveTo(x, y - s);
      c.quadraticCurveTo(x + s * 0.85, y - s * 0.1, x + s * 0.55, y + s * 0.55);
      c.quadraticCurveTo(x + s * 0.3, y + s, x, y + s);
      c.quadraticCurveTo(x - s * 0.3, y + s, x - s * 0.55, y + s * 0.55);
      c.quadraticCurveTo(x - s * 0.85, y - s * 0.1, x, y - s); c.fill();
      c.fillStyle = '#ffd66e';
      c.beginPath(); c.moveTo(x, y - s * 0.25);
      c.quadraticCurveTo(x + s * 0.4, y + s * 0.35, x, y + s * 0.8);
      c.quadraticCurveTo(x - s * 0.4, y + s * 0.35, x, y - s * 0.25); c.fill();
    } else if (suit === 'glass') {
      c.lineWidth = s * 0.22; c.strokeRect(x - s * 0.75, y - s * 0.9, s * 1.5, s * 1.8);
      c.beginPath(); c.moveTo(x, y - s * 0.9); c.lineTo(x, y + s * 0.9);
      c.moveTo(x - s * 0.75, y); c.lineTo(x + s * 0.75, y); c.stroke();
    } else if (suit === 'seed') {
      c.lineWidth = s * 0.24; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x, y + s); c.quadraticCurveTo(x, y, x, y - s * 0.4); c.stroke();
      c.beginPath(); c.ellipse(x - s * 0.48, y - s * 0.55, s * 0.55, s * 0.3, -0.7, 0, 7); c.fill();
      c.beginPath(); c.ellipse(x + s * 0.48, y - s * 0.8, s * 0.55, s * 0.3, 0.7, 0, 7); c.fill();
    } else {
      c.beginPath(); c.moveTo(x, y - s);
      c.quadraticCurveTo(x + s * 0.8, y + s * 0.15, x + s * 0.62, y + s * 0.55);
      c.quadraticCurveTo(x + s * 0.4, y + s, x, y + s);
      c.quadraticCurveTo(x - s * 0.4, y + s, x - s * 0.62, y + s * 0.55);
      c.quadraticCurveTo(x - s * 0.8, y + s * 0.15, x, y - s); c.fill();
    }
    c.restore();
  }
  return { SERIF, SANS, rng, rr, txt, fitTxt, wrap, panel, shadow, pine, sky, grain,
    crop, stove, mina, grandpa, frostFigure, crackDraw, suitIcon };
})();
if (typeof window !== 'undefined') window.THAW_ART = ART;
