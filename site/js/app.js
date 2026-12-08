import {createPythonLab} from '../python-lab/python-lab.js';
// Page bootstrap: language, sections, live lesson figures and tables, lab, film player, challenges, quiz, slides,
// Python practice with a waveform picture. Every number on the page is computed by domain.js at load time.
import {prepareFixtures, analyse, setLoad, setParam, lengthBoundary, waveform, fmt, LN9} from './domain.js';
import {Board, Wave, escapeText as E, VERDICT_COLOR, THEME} from './board.js';
import {TEXT, REPO, SOURCE_URL} from './content.js';
import {createLab} from './lab.js';
import {createPlayer} from './player.js';
import {CHECKPOINTS, createTryMount} from './tryit.js';
import {CHALLENGES, grade} from './grade.js';

const params = new URLSearchParams(location.search);
const lang = params.get('lang') === 'en' ? 'en' : 'zh';
const T = TEXT[lang];
document.documentElement.lang = T.lang;
document.title = `${T.title} · Buffer Insertion Lesson 03`;

async function data(path) { const r = await fetch(path); if (!r.ok) throw new Error(`${path} (HTTP ${r.status})`); return r.json(); }
const KEY = 'buf03';
const store = {
  get(k, d = {}) { try { return JSON.parse(localStorage.getItem(`${KEY}-${k}`) || 'null') ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`${KEY}-${k}`, JSON.stringify(v)); } catch { /* storage unavailable: state is per page view */ } },
};
const links = html => html.replace('href="REPO"', `href="${REPO}"`).replace('href="SOURCE_URL"', `href="${SOURCE_URL}"`);
const zh = lang === 'zh';
const verdictTag = x => `<span class="clstag" style="--c:${x.tolOnly ? VERDICT_COLOR.tol : x.pass ? VERDICT_COLOR.pass : VERDICT_COLOR.fail}">${E(x.tolOnly ? T.lab.tol : x.pass ? T.lab.pass : T.lab.fail)}</span>`;

// ---------- lesson figures ----------
let figN = 0;
const row0 = net => analyse(net).rows[0];
function fig(F, kind) {
  const o = {width: 560, height: 400, lang, compact: true, id: `fig-${kind}-${++figN}`};
  if (kind === 'edge') return Board({net: F.tinybuf, labels: 'ids', selected: 'e0', trace: {edge: 'e0', step: 1}, verdicts: false, showLoads: false}, o);
  if (kind === 'rc') return Board({net: F.double, labels: 'full', selected: 'w', trace: {edge: 'w', step: 2}}, o);
  if (kind === 'load') return Board({net: F.loads, labels: 'slew'}, o);
  if (kind === 'wave') return Wave({row: row0(F.unit), tmax: 14, reveal: 3}, {...o, height: 360});
  return '';
}

function slewTable(net) {
  const r = analyse(net), th = T.th;
  if (!r.valid) return `<p class="callout">${E(r.errors.map(T.lab.err).join('; '))}</p>`;
  const rows = r.rows.map(x => `<tr${x.id === r.worst.id ? ' class="sel"' : ''}><td><b>${E(x.id)}</b></td><td>${E(x.a)}→${E(x.b)}</td><td>${fmt(x.L)}</td><td>${fmt(x.R)}</td><td>${fmt(x.Cw)}</td><td>${fmt(x.Cl)}</td><td>${fmt(x.Ct)}</td><td><b>${fmt(x.slew, 3)}</b></td><td>${fmt(x.margin, 3)}</td><td>${verdictTag(x)}</td></tr>`).join('');
  return `<div class="table-wrap"><table class="contrib slewtable"><thead><tr><th>${th.edge}</th><th>${th.from}→${th.to}</th><th>L</th><th>R</th><th>C_wire</th><th>C_load</th><th>C_total</th><th>slew</th><th>${th.margin}</th><th>${th.verdict}</th></tr></thead>
    <tbody>${rows}</tbody><tfoot><tr><td colspan="7">r ${fmt(net.params.r)} · c ${fmt(net.params.c)} · k ${fmt(net.params.k)} · ${T.lab.limit} ${fmt(net.params.limit)}</td><td colspan="3">${E(T.lab.worst)}: <b>${E(r.worst.id)}</b> · ${E(r.allPass ? T.lab.allPass : T.lab.someFail(r.rows.filter(x => !x.pass).length, r.rows.length))}</td></tr></tfoot></table></div>`;
}

/** The three levers on the "length 2" wire at limit 8, each computed with the same edit functions the lab uses. */
function leversTable(F) {
  const base = F.double;
  const cases = [
    [zh ? '原始：L 2，负载 1，限值 8' : 'original: L 2, load 1, limit 8', base, 'signal'],
    [zh ? '缩短：L 1' : 'shorter: L 1', F.unit, 'signal'],
    [zh ? '减负载：C_load 0' : 'lighter: C_load 0', setLoad(base, 'w', 0).net, 'signal'],
    [zh ? '放宽限值：14' : 'looser limit: 14', setParam(base, 'limit', 14).net, 'spec'],
  ];
  return `<div class="table-wrap"><table class="contrib"><thead><tr><th>${zh ? '情况' : 'case'}</th><th>slew</th><th>${T.th.margin}</th><th>${T.th.verdict}</th><th>${zh ? '改的是' : 'changes'}</th></tr></thead><tbody>${cases.map(([l, n, kind]) => { const x = row0(n); return `<tr><td>${E(l)}</td><td><b>${fmt(x.slew, 3)}</b></td><td>${fmt(x.margin, 3)}</td><td>${verdictTag(x)}</td><td>${kind === 'spec' ? (zh ? '要求' : 'requirement') : (zh ? '信号' : 'signal')}</td></tr>`; }).join('')}</tbody></table></div>`;
}

/** slew against length for C_load = 1 (and 0, 2), with the limit and the boundary L*. Drawn from domain.js. */
function boundaryChart(F) {
  const p = F.unit.params, W = 560, H = 380, pad = {l: 56, r: 20, t: 24, b: 46}, Lmax = 3, Smax = 30;
  const X = L => pad.l + (L / Lmax) * (W - pad.l - pad.r), Y = s => H - pad.b - (Math.min(s, Smax) / Smax) * (H - pad.t - pad.b);
  const parts = [`<rect width="${W}" height="${H}" fill="${THEME.bg}"/>`, `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(Lmax)}" y2="${Y(0)}" stroke="${THEME.axis}"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(Smax)}" stroke="${THEME.axis}"/>`];
  for (let L = 0; L <= Lmax; L++) parts.push(`<text x="${X(L)}" y="${H - 24}" font-family="JetBrains Mono" font-size="12" fill="${THEME.tick}" text-anchor="middle">${L}</text>`);
  for (let s = 0; s <= Smax; s += 10) parts.push(`<text x="${X(0) - 8}" y="${Y(s) + 4}" font-family="JetBrains Mono" font-size="12" fill="${THEME.tick}" text-anchor="end">${s}</text>`);
  parts.push(`<text x="${X(Lmax)}" y="${H - 6}" font-family="Noto Sans SC" font-size="12" fill="${THEME.tick}" text-anchor="end">L →</text>`);
  const cols = {0: THEME.blue, 1: THEME.gold, 2: THEME.rose};
  for (const Cl of [0, 1, 2]) {
    const pts = []; for (let i = 0; i <= 90; i++) { const L = (Lmax * i) / 90; pts.push(`${X(L).toFixed(1)},${Y(p.k * p.r * L * (p.c * L + Cl)).toFixed(1)}`); }
    parts.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${cols[Cl]}" stroke-width="${Cl === 1 ? 3 : 1.8}" opacity="${Cl === 1 ? 1 : 0.7}"/><text x="${X(Lmax) - 4}" y="${Y(p.k * p.r * Lmax * (p.c * Lmax + Cl)) + (Cl === 2 ? -6 : 16)}" font-family="JetBrains Mono" font-size="12" fill="${cols[Cl]}" text-anchor="end">C_load ${Cl}</text>`);
  }
  const Ls = lengthBoundary(p, 1);
  parts.push(`<line x1="${X(0)}" y1="${Y(p.limit)}" x2="${X(Lmax)}" y2="${Y(p.limit)}" stroke="${THEME.teal}" stroke-width="2" stroke-dasharray="6 5"/><text x="${X(0) + 8}" y="${Y(p.limit) - 8}" font-family="Noto Sans SC" font-size="13" fill="${THEME.teal}">${E(T.lab.limit)} ${fmt(p.limit)}</text>`);
  parts.push(`<line x1="${X(Ls)}" y1="${Y(p.limit)}" x2="${X(Ls)}" y2="${Y(0)}" stroke="${THEME.teal}"/><circle cx="${X(Ls)}" cy="${Y(p.limit)}" r="5" fill="${THEME.teal}"/><text x="${X(Ls) + 8}" y="${Y(0) - 10}" font-family="JetBrains Mono" font-size="13" fill="${THEME.teal}">L* ≈ ${fmt(Ls, 3)}</text>`);
  return `<svg id="fig-boundary" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="slew vs L, L* ${fmt(Ls, 3)}">${parts.join('')}</svg>`;
}

function delayTable(F) {
  const x = row0(F.unit), w = waveform(x.tau);
  const rows = [[zh ? 'τ = R · C_total' : 'τ = R · C_total', x.tau], [zh ? '10%→90%：τ · ln 9' : '10%→90%: τ · ln 9', w.transition], [zh ? '估算 slew：2.2 · τ' : 'estimated slew: 2.2 · τ', x.slew], [zh ? '50% 延迟：τ · ln 2' : '50% delay: τ · ln 2', w.t50], ['Elmore：R · (C_wire / 2 + C_load)', x.elmore]];
  return `<div class="table-wrap"><table class="contrib"><thead><tr><th>${T.th.step}</th><th>${T.th.value}</th></tr></thead><tbody>${rows.map(([a, v]) => `<tr><td>${E(a)}</td><td><b>${fmt(v, 3)}</b></td></tr>`).join('')}</tbody></table></div>`;
}

function partBody(id, F) {
  const P = arr => arr.map(p => `<p>${p}</p>`).join('');
  if (id === 'why') return P(T.why);
  if (id === 'defs') return `<div class="defs">${T.defs.map(d => `<article class="def"><div class="fig">${fig(F, d.fig)}</div><h4>${d.term}</h4><p>${d.text}</p></article>`).join('')}</div>`;
  if (id === 'worked') return `<p>${T.workedIntro}</p><div class="fig-row"><div class="fig">${Board({net: F.tinybuf, labels: 'full', selected: 'e0', trace: {edge: 'e0', step: 5}}, {width: 560, height: 400, lang, compact: true, id: 'fig-worked'})}</div>
    <ol class="steps">${T.workedSteps.map(s => `<li><code>${E(s)}</code></li>`).join('')}</ol></div><p class="callout">${T.workedNote}</p>`;
  if (id === 'algo') return `<p>${T.algoIntro}</p><pre class="code">${E(T.pseudo)}</pre><ul>${T.pseudoNotes.map(n => `<li>${n}</li>`).join('')}</ul>`;
  if (id === 'example') return `<p>${T.exampleIntro}</p><div class="fig wide-fig">${Board({net: F.tinybuf, labels: 'slew'}, {width: 900, height: 600, lang, compact: true, id: 'fig-example'})}</div>
    ${slewTable(F.tinybuf)}<p>${T.exampleNote}</p><p class="callout">${T.exampleNote2}</p>`;
  if (id === 'levers') return `<p>${T.leversIntro}</p><div class="defs three">${T.levers.map(([h, t]) => `<article class="def"><h4>${h}</h4><p>${t}</p></article>`).join('')}</div>${leversTable(F)}`;
  if (id === 'boundary') return `<p>${T.boundaryIntro}</p><div class="fig-row"><div class="fig">${boundaryChart(F)}</div><div class="fig">${Wave({row: row0(F.equal), tmax: 24, reveal: 3}, {width: 560, height: 380, lang, compact: true, id: 'fig-equal'})}</div></div>${P(T.boundaryText)}`;
  if (id === 'delay') return `${P(T.delayText)}<div class="fig-row"><div class="fig">${Wave({row: row0(F.unit), tmax: 8, reveal: 1, delay: true}, {width: 560, height: 380, lang, compact: true, id: 'fig-delay'})}</div>${delayTable(F)}</div><p class="small muted">ln 9 = ${fmt(LN9, 4)}</p>`;
  if (id === 'limits') return P(T.limitsText);
  return '';
}

// ---------- challenges ----------
function challengeCard(ch) {
  const c = T.ch[ch.id], ui = T.chUi;
  const opts = k => Array.isArray(ch.radio) ? ch.radio : ch.radio?.[k];
  const field = k => {
    const o = opts(k);
    if (o) return `<fieldset><legend>${E(c.labels[k])}</legend>${o.map(v => `<label><input type="radio" name="${ch.id}-${k}" value="${v}"> ${E(T.opt[v])}</label>`).join('')}</fieldset>`;
    return `<label class="numfield">${E(c.labels[k])} <input type="text" name="${ch.id}-${k}" autocomplete="off" spellcheck="false"></label>`;
  };
  return `<article class="challenge" id="${ch.id}" data-id="${ch.id}">
    <header><h3>${E(c.title)}</h3><span class="tag cat">${E(T.cat[ch.category])}</span><span class="tag diff d${ch.difficulty}">${E(T.diff[ch.difficulty])}</span><span class="tag progress" data-k="progress"></span></header>
    <p class="goal"><b>${ui.goal}:</b> ${E(c.goal)}</p><p>${E(c.prompt)}</p>
    <form>${ch.fields.map(field).join('')}
      <div class="ch-actions">${ch.kind === 'state' ? `<button type="button" data-a="start">${ui.start}</button>` : ''}<button type="submit" class="primary">${ui.check}</button><button type="button" data-a="hint">${ui.hint1}</button><button type="button" data-a="answer">${ui.showAnswer}</button><button type="reset">${ui.retry}</button></div>
    </form>
    <div class="ch-hints" data-k="hints"></div><div class="ch-result" data-k="result" aria-live="polite"></div></article>`;
}

function wireChallenges(root, fixtures, lab) {
  const progress = store.get('progress');
  const drafts = store.get('drafts');
  const paint = () => root.querySelectorAll('.challenge').forEach(el => {
    const p = progress[el.dataset.id];
    const badge = el.querySelector('[data-k="progress"]');
    badge.textContent = p?.done ? (p.studied ? T.chUi.studied : T.chUi.independent) : T.chUi.notYet;
    badge.className = `tag progress ${p?.done ? (p.studied ? 'studied' : 'indep') : ''}`;
  });
  root.querySelectorAll('.challenge').forEach(el => {
    const ch = CHALLENGES.find(c => c.id === el.dataset.id), c = T.ch[ch.id];
    let hintLevel = 0;
    const form = el.querySelector('form');
    const answers = () => {
      const out = {};
      for (const k of ch.fields) {
        const inputs = [...form.querySelectorAll(`[name="${ch.id}-${k}"]`)];
        out[k] = inputs[0]?.type === 'radio' ? (inputs.find(i => i.checked)?.value ?? null) : (inputs[0]?.value ?? '');
      }
      return out;
    };
    // restore drafts (survive a language switch or reload)
    for (const [k, v] of Object.entries(drafts[ch.id] ?? {})) {
      const inputs = [...form.querySelectorAll(`[name="${ch.id}-${k}"]`)];
      if (inputs[0]?.type === 'radio') inputs.forEach(i => { i.checked = i.value === v; });
      else if (inputs[0]) inputs[0].value = v ?? '';
    }
    form.addEventListener('input', () => { drafts[ch.id] = answers(); store.set('drafts', drafts); });
    form.addEventListener('change', () => { drafts[ch.id] = answers(); store.set('drafts', drafts); });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const isState = ch.kind === 'state';
      const active = isState && lab.activeChallenge() === ch.id;
      const g = grade(ch.id, {state: active ? lab.getState() : null, answers: answers(), fixtures, });
      const names = {lab: zh ? '先点“在实验台中开始”，在实验台里完成' : 'press “Start in the lab” and do it there', ...(c.labels ?? {}), ...(c.check ?? {})};
      const res = el.querySelector('[data-k="result"]');
      if (g.pass) {
        progress[ch.id] = {...(progress[ch.id] ?? {}), done: true, studied: Boolean(progress[ch.id]?.sawAnswer)};
        store.set('progress', progress);
        res.className = 'ch-result ok';
        res.innerHTML = `<b>${T.chUi.pass}</b> ${E(c.explain)}`;
      } else {
        res.className = 'ch-result bad';
        res.innerHTML = `<b>${T.chUi.fail}</b> ${g.checks.map(x => `<span class="${x.ok ? 'okc' : 'badc'}">${x.ok ? '✓' : '✗'} ${E(names[x.key] ?? x.key)}${x.got !== undefined && x.got !== null && !x.ok ? ` (${E(x.got)})` : ''}</span>`).join(' ')}`;
      }
      paint();
    });
    form.addEventListener('reset', () => {
      el.querySelector('[data-k="result"]').textContent = ''; hintLevel = 0; el.querySelector('[data-k="hints"]').innerHTML = '';
      const hb = el.querySelector('[data-a="hint"]'); hb.textContent = T.chUi.hint1; hb.disabled = false;
      delete drafts[ch.id]; store.set('drafts', drafts);
      if (ch.kind === 'state' && lab.activeChallenge() === ch.id) lab.setup(ch);
    });
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'start') { lab.setup(ch); document.getElementById('lab').scrollIntoView(); }
      if (a === 'hint' && hintLevel < 2) {
        el.querySelector('[data-k="hints"]').innerHTML += `<p class="hint">${hintLevel === 0 ? T.chUi.hint1 : T.chUi.hint2}: ${E(c.hints[hintLevel])}</p>`;
        hintLevel++;
        e.target.textContent = T.chUi.hint2;
        e.target.disabled = hintLevel >= 2;
      }
      if (a === 'answer') {
        progress[ch.id] = {...(progress[ch.id] ?? {}), sawAnswer: true}; store.set('progress', progress);
        el.querySelector('[data-k="hints"]').innerHTML += `<p class="answer">${E(c.answer)}</p>`;
        paint();
      }
    });
  });
  paint();
}

function wireQuiz(root) {
  root.querySelectorAll('.quiz-item').forEach((el, i) => el.addEventListener('change', e => {
    const q = T.quiz[i], pick = Number(e.target.value);
    const fb = el.querySelector('.fb');
    fb.className = `fb ${pick === q.ok ? 'ok' : 'bad'}`;
    fb.textContent = `${pick === q.ok ? '✓' : '✗'} ${q.why}`;
  }));
}

function wireSlides(root, manifest) {
  const slides = manifest?.[lang] ?? manifest?.zh;
  if (!slides?.length) { root.querySelector('.slide-view').textContent = '—'; return; }
  let i = 0;
  const show = () => {
    const s = slides[i];
    root.querySelector('.slide-img').src = s.img; root.querySelector('.slide-img').alt = s.title;
    root.querySelector('.slide-notes-text').textContent = s.notes;
    root.querySelector('.slide-page').textContent = T.page(i + 1, slides.length);
  };
  root.querySelector('[data-a="prev"]').addEventListener('click', () => { i = Math.max(0, i - 1); show(); });
  root.querySelector('[data-a="next"]').addEventListener('click', () => { i = Math.min(slides.length - 1, i + 1); show(); });
  show();
}

// ---------- Python result picture: the slews the learner's functions returned, drawn as waveforms and compared ----------
function pyViz(root, fixtures) {
  const V = T.pyViz;
  const draw = (result, stale = false) => {
    const viz = result?.viz;
    if (!viz) { root.innerHTML = `<h4>${E(V.title)}</h4><p class="muted">${E(result ? V.bad : V.none)}</p>`; return; }
    const cards = [];
    for (const [nid, rows] of Object.entries(viz)) {
      const net = fixtures[nid], ref = analyse(net);
      if (!Array.isArray(rows)) { cards.push(`<div class="pyviz-card bad"><h5>${E(net.title[lang])}</h5><p class="bad">${E(V.bad)}${rows?.error ? `: ${E(rows.error)}` : ''}</p></div>`); continue; }
      for (const want of ref.rows) {
        const got = rows.find(x => x && x.id === want.id);
        const slew = Number(got?.slew), ok = got && Number.isFinite(slew);
        if (!ok) { cards.push(`<div class="pyviz-card bad"><h5>${E(net.title[lang])} · ${E(want.id)}</h5><p class="bad">${E(V.bad)}</p></div>`); continue; }
        const matchSlew = Math.abs(slew - want.slew) <= 1e-6 * Math.max(1, Math.abs(want.slew));
        const matchVerdict = Boolean(got.pass) === want.pass;
        const k = net.params.k;
        const mine = {...want, slew, tau: slew / k, margin: want.limit - slew, pass: Boolean(got.pass), tolOnly: false};
        const svg = Wave({row: mine, tmax: Math.max(want.slew, slew, want.limit) * 1.3, reveal: 3, compare: matchSlew ? [] : [want]}, {width: 520, height: 300, lang, compact: true, id: `pyviz-${nid}-${want.id}`});
        const match = matchSlew && matchVerdict;
        cards.push(`<div class="pyviz-card ${match ? 'ok' : 'bad'}"><h5>${E(net.title[lang])} · ${E(want.id)}</h5>${svg}
          <p><b>${E(V.yours)}:</b> ${fmt(slew, 4)} · <b>${E(V.ref)}:</b> ${fmt(want.slew, 4)}</p>
          <p class="${match ? 'okc' : 'badc'}">${match ? '✓ ' + E(V.match) : `✗ ${E(matchSlew ? V.verdictWrong : V.mismatch)}`}</p></div>`);
      }
    }
    root.innerHTML = `<h4>${E(V.title)}</h4>${stale ? `<p class="python-stale">${E(V.stale)}</p>` : ''}<div class="pyviz-grid">${cards.join('')}</div>`;
  };
  draw(null);
  let last = null;
  return {result(r) { last = r; draw(r); }, stale() { if (last) draw(last, true); }};
}

const sec = (id, no, title, intro, body, cls = '') => `<section id="${id}" class="section ${cls}"><div class="wrap">
  <div class="section-head"><div><p class="eyebrow">${no} / ${E(T.nav.find(n => n[0] === id)?.[1] ?? '')}</p><h2>${title}</h2></div>${intro ? `<p>${intro}</p>` : ''}</div>${body}</div></section>`;
const BRAND = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M3 21H7C13 21 13 5 19 5H23" fill="none" stroke="#0f6b5c" stroke-width="1.8"/><path d="M3 21H6V5H23" fill="none" stroke="#946a17" stroke-width="1.2" stroke-dasharray="2 2"/></svg>';

function wireNav() {
  const navLinks = [...document.querySelectorAll('.module-nav a')];
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.hash === `#${en.target.id}`));
  }), {rootMargin: '-45% 0px -50% 0px'});
  navLinks.forEach(a => { const el = document.querySelector(a.hash); if (el) io.observe(el); });
}

async function main() {
  const app = document.getElementById('app');
  app.textContent = T.loading;
  const [fx, films] = await Promise.all([data('data/fixtures.json'), data('data/films/index.json')]);
  const slidesManifest = await data('slides/manifest.json').catch(() => null);
  const fixtures = prepareFixtures(fx);
  const other = zh ? 'en' : 'zh';
  app.innerHTML = `
  <a class="skip" href="#main">${zh ? '跳到正文' : 'Skip to content'}</a>
  <header class="topbar"><div class="wrap"><a class="brand" href="./${lang === 'en' ? '?lang=en' : ''}">${BRAND}<span class="brand-name">Buffering Lesson 03</span><span class="brand-sub">${E(T.title)}</span></a>
    <nav class="topnav" aria-label="${zh ? '页面' : 'Page'}"><a href="#films">${E(T.nav[1][1])}</a><a href="#lab">${E(T.nav[4][1])}</a><a href="#challenges">${E(T.nav[5][1])}</a><a href="${REPO}">GitHub</a></nav>
    <div class="lang-switch" role="group" aria-label="Language">${zh ? '<span aria-current="true" lang="zh-CN">中文</span><a href="?lang=en" lang="en" data-lang-switch>EN</a>' : '<a href="?lang=zh" lang="zh-CN" data-lang-switch>中文</a><span aria-current="true" lang="en">EN</span>'}</div></div></header>
  <nav class="module-nav" aria-label="${zh ? '本课各部分' : 'Sections'}"><div class="wrap">${T.nav.map(([id, l, n]) => `<a href="#${id}"><span>${n}</span>${E(l)}</a>`).join('')}</div></nav>
  <main id="main">
  <header class="mod-hero"><div class="wrap"><div><p class="eyebrow">${E(T.eyebrow)}</p><h1>${E(T.title)}</h1><p class="sub">${E(T.heroSub)}</p><p class="byline">${E(T.meta)}</p></div>
    <aside class="factbox"><dl>${T.facts.map(([k, v]) => `<dt>${E(k)}</dt><dd>${E(v)}</dd>`).join('')}</dl></aside></div></header>
  ${sec('goals', '01', T.outcomesTitle, '', `<div class="grid-2"><div><ol class="objectives">${T.outcomes.map(o => `<li>${o}</li>`).join('')}</ol></div>
    <div><h3>${T.problemTitle}</h3><div class="problem">${T.problem.map(([k, v]) => `<div><b>${E(k)}</b><p>${E(v)}</p></div>`).join('')}</div></div></div>`)}
  ${sec('films', '02', T.filmsTitle, T.filmsIntro, '<div data-k="player"></div>', 'dark')}
  ${sec('lesson', '03', T.lessonTitle, '', `<div class="lesson-layout"><nav class="lesson-toc">${T.parts.map(([id, t], i) => `<a href="#${id}"><span>03.${i + 1}</span>${E(t)}</a>`).join('')}</nav>
    <div class="prose wide">${T.parts.map(([id, t], i) => `<div class="lesson-part" id="${id}"><span class="part-no">03.${i + 1}</span><h3>${t}</h3>${partBody(id, fixtures)}</div>`).join('')}</div></div>`)}
  ${sec('slides', '04', T.slidesTitle, `${T.slidesIntro} <a href="slides/buf-slew-slides.${lang}.pdf">${T.slidesPdf}</a> · <a href="slides/buf-slew-slides.${lang}.pptx">${T.slidesPptx}</a>`,
    `<div class="slides slide-view"><div class="slide-bar"><button type="button" class="btn small" data-a="prev">${T.prev}</button><span class="pageno slide-page"></span><button type="button" class="btn small" data-a="next">${T.next}</button></div>
     <div class="slide-stage"><img class="slide-img" alt="" width="1600" height="900"></div><div class="slide-notes"><h4>${zh ? '讲稿' : 'Notes'}</h4><p class="slide-notes-text"></p></div></div>`)}
  ${sec('lab', '05', T.labTitle, T.labIntro, '<div data-k="lab" class="lab"></div>', 'dark')}
  ${sec('challenges', '06', T.challengesTitle, T.challengesIntro, `<div class="challenges">${CHALLENGES.map(challengeCard).join('')}</div>`)}
  ${sec('quiz', '07', T.quizTitle, '', T.quiz.map((q, i) => `<fieldset class="quiz-item"><legend><span>${String(i + 1).padStart(2, '0')}</span> ${E(q.q)}</legend>${q.a.map((a, j) => `<label><input type="radio" name="quiz-${i}" value="${j}"> ${E(a)}</label>`).join('')}<p class="fb" aria-live="polite"></p></fieldset>`).join(''))}
  ${sec('python', '08', T.pythonTitle, T.pythonIntro, `<div data-python-lab></div><div class="pyviz" data-k="pyviz" aria-live="polite"></div><details class="offline-practice"><summary>${zh ? '离线练习与下载（可选）' : 'Offline practice and download (optional)'}</summary><ol class="objectives">${T.pythonSteps.map(s => `<li>${s}</li>`).join('')}</ol><p class="btn-row"><a class="btn" href="downloads/buf-slew-python.zip" download>${T.pythonDownload}</a></p><p class="small muted">${T.pythonNote}</p></details>`)}
  ${sec('mistakes', '09', T.mistakesTitle, '', `<div class="mistakes">${T.mistakes.map(([a, b]) => `<div class="mistake"><h4>${a}</h4><p>${b}</p></div>`).join('')}</div>
    <div class="limits"><h3>${T.limitsTitle}</h3><ul class="prose">${T.limits.map(l => `<li>${l}</li>`).join('')}</ul></div>`)}
  ${sec('repro', '10', T.reproTitle, '', `<div class="grid-2"><div class="prose">${T.repro.map(p => `<p>${links(p)}</p>`).join('')}</div><div><h3>${T.sourcesTitle}</h3><ul class="credits-list">${T.sources.map(s => `<li>${links(s)}</li>`).join('')}</ul></div></div>`)}
  </main>
  <footer class="footer"><div class="wrap"><p>${T.footer}</p><p><a href="${REPO}">GitHub</a> · <a href="?lang=${other}" data-lang-switch>${T.switchTo}</a></p></div></footer>`;
  const savedLab = store.get('lab', null);
  const lab = createLab(app.querySelector('[data-k="lab"]'), {fixtures, text: T, lang, onChange: l => store.set('lab', l.save?.() ?? null)});
  if (savedLab) lab.restore(savedLab);
  window.bufLab = lab; // exposed for the browser tests
  window.bufPlayer = createPlayer(app.querySelector('[data-k="player"]'), {fixtures, films, text: T, lang, lab, checkpoints: {defs: CHECKPOINTS, mountTry: createTryMount(fixtures), storeKey: KEY}});
  wireChallenges(app.querySelector('#challenges'), fixtures, lab);
  wireQuiz(app.querySelector('#quiz'));
  wireSlides(app.querySelector('#slides'), slidesManifest);
  wireNav();
  // Keep the reader's place when switching language.
  app.querySelectorAll('[data-lang-switch]').forEach(a => a.addEventListener('click', () => {
    store.set('lab', lab.save());
    const c = window.bufPlayer.current();
    if (c) store.set('film', {film: c.film, vlang: c.vlang, t: c.t, cue: c.state.cueId});
    const nearest = [...document.querySelectorAll('section.section')].find(s => s.getBoundingClientRect().bottom > 80);
    if (nearest) a.href = `${a.getAttribute('href').split('#')[0]}#${nearest.id}`;
  }));
  const viz = pyViz(app.querySelector('[data-k="pyviz"]'), fixtures);
  window.bufPyViz = viz;
  await createPythonLab(app.querySelector('[data-python-lab]'), {lang, onResult: r => viz.result(r), onEdit: () => viz.stale()});
  await window.bufPlayer.ready.catch(e => console.error(e));
  // Resume the film where the reader was before a language switch (same film, same cue, same time).
  const savedFilm = store.get('film', null);
  if (savedFilm?.film) {
    store.set('film', null);
    await window.bufPlayer.load(savedFilm.film, savedFilm.vlang).catch(() => {});
    const v = window.bufPlayer.video;
    const seek = () => { v.currentTime = savedFilm.t + 0.001; };
    if (v.readyState >= 1) seek(); else v.addEventListener('loadedmetadata', seek, {once: true});
  }
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  window.appReady = true;
}

main().catch(e => {
  document.getElementById('app').innerHTML = `<p class="fatal">${E(T.loadError)}${E(String(e.message ?? e))}</p>`;
  window.appError = String(e);
  console.error(e);
});
