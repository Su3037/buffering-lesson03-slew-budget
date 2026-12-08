# Design credits

Ideas studied on 2026-12-07 in other open EDA lessons, at pinned commits (selective review, not a ranking). Ideas only: no file, asset or
character is copied into this repository. The one MIT source (GateUltra/vlsi-course-director) inspired the render
contract inherited from the author's earlier lesson (see `NOTICE.md`).

| Source (commit) | Observed technique | Learning problem it solves here | What was built | Acceptance check | Deliberately not inherited |
|---|---|---|---|---|---|
| xingguangyaoyu/eda-CTS-lesson05 (`fe6efff`) | predict → measure → reject with evidence → diagnose → repair | Learners equate "longer" with "slower"; they need to commit to a prediction first | c1 (predict the load effect), c2 (compute), c3 (diagnose a sign error and separate repair from relaxing), c4 (repair) | `tests/grade.test.mjs` | its MMM algorithm |
| xingguangyaoyu/eda-buffering-lesson04 (`1479eab`) | constraint-based grading, several valid answers, a fresh transfer task | A single answer key rewards memorising | c4 accepts every S position in the region that passes (enumeration proves ≥ 3 exist); c8 uses new values and physical units | `repairSolutions` test; `tests/browser.mjs` c4 | candidate-site enumeration (next lesson's topic) |
| GateUltra/placement-coordinator (`a9e4fd1`) | take over the explanation, then return to the exact bookmark; state-dependent feedback | Watching is passive | "Open this frame in the lab" hands over the frame's net, selected edge, trace step and time axis; "Back to the film" restores film, voice language and time; every lab edit explains which term changed | `tests/browser.mjs` film handoff + return | its character assets and layout |
| GateUltra/vlsi-course-director (`4e21dc5`, MIT) | one pure domain, one board, semantic cue clocks, random-access rendering | Film numbers and lab numbers must never disagree | `domain.js` → `board.js` (Board + Wave) → `timeline.js`/`scene.js` draws the lab, every film frame and every slide figure; `renderAt(t)` | `scripts/check-media.mjs` | Codex-only tooling |
| FanqinZeng/eda-congestion-lesson05 (`a58cfda`) | source-semantics audit; real browser CPython; language switch that keeps state | The source module's code has a hidden load fallback and a neighbouring Elmore formula | `docs/source-audit.md`; explicit per-edge loads; Elmore shown only under its own name; Pyodide practice; language switch keeps lab net, drafts, Python draft and film position | `tests/browser.mjs`, `tests/browser-python.mjs` | its UI |
