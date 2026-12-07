// Challenge definitions and grading. Grading reads the actual lab net (state challenges) or the learner's answers,
// recomputes everything with domain.js, and never trusts display text or click counts.
import {analyse, loadBoundary, moveNode, setParam, TOL} from './domain.js';

/** kind: 'answer' (fields only) or 'state' (the lab must be set up with "Start in lab" and is graded from its net). */
export const CHALLENGES = [
  {id: 'c1', category: 'predict', difficulty: 1, kind: 'answer', fields: ['slower', 'passA', 'passB'], radio: {slower: ['ea', 'eb', 'same'], passA: ['pass', 'fail'], passB: ['pass', 'fail']}},
  {id: 'c2', category: 'compute', difficulty: 1, kind: 'answer', fields: ['L0', 'Ct0', 's0', 'm0', 's1', 's2']},
  {id: 'c3', category: 'diagnose', difficulty: 2, kind: 'answer', fields: ['slew', 'margin', 'verdict', 'cause', 'repair'], radio: {verdict: ['pass', 'fail'], cause: ['sign', 'length', 'units'], repair: ['shorten', 'raise']}},
  {id: 'c4', category: 'repair', difficulty: 3, kind: 'state', fields: [], lab: {net: 'repair', lockParams: true, lockLoad: true}},
  {id: 'c5', category: 'levers', difficulty: 2, kind: 'answer', fields: ['sShort', 'sLong', 'slower'], radio: {slower: ['short', 'long', 'same']}},
  {id: 'c6', category: 'boundary', difficulty: 2, kind: 'answer', fields: ['eq', 'tiny', 'over'], radio: {eq: ['pass', 'fail'], tiny: ['pass', 'fail'], over: ['pass', 'fail']}},
  {id: 'c7', category: 'delay', difficulty: 2, kind: 'answer', fields: ['slew', 'elmore', 'same'], radio: {same: ['yes', 'no']}},
  {id: 'c8', category: 'transfer', difficulty: 3, kind: 'answer', fields: ['R', 'Ct', 'slew', 'verdict', 'maxLoad', 'assume'], radio: {verdict: ['pass', 'fail'], assume: ['lumped', 'rounding', 'exact']}},
];

/** Accepts "13.2", " 13.20 ", "−1.2" (Unicode minus), "1,5" is rejected (ambiguous). */
export const parseNum = s => {
  const t = String(s ?? '').trim().replace(/[−–]/g, '-');
  if (t === '' || !/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
};
/** Answers are typed to two decimals: accept within 0.01 (absolute), never by string comparison. */
export const close = (got, want, tol = 0.01) => got !== null && Number.isFinite(want) && Math.abs(got - want) <= tol + 1e-12;

/** The three verdict cases of c6, computed from the same predicate the page uses. */
export function boundaryCases(fixtures) {
  const net = fixtures.equal, row = analyse(net).rows[0];
  const limit = net.params.limit;
  return {eq: row, tiny: {slew: limit + TOL / 2, pass: limit + TOL / 2 <= limit + TOL}, over: {slew: limit + 1e-6, pass: limit + 1e-6 <= limit + TOL}};
}

export function grade(id, {state = null, answers = {}, fixtures}) {
  const A = answers, checks = [];
  const add = (key, ok, got) => checks.push({key, ok: Boolean(ok), got});
  const num = k => parseNum(A[k]);
  if (id === 'c1') {
    const r = analyse(fixtures.loads).byId;
    add('slower', A.slower === (r.eb.slew > r.ea.slew ? 'eb' : r.eb.slew < r.ea.slew ? 'ea' : 'same'));
    add('passA', A.passA === (r.ea.pass ? 'pass' : 'fail'));
    add('passB', A.passB === (r.eb.pass ? 'pass' : 'fail'));
  } else if (id === 'c2') {
    const r = analyse(fixtures.teacher).byId;
    add('L0', close(num('L0'), r.e0.L), num('L0'));
    add('Ct0', close(num('Ct0'), r.e0.Ct), num('Ct0'));
    add('s0', close(num('s0'), r.e0.slew), num('s0'));
    add('m0', close(num('m0'), r.e0.margin), num('m0'));
    add('s1', close(num('s1'), r.e1.slew), num('s1'));
    add('s2', close(num('s2'), r.e2.slew), num('s2'));
  } else if (id === 'c3') {
    const row = analyse(fixtures.diagnose).rows[0];
    add('slew', close(num('slew'), row.slew), num('slew'));
    add('margin', close(num('margin'), row.margin), num('margin'));
    add('verdict', A.verdict === (row.pass ? 'pass' : 'fail'));
    add('cause', A.cause === 'sign');
    // which change repairs the signal: shortening to L = 1.5 (S to x = 2.5) or raising the limit to 14?
    const net = fixtures.diagnose, short = analyse(moveNode(net, 'S', 2.5, 1).net).rows[0], raised = analyse(setParam(net, 'limit', 14).net).rows[0];
    add('repair', A.repair === (short.pass && short.slew < row.slew && raised.slew === row.slew ? 'shorten' : 'raise'));
  } else if (id === 'c4') {
    const base = fixtures.repair;
    if (!state?.net) { add('lab', false); return {pass: false, checks}; }
    const net = state.net, r = analyse(net);
    const R = base.region;
    const S = net.nodes.find(n => n.id === 'S'), D = net.nodes.find(n => n.id === 'D'), D0 = base.nodes.find(n => n.id === 'D');
    add('valid', r.valid);
    add('params', ['r', 'c', 'k', 'limit'].every(k => net.params[k] === base.params[k]));
    add('load', net.edges.length === base.edges.length && net.edges.every((e, i) => e.cload === base.edges[i].cload && e.a === base.edges[i].a && e.b === base.edges[i].b));
    add('driver', D && D.x === D0.x && D.y === D0.y);
    add('region', S && S.x >= R.xmin && S.x <= R.xmax && S.y >= R.ymin && S.y <= R.ymax);
    add('pass', r.valid && r.allPass, r.valid ? r.rows[0].slew : null);
  } else if (id === 'c5') {
    const r = analyse(fixtures.lenload).byId;
    add('sShort', close(num('sShort'), r.short.slew), num('sShort'));
    add('sLong', close(num('sLong'), r.long.slew), num('sLong'));
    add('slower', A.slower === (r.short.slew > r.long.slew ? 'short' : r.short.slew < r.long.slew ? 'long' : 'same'));
  } else if (id === 'c6') {
    const b = boundaryCases(fixtures);
    add('eq', A.eq === (b.eq.pass ? 'pass' : 'fail'));
    add('tiny', A.tiny === (b.tiny.pass ? 'pass' : 'fail'));
    add('over', A.over === (b.over.pass ? 'pass' : 'fail'));
  } else if (id === 'c7') {
    const row = analyse(fixtures.unit).rows[0];
    add('slew', close(num('slew'), row.slew), num('slew'));
    add('elmore', close(num('elmore'), row.elmore), num('elmore'));
    add('same', A.same === 'no');
  } else if (id === 'c8') {
    const net = fixtures.transfer, row = analyse(net).rows[0];
    add('R', close(num('R'), row.R), num('R'));
    add('Ct', close(num('Ct'), row.Ct), num('Ct'));
    add('slew', close(num('slew'), row.slew), num('slew'));
    add('verdict', A.verdict === (row.pass ? 'pass' : 'fail'));
    add('maxLoad', close(num('maxLoad'), loadBoundary(net.params, row.L)), num('maxLoad'));
    add('assume', A.assume === 'lumped');
  } else throw new Error(`unknown challenge ${id}`);
  return {pass: checks.length > 0 && checks.every(c => c.ok), checks};
}

/** Every passing position of S for c4 on the 0.25 grid inside the region: used by tests to prove the task is
 *  feasible and that more than one answer is accepted. */
export function repairSolutions(fixtures) {
  const base = fixtures.repair, R = base.region, out = [];
  for (let x = R.xmin; x <= R.xmax + 1e-9; x += 0.25) for (let y = R.ymin; y <= R.ymax + 1e-9; y += 0.25) {
    const net = JSON.parse(JSON.stringify(base));
    net.nodes.find(n => n.id === 'S').x = x; net.nodes.find(n => n.id === 'S').y = y;
    const r = analyse(net);
    if (r.allPass) out.push({x, y, slew: r.rows[0].slew});
  }
  return out;
}
