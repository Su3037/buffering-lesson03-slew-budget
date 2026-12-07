// Hand-golden tests for the slew model (values from the teacher fixture and hand arithmetic, k = 2.2).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareFixtures, analyse, validate, lengthBoundary, loadBoundary, waveform, moveNode, setLoad, setParam, diffRows, estimateSlew, slewOk, elmore, TOL, LN9, clone} from '../site/js/domain.js';

const F = prepareFixtures(JSON.parse(readFileSync(new URL('../fixtures/buf-fixtures.json', import.meta.url))));
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);

test('teacher fixture: 44, 99, 95.04, all fail at limit 8', () => {
  const r = analyse(F.teacher);
  const [e0, e1, e2] = r.rows;
  assert.deepEqual([e0.L, e1.L, e2.L], [4, 6, 6]);
  assert.deepEqual([e0.R, e0.Cw, e0.Cl, e0.Ct], [4, 4, 1, 5]);
  near(e0.slew, 44); near(e1.slew, 99); near(e2.slew, 95.04);
  near(e0.margin, -36); near(e1.margin, -91); near(e2.margin, -87.04);
  assert.equal(r.allPass, false);
  assert.ok(r.rows.every(x => !x.pass));
  assert.equal(r.worst.id, 'e1');
});

test('hand examples: L = 1 passes at 4.4; L = 2 fails at 13.2', () => {
  near(analyse(F.unit).rows[0].slew, 4.4); assert.ok(analyse(F.unit).rows[0].pass);
  near(analyse(F.double).rows[0].slew, 13.2); assert.ok(!analyse(F.double).rows[0].pass);
});

test('equality: R = 2, C_total = 3 meets 13.2; the float excess is inside the documented tolerance', () => {
  const row = analyse(F.equal).rows[0];
  assert.equal(row.R, 2); assert.equal(row.Ct, 3);
  assert.ok(row.pass);
  assert.ok(row.slew - 13.2 <= TOL);
  assert.equal(slewOk(13.2 + 2e-9, 13.2), false);
  assert.equal(slewOk(13.2 + 5e-10, 13.2), true);
});

test('scaling: doubling R doubles; doubling C_total doubles; doubling L is neither 2x nor 4x with a load', () => {
  near(estimateSlew(4, 3), 2 * estimateSlew(2, 3));
  near(estimateSlew(2, 6), 2 * estimateSlew(2, 3));
  const s1 = analyse(F.unit).rows[0].slew, s2 = analyse(F.double).rows[0].slew;
  near(s2 / s1, 3); // k r (c L² + C_load L): (4 + 2) / (1 + 1) = 3
});

test('length boundary ≈ 1.4713862220 for r = c = C_load = 1, limit 8, and it sits exactly at the limit', () => {
  const p = {r: 1, c: 1, k: 2.2, limit: 8};
  const Lb = lengthBoundary(p, 1);
  near(Lb, 1.4713862220, 1e-10);
  near(2.2 * (Lb * Lb + Lb), 8, 1e-12);
  near(loadBoundary(p, 1), 8 / 2.2 - 1);
  // independent check: bisection on the monotone slew(L), not the closed form
  let lo = 0, hi = 10;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (2.2 * m * (m + 1) <= 8) lo = m; else hi = m; }
  near(lo, Lb, 1e-12);
});

test('length is not everything: the longer wire with no load is faster than the shorter loaded one', () => {
  const r = analyse(F.lenload).byId;
  near(r.short.slew, 22); near(r.long.slew, 19.8);
  assert.ok(r.long.L > r.short.L && r.long.slew < r.short.slew);
});

test('slew is not delay: Elmore and 50 % delay differ from the 10–90 % transition', () => {
  const e0 = analyse(F.teacher).rows[0];
  near(e0.tau, 20); near(e0.elmore, 12);
  const w = waveform(e0.tau);
  near(w.transition, 20 * LN9); near(w.t50, 20 * Math.log(2));
  assert.ok(Math.abs(LN9 - 2.2) < 0.003);
  near(elmore(4, 4, 1), 12);
});

test('transfer in physical units: 1 kΩ × 14 fF = 14 ps, slew 30.8 ps fails 30 ps', () => {
  const row = analyse(F.transfer).rows[0];
  near(row.R, 1); near(row.Cw, 10); near(row.Ct, 14); near(row.slew, 30.8); assert.ok(!row.pass);
});

test('validation rejects malformed data; nothing malformed passes', () => {
  const bad = [
    n => { n.params.r = -1; }, n => { n.params.k = 0; }, n => { n.params.limit = NaN; },
    n => { n.edges[0].cload = -0.5; }, n => { n.edges[0].b = 'ZZ'; }, n => { n.nodes[1].x = Infinity; },
    n => { n.nodes.push({...n.nodes[0]}); }, n => { n.edges.push({...n.edges[0]}); },
  ];
  for (const f of bad) { const n = clone(F.teacher); f(n); const r = analyse(n); assert.equal(r.valid, false); assert.equal(r.allPass, false); }
  assert.ok(validate(F.teacher).ok);
});

test('model limits: zero length, zero load, ideal wire are explicit', () => {
  const n = moveNode(F.unit, 'S', 1, 1).net; const row = analyse(n).rows[0];
  assert.equal(row.L, 0); assert.equal(row.slew, 0); assert.ok(row.limits.zeroLength && row.limits.idealWire);
  const z = analyse(setLoad(F.unit, 'w', 0).net).rows[0]; assert.ok(z.limits.zeroLoad); near(z.slew, 2.2);
});

test('edits: raising the limit changes the verdict, not the signal; load changes the signal', () => {
  const b = analyse(F.diagnose);
  const relaxed = setParam(F.diagnose, 'limit', 14).net, a = analyse(relaxed);
  const d = diffRows(b, a, F.diagnose, relaxed)[0];
  assert.deepEqual(d.why, ['limit']); assert.equal(d.signalChanged, false); assert.equal(d.verdictChanged, true);
  const lighter = setLoad(F.diagnose, 'w', 0.5).net, d2 = diffRows(b, analyse(lighter), F.diagnose, lighter)[0];
  assert.deepEqual(d2.why, ['load']); assert.equal(d2.signalChanged, true);
});

test('metamorphic: moving both ends by the same offset or mirroring keeps every slew', () => {
  for (const id of Object.keys(F)) {
    const base = analyse(F[id]);
    const h = clone(F[id]); for (const n of h.nodes) { n.x = 100 - n.x + 3; n.y = n.y - 7; }
    const r = analyse(h);
    base.rows.forEach((x, i) => near(r.rows[i].slew, x.slew, 1e-9));
  }
});
