// Record the lab walkthrough: drive the real page with Playwright and save one screenshot per step, with the
// pointer position at that moment. The film (scene "walk" in site/js/timeline.js) draws these screenshots, a
// cursor gliding between the recorded positions, and a click ring, so the walkthrough shows the actual site.
//   node scripts/record-walk.mjs            -> site/data/walk/<lang>.json + site/data/walk/<lang>-wNN-K.jpg
// Shots record only what the page really showed; nothing is painted in afterwards.
import {createRequire} from 'node:module';
import {mkdirSync, writeFileSync, readdirSync, rmSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {startServer} from './serve.mjs';

const require = createRequire(import.meta.url);
const {chromium} = require('playwright');
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const OUT = join(ROOT, 'site/data/walk');
const VIEW = {w: 1440, h: 810};
const FOCUS_MIN = 760;
const REF_PY = readFileSync(join(ROOT, 'exercises/python/reference/slew_reference.py'), 'utf8');

async function record(browser, url, lang) {
  const ctx = await browser.newContext({viewport: {width: VIEW.w, height: VIEW.h}, deviceScaleFactor: 2, reducedMotion: 'reduce', locale: lang === 'zh' ? 'zh-CN' : 'en-US'});
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(`${url}?lang=${lang}`);
  await page.waitForFunction(() => window.appReady === true || window.appError, null, {timeout: 30000});
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({content: '*{caret-color:transparent!important} .skip{display:none}'});
  const shots = {};
  let cursor = [VIEW.w / 2, VIEW.h / 2];
  const center = async sel => {
    let b = await page.locator(sel).first().boundingBox();
    if (b && (b.y + b.height > VIEW.h - 10 || b.y < 120)) { await page.evaluate(s => window.scrollBy(0, document.querySelector(s).getBoundingClientRect().top - 420), sel); await page.waitForTimeout(120); b = await page.locator(sel).first().boundingBox(); }
    if (!b) throw new Error(`no box for ${sel}`);
    const c = [b.x + b.width / 2, b.y + b.height / 2];
    if (c[0] < 0 || c[1] < 0 || c[0] > VIEW.w || c[1] > VIEW.h) throw new Error(`${sel} is off screen at ${c}`);
    return c;
  };
  const top = async (sel, offset = 132) => { await page.evaluate(([s, o]) => { const el = document.querySelector(s); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - o); }, [sel, offset]); await page.waitForTimeout(120); };
  // focus: the part of the page the film zooms into (union of the named elements and the pointer, 16:9, at least
  // FOCUS_MIN wide so the zoom stays below about 1.9x). The screenshot itself is always the whole viewport.
  const focusOf = async sels => {
    const boxes = [];
    for (const sel of sels) { const b = await page.locator(sel).first().boundingBox().catch(() => null); if (b) boxes.push(b); }
    boxes.push({x: cursor[0] - 40, y: cursor[1] - 40, width: 80, height: 80});
    let x0 = Math.max(0, Math.min(...boxes.map(b => b.x)) - 28), y0 = Math.max(0, Math.min(...boxes.map(b => b.y)) - 28);
    let x1 = Math.min(VIEW.w, Math.max(...boxes.map(b => b.x + b.width)) + 28), y1 = Math.min(VIEW.h, Math.max(...boxes.map(b => b.y + b.height)) + 28);
    let w = Math.max(FOCUS_MIN, x1 - x0, (y1 - y0) * VIEW.w / VIEW.h);
    w = Math.min(VIEW.w, w);
    const h = w * VIEW.h / VIEW.w;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const fx = Math.min(VIEW.w - w, Math.max(0, cx - w / 2)), fy = Math.min(VIEW.h - h, Math.max(0, cy - h / 2));
    return [fx, fy, w, h].map(v => Math.round(v));
  };
  const shot = async (cue, at, {click = false, focus = []} = {}) => {
    await page.waitForTimeout(150);
    (shots[cue] ??= []);
    const k = shots[cue].length;
    const name = `${lang}-${cue}-${k}.jpg`;
    await page.screenshot({path: join(OUT, name), type: 'jpeg', quality: 84});
    shots[cue].push({img: `data/walk/${name}`, at, cursor: cursor.map(v => Math.round(v)), click, focus: await focusOf(focus)});
  };
  const point = async (sel, {clickIt = true} = {}) => { cursor = await center(sel); await page.mouse.move(...cursor); if (clickIt) await page.mouse.click(...cursor); };
  const node = id => `#lab [data-node="${id}"]`;
  const side = async () => top('#lab .lab-controls', 126);

  // w01: the lab opens on the tiny_buf example net: three edges, all over the limit
  await side();
  cursor = await center('#lab .lab-total'); await page.mouse.move(...cursor);
  await shot('w01', 0, {focus: ['#lab .lab-board', '#lab .lab-total']});
  // w02: pick an edge: it lights up and its waveform is drawn
  await point('#lab [data-pick-edge="e1"]'); await shot('w02', 0.1, {click: true, focus: ['#lab .lab-board', '#lab .table-wrap']});
  cursor = await center('#lab [data-k="wave"]'); await page.mouse.move(...cursor); await shot('w02', 0.55, {focus: ['#lab [data-k="wave"]']});
  // w03: restart the trace and step through the pseudocode
  await side();
  await point('#lab [data-a="clear"]'); await shot('w03', 0.05, {click: true, focus: ['#lab .lab-code', '#lab [data-a="clear"]']});
  for (let i = 0; i < 3; i++) { await point('#lab [data-a="step"]'); await shot('w03', 0.22 + i * 0.2, {click: true, focus: ['#lab .lab-code', '#lab [data-a="step"]']}); }
  await point('#lab [data-a="all"]'); await shot('w03', 0.85, {click: true, focus: ['#lab .lab-code', '#lab [data-a="all"]']});
  // w04: drag S1 towards S0: e1 gets shorter
  const from = await center(node('S1'));
  cursor = from; await page.mouse.move(...cursor); await shot('w04', 0.06, {focus: ['#lab .lab-board']});
  await page.mouse.down();
  const s0 = await center(node('S0'));
  const to = [from[0] + (s0[0] - from[0]) * 0.5, from[1] + (s0[1] - from[1]) * 0.5];
  for (let i = 1; i <= 12; i++) { const p = [from[0] + (to[0] - from[0]) * i / 12, from[1] + (to[1] - from[1]) * i / 12]; await page.mouse.move(...p, {steps: 2}); if (i === 6) { cursor = p; await shot('w04', 0.3, {focus: ['#lab .lab-board']}); } }
  cursor = to; await page.mouse.up(); await shot('w04', 0.62, {focus: ['#lab .lab-board', '#lab .table-wrap']});
  // w05: change e1's load from 1.5 to 3
  await page.selectOption('#lab [data-k="edge"]', 'e1');
  cursor = await center('#lab [data-k="cl"]'); await page.mouse.move(...cursor); await page.mouse.click(...cursor);
  await page.fill('#lab [data-k="cl"]', '3'); await shot('w05', 0.1, {click: true, focus: ['#lab [data-k="cl"]', '#lab [data-k="edge"]', '#lab [data-a="setload"]']});
  await point('#lab [data-a="setload"]'); await shot('w05', 0.45, {click: true, focus: ['#lab [data-a="setload"]', '#lab [data-k="status"]']});
  cursor = await center('#lab [data-k="status"]'); await page.mouse.move(...cursor); await shot('w05', 0.75, {focus: ['#lab [data-k="status"]']});
  // w06: change the requirement: the limit moves, the estimates do not
  await side();
  cursor = await center('#lab input[name="lab-mode"][value="spec"]'); await page.mouse.move(...cursor);
  await page.check('#lab input[name="lab-mode"][value="spec"]'); await shot('w06', 0.06, {click: true, focus: ['#lab .lab-controls']});
  await point('#lab [data-k="limit"]'); await page.fill('#lab [data-k="limit"]', '60'); await page.press('#lab [data-k="limit"]', 'Enter');
  await page.dispatchEvent('#lab [data-k="limit"]', 'change'); await shot('w06', 0.4, {click: true, focus: ['#lab .lab-controls', '#lab .lab-total']});
  cursor = await center('#lab .lab-total'); await page.mouse.move(...cursor); await shot('w06', 0.7, {focus: ['#lab .lab-total', '#lab .table-wrap']});
  // w07: remember, change the load back, compare; then undo
  await point('#lab [data-a="snap"]'); await shot('w07', 0.06, {click: true, focus: ['#lab [data-a="snap"]', '#lab [data-a="undo"]']});
  await page.selectOption('#lab [data-k="edge"]', 'e1');
  await page.fill('#lab [data-k="cl"]', '1.5'); await point('#lab [data-a="setload"]');
  cursor = await center('#lab [data-k="compare"]'); await page.mouse.move(...cursor); await shot('w07', 0.35, {click: true, focus: ['#lab [data-k="compare"]']});
  await point('#lab [data-a="undo"]'); await shot('w07', 0.7, {click: true, focus: ['#lab [data-a="undo"]', '#lab [data-k="compare"]']});
  // w08: the repair challenge: locked load and limit, move S inside the dashed region
  await top('#c4', 140);
  await point('#c4 [data-a="start"]'); await page.waitForTimeout(200);
  await side(); await shot('w08', 0.06, {click: true, focus: ['#lab .lab-board']});
  await page.selectOption('#lab [data-k="node"]', 'S');
  await point('#lab [data-k="x"]'); await page.fill('#lab [data-k="x"]', '3');
  await point('#lab [data-k="y"]'); await page.fill('#lab [data-k="y"]', '2'); await shot('w08', 0.35, {click: true, focus: ['#lab [data-k="x"]', '#lab [data-k="y"]', '#lab [data-a="apply"]']});
  await point('#lab [data-a="apply"]'); await shot('w08', 0.65, {click: true, focus: ['#lab .lab-board', '#lab .lab-total']});
  // w09: the Python practice and its waveform picture
  // a finished solution is typed in (the reference, as a learner's correct answer would be), then tested
  await top('#python', 140);
  await page.fill('#python [data-py="editor"]', REF_PY);
  cursor = await center('#python [data-py="test"]'); await page.mouse.move(...cursor);
  await shot('w09', 0.05, {focus: ['#python [data-py="editor"]', '#python [data-py="test"]']});
  await page.evaluate(() => { document.querySelector('.python-lab').dataset.state = 'pending'; });
  await page.mouse.click(...cursor);
  await page.waitForFunction(() => ['pass', 'fail', 'incomplete', 'error'].includes(document.querySelector('.python-lab').dataset.state), null, {timeout: 180000});
  await shot('w09', 0.25, {click: true, focus: ['#python .python-summary', '#python [data-py="test"]']});
  await top('#python [data-k="pyviz"]', 200);
  cursor = await center('#python .pyviz-card'); await page.mouse.move(...cursor); await shot('w09', 0.55, {focus: ['#python [data-k="pyviz"]']});
  if (errors.length) throw new Error(`page errors while recording ${lang}: ${errors.join(' | ')}`);
  await ctx.close();
  return {viewport: VIEW, lang, shots};
}

mkdirSync(OUT, {recursive: true});
for (const f of readdirSync(OUT)) rmSync(join(OUT, f));
const srv = await startServer({prefix: '/buffering-lesson03-slew-budget/'});
const browser = await chromium.launch({args: ['--hide-scrollbars', '--font-render-hinting=none']});
try {
  for (const lang of ['zh', 'en']) {
    const data = await record(browser, srv.url, lang);
    writeFileSync(join(OUT, `${lang}.json`), JSON.stringify(data, null, 1));
    console.log(`${lang}: ${Object.values(data.shots).flat().length} shots`);
  }
} finally { await browser.close(); await srv.close(); }
