# Outline · Buffer Insertion Lesson 03 · 转换时间预算 / Slew budget

Audience: a learner with no circuit background. Every term is introduced before it is used; deeper mathematics
(ln 9, the closed-form boundary, the single-pole waveform) is an optional layer in the advanced film and lesson 03.7–03.8.

1. **Goals** – what you can do afterwards; the problem (input, output, out of scope).
2. **Films** – 科普 story (music, 3:10), 精讲 concise (narrated), 进阶 advanced (silent reading), 实验演示 lab
   walkthrough (narrated). zh and en versions; captions, chapters, transcripts; "Open this frame in the lab".
3. **Lesson**
   1. Why transition time matters (same logic value, slow edge; why there is a limit)
   2. The quantities: edge and Manhattan length; R and C_wire; C_load and C_total; slew and the limit
   3. One edge step by step: e0 from coordinates to verdict (44, margin −36)
   4. Algorithm and pseudocode; O(E); no rounding before the verdict; per-edge C_load; validation
   5. The teacher's net: e0 44, e1 99, e2 95.04, all over at limit 8
   6. Three levers: shorter wire, smaller load (signal) vs looser limit (requirement); live table
   7. Does equal count? Closed-form length boundary L* ≈ 1.471; 13.200000000000001 and the 1e-9 tolerance
   8. Slew is not delay: τ ln 9 vs τ ln 2 vs Elmore
   9. What the model tells you, and what it does not
4. **Slides** – 13 pages, notes, PDF + PPTX.
5. **Lab** – drag / keys / numbers; per-edge load; r, c, k; fixed-limit vs change-the-requirement; step-through with
   arithmetic; waveform with thresholds and budget window; fixed time axis; snapshot before/after; undo/redo; export.
6. **Challenges** – c1 predict (loads), c2 compute (teacher net), c3 diagnose (sign error; repair vs relax),
   c4 repair (lab, locked load and limit, region, several answers), c5 length vs load, c6 equality and tolerance,
   c7 slew vs delay, c8 transfer with physical units and the approximation.
7. **Quiz** – 7 items, each with its reason.
8. **Python** – `wire_rc`, `estimate_slew`, `slew_ok`, `analyse`; 21 cases; returned slews drawn as waveforms and
   compared with the reference.
9. **Mistakes and limits.**
10. **Sources, licences, reproduction.**

Glossary (zh / en): 驱动 driver · sink 接收端 · 边 edge · 曼哈顿长度 Manhattan length · 电阻 resistance R ·
导线电容 wire capacitance C_wire · 负载电容 load capacitance C_load · 总电容 C_total · 转换时间 transition time (slew) ·
限值 limit · 余量 margin · 容差 tolerance · 单极点 single pole · 时间常数 τ · 延迟 delay · Elmore 延迟 Elmore delay.
