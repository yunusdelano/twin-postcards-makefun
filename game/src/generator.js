// Twin Postcards generator: seeded scene building + the seven play modes.
// A scene is a list of placed objects (panel A). Panel B is a deep copy in
// which exactly `diffCount` objects each receive exactly one mutation, so a
// difference is always one object changing one property — test.mjs proves it.

import { THEMES, TYPE_ZONE, PALETTES } from './themes.js';

export const PANEL_W = 640;
export const PANEL_H = 480;
export const DIFFS_PER_SCENE = 11;

export const MODES = [
  { id: 'voyage', name: 'Voyage', icon: '✉', blurb: 'The classic atlas campaign: clear all 24 postcards in order.', seconds: 180, lives: 0, hints: 3, diffs: 11, scoreMul: 1, wrongPenalty: 5, mirror: false, endless: false },
  { id: 'cartographer', name: 'Cartographer', icon: '◎', blurb: 'Timed survey with three lives. A wrong click costs a life.', seconds: 150, lives: 3, hints: 2, diffs: 11, scoreMul: 1.5, wrongPenalty: 0, mirror: false, endless: false },
  { id: 'monsoon', name: 'Monsoon Blitz', icon: 'ϟ', blurb: '75 seconds, combo decays fast, wrong clicks steal 6 seconds.', seconds: 75, lives: 0, hints: 1, diffs: 11, scoreMul: 2, wrongPenalty: 6, mirror: false, endless: false },
  { id: 'drift', name: 'Drift Zen', icon: '❀', blurb: 'No timer, no penalty, hints recharge. Just the postcards.', seconds: 0, lives: 0, hints: 99, diffs: 11, scoreMul: 0.5, wrongPenalty: 0, mirror: false, endless: false },
  { id: 'daily', name: 'Daily Postcard', icon: '☀', blurb: 'One scene seeded by today\u2019s date — same card for everyone.', seconds: 180, lives: 0, hints: 3, diffs: 11, scoreMul: 1.25, wrongPenalty: 5, mirror: false, endless: false, daily: true },
  { id: 'endless', name: 'Endless Atlas', icon: '∞', blurb: 'Marathon: each cleared card adds 25s. Three lives for the run.', seconds: 120, lives: 3, hints: 2, diffs: 11, scoreMul: 1.25, wrongPenalty: 0, mirror: false, endless: true },
  { id: 'mirror', name: 'Mirror Mail', icon: '◐', blurb: 'The right postcard is printed mirrored. Think in reverse.', seconds: 210, lives: 0, hints: 3, diffs: 11, scoreMul: 1.75, wrongPenalty: 5, mirror: true, endless: false },
];

export function hashSeed(text) {
  let h = 2166136261;
  for (let i = 0; i < String(text).length; i++) {
    h ^= String(text).charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function makeRng(seed) {
  let a = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
  if (a === 0) a = 0x9e3779b9;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
function shuffled(rng, arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const ZONE_Y = { sky: [52, 168], mid: [196, 338], low: [344, 442] };
const ZONE_S = { sky: [30, 46], mid: [52, 84], low: [36, 62] };

// Place objects on a jittered lattice per zone so the scene is dense but
// every object stays individually clickable.
function placeObjects(rng, theme) {
  const palette = PALETTES[Math.floor(rng() * PALETTES.length)];
  const objects = [];
  let id = 0;
  const plan = [['sky', 7], ['mid', 11], ['low', 12]];
  for (const [zone, count] of plan) {
    const pool = theme.pool.filter((t) => TYPE_ZONE[t] === zone);
    const fallback = Object.keys(TYPE_ZONE).filter((t) => TYPE_ZONE[t] === zone);
    const cols = shuffled(rng, Array.from({ length: count }, (_, i) => i));
    for (let i = 0; i < count; i++) {
      // Prefer the theme pool, but never let one type dominate the card:
      // a harbor with five lighthouses reads as noise, not a place.
      let type = pool.length && rng() < 0.88 ? pick(rng, pool) : pick(rng, fallback);
      for (let tries = 0; tries < 6 && objects.filter((o) => o.type === type).length >= 2; tries++) {
        type = pool.length && rng() < 0.8 ? pick(rng, pool) : pick(rng, fallback);
      }
      const [y0, y1] = ZONE_Y[zone];
      const [s0, s1] = ZONE_S[zone];
      const cellW = (PANEL_W - 72) / count;
      const x = 36 + cellW * (cols[i] + 0.5) + (rng() - 0.5) * cellW * 0.55;
      // Stagger rows inside the zone so neighbours do not sit on one line.
      const row = i % 3;
      const y = y0 + ((y1 - y0) * (row + 0.5)) / 3 + (rng() - 0.5) * 26;
      objects.push({
        id: id++, type, zone,
        x: Math.round(Math.max(34, Math.min(PANEL_W - 34, x))),
        y: Math.round(Math.max(30, Math.min(PANEL_H - 26, y))),
        s: Math.round(s0 + rng() * (s1 - s0)),
        flip: rng() < 0.5,
        color: pick(rng, palette),
        color2: pick(rng, palette),
        pattern: pick(rng, ['plain', 'stripes', 'dots', 'checks']),
        count: 2 + Math.floor(rng() * 3), // 2..4 small elements
        accessory: rng() < 0.35 ? pick(rng, ['ribbon', 'star', 'hat']) : 'none',
        rot: Math.round((rng() - 0.5) * 8),
        hidden: false,
      });
    }
  }
  // Draw order: sky behind, then mid, then foreground; taller = further back.
  return objects.sort((a, b) => a.y - b.y).map((o, i) => ({ ...o, id: i }));
}

const MUTATIONS = ['vanish', 'recolor', 'resize', 'flip', 'accessory', 'pattern', 'shift', 'count'];

function mutate(rng, obj, palette) {
  const kind = pick(rng, MUTATIONS);
  const b = { ...obj };
  let label = '';
  if (kind === 'vanish') { b.hidden = true; label = 'vanished'; }
  else if (kind === 'recolor') {
    const others = palette.filter((c) => c !== obj.color);
    b.color = pick(rng, others); label = 'changed colour';
  } else if (kind === 'resize') {
    b.s = Math.max(22, Math.round(obj.s * (rng() < 0.5 ? 0.68 : 1.38))); label = 'changed size';
  } else if (kind === 'flip') { b.flip = !obj.flip; label = 'flipped over'; }
  else if (kind === 'accessory') {
    b.accessory = obj.accessory === 'none' ? pick(rng, ['ribbon', 'star', 'hat']) : 'none';
    label = obj.accessory === 'none' ? 'gained an accessory' : 'lost its accessory';
  } else if (kind === 'pattern') {
    b.pattern = pick(rng, ['plain', 'stripes', 'dots', 'checks'].filter((p) => p !== obj.pattern));
    label = 'changed pattern';
  } else if (kind === 'shift') {
    const dx = (rng() < 0.5 ? -1 : 1) * (20 + Math.round(rng() * 14));
    b.x = Math.max(30, Math.min(PANEL_W - 30, obj.x + dx)); label = 'moved sideways';
  } else { // count
    b.count = obj.count >= 4 ? obj.count - 2 : obj.count + 2; label = 'changed its small details';
  }
  return { b, kind, label };
}

export function generateScene(themeIndex, seed, diffCount = DIFFS_PER_SCENE) {
  const theme = THEMES[((themeIndex % THEMES.length) + THEMES.length) % THEMES.length];
  const rng = makeRng(`${theme.id}:${seed}`);
  const objectsA = placeObjects(rng, theme);
  const palette = [...new Set(objectsA.flatMap((o) => [o.color, o.color2]))];
  // Choose difference targets spread across zones, preferring larger objects
  // (fair to spot) and keeping them apart so markers never overlap.
  const candidates = shuffled(rng, objectsA.filter((o) => o.s >= 34));
  const chosen = [];
  for (const c of candidates) {
    if (chosen.length >= diffCount) break;
    if (chosen.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > 74)) chosen.push(c);
  }
  for (const c of candidates) { // relax spacing only if the scene is crowded
    if (chosen.length >= diffCount) break;
    if (!chosen.includes(c)) chosen.push(c);
  }
  const objectsB = objectsA.map((o) => ({ ...o }));
  const differences = chosen.map((target, i) => {
    const { b, kind, label } = mutate(rng, target, palette.length > 1 ? palette : PALETTES[0]);
    objectsB[target.id] = b;
    return {
      id: i, objId: target.id, type: target.type, kind, label,
      x: target.x, y: target.y, xB: b.x, yB: b.y,
      r: Math.max(30, Math.round(target.s * 0.72)),
    };
  });
  return { theme, themeIndex: THEMES.indexOf(theme), seed, objectsA, objectsB, differences };
}

export function dailySeed(date = new Date()) {
  const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  return { key, seed: hashSeed(`daily:${key}`), themeIndex: hashSeed(key) % THEMES.length };
}

// Nearest unfound difference within its radius, or null. Panel coordinates.
export function hitDifference(scene, foundIds, x, y, panel = 'A') {
  let best = null;
  for (const d of scene.differences) {
    if (foundIds.has(d.id)) continue;
    const dx = x - (panel === 'B' ? d.xB : d.x);
    const dy = y - (panel === 'B' ? d.yB : d.y);
    const dist = Math.hypot(dx, dy);
    if (dist <= d.r && (!best || dist < best.dist)) best = { diff: d, dist };
  }
  return best ? best.diff : null;
}

export function totalDifferences() {
  return THEMES.length * DIFFS_PER_SCENE;
}
