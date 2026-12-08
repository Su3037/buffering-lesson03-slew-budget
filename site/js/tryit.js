// Checkpoint questions for the four films, and the small wire model in the "Try it" panel.
// Every number the panel shows comes from domain.js (edgeRow, lengthBoundary, waveform): the same code as the lab.
import {edgeRow, lengthBoundary, waveform, fmt} from './domain.js';
import {escapeText as E} from './board.js';

const t2 = (zh, en) => ({zh, en});

// after: the cue whose end is the pause point. answer: index of the correct option.
// try: the starting wire (length L, load, limit) and which controls the viewer may move.
export const CHECKPOINTS = {
  story: [
    {id: 'formula', after: 's05', short: t2('R = 4、C = 5，估算是多少？', 'R = 4, C = 5: the estimate?'),
      q: t2('D 到 S0：R = 4，总电容 C = 4 + 1 = 5。用 2.2 × R × C 估算，转换时间是多少？', 'D to S0: R = 4 and total C = 4 + 1 = 5. With 2.2 × R × C, what is the transition time?'),
      options: [t2('20', '20'), t2('22', '22'), t2('44', '44'), t2('8.8', '8.8')], answer: 2,
      hints: [t2('20 只是 R × C，还要乘 2.2。', '20 is just R × C; multiply by 2.2.'), t2('别忘了负载：总电容是 5，不是 2.5。', 'Do not drop the load: total C is 5, not 2.5.'), null, t2('R 和 C 要相乘。', 'R and C multiply.')],
      explain: t2('2.2 × 4 × 5 = 44（教学单位）。', '2.2 × 4 × 5 = 44 (teaching units).'),
      try: {title: t2('拖动长度和负载，看估算', 'Drag the length and load, watch the estimate'), L: 4, load: 1, limit: 8, controls: ['L', 'load']}},
    {id: 'margin', after: 's08', short: t2('限值 8，估算 44：余量？', 'Limit 8, estimate 44: the margin?'),
      q: t2('限值是 8，估算是 44。余量（限值减估算）是多少？结论是？', 'The limit is 8 and the estimate is 44. What is the margin (limit minus estimate), and the verdict?'),
      options: [t2('+36，通过', '+36, pass'), t2('−36，不通过', '−36, fail'), t2('5.5，不通过', '5.5, fail')], answer: 1,
      hints: [t2('余量 = 限值 − 估算，方向别反。', 'Margin = limit − estimate; mind the order.'), null, t2('那是比值，不是余量。', 'That is a ratio, not a margin.')],
      explain: t2('8 − 44 = −36。余量为负就是超限，不通过。', '8 − 44 = −36. A negative margin means over the limit: fail.'),
      try: {title: t2('改一改，让余量变成正数', 'Change something until the margin turns positive'), L: 4, load: 1, limit: 8, controls: ['L', 'load', 'limit']}},
    {id: 'equal', after: 's11', short: t2('正好等于限值，算通过吗？', 'Exactly at the limit: pass?'),
      q: t2('估算正好等于限值。算通过还是不通过？', 'The estimate is exactly equal to the limit. Pass or fail?'),
      options: [t2('通过', 'Pass'), t2('不通过', 'Fail'), t2('看显示几位小数', 'It depends on how many decimals are shown')], answer: 0,
      hints: [null, t2('规则是“不超过”限值。', 'The rule is "not more than" the limit.'), t2('结论只看原始数值，与显示位数无关。', 'The verdict uses the raw number, never the displayed one.')],
      explain: t2('“不超过”包括相等，所以通过；代码还允许 1e-9 的浮点误差。', '"Not more than" includes equal, so it passes; the code also allows a 1e-9 floating-point tolerance.'),
      try: {title: t2('R = 2、总 C = 3，限值 13.2', 'R = 2, total C = 3, limit 13.2'), L: 2, load: 1, limit: 13.2, controls: ['L', 'limit']}},
  ],
  concise: [
    {id: 'worked', after: 'k04', short: t2('算一遍 e0', 'Work out e0'),
      q: t2('D 在 (1, 4)，S0 在 (5, 4)，负载 1，r = c = 1。e0 的估算是多少？', 'D is at (1, 4), S0 at (5, 4), load 1, r = c = 1. What is e0\'s estimate?'),
      options: [t2('8.8', '8.8'), t2('35.2', '35.2'), t2('44', '44'), t2('80', '80')], answer: 2,
      hints: [t2('长度是 4，不是 1。', 'The length is 4, not 1.'), t2('别漏了负载：C = 4 + 1。', 'Add the load: C = 4 + 1.'), null, t2('R = 4，不是 8。', 'R = 4, not 8.')],
      explain: t2('L = 4，R = 4，C = 4 + 1 = 5，2.2 × 4 × 5 = 44。', 'L = 4, R = 4, C = 4 + 1 = 5, and 2.2 × 4 × 5 = 44.'),
      try: {title: t2('拖动长度，看 R、C 和估算', 'Drag the length; watch R, C and the estimate'), L: 4, load: 1, limit: 8, controls: ['L', 'load']}},
    {id: 'levers', after: 'k06', short: t2('放宽限值，信号变快了吗？', 'Raise the limit: is the signal faster?'),
      q: t2('把限值从 8 调到 50，e0 就“通过”了。e0 的边沿变快了吗？', 'Raise the limit from 8 to 50 and e0 now "passes". Did e0\'s edge get any faster?'),
      options: [t2('变快了', 'Yes, it is faster'), t2('没有，只是要求变了', 'No, only the requirement changed'), t2('变慢了', 'No, it got slower')], answer: 1,
      hints: [t2('估算只取决于 R 和 C。', 'The estimate depends only on R and C.'), null, t2('线和负载都没动。', 'The wire and the load did not change.')],
      explain: t2('估算还是 44。改限值只改变结论，信号一点也没变快；缩短线或减轻负载才是改信号。', 'The estimate is still 44. Changing the limit changes the verdict, not the signal; a shorter wire or a lighter load changes the signal.'),
      try: {title: t2('只动限值，看估算会不会变', 'Move only the limit; does the estimate move?'), L: 4, load: 1, limit: 8, controls: ['limit', 'L']}},
    {id: 'boundary', after: 'k07', short: t2('最长能通过的线？', 'The longest passing wire?'),
      q: t2('负载 1、限值 8、r = c = 1。线最长大约多长还能通过？', 'Load 1, limit 8, r = c = 1. Roughly how long can the wire be and still pass?'),
      options: [t2('约 1.47', 'About 1.47'), t2('约 3.6', 'About 3.6'), t2('约 8', 'About 8')], answer: 0,
      hints: [null, t2('那是 8 ÷ 2.2，没算上 L 同时影响 R 和 C。', 'That is 8 ÷ 2.2, ignoring that L changes both R and C.'), t2('限值不是长度。', 'The limit is not a length.')],
      explain: t2('解 2.2 × (L² + L) = 8，得 L ≈ 1.471：长一点就超限。', 'Solve 2.2 × (L² + L) = 8: L ≈ 1.471. Any longer and it fails.'),
      try: {title: t2('找到刚好通过的长度', 'Find the length that just passes'), L: 2, load: 1, limit: 8, controls: ['L', 'load']}},
  ],
  advanced: [
    {id: 'thresholds', after: 'a01', short: t2('换成 20%–80%，系数还是 2.2？', '20%–80%: still 2.2?'),
      q: t2('如果转换时间按 20% 到 80% 来量，而不是 10% 到 90%，系数还是 2.2 吗？', 'If transition time is measured from 20% to 80% instead of 10% to 90%, is the factor still 2.2?'),
      options: [t2('还是 2.2', 'Still 2.2'), t2('变小', 'It gets smaller'), t2('变大', 'It gets larger')], answer: 1,
      hints: [t2('2.2 来自 10% 和 90% 这两个阈值。', '2.2 comes from the 10% and 90% thresholds.'), null, t2('区间更窄，用时更短。', 'A narrower band takes less time.')],
      explain: t2('系数 = ln((1 − 低)/(1 − 高))。20%–80% 是 ln 4 ≈ 1.386，比 ln 9 ≈ 2.197 小。', 'The factor is ln((1 − low)/(1 − high)). For 20%–80% it is ln 4 ≈ 1.386, smaller than ln 9 ≈ 2.197.'),
      try: {title: t2('拖动阈值，看系数', 'Drag the thresholds; watch the factor'), L: 4, load: 1, limit: 8, thresholds: true, controls: []}},
    {id: 'double', after: 'a02', short: t2('长度翻倍，估算变几倍？', 'Double the length: how many times?'),
      q: t2('负载 1，线长从 1 变成 2。估算变成原来的几倍？', 'Load 1. The wire goes from length 1 to length 2. How many times larger is the estimate?'),
      options: [t2('2 倍', '2 times'), t2('3 倍', '3 times'), t2('4 倍', '4 times')], answer: 1,
      hints: [t2('R 和线电容都随长度变。', 'R and the wire capacitance both grow with length.'), null, t2('负载不随长度变，所以不是纯平方。', 'The load does not grow with length, so it is not a pure square.')],
      explain: t2('估算 = 2.2 × (L² + L)：长度 1 是 4.4，长度 2 是 13.2，正好 3 倍。', 'Estimate = 2.2 × (L² + L): length 1 gives 4.4, length 2 gives 13.2, exactly 3 times.'),
      try: {title: t2('把长度从 1 拖到 2', 'Drag the length from 1 to 2'), L: 1, load: 1, limit: 8, controls: ['L', 'load']}},
    {id: 'delay', after: 'a05', short: t2('转换时间就是延迟吗？', 'Is transition time the delay?'),
      q: t2('e0：τ = 4 × 5 = 20，转换时间约 44。50% 延迟也是 44 吗？', 'e0: τ = 4 × 5 = 20, and the transition time is about 44. Is the 50% delay also 44?'),
      options: [t2('是，同一个数', 'Yes, the same number'), t2('不是，约 13.9', 'No, about 13.9'), t2('不是，约 88', 'No, about 88')], answer: 1,
      hints: [t2('延迟问的是何时过半，转换时间问的是多陡。', 'Delay asks when it passes half way; transition time asks how steep it is.'), null, t2('延迟比转换时间短。', 'The delay is shorter than the transition time.')],
      explain: t2('单极点 50% 延迟 = ln 2 × τ ≈ 13.9；集总 Elmore 延迟是 12。同一根线，三个数，三个问题。', 'Single-pole 50% delay = ln 2 × τ ≈ 13.9; the lumped Elmore delay is 12. One wire, three numbers, three questions.'),
      try: {title: t2('比较转换时间和延迟', 'Compare transition time and delay'), L: 4, load: 1, limit: 8, delay: true, controls: ['L', 'load']}},
  ],
  lab: [
    {id: 'drag', after: 'w03', short: t2('把 S1 拉近，估算怎么变？', 'Drag S1 closer: the estimate?'),
      q: t2('把 S1 往 S0 拖，e1 变短。e1 的估算会怎样？', 'Drag S1 towards S0 so e1 gets shorter. What happens to e1\'s estimate?'),
      options: [t2('变大', 'It grows'), t2('不变', 'It stays the same'), t2('变小，而且比长度降得更快', 'It falls, faster than the length does')], answer: 2,
      hints: [t2('更短的线，R 和 C 都更小。', 'A shorter wire has smaller R and C.'), t2('估算取决于长度。', 'The estimate depends on the length.'), null],
      explain: t2('R 和线电容同时变小，估算大约按长度的平方下降。', 'R and the wire capacitance both drop, so the estimate falls roughly with the square of the length.'),
      try: {title: t2('e1：缩短长度', 'e1: shorten the wire'), L: 6, load: 1.5, limit: 8, controls: ['L']}},
    {id: 'requirement', after: 'w05', short: t2('调高限值，估算会动吗？', 'Raise the limit: does the estimate move?'),
      q: t2('切到“改要求”模式，把限值调高。估算会变吗？', 'Switch to change-the-requirement mode and raise the limit. Does the estimate change?'),
      options: [t2('会变小', 'It falls'), t2('不会变，只有结论可能变', 'No; only the verdict may change'), t2('会变大', 'It grows')], answer: 1,
      hints: [t2('限值不是电路的一部分。', 'The limit is not part of the circuit.'), null, t2('线和负载都没动。', 'The wire and the load did not change.')],
      explain: t2('估算只由 R 和 C 决定。限值只是要求，改它不会让信号变快。', 'The estimate comes only from R and C. The limit is a requirement; changing it never makes the signal faster.'),
      try: {title: t2('只动限值', 'Move only the limit'), L: 6, load: 1.5, limit: 8, controls: ['limit']}},
  ],
};

const L = {
  zh: {L: '长度 L', load: '负载 C_load', limit: '限值', est: '估算', margin: '余量', verdict: '结论', pass: '通过', fail: '不通过', tolOnly: '（靠 1e-9 容差通过）', R: 'R = r·L', C: 'C = c·L + C_load',
    boundary: '此负载下最长可通过', delay50: '50% 延迟 ln2·τ', elmore: 'Elmore 延迟', tau: 'τ = R·C', lo: '低阈值', hi: '高阈值', factor: '系数', ref: '10%–90%：ln 9 ≈ 2.197', slew: '转换时间', lim: '限值', time: '时间 →'},
  en: {L: 'Length L', load: 'Load C_load', limit: 'Limit', est: 'Estimate', margin: 'Margin', verdict: 'Verdict', pass: 'pass', fail: 'fail', tolOnly: ' (passes by the 1e-9 tolerance)', R: 'R = r·L', C: 'C = c·L + C_load',
    boundary: 'Longest passing L at this load', delay50: '50% delay ln2·τ', elmore: 'Elmore delay', tau: 'τ = R·C', lo: 'Low threshold', hi: 'High threshold', factor: 'Factor', ref: '10%–90%: ln 9 ≈ 2.197', slew: 'transition', lim: 'limit', time: 'time →'},
};
const RANGE = {L: [0, 6, 0.01], load: [0, 4, 0.1], limit: [1, 60, 0.1], lo: [5, 45, 1], hi: [55, 95, 1]};

/** Mount the wire model for one checkpoint into `el`. Every number comes from domain.js. */
export function createTryMount() {
  return function mountTry(el, spec, lang) {
    const l = L[lang];
    const st = {L: spec.L, load: spec.load, limit: spec.limit, lo: 10, hi: 90};
    const params = () => ({r: 1, c: 1, k: 2.2, limit: st.limit});
    const row = () => edgeRow({params: params(), nodes: [{id: 'D', x: 0, y: 0}, {id: 'S', x: st.L, y: 0}], edges: [{id: 'w', a: 'D', b: 'S', cload: st.load}]}, {id: 'w', a: 'D', b: 'S', cload: st.load});
    const ctl = k => {
      const [a, b, s] = RANGE[k];
      return `<label class="try-slider"><span>${l[k]}</span><input type="range" min="${a}" max="${b}" step="${s}" value="${st[k]}" data-s="${k}" aria-label="${l[k]}"><input type="number" min="${a}" max="${b}" step="${s}" value="${st[k]}" data-n="${k}" aria-label="${l[k]}"></label>`;
    };
    el.innerHTML = `<svg class="try-svg" viewBox="0 0 320 178" role="img" data-k="wave"></svg>
      <div class="try-ctl sliders">${[...spec.controls, ...(spec.thresholds ? ['lo', 'hi'] : [])].map(ctl).join('')}</div>
      <dl class="try-out" data-k="out"></dl>`;
    function draw() {
      const x = row(), w = waveform(x.tau);
      const lo = st.lo / 100, hi = st.hi / 100;
      // the factor for other thresholds: t(f) = −τ ln(1 − f), so t_hi − t_lo = τ · ln((1 − lo)/(1 − hi))
      const factor = Math.log((1 - lo) / (1 - hi));
      const slew = spec.thresholds ? factor * x.tau : x.slew;
      const tLo = -x.tau * Math.log(1 - (spec.thresholds ? lo : 0.1)), tHi = tLo + slew;
      const span = Math.max(spec.thresholds ? tHi * 1.4 : tLo + Math.max(slew, x.limit) * 1.18, x.tau * 3, 1e-9);
      const X0 = 36, X1 = 308, Y0 = 18, Y1 = 118;
      const sx = t => X0 + (t / span) * (X1 - X0), sy = v => Y1 - v * (Y1 - Y0);
      const pts = Array.from({length: 97}, (_, i) => { const t = (i / 96) * span; return `${sx(t).toFixed(1)},${sy(w.v(t)).toFixed(1)}`; }).join(' ');
      const vLo = spec.thresholds ? lo : 0.1, vHi = spec.thresholds ? hi : 0.9;
      const bar = (t0, len, y, cls, label) => {
        const a = sx(t0), b = Math.min(X1, sx(t0 + len)), right = b + 8 < 236;
        return `<line x1="${a}" x2="${b}" y1="${y}" y2="${y}" class="${cls}"/><line x1="${a}" x2="${a}" y1="${y - 5}" y2="${y + 5}" class="${cls}"/><line x1="${b}" x2="${b}" y1="${y - 5}" y2="${y + 5}" class="${cls}"/>
          <text x="${right ? b + 8 : b}" y="${right ? y + 4 : y - 8}" text-anchor="${right ? 'start' : 'end'}" class="lbl t-${cls.split(' ').pop()}">${E(label)}</text>`;
      };
      el.querySelector('[data-k="wave"]').innerHTML = `
        <line x1="${X0}" x2="${X1}" y1="${Y1}" y2="${Y1}" class="axis"/><line x1="${X0}" x2="${X0}" y1="${Y0 - 6}" y2="${Y1}" class="axis"/>
        <text x="${X0 - 6}" y="${sy(vHi) + 4}" class="lbl" text-anchor="end">${Math.round(vHi * 100)}%</text><text x="${X0 - 6}" y="${sy(vLo) + 4}" class="lbl" text-anchor="end">${Math.round(vLo * 100)}%</text>
        <line x1="${X0}" x2="${X1}" y1="${sy(vHi)}" y2="${sy(vHi)}" class="thr"/><line x1="${X0}" x2="${X1}" y1="${sy(vLo)}" y2="${sy(vLo)}" class="thr"/>
        ${x.tau > 0 ? `<polyline points="${pts}" class="curve"/>` : `<polyline points="${X0},${Y1} ${X0},${Y0} ${X1},${Y0}" class="curve"/>`}
        <line x1="${sx(tLo)}" x2="${sx(tLo)}" y1="${sy(vLo)}" y2="${Y1 + 12}" class="tick"/><line x1="${sx(tHi)}" x2="${sx(tHi)}" y1="${sy(vHi)}" y2="${Y1 + 12}" class="tick"/>
        ${bar(tLo, slew, Y1 + 24, 'slewb', `${l.slew} ${fmt(slew, 2)}`)}
        ${spec.thresholds ? '' : bar(tLo, x.limit, Y1 + 50, x.pass ? 'limb ok' : 'limb bad', `${l.lim} ${fmt(x.limit, 2)}`)}
        <text x="${X1}" y="${Y0 - 6}" class="lbl" text-anchor="end">${l.time}</text>`;
      const Lb = lengthBoundary(params(), st.load);
      const rows = spec.thresholds
        ? [[l.factor, `<b class="big">${fmt(factor, 3)}</b>`], ['', l.ref], [l.tau, fmt(x.tau, 3)], [l.slew, `${fmt(factor, 3)} × ${fmt(x.tau, 3)} = ${fmt(slew, 3)}`]]
        : [[l.R, fmt(x.R, 3)], [l.C, `${fmt(x.Cw, 3)} + ${fmt(x.Cl, 3)} = ${fmt(x.Ct, 3)}`], [l.est, `<b class="big">2.2 × ${fmt(x.R, 3)} × ${fmt(x.Ct, 3)} = ${fmt(x.slew, 3)}</b>`],
          [l.margin, `<span class="${x.pass ? 'ok' : 'bad'}">${fmt(x.limit, 3)} − ${fmt(x.slew, 3)} = ${fmt(x.margin, 3)} · ${x.pass ? '✓ ' + l.pass : '✗ ' + l.fail}${x.tolOnly ? l.tolOnly : ''}</span>`],
          ...(spec.delay ? [[l.tau, fmt(x.tau, 3)], [l.delay50, fmt(Math.LN2 * x.tau, 3)], [l.elmore, fmt(x.elmore, 3)]] : [[l.boundary, Number.isFinite(Lb) ? fmt(Lb, 4) : '∞']])];
      el.querySelector('[data-k="out"]').innerHTML = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    }
    el.addEventListener('input', e => {
      const k = e.target.dataset.s ?? e.target.dataset.n;
      if (!k) return;
      const [a, b] = RANGE[k];
      const v = Number(e.target.value);
      if (!Number.isFinite(v)) return;
      st[k] = Math.min(b, Math.max(a, v));
      if (k === 'lo' && st.lo >= st.hi) st.lo = st.hi - 1;
      if (k === 'hi' && st.hi <= st.lo) st.hi = st.lo + 1;
      el.querySelectorAll(`[data-s="${k}"], [data-n="${k}"]`).forEach(i => { if (i !== e.target) i.value = st[k]; });
      draw();
    });
    draw();
    return {destroy() { el.innerHTML = ''; }, state: st, draw};
  };
}
