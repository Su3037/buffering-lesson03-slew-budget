# Storyboard · 分镜

Four films, each in a Chinese and an English version, 1920×1080, 30 fps. Times come from
`site/data/films/<id>.clock.<lang>.json` (built by `scripts/build-films.mjs`). Every frame is `Scene(stateAt(t))`;
boards are drawn by the same `Board()` as the lab. Caption text: `content/films/<id>.json` (source `tools/films_src.py`).

## 科普 · 边沿够快吗 · Popular science · Is the edge fast enough?

cut to “We Never (Remix)（若如初见）”, Hi Noise / 秋成; cues start at fixed times in the track. Duration zh 3:09.8, en 3:09.8.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 00 边沿 | s01 | edge_story | 0:00.0 | 0:00.0 | 一个边沿 · One edge | 信号从 0 跳到 1，看起来只要一瞬间。 |
| 00 边沿 | s02 | wire_story | 0:10.8 | 0:10.8 | 一根导线 · One wire | 因为导线有电阻，也有电容。 |
| 01 一 · 量一量 | s03 | loads_story | 0:17.4 | 0:17.4 | 两根线 · Two wires | 两根一样长的线，谁的边沿更慢？ |
| 01 一 · 量一量 | s04 | title_story | 0:32.0 | 0:32.0 | 转换时间 · Transition time |  |
| 01 一 · 量一量 | s05 | measure_story | 0:40.6 | 0:40.6 | 量一量 · Measure | 量一量：D 到 S0，长 4。 |
| 01 一 · 量一量 | s06 | formula_story | 0:49.1 | 0:49.1 | 公式 · The formula | 2.2 × 4 × 5 = 44。 |
| 02 二 · 和限值比 | s07 | threshold_story | 0:53.3 | 0:53.3 | 10% 到 90% · 10% to 90% | 从 10% 爬到 90%，这段时间叫转换时间。 |
| 02 二 · 和限值比 | s08 | budget_story | 1:03.1 | 1:03.1 | 限值 · The limit | 限值 8：44 远远超出。 |
| 02 二 · 和限值比 | s09 | teacher_story | 1:08.2 | 1:08.2 | 老师的三段线 · The teacher's three wires | 老师的三段线：44、99、95.04。 |
| 03 三 · 怎样变快 | s10 | levers_story | 1:20.2 | 1:20.2 | 怎样变快 · How to be faster | 想变快：线短一点，负载轻一点。 |
| 04 四 · 边界 | s11 | boundary_story | 1:37.2 | 1:37.2 | 长度的边界 · The length boundary | 长度过了约 1.47，就超出 8。 |
| 04 四 · 边界 | s12 | equal_story | 1:42.5 | 1:42.5 | 恰好等于 · Exactly equal | 恰好等于限值，算通过。 |
| 04 四 · 边界 | s13 | delay_story | 1:59.3 | 1:59.3 | 不是延迟 · Not a delay | 转换时间不是延迟：延迟问的是何时过半。 |
| 05 五 · 在芯片上 | s14 | chip_story | 2:14.2 | 2:14.2 | 在芯片上 · On a chip | 真实芯片上，成千上万根线都要这样检查。 |
| 05 五 · 在芯片上 | s15 | end_story | 2:50.6 | 2:50.6 | 去实验台 · To the lab | 去实验台，拖一拖 sink 试试。 |

## 精讲 · 转换时间预算 · Concise · The slew budget

narrated (synthetic: zh Qwen3-TTS serena, en VoxCPM2 designed voice); each cue's clock is set by the measured takes. Duration zh 3:14.6, en 2:51.7.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 问题 | k01 | title | 0:00.0 | 0:00.0 | 开场 · Opening | 这一讲：估算一根导线末端的转换时间，再和限值比较。 |
| 01 问题 | k02 | edge | 0:14.5 | 0:14.2 | 什么是转换时间 · What transition time is | 输入是一个陡峭的跳变；导线末端的电压却要慢慢爬上去。 |
| 02 电阻与电容 | k03 | rc | 0:34.1 | 0:31.8 | 长度、电阻、电容 · Length, resistance, capacitance | 先量长度：横向距离加纵向距离，叫曼哈顿长度。 |
| 02 电阻与电容 | k04 | formula | 0:54.1 | 0:50.5 | 公式 · The formula | 估算值等于 2.2 乘 R 乘总电容。 |
| 03 一个例子 | k05 | worked | 1:19.8 | 1:09.8 | 算一遍 e0 · Working e0 | 老师的例子：D 在 (1, 4)，S0 在 (5, 4)，长度是 4。 |
| 03 一个例子 | k06 | teacher | 1:42.7 | 1:29.5 | 三段线都超限 · All three wires fail | 限值是 8。e0 是 44，e1 是 99，e2 是 95.04。 |
| 04 预算 | k07 | levers | 2:06.0 | 1:51.8 | 改信号，还是改要求 · Change the signal, or the requirement | 要让边沿变快，可以缩短导线，或者减轻负载：这改变的是信号。 |
| 04 预算 | k08 | pseudo | 2:26.1 | 2:11.9 | 伪代码与边界 · Pseudocode and the boundary | 每条边：量长度，算 R 和 C，加负载，估算，和限值比较，给出余量。 |
| 05 小结 | k09 | takeaway | 2:52.8 | 2:32.9 | 小结 · Summary | 先分清三样东西：估算值、限值、余量。 |

## 进阶 · 约定与边界 · Advanced · Conventions and limits

silent reading film with the original score; captions timed by reading speed. Duration zh 2:50.3, en 2:50.3.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 阈值 | a01 | title | 0:00.0 | 0:00.0 | 进阶 · Advanced | 精讲片给出了公式。这一片问：它从哪里来，在哪里会用错？ |
| 01 阈值 | a02 | thresholds | 0:08.2 | 0:08.2 | 为什么是 2.2 · Why 2.2 | 单极点阶跃响应 v(t) = 1 − e^(−t/τ)，τ = R·C。 |
| 02 缩放与边界 | a03 | scaling | 0:26.1 | 0:26.1 | 翻倍会怎样 · What doubling does | 只把 R 翻倍：估算翻倍。只把总电容翻倍：估算也翻倍。 |
| 02 缩放与边界 | a04 | boundary | 0:46.2 | 0:46.2 | 长度边界 · The length boundary | 解 2.2·(L² + L) = 8：L = (−1 + √(1 + 4·8/2.2)) / 2。 |
| 02 缩放与边界 | a05 | tolerance | 0:56.4 | 0:56.4 | 等号与容差 · Equality and tolerance | R = 2、总电容 3：估算 13.2，限值 13.2，算通过。 |
| 03 不是延迟 | a06 | delay | 1:15.9 | 1:15.9 | 转换时间不是延迟 · Transition time is not delay | e0：τ = 4 × 5 = 20。转换时间 ≈ 2.2 × 20 = 44。 |
| 04 单位与局限 | a07 | units | 1:34.3 | 1:34.3 | 单位 · Units | 老师的数字是教学单位：44 不能直接写成 44 ps。 |
| 04 单位与局限 | a08 | loadconv | 1:52.4 | 1:52.4 | 负载的约定 · The load convention | 老师的数据给每条边一个负载：e0 用 S0 的 1.0。 |
| 04 单位与局限 | a09 | limits | 2:12.1 | 2:12.1 | 模型的局限 · Limits of the model | 集总、单极点：真实导线是分布的 RC，驱动器也不是理想阶跃。 |
| 04 单位与局限 | a10 | takeaway | 2:33.0 | 2:33.0 | 小结 · Summary | 阈值决定系数；长度同时改变 R 和 C；等号算通过。 |

## 实验演示 · 转换时间实验台 · Lab walkthrough · The slew lab

narrated (synthetic: zh Qwen3-TTS serena, en VoxCPM2 designed voice); each cue's clock is set by the measured takes. Duration zh 1:37.0, en 1:24.8.

| Ch | Cue | Scene | zh start | en start | Title | First line (zh) |
|---|---|---|---|---|---|---|
| 01 实验台 | w01 | walk | 0:00.0 | 0:00.0 | 打开实验台 · Open the lab | 这是实验台。左边是老师的小网络，右边是每条边的长度、电阻、电容、估算值和余量。 |
| 01 实验台 | w02 | walk | 0:11.2 | 0:11.2 | 选一条边 · Select an edge | 点一条边，它会高亮，下面画出它的波形、10% 和 90% 两条阈值，以及限值。 |
| 01 实验台 | w03 | walk | 0:21.9 | 0:19.9 | 逐步计算 · Step through | 按“单步计算”，伪代码一行一行走：量长度，算 R 和 C，加负载，估算，比较。 |
| 02 改信号 | w04 | walk | 0:39.5 | 0:28.8 | 拖动 sink · Drag a sink | 把 S1 拖近 S0：e1 变短，电阻和电容一起变小，它的估算值马上下降。 |
| 02 改信号 | w05 | walk | 0:48.7 | 0:37.6 | 改负载 · Change a load | 改 e1 的负载：导线没变，负载变大，总电容和转换时间都变大，说明里写得清清楚楚。 |
| 03 改要求 | w06 | walk | 0:57.9 | 0:48.4 | 改要求 · Change the requirement | 切到“更改要求”模式再调高限值：结论可能变成通过，但估算值一点没变。 |
| 03 改要求 | w07 | walk | 1:05.4 | 0:56.8 | 比较前后 · Before and after | 记下当前状态，再改一次，表格会并排给出前后两组数字；也可以撤销。 |
| 04 挑战 | w08 | walk | 1:14.2 | 1:04.7 | 修一段线 · Repair a wire | 挑战里的修复题会锁定负载和限值，只让你在允许的区域里移动 S，任何满足条件的位置都算对。 |
| 04 挑战 | w09 | walk | 1:23.2 | 1:14.1 | 在线 Python · Online Python | 最后是在线 Python：你写的函数算出的估算值，会画成下面的小波形，并和参考值比较。 |
