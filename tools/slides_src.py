"""Generate content/slides.json (Buffering Lesson 03 deck, zh + en). Figures are specs drawn by site/js/board.js
(Board for nets, Wave for one edge's waveform) from fixtures/buf-fixtures.json; no figure is hand-drawn."""
import json
from pathlib import Path

S = [
  ('title', None,
   ('转换时间预算', ['缓冲器插入 · 第 3 课 · module01-03', '边沿够快吗？', '估算、比较、解释'], '这一课讲转换时间预算：估算一段导线末端的边沿有多慢，再和限值比较。'),
   ('Slew budget', ['Buffer insertion · Lesson 3 · module01-03', 'Is the edge fast enough?', 'Estimate, compare, explain'], 'This lesson is about the slew budget: estimate how slow the edge at the end of a wire is, then compare it with a limit.')),
  ('why', {'kind': 'board', 'net': 'loads', 'labels': 'slew'},
   ('为什么要管边沿', ['导线有电阻，还要给电容充电', '陡峭的跳变到了末端变成斜坡', '斜坡太慢：功耗、噪声、延迟难预测', '所以每个接收端都有 slew 上限'], '驱动器发出的是陡峭的跳变，到了导线末端却变成了斜坡。斜坡太慢会带来功耗和噪声问题，所以要设上限。'),
   ('Why the edge matters', ['Wires have resistance and capacitance to charge', 'A sharp step arrives as a ramp', 'Too slow: power, noise, unpredictable delay', 'So every receiver has a slew limit'], 'The driver sends a sharp step, but at the end of the wire it arrives as a ramp. A slow ramp costs power and invites noise, so there is a limit.')),
  ('length', {'kind': 'board', 'net': 'tinybuf', 'labels': 'ids', 'selected': 'e0', 'trace': {'edge': 'e0', 'step': 1}, 'verdicts': False, 'showLoads': False},
   ('长度：曼哈顿距离', ['L = |dx| + |dy|', 'e0：D(1, 4) → S0(5, 4)，L = 4', '先竖后横只是画法', 'L 与走线顺序无关'], '每条边的长度用曼哈顿距离。图上的折线只是画法。'),
   ('Length: Manhattan distance', ['L = |dx| + |dy|', 'e0: D(1, 4) → S0(5, 4), L = 4', 'Vertical-then-horizontal is only a drawing', 'L does not depend on the route'], 'Each edge length is the Manhattan distance. The bent line is only how we draw it.')),
  ('rc', {'kind': 'board', 'net': 'double', 'labels': 'full', 'selected': 'w', 'trace': {'edge': 'w', 'step': 2}},
   ('R 与 C 都随长度增长', ['R = r · L', 'C_wire = c · L', 'C_total = C_wire + C_load', '导线部分随 L² 增长'], '电阻和电容都和长度成正比，所以它们的乘积随长度的平方增长。'),
   ('R and C both grow with length', ['R = r · L', 'C_wire = c · L', 'C_total = C_wire + C_load', 'The wire part grows with L²'], 'Resistance and capacitance are both proportional to length, so their product grows with the square of the length.')),
  ('slew', {'kind': 'wave', 'net': 'unit', 'tmax': 14, 'reveal': 3},
   ('slew 与余量', ['slew = k · R · C_total，k = 2.2', '10% → 90% 的时间', 'margin = limit − slew', '通过 ⇔ slew ≤ limit'], '简化估算是 k 乘 R 乘 C_total。余量是限值减 slew，负数就是超限。'),
   ('Slew and margin', ['slew = k · R · C_total, k = 2.2', 'The 10% → 90% time', 'margin = limit − slew', 'pass ⇔ slew ≤ limit'], 'The simplified estimate is k times R times C_total. The margin is the limit minus the slew; negative means over.')),
  ('worked', {'kind': 'board', 'net': 'tinybuf', 'labels': 'full', 'selected': 'e0', 'trace': {'edge': 'e0', 'step': 5}},
   ('算一条边：e0', ['L = 4；R = 4；C_wire = 4', 'C_total = 4 + 1 = 5', 'slew = 2.2 · 4 · 5 = 44', 'margin = 8 − 44 = −36：超限'], '示例线网的 e0 一步一步算：slew 44，比限值 8 大五倍多。'),
   ('One edge: e0', ['L = 4; R = 4; C_wire = 4', 'C_total = 4 + 1 = 5', 'slew = 2.2 · 4 · 5 = 44', 'margin = 8 − 44 = −36: over'], "Edge e0 of the example net, step by step: slew 44, more than five times the limit of 8.")),
  ('tinybuf', {'kind': 'board', 'net': 'tinybuf', 'labels': 'slew'},
   ('示例线网 tiny_buf', ['e0 44，e1 99，e2 95.04', '限值 8：三条都超限', '最差的是 e1', '下一课从这里开始放缓冲器'], '整张线网在限值 8 下全部超限，最差的是 e1。'),
   ('The tiny_buf example net', ['e0 44, e1 99, e2 95.04', 'Limit 8: all three over', 'The worst is e1', 'The next lesson inserts buffers from here'], 'At limit 8 the whole net is over; the worst edge is e1.')),
  ('algo', 'code',
   ('算法', ['先校验，坏数据不会通过', '每条边同样的计算，O(E)', '判定用未取整的值', 'C_load 按边给出，不累加'], '算法就是对每条边做同样的计算，先校验数据，判定时不要四舍五入。'),
   ('Algorithm', ['Validate first: bad data never passes', 'The same calculation per edge, O(E)', 'Decide on unrounded values', 'C_load is per edge, not summed'], 'The algorithm is the same calculation on every edge, after validation, without rounding before the verdict.')),
  ('levers', {'kind': 'board', 'net': 'lenload', 'labels': 'full'},
   ('三种改法', ['缩短导线：改信号，效果最强', '减小负载：改信号，线性', '放宽限值：改的是要求', '更长的线不一定更慢：22 对 19.8'], '能改的只有三类：长度、负载和限值。前两种改信号，最后一种改要求。'),
   ('Three levers', ['Shorter wire: changes the signal, strongest', 'Smaller load: changes the signal, linear', 'Looser limit: changes the requirement', 'Longer is not always slower: 22 vs 19.8'], 'Only three things can change: length, load and the limit. The first two change the signal; the last changes the requirement.')),
  ('equal', {'kind': 'wave', 'net': 'equal', 'tmax': 24, 'reveal': 3},
   ('等于限值与容差', ['slew ≤ limit：等于算通过', '2.2 · 2 · 3 = 13.200000000000001', '容差 1e-9 吸收舍入误差', '超出 1e-6 仍是超限'], '恰好等于限值算通过。浮点误差靠 1e-9 容差处理，真正的超限不受影响。'),
   ('Equality and tolerance', ['slew ≤ limit: equal passes', '2.2 · 2 · 3 = 13.200000000000001', 'A 1e-9 tolerance absorbs rounding', '1e-6 over is still over'], 'Exactly at the limit passes. Floating-point noise is absorbed by a 1e-9 tolerance; a real violation is not.')),
  ('delay', {'kind': 'wave', 'net': 'unit', 'tmax': 8, 'reveal': 1, 'delay': True},
   ('slew 不是延迟', ['slew：10% → 90%，τ · ln 9 ≈ 2.2 τ', '50% 延迟：τ · ln 2 ≈ 0.69 τ', 'Elmore：R (C_wire / 2 + C_load)', '长 1 的线：4.4、1.386、1.5'], 'slew 量边沿的斜度，延迟量过半的时间。同一段线，三个数回答三个问题。'),
   ('Slew is not delay', ['Slew: 10% → 90%, τ · ln 9 ≈ 2.2 τ', '50% delay: τ · ln 2 ≈ 0.69 τ', 'Elmore: R (C_wire / 2 + C_load)', 'Length-1 wire: 4.4, 1.386, 1.5'], 'Slew measures steepness; delay measures the half-way time. For one wire, three numbers answer three questions.')),
  ('units', {'kind': 'board', 'net': 'transfer', 'labels': 'full'},
   ('写清单位', ['r 0.2 kΩ，c 2 fF（每单位长度）', 'L 5：R 1 kΩ，C_total 14 fF', 'slew 30.8 ps > 30 ps：超限', 'kΩ · fF = ps'], '换成物理单位，公式不变：1 千欧乘 1 飞法是 1 皮秒。'),
   ('Write the units', ['r 0.2 kΩ, c 2 fF per unit length', 'L 5: R 1 kΩ, C_total 14 fF', 'slew 30.8 ps > 30 ps: over', 'kΩ · fF = ps'], 'With physical units the formula is the same: one kilo-ohm times one femtofarad is one picosecond.')),
  ('next', {'kind': 'board', 'net': 'repair', 'labels': 'slew', 'region': True},
   ('练习', ['实验台：限值固定与更改要求分开', '八个挑战：预测、计算、诊断、修复、迁移', 'Python：wire_rc、estimate_slew、slew_ok、analyse'], '最后到实验台、挑战和 Python 练习里，自己动手做一遍。'),
   ('Practice', ['Lab: fixed limit and changed requirement are kept apart', 'Eight challenges: predict, compute, diagnose, repair, transfer', 'Python: wire_rc, estimate_slew, slew_ok, analyse'], 'Finally, work it yourself in the lab, the challenges and the Python practice.')),
]
out = {'note': 'Slide source, generated by tools/slides_src.py. Figures are specs drawn by site/js/board.js from fixtures/buf-fixtures.json; no figure is hand-drawn.', 'slides': []}
for sid, fig, zh, en in S:
    d = {'id': sid, 'fig': None if fig in (None, 'code') else fig}
    if fig == 'code':
        d['code'] = True
    for k, (title, bullets, notes) in (('zh', zh), ('en', en)):
        d[k] = {'title': title, 'bullets': bullets, 'notes': notes}
    out['slides'].append(d)
Path(__file__).resolve().parents[1].joinpath('content/slides.json').write_text(json.dumps(out, ensure_ascii=False, indent=1) + '\n')
print(len(out['slides']), 'slides')
