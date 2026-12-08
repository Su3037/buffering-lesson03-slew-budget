// End-to-end browser checks on the built site (served under the Pages subpath).
//   node tests/browser.mjs
import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import {mkdirSync, writeFileSync} from 'node:fs';
import {startServer} from '../scripts/serve.mjs';
const require = createRequire(import.meta.url);
const {chromium} = require('playwright');

const bi = process.argv.indexOf('--base');
const srv = bi > 0 ? {url: process.argv[bi + 1], close: async () => {}} : await startServer({prefix: '/buffering-lesson03-slew-budget/'});
const browser = await chromium.launch();
const results = [];
const check = async (name, fn) => { try { await fn(); results.push(['PASS', name]); } catch (e) { results.push(['FAIL', name, e.message]); } };
try {
  for (const [lang, width] of [['zh', 1440], ['en', 1024], ['zh', 390]]) {
    const page = await browser.newPage({viewport: {width, height: 900}});
    const errors = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('response', r => { if (r.status() >= 400 && !/\.mp4$/.test(r.url())) errors.push(`HTTP ${r.status()} ${r.url()}`); });
    await page.goto(`${srv.url}?lang=${lang}`);
    await page.waitForFunction(() => window.appReady || window.appError, null, {timeout: 60000});
    await check(`${lang}@${width}: loads with no errors`, async () => { assert.equal(await page.evaluate(() => window.appError ?? null), null); assert.deepEqual(errors, []); });
    await check(`${lang}@${width}: ten sections in order`, async () => {
      assert.deepEqual(await page.$$eval('main > section', s => s.map(x => x.id)), ['goals', 'films', 'lesson', 'slides', 'lab', 'challenges', 'quiz', 'python', 'mistakes', 'repro']);
    });
    await check(`${lang}@${width}: no horizontal page overflow`, async () => {
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    });
    if (width !== 1440) { await page.close(); continue; }
    await check('lab: tinybuf net slews 44 / 99 / 95.04, all over', async () => {
      const r = await page.evaluate(() => window.bufLab.report());
      assert.deepEqual(r.rows.map(x => Math.round(x.slew * 1000) / 1000), [44, 99, 95.04]); assert.equal(r.allPass, false); assert.equal(r.worst.id, 'e1');
    });
    await check('lab: fixed-limit mode refuses a limit change; requirement mode allows it without moving slew', async () => {
      await page.evaluate(() => window.bufLab.setParam('limit', 100));
      assert.equal(await page.evaluate(() => window.bufLab.getState().net.params.limit), 8);
      await page.evaluate(() => { window.bufLab.setMode('spec'); window.bufLab.setParam('limit', 100); });
      const r = await page.evaluate(() => window.bufLab.report());
      assert.equal(r.allPass, true); assert.equal(Math.round(r.byId.e0.slew), 44);
      assert.match(await page.evaluate(() => window.bufLab.message()), /要求|requirement/);
      await page.click('#lab [data-a="undo"]');
      assert.equal(await page.evaluate(() => window.bufLab.getState().net.params.limit), 8);
      await page.evaluate(() => window.bufLab.setMode('fixed'));
    });
    await check('lab: a load edit explains which term changed', async () => {
      await page.evaluate(() => window.bufLab.setLoad('e1', 3));
      assert.equal(Math.round(await page.evaluate(() => window.bufLab.report().byId.e1.slew) * 10) / 10, 118.8);
      assert.match(await page.textContent('#lab [data-k="status"]'), /负载变了|load changed/);
      await page.click('#lab [data-a="reset"]');
    });
    await check('lab: the equality net passes only by the tolerance and is marked so', async () => {
      await page.evaluate(() => window.bufLab.loadNet('equal'));
      const x = await page.evaluate(() => window.bufLab.report().rows[0]);
      assert.equal(x.pass, true); assert.equal(x.tolOnly, true);
      assert.match(await page.textContent('#lab [data-k="table"]'), /容差|tolerance/);
    });
    await check('challenge c4: graded from the lab net (move S into range)', async () => {
      await page.click('#c4 [data-a="start"]');
      assert.equal(await page.evaluate(() => window.bufLab.move('S', 3, 2.25)), true);
      await page.click('#c4 button[type="submit"]');
      assert.match(await page.textContent('#c4 [data-k="result"]'), /通过|Correct/);
    });
    await check('challenge c4: the load is locked', async () => {
      await page.evaluate(() => window.bufLab.setLoad('w', 0));
      assert.equal(await page.evaluate(() => window.bufLab.getState().net.edges[0].cload), 1);
    });
    await check('challenge c3: wrong sign explained', async () => {
      await page.fill('#c3 [name="c3-slew"]', '13.2'); await page.fill('#c3 [name="c3-margin"]', '1.2');
      await page.check('#c3 [name="c3-verdict"][value="pass"]'); await page.check('#c3 [name="c3-cause"][value="sign"]');
      await page.click('#c3 button[type="submit"]');
      assert.match(await page.textContent('#c3 [data-k="result"]'), /✗/);
    });
    await check('film checkpoint: stops at the question, resumes only after a correct answer', async () => {
      const st = await page.evaluate(async () => {
        localStorage.removeItem('buf03-ckpt');
        const P = window.bufPlayer; P.checkpoints.reset(); P.checkpoints.setEnabled(true); await P.load('concise', 'zh');
        const clock = await fetch('data/films/concise.clock.zh.json').then(r => r.json());
        const seg = clock.segments.find(s => s.id === 'k06');
        await new Promise(r => { P.video.addEventListener('seeked', r, {once: true}); P.video.currentTime = seg.start + 1; setTimeout(r, 3000); });
        await new Promise(r => setTimeout(r, 400));
        return {active: P.checkpoints.active?.id, paused: P.video.paused};
      });
      assert.deepEqual(st, {active: 'worked', paused: true});
      assert.ok(await page.isVisible('.ckpt-card'));
      assert.ok(await page.isVisible('.try-panel .try-svg'));
      const ans = await page.evaluate(() => window.bufPlayer.checkpoints.points().find(p => p.id === 'worked').answer);
      await page.click(`.ckpt [data-opt="${ans === 0 ? 1 : 0}"]`);
      assert.ok(!(await page.isVisible('.ckpt [data-ck-a="go"]')), 'no continue after a wrong answer');
      assert.match(await page.textContent('.ckpt-fb'), /还不对/);
      await page.click(`.ckpt [data-opt="${ans}"]`);
      assert.ok(await page.isVisible('.ckpt [data-ck-a="go"]'));
      await page.click('.ckpt [data-ck-a="go"]');
      await page.waitForTimeout(300);
      assert.equal(await page.evaluate(() => window.bufPlayer.checkpoints.active), null);
      // jumping past the next unanswered question returns to it
      const next = await page.evaluate(async () => {
        const P = window.bufPlayer; P.video.pause();
        await new Promise(r => { P.video.addEventListener('seeked', r, {once: true}); P.video.currentTime = P.video.duration - 2; setTimeout(r, 3000); });
        await new Promise(r => setTimeout(r, 400));
        return P.checkpoints.active?.id;
      });
      assert.equal(next, 'levers');
      await page.evaluate(() => window.bufPlayer.checkpoints.setEnabled(false));
    });
    await check('film: try this frame hands the exact frame to the lab, and back returns', async () => {
      const ok = await page.evaluate(async () => {
        const P = window.bufPlayer; await P.load('concise', 'zh');
        const clock = await fetch('data/films/concise.clock.zh.json').then(r => r.json());
        const seg = clock.segments.find(s => s.id === 'k06');
        await new Promise(r => { P.video.addEventListener('seeked', r, {once: true}); P.video.currentTime = seg.start + 1; setTimeout(r, 3000); });
        return P.current().state.cueId;
      });
      assert.equal(ok, 'k06');
      await page.click('#films [data-a="try"]');
      assert.ok(await page.isVisible('#lab [data-k="banner"]'));
      await page.click('#lab [data-a="back"]');
      await page.waitForTimeout(400);
      assert.ok(Math.abs(await page.evaluate(() => window.bufPlayer.video.currentTime) - (await page.evaluate(async () => (await fetch('data/films/concise.clock.zh.json').then(r => r.json())).segments.find(s => s.id === 'k06').start + 1))) < 0.2);
    });
    await check('language switch keeps the lab net', async () => {
      await page.evaluate(() => { window.bufLab.loadNet('lenload'); window.bufLab.move('B', 6, 2.5); });
      await page.click('.lang-switch a');
      await page.waitForFunction(() => window.appReady, null, {timeout: 60000});
      assert.equal(await page.evaluate(() => document.documentElement.lang), 'en');
      const st = await page.evaluate(() => window.bufLab.getState().net);
      assert.equal(st.nodes.find(n => n.id === 'B').x, 6);
    });
    await page.close();
  }
} finally { await browser.close(); await srv.close(); }
for (const r of results) console.log(r.join('  '));
mkdirSync('build', {recursive: true});
writeFileSync('build/browser-report.json', JSON.stringify({base: srv.url, when: new Date().toISOString(), results: results.map(([status, name, detail]) => ({status, name, detail}))}, null, 1));
if (results.some(r => r[0] === 'FAIL')) process.exit(1);
