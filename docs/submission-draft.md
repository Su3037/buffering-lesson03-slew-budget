# Draft comment for issue #55 (not posted)

> Do not post without the author's go-ahead.

---

Hi Prof. Li, here is my submission for **Buffer Insertion - Lesson 03 (slew / transition-time budget)**, module `module01-03-slew-budget`.

- **Lesson site:** https://su3037.github.io/buffering-lesson03-slew-budget/ (Chinese) · https://su3037.github.io/buffering-lesson03-slew-budget/?lang=en (English) · online Python: https://su3037.github.io/buffering-lesson03-slew-budget/#python
- **Source:** https://github.com/Su3037/buffering-lesson03-slew-budget
- **Films (each in Chinese and English, code-drawn, 1080p):** 科普 (3:10, cut to music), 精讲 (narrated), 进阶 (reading film), 实验演示 (narrated walkthrough of the real lab). Any paused frame can be opened in the lab with its exact net, selected edge and calculation step, and you can return to the same moment.
- **Lab:** drag / arrow keys / numeric coordinates, per-edge C_load, r, c and k, a fixed-limit mode and a separate "change the requirement" mode, step-through pseudocode showing the real arithmetic, a waveform with 10/50/90 % thresholds and the budget window, before/after snapshots, undo / redo, export.
- **Practice:** 8 challenges (one graded from the lab net with several valid repairs, one transfer task in physical units), a 7-question quiz with reasons, 13 slides (PDF and PPTX, with notes), and in-browser Python (`wire_rc`, `estimate_slew`, `slew_ok`, `analyse`; 21 checks) whose returned slews are drawn as waveforms and compared.

What I checked:

- On tiny_buf with r = c = 1, k = 2.2 and limit 8: e0 = 44, e1 = 99, e2 = 95.04, so all three edges are over. The lesson does not pretend the unchanged example passes.
- Each edge's C_load is stated explicitly (the far sink's load, as in `slew_driven_insert`) instead of relying on the silent 2.0 fallback. The 1e-9 tolerance is explained: for example, 2.2 · 2 · 3 = 13.200000000000001 still meets a limit of 13.2. Elmore delay is shown as a separate quantity (`docs/source-audit.md`).
- The length boundary for r = c = C_load = 1 and limit 8 is L* ≈ 1.4714, from the closed form and checked by bisection.
- 30 JS tests and 6 Python tests pass, including a JS-vs-Python check on 300 random nets; browser, in-browser Python and media checks are listed in `docs/verification.md`.

Limitations:

- This is the lumped single-pole classroom estimate, in teaching units; it ignores driver resistance, input slope and distributed effects.
- The narration is synthesised offline (Qwen3-TTS for Chinese, VoxCPM2 for English); it has not been rated in a listening test.

Thank you!
