// Twin Postcards: Archipelago Atlas — game state, input, HUD and modes.
// Two near-identical postcards side by side; click a difference on either
// card. Seven modes change the rules (timer, lives, mirroring, marathon…),
// 24 postcard scenes × 11 differences = 264 differences in the atlas.

import { THEMES } from './themes.js';
import { MODES, generateScene, hitDifference, dailySeed, hashSeed, PANEL_W, PANEL_H } from './generator.js';
import { drawSceneSvg } from './artwork.js';
import * as sfx from './audio.js';

const $ = (id) => document.getElementById(id);
const els = {
  sceneName: $('sceneName'), sceneSub: $('sceneSub'), modeStrip: $('modeStrip'),
  leftCount: $('leftCount'), foundLabel: $('foundLabel'), timerLabel: $('timerLabel'),
  progressFill: $('progressFill'), timerFill: $('timerFill'), scoreLabel: $('scoreLabel'),
  comboLabel: $('comboLabel'), livesLabel: $('livesLabel'), livesCaption: $('livesCaption'),
  starsLabel: $('starsLabel'), panelA: $('panelA'), panelB: $('panelB'),
  wrapA: $('wrapA'), wrapB: $('wrapB'), markersA: $('markersA'), markersB: $('markersB'),
  captionA: $('captionA'), captionB: $('captionB'), postmarkB: $('postmarkB'),
  hintBtn: $('hintBtn'), lensBtn: $('lensBtn'), blinkBtn: $('blinkBtn'),
  pauseBtn: $('pauseBtn'), restartBtn: $('restartBtn'), nextBtn: $('nextBtn'),
  casebookEntries: $('casebookEntries'), overlay: $('overlay'), overlayCard: $('overlayCard'),
  toast: $('toast'), status: $('status'), lens: $('lens'), lensInner: $('lensInner'),
  cursorRing: $('cursorRing'), blinkLayer: $('blinkLayer'),
};

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const state = {
  mode: MODES[0], themeIndex: 0, baseSeed: Number(params.get('seed')) || 7,
  scene: null, found: new Set(), score: 0, combo: 1, comboAt: 0,
  timeLeft: 0, timeTotal: 0, lives: 0, hintsLeft: 0, hintsUsed: 0, mistakes: 0,
  paused: false, over: false, lensOn: false, blinkOn: false, blinkTimer: null,
  cleared: 0, casebook: [], cursor: { panel: 'A', x: PANEL_W / 2, y: PANEL_H / 2 },
  timerId: null, hintDiffId: null,
};

// ---- persistent progress (stars per postcard, achievements, best score) ----
const store = {
  load() {
    try { return JSON.parse(localStorage.getItem('twin-postcards-v1')) || {}; } catch { return {}; }
  },
  save(data) { try { localStorage.setItem('twin-postcards-v1', JSON.stringify(data)); } catch { /* private mode */ } },
};
const progress = Object.assign({ stars: {}, achievements: [], best: 0 }, store.load());

function toast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  clearTimeout(toast._id);
  toast._id = setTimeout(() => els.toast.classList.remove('show'), 2600);
}

function award(id, label) {
  if (progress.achievements.includes(id)) return;
  progress.achievements.push(id);
  store.save(progress);
  toast(`🏅 Achievement: ${label}`);
}

const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
const prettyType = (type) => type.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase();
const starsText = (n) => '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n);

function sceneSeedFor(themeIndex) {
  if (state.mode.id === 'daily') return dailySeed().seed;
  return hashSeed(`${state.mode.id}:${state.baseSeed}:${themeIndex}:${state.cleared}`);
}

// ---- scene setup -----------------------------------------------------------
function startScene(themeIndex, keepRun = false) {
  state.themeIndex = ((themeIndex % THEMES.length) + THEMES.length) % THEMES.length;
  if (state.mode.id === 'daily') state.themeIndex = dailySeed().themeIndex;
  state.scene = generateScene(state.themeIndex, sceneSeedFor(state.themeIndex), state.mode.diffs);
  state.found = new Set();
  state.casebook = [];
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintDiffId = null;
  state.over = false;
  state.paused = false;
  if (!keepRun) {
    state.score = 0; state.combo = 1; state.cleared = 0;
    state.lives = state.mode.lives;
    state.hintsLeft = state.mode.hints;
    state.timeTotal = state.mode.seconds;
    state.timeLeft = state.mode.seconds;
  } else if (state.mode.endless) {
    state.hintsLeft = Math.max(state.hintsLeft, 1);
  } else {
    state.timeTotal = state.mode.seconds;
    state.timeLeft = state.mode.seconds;
    state.hintsLeft = state.mode.hints;
    if (state.mode.lives) state.lives = state.mode.lives;
  }
  hideOverlay();
  stopBlink();
  renderScene();
  updateHud();
  els.nextBtn.hidden = true;
  els.status.textContent = `${state.scene.theme.name}: find ${state.mode.diffs} differences.`;
}

function panelSvg(panel) {
  const inner = drawSceneSvg(state.scene, panel, panel.toLowerCase());
  if (panel === 'B' && state.mode.mirror) {
    return `<g transform="translate(${PANEL_W},0) scale(-1,1)">${inner}</g>`;
  }
  return inner;
}

function renderScene() {
  const { theme } = state.scene;
  els.sceneName.textContent = theme.name;
  els.sceneSub.textContent = state.mode.id === 'daily'
    ? `Daily postcard · ${dailySeed().key} · ${theme.place}`
    : `Postcard № ${state.themeIndex + 1} of 24 · ${theme.place} · ${state.mode.name}`;
  els.panelA.innerHTML = panelSvg('A');
  els.panelB.innerHTML = panelSvg('B');
  els.captionA.textContent = `The card as posted — ${theme.place}`;
  els.captionB.textContent = state.mode.mirror
    ? 'The twin, printed mirrored ◐'
    : 'The twin that arrived — 11 things changed';
  els.postmarkB.textContent = state.mode.mirror ? 'MIRROR' : 'TWIN';
  renderMarkers();
  renderCasebook();
}

function markerPos(diff, panel) {
  let x = panel === 'B' ? diff.xB : diff.x;
  const y = panel === 'B' ? diff.yB : diff.y;
  if (panel === 'B' && state.mode.mirror) x = PANEL_W - x;
  return { left: `${(x / PANEL_W) * 100}%`, top: `${(y / PANEL_H) * 100}%` };
}

function renderMarkers() {
  for (const panel of ['A', 'B']) {
    const layer = panel === 'A' ? els.markersA : els.markersB;
    layer.innerHTML = '';
    let n = 0;
    for (const diff of state.scene.differences) {
      if (!state.found.has(diff.id)) continue;
      n++;
      const el = document.createElement('div');
      el.className = 'marker';
      const size = Math.max(44, diff.r * 1.55);
      el.style.width = el.style.height = `${size}px`;
      Object.assign(el.style, markerPos(diff, panel));
      el.innerHTML = `<span class="badge">${n}</span>`;
      layer.appendChild(el);
    }
    if (state.hintDiffId !== null && !state.found.has(state.hintDiffId)) {
      const diff = state.scene.differences[state.hintDiffId];
      const ring = document.createElement('div');
      ring.className = 'hint-ring';
      ring.style.width = ring.style.height = '92px';
      Object.assign(ring.style, markerPos(diff, panel));
      layer.appendChild(ring);
    }
  }
}

function renderCasebook() {
  els.casebookEntries.innerHTML = state.casebook.length
    ? state.casebook.slice(-4).join(' · ')
    : 'Nothing stamped yet — click a difference on either card.';
}

function currentStars() {
  if (state.found.size < state.mode.diffs) return 0;
  let stars = 3;
  if (state.mistakes >= 2 || state.hintsUsed >= 2) stars = 2;
  if (state.mistakes >= 5 || state.hintsUsed >= 3) stars = 1;
  return stars;
}

function updateHud() {
  const left = state.mode.diffs - state.found.size;
  els.leftCount.textContent = left;
  els.foundLabel.textContent = `Found ${state.found.size} / ${state.mode.diffs}` +
    (state.mode.endless ? ` · card ${state.cleared + 1} of the marathon` : '');
  els.progressFill.style.width = `${(state.found.size / state.mode.diffs) * 100}%`;
  els.scoreLabel.textContent = state.score.toLocaleString('en-US');
  els.comboLabel.textContent = `×${state.combo}`;
  els.comboLabel.classList.toggle('hot', state.combo >= 3);
  els.livesLabel.textContent = state.mode.lives ? '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, state.mode.lives - state.lives)) : '∞';
  els.livesCaption.textContent = state.mode.lives ? 'lives' : 'no lives';
  els.starsLabel.textContent = starsText(Math.max(currentStars(), progress.stars[state.themeIndex] || 0));
  els.hintBtn.innerHTML = `💡 Hint (${state.hintsLeft > 90 ? '∞' : state.hintsLeft}) <kbd>H</kbd>`;
  els.hintBtn.disabled = state.hintsLeft <= 0 || state.over;
  if (state.mode.seconds === 0) {
    els.timerLabel.textContent = '∞ zen';
    els.timerFill.style.width = '100%';
    els.timerLabel.classList.remove('danger');
  } else {
    els.timerLabel.textContent = fmtTime(state.timeLeft);
    els.timerFill.style.width = `${Math.max(0, (state.timeLeft / Math.max(1, state.timeTotal)) * 100)}%`;
    els.timerLabel.classList.toggle('danger', state.timeLeft <= 20 && !state.over);
  }
  document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('active', b.dataset.mode === state.mode.id));
}

// ---- mode strip ------------------------------------------------------------
function renderModeStrip() {
  els.modeStrip.innerHTML = '';
  for (const mode of MODES) {
    const btn = document.createElement('button');
    btn.className = 'mode-btn';
    btn.dataset.mode = mode.id;
    btn.title = mode.blurb;
    const meta = mode.seconds ? `${fmtTime(mode.seconds)}${mode.lives ? ` · ${mode.lives}♥` : ''}` : 'no timer';
    btn.innerHTML = `<span class="mode-icon">${mode.icon}</span><span class="mode-name">${mode.name}</span><span class="mode-meta">${meta}</span>`;
    btn.addEventListener('click', () => { sfx.playClick(); setMode(mode.id); });
    els.modeStrip.appendChild(btn);
  }
}

function setMode(modeId, themeIndex = state.themeIndex) {
  state.mode = MODES.find((m) => m.id === modeId) || MODES[0];
  startScene(themeIndex);
  toast(`${state.mode.icon} ${state.mode.name} — ${state.mode.blurb}`);
}

// ---- clicking --------------------------------------------------------------
function panelCoords(event, wrap, panel) {
  const rect = wrap.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * PANEL_W;
  const y = ((event.clientY - rect.top) / rect.height) * PANEL_H;
  if (x < 0 || x > PANEL_W || y < 0 || y > PANEL_H) return null;
  const logicalX = panel === 'B' && state.mode.mirror ? PANEL_W - x : x;
  return { x: logicalX, y, displayX: x };
}

function onPanelClick(panel) {
  return (event) => {
    if (state.paused || state.over || !els.overlay.hidden) return;
    const pos = panelCoords(event, panel === 'A' ? els.wrapA : els.wrapB, panel);
    if (pos) guess(panel, pos.x, pos.y, pos.displayX);
  };
}

function guess(panel, x, y, displayX = x) {
  const diff = hitDifference(state.scene, state.found, x, y, panel);
  if (diff) {
    state.found.add(diff.id);
    const now = performance.now();
    state.combo = now - state.comboAt < 9000 ? Math.min(8, state.combo + (state.found.size > 1 ? 1 : 0)) : 1;
    state.comboAt = now;
    const gained = Math.round(100 * state.combo * state.mode.scoreMul);
    state.score += gained;
    if (state.hintDiffId === diff.id) state.hintDiffId = null;
    state.casebook.push(`<b>№${state.found.size}</b> the ${prettyType(diff.type)} ${diff.label} (+${gained})`);
    sfx.playFound(state.combo);
    if (state.found.size === 1) award('first-find', 'First Stamp — find your first difference');
    if (state.combo >= 5) award('combo-5', 'Hot Streak — reach a ×5 combo');
    renderMarkers();
    renderCasebook();
    updateHud();
    els.status.textContent = `Found ${state.found.size} of ${state.mode.diffs}. ${state.mode.diffs - state.found.size} left.`;
    if (state.found.size >= state.mode.diffs) winScene();
  } else {
    state.mistakes++;
    state.combo = 1;
    const wrap = panel === 'A' ? els.wrapA : els.wrapB;
    wrap.classList.remove('shake');
    void wrap.offsetWidth;
    wrap.classList.add('shake');
    const mark = document.createElement('div');
    mark.className = 'miss-mark';
    mark.textContent = '✕';
    mark.style.left = `${(displayX / PANEL_W) * 100}%`;
    mark.style.top = `${(y / PANEL_H) * 100}%`;
    (panel === 'A' ? els.markersA : els.markersB).appendChild(mark);
    setTimeout(() => mark.remove(), 650);
    sfx.playWrong();
    if (state.mode.lives) {
      state.lives--;
      toast(`✕ Not a difference — ${state.lives} ${state.lives === 1 ? 'life' : 'lives'} left`);
      if (state.lives <= 0) { updateHud(); return loseScene('Out of lives'); }
    } else if (state.mode.wrongPenalty && state.mode.seconds) {
      state.timeLeft = Math.max(0, state.timeLeft - state.mode.wrongPenalty);
      toast(`✕ Not a difference — −${state.mode.wrongPenalty}s`);
    } else if (state.mode.id !== 'drift') {
      toast('✕ Not a difference');
    }
    updateHud();
  }
}

// ---- win / lose ------------------------------------------------------------
function winScene() {
  state.over = true;
  const stars = currentStars();
  const timeBonus = state.mode.seconds ? Math.round(state.timeLeft * 5 * state.mode.scoreMul) : 0;
  state.score += timeBonus;
  if (stars > (progress.stars[state.themeIndex] || 0)) progress.stars[state.themeIndex] = stars;
  progress.best = Math.max(progress.best, state.score);
  store.save(progress);
  sfx.playWin();
  award('first-clear', 'Postcard Cleared — finish a scene');
  if (state.mode.mirror) award('mirror-clear', 'Mirror Reader — clear Mirror Mail');
  if (state.mode.id === 'daily') award('daily-clear', 'Daily Post — clear the Daily Postcard');
  if (Object.keys(progress.stars).length >= 24) award('atlas-complete', 'Full Atlas — clear all 24 postcards');
  updateHud();
  if (state.mode.endless) {
    state.cleared++;
    state.timeLeft += 25;
    state.timeTotal = Math.max(state.timeTotal, state.timeLeft);
    toast(`✉ Card cleared! +25s — marathon card ${state.cleared + 1}…`);
    setTimeout(() => { if (!SHOT) startScene((state.themeIndex + 5) % 24, true); }, 1400);
    return;
  }
  els.nextBtn.hidden = false;
  showOverlay(`
    <h2>✉ Postcard stamped!</h2>
    <div class="big-stars">${starsText(stars)}</div>
    <p><b>${state.scene.theme.name}</b> cleared in ${state.mode.name} mode —
       ${state.mistakes} wrong click${state.mistakes === 1 ? '' : 's'}, ${state.hintsUsed} hint${state.hintsUsed === 1 ? '' : 's'}${timeBonus ? `, time bonus +${timeBonus}` : ''}.</p>
    <p>Score <b>${state.score.toLocaleString('en-US')}</b> · best ${progress.best.toLocaleString('en-US')} ·
       atlas ${Object.keys(progress.stars).length}/24 postcards stamped</p>
    <div class="row">
      <button class="action primary" id="ovNext">Next postcard →</button>
      <button class="action" id="ovAtlas">🗺 Atlas</button>
      <button class="action" id="ovReplay">↻ Replay this card</button>
    </div>`);
  $('ovNext').addEventListener('click', () => startScene(state.themeIndex + 1, true));
  $('ovAtlas').addEventListener('click', showAtlas);
  $('ovReplay').addEventListener('click', () => startScene(state.themeIndex));
}

function loseScene(reason) {
  state.over = true;
  sfx.playLose();
  const left = state.mode.diffs - state.found.size;
  showOverlay(`
    <h2>📭 Returned to sender</h2>
    <p>${reason} on <b>${state.scene.theme.name}</b> (${state.mode.name}) —
       ${left} difference${left === 1 ? '' : 's'} still hiding.</p>
    <p>Score <b>${state.score.toLocaleString('en-US')}</b>${state.mode.endless ? ` · marathon survived ${state.cleared} card${state.cleared === 1 ? '' : 's'}` : ''}</p>
    <div class="row">
      <button class="action primary" id="ovRetry">↻ Try again</button>
      <button class="action" id="ovZen">❀ Switch to Drift Zen</button>
      <button class="action" id="ovAtlas2">🗺 Atlas</button>
    </div>`);
  $('ovRetry').addEventListener('click', () => startScene(state.themeIndex));
  $('ovZen').addEventListener('click', () => setMode('drift'));
  $('ovAtlas2').addEventListener('click', showAtlas);
  updateHud();
}

// ---- overlays: atlas + help ------------------------------------------------
function showOverlay(html) {
  els.overlayCard.innerHTML = html;
  els.overlay.hidden = false;
}
function hideOverlay() { els.overlay.hidden = true; els.overlay.style.position = ''; }

function showAtlas() {
  const cards = THEMES.map((theme, i) => {
    const mini = generateScene(i, hashSeed(`atlas:${i}`), 11);
    return `<button class="atlas-card${i === state.themeIndex ? ' current' : ''}" data-theme="${i}" title="${theme.name} — ${theme.place}">
      <svg viewBox="0 0 640 480">${drawSceneSvg(mini, 'A', `atlas${i}`)}</svg>
      <div class="atlas-name">№${i + 1} ${theme.name}</div>
      <div class="atlas-stars">${starsText(progress.stars[i] || 0)}</div>
    </button>`;
  }).join('');
  const stamped = Object.keys(progress.stars).length;
  showOverlay(`
    <h2>🗺 Archipelago Atlas</h2>
    <p>24 postcards · 264 differences · ${stamped}/24 stamped · click a card to play it in ${state.mode.name} mode</p>
    <div class="now-playing" style="display:flex;gap:12px;justify-content:center;margin:8px 0 2px">
      <svg viewBox="0 0 640 480" style="width:236px;border:2px solid rgba(46,42,79,.3);border-radius:5px">${panelSvg('A')}</svg>
      <svg viewBox="0 0 640 480" style="width:236px;border:2px solid rgba(217,83,79,.45);border-radius:5px">${panelSvg('B')}</svg>
    </div>
    <p style="margin:2px 0 0;font-style:italic;color:#6b6248">Now playing: ${state.scene.theme.name} — ${state.found.size}/${state.mode.diffs} found, ${state.mode.diffs - state.found.size} left</p>
    <div class="atlas-grid">${cards}</div>
    <div class="row"><button class="action primary" id="ovClose">Back to the postcards</button></div>`);
  els.overlayCard.querySelectorAll('.atlas-card').forEach((card) => {
    card.addEventListener('click', () => { sfx.playClick(); startScene(Number(card.dataset.theme)); });
  });
  $('ovClose').addEventListener('click', hideOverlay);
}

function showHelp() {
  showOverlay(`
    <h2>✉ How to play</h2>
    <p>Every postcard in the atlas was posted twice — and the twin arrived with
       <b>11 things changed</b>: something vanished, changed colour, size, pattern,
       flipped, moved, gained an accessory, or its small details changed count.
       Click the difference on <b>either</b> card. Found differences get a numbered
       stamp on both cards; the big red counter shows how many are left.</p>
    <div class="help-cols">
      <div><b>Modes</b> — Voyage (campaign), Cartographer (lives), Monsoon Blitz (75s),
        Drift Zen (no timer), Daily Postcard (date seed), Endless Atlas (marathon),
        Mirror Mail (right card mirrored).</div>
      <div><b>Tools</b> — Hint rings one hiding difference, Magnifier zooms under your
        cursor, Blink compare flashes the original over the twin.</div>
      <div><b>Keys</b> — <kbd>H</kbd> hint · <kbd>M</kbd> magnifier · <kbd>B</kbd> blink ·
        <kbd>P</kbd> pause · <kbd>R</kbd> new card · <kbd>A</kbd> atlas ·
        <kbd>1</kbd>–<kbd>7</kbd> modes · arrows + <kbd>Enter</kbd> keyboard cursor.</div>
      <div><b>Scoring</b> — fast consecutive finds build a combo multiplier;
        wrong clicks cost time or a life depending on mode. Clear a card for up to ★★★.</div>
    </div>
    <div class="row"><button class="action primary" id="ovClose">Start spotting</button></div>`);
  $('ovClose').addEventListener('click', hideOverlay);
}

// ---- tools: hint, magnifier, blink, pause ----------------------------------
function useHint() {
  if (state.over || state.paused || state.hintsLeft <= 0) return;
  const unfound = state.scene.differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintDiffId = diff.id;
  state.hintsUsed++;
  if (state.hintsLeft < 90) state.hintsLeft--;
  state.combo = 1;
  sfx.playHint();
  renderMarkers();
  updateHud();
  toast(`💡 Hint: look near the ${prettyType(diff.type)}…`);
  setTimeout(() => { if (state.hintDiffId === diff.id) { state.hintDiffId = null; renderMarkers(); } }, 4200);
}

function setLens(on) {
  state.lensOn = on;
  els.lensBtn.classList.toggle('on', on);
  if (!on) els.lens.hidden = true;
}

function moveLens(event, panel) {
  if (!state.lensOn) return;
  const wrap = panel === 'A' ? els.wrapA : els.wrapB;
  const rect = wrap.getBoundingClientRect();
  const zoom = 2.3;
  els.lens.hidden = false;
  els.lens.style.left = `${event.clientX}px`;
  els.lens.style.top = `${event.clientY}px`;
  els.lensInner.innerHTML = `<svg viewBox="0 0 640 480" width="${rect.width * zoom}" height="${rect.height * zoom}">${panelSvg(panel)}</svg>`;
  els.lensInner.style.left = `${79 - (event.clientX - rect.left) * zoom}px`;
  els.lensInner.style.top = `${79 - (event.clientY - rect.top) * zoom}px`;
}

function stopBlink() {
  state.blinkOn = false;
  els.blinkBtn.classList.remove('on');
  els.blinkLayer.hidden = true;
  if (state.blinkTimer) clearInterval(state.blinkTimer);
  state.blinkTimer = null;
}

function toggleBlink() {
  if (state.blinkOn) return stopBlink();
  state.blinkOn = true;
  els.blinkBtn.classList.add('on');
  els.blinkLayer.innerHTML = `<svg viewBox="0 0 640 480">${panelSvg('A')}</svg>`;
  let show = false;
  state.blinkTimer = setInterval(() => {
    show = !show;
    els.blinkLayer.hidden = !show;
  }, 480);
  toast('◐ Blink compare: the original flashes over the twin — watch what flickers');
}

function togglePause() {
  if (state.over) return;
  state.paused = !state.paused;
  if (state.paused) {
    showOverlay(`<h2>⏸ Paused</h2><p>The postcards wait patiently. ${state.mode.diffs - state.found.size} differences left on ${state.scene.theme.name}.</p>
      <div class="row"><button class="action primary" id="ovResume">Resume</button></div>`);
    $('ovResume').addEventListener('click', togglePause);
  } else hideOverlay();
}

// ---- timer -----------------------------------------------------------------
function tick() {
  if (SHOT || state.paused || state.over || !els.overlay.hidden) return;
  if (state.mode.seconds === 0) return;
  state.timeLeft -= 0.2;
  // Combo cools off after 9 quiet seconds (faster in Monsoon).
  const coolMs = state.mode.id === 'monsoon' ? 4500 : 9000;
  if (state.combo > 1 && performance.now() - state.comboAt > coolMs) state.combo = 1;
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    updateHud();
    loseScene(state.mode.endless ? 'The marathon clock ran out' : 'Time ran out');
    return;
  }
  updateHud();
}

// ---- keyboard --------------------------------------------------------------
function moveCursor(dx, dy) {
  state.cursor.x = Math.max(10, Math.min(PANEL_W - 10, state.cursor.x + dx));
  state.cursor.y = Math.max(10, Math.min(PANEL_H - 10, state.cursor.y + dy));
  const wrap = state.cursor.panel === 'A' ? els.wrapA : els.wrapB;
  const stage = $('stage').getBoundingClientRect();
  const rect = wrap.getBoundingClientRect();
  els.cursorRing.hidden = false;
  els.cursorRing.style.left = `${rect.left - stage.left + (state.cursor.x / PANEL_W) * rect.width}px`;
  els.cursorRing.style.top = `${rect.top - stage.top + (state.cursor.y / PANEL_H) * rect.height}px`;
}

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'm') setLens(!state.lensOn);
  else if (key === 'b') toggleBlink();
  else if (key === 'p' || key === 'escape') { if (!els.overlay.hidden && !state.paused) hideOverlay(); else togglePause(); }
  else if (key === 'r') startScene(state.themeIndex);
  else if (key === 'a') showAtlas();
  else if (key === '?') showHelp();
  else if (key >= '1' && key <= '7') setMode(MODES[Number(key) - 1].id);
  else if (key === 'tab') { event.preventDefault(); state.cursor.panel = state.cursor.panel === 'A' ? 'B' : 'A'; moveCursor(0, 0); }
  else if (key.startsWith('arrow')) {
    event.preventDefault();
    const step = event.shiftKey ? 42 : 16;
    moveCursor(key === 'arrowleft' ? -step : key === 'arrowright' ? step : 0,
               key === 'arrowup' ? -step : key === 'arrowdown' ? step : 0);
  } else if (key === 'enter' && !els.cursorRing.hidden) {
    const x = state.cursor.panel === 'B' && state.mode.mirror ? PANEL_W - state.cursor.x : state.cursor.x;
    guess(state.cursor.panel, x, state.cursor.y, state.cursor.x);
  }
});

// ---- wire up ---------------------------------------------------------------
els.wrapA.addEventListener('click', onPanelClick('A'));
els.wrapB.addEventListener('click', onPanelClick('B'));
els.wrapA.addEventListener('mousemove', (e) => moveLens(e, 'A'));
els.wrapB.addEventListener('mousemove', (e) => moveLens(e, 'B'));
els.wrapA.addEventListener('mouseleave', () => { els.lens.hidden = true; });
els.wrapB.addEventListener('mouseleave', () => { els.lens.hidden = true; });
els.hintBtn.addEventListener('click', useHint);
els.lensBtn.addEventListener('click', () => setLens(!state.lensOn));
els.blinkBtn.addEventListener('click', toggleBlink);
els.pauseBtn.addEventListener('click', togglePause);
els.restartBtn.addEventListener('click', () => startScene(state.themeIndex));
els.nextBtn.addEventListener('click', () => startScene(state.themeIndex + 1, true));
$('atlasBtn').addEventListener('click', showAtlas);
$('helpBtn').addEventListener('click', showHelp);
$('soundBtn').addEventListener('click', (e) => {
  sfx.setMuted(!sfx.isMuted());
  e.currentTarget.textContent = sfx.isMuted() ? '♪ Muted' : '♪ Sound';
  if (!sfx.isMuted()) sfx.playClick();
});

// ---- screenshot presets (?shot=cover|atlas|detail&seed=N) -------------------
function prefind(count, score, combo, timeLeft) {
  const spread = [...state.scene.differences].sort((a, b) => a.id - b.id);
  for (let i = 0; i < count; i++) {
    const diff = spread[Math.floor((i * spread.length) / count)];
    state.found.add(diff.id);
    state.casebook.push(`<b>№${state.found.size}</b> the ${prettyType(diff.type)} ${diff.label} (+${100 * (i + 1)})`);
  }
  state.score = score;
  state.combo = combo;
  state.timeLeft = timeLeft;
  renderMarkers();
  renderCasebook();
  updateHud();
}

function applyShotPreset() {
  if (SHOT === 'cover') {
    setMode('voyage', 0);
    prefind(5, 2450, 4, 134);
  } else if (SHOT === 'atlas') {
    setMode('voyage', 4);
    [3, 2, 3, 1, 3, 2, 0, 3, 2, 1].forEach((s, i) => { if (s) progress.stars[i] = s; });
    prefind(3, 900, 2, 152);
    showAtlas();
    els.overlay.style.position = 'fixed';
    els.overlay.style.inset = '0';
  } else if (SHOT === 'detail') {
    setMode('mirror', 20);
    prefind(4, 3100, 3, 47);
    const unfound = state.scene.differences.find((d) => !state.found.has(d.id));
    state.hintDiffId = unfound.id;
    state.hintsLeft = 2;
    renderMarkers();
    updateHud();
    setLens(true);
    requestAnimationFrame(() => {
      const rect = els.wrapB.getBoundingClientRect();
      const dispX = PANEL_W - unfound.xB;
      const clientX = rect.left + (dispX / PANEL_W) * rect.width;
      const clientY = rect.top + (unfound.yB / PANEL_H) * rect.height;
      moveLens({ clientX: clientX - 64, clientY: clientY - 58 }, 'B');
    });
  }
}

renderModeStrip();
if (SHOT) applyShotPreset();
else setMode(params.get('mode') || 'voyage', Number(params.get('theme')) || 0);
state.timerId = setInterval(tick, 200);
