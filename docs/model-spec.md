# Model specification · 模型说明

Written before implementation and kept in sync with `site/js/domain.js` (JS, used by the page, lab, films and slides)
and `exercises/python/reference/slew_reference.py` (independent Python reference).

## Data

```text
net    = {params: {r, c, k, limit}, nodes: [{id, x, y, role}], edges: [{id, a, b, cload}], region?}
```

- `r`, `c` ≥ 0 and finite (resistance and capacitance per unit length); `k` > 0 and finite; `limit` ≥ 0 and finite.
- Node ids unique; coordinates finite. Edge ids unique; both endpoints exist; `cload` ≥ 0 and finite.
- Edge order is the order in the data and is kept in every report.
- Units are **teaching units** unless the net carries `units` (only the `transfer` fixture: kΩ/unit, fF/unit, ps).

## Per edge

```text
dx = |x_b − x_a|, dy = |y_b − y_a|, L = dx + dy
R = r·L, C_wire = c·L, C_total = C_wire + C_load
slew = k · R · C_total                       (k = 2.2 ≈ ln 9 = 2.1972…)
margin = limit − slew
pass  ⇔ slew ≤ limit + TOL,  TOL = 1e-9       tolOnly ⇔ pass ∧ slew > limit
τ = R · C_total (single-pole picture)          elmore = R · (C_wire/2 + C_load)   (a different quantity)
```

Nothing is rounded before the verdict. Display uses three decimals; grading compares numbers within 0.01.

## Net report

`rows` in edge order; `worst` = the row with the smallest margin (first one on ties); `allPass` = every row passes.
Invalid data returns `{valid: false, errors}` and no rows, so it can never pass.

## Boundaries (closed form)

- Longest passing length for fixed r, c, k, C_load: `k r (c L² + C_load L) = limit` ⇒
  `L* = (−B + √(B² + 4A·limit)) / (2A)`, A = k r c, B = k r C_load; ∞ when r = 0.
- Largest passing load for a fixed L: `limit / (k r L) − c L`.
- Waveform (drawing only): `v(t) = 1 − e^{−t/τ}`; t10 = τ ln(10/9), t50 = τ ln 2, t90 = τ ln 10; t90 − t10 = τ ln 9.

## Model limits, shown in the UI

Zero length (R = 0, slew 0), ideal wire r = 0, zero load (wire-only, grows with L²) are flagged on the selected
edge. Not modelled: driver resistance, input slope, distributed RC, crosstalk, downstream load accumulation.

## Edits

`moveNode`, `setLoad`, `setParam` are pure and refuse non-finite or negative values; `diffRows` reports, per edge,
which term changed (length, load, r/c/k, limit) and whether the signal (slew) or only the verdict changed. Changing
`limit` is a change of **requirement** and is only allowed in the lab's "change the requirement" mode.
