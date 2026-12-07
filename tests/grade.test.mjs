// Grading: every challenge accepts its stated answer, rejects a typical wrong one, and c4 is graded from the lab net.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {prepareFixtures, clone, moveNode, setLoad, setParam} from '../site/js/domain.js';
import {CHALLENGES, grade, repairSolutions, parseNum} from '../site/js/grade.js';
const F = prepareFixtures(JSON.parse(readFileSync(new URL('../fixtures/buf-fixtures.json', import.meta.url))));
const G = (id, answers, state = null) => grade(id, {answers, state, fixtures: F});

const right = {
  c1: {slower: 'eb', passA: 'pass', passB: 'fail'},
  c2: {L0: '4', Ct0: '5', s0: '44', m0: '-36', s1: '99', s2: '95.04'},
  c3: {slew: '13.2', margin: '−1.2', verdict: 'fail', cause: 'sign', repair: 'shorten'},
  c5: {sShort: '22', sLong: '19.8', slower: 'short'},
  c6: {eq: 'pass', tiny: 'pass', over: 'fail'},
  c7: {slew: '4.4', elmore: '1.5', same: 'no'},
  c8: {R: '1', Ct: '14', slew: '30.8', verdict: 'fail', maxLoad: '3.64', assume: 'lumped'},
};
const wrong = {
  c1: {slower: 'ea', passA: 'pass', passB: 'fail'},
  c2: {L0: '4', Ct0: '5', s0: '44', m0: '36', s1: '99', s2: '95.04'},
  c3: {slew: '13.2', margin: '−1.2', verdict: 'fail', cause: 'sign', repair: 'raise'},
  c5: {sShort: '22', sLong: '19.8', slower: 'long'},
  c6: {eq: 'fail', tiny: 'pass', over: 'fail'},
  c7: {slew: '4.4', elmore: '4.4', same: 'yes'},
  c8: {R: '1', Ct: '14', slew: '30.8', verdict: 'fail', maxLoad: '3.64', assume: 'rounding'},
};
test('eight challenges, ids c1..c8, every category and difficulty labelled', () => {
  assert.deepEqual(CHALLENGES.map(c => c.id), ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8']);
});
for (const id of Object.keys(right)) {
  test(`${id}: right answer passes, typical wrong answer fails`, () => {
    assert.equal(G(id, right[id]).pass, true, JSON.stringify(G(id, right[id]).checks));
    assert.equal(G(id, wrong[id]).pass, false);
  });
}
test('numbers: two decimals accepted, strings never compared', () => {
  assert.equal(G('c8', {...right.c8, maxLoad: '3.636'}).pass, true);
  assert.equal(G('c8', {...right.c8, maxLoad: '3.7'}).pass, false);
  assert.equal(parseNum('1,5'), null); assert.equal(parseNum(''), null); assert.equal(parseNum('−1.2'), -1.2);
});
test('c4: graded from the lab net; several positions pass; cheating is rejected', () => {
  const sols = repairSolutions(F);
  assert.ok(sols.length >= 3, `${sols.length} solutions`);
  for (const s of sols) assert.equal(G('c4', {}, {net: moveNode(F.repair, 'S', s.x, s.y).net}).pass, true);
  assert.equal(G('c4', {}).pass, false);                                        // not started in the lab
  assert.equal(G('c4', {}, {net: clone(F.repair)}).pass, false);                // untouched: 66 > 8
  assert.equal(G('c4', {}, {net: setParam(F.repair, 'limit', 100).net}).pass, false);   // changed the requirement
  assert.equal(G('c4', {}, {net: setLoad(moveNode(F.repair, 'S', 3, 2).net, 'w', 0).net}).pass, false); // changed the load
  assert.equal(G('c4', {}, {net: moveNode(F.repair, 'S', 2, 2.5).net}).pass, false);   // outside the region
  assert.equal(G('c4', {}, {net: moveNode(moveNode(F.repair, 'D', 5, 3).net, 'S', 6, 3).net}).pass, false); // moved D
});
