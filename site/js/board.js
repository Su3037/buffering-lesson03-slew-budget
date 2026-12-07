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
export function boundsOf(view) {
  if (view.bounds) return view.bounds;
  const g = view.net;
  if (g.chip) return {xmin: 0, xmax: g.chip.W, ymin: 0, ymax: g.chip.H};
  const xs = g.nodes.map(n => n.x), ys = g.nodes.map(n => n.y);
  return {xmin: Math.min(...xs) - 1, xmax: Math.max(...xs) + 1, ymin: Math.min(...ys) - 1, ymax: Math.max(...ys) + 1};
}
export const boardGeometryOptions = (width, height, compact = false) => compact ? {width, height, pad: 40, padRight: 40, padTop: 46, padBottom: 40} : {width, height, pad: 56, padRight: 56, padTop: 80, padBottom: 56};

/** Manhattan route of an edge: vertical first, then horizontal (drawing convention only; L does not depend on it). */
export const route = (a, b) => [{x: a.x, y: a.y}, {x: a.x, y: b.y}, {x: b.x, y: b.y}];

/**
 * Board(view, opts) -> SVG string.
 * view: {net, report?, selected (edge id), selectedNode, hiEdges, dimEdges, labels: 'slew'|'ids'|'none'|'full',
 *        showLoads, verdicts (colour edges by pass/fail), trace: {edge, step 0..5}, region, ghost: {id: {x, y}}, title}
 */
export function Board(view, {width = 840, height = 640, lang = 'zh', compact = false, id = 'board', pickable = false} = {}) {
  const t = TX[lang];
  const g = view.net;
  const r = view.report ?? analyse(g);
  const G = geometry(boundsOf(view), boardGeometryOptions(width, height, compact));
  const pos = Object.fromEntries(g.nodes.map(n => [n.id, n]));
  const P = p => G.toScreen(p);
  const parts = [`<rect x="0" y="0" width="${width}" height="${height}" fill="${THEME.bg}"/>`];
  const B = G.bounds;
  for (let x = Math.ceil(B.xmin); x <= B.xmax + 1e-9; x++) { const a = P({x, y: B.ymin}), b = P({x, y: B.ymax}); parts.push(`<line x1="${n1(a.x)}" y1="${n1(a.y)}" x2="${n1(b.x)}" y2="${n1(b.y)}" stroke="${THEME.grid}"/>`); }
  for (let y = Math.ceil(B.ymin); y <= B.ymax + 1e-9; y++) { const a = P({x: B.xmin, y}), b = P({x: B.xmax, y}); parts.push(`<line x1="${n1(a.x)}" y1="${n1(a.y)}" x2="${n1(b.x)}" y2="${n1(b.y)}" stroke="${THEME.grid}"/>`); }
  if (g.chip) { const a = P({x: 0, y: g.chip.H}); parts.push(`<rect x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(g.chip.W * G.s)}" height="${n1(g.chip.H * G.s)}" fill="none" stroke="${THEME.axis}" stroke-width="1.5"/>`); }
  if (view.region) {
    const R = view.region, a = P({x: R.xmin, y: R.ymax}), b = P({x: R.xmax, y: R.ymin});
    parts.push(`<rect x="${n1(a.x)}" y="${n1(a.y)}" width="${n1(b.x - a.x)}" height="${n1(b.y - a.y)}" fill="${THEME.teal}" fill-opacity="0.07" stroke="${THEME.teal}" stroke-dasharray="6 5"/>`);
    parts.push(`<text x="${n1(a.x + 8)}" y="${n1(a.y + (compact ? 16 : 22))}" font-family="Noto Sans SC" font-size="${compact ? 12 : 16}" fill="${THEME.teal}">${E(t.region)}</text>`);
  }
  const sw = compact ? 3.5 : 5;
  const hiE = new Set(view.hiEdges ?? []), dimE = new Set(view.dimEdges ?? []);
  const fs = compact ? 13 : 19;
  for (const e of g.edges) {
    const a = pos[e.a], b = pos[e.b];
    if (!a || !b) continue;
    const row = r.valid ? r.byId[e.id] : null;
    const sel = view.selected === e.id || hiE.has(e.id);
    const vcol = !row ? THEME.wire : row.tolOnly ? VERDICT_COLOR.tol : row.pass ? VERDICT_COLOR.pass : VERDICT_COLOR.fail;
    const col = view.verdicts === false ? (sel ? THEME.gold : THEME.wire) : sel ? THEME.gold : vcol;
    const pts = route(a, b).map(P);
    const op = dimE.has(e.id) ? 0.25 : 1;
    if (sel) parts.push(`<polyline points="${pts.map(p => `${n1(p.x)},${n1(p.y)}`).join(' ')}" fill="none" stroke="${THEME.gold}" stroke-opacity="0.25" stroke-width="${sw + 8}" stroke-linejoin="round"/>`);
    parts.push(`<polyline data-edge="${E(e.id)}" points="${pts.map(p => `${n1(p.x)},${n1(p.y)}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linejoin="round" opacity="${op}" ${pickable ? 'style="cursor:pointer"' : ''}/>`);
    // trace highlights: step 1 shows |dx| and |dy| as separate legs
    if (view.trace?.edge === e.id && view.trace.step >= 1) {
      const [p0, p1, p2] = pts;
      if (row && row.dx) parts.push(`<line x1="${n1(p1.x)}" y1="${n1(p1.y + 14)}" x2="${n1(p2.x)}" y2="${n1(p2.y + 14)}" stroke="${THEME.teal}" stroke-width="2"/><text x="${n1((p1.x + p2.x) / 2)}" y="${n1(p1.y + 36)}" font-family="JetBrains Mono" font-size="${fs - 2}" fill="${THEME.teal}" text-anchor="middle">|dx| = ${fmt(row.dx)}</text>`);
      if (row && row.dy) parts.push(`<line x1="${n1(p0.x - 14)}" y1="${n1(p0.y)}" x2="${n1(p1.x - 14)}" y2="${n1(p1.y)}" stroke="${THEME.teal}" stroke-width="2"/><text x="${n1(p0.x - 22)}" y="${n1((p0.y + p1.y) / 2 + 6)}" font-family="JetBrains Mono" font-size="${fs - 2}" fill="${THEME.teal}" text-anchor="end">|dy| = ${fmt(row.dy)}</text>`);
    }
    // edge label: id and slew at the corner of the route
    const labels = view.labels ?? 'slew';
    if (row && labels !== 'none') {
      const horiz = Math.abs(pts[2].x - pts[1].x) > 1;
      const mid = horiz ? {x: (pts[1].x + pts[2].x) / 2, y: pts[1].y} : {x: pts[1].x + 70, y: (pts[0].y + pts[2].y) / 2 + 12};
      const txt = labels === 'ids' ? e.id : labels === 'full' ? `${e.id} · L ${fmt(row.L)} · ${fmt(row.slew, 2)}` : `${e.id} · ${fmt(row.slew, 2)}`;
      parts.push(`<text x="${n1(mid.x)}" y="${n1(mid.y - 12)}" font-family="JetBrains Mono" font-size="${fs}" fill="${sel ? THEME.gold : THEME.ink}" text-anchor="middle">${E(txt)}</text>`);
    }
  }
  // nodes
  const nodeR = compact ? 9 : 13;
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
    if ((view.nodeLabels ?? true)) parts.push(`<text x="${n1(p.x)}" y="${n1(p.y - nodeR - 10)}" font-family="Newsreader, Noto Serif SC" font-size="${fs + 3}" fill="${THEME.ink}" text-anchor="middle">${E(n.id)}</text>`);
  }
  if (view.showLoads !== false) for (const e of g.edges) {
    const b = pos[e.b]; if (!b) continue;
    const p = P(b);
    parts.push(`<text x="${n1(p.x + nodeR + 8)}" y="${n1(p.y + nodeR + fs)}" font-family="JetBrains Mono" font-size="${fs - 3}" fill="${THEME.muted}">C_load ${fmt(e.cload)}</text>`);
  }
  const head = [];
  if (view.title) head.push(view.title);
  if (!r.valid) head.push(t.invalid);
  if (head.length) parts.push(`<text x="${compact ? 14 : 22}" y="${compact ? 26 : 40}" font-family="Noto Sans SC" font-size="${compact ? 15 : 22}" fill="${r.valid ? THEME.muted : THEME.rose}">${E(head.join(' · '))}</text>`);
  return `<svg id="${E(id)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${E(g.title?.[lang] ?? g.id ?? 'net')}">${parts.join('')}</svg>`;
}

/**
 * Wave(view, opts): the single-pole picture of the estimate for one edge.
 * view: {row (edgeRow), tmax (fixed time-axis length; announced when it differs from the default), reveal 0..4,
 *        compare: [row...] extra rows drawn faint on the same axes, progress 0..1 (how far the curve is drawn)}
 * The transition interval is t90 − t10 = τ ln 9 ≈ 2.197 τ; the classroom estimate uses k = 2.2 · τ. The budget
 * window starts at t10 and is `limit` long.
 */
export function Wave(view, {width = 760, height = 420, lang = 'zh', compact = false, id = 'wave'} = {}) {
  const t = TX[lang];
  const row = view.row;
  const pad = compact ? {l: 46, r: 18, t: 26, b: 40} : {l: 70, r: 28, t: 40, b: 58};
  const tmax = view.tmax ?? Math.max(1, (row?.slew ?? 1) * 1.6, (row?.limit ?? 1) * 1.6);
  const X = s => pad.l + (s / tmax) * (width - pad.l - pad.r);
  const Y = v => height - pad.b - v * (height - pad.t - pad.b);
  const fs = compact ? 12 : 17;
  const parts = [`<rect width="${width}" height="${height}" fill="${THEME.bg}"/>`];
  // axes and thresholds
  parts.push(`<line x1="${X(0)}" y1="${Y(0)}" x2="${X(tmax)}" y2="${Y(0)}" stroke="${THEME.axis}"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(1.05)}" stroke="${THEME.axis}"/>`);
  for (const [v, lab] of [[0.1, '10%'], [0.5, '50%'], [0.9, '90%']]) parts.push(`<line x1="${X(0)}" y1="${n1(Y(v))}" x2="${X(tmax)}" y2="${n1(Y(v))}" stroke="${THEME.line}" stroke-dasharray="${v === 0.5 ? '2 6' : '6 5'}"/><text x="${X(0) - 8}" y="${n1(Y(v) + 5)}" font-family="JetBrains Mono" font-size="${fs - 1}" fill="${THEME.tick}" text-anchor="end">${lab}</text>`);
  parts.push(`<text x="${X(tmax)}" y="${height - 10}" font-family="Noto Sans SC" font-size="${fs - 1}" fill="${THEME.tick}" text-anchor="end">${E(t.t)} → (${E(view.scaleNote === 'changed' ? t.scaleChanged : t.scale)}: 0–${fmt(tmax)})</text>`);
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
    parts.push(`<text x="${n1(x1 + 6)}" y="${n1(Y(0.25))}" font-family="Noto Sans SC" font-size="${fs}" fill="${THEME.teal}">${E(t.limit)} ${fmt(row.limit)}</text>`);
  }
  parts.push(`<polyline points="${curve(row)}" fill="none" stroke="${THEME.gold}" stroke-width="${compact ? 2.5 : 3.5}"/>`);
  if (reveal >= 1) {
    const a = X(w.t10), b = X(Math.min(tmax, w.t10 + est)), y = Y(0.5) + (compact ? 20 : 30);
    parts.push(`<line x1="${n1(a)}" y1="${n1(Y(0.1))}" x2="${n1(a)}" y2="${n1(y + 8)}" stroke="${col}" stroke-dasharray="3 3"/><line x1="${n1(X(Math.min(tmax, w.t90)))}" y1="${n1(Y(0.9))}" x2="${n1(X(Math.min(tmax, w.t90)))}" y2="${n1(y + 8)}" stroke="${col}" stroke-dasharray="3 3"/>`);
    parts.push(`<line x1="${n1(a)}" y1="${n1(y)}" x2="${n1(b)}" y2="${n1(y)}" stroke="${col}" stroke-width="3"/><text x="${n1((a + Math.min(b, X(tmax) - 80)) / 2)}" y="${n1(y - 10)}" font-family="JetBrains Mono" font-size="${fs}" fill="${col}" text-anchor="middle">${E(t.slew)} ≈ ${fmt(est, 2)}</text>`);
  }
  if (view.delay) {
    const x = X(Math.min(tmax, w.t50));
    parts.push(`<line x1="${n1(x)}" y1="${n1(Y(0.5))}" x2="${n1(x)}" y2="${n1(Y(0))}" stroke="${THEME.blue}" stroke-width="2"/><circle cx="${n1(x)}" cy="${n1(Y(0.5))}" r="5" fill="${THEME.blue}"/><text x="${n1(x + 8)}" y="${n1(Y(0.04))}" font-family="JetBrains Mono" font-size="${fs}" fill="${THEME.blue}">${E(t.d50)} ≈ ${fmt(w.t50, 2)}</text>`);
  }
  if (reveal >= 3) parts.push(`<text x="${width - pad.r}" y="${pad.t - 10}" font-family="Noto Sans SC" font-size="${fs + 1}" fill="${col}" text-anchor="end">${E(row.tolOnly ? t.tol : row.pass ? t.pass : t.fail)} · margin ${fmt(row.margin, 3)}</text>`);
  parts.push(`<text x="${pad.l + 8}" y="${pad.t - 10}" font-family="Noto Sans SC" font-size="${fs - 1}" fill="${THEME.muted}">— ${E(t.in)}  <tspan fill="${THEME.gold}">— ${E(t.out)}</tspan></text>`);
  return `<svg id="${E(id)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${E(`${row.id}: slew ${fmt(est, 3)}, limit ${fmt(row.limit)}`)}">${parts.join('')}</svg>`;
}

export function legendHtml(lang = 'zh') {
  const sw = (c, s) => `<span class="lg"><i style="--c:${c}"></i>${E(s)}</span>`;
  const z = lang === 'zh';
  return `<div class="legend">${sw(VERDICT_COLOR.pass, z ? 'slew ≤ 限值：通过' : 'slew ≤ limit: pass')}${sw(VERDICT_COLOR.fail, z ? 'slew > 限值：超限' : 'slew > limit: over')}${sw(VERDICT_COLOR.tol, z ? '只靠 1e-9 容差通过' : 'passes only by the 1e-9 tolerance')}<span class="lg">▶ ${z ? '驱动 D' : 'driver D'}</span><span class="lg">◆ sink</span></div>`;
}
