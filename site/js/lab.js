// Live slew lab. Draws with the shared Board() / Wave() and recomputes with domain.js after every edit.
// Two modes: "fixed limit" (the requirement is locked; only the signal can change) and "change the requirement"
// (the limit becomes editable and every such change is labelled as a specification change, not a repair).
import {Board, Wave, geometry, boundsOf, boardGeometryOptions, escapeText as E, legendHtml, VERDICT_COLOR} from './board.js';
import {analyse, clone, moveNode, setLoad, setParam, diffRows, fmt} from './domain.js';

const W = 900, H = 640;
export const LAB_NETS = ['teacher', 'unit', 'double', 'equal', 'loads', 'lenload', 'diagnose', 'repair', 'transfer'];

export function createLab(root, {fixtures, text, lang, onChange = () => {}}) {
  const L = text.lab;
  let st = {net: clone(fixtures.teacher), selected: 'e0', selectedNode: null, trace: null, tmax: null};
  let ui = {mode: 'fixed', message: '', banner: '', snapshot: null, challenge: null, origin: 'teacher', returnTo: null, fixedScale: true};
  const undo = [], redo = [];
  let challengeSpec = null;

  root.innerHTML = `
  <div class="lab-controls">
    <label>${E(L.net)} <select data-k="net">${LAB_NETS.map(id => `<option value="${id}">${E(fixtures[id].title[lang])}</option>`).join('')}</select></label>
    <fieldset class="mode"><legend>${E(L.mode)}</legend><label><input type="radio" name="lab-mode" value="fixed"> ${E(L.fixed)}</label><label><input type="radio" name="lab-mode" value="spec"> ${E(L.spec)}</label></fieldset>
    <label>r <input data-k="r" type="number" step="0.1" min="0" inputmode="decimal"></label>
    <label>c <input data-k="c" type="number" step="0.1" min="0" inputmode="decimal"></label>
    <label>k <input data-k="k" type="number" step="0.1" min="0.1" inputmode="decimal"></label>
    <label>${E(L.limit)} <input data-k="limit" type="number" step="0.5" min="0" inputmode="decimal"></label>
  </div>
  <div class="lab-banner" data-k="banner" hidden></div>
  <div class="lab-main">
    <div class="lab-board"><div data-k="board"></div>${legendHtml(lang)}<div class="lab-wave" data-k="wave"></div>
      <label class="small"><input type="checkbox" data-k="fixedScale" checked> ${E(L.fixedScale)}</label></div>
    <div class="lab-side">
      <div class="lab-total" data-k="total"></div>
      <div class="table-wrap"><table class="contrib slewtable" data-k="table"></table></div>
      <div class="lab-row"><button type="button" data-a="step">${E(L.step)}</button><button type="button" data-a="all">${E(L.all)}</button><button type="button" data-a="clear">${E(L.clearTrace)}</button></div>
      <pre class="code lab-code" data-k="code"></pre>
      <div class="lab-row cell-edit"><label>${E(L.node)} <select data-k="node"></select></label>
        <label>x <input data-k="x" type="number" step="0.25" inputmode="decimal"></label><label>y <input data-k="y" type="number" step="0.25" inputmode="decimal"></label>
        <button type="button" data-a="apply">${E(L.apply)}</button></div>
      <div class="lab-row"><label>${E(L.edge)} <select data-k="edge"></select></label><label>C_load <input data-k="cl" type="number" step="0.1" min="0" inputmode="decimal"></label><button type="button" data-a="setload">${E(L.setLoad)}</button></div>
      <div class="lab-row"><button type="button" data-a="undo">${E(L.undo)}</button><button type="button" data-a="redo">${E(L.redo)}</button><button type="button" data-a="reset">${E(L.reset)}</button>
        <button type="button" data-a="snap">${E(L.snapshot)}</button><button type="button" data-a="export">${E(L.export)}</button></div>
      <p class="lab-status" data-k="status" aria-live="polite"></p>
      <div class="lab-compare" data-k="compare"></div>
    </div>
  </div>`;
  const $ = k => root.querySelector(`[data-k="${k}"]`);
  const boardEl = $('board');
  const report = () => analyse(st.net);
  const defaultTmax = net => { const r = analyse(net); if (!r.valid) return 10; const m = Math.max(...r.rows.map(x => x.slew), net.params.limit); return Math.max(10, Math.ceil(m * 1.25 / 10) * 10); };
  let tmaxFixed = defaultTmax(st.net);

  function commit(next, message = '') {
    undo.push(clone(st)); if (undo.length > 200) undo.shift();
    redo.length = 0;
    st = next; ui.message = message;
    render();
  }
  function explain(before, after, netB, netA) {
    const d = diffRows(before, after, netB, netA);
    if (!d.length) return L.noChange;
    return d.map(x => L.explain(x)).join(' ');
  }

  function render() {
    const r = report();
    boardEl.innerHTML = Board({net: st.net, report: r, selected: st.selected, selectedNode: st.selectedNode, labels: 'slew', region: challengeSpec?.region ?? st.net.region ?? null,
      trace: st.selected && st.trace ? {edge: st.selected, step: st.trace} : null}, {width: W, height: H, id: 'lab-board-svg', lang, pickable: true});
    const row = r.valid && st.selected ? r.byId[st.selected] : null;
    const tmax = ui.fixedScale ? (st.tmax ?? tmaxFixed) : (row ? Math.max(10, row.slew * 1.6, row.limit * 1.6) : 10);
    const snapRow = ui.snapshot && st.selected ? analyse(ui.snapshot.net).byId?.[st.selected] : null;
    $('wave').innerHTML = row ? Wave({row, tmax, reveal: 3, compare: snapRow && snapRow.slew !== row.slew ? [snapRow] : [], scaleNote: ui.fixedScale ? 'fixed' : 'changed'}, {width: W, height: 330, lang, compact: true, id: 'lab-wave-svg'}) : `<p class="small">${E(L.pickEdge)}</p>`;
    $('net').value = ui.origin;
    root.querySelectorAll('input[name="lab-mode"]').forEach(x => { x.checked = x.value === ui.mode; });
    for (const k of ['r', 'c', 'k', 'limit']) { if (document.activeElement !== $(k)) $(k).value = st.net.params[k]; }
    const lockParams = Boolean(challengeSpec?.lockParams);
    $('limit').disabled = ui.mode !== 'spec' || lockParams;
    for (const k of ['r', 'c', 'k']) $(k).disabled = lockParams;
    $('fixedScale').checked = ui.fixedScale;
    // summary
    if (!r.valid) $('total').innerHTML = `<span>${E(L.invalid)}</span><b class="bad">${E(r.errors.map(e => L.err(e)).join(' · '))}</b>`;
    else {
      const w = r.worst;
      $('total').innerHTML = `<span>${E(L.worst)}</span><b>${E(w.id)} · ${fmt(w.slew, 3)}</b><span>${E(L.limit)}</span><b>${fmt(st.net.params.limit, 3)}</b>
        <span>${E(L.verdict)}</span><b class="${r.allPass ? 'ok' : 'bad'}">${E(r.allPass ? L.allPass : L.someFail(r.rows.filter(x => !x.pass).length, r.rows.length))}</b>`;
    }
    if (row && (row.limits.zeroLength || row.limits.zeroLoad || row.limits.idealWire)) $('total').innerHTML += `<p class="small lab-limit">${E(L.modelLimit(row.limits))}</p>`;
    // table (unrounded values in the title attribute; grading never reads the display)
    if (r.valid) {
      $('table').innerHTML = `<thead><tr>${['edge', 'L', 'R', 'Cw', 'Cl', 'Ct', 'slew', 'margin', 'verdict'].map(k => `<th scope="col">${E(L.th[k])}</th>`).join('')}</tr></thead><tbody>${r.rows.map(x => {
        const col = x.tolOnly ? VERDICT_COLOR.tol : x.pass ? VERDICT_COLOR.pass : VERDICT_COLOR.fail;
        return `<tr data-row="${E(x.id)}" class="${x.id === st.selected ? 'sel' : ''}"><th scope="row"><button type="button" class="link" data-pick-edge="${E(x.id)}">${E(x.id)}</button></th><td>${fmt(x.L)}</td><td>${fmt(x.R)}</td><td>${fmt(x.Cw)}</td><td>${fmt(x.Cl)}</td><td>${fmt(x.Ct)}</td><td title="${x.slew}"><b>${fmt(x.slew, 3)}</b></td><td title="${x.margin}">${fmt(x.margin, 3)}</td><td><span class="clstag" style="--c:${col}">${E(x.tolOnly ? L.tol : x.pass ? L.pass : L.fail)}</span></td></tr>`;
      }).join('')}</tbody>`;
    } else $('table').innerHTML = '';
    // trace
    const k = st.trace ?? 0;
    const vals = row ? ['', `L = ${fmt(row.dx)} + ${fmt(row.dy)} = ${fmt(row.L)}`, `R = ${fmt(st.net.params.r)}·${fmt(row.L)} = ${fmt(row.R)};  C_wire = ${fmt(st.net.params.c)}·${fmt(row.L)} = ${fmt(row.Cw)}`, `C_total = ${fmt(row.Cw)} + ${fmt(row.Cl)} = ${fmt(row.Ct)}`, `slew = ${fmt(row.k)}·${fmt(row.R)}·${fmt(row.Ct)} = ${fmt(row.slew, 4)}`, `margin = ${fmt(row.limit)} − ${fmt(row.slew, 4)} = ${fmt(row.margin, 4)} → ${row.tolOnly ? L.tol : row.pass ? L.pass : L.fail}`] : [];
    $('code').innerHTML = L.code.map((line, i) => `<div class="${i === k ? 'hl' : ''}"><i>${i + 1}</i>${E(line)}${row && i >= 1 && i <= k ? `<span class="val">  ${E(vals[i])}</span>` : ''}</div>`).join('');
    // node / edge editors
    const ids = st.net.nodes.map(n => n.id);
    $('node').innerHTML = ids.map(id => `<option ${id === st.selectedNode ? 'selected' : ''}>${E(id)}</option>`).join('');
    const p = st.net.nodes.find(n => n.id === (st.selectedNode ?? $('node').value));
    if (document.activeElement !== $('x')) $('x').value = p ? +p.x.toFixed(4) : '';
    if (document.activeElement !== $('y')) $('y').value = p ? +p.y.toFixed(4) : '';
    $('edge').innerHTML = st.net.edges.map(e => `<option value="${E(e.id)}" ${e.id === st.selected ? 'selected' : ''}>${E(e.id)}: ${E(e.a)}→${E(e.b)}</option>`).join('');
    const se = st.net.edges.find(e => e.id === st.selected);
    if (document.activeElement !== $('cl')) $('cl').value = se ? se.cload : '';
    $('cl').disabled = Boolean(challengeSpec?.lockLoad);
    // before / after
    if (ui.snapshot) {
      const a = analyse(ui.snapshot.net);
      $('compare').innerHTML = a.valid && r.valid ? `<h4>${E(L.compareHead)}</h4><table class="contrib"><thead><tr><th>${E(L.th.edge)}</th><th>${E(L.before)}</th><th>${E(L.after)}</th><th>Δ slew</th></tr></thead><tbody>${r.rows.map(x => { const b = a.byId[x.id]; return b ? `<tr><td>${E(x.id)}</td><td>${fmt(b.slew, 3)} · ${E(b.pass ? L.pass : L.fail)}</td><td>${fmt(x.slew, 3)} · ${E(x.pass ? L.pass : L.fail)}</td><td>${fmt(x.slew - b.slew, 3)}</td></tr>` : ''; }).join('')}</tbody></table>` : '';
    } else $('compare').innerHTML = '';
    $('status').textContent = ui.message;
    const bn = $('banner'); bn.hidden = !ui.banner; bn.innerHTML = ui.banner;
    onChange(api);
  }

  // ---- interaction ----
  const geo = () => geometry(boundsOf({net: st.net}), boardGeometryOptions(W, H, false));
  const toWorld = ev => {
    const svg = boardEl.querySelector('svg'), rect = svg.getBoundingClientRect();
    return geo().toWorld({x: (ev.clientX - rect.left) * W / rect.width, y: (ev.clientY - rect.top) * H / rect.height});
  };
  const snap = v => Math.round(v * 4) / 4;
  const canMove = id => !challengeSpec?.region?.move || challengeSpec.region.move.includes(id);
  const inRegion = (x, y) => { const R = challengeSpec?.region; return !R || (x >= R.xmin && x <= R.xmax && y >= R.ymin && y <= R.ymax); };
  function tryMove(id, x, y, before = clone(st)) {
    if (!canMove(id)) { ui.message = L.locked; render(); return false; }
    if (!inRegion(x, y)) { ui.message = L.outside; render(); return false; }
    const m = moveNode(st.net, id, x, y);
    if (!m.ok) { ui.message = L.badNumber; render(); return false; }
    commit({...st, net: m.net, selectedNode: id}, `${L.moved(id, x, y)} ${explain(analyse(before.net), analyse(m.net), before.net, m.net)}`);
    return true;
  }
  let drag = null;
  boardEl.addEventListener('pointerdown', ev => {
    const nodeEl = ev.target.closest('[data-node]'), edgeEl = ev.target.closest('[data-edge]');
    if (nodeEl) {
      const id = nodeEl.dataset.node;
      if (!canMove(id)) { st = {...st, selectedNode: id}; ui.message = L.locked; render(); return; }
      drag = {id, before: clone(st), moved: false};
      st = {...st, selectedNode: id};
      boardEl.setPointerCapture?.(ev.pointerId);
      ev.preventDefault();
    } else if (edgeEl) { st = {...st, selected: edgeEl.dataset.edge}; render(); }
  });
  boardEl.addEventListener('pointermove', ev => {
    if (!drag) return;
    const w = toWorld(ev), x = snap(w.x), y = snap(w.y);
    if (!inRegion(x, y)) return;
    const m = moveNode(st.net, drag.id, x, y);
    if (m.ok) { st = {...st, net: m.net}; drag.moved = true; render(); }
  });
  const endDrag = () => {
    if (!drag) return;
    const d = drag; drag = null;
    if (d.moved) { undo.push(d.before); redo.length = 0; const n = st.net.nodes.find(q => q.id === d.id); ui.message = `${L.moved(d.id, n.x, n.y)} ${explain(analyse(d.before.net), analyse(st.net), d.before.net, st.net)}`; countOp('move'); }
    render();
  };
  boardEl.addEventListener('pointerup', endDrag); boardEl.addEventListener('pointercancel', endDrag);
  boardEl.addEventListener('keydown', ev => {
    const n = ev.target.closest('[data-node]');
    if (!n) return;
    const id = n.dataset.node;
    const dir = {ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.25], ArrowDown: [0, -0.25]}[ev.key];
    if (!dir) return;
    ev.preventDefault();
    const nd = st.net.nodes.find(x => x.id === id);
    if (tryMove(id, nd.x + dir[0], nd.y + dir[1])) { countOp('move'); boardEl.querySelector(`[data-node="${CSS.escape(id)}"]`)?.focus({preventScroll: true}); }
  });
  function countOp(op) { if (ui.challenge) ui.challenge.ops[op] = (ui.challenge.ops[op] ?? 0) + 1; }
  function trySetLoad(id, v) {
    if (challengeSpec?.lockLoad) { ui.message = L.locked; render(); return; }
    const m = setLoad(st.net, id, v);
    if (!m.ok) { ui.message = L.badNumber; render(); return; }
    commit({...st, net: m.net, selected: id}, explain(analyse(st.net), analyse(m.net), st.net, m.net));
  }
  function trySetParam(key, v) {
    if (challengeSpec?.lockParams) { ui.message = L.locked; render(); return; }
    if (key === 'limit' && ui.mode !== 'spec') { ui.message = L.limitLocked; render(); return; }
    const m = setParam(st.net, key, v);
    if (!m.ok) { ui.message = L.badNumber; render(); return; }
    commit({...st, net: m.net}, `${key === 'limit' ? L.specChange : ''} ${explain(analyse(st.net), analyse(m.net), st.net, m.net)}`.trim());
  }

  root.addEventListener('click', ev => {
    const pe = ev.target.closest('[data-pick-edge]');
    if (pe) { st = {...st, selected: pe.dataset.pickEdge}; render(); return; }
    const a = ev.target.closest('[data-a]')?.dataset.a;
    if (!a) return;
    if (a === 'step') { if (!st.selected) { ui.message = L.pickEdge; render(); return; } commit({...st, trace: Math.min(5, (st.trace ?? 0) + 1)}, ''); }
    if (a === 'all') commit({...st, trace: 5}, '');
    if (a === 'clear') commit({...st, trace: 0}, '');
    if (a === 'undo' && undo.length) { redo.push(clone(st)); st = undo.pop(); ui.message = L.undone; render(); }
    if (a === 'redo' && redo.length) { undo.push(clone(st)); st = redo.pop(); render(); }
    if (a === 'reset') { const id = challengeSpec ? challengeSpec.net : ui.origin; tmaxFixed = defaultTmax(fixtures[id]); commit({...st, net: clone(fixtures[id]), trace: null, tmax: null}, L.resetDone); if (ui.challenge) ui.challenge.ops = {}; }
    if (a === 'apply') { const id = $('node').value; tryMove(id, Number($('x').value), Number($('y').value)); }
    if (a === 'setload') trySetLoad($('edge').value, Number($('cl').value));
    if (a === 'snap') { ui.snapshot = clone(st); ui.message = L.snapSaved; render(); }
    if (a === 'export') {
      const blob = new Blob([JSON.stringify({net: st.net, report: analyse(st.net)}, null, 1)], {type: 'application/json'});
      const u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = 'slew-lab-net.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 1000);
    }
    if (a === 'back' && ui.returnTo) { const fn = ui.returnTo; ui.returnTo = null; ui.banner = ''; render(); fn(); }
  });
  root.addEventListener('change', ev => {
    const k = ev.target.dataset.k;
    if (ev.target.name === 'lab-mode') {
      if (challengeSpec?.lockParams && ev.target.value === 'spec') { ui.message = L.locked; render(); return; }
      ui.mode = ev.target.value; ui.message = ui.mode === 'spec' ? L.specHint : L.fixedHint; render(); return;
    }
    if (k === 'net') { ui.origin = ev.target.value; challengeSpec = null; ui.challenge = null; ui.banner = ''; tmaxFixed = defaultTmax(fixtures[ev.target.value]); commit({net: clone(fixtures[ev.target.value]), selected: fixtures[ev.target.value].edges[0].id, selectedNode: null, trace: null, tmax: null}, ''); }
    if (['r', 'c', 'k', 'limit'].includes(k)) trySetParam(k, Number(ev.target.value));
    if (k === 'node') { st = {...st, selectedNode: ev.target.value}; render(); }
    if (k === 'edge') { st = {...st, selected: ev.target.value}; render(); }
    if (k === 'fixedScale') { ui.fixedScale = ev.target.checked; render(); }
  });

  const api = {
    getState: () => clone(st),
    report: () => report(),
    snapshot: () => ui.snapshot && clone(ui.snapshot),
    ops: () => clone(ui.challenge?.ops ?? {}),
    activeChallenge: () => ui.challenge?.id ?? null,
    mode: () => ui.mode,
    /** Take over a film frame: the exact net, selected edge, trace phase and time axis on screen (not a chapter preset). */
    load(h, {returnTo = null} = {}) {
      if (!h) return;
      challengeSpec = null; ui.challenge = null;
      ui.origin = LAB_NETS.find(id => fixtures[id].title?.zh === h.net.title?.zh) ?? ui.origin;
      ui.returnTo = returnTo;
      const mm = Math.floor(h.time / 60), ss = String(Math.floor(h.time % 60)).padStart(2, '0');
      ui.banner = `${E(L.fromFilm(h.cueId, `${mm}:${ss}`, h.intermediate))}${returnTo ? ` <button type="button" class="btn small" data-a="back">${E(L.backToFilm)}</button>` : ''}`;
      tmaxFixed = h.tmax ?? defaultTmax(h.net);
      commit({net: clone(h.net), selected: h.selected ?? h.net.edges[0]?.id ?? null, selectedNode: null, trace: h.trace ?? null, tmax: h.tmax ?? null}, '');
    },
    /** Set up a lab challenge: its net and what it locks. */
    setup(ch) {
      challengeSpec = {...ch.lab, region: ch.lab.region ?? fixtures[ch.lab.net].region};
      ui.challenge = {id: ch.id, ops: {}};
      ui.origin = ch.lab.net; ui.banner = E(L.challengeBanner(text.ch[ch.id].title)); ui.mode = 'fixed';
      tmaxFixed = defaultTmax(fixtures[ch.lab.net]);
      commit({net: clone(fixtures[ch.lab.net]), selected: fixtures[ch.lab.net].edges[0].id, selectedNode: null, trace: null, tmax: null}, text.ch[ch.id].goal);
    },
    select(id) { st = {...st, selected: id}; render(); },
    move: (id, x, y) => tryMove(id, x, y),
    setLoad: (id, v) => trySetLoad(id, v),
    setParam: (k, v) => trySetParam(k, v),
    setMode(m) { ui.mode = m; render(); },
    step() { root.querySelector('[data-a="step"]').click(); },
    loadNet(id) { const el = $('net'); el.value = id; el.dispatchEvent(new Event('change', {bubbles: true})); },
    message: () => ui.message,
    save: () => ({st: clone(st), mode: ui.mode, origin: ui.origin}),
    restore(saved) { if (!saved?.st?.net) return; ui.mode = saved.mode ?? ui.mode; ui.origin = saved.origin ?? ui.origin; tmaxFixed = saved.st.tmax ?? defaultTmax(saved.st.net); commit(clone(saved.st), ''); },
  };
  render();
  return api;
}

export {fmt};
