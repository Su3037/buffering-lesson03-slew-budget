// Film scene composition: board and/or waveform + panel + caption for one semantic state. Used by render.html
// (frame export) and by the in-page scene preview. Pure string output from state; no timing logic here.
import {Board, Wave, escapeText as E, VERDICT_COLOR} from './board.js';
import {analyse, fmt, waveform, LN9, TOL, validate} from './domain.js';

const TXT = {
  zh: {
    brand: 'Su3037 · Buffering Lesson 03', titleWords: ['转', '换', '时', '间'], titleSub: '估算导线末端的边沿有多慢，再和限值比较', kicker2: '缓冲器插入 · 第 3 课',
    story: {
      edge: ['输入：一瞬间的跳变', '输出：慢慢爬上去'],
      wire: ['导线 = 电阻 + 电容'],
      loads: ['两根线一样长', '负载重的那根，边沿更慢', '接收端需要够快的边沿'],
      chip: ['成千上万根线（示意）', '超了：缩短、减负载、插缓冲器', '插在哪里：后面几课', '模型：单极点、集总 RC', '本课：估算，再比较', '算一算就知道'],
    },
    th: {edge: '边', L: '长度 L', R: 'R', Cw: 'C_wire', Cl: 'C_load', Ct: 'C_total', slew: '估算 slew', limit: '限值', margin: '余量', verdict: '结论', pass: '通过', fail: '超限', tol: '靠容差通过'},
    steps: ['', 'L = |dx| + |dy|', 'R = r·L，C_wire = c·L', 'C_total = C_wire + C_load', 'slew = k·R·C_total', 'margin = 限值 − slew'],
    code: ['for e in edges:', '    L ← |x_b − x_a| + |y_b − y_a|', '    R ← r·L;   C_wire ← c·L', '    C_total ← C_wire + C_load(e)', '    slew ← k·R·C_total        # k = 2.2', '    margin ← limit − slew;  pass ← slew ≤ limit + 1e-9'],
    thresholds: ['10% 到 90%：转换时间（slew）', 'k = 2.2 ≈ ln 9（单极点）', '50%：延迟，不是 slew'],
    formula: ['slew = k · R · C_total', 'k = 2.2 ≈ ln 9 = 2.1972…', '教学单位，不是校准过的 ps'],
    levers: {head: ['', '改之前', '改之后'], signal: '估算 slew', limit: '限值', verdict: '结论', notes: ['改信号：线更短、负载更轻 → slew 变小', '改要求：限值变大 → slew 不变，只是结论变了']},
    boundary: (L, Lb) => [`L = ${fmt(L, 4)}`, `边界 L* ≈ ${fmt(Lb, 10)}`],
    boundaryF: '2.2·(L² + L) = 8  ⇒  L* = (−1 + √(1 + 4·8/2.2)) / 2',
    tol: {rows: [['低于限值', '13.1 < 13.2', '通过'], ['恰好相等', '13.2 = 13.2', '通过'], ['高于限值', '13.3 > 13.2', '超限']], notes: ['等号算通过', '浮点值 13.200000000000001：只靠 1e-9 容差', '判分用原始数字，不用显示的数字']},
    delay: {rows: (r, w) => [['10–90% 转换（slew）', `k·τ = 2.2 × ${fmt(r.tau)} = ${fmt(r.slew, 2)}`], ['单极点 50% 延迟', `ln 2 · τ ≈ ${fmt(w.t50, 2)}`], ['集总 Elmore 延迟', `R·(C_w/2 + C_l) = ${fmt(r.elmore, 2)}`]], note: '同一根线，三个数，回答三个不同的问题'},
    scaling: {head: ['', 'L = 1', 'L = 2', '比值'], rows: ['R', 'C_total', 'slew'], notes: ['只翻倍 R：2 倍；只翻倍 C：2 倍', 'L 翻倍：R、C 一起变 → k·r·(c·L² + C_l·L)', '这里是 3 倍：不是 2 倍，也不是 4 倍']},
    lnnine: ['v(t) = 1 − e^(−t/τ)，τ = R·C', 't10 = τ·ln(10/9)，t90 = τ·ln 10', 't90 − t10 = τ·ln 9 ≈ 2.197 τ'],
    units: ['例子的数字：教学单位（44 ≠ 44 ps）', '1 kΩ × 10 fF = 10 ps → 2.2 × 10 = 22 ps', '迁移：R = 1 kΩ，C_total = 14 fF → 30.8 ps > 30 ps'],
    loadconv: ['每条边一个负载：e0 用 S0 的 1.0 → 44', '下游负载之和 1.0 + 1.5 + 1.2 = 3.7 → 67.76', '那是另一个模型：本课不悄悄替换'],
    notes: {limits: ['集总、单极点；真实导线是分布 RC', '驱动器不是理想阶跃', 'L = 0、C_load = 0 或 R = 0 → 0：模型的边界', '波形是示意，不是 SPICE 仿真']},
    summary: ['估算、限值、余量：三样分开', '长度同时改变 R 和 C；等号算通过', '转换时间 ≠ 延迟；先说清单位'],
    end: {lab: '实验台 · 挑战 · 在线 Python', site: 'su3037.github.io/buffering-lesson03-slew-budget', credit: '音乐：We Never (Remix)（若如初见）· Hi Noise / 秋成 · 不在本课的开放许可内'},
  },
  en: {
    brand: 'Su3037 · Buffering Lesson 03', titleWords: ['Tran', 'sition', ' time'], titleSub: 'Estimate how slow the edge at the end of a wire is, then compare it with a limit', kicker2: 'Buffer insertion · Lesson 3',
    story: {
      edge: ['input: an instant jump', 'output: a slow climb'],
      wire: ['a wire = resistance + capacitance'],
      loads: ['two wires of equal length', 'the heavier load gives the slower edge', 'the receiver needs a fast enough edge'],
      chip: ['many thousands of wires (illustration)', 'if over: shorten, lighten, buffer', 'where to buffer: later lessons', 'model: one pole, lumped RC', 'this lesson: estimate, then compare', 'work it out'],
    },
    th: {edge: 'edge', L: 'length L', R: 'R', Cw: 'C_wire', Cl: 'C_load', Ct: 'C_total', slew: 'estimate', limit: 'limit', margin: 'margin', verdict: 'verdict', pass: 'pass', fail: 'over', tol: 'pass by tolerance'},
    steps: ['', 'L = |dx| + |dy|', 'R = r·L, C_wire = c·L', 'C_total = C_wire + C_load', 'slew = k·R·C_total', 'margin = limit − slew'],
    code: ['for e in edges:', '    L ← |x_b − x_a| + |y_b − y_a|', '    R ← r·L;   C_wire ← c·L', '    C_total ← C_wire + C_load(e)', '    slew ← k·R·C_total        # k = 2.2', '    margin ← limit − slew;  pass ← slew ≤ limit + 1e-9'],
    thresholds: ['10% to 90%: the transition time (slew)', 'k = 2.2 ≈ ln 9 (single pole)', '50%: a delay, not the slew'],
    formula: ['slew = k · R · C_total', 'k = 2.2 ≈ ln 9 = 2.1972…', 'teaching units, not calibrated ps'],
    levers: {head: ['', 'before', 'after'], signal: 'estimate', limit: 'limit', verdict: 'verdict', notes: ['Change the signal: shorter wire, lighter load → smaller slew', 'Change the requirement: larger limit → same slew, only the verdict moves']},
    boundary: (L, Lb) => [`L = ${fmt(L, 4)}`, `boundary L* ≈ ${fmt(Lb, 10)}`],
    boundaryF: '2.2·(L² + L) = 8  ⇒  L* = (−1 + √(1 + 4·8/2.2)) / 2',
    tol: {rows: [['below', '13.1 < 13.2', 'pass'], ['exactly equal', '13.2 = 13.2', 'pass'], ['above', '13.3 > 13.2', 'over']], notes: ['Equality is a pass', 'float 13.200000000000001: passes only by the 1e-9 tolerance', 'Grade raw numbers, not displayed ones']},
    delay: {rows: (r, w) => [['10–90% transition (slew)', `k·τ = 2.2 × ${fmt(r.tau)} = ${fmt(r.slew, 2)}`], ['single-pole 50% delay', `ln 2 · τ ≈ ${fmt(w.t50, 2)}`], ['lumped Elmore delay', `R·(C_w/2 + C_l) = ${fmt(r.elmore, 2)}`]], note: 'One wire, three numbers, three different questions'},
    scaling: {head: ['', 'L = 1', 'L = 2', 'ratio'], rows: ['R', 'C_total', 'slew'], notes: ['Double R alone: ×2; double C alone: ×2', 'Double L: R and C change together → k·r·(c·L² + C_l·L)', 'Here ×3: neither ×2 nor ×4']},
    lnnine: ['v(t) = 1 − e^(−t/τ), τ = R·C', 't10 = τ·ln(10/9), t90 = τ·ln 10', 't90 − t10 = τ·ln 9 ≈ 2.197 τ'],
    units: ["The example's numbers: teaching units (44 ≠ 44 ps)", '1 kΩ × 10 fF = 10 ps → 2.2 × 10 = 22 ps', 'Transfer: R = 1 kΩ, C_total = 14 fF → 30.8 ps > 30 ps'],
    loadconv: ["One load per edge: e0 uses S0's 1.0 → 44", 'Sum of downstream loads 1.0 + 1.5 + 1.2 = 3.7 → 67.76', 'A different model: not swapped in silently'],
    notes: {limits: ['Lumped, one pole; real wires are distributed RC', 'Drivers are not ideal steps', 'L = 0, C_load = 0 or R = 0 → 0: model limits', 'The waveform is an illustration, not SPICE']},
    summary: ['Estimate, limit, margin: keep them apart', 'Length changes both R and C; equality passes', 'Transition time ≠ delay; state the units'],
    end: {lab: 'Lab · Challenges · Online Python', site: 'su3037.github.io/buffering-lesson03-slew-budget', credit: 'Music: We Never (Remix) · Hi Noise / Qiucheng · not covered by this lesson\'s open licence'},
  },
};

const num = v => `<b class="num">${E(v)}</b>`;
const list = (items, reveal, cls = 'notes') => `<ul class="${cls}">${items.map((x, i) => `<li class="${i < reveal ? 'on' : 'off'}">${E(x)}</li>`).join('')}</ul>`;
const verdictTag = (r, t) => `<span class="clstag" style="--c:${r.tolOnly ? VERDICT_COLOR.tol : r.pass ? VERDICT_COLOR.pass : VERDICT_COLOR.fail}">${E(r.tolOnly ? t.th.tol : r.pass ? t.th.pass : t.th.fail)}</span>`;

function rowsTable(rep, t, {reveal = 3, focus = null} = {}) {
  const T = t.th;
  return `<table class="tbl"><tr><th>${E(T.edge)}</th><th>L</th><th>R</th><th>C_tot</th><th>slew</th><th>${E(T.margin)}</th><th></th></tr>${rep.rows.map(r => `<tr class="${focus === r.id ? 'cur' : 'on'}"><td>${E(r.id)}</td><td>${fmt(r.L)}</td><td>${fmt(r.R)}</td><td>${fmt(r.Ct)}</td><td>${num(fmt(r.slew, 2))}</td><td class="${reveal >= 3 ? 'on' : 'off'}">${num(fmt(r.margin, 2))}</td><td>${reveal >= 2 ? verdictTag(r, t) : ''}</td></tr>`).join('')}</table>`;
}

const PANELS = {
  walk: (s, t) => `<p class="walk-step num">${E(s.lang === 'zh' ? `第 ${Number(s.panel.step.slice(1))} 步，共 9 步` : `Step ${Number(s.panel.step.slice(1))} of 9`)}</p>`,
  title(s, t) {
    const n = s.panel.shown === undefined ? Infinity : s.panel.shown;
    const head = t.titleWords.map((w, i) => `<span class="${i < n ? 'on' : 'off'}">${E(w)}</span>`).join('');
    return `<div class="title-card"><div class="kicker">${E(s.filmTitle)}</div><h1 class="latin">${head}</h1><div class="hpwl" style="opacity:${n > 4 ? 1 : 0}">slew ≤ limit</div><p style="opacity:${n > 5 ? 1 : 0}">${E(t.kicker2)} · ${E(t.titleSub)}</p></div>`;
  },
  story: (s, t) => list(t.story[s.panel.set], s.panel.reveal, 'story'),
  end: (s, t) => `<div class="end-card"><div class="kicker">${E(s.filmTitle)}</div><h1>${E(t.end.lab)}</h1><p class="site">${E(t.end.site)}</p><p class="credit ${s.panel.credit ? 'on' : 'off'}">${E(t.end.credit)}</p></div>`,
  notes: (s, t) => list(t.notes[s.panel.set], s.panel.reveal),
  trace(s, t) {
    const r = s.report.byId[s.panel.edge], k = s.panel.step;
    const vals = ['', `L = ${fmt(r.dx)} + ${fmt(r.dy)} = ${fmt(r.L)}`, `R = ${fmt(s.net.params.r)} × ${fmt(r.L)} = ${fmt(r.R)} · C_wire = ${fmt(s.net.params.c)} × ${fmt(r.L)} = ${fmt(r.Cw)}`,
      `C_total = ${fmt(r.Cw)} + ${fmt(r.Cl)} = ${fmt(r.Ct)}`, `slew = ${fmt(r.k)} × ${fmt(r.R)} × ${fmt(r.Ct)} = ${fmt(r.slew, 4)}`, `margin = ${fmt(r.limit)} − ${fmt(r.slew, 4)} = ${fmt(r.margin, 4)}`];
    let out = `<table class="tbl">${[1, 2, 3, 4, 5].map(i => `<tr class="${i < k ? 'on' : i === k ? 'cur' : 'off'}"><td class="small">${E(t.steps[i])}</td></tr><tr class="${i <= k ? 'on' : 'off'}"><td>${num(vals[i])}</td></tr>`).join('')}</table>`;
    if (k >= 5 || (k >= 4 && !s.panel.story)) out += `<div class="eq big">${E(r.id)}: ${verdictTag(r, t)}</div>`;
    return out;
  },
  verdict(s, t) {
    const r = s.report.byId[s.panel.edge];
    return `<div class="kv"><span>slew</span>${num(fmt(r.slew, 4))}<span>${E(t.th.limit)}</span>${num(fmt(r.limit))}<span>${E(t.th.margin)}</span>${num(fmt(r.margin, 4))}</div><div class="eq big">${verdictTag(r, t)}</div>`;
  },
  table(s, t) {
    const rep = s.report;
    return rowsTable(rep, t, {reveal: s.panel.reveal}) + `<div class="eq">${E(t.th.limit)} = ${num(fmt(rep.rows[0].limit))}</div>`;
  },
  levers(s, t) {
    const T = t.levers, base = analyse(s.fixtures.diagnose).rows[0], now = s.report.rows[0];
    return `<table class="tbl"><tr>${T.head.map(h => `<th>${E(h)}</th>`).join('')}</tr>
      <tr class="on"><td>${E(T.signal)}</td><td>${num(fmt(base.slew, 3))}</td><td>${num(fmt(now.slew, 3))}</td></tr>
      <tr class="on"><td>${E(T.limit)}</td><td>${num(fmt(base.limit))}</td><td>${num(fmt(now.limit, 3))}</td></tr>
      <tr class="on"><td>${E(T.verdict)}</td><td>${verdictTag(base, t)}</td><td>${verdictTag(now, t)}</td></tr></table>${list(T.notes, s.panel.step + 1)}`;
  },
  boundary(s, t) {
    const r = s.report.rows[0];
    return list(t.boundary(s.panel.L, s.panel.Lb), 2) + `<div class="kv"><span>slew</span>${num(fmt(r.slew, 4))}<span>${E(t.th.limit)}</span>${num('8')}</div><div class="eq big">${verdictTag(r, t)}</div>${s.panel.formula ? `<div class="eq">${E(t.boundaryF)}</div>` : ''}`;
  },
  tolerance(s, t) {
    const r = s.report.rows[0];
    return `<table class="tbl">${t.tol.rows.map((x, i) => `<tr class="${i === 1 ? 'cur' : 'on'}"><td>${E(x[0])}</td><td>${num(x[1])}</td><td>${E(x[2])}</td></tr>`).join('')}</table>${list(t.tol.notes, s.panel.reveal)}<div class="eq">slew = ${num(String(r.slew))} · TOL = ${num(String(TOL))}</div>`;
  },
  thresholds: (s, t) => list(t.thresholds, s.panel.reveal),
  formula(s, t) { return list(t.formula, s.panel.reveal) + `<div class="eq">ln 9 = ${num(LN9.toFixed(6))}</div>`; },
  lnnine: (s, t) => list(t.lnnine, s.panel.reveal) + `<div class="eq big">ln 9 = ${num(LN9.toFixed(6))} ≈ 2.2</div>`,
  delay(s, t) {
    const r = s.report.byId.e0, w = waveform(r.tau);
    return `<table class="tbl">${t.delay.rows(r, w).map((x, i) => `<tr class="${i < s.panel.reveal ? 'on' : 'off'}"><td>${E(x[0])}</td><td>${num(x[1])}</td></tr>`).join('')}</table><div class="note ${s.panel.reveal >= 3 ? 'on' : 'off'}">${E(t.delay.note)}</div>`;
  },
  scaling(s, t) {
    const a = analyse(s.fixtures.unit).rows[0], b = analyse(s.fixtures.double).rows[0], S = t.scaling;
    const rows = [['R', a.R, b.R], ['C_total', a.Ct, b.Ct], ['slew', a.slew, b.slew]];
    return `<table class="tbl"><tr>${S.head.map(h => `<th>${E(h)}</th>`).join('')}</tr>${rows.map(([k, x, y]) => `<tr class="on"><td>${E(k)}</td><td>${fmt(x, 3)}</td><td>${fmt(y, 3)}</td><td>${num(`× ${fmt(y / x, 3)}`)}</td></tr>`).join('')}</table>${list(S.notes, s.panel.reveal)}`;
  },
  code(s, t) {
    const code = t.code.map((line, i) => `<div class="${i <= s.panel.line ? 'hl' : ''}"><i>${i + 1}</i>${E(line)}</div>`).join('');
    return `<pre class="code">${code}</pre>${rowsTable(s.report, t, {focus: 'e0'})}`;
  },
  units: (s, t) => list(t.units, s.panel.reveal) + (s.panel.reveal >= 3 ? `<div class="eq big">2.2 × 1 kΩ × 14 fF = ${num(fmt(s.report.rows[0].slew, 3))} ps</div>` : ''),
  loadconv(s, t) {
    const r = s.report.byId.e0, alt = 2.2 * r.R * (r.Cw + 3.7);
    return list(t.loadconv, s.panel.reveal) + `<div class="kv"><span>C_load = 1.0</span>${num(fmt(r.slew, 2))}<span class="${s.panel.reveal >= 2 ? 'on' : 'off'}">C_load = 3.7</span><span class="${s.panel.reveal >= 2 ? 'on' : 'off'}">${num(fmt(alt, 2))}</span></div>`;
  },
  summary: (s, t) => list(t.summary, s.panel.reveal, 'summary'),
};

export function Scene(state, script, {lang = 'zh', captions = true, fixtures = null} = {}) {
  const t = TXT[lang];
  const cue = script.cues[state.cueIndex];
  const chapter = script.chapters[state.chapter][lang];
  const s = {...state, lang, filmTitle: script.title[lang], fixtures};
  let boards = '';
  const faded = state.layout === 'title' ? ' faded' : '';
  if (state.panel.kind === 'walk') boards = walkStage(state, lang);
  else if (state.board && state.wave) boards = `<div class="boards one split${faded}">${Board(state.board, {width: 1060, height: 440, id: 'film-board', lang, fit: true, font: 22, maxScale: 110})}${Wave(state.wave, {width: 1060, height: 256, id: 'film-wave', lang, font: 19})}</div>`;
  else if (state.wave) boards = `<div class="boards one${faded}">${Wave(state.wave, {width: 1060, height: 706, id: 'film-wave', lang, font: 23})}</div>`;
  else if (state.board) boards = `<div class="boards one${faded}">${Board(state.board, {width: 1060, height: 706, id: 'film-board', lang, fit: true, font: 25, maxScale: 150})}</div>`;
  const panel = PANELS[state.panel.kind](s, t);
  const cap = captions && state.caption ? `<div class="caption"><div class="shade"></div><p class="main">${E(state.caption[lang])}</p>${lang === 'zh' && state.caption.en ? `<p class="second">${E(state.caption.en)}</p>` : ''}</div>` : '';
  const pcls = state.panel.kind === 'walk' ? ' walk' : (!state.board && !state.wave) ? ' full' : '';
  return `<section class="film-frame layout-${state.layout}" data-cue="${state.cueId}" lang="${lang === 'zh' ? 'zh-CN' : 'en'}"><header><span class="brand">${E(t.brand)}</span><span class="chap">${E(chapter)}</span><span class="film">${E(script.title[lang].split(' · ')[0])}</span></header>${boards}<div class="panel${pcls}"><h2>${E(cue.title[lang])}</h2>${panel}</div>${cap}</section>`;
}

const WALK = {zh: {missing: '（实验台截图尚未录制：运行 scripts/record-walk.mjs）'}, en: {missing: '(Lab screenshots not recorded yet: run scripts/record-walk.mjs)'}};
const CURSOR = '<path d="M0 0 L0 30 L8 23 L13.5 35 L18.5 33 L13 21.5 L23 21.5 Z" fill="#fffdf8" stroke="#0b1b1f" stroke-width="2" stroke-linejoin="round"/>';
function walkStage(state, lang) {
  const w = state.walk;
  if (!w) return `<div class="walk-stage"><div class="walk-missing">${E(WALK[lang].missing)}</div></div>`;
  const W = 1380, H = Math.round(W * w.viewport.h / w.viewport.w);
  const [fx, fy, fw] = w.focus ?? [0, 0, w.viewport.w, w.viewport.h];
  const k = W / fw;
  const [cx0, cy0] = w.cursor ?? [w.viewport.w / 2, w.viewport.h / 2];
  const cx = (cx0 - fx) * k, cy = (cy0 - fy) * k;
  const ring = w.click == null ? '' : `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(12 + 40 * w.click).toFixed(1)}" fill="none" stroke="#ddbd78" stroke-width="4" opacity="${(1 - w.click).toFixed(3)}"/>`;
  return `<div class="walk-stage"><div class="walk-chrome"><i></i><i></i><i></i><span>su3037.github.io/buffering-lesson03-slew-budget/${lang === 'en' ? '?lang=en' : ''}</span></div>
    <div class="walk-shot" style="width:${W}px;height:${H}px"><img src="${E(w.img)}" style="left:${(-fx * k).toFixed(1)}px;top:${(-fy * k).toFixed(1)}px;width:${(w.viewport.w * k).toFixed(1)}px;height:${(w.viewport.h * k).toFixed(1)}px" alt="">
    <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${ring}<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) scale(1.25)">${CURSOR}</g></svg></div></div>`;
}

export {TXT as SCENE_TEXT, validate};
