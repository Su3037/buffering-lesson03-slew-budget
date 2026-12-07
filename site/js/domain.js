// Slew / transition budget: the one model used by the page, the lab, every film frame and every slide figure.
// Classroom model (yongfu-li/eda-learning, learn_buffering, module01-03-slew-budget), stated explicitly:
//   L = |dx| + |dy|        R = r · L        C_wire = c · L        C_total = C_wire + C_load
//   slew = k · R · C_total (k = 2.2 ≈ ln 9)        margin = limit − slew        pass ⇔ slew ≤ limit + TOL
// C_load is supplied per edge (compatibility with the teacher's fixture); it is never replaced by a downstream sum.
// Values are in declared teaching units, not calibrated picoseconds.

export const TOL = 1e-9;          // the teacher source's absolute tolerance (solvers.py / buffering-core.js)
export const LN9 = Math.log(9);   // 10 % → 90 % of a single-pole step response = τ · ln 9 ≈ 2.197 τ
export const ROLES = ['driver', 'sink', 'node'];
export const clone = v => JSON.parse(JSON.stringify(v));

/** Display formatting only. Grading never uses these strings. */
export const fmt = (v, d = 3) => {
  if (v === null || v === undefined || Number.isNaN(v)) return '—';
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞';
  const r = Math.round(v * 10 ** d) / 10 ** d;
  return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−');
};

const finite = v => typeof v === 'number' && Number.isFinite(v);

/** validate(net) -> {ok, errors[]}. Malformed data never produces a pass. */
export function validate(net) {
  const errors = [];
  if (!net || !Array.isArray(net.nodes) || !Array.isArray(net.edges)) return {ok: false, errors: [{code: 'shape'}]};
  const p = net.params ?? {};
  for (const k of ['r', 'c']) if (!finite(p[k]) || p[k] < 0) errors.push({code: 'param', key: k, value: p[k]});
  if (!finite(p.k) || p.k <= 0) errors.push({code: 'param', key: 'k', value: p.k});
  if (!finite(p.limit) || p.limit < 0) errors.push({code: 'param', key: 'limit', value: p.limit});
  const seen = new Set();
  for (const n of net.nodes) {
    if (!n || typeof n.id !== 'string' || !n.id) { errors.push({code: 'node-id'}); continue; }
    if (seen.has(n.id)) errors.push({code: 'duplicate-node', node: n.id});
    seen.add(n.id);
    if (!finite(n.x) || !finite(n.y)) errors.push({code: 'non-finite', node: n.id});
  }
  const eids = new Set();
  for (const e of net.edges) {
    if (!e || typeof e.id !== 'string' || !e.id) { errors.push({code: 'edge-id'}); continue; }
    if (eids.has(e.id)) errors.push({code: 'duplicate-edge', edge: e.id});
    eids.add(e.id);
    if (!seen.has(e.a) || !seen.has(e.b)) errors.push({code: 'dangling', edge: e.id});
    if (!finite(e.cload) || e.cload < 0) errors.push({code: 'load', edge: e.id, value: e.cload});
  }
  return {ok: errors.length === 0, errors};
}

export const manhattan = (a, b) => Math.abs(b.x - a.x) + Math.abs(b.y - a.y);
export function wireRC(L, r, c) { return {R: r * L, C: c * L}; }
export const estimateSlew = (R, Ctotal, k = 2.2) => k * R * Ctotal;
export const slewOk = (slew, limit) => slew <= limit + TOL;
/** Lumped Elmore delay of the same wire, a DIFFERENT quantity (teacher's neighbouring helper): R (C_wire / 2 + C_load). */
export const elmore = (R, Cw, Cl) => R * (Cw / 2 + Cl);

/** One edge, every intermediate value unrounded. */
export function edgeRow(net, e) {
  const pos = Object.fromEntries(net.nodes.map(n => [n.id, n]));
  const a = pos[e.a], b = pos[e.b], {r, c, k, limit} = net.params;
  const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y), L = dx + dy;
  const {R, C: Cw} = wireRC(L, r, c);
  const Cl = e.cload, Ct = Cw + Cl, slew = estimateSlew(R, Ct, k), margin = limit - slew;
  const pass = slewOk(slew, limit);
  return {id: e.id, a: e.a, b: e.b, dx, dy, L, R, Cw, Cl, Ct, k, limit, slew, margin, pass,
    tolOnly: pass && slew > limit, tau: R * Ct, elmore: elmore(R, Cw, Cl),
    limits: {zeroLength: L === 0, zeroLoad: Cl === 0, idealWire: R === 0}};
}

/** analyse(net) -> the full report: per-edge rows in the given (deterministic) edge order, worst edge, verdict. */
export function analyse(net) {
  const v = validate(net);
  if (!v.ok) return {valid: false, errors: v.errors, rows: [], worst: null, allPass: false};
  const rows = net.edges.map(e => edgeRow(net, e));
  const worst = rows.reduce((w, x) => (w === null || x.margin < w.margin ? x : w), null);
  return {valid: true, errors: [], rows, worst, allPass: rows.every(x => x.pass), byId: Object.fromEntries(rows.map(x => [x.id, x]))};
}

/** Largest wire length that meets the limit with fixed r, c, C_load, k:  k r (c L² + C_load L) = limit. */
export function lengthBoundary({r, c, k, limit}, Cl) {
  if (r === 0) return Infinity;
  const A = k * r * c, B = k * r * Cl;
  if (A === 0) return B === 0 ? Infinity : limit / B;
  return (-B + Math.sqrt(B * B + 4 * A * limit)) / (2 * A);
}
/** Largest C_load that meets the limit for a wire of length L. */
export function loadBoundary({r, c, k, limit}, L) {
  const R = r * L;
  return R === 0 ? Infinity : limit / (k * R) - c * L;
}

/** Single-pole picture of the same estimate: v(t) = 1 − e^(−t/τ). Times at the thresholds, for drawing. */
export function waveform(tau) {
  const at = f => -tau * Math.log(1 - f);
  return {tau, t10: at(0.1), t50: at(0.5), t90: at(0.9), transition: at(0.9) - at(0.1), v: t => (tau === 0 ? 1 : 1 - Math.exp(-t / tau))};
}

// ---------- edits (pure; the lab and the films use these) ----------
export function moveNode(net, id, x, y) {
  if (!finite(x) || !finite(y)) return {ok: false, net};
  const h = clone(net); const n = h.nodes.find(q => q.id === id);
  if (!n) return {ok: false, net};
  n.x = x; n.y = y; return {ok: true, net: h};
}
export function setLoad(net, edgeId, v) {
  if (!finite(v) || v < 0) return {ok: false, net};
  const h = clone(net); const e = h.edges.find(q => q.id === edgeId);
  if (!e) return {ok: false, net};
  e.cload = v; return {ok: true, net: h};
}
export function setParam(net, key, v) {
  if (!['r', 'c', 'k', 'limit'].includes(key) || !finite(v) || v < 0 || (key === 'k' && v === 0)) return {ok: false, net};
  const h = clone(net); h.params[key] = v; return {ok: true, net: h};
}

/** What changed between two reports, per edge, with the reason (wire / load / parameters / requirement). */
export function diffRows(before, after, netBefore, netAfter) {
  if (!before.valid || !after.valid) return [];
  const out = [];
  for (const b of before.rows) {
    const a = after.byId[b.id];
    if (!a) continue;
    const why = [];
    if (a.L !== b.L) why.push('length');
    if (a.Cl !== b.Cl) why.push('load');
    if (netBefore && netAfter && (netBefore.params.r !== netAfter.params.r || netBefore.params.c !== netAfter.params.c || netBefore.params.k !== netAfter.params.k)) why.push('params');
    if (a.limit !== b.limit) why.push('limit');
    if (!why.length) continue;
    out.push({id: b.id, before: b, after: a, why, signalChanged: a.slew !== b.slew, verdictChanged: a.pass !== b.pass});
  }
  return out;
}

/** Fixture file -> {id: net}. */
export function prepareFixtures(raw) {
  const out = {};
  for (const [id, n] of Object.entries(raw.nets)) out[id] = {...n, id};
  return out;
}
