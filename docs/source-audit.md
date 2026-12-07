# Source audit · Buffer Insertion Lesson 03 (slew / transition-time budget)

Teacher repository: [yongfu-li/eda-learning](https://github.com/yongfu-li/eda-learning) at pinned commit
`003bcd49e3794e6cfd2680181cdbd347d673ad07` (CC BY 4.0, `courses/learn_buffering/LICENSE`). Assignment: issue #55,
module `module01-03-slew-budget`.

Files read (as untrusted reference material; nothing from them was executed in this project, and no code was copied):

| File | What it contributes |
|---|---|
| `courses/learn_buffering/module01-03-slew-budget/README.md`, `EXAMPLES.md`, `CHECKLIST.md`, `transcript.md`, `slides.md`, `quiz.json` | The learning goal ("Estimate transition time and check it against a slew limit"), the pseudocode `slew ← k × R × (C_wire + C_load); return slew ≤ slew_limit`, and "Golden: slew_limit=8 on tiny_buf" |
| `courses/learn_buffering/common/tiny_buf.json` | Chip 12 × 8, D(1, 4), S0(5, 4) load 1.0, S1(9, 2) load 1.5, S2(9, 6) load 1.2, edges e0 D–S0, e1 S0–S1, e2 S0–S2, r = c = 1, limit 8 |
| `courses/learn_buffering/common/bufutil.py` | `manhattan`, `edge_length`, `wire_rc(length, r_per, c_per) → {R, C}` |
| `courses/learn_buffering/common/solvers.py` | `estimate_slew(R, C_total, k=2.2)`, `slew_ok(slew, limit) = slew <= limit + 1e-9`, `elmore_delay(R, C_self, C_load) = R (C_self/2 + C_load)`, `slew_on_edge`, `slew_driven_insert` |
| `platform/assets/buffering-core.js` | The browser port: `estimateSlew`, `slewOk` (same `1e-9`), `slewOnEdge`, `slewDrivenInsert` |

## What the sources do, precisely

| Question | Source behaviour | This lesson |
|---|---|---|
| Length | Manhattan `|dx| + |dy|` (`bufutil.manhattan`) | Same. The board draws vertical-then-horizontal; `candidate_sites` walks horizontal-then-vertical. Drawing only; L is route-independent (metamorphic test). |
| R, C | `wire_rc`: `R = r·L`, `C = c·L` | Same |
| Slew | `k · R · (C_wire + C_load)`, k = 2.2 fixed inside `slew_on_edge` | Same formula; k is an explicit, editable parameter (default 2.2) |
| C_load per edge | `nodes[e.b].cload`, i.e. the load of the edge's far endpoint; **falls back to 2.0** (Python) / `2` (JS) if that endpoint has no `cload` | Made explicit: every edge carries its own `cload` in `fixtures/buf-fixtures.json`. No silent fallback; a missing or negative load is a validation error. No downstream sum. |
| Verdict | `slew <= limit + 1e-9` | Same predicate and tolerance; the lab and the challenges label "passes only by the tolerance" |
| Delay | `elmore_delay` is a neighbouring, **different** quantity | Shown only as "Elmore delay", never as slew (lesson 03.8, challenge c7, advanced film) |
| Golden values | Only "slew_limit=8"; no per-edge numbers | Hand-computed per edge (below) and asserted in `tests/domain.test.mjs` |

Probe of the teacher's numerical functions (from the research pack, `teacher-model-checks.json`, 2026-12-07),
reproduced by this project's independent `site/js/domain.js` and `exercises/python/reference/slew_reference.py`:

| Edge | L | R | C_wire | C_load | slew | margin @ 8 | verdict |
|---|---:|---:|---:|---:|---:|---:|---|
| e0 | 4 | 4 | 4 | 1.0 | 44 | −36 | over |
| e1 | 6 | 6 | 6 | 1.5 | 99 (float: 99.00000000000001) | −91 | over |
| e2 | 6 | 6 | 6 | 1.2 | 95.04 | −87.04 | over |

Also probed: `slew_ok(8 + 5e-10, 8)` is true (tolerance), and the positive length boundary for
r = c = C_load = 1, limit 8 is 1.4713862220183127 (closed form in `lengthBoundary`, checked by bisection in the tests).

## Things in the module that this lesson does not repeat

- `quiz.json` asks about Van Ginneken option pairs and the "primary browser lab id"; these are not about the slew
  budget, so the lesson's quiz is new (7 items, each with a reason).
- The module's README presents 44 / 99 / 95.04 without units. The lesson keeps **teaching units** and only uses
  physical units in a separate, explicit example (challenge c8: kΩ · fF = ps; advanced film: 1 kΩ × 10 fF = 10 ps,
  so 22 ps).
- `slew_driven_insert` (insert a buffer at the midpoint of every failing edge) is the next lesson's subject; it is not
  taught here.
