// Shared SVG drawings for the slew lesson: Board() draws the wire network (Manhattan routes, loads, per-edge verdict)
// and Wave() draws the single-pole picture of one edge's estimate (10 % / 90 % thresholds, transition interval,
// budget window). The film renderer, the lab, the lesson figures, the slides and the Python result view all call
// these. They only DRAW; every number comes from domain.js.
import {analyse, waveform, fmt} from './domain.js';

export const THEME = {bg: '#081a22', line: '#1d3640', grid: '#12303a', axis: '#3d5d64', tick: '#6f8a8c', ink: '#eeeadd', muted: '#8fa3a3',
  gold: '#ddbd78', teal: '#76cbb5', rose: '#d99a9a', sage: '#9fc79a', node: '#0b2029', wire: '#6f9ea0', blue: '#86a9e0'};
export const VERDICT_COLOR = {pass: '#9fc79a', fail: '#d99a9a', tol: '#ddbd78'};

export const escapeText = value => String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const E = escapeText;
const n1 = v => Math.round(v * 10) / 10;

const TX = {
  zh: {invalid: '数据无效：先修正', pass: '通过', fail: '超限', tol: '仅靠容差通过', slew: 'slew', limit: '限值', region: '允许放 S 的区域', in: '输入', out: '输出（单极点示意）', budget: '预算窗口', trans: '10%→90% 转换', t: '时间', v: '电压（归一化）', scale: '横轴固定', scaleChanged: '横轴已改变', d50: '50% 延迟'},
  en: {invalid: 'invalid data: fix it first', pass: 'pass', fail: 'over', tol: 'passes only by tolerance', slew: 'slew', limit: 'limit', region: 'allowed region for S', in: 'input', out: 'output (single-pole picture)', budget: 'budget window', trans: '10%→90% transition', t: 'time', v: 'voltage (normalised)', scale: 'fixed time axis', scaleChanged: 'time axis changed', d50: '50% delay'},
};

export function geometry(bounds, {width = 900, height = 900, pad = 60, padRight = pad, padTop = pad, padBottom = pad} = {}) {
  const spanX = Math.max(1e-9, bounds.xmax - bounds.xmin), spanY = Math.max(1e-9, bounds.ymax - bounds.ymin);
  const s = Math.min((width - pad - padRight) / spanX, (height - padBottom - padTop) / spanY);
  const ox = pad + (width - pad - padRight - s * spanX) / 2, oy = padTop + (height - padBottom - padTop - s * spanY) / 2;
  return {width, height, s, ox, oy, bounds,
    toScreen: p => ({x: ox + (p.x - bounds.xmin) * s, y: oy + (bounds.ymax - p.y) * s}),
    toWorld: q => ({x: bounds.xmin + (q.x - ox) / s, y: bounds.ymax - (q.y - oy) / s})};
}
export function boundsOf(view, fit = false) {
  if (view.bounds) return view.bounds;
  const g = view.net;
  if (g.chip && !fit) return {xmin: 0, xmax: g.chip.W, ymin: 0, ymax: g.chip.H};
  const xs = g.nodes.map(n => n.x), ys = g.nodes.map(n => n.y);
  if (view.region) { xs.push(view.region.xmin, view.region.xmax); ys.push(view.region.ymin, view.region.ymax); }
  for (const q of Object.values(view.ghost ?? {})) { xs.push(q.x); ys.push(q.y); }
  const m = fit ? 0.9 : 1;
  return {xmin: Math.min(...xs) - m, xmax: Math.max(...xs) + m, ymin: Math.min(...ys) - m, ymax: Math.max(...ys) + m};
}
export const boardGeometryOptions = (width, height, compact = false, fit = false) => fit ? {width, height, pad: 40, padRight: 40, padTop: 40, padBottom: 40} : compact ? {width, height, pad: 40, padRight: 40, padTop: 46, padBottom: 40} : {width, height, pad: 56, padRight: 56, padTop: 80, padBottom: 56};

/** Manhattan route of an edge: vertical first, then horizontal (drawing convention only; L does not depend on it). */
export const route = (a, b) => [{x: a.x, y: a.y}, {x: a.x, y: b.y}, {x: b.x, y: b.y}];

// Label placement: every text is placed at the first candidate position that overlaps no wire, node or
// earlier label (a greedy placer; the candidates are ordered by preference). Widths are estimated per glyph.
const isWide = ch => /[⺀-鿿豈-﫿＀-￯]/.test(ch);
export const textWidth = (str, fs, mono = true) => { let w = 0; for (const ch of String(str)) w += isWide(ch) ? fs : fs * (mono ? 0.6 : 0.55); return w; };
export function labelPlacer(width, height) {
  const boxes = [];
  const area = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
  const boxOf = c => { const x0 = c.anchor === 'middle' ? c.x - c.w / 2 : c.anchor === 'end' ? c.x - c.w : c.x; return {x0: x0 - 4, y0: c.y - c.fs * 0.82 - 3, x1: x0 + c.w + 4, y1: c.y + c.fs * 0.24 + 3}; };
  return {
    block(b) { boxes.push(b); },
    place(cands) {
      let best = null, bestCost = Infinity;
      cands.forEach((c, i) => {
        if (bestCost <= i * 0.01) return;
        const b = boxOf(c);
        let cost = i * 0.01;
        if (b.x0 < 1 || b.y0 < 1 || b.x1 > width - 1 || b.y1 > height - 1) cost += 1e6;
        for (const o of boxes) cost += area(b, o) * (o.weight ?? 1);
        if (cost < bestCost) { bestCost = cost; best = {c, b}; }
      });
      boxes.push({...best.b, weight: 4});
      return best.c;
    },
  };
}
const halo = `stroke="${THEME.bg}" stroke-width="5" stroke-linejoin="round" paint-order="stroke"`;
const textEl = (c, fill, family, extra = '') => `<text x="${n1(c.x)}" y="${n1(c.y)}" font-family="${family}" font-size="${c.fs}" fill="${fill}" text-anchor="${c.anchor}" ${halo}${extra}>${E(c.text)}</text>`;

/**
 * Board(view, opts) -> SVG string.
 * view: {net, report?, selected (edge id), selectedNode, hiEdges, dimEdges, labels: 'slew'|'ids'|'none'|'full',
 *        showLoads, verdicts (colour edges by pass/fail), trace: {edge, step 0..5}, region, ghost: {id: {x, y}}, title}
 * opts: fit (frame the net instead of the whole chip), font (base text size), maxScale (px per unit when fitting).
 */
export function Board(view, {width = 840, height = 640, lang = 'zh', compact = false, id = 'board', pickable = false, fit = false, font = null, maxScale = 120} = {}) {
  const t = TX[lang];
  const g = view.net;
  const r = view.report ?? analyse(g);
  const gopt = boardGeometryOptions(width, height, compact, fit);
  let G = geometry(boundsOf(view, fit), gopt);
  if (fit && G.s > maxScale) {
    const B0 = G.bounds, cx = (B0.xmin + B0.xmax) / 2, cy = (B0.ymin + B0.ymax) / 2;
    const hw = (width - gopt.pad - gopt.padRight) / maxScale / 2, hh = (height - gopt.padTop - gopt.padBottom) / maxScale / 2;
    G = geometry({xmin: cx - hw, xmax: cx + hw, ymin: cy - hh, ymax: cy + hh}, gopt);
  }
  const pos = Object.fromEntries(g.nodes.map(n => [n.id, n]));
  const P = p => G.toScreen(p);
  const parts = [`<rect x="0" y="0" width="${width}" height="${height}" fill="${THEME.bg}"/>`];
  const texts = [];
  const L = labelPlacer(width, height);
  const B = G.bounds;
  const gx0 = fit ? Math.floor(B.xmin) : Math.ceil(B.xmin), gy0 = fit ? Math.floor(B.ymin) : Math.ceil(B.ymin);
  for (let x = gx0; x <= B.xmax + 1e-9; x++) { const a = P({x, y: B.ymin}), b = P({x, y: B.ymax}); parts.push(`<line x1="${n1(a.x)}" y1="${n1(Math.max(0, a.y))}" x2="${n1(b.x)}" y2="${n1(Math.min(height, Math.max(0, b.y)))}" stroke="${THEME.grid}"/>`); }
  for (let y = gy0; y <= B.ymax + 1e-9; y++) { const a = P({x: B.xmin, y}), b = P({x: B.xmax, y}); parts.push(`<line x1="${n1(Math.max(0, a.x))}" y1="${n1(a.y)}" x2="${n1(Math.min(width, b.x))}" y2="${n1(b.y)}" stroke="${THEME.grid}"/>`); }
  if (g.chip && !fit) { const a = P({x: 0, y: g.chip.H}); parts.push(`<rect x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(g.chip.W * G.s)}" height="${n1(g.chip.H * G.s)}" fill="none" stroke="${THEME.axis}" stroke-width="1.5"/>`); }
  const fs = font ?? (compact ? 13 : 19);
  if (view.region) {
    const R = view.region, a = P({x: R.xmin, y: R.ymax}), b = P({x: R.xmax, y: R.ymin});
    parts.push(`<rect x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(b.x - a.x)}" height="${n1(b.y - a.y)}" fill="${THEME.teal}" fill-opacity="0.07" stroke="${THEME.teal}" stroke-dasharray="6 5"/>`);
    const rf = Math.round(fs * 0.85);
    texts.push(() => textEl(L.place([{x: a.x + 8, y: a.y + rf + 6, anchor: 'start'}, {x: a.x + 8, y: a.y - 8, anchor: 'start'}, {x: a.x + 8, y: b.y + rf + 6, anchor: 'start'}, {x: b.x - 8, y: b.y - 8, anchor: 'end'}].map(c => ({...c, text: t.region, fs: rf, w: textWidth(t.region, rf, false)}))), THEME.teal, 'Noto Sans SC'));
  }
  const sw = compact ? 3.5 : fs >= 22 ? 6 : 5;
  const nodeR = compact ? 9 : Math.round(fs * 0.68);
  const hiE = new Set(view.hiEdges ?? []), dimE = new Set(view.dimEdges ?? []);
  const labels = view.labels ?? 'slew';
  // obstacles first: every wire segment and every node
  const routes = {};
  for (const e of g.edges) {
    const a = pos[e.a], b = pos[e.b];
    if (!a || !b) continue;
    const pts = route(a, b).map(P);
    routes[e.id] = pts;
    for (let i = 0; i < 2; i++) { const p = pts[i], q = pts[i + 1]; L.block({x0: Math.min(p.x, q.x) - sw / 2 - 2, y0: Math.min(p.y, q.y) - sw / 2 - 2, x1: Math.max(p.x, q.x) + sw / 2 + 2, y1: Math.max(p.y, q.y) + sw / 2 + 2, weight: 3}); }
  }
  for (const n of g.nodes) { const p = P(n); L.block({x0: p.x - nodeR - 2, y0: p.y - nodeR - 2, x1: p.x + nodeR * (n.role === 'driver' ? 1.2 : 1) + 2, y1: p.y + nodeR + 2, weight: 5}); }
  for (const e of g.edges) {
    const pts = routes[e.id];
    if (!pts) continue;
    const row = r.valid ? r.byId[e.id] : null;
    const sel = view.selected === e.id || hiE.has(e.id);
    const vcol = !row ? THEME.wire : row.tolOnly ? VERDICT_COLOR.tol : row.pass ? VERDICT_COLOR.pass : VERDICT_COLOR.fail;
    const col = view.verdicts === false ? (sel ? THEME.gold : THEME.wire) : sel ? THEME.gold : vcol;
    const op = dimE.has(e.id) ? 0.25 : 1;
    if (sel) parts.push(`<polyline points="${pts.map(p => `${n1(p.x)},${n1(p.y)}`).join(' ')}" fill="none" stroke="${THEME.gold}" stroke-opacity="0.25" stroke-width="${sw + 8}" stroke-linejoin="round"/>`);
    parts.push(`<polyline data-edge="${E(e.id)}" points="${pts.map(p => `${n1(p.x)},${n1(p.y)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" opacity="${op}" ${pickable ? 'style="cursor:pointer"' : ''}/>`);
    const [p0, p1, p2] = pts;
    // trace highlights: step 1 shows |dx| and |dy| as separate legs, offset from the wire
    if (view.trace?.edge === e.id && view.trace.step >= 1 && row) {
      const tf = fs - 2, off = Math.round(fs * 0.75);
      if (row.dx) {
        parts.push(`<line x1="${n1(p1.x)}" y1="${n1(p1.y + off)}" x2="${n1(p2.x)}" y2="${n1(p2.y + off)}" stroke="${THEME.teal}" stroke-width="2"/>`);
        L.block({x0: Math.min(p1.x, p2.x), y0: p1.y + off - 2, x1: Math.max(p1.x, p2.x), y1: p1.y + off + 2});
        const txt = `|dx| = ${fmt(row.dx)}`, w = textWidth(txt, tf), mx = (p1.x + p2.x) / 2;
        texts.push(() => textEl(L.place([{x: mx, y: p1.y + off + tf + 6, anchor: 'middle'}, {x: mx, y: p1.y - off, anchor: 'middle'}, {x: Math.max(p1.x, p2.x) + 10, y: p1.y + off + tf * 0.35, anchor: 'start'}].map(c => ({...c, text: txt, fs: tf, w}))), THEME.teal, 'JetBrains Mono'));
      }
      if (row.dy) {
        parts.push(`<line x1="${n1(p0.x - off)}" y1="${n1(p0.y)}" x2="${n1(p1.x - off)}" y2="${n1(p1.y)}" stroke="${THEME.teal}" stroke-width="2"/>`);
        L.block({x0: p0.x - off - 2, y0: Math.min(p0.y, p1.y), x1: p0.x - off + 2, y1: Math.max(p0.y, p1.y)});
        const txt = `|dy| = ${fmt(row.dy)}`, w = textWidth(txt, tf), my = (p0.y + p1.y) / 2 + tf * 0.35;
        texts.push(() => textEl(L.place([{x: p0.x - off - 8, y: my, anchor: 'end'}, {x: p0.x + off, y: my, anchor: 'start'}].map(c => ({...c, text: txt, fs: tf, w}))), THEME.teal, 'JetBrains Mono'));
      }
    }
    if (row && labels !== 'none') {
      const txt = labels === 'ids' ? e.id : labels === 'full' ? `${e.id} · L ${fmt(row.L)} · ${fmt(row.slew, 2)}` : `${e.id} · ${fmt(row.slew, 2)}`;
      const w = textWidth(txt, fs);
      const segs = [[p1, p2], [p0, p1]].map(([a, b]) => ({a, b, len: Math.hypot(b.x - a.x, b.y - a.y), horiz: Math.abs(b.y - a.y) < 1})).filter(sg => sg.len > 1).sort((u, v) => (v.horiz - u.horiz) * 1000 + v.len - u.len);
      const cands = [];
      for (const sg of segs) {
        const mx = (sg.a.x + sg.b.x) / 2, my = (sg.a.y + sg.b.y) / 2;
        if (sg.horiz) for (const fx of [0.5, 0.3, 0.7]) { const x = sg.a.x + (sg.b.x - sg.a.x) * fx; cands.push({x, y: my - sw - 8, anchor: 'middle'}, {x, y: my + sw + fs + 4, anchor: 'middle'}); }
        if (sg.horiz) { const x = (sg.a.x + sg.b.x) / 2; cands.push({x, y: my - sw - 14 - fs * 1.3, anchor: 'middle'}, {x, y: my + sw + fs * 2.4 + 10, anchor: 'middle'}); }
        else for (const fy of [0.5, 0.3, 0.7]) { const y = sg.a.y + (sg.b.y - sg.a.y) * fy + fs * 0.35; cands.push({x: mx + sw + 10, y, anchor: 'start'}, {x: mx - sw - 10, y, anchor: 'end'}); }
      }
      if (!cands.length) cands.push({x: p0.x, y: p0.y - nodeR - fs * 2.2, anchor: 'middle'}, {x: p0.x, y: p0.y + nodeR + fs * 2.6, anchor: 'middle'}, {x: p0.x + nodeR * 2 + 10, y: p0.y - nodeR - fs, anchor: 'start'}, {x: p0.x - nodeR * 2 - 10, y: p0.y + nodeR + fs * 1.6, anchor: 'end'});
      texts.push(() => textEl(L.place(cands.map(c => ({...c, text: txt, fs, w}))), sel ? THEME.gold : THEME.ink, 'JetBrains Mono'));
    }
  }
  // nodes
  for (const n of g.nodes) {
    const p = P(n);
    const ghost = view.ghost?.[n.id];
    if (ghost) { const q = P(ghost); parts.push(`<circle cx="${n1(q.x)}" cy="${n1(q.y)}" r="${nodeR}" fill="none" stroke="${THEME.muted}" stroke-dasharray="3 3"/>`); }
    const sel = view.selectedNode === n.id;
    const stroke = sel ? THEME.gold : THEME.ink;
    const shape = n.role === 'driver'
      ? `<path d="M${n1(p.x - nodeR)} ${n1(p.y - nodeR)} L${n1(p.x + nodeR * 1.2)} ${n1(p.y)} L${n1(p.x - nodeR)} ${n1(p.y + nodeR)} Z" fill="${THEME.gold}" stroke="${stroke}" stroke-width="2"/>`
      : `<rect x="${n1(p.x - nodeR * 0.9)}" y="${n1(p.y - nodeR * 0.9)}" width="${n1(nodeR * 1.8)}" height="${n1(nodeR * 1.8)}" fill="#16343d" stroke="${stroke}" stroke-width="2.5" transform="rotate(45 ${n1(p.x)} ${n1(p.y)})"/>`;
    parts.push(`<g class="${pickable ? 'node' : ''}" data-node="${E(n.id)}"${pickable ? ` tabindex="0" role="button" aria-label="${E(n.id)} (${fmt(n.x)}, ${fmt(n.y)})"` : ''}>${shape}${pickable ? `<circle cx="${n1(p.x)}" cy="${n1(p.y)}" r="${nodeR + 10}" fill="transparent"/>` : ''}</g>`);
  }
  // node names first (closest to their node), then loads, then edge labels
  const nf = fs + 3, gap = nodeR + 10;
  const nodeTexts = [];
  if (view.nodeLabels ?? true) for (const n of g.nodes) {
    const p = P(n), w = textWidth(n.id, nf, false), my = p.y + nf * 0.33;
    const c = n.role === 'driver'
      ? [{x: p.x - gap, y: my, anchor: 'end'}, {x: p.x, y: p.y - gap, anchor: 'middle'}, {x: p.x, y: p.y + gap + nf * 0.75, anchor: 'middle'}]
      : [{x: p.x + gap + 2, y: p.y - gap * 0.55, anchor: 'start'}, {x: p.x, y: p.y - gap, anchor: 'middle'}, {x: p.x + gap + 2, y: my, anchor: 'start'}, {x: p.x - gap, y: p.y - gap * 0.55, anchor: 'end'}, {x: p.x, y: p.y + gap + nf * 0.75, anchor: 'middle'}, {x: p.x - gap, y: my, anchor: 'end'}];
    nodeTexts.push(() => textEl(L.place(c.map(q => ({...q, text: n.id, fs: nf, w}))), THEME.ink, 'Newsreader, Noto Serif SC'));
  }
  const loadTexts = [];
  if (view.showLoads !== false) for (const e of g.edges) {
    const b = pos[e.b]; if (!b) continue;
    const p = P(b), lf = fs - 3, txt = `C_load ${fmt(e.cload)}`, w = textWidth(txt, lf);
    const c = [{x: p.x + gap, y: p.y + gap * 0.55 + lf * 0.7, anchor: 'start'}, {x: p.x, y: p.y + gap + lf * 0.8, anchor: 'middle'}, {x: p.x - gap, y: p.y + gap * 0.55 + lf * 0.7, anchor: 'end'}, {x: p.x, y: p.y - gap - nf, anchor: 'middle'}, {x: p.x + gap, y: p.y + lf * 0.35, anchor: 'start'}];
    loadTexts.push(() => textEl(L.place(c.map(q => ({...q, text: txt, fs: lf, w}))), THEME.muted, 'JetBrains Mono'));
  }
  const traceAndEdge = texts;
  const out = [...nodeTexts.map(f => f()), ...loadTexts.map(f => f()), ...traceAndEdge.map(f => f())];
  parts.push(...out);
  const head = [];
  if (view.title) head.push(view.title);
  if (!r.valid) head.push(t.invalid);
  if (head.length) parts.push(`<text x="${compact ? 14 : 22}" y="${compact ? 26 : 40}" font-family="Noto Sans SC" font-size="${compact ? 15 : Math.max(22, fs)}" fill="${r.valid ? THEME.muted : THEME.rose}" ${halo}>${E(head.join(' · '))}</text>`);
  return `<svg id="${E(id)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${E(g.title?.[lang] ?? g.id ?? 'net')}">${parts.join('')}</svg>`;
}

/**
 * Wave(view, opts): the single-pole picture of the estimate for one edge.
 * view: {row (edgeRow), tmax (fixed time-axis length; announced when it differs from the default), reveal 0..4,
 *        compare: [row...] extra rows drawn faint on the same axes, progress 0..1 (how far the curve is drawn)}
 * The transition interval is t90 − t10 = τ ln 9 ≈ 2.197 τ; the simplified estimate uses k = 2.2 · τ. The budget
 * window starts at t10 and is `limit` long.
 */
export function Wave(view, {width = 760, height = 420, lang = 'zh', compact = false, id = 'wave', font = null} = {}) {
  const t = TX[lang];
  const row = view.row;
  const fs = font ?? (compact ? 12 : 17);
  const pad = font ? {l: Math.round(fs * 3.4), r: Math.round(fs * 1.4), t: Math.round(fs * 2.4), b: Math.round(fs * 2.6)} : compact ? {l: 46, r: 18, t: 26, b: 40} : {l: 70, r: 28, t: 40, b: 58};
  const tmax = view.tmax ?? Math.max(1, (row?.slew ?? 1) * 1.6, (row?.limit ?? 1) * 1.6);
  const X = s => pad.l + (s / tmax) * (width - pad.l - pad.r);
  const Y = v => height - pad.b - v * (height - pad.t - pad.b);
  const parts = [`<rect width="${width}" height="${height}" fill="${THEME.bg}"/>`];
  // axes and thresholds
  parts.push(`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(tmax)}" y2="${Y(0)}" stroke="${THEME.axis}"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(1.05)}" stroke="${THEME.axis}"/>`);
  for (const [v, lab] of [[0.1, '10%'], [0.5, '50%'], [0.9, '90%']]) parts.push(`<line x1="${X(0)}" y1="${n1(Y(v))}" x2="${X(tmax)}" y2="${n1(Y(v))}" stroke="${THEME.line}" stroke-dasharray="${v === 0.5 ? '2 6' : '6 5'}"/><text ${halo} x="${X(0) - 8}" y="${n1(Y(v) + 5)}" font-family="JetBrains Mono" font-size="${fs - 1}" fill="${THEME.tick}" text-anchor="end">${lab}</text>`);
  parts.push(`<text ${halo} x="${X(tmax)}" y="${height - 10}" font-family="Noto Sans SC" font-size="${fs - 1}" fill="${THEME.tick}" text-anchor="end">${E(t.t)} → (${E(view.scaleNote === 'changed' ? t.scaleChanged : t.scale)}: 0–${fmt(tmax)})</text>`);
  // ideal input step at t = 0
  parts.push(`<polyline points="${X(0)},${n1(Y(0))} ${X(0)},${n1(Y(1))} ${X(tmax)},${n1(Y(1))}" fill="none" stroke="${THEME.muted}" stroke-width="1.5" stroke-dasharray="3 4"/>`);
  if (!row) return `<svg id="${E(id)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">${parts.join('')}</svg>`;
  const reveal = view.reveal ?? 4;
  const curve = r => {
    const w = waveform(r.tau), steps = 120, end = tmax * (view.progress ?? 1);
    const pts = [];
    for (let i = 0; i <= steps; i++) { const s = (end * i) / steps; pts.push(`${n1(X(s))},${n1(Y(w.v(s)))}`); }
    return pts.join(' ');
  };
  for (const c of view.compare ?? []) parts.push(`<polyline points="${curve(c)}" fill="none" stroke="${THEME.blue}" stroke-width="2" opacity="0.55"/>`);
  const w = waveform(row.tau);
  const est = row.slew; // k · τ
  const col = row.tolOnly ? VERDICT_COLOR.tol : row.pass ? VERDICT_COLOR.pass : VERDICT_COLOR.fail;
  if (reveal >= 2) {
    // budget window: from t10, `limit` long
    const x0 = X(w.t10), x1 = X(Math.min(tmax, w.t10 + row.limit));
    parts.push(`<rect x="${n1(x0)}" y="${Y(1.04)}" width="${n1(Math.max(0, x1 - x0))}" height="${n1(Y(0) - Y(1.04))}" fill="${THEME.teal}" fill-opacity="0.08"/><line x1="${n1(x1)}" y1="${Y(1.04)}" x2="${n1(x1)}" y2="${Y(0)}" stroke="${THEME.teal}" stroke-width="2"/>`);
    // the limit label goes where the curves are not: test candidate boxes against sampled curve points
    const lt = `${t.limit} ${fmt(row.limit)}`, lw = textWidth(lt, fs, false);
    const pts = [row, ...(view.compare ?? [])].flatMap(r => { const q = waveform(r.tau); return Array.from({length: 241}, (_, i) => { const s = tmax * i / 240; return [X(s), Y(q.v(s))]; }); });
    const sy = Y(0.5) + (compact ? 20 : 30);
    const cands = [[x1 + 8, Y(0.8), 'start'], [x1 + 8, Y(0.3), 'start'], [x1 - 8, Y(0.8), 'end'], [x1 - 8, Y(0.3), 'end'], [x1 + 8, Y(0.97) + fs, 'start'], [x1 - 8, Y(0.97) + fs, 'end'], [x1 + 8, Y(0.04), 'start']];
    let best = cands[0], bestHits = Infinity;
    for (const [cx, cy, an] of cands) {
      const bx0 = an === 'end' ? cx - lw : cx, bx1 = bx0 + lw, by0 = cy - fs, by1 = cy + 4;
      let hits = pts.filter(([px, py]) => px >= bx0 - 3 && px <= bx1 + 3 && py >= by0 - 3 && py <= by1 + 3).length;
      if (by1 > sy - fs - 6 && by0 < sy + 10) hits += 50;
      if (bx0 < pad.l || bx1 > width - pad.r) hits += 1000;
      if (hits < bestHits) { bestHits = hits; best = [cx, cy, an]; }
      if (!hits) break;
    }
    parts.push(`<text ${halo} x="${n1(best[0])}" y="${n1(best[1])}" font-family="Noto Sans SC" font-size="${fs}" fill="${THEME.teal}" text-anchor="${best[2]}">${E(lt)}</text>`);
  }
  parts.push(`<polyline points="${curve(row)}" fill="none" stroke="${THEME.gold}" stroke-width="${compact ? 2.5 : 3.5}"/>`);
  if (reveal >= 1) {
    const a = X(w.t10), b = X(Math.min(tmax, w.t10 + est)), y = Y(0.5) + (compact ? 20 : 30);
    parts.push(`<line x1="${n1(a)}" y1="${n1(Y(0.1))}" x2="${n1(a)}" y2="${n1(y + 8)}" stroke="${col}" stroke-dasharray="3 3"/><line x1="${n1(X(Math.min(tmax, w.t90)))}" y1="${n1(Y(0.9))}" x2="${n1(X(Math.min(tmax, w.t90)))}" y2="${n1(y + 8)}" stroke="${col}" stroke-dasharray="3 3"/>`);
    parts.push(`<line x1="${n1(a)}" y1="${n1(y)}" x2="${n1(b)}" y2="${n1(y)}" stroke="${col}" stroke-width="3"/><text ${halo} x="${n1(Math.max(X(0) + textWidth(`${t.slew} ≈ ${fmt(est, 2)}`, fs) / 2 + 8, (a + Math.min(b, X(tmax) - 80)) / 2))}" y="${n1(y - 10)}" font-family="JetBrains Mono" font-size="${fs}" fill="${col}" text-anchor="middle">${E(t.slew)} ≈ ${fmt(est, 2)}</text>`);
  }
  if (view.delay) {
    const x = X(Math.min(tmax, w.t50));
    parts.push(`<line x1="${n1(x)}" y1="${n1(Y(0.5))}" x2="${n1(x)}" y2="${n1(Y(0))}" stroke="${THEME.blue}" stroke-width="2"/><circle cx="${n1(x)}" cy="${n1(Y(0.5))}" r="5" fill="${THEME.blue}"/><text ${halo} x="${n1(x + 8)}" y="${n1(Y(0.04))}" font-family="JetBrains Mono" font-size="${fs}" fill="${THEME.blue}">${E(t.d50)} ≈ ${fmt(w.t50, 2)}</text>`);
  }
  if (reveal >= 3) parts.push(`<text ${halo} x="${width - pad.r}" y="${pad.t - 10}" font-family="Noto Sans SC" font-size="${fs + 1}" fill="${col}" text-anchor="end">${E(row.tolOnly ? t.tol : row.pass ? t.pass : t.fail)} · margin ${fmt(row.margin, 3)}</text>`);
  parts.push(`<text ${halo} x="${pad.l + 8}" y="${pad.t - 10}" font-family="Noto Sans SC" font-size="${fs - 1}" fill="${THEME.muted}">— ${E(t.in)}  <tspan fill="${THEME.gold}">— ${E(t.out)}</tspan></text>`);
  return `<svg id="${E(id)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${E(`${row.id}: slew ${fmt(est, 3)}, limit ${fmt(row.limit)}`)}">${parts.join('')}</svg>`;
}

export function legendHtml(lang = 'zh') {
  const sw = (c, s) => `<span class="lg"><i style="--c:${c}"></i>${E(s)}</span>`;
  const z = lang === 'zh';
  return `<div class="legend">${sw(VERDICT_COLOR.pass, z ? 'slew ≤ 限值：通过' : 'slew ≤ limit: pass')}${sw(VERDICT_COLOR.fail, z ? 'slew > 限值：超限' : 'slew > limit: over')}${sw(VERDICT_COLOR.tol, z ? '只靠 1e-9 容差通过' : 'passes only by the 1e-9 tolerance')}<span class="lg">▶ ${z ? '驱动 D' : 'driver D'}</span><span class="lg">◆ sink</span></div>`;
}
