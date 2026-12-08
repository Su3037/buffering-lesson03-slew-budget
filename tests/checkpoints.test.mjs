// Checkpoint data, and the numbers the correct answers state, recomputed with the domain code.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {estimateSlew, lengthBoundary, elmore, slewOk} from '../site/js/domain.js';
import {CHECKPOINTS} from '../site/js/tryit.js';

test('checkpoints: every question sits at a real cue, is bilingual, and has a valid answer', () => {
  for (const [film, list] of Object.entries(CHECKPOINTS)) {
    const script = JSON.parse(readFileSync(new URL(`../site/data/films/${film}.json`, import.meta.url)));
    const ids = script.cues.map(c => c.id);
    const seen = new Set();
    let last = -1;
    for (const c of list) {
      assert.ok(ids.includes(c.after), `${film}.${c.id}: cue ${c.after}`);
      assert.ok(ids.indexOf(c.after) > last, `${film}.${c.id}: in film order`); last = ids.indexOf(c.after);
      assert.ok(ids.indexOf(c.after) < ids.length - 1, `${film}.${c.id}: not after the last cue`);
      assert.ok(!seen.has(c.id)); seen.add(c.id);
      assert.ok(Number.isInteger(c.answer) && c.answer >= 0 && c.answer < c.options.length);
      assert.ok(c.options.length >= 2 && c.options.length <= 4);
      for (const t of [c.q, c.short, c.explain, c.try.title, ...c.options, ...(c.hints ?? []).filter(Boolean)]) assert.ok(t.zh && t.en, `${film}.${c.id}: bilingual`);
      assert.ok(!/teacher|老师|作业|assignment/i.test(JSON.stringify(c)));
    }
  }
});

test('checkpoints: the stated answers match the model', () => {
  const p = {r: 1, c: 1, k: 2.2, limit: 8};
  const est = (L, Cl) => estimateSlew(p.r * L, p.c * L + Cl, p.k);
  assert.ok(Math.abs(est(4, 1) - 44) < 1e-12);                       // formula / worked: 44
  assert.equal(8 - 44, -36);                                          // margin
  assert.ok(slewOk(estimateSlew(2, 3), 13.2));                         // equal passes (13.200000000000001)
  assert.ok(Math.abs(lengthBoundary(p, 1) - 1.4713862220) < 1e-9);    // boundary ≈ 1.47
  assert.ok(Math.abs(est(2, 1) / est(1, 1) - 3) < 1e-12);             // doubling the length: × 3
  assert.ok(Math.abs(Math.log(4) - 1.386) < 1e-3 && Math.log(4) < Math.log(9)); // 20–80 % factor is smaller
  assert.ok(Math.abs(Math.LN2 * 20 - 13.863) < 1e-3);                 // 50 % delay
  assert.equal(elmore(4, 4, 1), 12);                                  // Elmore
  assert.ok(est(3, 1.5) < est(6, 1.5) / 2);                           // shorter wire: falls faster than length
});
