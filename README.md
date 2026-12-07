# Buffer Insertion Lesson 03 · 转换时间预算 · Slew budget

**Live site:** <https://su3037.github.io/buffering-lesson03-slew-budget/> · English: <https://su3037.github.io/buffering-lesson03-slew-budget/?lang=en> · Python: <https://su3037.github.io/buffering-lesson03-slew-budget/#python>

A self-contained teaching module for the **slew (transition-time) budget**: module `module01-03-slew-budget` of
[yongfu-li/eda-learning](https://github.com/yongfu-li/eda-learning) (issue #55), in the author's course house style.
Two wires may deliver the same logical value; does the receiving input see a fast enough edge? The lesson teaches
how to estimate that edge from the wire and its load, compare it with a limit, and explain the margin.

一个关于**转换时间（slew）预算**的完整教学模块，沿用作者课程的统一风格。同一套 JS 模型、同一个 SVG 线网与波形绘图代码，同时画出网页讲义、实验台、四部影片的每一帧和课件的每一张图。

## What is in it · 内容

| Part | Where |
|---|---|
| Lesson page (Chinese first, full English edition), ten numbered sections: goals, films, lesson, slides, lab, challenges, quiz, Python, mistakes, sources | `site/index.html`, text in `site/js/content.js` |
| Four code-drawn films, each in zh and en: 科普 (cut to the author's music), 精讲 (narrated), 进阶 (silent reading film), 实验演示 (narrated walkthrough of the real page); captions, chapters, transcripts; "Open this frame in the lab" and "Back to the film" | `site/media/`, `site/js/player.js`, `media-source/transcripts/` |
| Lab: drag / arrow-key / numeric node moves, per-edge C_load, r / c / k, fixed-limit mode vs "change the requirement" mode, step-through pseudocode with the real arithmetic, waveform with 10 / 50 / 90 % thresholds and the budget window, before/after snapshot, undo/redo, export | `site/js/lab.js` |
| 8 graded challenges (predict, compute, diagnose, repair with several valid answers, length vs load, equality and tolerance, slew vs delay, physical-unit transfer) and a 7-question quiz | `site/js/grade.js` |
| Slides: 13 pages, PDF + editable PPTX with notes, zh and en | `site/slides/` |
| Online Python (self-hosted Pyodide): `wire_rc`, `estimate_slew`, `slew_ok`, `analyse`; 21 cases; the slews your code returns are drawn as waveforms and compared with the reference | `exercises/python/`, `site/python-lab/` |

The model taught: L = |dx| + |dy|, R = r·L, C_wire = c·L, C_total = C_wire + C_load, **slew = k·R·C_total**
(k = 2.2 ≈ ln 9), margin = limit − slew, **pass ⇔ slew ≤ limit + 1e-9**. C_load is given per edge. The teacher's
tiny_buf at limit 8: e0 44, e1 99, e2 95.04, all over. Elmore delay R·(C_wire/2 + C_load) is shown as a different
quantity. Units are teaching units except in one explicit physical example (kΩ · fF = ps).

## Quick start

```bash
npm ci
npm test                              # unit tests: JS + Python (pytest)
node scripts/serve.mjs 8800           # http://localhost:8800/buffering-lesson03-slew-budget/
node tests/browser.mjs                # end-to-end page tests
node tests/browser-python.mjs         # real in-browser Python
```

Full rebuild (data, clocks, captions, slides, Python bundle) and film rendering: `docs/REPRODUCIBILITY.md`.

## Architecture

`domain.js` (validate, per-edge RC and slew, boundaries, edits with explanations) → `board.js` (one SVG net drawing
and one waveform drawing) → `timeline.js` + `scene.js` (film state at time t) → `render.html` (`renderAt(t)`, frame i
at t = i / 30) → `scripts/render.mjs` (Playwright + FFmpeg). The lab, the lesson figures and the slide figures call
the same `Board()` / `Wave()`; the films hand the exact frame state to the lab through `labHandoff`.

## Documentation

`docs/source-audit.md` · `docs/model-spec.md` · `docs/style-lock.md` · `docs/peer-adoption.md` · `docs/outline.md` ·
`docs/REPRODUCIBILITY.md` · `docs/verification.md` · `docs/handoff-state.md` · `docs/submission-draft.md` ·
`docs/voice-casting.md`

## Licence and credits

Code: MIT (`LICENSE`). Lesson content (text, captions, films, slides, figures): CC BY 4.0 (`LICENSE-CONTENT.md`).
Adapted from yongfu-li/eda-learning (CC BY 4.0, commit `003bcd4`) with modifications listed in
`docs/source-audit.md`. Fonts SIL OFL 1.1; Pyodide MPL-2.0; narration Qwen3-TTS and VoxCPM2 (Apache-2.0). The
story film's music, "We Never (Remix)" by Hi Noise / 秋成, is used by the owner, credited, not covered by CC BY and
not in the repository. Third-party details: `THIRD_PARTY_NOTICES.md`, `NOTICE.md`.
