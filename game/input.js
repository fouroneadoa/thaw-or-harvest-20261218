// THAW OR HARVEST — input + boot: mouse and keyboard play the same priced
// decision (click a card and a bed, then STOKE / HARVEST / VENT, or keys
// 1-5 + Q/W/E, Space stokes, Enter starts/retries, M mutes). Sound is
// generated WebAudio, no files, no network. ?shot=cover|title|boss|win
// renders the four screenshot moments from the same code.
'use strict';
(() => {
  const E = window.THAW_ENGINE, R = window.THAW_RENDER, SC = window.THAW_SCENES;
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const seed = Number(params.get('seed') || 20261218);
  const shot = params.get('shot');
  let state = E.coverState();
  state.screen = 'title';
  let hits = [];
  let muted = false;
  let audio = null;

  function tone(freq, dur, type, gain) {
    if (muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audio.createOscillator(), g = audio.createGain();
      osc.type = type || 'sine'; osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.08, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
      osc.connect(g); g.connect(audio.destination);
      osc.start(); osc.stop(audio.currentTime + dur);
    } catch (err) { /* sound is optional */ }
  }
  function soundFor(action) {
    if (action === 'stoke') { tone(196, 0.35, 'triangle', 0.1); tone(294, 0.3, 'sine', 0.06); }
    else if (action === 'harvest') { tone(523, 0.18, 'sine', 0.08); tone(784, 0.22, 'sine', 0.06); }
    else if (action === 'vent') tone(330, 0.4, 'sawtooth', 0.03);
    else if (action === 'crack') tone(1180, 0.12, 'square', 0.025);
    else tone(440, 0.15, 'sine', 0.06);
  }
  function draw() {
    if (shot === 'cover') hits = R.play(ctx, E.coverState(), 'cover');
    else if (shot === 'boss') hits = R.play(ctx, E.bossState(), 'boss');
    else if (shot === 'title') hits = SC.title(ctx, state);
    else if (shot === 'win') hits = SC.win(ctx, E.winState());
    else if (state.screen === 'title') hits = SC.title(ctx, state);
    else if (state.screen === 'win') hits = SC.win(ctx, state);
    else if (state.screen === 'loss') hits = SC.loss(ctx, state);
    else {
      hits = R.play(ctx, state, 'live');
      if (state.draft) SC.draft(ctx, state);
    }
  }
  function start() {
    state = E.newGame(seed);
    soundFor('start');
    draw();
  }
  function act(action) {
    if (state.screen !== 'play' || state.draft) return;
    const crackBefore = state.crack;
    E.applyAction(state, action, E.mulberry32(seed + state.stats.turns * 13));
    soundFor(action);
    if (state.stats.shatters > 0 && crackBefore >= 16) soundFor('crack');
    if (state.screen === 'win') { tone(659, 0.4, 'sine', 0.09); tone(880, 0.5, 'sine', 0.07); }
    draw();
  }
  function pick(i) {
    if (state.draft) { E.pickDraft(state, i); soundFor('harvest'); }
    else if (i < state.hand.length) { state.selected = i; soundFor('select'); }
    draw();
  }
  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (1280 / rect.width);
    const y = (ev.clientY - rect.top) * (800 / rect.height);
    const hit = hits.slice().reverse().find((h) =>
      x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h);
    if (!hit) return;
    if (hit.kind === 'start' || hit.kind === 'retry') start();
    else if (hit.kind === 'action') act(hit.action);
    else if (hit.kind === 'card') pick(hit.index);
    else if (hit.kind === 'draft') pick(hit.index);
    else if (hit.kind === 'bed') { state.bed = hit.index; soundFor('select'); draw(); }
  });
  window.addEventListener('keydown', (ev) => {
    const k = ev.key.toLowerCase();
    if (k === 'm') { muted = !muted; return; }
    if (k === 'enter') {
      if (state.screen !== 'play') start();
      else if (state.draft) pick(0);
      return;
    }
    if (state.screen !== 'play') return;
    if (k >= '1' && k <= '5') pick(Number(k) - 1);
    else if (k === 'q' || k === ' ') { ev.preventDefault(); act('stoke'); }
    else if (k === 'w') act('harvest');
    else if (k === 'e') act('vent');
    else if (k === 'arrowleft') { state.bed = (state.bed + 2) % 3; draw(); }
    else if (k === 'arrowright') { state.bed = (state.bed + 1) % 3; draw(); }
  });
  window.THAW_GAME = { get state() { return state; }, start, act, draw };
  draw();
})();
