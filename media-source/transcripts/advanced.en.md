# Advanced · Conventions and limits

Caption transcript of the silent film. Times match site/data/films/advanced.clock.en.json.

## Thresholds

### Advanced `a01` (00:00:00.000)

- The concise film gave the formula. This one asks: where does it come from, and where is it misused?

### Why 2.2 `a02` (00:00:08.200)

- Single-pole step response v(t) = 1 − e^(−t/τ), with τ = R·C.
- 10% at τ·ln(10/9), 90% at τ·ln 10; the difference is τ·ln 9 ≈ 2.197 τ.
- With other thresholds (say 20%–80%) the factor is no longer 2.2.

## Scaling and boundaries

### What doubling does `a03` (00:00:26.067)

- Double R alone: the estimate doubles. Double the total C alone: it doubles too.
- Double the length: R and the wire C change together; estimate = k·r·(c·L² + C_load·L).
- Length 1 → 4.4, length 2 → 13.2: three times, neither two nor four.

### The length boundary `a04` (00:00:46.156)

- Solve 2.2·(L² + L) = 8: L = (−1 + √(1 + 4·8/2.2)) / 2.
- L ≈ 1.4713862220: any longer and it fails.

### Equality and tolerance `a05` (00:00:56.444)

- R = 2, total C = 3: estimate 13.2, limit 13.2: a pass.
- In floating point it is 13.200000000000001: it passes only by the 1e-9 tolerance.
- So grading compares raw numbers; how many decimals are shown never changes a verdict.

## Not delay

### Transition time is not delay `a06` (00:01:15.867)

- e0: τ = 4 × 5 = 20. Transition ≈ 2.2 × 20 = 44.
- Single-pole 50% delay = ln 2 × 20 ≈ 13.9; lumped Elmore delay R·(C_wire/2 + C_load) = 12.
- One wire, three numbers, three different questions.

## Units and limits

### Units `a07` (00:01:34.289)

- The teacher's numbers are teaching units: 44 is not 44 ps.
- A physical example: 1 kΩ × 10 fF = 10 ps, so the estimate is 22 ps.
- Transfer: 0.2 kΩ/unit, 2 fF/unit, length 5, load 4 fF: 30.8 ps.

### The load convention `a08` (00:01:52.378)

- The teacher's data gives each edge one load: e0 uses S0's 1.0.
- Summing every downstream load (1.0 + 1.5 + 1.2 = 3.7) would make e0 67.76.
- That is a different model; this lesson does not swap it in silently, only marks the difference here.

### Limits of the model `a09` (00:02:12.133)

- Lumped, single pole: real wires are distributed RC, and drivers are not ideal steps.
- Zero length, zero load or an ideal wire (R = 0) give 0: model limits, not good circuits.
- The waveform here is an illustration, not a SPICE simulation.

### Summary `a10` (00:02:33.000)

- Thresholds set the factor; length changes both R and C; equality passes.
- Transition time is not delay; state the units first.
- The lab below can continue from any frame.
