// Content parity: zh and en have the same structure; quiz answers in range; slides 13 with notes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TEXT} from '../site/js/content.js';

const shape = v => Array.isArray(v) ? v.map(shape) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, shape(v[k])])) : typeof v;
test('zh and en have the same keys and list lengths', () => {
  assert.deepEqual(shape(TEXT.en), shape(TEXT.zh));
});
test('ten sections in the house order', () => {
  for (const L of ['zh', 'en']) assert.deepEqual(TEXT[L].nav.map(n => n[0]), ['goals', 'films', 'lesson', 'slides', 'lab', 'challenges', 'quiz', 'python', 'mistakes', 'repro']);
});
test('quiz answers are valid', () => {
  for (const L of ['zh', 'en']) for (const q of TEXT[L].quiz) assert.ok(q.ok >= 0 && q.ok < q.a.length && q.why);
});
test('slides: 13, zh and en, every slide has notes', () => {
  const d = JSON.parse(readFileSync(new URL('../content/slides.json', import.meta.url)));
  assert.equal(d.slides.length, 13);
  for (const s of d.slides) for (const L of ['zh', 'en']) assert.ok(s[L].title && s[L].bullets.length && s[L].notes);
});

// Numbers quoted in prose must match the model.
import {prepareFixtures, analyse, lengthBoundary, waveform, loadBoundary} from '../site/js/domain.js';
const F = prepareFixtures(JSON.parse(readFileSync(new URL('../fixtures/buf-fixtures.json', import.meta.url))));
const r3 = v => Math.round(v * 1000) / 1000;
test('numbers in the prose agree with domain.js', () => {
  const t = analyse(F.tinybuf).byId;
  assert.deepEqual([r3(t.e0.slew), r3(t.e1.slew), r3(t.e2.slew), r3(t.e0.margin), t.e0.L, t.e0.Ct], [44, 99, 95.04, -36, 4, 5]);
  assert.equal(r3(lengthBoundary(F.unit.params, 1)), 1.471);
  const u = analyse(F.unit).rows[0];
  assert.deepEqual([r3(u.slew), u.elmore, r3(waveform(u.tau).t50)], [4.4, 1.5, 1.386]);
  assert.equal(r3(analyse(F.double).rows[0].slew), 13.2);
  const L = analyse(F.loads).byId; assert.deepEqual([r3(L.ea.slew), r3(L.eb.slew)], [39.6, 52.8]);
  const LL = analyse(F.lenload).byId; assert.deepEqual([r3(LL.short.slew), r3(LL.long.slew), LL.short.L, LL.long.L], [22, 19.8, 2, 3]);
  assert.equal(r3(analyse(F.diagnose).rows[0].margin), -1.2);
  const tr = analyse(F.transfer).rows[0]; assert.deepEqual([r3(tr.R), r3(tr.Ct), r3(tr.slew), tr.pass], [1, 14, 30.8, false]);
  assert.equal(Math.round(loadBoundary(F.transfer.params, 5) * 100) / 100, 3.64);
  for (const L of ['zh', 'en']) {
    const all = JSON.stringify(TEXT[L], (k, v) => (typeof v === 'function' ? undefined : v));
    for (const s of ['95.04', '1.471', '13.200000000000001', '30.8', '3.64', '52.8', '19.8', '1.386']) assert.ok(all.includes(s), `${L} mentions ${s}`);
  }
});
