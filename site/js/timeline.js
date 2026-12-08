// Deterministic random-access timeline: stateAt(t) depends only on t, the fixtures, the script and the clock.
// No wall clock, no randomness, no accumulated history. Every number on screen is recomputed by domain.js.
import {analyse, clone, moveNode, setLoad, setParam, lengthBoundary} from './domain.js';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = v => { const p = clamp(v); return p * p * (3 - 2 * p); };

export function cueIndexAt(t, clock) {
  const segs = clock.segments;
  for (let i = 0; i < segs.length; i++) if (t < segs[i].sceneEnd) return i;
  return segs.length - 1;
}

export function validateClock(clock, script, {allowProvisional = false} = {}) {
  if (!clock || !Array.isArray(clock.segments) || !clock.segments.length) throw new TypeError('clock.segments required');
  if (clock.provisional && !allowProvisional) throw new Error('final film cannot use a provisional clock');
  let prev = 0;
  clock.segments.forEach((s, i) => {
    if (s.id !== script.cues[i]?.id) throw new Error(`clock/script order mismatch at ${i}: ${s.id}`);
    if (!(s.start >= 0 && s.start <= s.end && s.end <= s.sceneEnd && s.sceneEnd <= clock.duration)) throw new Error(`bad times in ${s.id}`);
    if (Math.abs(s.start - prev) > 1e-9) throw new Error(`gap before ${s.id}`);
    if (s.lines.length !== script.cues[i].lines.length) throw new Error(`line count mismatch in ${s.id}`);
    for (const L of s.lines) if (!(L.start >= s.start - 1e-9 && L.end <= s.end + 1e-9 && L.start < L.end)) throw new Error(`bad line in ${s.id}`);
    prev = s.sceneEnd;
  });
  if (Math.abs(prev - clock.duration) > 1e-9) throw new Error('clock does not end at duration');
  return true;
}

const N = (v, d = 4) => +v.toFixed(d);
const B = (net, extra = {}) => ({net, labels: 'slew', ...extra});
const row = (net, id) => analyse(net).byId[id];
const W = (net, id, extra = {}) => ({row: row(net, id), net, edge: id, ...extra});

/** A unit wire stretched to length L (drawing and numbers recomputed from the edited net). */
const stretch = (FX, L) => moveNode(FX.unit, 'S', N(1 + L), 1).net;

/** Build the cue-specific picture. `c` holds timing helpers for this cue. */
const CUES = {
  // ---------- story ----------
  edge_story(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, progress: N(c.lp(0, 0, 0.9) * 0.4 + c.lp(1, 0, 0.9) * 0.6, 3), reveal: 0}), panel: {kind: 'story', set: 'edge', reveal: c.li + 1}, intermediate: c.raw(1) < 1}; },
  wire_story(FX, c) { return {board: B(FX.unit, {labels: 'none'}), panel: {kind: 'story', set: 'wire', reveal: 1}}; },
  loads_story(FX, c) {
    const r = analyse(FX.loads);
    return {board: B(FX.loads, {labels: c.li >= 1 ? 'slew' : 'ids', verdicts: false, selected: c.li >= 1 ? 'eb' : null}),
      wave: W(FX.loads, 'eb', {tmax: 90, compare: [r.byId.ea], reveal: c.li >= 1 ? 1 : 0}), panel: {kind: 'story', set: 'loads', reveal: c.li + 1}};
  },
  title_story(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 1}), panel: {kind: 'title', shown: Math.floor(c.lp(0, 0, 0.8) * 6)}}; },
  measure_story(FX, c) { return {board: B(FX.tinybuf, {selected: 'e0', labels: 'ids', verdicts: false, trace: {edge: 'e0', step: c.li >= 0 ? 1 : 0}}), panel: {kind: 'trace', edge: 'e0', step: c.li === 0 ? 1 : 3, story: true}, intermediate: true}; },
  formula_story(FX, c) { return {board: B(FX.tinybuf, {selected: 'e0', labels: 'slew', verdicts: false}), panel: {kind: 'trace', edge: 'e0', step: 4, story: true}, intermediate: true}; },
  threshold_story(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 1}), panel: {kind: 'thresholds', reveal: c.li + 1, story: true}}; },
  budget_story(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 3}), panel: {kind: 'verdict', edge: 'e0'}}; },
  tinybuf_story(FX, c) { return {board: B(FX.tinybuf, {labels: 'slew'}), wave: W(FX.tinybuf, 'e1', {tmax: 160, reveal: 3, compare: [row(FX.tinybuf, 'e0'), row(FX.tinybuf, 'e2')]}), panel: {kind: 'table', reveal: c.li >= 2 ? 3 : 2, story: true}}; },
  levers_story(FX, c) {
    const net = c.li === 0 ? setLoad(moveNode(FX.diagnose, 'S', N(3 - 0.5 * c.lp(0, 0, 0.8)), 1).net, 'w', N(1 - 0.5 * c.lp(0, 0, 0.8))).net
      : setParam(FX.diagnose, 'limit', N(12 + 2 * c.lp(1, 0, 0.6))).net;
    return {board: B(net, {selected: 'w'}), wave: W(net, 'w', {tmax: 30, reveal: 3}), panel: {kind: 'levers', step: c.li, net}, intermediate: c.raw(c.li) < 1};
  },
  boundary_story(FX, c) {
    const Lb = lengthBoundary(FX.unit.params, 1);
    const L = N(1 + c.lp(0, 0, 0.85) * (Lb * 1.18 - 1), 4);
    const net = stretch(FX, L);
    return {board: B(net, {selected: 'w'}), wave: W(net, 'w', {tmax: 16, reveal: 3}), panel: {kind: 'boundary', L, Lb}, intermediate: true};
  },
  equal_story(FX, c) { return {wave: W(FX.equal, 'w', {tmax: 24, reveal: 3}), panel: {kind: 'tolerance', reveal: c.li + 1, story: true}}; },
  delay_story(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 1, delay: true}), panel: {kind: 'delay', reveal: c.li >= 1 ? 3 : 2, story: true}}; },
  chip_story(FX, c) { return {board: B(FX.tinybuf, {labels: 'slew'}), wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 3}), panel: {kind: 'story', set: 'chip', reveal: c.li + 1}}; },
  end_story(FX, c) { return {board: B(FX.tinybuf, {labels: 'none'}), panel: {kind: 'end', credit: c.li >= 1}}; },
  // ---------- concise ----------
  title(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 1}), panel: {kind: 'title'}}; },
  edge(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: c.li >= 1 ? 1 : 0, delay: c.li >= 2}), panel: {kind: 'thresholds', reveal: c.li + 1}}; },
  rc(FX, c) {
    const net = stretch(FX, 2);
    return {board: B(net, {selected: 'w', labels: c.li >= 1 ? 'full' : 'ids', verdicts: false, trace: {edge: 'w', step: 1}}), panel: {kind: 'trace', edge: 'w', net, step: [1, 2, 3][c.li]}};
  },
  formula(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 1}), panel: {kind: 'formula', reveal: c.li + 1}}; },
  worked(FX, c) { return {board: B(FX.tinybuf, {selected: 'e0', labels: c.li >= 2 ? 'slew' : 'ids', verdicts: c.li >= 2, trace: {edge: 'e0', step: 1}}), panel: {kind: 'trace', edge: 'e0', step: [1, 3, 4][c.li]}, intermediate: c.li < 2}; },
  tinybuf(FX, c) { return {board: B(FX.tinybuf, {labels: 'slew'}), wave: W(FX.tinybuf, 'e1', {tmax: 160, reveal: 3, compare: [row(FX.tinybuf, 'e0'), row(FX.tinybuf, 'e2')]}), panel: {kind: 'table', reveal: c.li >= 1 ? 3 : 2}}; },
  levers(FX, c) {
    if (c.li === 2) return {board: B(FX.double, {selected: 'w', labels: 'full'}), wave: W(FX.double, 'w', {tmax: 30, reveal: 3, compare: [row(FX.unit, 'w')]}), panel: {kind: 'scaling', reveal: 3}};
    const net = c.li === 0 ? setLoad(FX.diagnose, 'w', 0.5).net : setParam(FX.diagnose, 'limit', 14).net;
    return {board: B(net, {selected: 'w'}), wave: W(net, 'w', {tmax: 30, reveal: 3}), panel: {kind: 'levers', step: c.li, net}};
  },
  pseudo(FX, c) {
    if (c.li === 0) return {board: B(FX.tinybuf, {selected: 'e0', trace: {edge: 'e0', step: 1}}), wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 3}), panel: {kind: 'code', line: 5}};
    if (c.li === 1) { const Lb = lengthBoundary(FX.unit.params, 1), net = stretch(FX, N(Lb, 6)); return {board: B(net, {selected: 'w'}), wave: W(net, 'w', {tmax: 16, reveal: 3}), panel: {kind: 'boundary', L: N(Lb, 6), Lb}}; }
    return {wave: W(FX.equal, 'w', {tmax: 24, reveal: 3}), panel: {kind: 'tolerance', reveal: 3}};
  },
  takeaway(FX, c) { return {board: B(FX.tinybuf, {labels: 'slew'}), panel: {kind: 'summary', reveal: c.li + 1}}; },
  // ---------- advanced ----------
  thresholds(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 1}), panel: {kind: 'lnnine', reveal: c.li + 1}}; },
  scaling(FX, c) { return {board: B(FX.double, {selected: 'w', labels: 'full'}), wave: W(FX.double, 'w', {tmax: 30, reveal: 1, compare: [row(FX.unit, 'w')]}), panel: {kind: 'scaling', reveal: c.li + 1}}; },
  boundary(FX, c) { const Lb = lengthBoundary(FX.unit.params, 1), net = stretch(FX, N(Lb, 6)); return {board: B(net, {selected: 'w', labels: 'full'}), wave: W(net, 'w', {tmax: 16, reveal: 3}), panel: {kind: 'boundary', L: N(Lb, 6), Lb, formula: true}}; },
  tolerance(FX, c) { return {board: B(FX.equal, {selected: 'w', labels: 'full'}), wave: W(FX.equal, 'w', {tmax: 24, reveal: 3}), panel: {kind: 'tolerance', reveal: c.li + 1}}; },
  delay(FX, c) { return {wave: W(FX.tinybuf, 'e0', {tmax: 120, reveal: 1, delay: c.li >= 1}), panel: {kind: 'delay', reveal: c.li + 1}}; },
  units(FX, c) { return {board: B(FX.transfer, {selected: 'w', labels: 'full'}), wave: W(FX.transfer, 'w', {tmax: 60, reveal: c.li >= 2 ? 3 : 1}), panel: {kind: 'units', reveal: c.li + 1}}; },
  loadconv(FX, c) { return {board: B(FX.tinybuf, {selected: 'e0', labels: 'slew', hiEdges: c.li >= 1 ? ['e1', 'e2'] : []}), panel: {kind: 'loadconv', reveal: c.li + 1}}; },
  limits(FX, c) { const net = c.li >= 1 ? moveNode(FX.unit, 'S', 1, 1).net : FX.unit; return {board: B(net, {selected: 'w', labels: 'full'}), wave: W(net, 'w', {tmax: 16, reveal: 3}), panel: {kind: 'notes', set: 'limits', reveal: c.li + 2}}; },
  // Lab walkthrough: recorded screenshots of the real page (scripts/record-walk.mjs), a cursor that travels between
  // the recorded pointer positions, and a click ring. Nothing is painted onto the screenshots.
  walk(FX, c) {
    const shots = c.walk?.shots?.[c.cue.id] ?? [];
    const p = clamp((c.T - c.seg.start) / Math.max(1e-6, c.seg.end - c.seg.start));
    let k = 0;
    for (let i = 0; i < shots.length; i++) if (shots[i].at <= p) k = i;
    const shown = shots[k];
    let cursor = shown?.cursor, click = null;
    const next = shots[k + 1];
    const full = [0, 0, c.walk?.viewport?.w ?? 1440, c.walk?.viewport?.h ?? 810];
    let focus = shown?.focus ?? full;
    if (shown && next) {
      const q = clamp((p - shown.at) / Math.max(1e-6, next.at - shown.at)), m = ease(clamp((q - 0.55) / 0.45));
      cursor = [shown.cursor[0] + (next.cursor[0] - shown.cursor[0]) * m, shown.cursor[1] + (next.cursor[1] - shown.cursor[1]) * m];
      const nf = next.focus ?? full;
      focus = focus.map((v, i) => v + (nf[i] - v) * m);
    }
    focus = focus.map(v => N(v, 2)); if (cursor) cursor = cursor.map(v => N(v, 2));
    if (shown?.click) { const since = (p - shown.at) * (c.seg.end - c.seg.start); click = since >= 0 && since < 0.6 ? N(since / 0.6, 3) : null; }
    return {panel: {kind: 'walk', step: c.cue.id, n: shots.length}, walk: shown ? {img: shown.img, cursor, click, focus, viewport: c.walk.viewport} : null};
  },
};

/** stateAt(t, fixtures, script, clock): the complete semantic state at time t. */
export function stateAt(time, fixtures, script, clock, {walk = null} = {}) {
  if (!Number.isFinite(time)) throw new TypeError('A finite time is required.');
  const t = clamp(time, 0, clock.duration);
  const i = cueIndexAt(t, clock);
  const seg = clock.segments[i], cue = script.cues[i];
  if (!cue || cue.id !== seg.id) throw new Error(`Missing script cue for ${seg.id}`);
  const L = seg.lines;
  let li = 0;
  for (let k = 0; k < L.length; k++) if (L[k].start <= t) li = k;
  const raw = k => (k < li ? 1 : k > li ? 0 : clamp((t - L[k].start) / (L[k].end - L[k].start)));
  const lp = (k, a = 0, b = 1) => ease((raw(k) - a) / (b - a));
  const scene = cue.scene ?? cue.id;
  const build = CUES[scene];
  if (!build) throw new Error(`No picture for scene ${scene} (cue ${cue.id})`);
  const pic = build(fixtures, {li, raw, lp, T: t, seg, cue, walk});
  const line = cue.lines[li];
  const captionOn = t >= L[li].start && t < L[li].end && Boolean(line.zh || line.en);
  const net = pic.board?.net ?? pic.wave?.net ?? null;
  return {
    time: t, duration: clock.duration, cueIndex: i, cueId: cue.id, chapter: cue.chapter, layout: cue.layout,
    lineIndex: li, lineProgress: raw(li), cueProgress: clamp((t - seg.start) / (seg.sceneEnd - seg.start)),
    caption: captionOn ? {zh: cue.lines[li].zh, en: cue.lines[li].en, id: `${cue.id}-${li + 1}`} : null,
    intermediate: Boolean(pic.intermediate),
    board: pic.board ?? null, wave: pic.wave ?? null, panel: pic.panel, net, report: net ? analyse(net) : null, walk: pic.walk ?? null,
  };
}

/** What "Try this frame" hands to the lab: the actual net, selected edge, trace phase and fixed scale on screen. */
export function labHandoff(state) {
  const net = state.net;
  if (!net) return null;
  return {
    net: clone(net), selected: state.board?.selected ?? state.wave?.edge ?? null, trace: state.panel?.kind === 'trace' ? state.panel.step : null,
    tmax: state.wave?.tmax ?? null, cueId: state.cueId, time: state.time, intermediate: state.intermediate,
  };
}

export const frameTime = (frame, fps) => frame / fps;
export const frameAt = (seconds, fps) => Math.floor(seconds * fps + 1e-6);
