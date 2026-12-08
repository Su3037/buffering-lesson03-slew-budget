# Verification · 验证记录

Every result below was produced by running the command shown, in the cloud work environment on 2026-12-07
(Node 22.23.5, Playwright 1.63.0 / Chromium headless shell 1243, FFmpeg 6.1.1, Python 3.13; voice in a Python 3.12
venv). Nothing was skipped unless it says so. Reports: `build/*.json` (not committed; regenerate with the commands).

## Summary

| Command | Result |
|---|---|
| `node --test tests/*.test.mjs` | **30 / 30** pass: hand goldens (example net e0 44 / e1 99 / e2 95.04, all over; unit wire 4.4; length 2 → 13.2; equality 13.2 passes only by the tolerance; loads 39.6 / 52.8; length vs load 22 / 19.8; transfer 30.8 ps), validation (negative / non-finite values, k = 0, dangling and duplicate ids never pass), length boundary 1.4713862220 by closed form **and** by bisection, waveform thresholds (τ ln 9, τ ln 2), edit explanations; grading of all 8 challenges (right answer passes, typical wrong answer fails; c4 graded from the lab net, several valid positions, changed limit / load / driver / region rejected); content parity zh/en and every number quoted in the prose; JS vs the Python reference on 300 seeded random nets (values to 1e-12, verdicts exactly) plus metamorphic checks (mirroring, limit changes never move a slew, monotonic in load and length) |
| `python3 -m pytest -q tests/` | **6 / 6** pass: the reference passes all 21 cases, the untouched starter is all TODO, the browser bundle equals the sources, hand goldens, a reversed comparison fails with the reason shown, a missing load fails with the reason shown |
| `node tests/browser.mjs` (local server under `/buffering-lesson03-slew-budget/`) | **18 / 18** pass: zh 1440, en 1024, zh 390 load with no errors and no horizontal overflow, ten sections in order; example net 44 / 99 / 95.04; fixed-limit mode refuses a limit change and requirement mode allows it without moving any slew, undo restores; a load edit explains which term changed; the equality net is labelled "by tolerance"; c4 graded from the lab net and its load is locked; c3 wrong sign explained; film frame → lab → back to the same time; language switch keeps the lab net |
| `node tests/browser-python.mjs` | **6 / 6** pass: starter TODO; a wrong slew formula fails and the waveform cards show the mismatch; reference 21 / 21 and all four cards match; traceback; infinite loop stopped by the timeout, then Python recovers; draft survives reload and language switch |
| `node scripts/check-media.mjs` | **151 / 151** pass: for each of the 8 films, codec, frame count = round(clock × 30), duration, full decode, render record and source hashes, clock hash and kind, soundtrack present and audible, every voice take in the mix, caption and chapter VTT; decoded frames vs a fresh `renderAt(t)` (PSNR ≥ 32 dB); exact frame map; slide PDFs with page numbers |

## Films

| Film | Kind | zh | en | Audio |
|---|---|---|---|---|
| 科普 story | music | 3:09.8 (5695 frames) | 3:09.8 (5695) | "We Never (Remix)", Hi Noise / 秋成 (private file, not committed) |
| 精讲 concise | voice | 3:14.6 (5837) | 2:51.7 (5151) | Qwen3-TTS serena / VoxCPM2 over the ducked original score |
| 进阶 advanced | reading | 2:50.3 (5110) | 2:50.3 (5110) | original score |
| 实验演示 lab | voice | 1:37.1 (2912) | 1:24.8 (2543) | same voices; screenshots of the real page (`scripts/record-walk.mjs`) |

## Issues found and fixed during verification

- The baseline font subsets lacked about 115 characters used here (峭, 斜, 秒 …); fonts were re-subset before any
  film or slide was rendered.
- The "length is not everything" fixture drew its two edges on top of each other; A moved to (1, 4.5) so the short
  edge is vertical and the long one horizontal (lengths 2 and 3 unchanged).
- The repair net was missing from the lab's net menu, so the menu went blank during challenge c4.
- The browser Python test could read the result of the previous run; it now resets the state before each run.

## Not done / not claimed

Byte-identical MP4 across machines; a listening review of the narration (an automatic Whisper round trip is
provided in `scripts/voice/asr_check.py`; see `docs/voice-casting.md`); rebuilding the story soundtrack from the
repository alone (the track is not committed); screen-reader testing with real assistive technology; a learner study.
Live-site checks: the `pages` workflow's `verify` job runs `tests/browser.mjs` and `tests/browser-python.mjs`
against the deployment after every push.

## Revision 2026-12-08: open-lesson wording and film polish

- Wording: films, narration, captions, slides, site text and docs now present the material as an open lesson built on the source course; the worked net/chip is "the example". Changed narration lines were re-voiced.
- Film layout: boards frame the net bounding box at a larger font; every board label goes through a greedy placer that avoids wires, nodes and other labels; panel text is 28 px.
- Lab walkthrough: recorded at 2× pixel density and zoomed per step to the part of the page being used; the Python step now runs the reference solution so the result cards are visible.
- Encoding: libx264 CRF 18.
- Checks: `npm run check:frames` reports 86 frames with 0 issues (text overlap, text below 16.5 px, text outside the board, panel overflow); `scripts/check-media.mjs` 151/151; browser and Pyodide tests pass; node unit tests and pytest pass.

## Revision 2026-12-08 (later): in-film checkpoints and Try it panel

- Each film stops at 2–3 key moments (11 per lesson) with a multiple-choice question placed at the end of the cue just before the film gives the answer. The film continues only after a correct answer; a wrong choice shows a hint. Seeking past an unanswered checkpoint returns to it. A "Pause for questions" switch turns this off.
- Beside the video, a "Try it" panel holds a small interactive model for the current question; all its numbers come from `site/js/domain.js`, the same code as the lab.
- `tests/checkpoints.test.mjs` checks every checkpoint's cue, answer index and zh/en text, and recomputes each stated answer with the domain code. `tests/browser.mjs` checks stop → wrong → right → continue, and the return to an unanswered checkpoint.
