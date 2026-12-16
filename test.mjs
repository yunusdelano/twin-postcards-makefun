// Twin Postcards generator tests: run with `node test.mjs`.
// Proves the atlas really holds 24 scenes × 11 differences = 264, across
// 7 mechanically distinct modes, and that every difference is exactly one
// object changing exactly one property while everything else is identical.
import assert from 'node:assert/strict';
import { THEMES, OBJECT_TYPES } from './game/src/themes.js';
import {
  MODES, DIFFS_PER_SCENE, PANEL_W, PANEL_H,
  generateScene, hitDifference, dailySeed, totalDifferences,
} from './game/src/generator.js';
import { OBJECT_TYPE_COUNT, drawSceneSvg } from './game/src/artwork.js';

let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks++; };

// Atlas size and mode count.
ok(THEMES.length === 24, `expected 24 scenes, got ${THEMES.length}`);
ok(DIFFS_PER_SCENE === 11, 'expected 11 differences per scene');
ok(totalDifferences() === 264, `expected 264 total differences, got ${totalDifferences()}`);
ok(MODES.length === 7, `expected 7 modes, got ${MODES.length}`);
ok(new Set(MODES.map((m) => m.id)).size === 7, 'mode ids must be unique');
// Modes are mechanically distinct, not reskins.
ok(MODES.some((m) => m.mirror), 'one mode mirrors the twin panel');
ok(MODES.some((m) => m.endless), 'one mode is an endless marathon');
ok(MODES.some((m) => m.seconds === 0), 'one mode has no timer (zen)');
ok(MODES.some((m) => m.lives === 3), 'some modes use lives');
ok(new Set(MODES.map((m) => `${m.seconds}/${m.lives}/${m.hints}/${m.mirror}/${m.endless}/${!!m.daily}`)).size === 7,
  'every mode has a distinct rule combination');
ok(OBJECT_TYPE_COUNT >= 30, `expected >=30 drawn object types, got ${OBJECT_TYPE_COUNT}`);
ok(OBJECT_TYPES.length >= 30, 'theme object catalogue has >=30 types');

const PROPS = ['type', 'x', 'y', 's', 'flip', 'color', 'color2', 'pattern', 'count', 'accessory', 'rot', 'hidden'];
const kindsSeen = new Set();

for (let themeIndex = 0; themeIndex < THEMES.length; themeIndex++) {
  for (const seed of [7, 11, 20261216]) {
    const scene = generateScene(themeIndex, seed);
    ok(scene.differences.length === 11, `${scene.theme.id}: 11 differences`);
    ok(scene.objectsA.length >= 28, `${scene.theme.id}: dense scene (${scene.objectsA.length} objects)`);
    ok(scene.objectsA.length === scene.objectsB.length, 'panels hold the same object list');

    const diffObjIds = new Set(scene.differences.map((d) => d.objId));
    ok(diffObjIds.size === 11, 'differences target 11 distinct objects');

    for (const a of scene.objectsA) {
      const b = scene.objectsB[a.id];
      const changed = PROPS.filter((p) => a[p] !== b[p]);
      if (diffObjIds.has(a.id)) {
        ok(changed.length === 1,
          `${scene.theme.id} obj ${a.id} (${a.type}): exactly one property changes, got ${changed.join(',')}`);
      } else {
        ok(changed.length === 0, `${scene.theme.id} obj ${a.id}: non-difference must be identical`);
      }
      ok(a.x >= 0 && a.x <= PANEL_W && a.y >= 0 && a.y <= PANEL_H, 'objects stay inside the panel');
    }

    for (const d of scene.differences) {
      kindsSeen.add(d.kind);
      // Clicking the centre of a difference finds it, on either panel.
      ok(hitDifference(scene, new Set(), d.x, d.y, 'A')?.id === d.id, `centre click finds diff ${d.id} on A`);
      ok(hitDifference(scene, new Set(), d.xB, d.yB, 'B')?.id === d.id, `centre click finds diff ${d.id} on B`);
      // Already-found differences are not re-reported.
      ok(hitDifference(scene, new Set([d.id]), d.x, d.y, 'A')?.id !== d.id, 'found diff is skipped');
    }
    // Panel corners are not differences (targets are kept apart / inset).
    ok(hitDifference(scene, new Set(), 1, 1, 'A') === null, 'top-left corner is a miss');
    ok(hitDifference(scene, new Set(), PANEL_W - 1, PANEL_H - 1, 'B') === null, 'bottom-right corner is a miss');

    // Artwork renders for both panels and the panels actually differ.
    const svgA = drawSceneSvg(scene, 'A', 'ta');
    const svgB = drawSceneSvg(scene, 'B', 'tb');
    ok(svgA.length > 4000 && svgB.length > 4000, 'scene SVG is substantial');
    ok(svgA !== svgB, 'twin panel artwork differs from the original');
  }

  // Determinism: same theme + seed → byte-identical scene; other seed differs.
  const one = JSON.stringify(generateScene(themeIndex, 42));
  const two = JSON.stringify(generateScene(themeIndex, 42));
  const other = JSON.stringify(generateScene(themeIndex, 43));
  ok(one === two, `${THEMES[themeIndex].id}: seed is deterministic`);
  ok(one !== other, `${THEMES[themeIndex].id}: different seed, different scene`);
}

ok(kindsSeen.size >= 6, `mutation variety across atlas: ${[...kindsSeen].join(', ')}`);

// Daily Postcard: stable within a day, valid theme.
const daily = dailySeed(new Date(2026, 11, 16));
ok(daily.key === '2026-12-16', 'daily key is the calendar date');
ok(daily.themeIndex >= 0 && daily.themeIndex < 24, 'daily theme in range');
ok(dailySeed(new Date(2026, 11, 16)).seed === daily.seed, 'daily seed stable within the day');
ok(dailySeed(new Date(2026, 11, 17)).seed !== daily.seed, 'daily seed changes next day');

console.log(`Twin Postcards tests passed: ${checks} checks`);
console.log(`  scenes=${THEMES.length} diffsPerScene=${DIFFS_PER_SCENE} totalDifferences=${totalDifferences()} modes=${MODES.length} objectTypes=${OBJECT_TYPE_COUNT}`);
console.log(`  mutation kinds seen: ${[...kindsSeen].sort().join(', ')}`);
