# Lab walkthrough · The slew lab

Narration transcript (matches the voice-over). Times match site/data/films/lab.clock.en.json.

## The lab

### Open the lab `w01` (00:00:00.000)

- This is the lab. On the left, the teacher's small net; on the right, every edge's length, resistance, capacitance, estimate and margin.

### Select an edge `w02` (00:00:11.150)

- Click an edge: it lights up, and below it the waveform, the 10% and 90% thresholds and the limit are drawn.

### Step through `w03` (00:00:19.900)

- Press Step and the pseudocode advances: measure, compute R and C, add the load, estimate, compare.

## Changing the signal

### Drag a sink `w04` (00:00:28.750)

- Drag S1 towards S0: e1 gets shorter, R and C both drop, and its estimate falls at once.

### Change a load `w05` (00:00:37.600)

- Change e1's load: the wire is the same, the load is larger, so the total capacitance and the transition time grow, and the note says so.

## Changing the requirement

### Change the requirement `w06` (00:00:48.350)

- Switch to Change-the-requirement mode and raise the limit: the verdict may turn to pass, but the estimate does not move.

### Before and after `w07` (00:00:56.800)

- Remember the current state, change something, and the table shows before and after side by side; you can also undo.

## Challenges

### Repair a wire `w08` (00:01:04.650)

- The repair challenge locks the load and the limit and lets you move S only inside an allowed region; every position that meets the limit counts.

### Online Python `w09` (00:01:14.100)

- Finally, online Python: the estimates your functions return are drawn as a small waveform and compared with the reference.
