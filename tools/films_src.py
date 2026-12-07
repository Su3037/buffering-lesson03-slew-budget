"""Source of content/films/*.json (kept as Python for readable bilingual lines). Run: python3 tools/films_src.py

Buffer Insertion Lesson 03 - slew / transition budget. Four films:
  story     popular-science film cut to the author's music (cue times are the track's phrase starts)
  concise   narrated core explanation (one voice take per line, measured clock per language)
  advanced  silent reading film over the original score: thresholds, scaling, tolerance, delay vs slew, units, limits
  lab       narrated walkthrough of the real page (recorded screenshots)
"""
import json
from pathlib import Path


def L(zh, en, hold=None, sz=None, se=None):
    d = {"zh": zh, "en": en}
    if hold is not None: d["hold"] = hold
    if sz: d["speak_zh"] = sz
    if se: d["speak_en"] = se
    return d


def C(id, scene, chapter, layout, tzh, ten, lines, at=None):
    d = {"id": id, "scene": scene, "chapter": chapter, "layout": layout, "title": {"zh": tzh, "en": ten}, "lines": lines}
    if at is not None: d["at"] = at
    return d


story = {"id": "story", "kind": "music", "music": "wenever",
 "title": {"zh": "科普 · 边沿够快吗", "en": "Popular science · Is the edge fast enough?"},
 "chapters": {"00": {"zh": "边沿", "en": "The edge"}, "01": {"zh": "一 · 量一量", "en": "I · Measure"}, "02": {"zh": "二 · 和限值比", "en": "II · Against the limit"},
              "03": {"zh": "三 · 怎样变快", "en": "III · Making it faster"}, "04": {"zh": "四 · 边界", "en": "IV · Edges of the rule"}, "05": {"zh": "五 · 在芯片上", "en": "V · On a chip"}},
 "cues": [
  C("s01", "edge_story", "00", "wave", "一个边沿", "One edge", [L("信号从 0 跳到 1，看起来只要一瞬间。", "A signal jumps from 0 to 1, seemingly at once.", 3.5), L("可到了导线另一头，它要慢慢爬上去。", "At the far end of the wire, it climbs slowly.", 3.5)], 0.0),
  C("s02", "wire_story", "00", "board", "一根导线", "One wire", [L("因为导线有电阻，也有电容。", "Because a wire has resistance and capacitance.", 3)], 10.75),
  C("s03", "loads_story", "01", "split", "两根线", "Two wires", [L("两根一样长的线，谁的边沿更慢？", "Two wires of equal length: whose edge is slower?", 3), L("接的负载更重的那根。", "The one driving the heavier load.", 3), L("接收端要的，是够快的边沿。", "The receiver needs an edge that is fast enough.", 3)], 17.41),
  C("s04", "title_story", "01", "title", "转换时间", "Transition time", [L("", "", 6.0)], 32.03),
  C("s05", "measure_story", "01", "board", "量一量", "Measure", [L("量一量：D 到 S0，长 4。", "Measure: D to S0, length 4.", 2.5), L("R = 4，C = 4 + 负载 1。", "R = 4, C = 4 + load 1.", 2.5)], 40.6),
  C("s06", "formula_story", "01", "board", "公式", "The formula", [L("2.2 × 4 × 5 = 44。", "2.2 × 4 × 5 = 44.", 3)], 49.06),
  C("s07", "threshold_story", "02", "wave", "10% 到 90%", "10% to 90%", [L("从 10% 爬到 90%，这段时间叫转换时间。", "Rising from 10% to 90%: that time is the transition time.", 4), L("2.2 来自 ln 9。", "The 2.2 comes from ln 9.", 3), L("", "", 0.5)], 53.3),
  C("s08", "budget_story", "02", "wave", "限值", "The limit", [L("限值 8：44 远远超出。", "Limit 8: 44 is far over.", 3)], 63.15),
  C("s09", "teacher_story", "02", "split", "老师的三段线", "The teacher's three wires", [L("老师的三段线：44、99、95.04。", "The teacher's three wires: 44, 99, 95.04.", 2.5), L("全部超限。", "All over the limit.", 3), L("差多少？看 margin。", "By how much? Read the margin.", 3)], 68.2),
  C("s10", "levers_story", "03", "split", "怎样变快", "How to be faster", [L("想变快：线短一点，负载轻一点。", "To be faster: a shorter wire, a lighter load.", 2.5), L("放宽限值？那只是改了要求。", "Relax the limit? That only changes the requirement.", 3), L("信号一点也没变快。", "The signal is not one bit faster.", 3.5)], 80.16),
  C("s11", "boundary_story", "04", "split", "长度的边界", "The length boundary", [L("长度过了约 1.47，就超出 8。", "Past about 1.47 in length, it exceeds 8.", 3)], 97.19),
  C("s12", "equal_story", "04", "wave", "恰好等于", "Exactly equal", [L("恰好等于限值，算通过。", "Exactly at the limit counts as a pass.", 3.5), L("代码里还有 1e-9 的容差。", "The code also allows a 1e-9 tolerance.", 4.5), L("判分用原始数字，不用显示的数字。", "Grade the raw number, not the displayed one.", 3.5)], 102.5),
  C("s13", "delay_story", "04", "wave", "不是延迟", "Not a delay", [L("转换时间不是延迟：延迟问的是何时过半。", "Transition time is not delay: delay asks when it passes half way.", 4), L("同一根线，两个不同的问题。", "One wire, two different questions.", 4), L("", "", 0.5)], 119.27),
  C("s14", "chip_story", "05", "split", "在芯片上", "On a chip", [L("真实芯片上，成千上万根线都要这样检查。", "On a real chip, many thousands of wires are checked this way.", 2.5), L("超了，就缩短、减负载，或插缓冲器。", "If over: shorten, lighten the load, or insert a buffer.", 3.5), L("插在哪里，是后面几课的事。", "Where to insert is for later lessons.", 3.5), L("这个模型很简单：单极点、集总的 RC。", "This model is simple: one pole, lumped RC.", 3.5), L("这一课只做一件事：估算，再和限值比较。", "This lesson does one thing: estimate, then compare with the limit.", 4), L("边沿够快吗？算一算就知道。", "Is the edge fast enough? Work it out.", 4)], 134.16),
  C("s15", "end_story", "05", "title", "去实验台", "To the lab", [L("去实验台，拖一拖 sink 试试。", "Go to the lab and drag a sink yourself.", 3.5), L("音乐：We Never (Remix)（若如初见）· Hi Noise / 秋成", "Music: We Never (Remix) · Hi Noise / Qiucheng", 4)], 170.6),
 ]}

concise = {"id": "concise", "kind": "voice",
 "title": {"zh": "精讲 · 转换时间预算", "en": "Concise · The slew budget"},
 "chapters": {"01": {"zh": "问题", "en": "The problem"}, "02": {"zh": "电阻与电容", "en": "R and C"}, "03": {"zh": "一个例子", "en": "One example"},
              "04": {"zh": "预算", "en": "The budget"}, "05": {"zh": "小结", "en": "Summary"}},
 "cues": [
  C("k01", "title", "01", "title", "开场", "Opening", [
    L("这一讲：估算一根导线末端的转换时间，再和限值比较。", "This lesson: estimate the transition time at the end of a wire, then compare it with a limit.", 3),
    L("两根线可以送到同样的 0 和 1，但接收端还要问：边沿够不够快？", "Two wires may deliver the same zeros and ones, but the receiver also asks: is the edge fast enough?", 3)]),
  C("k02", "edge", "01", "wave", "什么是转换时间", "What transition time is", [
    L("输入是一个陡峭的跳变；导线末端的电压却要慢慢爬上去。", "The input is a sharp step; the voltage at the end of the wire climbs slowly.", 3),
    L("从 10% 爬到 90% 所用的时间，叫转换时间，也叫 slew。", "The time to rise from 10% to 90% is the transition time, also called slew.", 3),
    L("它不是延迟：延迟问的是信号什么时候过半。", "It is not delay: delay asks when the signal passes half way.", 3)]),
  C("k03", "rc", "02", "board", "长度、电阻、电容", "Length, resistance, capacitance", [
    L("先量长度：横向距离加纵向距离，叫曼哈顿长度。", "First the length: horizontal plus vertical distance, the Manhattan length.", 3),
    L("电阻 R 等于每单位电阻乘长度；导线电容也等于每单位电容乘长度。", "Resistance R is resistance per unit times length; wire capacitance is capacitance per unit times length.", 3),
    L("末端还接着一个负载电容，总电容是两者相加。", "The far end also drives a load capacitance; the total capacitance is the sum.", 3)]),
  C("k04", "formula", "02", "wave", "公式", "The formula", [
    L("估算值等于 2.2 乘 R 乘总电容。", "The estimate is 2.2 times R times the total capacitance.", 3),
    L("2.2 约等于 ln 9：理想单极点电路从 10% 到 90% 恰好是 ln 9 倍的 RC。", "2.2 is about ln 9: an ideal single-pole circuit takes exactly ln 9 times RC from 10% to 90%.", 3),
    L("这是课堂上的简化模型，单位是教学单位，不是校准过的皮秒。", "This is a classroom simplification, in teaching units, not calibrated picoseconds.", 3)]),
  C("k05", "worked", "03", "board", "算一遍 e0", "Working e0", [
    L("老师的例子：D 在 (1, 4)，S0 在 (5, 4)，长度是 4。", "The teacher's example: D at (1, 4), S0 at (5, 4); the length is 4.", 3),
    L("R 等于 4，导线电容等于 4，再加负载 1，总电容是 5。", "R is 4, wire capacitance is 4, plus a load of 1, so the total is 5.", 3),
    L("2.2 乘 4 乘 5，等于 44。", "2.2 times 4 times 5 is 44.", 3)]),
  C("k06", "teacher", "03", "split", "三段线都超限", "All three wires fail", [
    L("限值是 8。e0 是 44，e1 是 99，e2 是 95.04。", "The limit is 8. e0 is 44, e1 is 99, e2 is 95.04.", 3),
    L("余量等于限值减估算值：负三十六、负九十一、负八十七点零四。", "The margin is the limit minus the estimate: minus 36, minus 91, minus 87.04.", 3, "余量等于限值减估算值：负三十六、负九十一、负八十七点零四。", "The margin is the limit minus the estimate: minus thirty-six, minus ninety-one, minus eighty-seven point zero four."),
    L("三段全部超限。不能假装原样的例子会通过。", "All three fail. We do not pretend the unchanged example passes.", 3)]),
  C("k07", "levers", "04", "split", "改信号，还是改要求", "Change the signal, or the requirement", [
    L("要让边沿变快，可以缩短导线，或者减轻负载：这改变的是信号。", "To make the edge faster, shorten the wire or lighten the load: that changes the signal.", 3),
    L("把限值调高也能让结论变成通过，但信号一点没变，改的只是要求。", "Raising the limit also turns the verdict into a pass, but the signal is unchanged; only the requirement moved.", 3),
    L("长度翻倍时，电阻和电容都变：估算值不是简单的两倍。", "When the length doubles, both R and C change: the estimate is not simply doubled.", 3)]),
  C("k08", "pseudo", "04", "split", "伪代码与边界", "Pseudocode and the boundary", [
    L("每条边：量长度，算 R 和 C，加负载，估算，和限值比较，给出余量。", "For each edge: measure, compute R and C, add the load, estimate, compare, report the margin.", 3),
    L("当负载为 1、限值为 8 时，长度大约到 1.47 为止才能通过。", "With a load of 1 and a limit of 8, a wire passes only up to a length of about 1.47.", 3),
    L("恰好相等算通过；老师的代码还允许 10 的负 9 次方的误差。", "Exactly equal counts as a pass; the teacher's code also allows an error of ten to the minus nine.", 3)]),
  C("k09", "takeaway", "05", "summary", "小结", "Summary", [
    L("先分清三样东西：估算值、限值、余量。", "Keep three things apart: the estimate, the limit and the margin.", 3),
    L("这个估算只适合单极点、集总的导线；真实电路要用更细的模型。", "The estimate suits a single-pole, lumped wire; real circuits need finer models.", 3),
    L("接下来到实验台，拖动 sink，改负载，看转换时间怎样变化。", "Next, in the lab, drag a sink, change a load, and watch the transition time change.", 3)]),
 ]}

advanced = {"id": "advanced", "kind": "reading",
 "title": {"zh": "进阶 · 约定与边界", "en": "Advanced · Conventions and limits"},
 "chapters": {"01": {"zh": "阈值", "en": "Thresholds"}, "02": {"zh": "缩放与边界", "en": "Scaling and boundaries"}, "03": {"zh": "不是延迟", "en": "Not delay"}, "04": {"zh": "单位与局限", "en": "Units and limits"}},
 "cues": [
  C("a01", "title", "01", "title", "进阶", "Advanced", [L("精讲片给出了公式。这一片问：它从哪里来，在哪里会用错？", "The concise film gave the formula. This one asks: where does it come from, and where is it misused?", 4)]),
  C("a02", "thresholds", "01", "wave", "为什么是 2.2", "Why 2.2", [L("单极点阶跃响应 v(t) = 1 − e^(−t/τ)，τ = R·C。", "Single-pole step response v(t) = 1 − e^(−t/τ), with τ = R·C.", 4.5), L("到 10% 用 τ·ln(10/9)，到 90% 用 τ·ln 10；相减得 τ·ln 9 ≈ 2.197 τ。", "10% at τ·ln(10/9), 90% at τ·ln 10; the difference is τ·ln 9 ≈ 2.197 τ.", 5), L("换了阈值（例如 20%–80%），系数就不是 2.2。", "With other thresholds (say 20%–80%) the factor is no longer 2.2.", 4)]),
  C("a03", "scaling", "02", "split", "翻倍会怎样", "What doubling does", [L("只把 R 翻倍：估算翻倍。只把总电容翻倍：估算也翻倍。", "Double R alone: the estimate doubles. Double the total C alone: it doubles too.", 4.5), L("把长度翻倍：R 和导线电容一起变，估算 = k·r·(c·L² + C_load·L)。", "Double the length: R and the wire C change together; estimate = k·r·(c·L² + C_load·L).", 5), L("长 1 → 4.4，长 2 → 13.2：是 3 倍，既不是 2 倍也不是 4 倍。", "Length 1 → 4.4, length 2 → 13.2: three times, neither two nor four.", 4.5)]),
  C("a04", "boundary", "02", "split", "长度边界", "The length boundary", [L("解 2.2·(L² + L) = 8：L = (−1 + √(1 + 4·8/2.2)) / 2。", "Solve 2.2·(L² + L) = 8: L = (−1 + √(1 + 4·8/2.2)) / 2.", 5), L("L ≈ 1.4713862220：再长一点就超限。", "L ≈ 1.4713862220: any longer and it fails.", 4)]),
  C("a05", "tolerance", "02", "split", "等号与容差", "Equality and tolerance", [L("R = 2、总电容 3：估算 13.2，限值 13.2，算通过。", "R = 2, total C = 3: estimate 13.2, limit 13.2: a pass.", 4.5), L("浮点结果其实是 13.200000000000001：只靠 1e-9 的容差通过。", "In floating point it is 13.200000000000001: it passes only by the 1e-9 tolerance.", 5), L("所以判分比较原始数字，显示保留几位小数不影响结论。", "So grading compares raw numbers; how many decimals are shown never changes a verdict.", 4.5)]),
  C("a06", "delay", "03", "wave", "转换时间不是延迟", "Transition time is not delay", [L("e0：τ = 4 × 5 = 20。转换时间 ≈ 2.2 × 20 = 44。", "e0: τ = 4 × 5 = 20. Transition ≈ 2.2 × 20 = 44.", 4.5), L("单极点 50% 延迟 = ln 2 × 20 ≈ 13.9；集总 Elmore 延迟 R·(C_wire/2 + C_load) = 12。", "Single-pole 50% delay = ln 2 × 20 ≈ 13.9; lumped Elmore delay R·(C_wire/2 + C_load) = 12.", 5.5), L("同一根线，三个数，回答的是不同的问题。", "One wire, three numbers, three different questions.", 4)]),
  C("a07", "units", "04", "split", "单位", "Units", [L("老师的数字是教学单位：44 不能直接写成 44 ps。", "The teacher's numbers are teaching units: 44 is not 44 ps.", 4.5), L("物理例子：1 kΩ × 10 fF = 10 ps，所以估算 = 22 ps。", "A physical example: 1 kΩ × 10 fF = 10 ps, so the estimate is 22 ps.", 4.5), L("迁移题：0.2 kΩ/单位、2 fF/单位，长 5，负载 4 fF：30.8 ps。", "Transfer: 0.2 kΩ/unit, 2 fF/unit, length 5, load 4 fF: 30.8 ps.", 4.5)]),
  C("a08", "loadconv", "04", "split", "负载的约定", "The load convention", [L("老师的数据给每条边一个负载：e0 用 S0 的 1.0。", "The teacher's data gives each edge one load: e0 uses S0's 1.0.", 4.5), L("若把下游所有负载加起来（1.0 + 1.5 + 1.2 = 3.7），e0 会变成 67.76。", "Summing every downstream load (1.0 + 1.5 + 1.2 = 3.7) would make e0 67.76.", 5), L("那是另一个模型，本课不悄悄替换，只在这里标出差别。", "That is a different model; this lesson does not swap it in silently, only marks the difference here.", 4.5)]),
  C("a09", "limits", "04", "board", "模型的局限", "Limits of the model", [L("集总、单极点：真实导线是分布的 RC，驱动器也不是理想阶跃。", "Lumped, single pole: real wires are distributed RC, and drivers are not ideal steps.", 4.5), L("零长度、零负载、理想导线（R = 0）都给出 0：那是模型的边界，不是好电路。", "Zero length, zero load or an ideal wire (R = 0) give 0: model limits, not good circuits.", 5), L("这里的波形是示意图，不是 SPICE 仿真。", "The waveform here is an illustration, not a SPICE simulation.", 4)]),
  C("a10", "takeaway", "04", "summary", "小结", "Summary", [L("阈值决定系数；长度同时改变 R 和 C；等号算通过。", "Thresholds set the factor; length changes both R and C; equality passes.", 4), L("转换时间不是延迟；单位要先说清。", "Transition time is not delay; state the units first.", 3.5), L("下面的实验台可以从任意一帧接着操作。", "The lab below can continue from any frame.", 3)]),
 ]}


def W(id, ch, tzh, ten, zh, en, hold, sz=None, se=None):
    return {"id": id, "chapter": ch, "title": {"zh": tzh, "en": ten}, "lines": [L(zh, en, hold, sz, se)], "scene": "walk"}


lab = {"id": "lab", "kind": "voice",
 "title": {"zh": "实验演示 · 转换时间实验台", "en": "Lab walkthrough · The slew lab"},
 "chapters": {"01": {"zh": "实验台", "en": "The lab"}, "02": {"zh": "改信号", "en": "Changing the signal"}, "03": {"zh": "改要求", "en": "Changing the requirement"}, "04": {"zh": "挑战", "en": "Challenges"}},
 "cues": [
  W("w01", "01", "打开实验台", "Open the lab", "这是实验台。左边是老师的小网络，右边是每条边的长度、电阻、电容、估算值和余量。", "This is the lab. On the left, the teacher's small net; on the right, every edge's length, resistance, capacitance, estimate and margin.", 3),
  W("w02", "01", "选一条边", "Select an edge", "点一条边，它会高亮，下面画出它的波形、10% 和 90% 两条阈值，以及限值。", "Click an edge: it lights up, and below it the waveform, the 10% and 90% thresholds and the limit are drawn.", 3),
  W("w03", "01", "逐步计算", "Step through", "按“单步计算”，伪代码一行一行走：量长度，算 R 和 C，加负载，估算，比较。", "Press Step and the pseudocode advances: measure, compute R and C, add the load, estimate, compare.", 4),
  W("w04", "02", "拖动 sink", "Drag a sink", "把 S1 拖近 S0：e1 变短，电阻和电容一起变小，它的估算值马上下降。", "Drag S1 towards S0: e1 gets shorter, R and C both drop, and its estimate falls at once.", 4),
  W("w05", "02", "改负载", "Change a load", "改 e1 的负载：导线没变，负载变大，总电容和转换时间都变大，说明里写得清清楚楚。", "Change e1's load: the wire is the same, the load is larger, so the total capacitance and the transition time grow, and the note says so.", 4),
  W("w06", "03", "改要求", "Change the requirement", "切到“更改要求”模式再调高限值：结论可能变成通过，但估算值一点没变。", "Switch to Change-the-requirement mode and raise the limit: the verdict may turn to pass, but the estimate does not move.", 4),
  W("w07", "03", "比较前后", "Before and after", "记下当前状态，再改一次，表格会并排给出前后两组数字；也可以撤销。", "Remember the current state, change something, and the table shows before and after side by side; you can also undo.", 3.5),
  W("w08", "04", "修一段线", "Repair a wire", "挑战里的修复题会锁定负载和限值，只让你在允许的区域里移动 S，任何满足条件的位置都算对。", "The repair challenge locks the load and the limit and lets you move S only inside an allowed region; every position that meets the limit counts.", 4),
  W("w09", "04", "在线 Python", "Online Python", "最后是在线 Python：你写的函数算出的估算值，会画成下面的小波形，并和参考值比较。", "Finally, online Python: the estimates your functions return are drawn as a small waveform and compared with the reference.", 4),
 ]}

out = Path(__file__).resolve().parents[1] / "content" / "films"
out.mkdir(parents=True, exist_ok=True)
for f in (story, concise, advanced, lab):
    (out / f"{f['id']}.json").write_text(json.dumps(f, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("wrote", [f["id"] for f in (story, concise, advanced, lab)])
