# Concise · The slew budget

Narration transcript (matches the voice-over). Times match site/data/films/concise.clock.en.json.

## The problem

### Opening `k01` (00:00:00.000)

- This lesson: estimate the transition time at the end of a wire, then compare it with a limit.
- Two wires may deliver the same zeros and ones, but the receiver also asks: is the edge fast enough?

### What transition time is `k02` (00:00:14.200)

- The input is a sharp step; the voltage at the end of the wire climbs slowly.
- The time to rise from 10% to 90% is the transition time, also called slew.
- It is not delay: delay asks when the signal passes half way.

## R and C

### Length, resistance, capacitance `k03` (00:00:31.750)

- First the length: horizontal plus vertical distance, the Manhattan length.
- Resistance R is resistance per unit times length; wire capacitance is capacitance per unit times length.
- The far end also drives a load capacitance; the total capacitance is the sum.

### The formula `k04` (00:00:50.500)

- The estimate is 2.2 times R times the total capacitance.
- 2.2 is about ln 9: an ideal single-pole circuit takes exactly ln 9 times RC from 10% to 90%.
- This is a classroom simplification, in teaching units, not calibrated picoseconds.

## One example

### Working e0 `k05` (00:01:09.850)

- The teacher's example: D at (1, 4), S0 at (5, 4); the length is 4.
- R is 4, wire capacitance is 4, plus a load of 1, so the total is 5.
- 2.2 times 4 times 5 is 44.

### All three wires fail `k06` (00:01:29.500)

- The limit is 8. e0 is 44, e1 is 99, e2 is 95.04.
- The margin is the limit minus the estimate: minus 36, minus 91, minus 87.04.
- All three fail. We do not pretend the unchanged example passes.

## The budget

### Change the signal, or the requirement `k07` (00:01:51.750)

- To make the edge faster, shorten the wire or lighten the load: that changes the signal.
- Raising the limit also turns the verdict into a pass, but the signal is unchanged; only the requirement moved.
- When the length doubles, both R and C change: the estimate is not simply doubled.

### Pseudocode and the boundary `k08` (00:02:11.900)

- For each edge: measure, compute R and C, add the load, estimate, compare, report the margin.
- With a load of 1 and a limit of 8, a wire passes only up to a length of about 1.47.
- Exactly equal counts as a pass; the teacher's code also allows an error of ten to the minus nine.

## Summary

### Summary `k09` (00:02:32.950)

- Keep three things apart: the estimate, the limit and the margin.
- The estimate suits a single-pole, lumped wire; real circuits need finer models.
- Next, in the lab, drag a sink, change a load, and watch the transition time change.
