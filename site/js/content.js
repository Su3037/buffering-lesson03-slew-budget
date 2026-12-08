// All page text, Chinese first with a complete English edition. Numbers in prose were checked against domain.js
// by tests/content.test.mjs; tables, curves and figures on the page are computed live from the fixtures.
export const REPO = 'https://github.com/Su3037/buffering-lesson03-slew-budget';
export const SOURCE_URL = 'https://github.com/yongfu-li/eda-learning/tree/003bcd49e3794e6cfd2680181cdbd347d673ad07/courses/learn_buffering/module01-03-slew-budget';

const zh = {
  lang: 'zh-CN', title: '转换时间预算', eyebrow: 'Buffer Insertion · Module 01-03 · 缓冲器插入', loading: '正在载入课程…', loadError: '课程数据载入失败：',
  heroSub: '信号沿着一段导线到达接收端时，边沿会变“钝”。本课教你估算这个边沿有多慢，再和限值比较：差多少，为什么，怎样改。',
  meta: 'Su3037 · 第 3 课 · 中文为主，含完整英文版 · 代码 MIT，内容 CC BY 4.0',
  facts: [['主题', 'slew / 转换时间预算'], ['核心公式', 'slew = k · R · (C_wire + C_load)'], ['判定', 'slew ≤ limit（容差 1e-9）'], ['例子', '示例线网 tiny_buf · limit 8'], ['课程模块', 'module01-03-slew-budget']],
  nav: [['goals', '目标', '01'], ['films', '影片', '02'], ['lesson', '讲义', '03'], ['slides', '课件', '04'], ['lab', '实验台', '05'], ['challenges', '挑战', '06'], ['quiz', '自测', '07'], ['python', 'Python', '08'], ['mistakes', '易错点', '09'], ['repro', '来源', '10']],
  outcomesTitle: '学完能做什么',
  outcomes: [
    '说清 slew（转换时间）是什么：输出从 10% 升到 90% 所用的时间，以及它为什么要有上限。',
    '对一段导线一步一步算出 L、R、C_wire、C_total、slew 和余量，每一步都写清单位。',
    '用 slew ≤ limit 判定通过或超限，并解释“恰好等于限值”和 1e-9 容差的作用。',
    '分辨三种不同的改动：缩短导线、减小负载、放宽限值。前两种改的是信号，最后一种改的是<b>要求</b>。',
    '区分 slew 和延迟（Elmore、50% 延迟），并在 Python 中实现、测试自己的预算检查。',
  ],
  problemTitle: '问题',
  problem: [['输入', '一张线网：驱动 D、sink、每条边的两个端点和 C_load；单位长度电阻 r、电容 c，系数 k，限值 limit。'], ['输出', '每条边的 L、R、C_wire、C_total、slew、余量和结论，以及最差的边。'], ['不做什么', '不放缓冲器、不选位置、不做时序收敛：这只是缓冲器插入之前的“体检”。']],
  filmsTitle: '四部影片', filmsIntro: '同一套模型和绘图代码画出每一帧。暂停任意一帧，可以把它的线网、选中的边和计算进度原样送进实验台，再一键回到影片。影片在关键处会停下来提一个问题，答对才继续；右边的小实验可以先动手验证。',
  films: {
    story: {label: '科普', why: '跟着音乐看一遍：为什么长线和重负载会让边沿变钝？'},
    concise: {label: '精讲', why: '有旁白的核心讲解：定义、一个完整的例子、三种改法和伪代码。'},
    advanced: {label: '进阶', why: '无旁白的阅读片：阈值与 ln 9、长度边界、容差、延迟与单位。'},
    lab: {label: '实验演示', why: '有旁白的实验台演示：怎样操作，结果怎样判定。'},
  },
  tryFrame: '在实验台中打开此帧', backToFilm: '回到影片', filmLang: '影片语言', captionLabel: '下方字幕', capOff: '关', capZh: '中文', capEn: 'English', livePreview: '显示同步画面', chapters: '章节', transcript: '文字稿',
  frameInfo: (t, f, cue) => `${t.toFixed(2)} s · 第 ${f} 帧 · ${cue}`, filmMissingOne: '这部影片的视频文件没有载入。字幕、章节和“在实验台中打开此帧”仍然可用。',
  lessonTitle: '图文讲义',
  parts: [['why', '为什么要管转换时间'], ['defs', '先认识几个量'], ['worked', '一步一步算一条边'], ['algo', '算法与伪代码'], ['example', '示例线网'], ['levers', '三种改法'], ['boundary', '等于限值算不算'], ['delay', 'slew 不是延迟'], ['limits', '这个模型能说明什么']],
  why: [
    '驱动器输出一个陡峭的跳变，但导线有电阻、要给电容充电，所以到达接收端时，跳变被拉成一条斜坡。斜坡从 10% 走到 90% 的时间叫<b>转换时间</b>，也叫 <b>slew</b>。',
    '边沿太钝，接收端的晶体管会在半开半关的状态停留更久：功耗变大、噪声更容易引起误翻转、后级延迟也更难预测。所以设计规则给每个接收端定一个 <b>slew 上限</b>。',
    '缓冲器插入的第一步，就是找出哪些导线已经超过这个上限。本课用一个简化的 RC 模型，先把“估算—比较—解释”这一步做扎实。',
  ],
  defs: [
    {fig: 'edge', term: '边、长度 L', text: '每条边从一个端点连到另一个端点。长度用曼哈顿距离：<b>L = |dx| + |dy|</b>。图里先竖后横的折线只是画法，L 和走线顺序无关。'},
    {fig: 'rc', term: 'R 与 C_wire', text: '导线越长，电阻和电容都越大：<b>R = r · L</b>，<b>C_wire = c · L</b>。r、c 是单位长度的电阻和电容。'},
    {fig: 'load', term: 'C_load 与 C_total', text: 'C_load 是接收端的输入电容，由线网数据给出，每条边一个值。要充电的总电容 <b>C_total = C_wire + C_load</b>。'},
    {fig: 'wave', term: 'slew 与限值', text: '简化估算 <b>slew = k · R · C_total</b>，k = 2.2。余量 <b>margin = limit − slew</b>：正数表示还有空间，负数表示超限。'},
  ],
  workedIntro: '示例线网的边 e0：D(1, 4) 到 S0(5, 4)，C_load = 1，r = c = 1，k = 2.2，limit = 8。下面的图和表由页面上的同一份代码实时算出。',
  workedSteps: ['L = |5 − 1| + |4 − 4| = 4', 'R = r · L = 1 · 4 = 4；C_wire = c · L = 4', 'C_total = 4 + 1 = 5', 'slew = 2.2 · 4 · 5 = 44', 'margin = 8 − 44 = −36，超限'],
  workedNote: '44 比限值 8 大五倍多。注意 slew 里 R 和 C_wire <b>都</b>随 L 增长，所以导线部分随 L² 增长：长度翻倍，导线部分变成四倍。',
  algoIntro: '整个检查就是对每条边做一遍同样的计算。下面的伪代码和实验台、影片、Python 练习用的是同一个定义。',
  pseudo: `slew_budget(net, r, c, k = 2.2, limit, tol = 1e-9):
    validate(net)                     # 参数有限且非负，k > 0，端点存在，C_load ≥ 0
    for e in net.edges:               # 顺序不影响结果
        L      ← |dx| + |dy|          # 曼哈顿长度
        R      ← r · L ; C_wire ← c · L
        C_tot  ← C_wire + e.C_load
        slew   ← k · R · C_tot
        margin ← limit − slew
        pass   ← slew ≤ limit + tol
    worst ← 余量最小的边
    return rows, worst, all(pass)`,
  pseudoNotes: [
    '<b>时间</b>：每条边常数次运算，O(E)；<b>额外空间</b>：每条边一行结果，O(E)。',
    '<b>不要四舍五入后再判断</b>：判定用未取整的值；页面显示的三位小数只用来读。',
    '<b>C_load 按边给出</b>：和示例数据一致，每条边用自己的 C_load，不把下游电容累加起来。',
    '<b>先校验再计算</b>：负电容、非有限坐标、缺失端点都会被拒绝，坏数据不会得到“通过”。',
  ],
  exampleIntro: '示例线网 tiny_buf：D(1, 4) → S0(5, 4)，S0 再分到 S1(9, 2) 和 S2(9, 6)。每条边的 C_load 取它远端 sink 的负载。限值 8。',
  exampleNote: '三条边都超限：最差的是 e1。下表的每个数都在测试里逐一手算核对过。',
  exampleNote2: '这说明在这套教学单位里，不放缓冲器的话，这张线网哪一段都过不了。下一课的缓冲器插入，正是从这样的结果出发。',
  leversIntro: '要让超限的边通过，只有三类改动。它们在实验台里分开显示，因为意义完全不同：',
  levers: [
    ['缩短导线', '改的是信号。R 和 C_wire 一起变小，效果最强：L 从 2 缩到 1，slew 从 13.2 降到 4.4，是三分之一。'],
    ['减小负载', '改的是信号。只影响 C_total 里 C_load 那一项，slew 随 C_load 线性变化。'],
    ['放宽限值', '改的是<b>要求</b>，信号一点没变。实验台把它叫“更改要求”，单独标出，不算修复。'],
  ],
  boundaryIntro: '固定 r、c、k 和 C_load，能通过的最大长度满足 k·r·(c·L² + C_load·L) = limit。对 r = c = C_load = 1、limit 8，解得 L* ≈ 1.471。下图横轴是长度，纵轴是 slew。',
  boundaryText: [
    '判定是 <b>slew ≤ limit</b>：恰好等于限值算<b>通过</b>。',
    '计算机里的小数不精确：2.2 · 2 · 3 在 JavaScript 和 Python 里都得到 13.200000000000001，比 13.2 多一点点。所以程序加了 1e-9 的容差：差距小于 1e-9 的仍算通过。实验台会把这种情况标成“只靠容差通过”。',
    '容差只吸收舍入误差。超出 1e-6 这样的真实差距，仍然是超限。',
  ],
  delayText: [
    '<b>slew 不是延迟</b>。slew 量的是边沿的斜度（10% → 90%）；延迟量的是信号什么时候过半（50%）。',
    '同一个单极点模型 v(t) = 1 − e^(−t/τ)，τ = R · C_total：10% 到 90% 是 τ · ln 9 ≈ 2.197 τ（这就是 k ≈ 2.2 的来历），50% 延迟是 τ · ln 2 ≈ 0.693 τ。',
    '另一个常见的 Elmore 延迟公式 R · (C_wire / 2 + C_load) 把导线电容只算一半，是另一个量。单位长度、负载 1 的线：slew 4.4，Elmore 1.5，单极点 50% 延迟 1.386。三个数都对，但回答的问题不同。',
  ],
  limitsText: [
    '这个模型适合在缓冲器插入之前快速筛查：哪些线明显太长、太重，差多少。',
    '它<b>不</b>考虑驱动器的输出电阻、输入边沿本身的斜度、导线的分布效应和多层工艺参数，也不把下游电容沿树累加。教学单位不是校准过的皮秒；真实签核要用时序库和寄生参数提取。',
  ],
  th: {edge: '边', L: 'L', R: 'R', Cw: 'C_wire', Cl: 'C_load', Ct: 'C_total', slew: 'slew', margin: '余量', verdict: '结论', from: '从', to: '到', step: '步骤', value: '数值'},
  slidesTitle: '课件', slidesIntro: '13 页，带页码；每页下方是讲稿。', slidesPdf: '下载 PDF', slidesPptx: '下载可编辑 PPTX', prev: '上一页', next: '下一页', page: (i, n) => `第 ${i} / ${n} 页`,
  labTitle: '实验台', labIntro: '左边是线网和波形，右边是每条边的计算表。拖动节点改长度，改 C_load 改负载；限值只有在“更改要求”模式下才能改。每次改动都会说明是哪一项让 slew 变了。',
  lab: {
    net: '线网', mode: '模式', fixed: '限值固定', spec: '更改要求', limit: '限值', fixedScale: '固定时间轴（便于前后比较）',
    step: '单步计算', all: '算完', clearTrace: '从头算', node: '节点', apply: '移到', edge: '边', setLoad: '设置负载',
    undo: '撤销', redo: '重做', reset: '重置', snapshot: '记下当前', export: '导出 JSON',
    invalid: '数据无效', worst: '最差的边', verdict: '结论', allPass: '全部通过', someFail: (n, m) => `${n} / ${m} 条边超限`,
    th: {edge: '边', L: 'L', R: 'R', Cw: 'C_wire', Cl: 'C_load', Ct: 'C_total', slew: 'slew', margin: '余量', verdict: '结论'},
    tol: '靠容差通过', pass: '通过', fail: '超限',
    code: ['选中一条边', 'L ← |dx| + |dy|', 'R ← r·L ;  C_wire ← c·L', 'C_total ← C_wire + C_load', 'slew ← k · R · C_total', 'margin ← limit − slew ;  pass ⇔ slew ≤ limit'],
    pickEdge: '先选一条边（点图上的线或表里的边号）。', compareHead: '与记下的状态比较', before: '之前', after: '现在',
    explain: d => {
      const why = d.why.map(w => ({length: '长度变了', load: '负载变了', params: 'r / c / k 变了', limit: '限值变了（要求，不是信号）'})[w]).join('，');
      const sig = d.signalChanged ? `slew ${fmt3(d.before.slew)} → ${fmt3(d.after.slew)}` : `slew 不变（${fmt3(d.after.slew)}）`;
      const ver = d.verdictChanged ? `，结论变为${d.after.pass ? '通过' : '超限'}` : '';
      return `${d.id}：${why}；${sig}，余量 ${fmt3(d.after.margin)}${ver}。`;
    },
    modelLimit: f => [f.zeroLength ? '长度为 0：没有导线，R = 0，slew = 0（模型的边界情况，不代表真实电路没有转换时间）。' : '', !f.zeroLength && f.idealWire ? 'r = 0：理想导线，slew = 0（模型边界）。' : '', f.zeroLoad ? 'C_load = 0：只剩导线电容，slew 随 L² 增长。' : ''].filter(Boolean).join(' '),
    noChange: '没有任何边的 slew 或限值改变。', locked: '这个挑战不允许这种操作。', outside: '只能在虚线框内移动。', badNumber: '请输入有限、非负的数字。',
    moved: (id, x, y) => `把 ${id} 移到 (${fmt3(x)}, ${fmt3(y)})。`, limitLocked: '限值固定：要改限值，请切换到“更改要求”模式。',
    specChange: '这是更改要求，不是修复：信号没有变。', specHint: '“更改要求”模式：可以改限值。改动会单独标出。', fixedHint: '“限值固定”模式：只能改信号（长度、负载、r / c / k）。',
    undone: '已撤销。', resetDone: '已重置。', snapSaved: '已记下当前状态，之后的改动会和它比较，波形上会画出旧曲线。',
    fromFilm: (cue, ts, intermediate) => `来自影片 ${cue}（${ts}）的画面${intermediate ? '：这是计算中途的状态' : ''}。`, backToFilm: '回到影片', challengeBanner: t => `挑战：${t}`,
    err: e => ({shape: '数据格式不对', param: `参数 ${e.key} 无效`, 'node-id': '节点缺少编号', 'duplicate-node': `重复的节点 ${e.node}`, 'non-finite': `${e.node} 的坐标不是有限数`, 'edge-id': '边缺少编号', 'duplicate-edge': `重复的边 ${e.edge}`, dangling: `${e.edge} 连到不存在的节点`, load: `${e.edge} 的 C_load 无效`})[e.code] ?? e.code,
  },
  challengesTitle: '挑战', challengesIntro: '由易到难。每题写明练什么、为什么重要。数值答案保留两位小数即可；提示分两级；看过答案后完成的题会单独标出。',
  cat: {predict: '预测', compute: '计算', diagnose: '诊断', repair: '修复', levers: '长度与负载', boundary: '边界', delay: '区分延迟', transfer: '迁移'},
  diff: {1: '入门', 2: '进阶', 3: '挑战'},
  chUi: {goal: '练什么', start: '在实验台中开始', check: '检查', hint1: '提示', hint2: '再给一点提示', showAnswer: '看答案', retry: '重来', pass: '通过。', fail: '还不对：', studied: '看过答案后完成', independent: '独立完成', notYet: '未完成'},
  opt: {ea: 'ea（负载 0.5）', eb: 'eb（负载 2）', same: '一样', pass: '通过', fail: '超限', sign: '余量算成了 slew − limit', length: '长度算错了', units: '单位混用了', short: 'short（L 2，负载 3）', long: 'long（L 3，负载 0）', yes: '是', no: '不是', shorten: '缩短到 L = 1.5', raise: '限值提高到 14', lumped: '把导线当成集总的单极点 RC（忽略驱动器、输入斜坡和分布效应）', rounding: '只有浮点舍入误差', exact: '它是精确的'},
  ch: {
    c1: {title: '先猜再算', goal: '在计算之前，凭直觉判断负载对 slew 的影响，再用实验台核对。', prompt: '“同样长，负载不同”：D 到 A、D 到 B 两条边一样长（L = 4），ea 的负载 0.5，eb 的负载 2；r = c = 1，limit 40。哪条更慢？各自通过吗？（可以在实验台里选这张线网核对。）',
      labels: {slower: '哪条边 slew 更大？', passA: 'ea 的结论', passB: 'eb 的结论'}, hints: ['长度一样，R 和 C_wire 就一样。', 'ea：2.2 · 4 · 4.5；eb：2.2 · 4 · 6。'], answer: 'eb 更慢；ea 39.6 通过，eb 52.8 超限。', explain: '长度相同时，slew 随 C_load 线性增长。'},
    c2: {title: '算示例线网的三条边', goal: '亲手走一遍完整计算，并找出最差的边。', prompt: '示例线网 tiny_buf（r = c = 1，k = 2.2，limit 8）。写出 e0 的 L、C_total、slew、余量，以及 e1、e2 的 slew。',
      labels: {L0: 'e0 的 L', Ct0: 'e0 的 C_total', s0: 'e0 的 slew', m0: 'e0 的余量', s1: 'e1 的 slew', s2: 'e2 的 slew'}, hints: ['e0：L = 4，C_load = 1。', 'e1：L = 4 + 2 = 6，C_total = 6 + 1.5；e2 同样 L = 6，C_load = 1.2。'], answer: 'e0：L 4，C_total 5，slew 44，余量 −36；e1 99；e2 95.04。', explain: '三条边都超限，最差的是 e1。'},
    c3: {title: '找出错误报告', goal: '用一个具体的反例诊断错误的余量公式。', prompt: '“差一点的线”：L = 2，C_load = 1，r = c = 1，limit 12。一份报告写着“余量 +1.2，通过”。正确的 slew、余量和结论是什么？报告错在哪里？两种改法：把线缩短到 L = 1.5，或者把限值提高到 14。哪一种修复了信号？',
      labels: {slew: 'slew', margin: '余量', verdict: '正确结论', cause: '报告错在', repair: '修复信号的是'}, hints: ['slew = 2.2 · 2 · (2 + 1)。', '余量的定义是 limit − slew。+1.2 恰好是 slew − limit。'], answer: 'slew 13.2，余量 −1.2，超限；报告把余量算成了 slew − limit。缩短到 L = 1.5 后 slew 8.25，修复了信号；提到 14 只是更改要求，slew 仍是 13.2。', explain: '余量为负才表示超限；符号反了，结论也就反了。放宽限值不改变信号。'},
    c4: {title: '修一段线', goal: '在限值固定、负载不能改的条件下，只靠移动 sink 让这段线通过。', prompt: '点“在实验台中开始”。D 固定在 (2, 2)，S 只能在虚线框内移动（x ≥ 3），r、c、k、限值和 C_load 都锁定。把 slew 降到 8 以下。答案不止一个。',
      hints: ['限值 8、负载 1 时，能通过的最大长度约 1.471。', 'x 至少是 3，所以 |dx| ≥ 1；|dy| 只能再加不到 0.471。例如 (3, 2) 或 (3, 2.25)。'], answer: '例如把 S 移到 (3, 2)：L = 1，slew 4.4。(3, 2.25)、(3.25, 2)、(3, 1.75) 也可以。', explain: '判分读取实验台里真实的线网：要求不变、负载不变、S 在框内、所有边通过。', check: {valid: '数据有效', params: '参数与限值未改', load: '负载与连接未改', driver: 'D 没有移动', region: 'S 在框内', pass: '所有边通过'}},
    c5: {title: '长度不是全部', goal: '用两个数说明：更长的线不一定更慢。', prompt: '“长度不是全部”：short 边 L = 2、C_load = 3；long 边 L = 3、C_load = 0；r = c = 1。分别算 slew，并判断哪条更慢。',
      labels: {sShort: 'short 的 slew', sLong: 'long 的 slew', slower: '哪条更慢？'}, hints: ['short：2.2 · 2 · (2 + 3)。', 'long：2.2 · 3 · (3 + 0)。'], answer: 'short 22，long 19.8：短的那条更慢。', explain: 'slew 由 R 和 C_total 一起决定，重负载可以压过更长的导线。'},
    c6: {title: '等于限值算不算', goal: '准确使用 slew ≤ limit 和 1e-9 容差。', prompt: '限值 13.2。判断三种情况：(a)“恰好等于限值”这张线网，slew 按公式算出 13.200000000000001；(b) slew = 13.2 + 0.5e-9；(c) slew = 13.2 + 1e-6。',
      labels: {eq: '(a)', tiny: '(b)', over: '(c)'}, hints: ['判定是 slew ≤ limit + 1e-9。', '(a) 和 (b) 都在容差以内；(c) 超出了。'], answer: '(a) 通过（只靠容差）；(b) 通过；(c) 超限。', explain: '容差只吸收舍入误差，不放宽真正的超限。'},
    c7: {title: 'slew 不是延迟', goal: '对同一段线算出两个不同的量，并说清区别。', prompt: '“一段长 1 的线”：L = 1，C_load = 1，r = c = 1。算 slew（k = 2.2）和 Elmore 延迟 R · (C_wire / 2 + C_load)。slew 就是这段线的延迟吗？',
      labels: {slew: 'slew', elmore: 'Elmore 延迟', same: 'slew 就是延迟吗？'}, hints: ['R = 1，C_wire = 1，C_total = 2。', 'Elmore = 1 · (0.5 + 1)。'], answer: 'slew 4.4，Elmore 1.5；不是同一个量。', explain: 'slew 量边沿斜度（10% → 90%），延迟量过半时间（50%）。'},
    c8: {title: '迁移：物理单位', goal: '在新的数值和真实单位上独立完成检查，并算出还能接多大的负载。', prompt: 'r = 0.2 kΩ/单位长度，c = 2 fF/单位长度，L = 5，C_load = 4 fF，k = 2.2，limit 30 ps（kΩ · fF = ps）。算 R（kΩ）、C_total（fF）、slew（ps）和结论；再算这段线在 30 ps 内能接的最大 C_load（fF）。最后说明：这个估算为什么只是近似？',
      labels: {R: 'R（kΩ）', Ct: 'C_total（fF）', slew: 'slew（ps）', verdict: '结论', maxLoad: '最大 C_load（fF）', assume: '它只是近似，因为'}, hints: ['R = 0.2 · 5 = 1 kΩ；C_wire = 2 · 5 = 10 fF。', '最大负载：limit / (k · R) − C_wire = 30 / 2.2 − 10。'], answer: 'R 1 kΩ，C_total 14 fF，slew 30.8 ps，超限；最大 C_load ≈ 3.64 fF。近似的原因：把导线当成集总的单极点 RC，忽略了驱动器电阻、输入斜坡和分布效应。', explain: '公式不变，只是把单位写清楚：1 kΩ × 1 fF = 1 ps。'},
  },
  quizTitle: '自测',
  quiz: [
    {q: 'slew（转换时间）量的是什么？', a: ['信号过半的时间', '输出从 10% 到 90% 的时间', '导线的长度', '负载电容'], ok: 1, why: 'slew 是边沿的斜度；过半时间是延迟。'},
    {q: '导线长度翻倍、负载为 0 时，slew 变成原来的几倍？', a: ['2 倍', '4 倍', '不变', '一半'], ok: 1, why: 'R 和 C_wire 都翻倍，乘积变成 4 倍。'},
    {q: 'slew 恰好等于限值，结论是？', a: ['超限', '通过', '无法判断', '要看负载'], ok: 1, why: '判定是 slew ≤ limit。'},
    {q: '余量 margin = limit − slew 为负，表示？', a: ['通过且有空间', '超限', '数据无效', '负载为 0'], ok: 1, why: '负余量就是超出了多少。'},
    {q: '把限值从 8 改到 50，让 e0 通过，这算什么？', a: ['修复了信号', '更改了要求，信号没变', '缩短了导线', '减小了负载'], ok: 1, why: '限值是要求；slew 仍是 44。'},
    {q: 'k = 2.2 从哪里来？', a: ['经验随便取的', '单极点响应 10% → 90% 的时间是 τ · ln 9 ≈ 2.197 τ', '等于 2 加上容差', '来自 Elmore 公式'], ok: 1, why: 'ln 9 ≈ 2.197，取整成 2.2。'},
    {q: '示例线网 tiny_buf 在 limit 8 下的结果是？', a: ['三条边都通过', '只有 e0 通过', '三条边都超限', '只有 e1 超限'], ok: 2, why: 'e0 44、e1 99、e2 95.04，都大于 8。'},
  ],
  pythonTitle: '在线 Python 练习', pythonIntro: '在浏览器里直接写 Python：实现导线 RC、slew 估算、预算判定和整张线网的报告。测试调用你写的函数；你算出的 slew 会画成下面的波形，和参考结果比较。',
  pythonSteps: ['下载练习包并解压。', '在 slew_starter.py 里补全每个 TODO。', '运行 python3 check.py 检查；python3 check.py --module reference/slew_reference.py 查看参考实现的结果。'],
  pythonDownload: '下载 Python 练习包（.zip）', pythonNote: '需要 Python 3.9 以上，不依赖第三方库。',
  pyViz: {title: '你的代码画出的波形', none: '还没有结果。点“测试我的代码”后，这里显示你的函数在示例线网上算出的每条边的 slew 和结论。', stale: '编辑器已改动：下面是上一次运行的结果，重新运行后才更新。', yours: '你的 slew', ref: '独立参考（domain.js）', match: '与参考一致', mismatch: '与参考不一致', bad: '返回值格式不对', verdictWrong: '结论不对'},
  mistakesTitle: '易错点与模型局限',
  mistakes: [
    ['把长度当成直线距离', '本课用曼哈顿长度 |dx| + |dy|。D(5, 4) 到 S1(9, 2) 是 6，不是 4.47。'],
    ['只算导线电容或只算负载', 'C_total 是两项之和。漏掉任何一项，slew 都会偏小。'],
    ['余量符号反了', 'margin = limit − slew。为负才是超限。'],
    ['先四舍五入再判断', '用未取整的值判定；13.2 和 13.200000000000001 的差靠 1e-9 容差处理，不靠取整。'],
    ['把放宽限值当成修复', '改限值是改要求，slew 没变。修复必须改信号：长度、负载或工艺参数。'],
    ['把 slew 当成延迟', 'slew 是 10% → 90% 的斜度，延迟是 50% 的时间，Elmore 是另一个近似。'],
    ['单位混用', 'kΩ × fF = ps，Ω × pF = ps。写清单位再相乘。'],
  ],
  limitsTitle: '模型局限',
  limits: [
    '这是集总的单极点估算：没有驱动器电阻、输入斜坡、导线分布效应和串扰。',
    'C_load 按边给出，不沿树累加下游电容；这与示例数据一致，但真实网络要用 RC 树分析。',
    '教学单位不是校准过的皮秒；只有第 8 题用了显式的物理单位。',
    '本课只做检查，不决定缓冲器放在哪里：那是下一课的内容。',
  ],
  reproTitle: '来源、许可与复现',
  repro: [
    '源代码：<a href="REPO">GitHub 仓库</a>。代码 MIT；讲义、影片、课件 CC BY 4.0；字体 SIL OFL 1.1；浏览器 Python 运行时为 Pyodide（MPL-2.0）与 CPython（PSF）。',
    '例子与模块结构来自 <a href="SOURCE_URL">yongfu-li/eda-learning</a>（CC BY 4.0，固定版本 003bcd4），本课做了修改：显式的单位与公式、每条边的 C_load、校验、容差说明与长度边界。',
    '旁白为合成语音（中文 Qwen3-TTS · Serena，英文 VoxCPM2），离线生成并随仓库保存；重建影片不需要再次调用语音合成。科普片配乐为作者授权使用的 We Never (Remix)（Hi Noise / 秋成），不在本课的开放许可内。',
    '每一帧都由 render.html 的 renderAt(t) 按时间重新算出；复现步骤见 docs/REPRODUCIBILITY.md，验证记录见 docs/verification.md。',
  ],
  sourcesTitle: '参考与致谢',
  sources: [
    '<a href="SOURCE_URL">原始模块 module01-03-slew-budget</a> 与 common/tiny_buf.json、common/solvers.py、buffering-core.js（审读，未复制代码）。',
    '参考过的其他开放 EDA 课程的做法（独立实现，见 docs/design-credits.md）：xingguangyaoyu · CTS 05 与 Buffering 04（预测—测量—诊断—修复、多解判分）；GateUltra · Placement Coordinator 与 VLSI Course Director（接手讲解再返回、确定性渲染）；FanqinZeng · Congestion 05（源码语义审读、浏览器 Python）。',
    'W. C. Elmore, “The transient response of damped linear networks with particular regard to wideband amplifiers”, J. Appl. Phys. 19(1), 1948.',
    'J. Rubinstein, P. Penfield, M. A. Horowitz, “Signal delay in RC tree networks”, IEEE TCAD 2(3), 1983.',
  ],
  footer: 'Buffer Insertion Lesson 03 · 转换时间预算 · Su3037', switchTo: 'English',
};

const en = {
  lang: 'en', title: 'Slew budget', eyebrow: 'Buffer Insertion · Module 01-03', loading: 'Loading the lesson…', loadError: 'Could not load the lesson data: ',
  heroSub: 'By the time a signal reaches the end of a wire, its edge has gone soft. This lesson teaches you to estimate how slow that edge is, compare it with a limit, and say by how much, why, and what to change.',
  meta: 'Su3037 · Lesson 3 · Chinese first, with a full English edition · code MIT, content CC BY 4.0',
  facts: [['Topic', 'slew / transition-time budget'], ['Formula', 'slew = k · R · (C_wire + C_load)'], ['Verdict', 'slew ≤ limit (tolerance 1e-9)'], ['Example', 'the tiny_buf example net · limit 8'], ['Module', 'module01-03-slew-budget']],
  nav: [['goals', 'Goals', '01'], ['films', 'Films', '02'], ['lesson', 'Lesson', '03'], ['slides', 'Slides', '04'], ['lab', 'Lab', '05'], ['challenges', 'Challenges', '06'], ['quiz', 'Quiz', '07'], ['python', 'Python', '08'], ['mistakes', 'Mistakes', '09'], ['repro', 'Sources', '10']],
  outcomesTitle: 'What you will be able to do',
  outcomes: [
    'Say what slew (transition time) is: the time the output takes to rise from 10% to 90%, and why it needs an upper limit.',
    'Work out L, R, C_wire, C_total, slew and margin for one wire, step by step, with the units written down.',
    'Decide pass or over with slew ≤ limit, and explain what "exactly at the limit" and the 1e-9 tolerance do.',
    'Tell three kinds of change apart: a shorter wire, a smaller load, a looser limit. The first two change the signal; the last changes the <b>requirement</b>.',
    'Separate slew from delay (Elmore, 50% delay), and implement and test your own budget check in Python.',
  ],
  problemTitle: 'The problem',
  problem: [['Input', 'A net: a driver D, sinks, each edge with its two endpoints and its C_load; resistance r and capacitance c per unit length, a factor k, and a limit.'], ['Output', 'For every edge: L, R, C_wire, C_total, slew, margin and verdict, plus the worst edge.'], ['Out of scope', 'No buffers, no placement, no timing closure: this is the check-up that comes before buffer insertion.']],
  filmsTitle: 'Four films', filmsIntro: 'Every frame is drawn by the same model and drawing code. Pause on any frame and send its net, selected edge and calculation step into the lab exactly as shown, then return to the film in one click. At key moments the film stops with a question and continues once you answer it correctly; the panel beside it lets you try the idea first.',
  films: {
    story: {label: 'Story', why: 'Watch it once to music: why do long wires and heavy loads soften an edge?'},
    concise: {label: 'Concise', why: "The narrated core: definitions, a complete example, three ways to change the result, and the pseudocode."},
    advanced: {label: 'Advanced', why: 'A silent reading film: thresholds and ln 9, the length boundary, the tolerance, delay and units.'},
    lab: {label: 'Lab walkthrough', why: 'A narrated tour of the lab: what to do and how results are judged.'},
  },
  tryFrame: 'Open this frame in the lab', backToFilm: 'Back to the film', filmLang: 'Film language', captionLabel: 'Captions', capOff: 'Off', capZh: '中文', capEn: 'English', livePreview: 'Show the live frame', chapters: 'Chapters', transcript: 'Transcript',
  frameInfo: (t, f, cue) => `${t.toFixed(2)} s · frame ${f} · ${cue}`, filmMissingOne: 'The video file for this film did not load. Captions, chapters and "Open this frame in the lab" still work.',
  lessonTitle: 'Lesson',
  parts: [['why', 'Why transition time matters'], ['defs', 'The quantities'], ['worked', 'One edge, step by step'], ['algo', 'Algorithm and pseudocode'], ['example', 'The example net'], ['levers', 'Three ways to change the result'], ['boundary', 'Does equal count?'], ['delay', 'Slew is not delay'], ['limits', 'What the model tells you']],
  why: [
    'A driver puts out a sharp step, but the wire has resistance and capacitance to charge, so by the time the step reaches the receiver it has been stretched into a ramp. The time the ramp takes from 10% to 90% is the <b>transition time</b>, or <b>slew</b>.',
    'A slow edge keeps the receiving transistors half on for longer: more power, more risk that noise flips them, and less predictable delay in the next stage. So design rules give every receiver an <b>upper limit on slew</b>.',
    "The first step of buffer insertion is to find the wires that are already over that limit. This lesson uses a simplified RC model to get that step right: estimate, compare, explain.",
  ],
  defs: [
    {fig: 'edge', term: 'Edge and length L', text: 'Each edge joins two endpoints. Length is the Manhattan distance: <b>L = |dx| + |dy|</b>. The vertical-then-horizontal drawing is only a picture; L does not depend on the route.'},
    {fig: 'rc', term: 'R and C_wire', text: 'A longer wire has more resistance and more capacitance: <b>R = r · L</b>, <b>C_wire = c · L</b>, where r and c are per unit length.'},
    {fig: 'load', term: 'C_load and C_total', text: "C_load is the receiver's input capacitance. The net data gives one value per edge. The total to charge is <b>C_total = C_wire + C_load</b>."},
    {fig: 'wave', term: 'Slew and the limit', text: 'The simplified estimate is <b>slew = k · R · C_total</b> with k = 2.2. The margin is <b>margin = limit − slew</b>: positive means room to spare, negative means over.'},
  ],
  workedIntro: "Edge e0 of the example net: D(1, 4) to S0(5, 4), C_load = 1, r = c = 1, k = 2.2, limit = 8. The figure and table below are computed live by the same code.",
  workedSteps: ['L = |5 − 1| + |4 − 4| = 4', 'R = r · L = 1 · 4 = 4; C_wire = c · L = 4', 'C_total = 4 + 1 = 5', 'slew = 2.2 · 4 · 5 = 44', 'margin = 8 − 44 = −36, over'],
  workedNote: 'At 44, the slew is more than five times the limit of 8. Note that R and C_wire <b>both</b> grow with L, so the wire part grows with L²: double the length and the wire part becomes four times larger.',
  algoIntro: 'The whole check is the same calculation on every edge. The pseudocode below uses the same definition as the lab, the films and the Python exercise.',
  pseudo: `slew_budget(net, r, c, k = 2.2, limit, tol = 1e-9):
    validate(net)                     # finite, non-negative parameters; k > 0; endpoints exist; C_load ≥ 0
    for e in net.edges:               # order does not matter
        L      ← |dx| + |dy|          # Manhattan length
        R      ← r · L ; C_wire ← c · L
        C_tot  ← C_wire + e.C_load
        slew   ← k · R · C_tot
        margin ← limit − slew
        pass   ← slew ≤ limit + tol
    worst ← the edge with the smallest margin
    return rows, worst, all(pass)`,
  pseudoNotes: [
    '<b>Time</b>: a constant amount of work per edge, O(E). <b>Extra space</b>: one result row per edge, O(E).',
    '<b>Do not round before deciding</b>: the verdict uses unrounded values; the three decimals on the page are for reading only.',
    "<b>C_load is given per edge</b>: as in the example data, each edge uses its own C_load; downstream capacitance is not summed.",
    '<b>Validate first</b>: negative capacitance, non-finite coordinates and missing endpoints are rejected, so bad data never passes.',
  ],
  exampleIntro: "The tiny_buf example net: D(1, 4) → S0(5, 4), and S0 splits to S1(9, 2) and S2(9, 6). Each edge's C_load is the load of the sink at its far end. Limit 8.",
  exampleNote: 'All three edges are over; the worst is e1. Every value in this table is checked by hand in the tests.',
  exampleNote2: 'In these teaching units, without buffers, no part of this net passes. The next lesson, buffer insertion, starts from exactly this kind of result.',
  leversIntro: 'Only three kinds of change can make an edge pass. The lab shows them separately, because they mean very different things:',
  levers: [
    ['Shorten the wire', 'Changes the signal. R and C_wire shrink together, so this is the strongest lever: from L = 2 to L = 1 the slew drops from 13.2 to 4.4, a third.'],
    ['Reduce the load', 'Changes the signal. It only affects the C_load part of C_total; slew changes linearly with C_load.'],
    ['Loosen the limit', 'Changes the <b>requirement</b>; the signal does not change at all. The lab calls this "change the requirement", marks it separately, and does not count it as a repair.'],
  ],
  boundaryIntro: 'With r, c, k and C_load fixed, the longest passing wire satisfies k·r·(c·L² + C_load·L) = limit. For r = c = C_load = 1 and limit 8, L* ≈ 1.471. The chart below plots slew against length.',
  boundaryText: [
    'The verdict is <b>slew ≤ limit</b>: exactly at the limit <b>passes</b>.',
    "Computer decimals are not exact: 2.2 · 2 · 3 gives 13.200000000000001 in both JavaScript and Python, a hair above 13.2. The code therefore adds a 1e-9 tolerance: a difference smaller than 1e-9 still passes. The lab marks such a case as \"passes only by the tolerance\".",
    'The tolerance only absorbs rounding error. A real difference such as 1e-6 is still over.',
  ],
  delayText: [
    '<b>Slew is not delay.</b> Slew measures how steep the edge is (10% → 90%); delay measures when the signal crosses half way (50%).',
    'In the same single-pole model v(t) = 1 − e^(−t/τ) with τ = R · C_total, 10% to 90% takes τ · ln 9 ≈ 2.197 τ (this is where k ≈ 2.2 comes from), and the 50% delay is τ · ln 2 ≈ 0.693 τ.',
    "Another common formula, the Elmore delay R · (C_wire / 2 + C_load), counts only half the wire capacitance and is a different quantity. For a wire of length 1 with load 1: slew 4.4, Elmore 1.5, single-pole 50% delay 1.386. All three are correct; they answer different questions.",
  ],
  limitsText: [
    'This model is good for a quick screen before buffer insertion: which wires are clearly too long or too heavy, and by how much.',
    'It does <b>not</b> include the driver\'s output resistance, the slope of the input edge, distributed wire effects or multi-layer process data, and it does not sum downstream capacitance along the tree. Teaching units are not calibrated picoseconds; sign-off uses timing libraries and extracted parasitics.',
  ],
  th: {edge: 'Edge', L: 'L', R: 'R', Cw: 'C_wire', Cl: 'C_load', Ct: 'C_total', slew: 'slew', margin: 'margin', verdict: 'verdict', from: 'from', to: 'to', step: 'step', value: 'value'},
  slidesTitle: 'Slides', slidesIntro: '13 numbered pages, with speaker notes under each.', slidesPdf: 'Download PDF', slidesPptx: 'Download editable PPTX', prev: 'Previous', next: 'Next', page: (i, n) => `Page ${i} of ${n}`,
  labTitle: 'Lab', labIntro: 'The net and the waveform are on the left; the calculation table for every edge is on the right. Drag a node to change a length, set C_load to change a load; the limit can only be changed in "change the requirement" mode. Every edit says which term made the slew change.',
  lab: {
    net: 'Net', mode: 'Mode', fixed: 'Fixed limit', spec: 'Change the requirement', limit: 'limit', fixedScale: 'Fixed time axis (for before/after)',
    step: 'Step', all: 'All steps', clearTrace: 'Restart', node: 'Node', apply: 'Move to', edge: 'Edge', setLoad: 'Set load',
    undo: 'Undo', redo: 'Redo', reset: 'Reset', snapshot: 'Remember this', export: 'Export JSON',
    invalid: 'Invalid data', worst: 'Worst edge', verdict: 'Verdict', allPass: 'All pass', someFail: (n, m) => `${n} of ${m} edges over`,
    th: {edge: 'edge', L: 'L', R: 'R', Cw: 'C_wire', Cl: 'C_load', Ct: 'C_total', slew: 'slew', margin: 'margin', verdict: 'verdict'},
    tol: 'pass by tolerance', pass: 'pass', fail: 'over',
    code: ['pick an edge', 'L ← |dx| + |dy|', 'R ← r·L ;  C_wire ← c·L', 'C_total ← C_wire + C_load', 'slew ← k · R · C_total', 'margin ← limit − slew ;  pass ⇔ slew ≤ limit'],
    pickEdge: 'Pick an edge first (click a wire, or an edge ID in the table).', compareHead: 'Compared with the remembered state', before: 'before', after: 'now',
    explain: d => {
      const why = d.why.map(w => ({length: 'length changed', load: 'load changed', params: 'r / c / k changed', limit: 'limit changed (the requirement, not the signal)'})[w]).join(', ');
      const sig = d.signalChanged ? `slew ${fmt3(d.before.slew)} → ${fmt3(d.after.slew)}` : `slew unchanged (${fmt3(d.after.slew)})`;
      const ver = d.verdictChanged ? `; now ${d.after.pass ? 'passes' : 'over'}` : '';
      return `${d.id}: ${why}; ${sig}, margin ${fmt3(d.after.margin)}${ver}.`;
    },
    modelLimit: f => [f.zeroLength ? 'Zero length: no wire, R = 0, slew = 0 (a model boundary; a real circuit still has a transition time).' : '', !f.zeroLength && f.idealWire ? 'r = 0: an ideal wire, slew = 0 (a model boundary).' : '', f.zeroLoad ? 'C_load = 0: only the wire capacitance remains, so slew grows with L².' : ''].filter(Boolean).join(' '),
    noChange: 'No edge changed its slew or limit.', locked: 'This challenge does not allow that.', outside: 'You can only move inside the dashed box.', badNumber: 'Please enter a finite, non-negative number.',
    moved: (id, x, y) => `Moved ${id} to (${fmt3(x)}, ${fmt3(y)}).`, limitLocked: 'The limit is fixed: switch to "change the requirement" mode to edit it.',
    specChange: 'This changes the requirement, not the signal: it is not a repair.', specHint: '"Change the requirement" mode: the limit is editable, and every change is marked.', fixedHint: '"Fixed limit" mode: only the signal can change (length, load, r / c / k).',
    undone: 'Undone.', resetDone: 'Reset.', snapSaved: 'Remembered. Later edits are compared with this state, and the old curve is drawn on the waveform.',
    fromFilm: (cue, ts, intermediate) => `From film cue ${cue} (${ts})${intermediate ? ': a state part-way through the calculation' : ''}.`, backToFilm: 'Back to the film', challengeBanner: t => `Challenge: ${t}`,
    err: e => ({shape: 'malformed data', param: `invalid parameter ${e.key}`, 'node-id': 'a node has no ID', 'duplicate-node': `duplicate node ${e.node}`, 'non-finite': `${e.node} has a non-finite coordinate`, 'edge-id': 'an edge has no ID', 'duplicate-edge': `duplicate edge ${e.edge}`, dangling: `${e.edge} points to a missing node`, load: `invalid C_load on ${e.edge}`})[e.code] ?? e.code,
  },
  challengesTitle: 'Challenges', challengesIntro: 'From easy to hard. Each says what it trains and why it matters. Two decimals are enough for numbers; hints come in two levels; a challenge finished after viewing the answer is marked separately.',
  cat: {predict: 'Predict', compute: 'Compute', diagnose: 'Diagnose', repair: 'Repair', levers: 'Length vs load', boundary: 'Boundary', delay: 'Not delay', transfer: 'Transfer'},
  diff: {1: 'Starter', 2: 'Intermediate', 3: 'Challenge'},
  chUi: {goal: 'Trains', start: 'Start in the lab', check: 'Check', hint1: 'Hint', hint2: 'Another hint', showAnswer: 'Show answer', retry: 'Start over', pass: 'Correct.', fail: 'Not yet:', studied: 'Done after viewing the answer', independent: 'Done independently', notYet: 'Not done'},
  opt: {ea: 'ea (load 0.5)', eb: 'eb (load 2)', same: 'the same', pass: 'pass', fail: 'over', sign: 'margin computed as slew − limit', length: 'wrong length', units: 'mixed units', short: 'short (L 2, load 3)', long: 'long (L 3, load 0)', yes: 'yes', no: 'no', shorten: 'shortening to L = 1.5', raise: 'raising the limit to 14', lumped: 'it treats the wire as a lumped single-pole RC (no driver, input ramp or distributed effects)', rounding: 'only floating-point rounding', exact: 'it is exact'},
  ch: {
    c1: {title: 'Guess, then compute', goal: 'Predict the effect of the load on slew before calculating, then check it in the lab.', prompt: '"Same length, different loads": edges D–A and D–B are equally long (L = 4); ea has load 0.5, eb has load 2; r = c = 1, limit 40. Which is slower? Does each pass? (You can pick this net in the lab to check.)',
      labels: {slower: 'Which edge has the larger slew?', passA: 'Verdict for ea', passB: 'Verdict for eb'}, hints: ['Same length means the same R and C_wire.', 'ea: 2.2 · 4 · 4.5; eb: 2.2 · 4 · 6.'], answer: 'eb is slower; ea 39.6 passes, eb 52.8 is over.', explain: 'At equal length, slew grows linearly with C_load.'},
    c2: {title: 'The example net\'s three edges', goal: 'Walk through the whole calculation by hand and find the worst edge.', prompt: "The tiny_buf example net (r = c = 1, k = 2.2, limit 8). Give e0's L, C_total, slew and margin, and the slew of e1 and e2.",
      labels: {L0: 'L of e0', Ct0: 'C_total of e0', s0: 'slew of e0', m0: 'margin of e0', s1: 'slew of e1', s2: 'slew of e2'}, hints: ['e0: L = 4, C_load = 1.', 'e1: L = 4 + 2 = 6, C_total = 6 + 1.5; e2 also has L = 6, with C_load = 1.2.'], answer: 'e0: L 4, C_total 5, slew 44, margin −36; e1 99; e2 95.04.', explain: 'All three edges are over; the worst is e1.'},
    c3: {title: 'Find the faulty report', goal: 'Diagnose a wrong margin formula with one concrete counterexample.', prompt: '"A wire that just fails": L = 2, C_load = 1, r = c = 1, limit 12. A report says "margin +1.2, pass". What are the correct slew, margin and verdict? What did the report get wrong? Two fixes are proposed: shorten the wire to L = 1.5, or raise the limit to 14. Which one repairs the signal?',
      labels: {slew: 'slew', margin: 'margin', verdict: 'Correct verdict', cause: 'The report', repair: 'The signal is repaired by'}, hints: ['slew = 2.2 · 2 · (2 + 1).', 'Margin is limit − slew. +1.2 is exactly slew − limit.'], answer: 'Slew 13.2, margin −1.2, over; the report computed the margin as slew − limit. Shortening to L = 1.5 gives slew 8.25 and repairs the signal; raising the limit to 14 only changes the requirement, and the slew stays 13.2.', explain: 'Only a negative margin means over; flip the sign and you flip the verdict. Loosening the limit does not change the signal.'},
    c4: {title: 'Repair a wire', goal: 'With the limit fixed and the load locked, make the wire pass by moving the sink only.', prompt: 'Press "Start in the lab". D is fixed at (2, 2); S can only move inside the dashed box (x ≥ 3); r, c, k, the limit and C_load are locked. Bring the slew under 8. There is more than one answer.',
      hints: ['With limit 8 and load 1, the longest passing wire is about 1.471.', 'x is at least 3, so |dx| ≥ 1; |dy| can add less than 0.471. Try (3, 2) or (3, 2.25).'], answer: 'For example, move S to (3, 2): L = 1, slew 4.4. (3, 2.25), (3.25, 2) and (3, 1.75) also work.', explain: 'Grading reads the actual net in the lab: same requirement, same load, S inside the box, every edge passing.', check: {valid: 'valid data', params: 'parameters and limit unchanged', load: 'load and connections unchanged', driver: 'D not moved', region: 'S inside the box', pass: 'every edge passes'}},
    c5: {title: 'Length is not everything', goal: 'Show with two numbers that a longer wire is not always slower.', prompt: '"Length is not everything": edge short has L = 2 and C_load = 3; edge long has L = 3 and C_load = 0; r = c = 1. Compute each slew and say which is slower.',
      labels: {sShort: 'slew of short', sLong: 'slew of long', slower: 'Which is slower?'}, hints: ['short: 2.2 · 2 · (2 + 3).', 'long: 2.2 · 3 · (3 + 0).'], answer: 'short 22, long 19.8: the shorter wire is slower.', explain: 'Slew depends on R and C_total together; a heavy load can outweigh a longer wire.'},
    c6: {title: 'Does equal count?', goal: 'Use slew ≤ limit and the 1e-9 tolerance precisely.', prompt: 'Limit 13.2. Judge three cases: (a) the "Exactly at the limit" net, whose slew computes to 13.200000000000001; (b) slew = 13.2 + 0.5e-9; (c) slew = 13.2 + 1e-6.',
      labels: {eq: '(a)', tiny: '(b)', over: '(c)'}, hints: ['The verdict is slew ≤ limit + 1e-9.', '(a) and (b) are inside the tolerance; (c) is not.'], answer: '(a) passes (only by the tolerance); (b) passes; (c) is over.', explain: 'The tolerance absorbs rounding error; it does not loosen a real violation.'},
    c7: {title: 'Slew is not delay', goal: 'Compute two different quantities for the same wire and say how they differ.', prompt: '"A wire of length 1": L = 1, C_load = 1, r = c = 1. Compute the slew (k = 2.2) and the Elmore delay R · (C_wire / 2 + C_load). Is the slew the delay of this wire?',
      labels: {slew: 'slew', elmore: 'Elmore delay', same: 'Is slew the delay?'}, hints: ['R = 1, C_wire = 1, C_total = 2.', 'Elmore = 1 · (0.5 + 1).'], answer: 'Slew 4.4, Elmore 1.5; they are different quantities.', explain: 'Slew measures steepness (10% → 90%); delay measures the half-way time (50%).'},
    c8: {title: 'Transfer: physical units', goal: 'Run the check on new numbers with real units, and find how much load the wire can still drive.', prompt: 'r = 0.2 kΩ per unit length, c = 2 fF per unit length, L = 5, C_load = 4 fF, k = 2.2, limit 30 ps (kΩ · fF = ps). Give R (kΩ), C_total (fF), slew (ps) and the verdict; then the largest C_load (fF) this wire can drive within 30 ps. Finally: why is this estimate only an approximation?',
      labels: {R: 'R (kΩ)', Ct: 'C_total (fF)', slew: 'slew (ps)', verdict: 'Verdict', maxLoad: 'Largest C_load (fF)', assume: 'It is approximate because'}, hints: ['R = 0.2 · 5 = 1 kΩ; C_wire = 2 · 5 = 10 fF.', 'Largest load: limit / (k · R) − C_wire = 30 / 2.2 − 10.'], answer: 'R 1 kΩ, C_total 14 fF, slew 30.8 ps, over; largest C_load ≈ 3.64 fF. It is approximate because the wire is treated as a lumped single-pole RC, ignoring driver resistance, the input ramp and distributed effects.', explain: 'The formula is the same; only the units are written out: 1 kΩ × 1 fF = 1 ps.'},
  },
  quizTitle: 'Quiz',
  quiz: [
    {q: 'What does slew (transition time) measure?', a: ['When the signal crosses half way', 'The time the output takes from 10% to 90%', 'The length of the wire', 'The load capacitance'], ok: 1, why: 'Slew is the steepness of the edge; the half-way time is delay.'},
    {q: 'Doubling the length of a wire with zero load multiplies the slew by…', a: ['2', '4', '1 (no change)', '1/2'], ok: 1, why: 'R and C_wire both double, so their product becomes four times larger.'},
    {q: 'The slew is exactly equal to the limit. The verdict is…', a: ['over', 'pass', 'undecidable', 'depends on the load'], ok: 1, why: 'The rule is slew ≤ limit.'},
    {q: 'A negative margin = limit − slew means…', a: ['pass with room to spare', 'over', 'invalid data', 'zero load'], ok: 1, why: 'A negative margin is how much over you are.'},
    {q: 'Raising the limit from 8 to 50 so that e0 passes is…', a: ['a repair of the signal', 'a change of the requirement; the signal is unchanged', 'a shorter wire', 'a smaller load'], ok: 1, why: 'The limit is the requirement; the slew is still 44.'},
    {q: 'Where does k = 2.2 come from?', a: ['An arbitrary rule of thumb', 'The single-pole 10% → 90% time is τ · ln 9 ≈ 2.197 τ', '2 plus the tolerance', 'The Elmore formula'], ok: 1, why: 'ln 9 ≈ 2.197, rounded to 2.2.'},
    {q: 'What happens to the tiny_buf example net at limit 8?', a: ['All three edges pass', 'Only e0 passes', 'All three edges are over', 'Only e1 is over'], ok: 2, why: 'e0 44, e1 99, e2 95.04: all above 8.'},
  ],
  pythonTitle: 'Python in the browser', pythonIntro: 'Write Python right here: wire RC, the slew estimate, the budget test and a report for a whole net. The tests call your functions; the slews you compute are drawn as the waveforms below and compared with the reference.',
  pythonSteps: ['Download the exercise and unzip it.', 'Fill in every TODO in slew_starter.py.', 'Run python3 check.py to check; python3 check.py --module reference/slew_reference.py shows the reference results.'],
  pythonDownload: 'Download the Python exercise (.zip)', pythonNote: 'Needs Python 3.9 or later; no third-party packages.',
  pyViz: {title: 'Waveforms drawn from your code', none: "No result yet. Press \"Test my code\" to see the slew and verdict your functions compute for every edge of the example net.", stale: 'The editor has changed: this is the previous run; run again to update.', yours: 'your slew', ref: 'independent reference (domain.js)', match: 'matches the reference', mismatch: 'differs from the reference', bad: 'unexpected return value', verdictWrong: 'wrong verdict'},
  mistakesTitle: 'Common mistakes and model limits',
  mistakes: [
    ['Using straight-line distance', 'This lesson uses Manhattan length |dx| + |dy|. D(5, 4) to S1(9, 2) is 6, not 4.47.'],
    ['Counting only the wire or only the load', 'C_total is the sum of both. Leave either out and the slew comes out too small.'],
    ['Flipping the sign of the margin', 'margin = limit − slew. Only a negative margin means over.'],
    ['Rounding before deciding', 'Decide on unrounded values; the gap between 13.2 and 13.200000000000001 is handled by the 1e-9 tolerance, not by rounding.'],
    ['Calling a looser limit a repair', 'Changing the limit changes the requirement; the slew is the same. A repair must change the signal: length, load or process parameters.'],
    ['Treating slew as delay', 'Slew is the 10% → 90% steepness; delay is the 50% time; Elmore is yet another approximation.'],
    ['Mixing units', 'kΩ × fF = ps, and Ω × pF = ps. Write the units before multiplying.'],
  ],
  limitsTitle: 'Model limits',
  limits: [
    'This is a lumped single-pole estimate: no driver resistance, no input ramp, no distributed wire effects, no crosstalk.',
    "C_load is given per edge and downstream capacitance is not summed along the tree; this matches the example data, but real nets need RC-tree analysis.",
    'Teaching units are not calibrated picoseconds; only challenge 8 uses explicit physical units.',
    'This lesson only checks; it does not decide where buffers go. That is the next lesson.',
  ],
  reproTitle: 'Sources, licences and reproduction',
  repro: [
    'Source code: <a href="REPO">GitHub repository</a>. Code MIT; lesson text, films and slides CC BY 4.0; fonts SIL OFL 1.1; the in-browser Python runtime is Pyodide (MPL-2.0) and CPython (PSF).',
    'The example and module structure come from <a href="SOURCE_URL">yongfu-li/eda-learning</a> (CC BY 4.0, pinned at 003bcd4), with changes: explicit units and formulas, a C_load per edge, validation, the tolerance explained, and the length boundary.',
    'Narration is synthetic speech (Chinese Qwen3-TTS · Serena, English VoxCPM2), generated offline and kept in the repository; rebuilding the films needs no new speech synthesis. The story film uses We Never (Remix) (Hi Noise / 秋成) with the author\'s permission; it is not covered by this lesson\'s open licence.',
    'Every frame is recomputed from time by renderAt(t) in render.html; see docs/REPRODUCIBILITY.md for the steps and docs/verification.md for the checks.',
  ],
  sourcesTitle: 'References and credits',
  sources: [
    '<a href="SOURCE_URL">Original module module01-03-slew-budget</a> with common/tiny_buf.json, common/solvers.py and buffering-core.js (read and audited; no code copied).',
    "Ideas from other open EDA lessons (independent implementations; see docs/design-credits.md): xingguangyaoyu · CTS 05 and Buffering 04 (predict, measure, diagnose, repair; grading that accepts several answers); GateUltra · Placement Coordinator and VLSI Course Director (take over the explanation and return; deterministic rendering); FanqinZeng · Congestion 05 (source-semantics audit, browser Python).",
    'W. C. Elmore, "The transient response of damped linear networks with particular regard to wideband amplifiers", J. Appl. Phys. 19(1), 1948.',
    'J. Rubinstein, P. Penfield, M. A. Horowitz, "Signal delay in RC tree networks", IEEE TCAD 2(3), 1983.',
  ],
  footer: 'Buffer Insertion Lesson 03 · Slew budget · Su3037', switchTo: '中文',
};

function fmt3(v) {
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '—';
  const r = Math.round(v * 1000) / 1000;
  return (Object.is(r, -0) ? 0 : r).toString().replace('-', '−');
}

export const TEXT = {zh, en};
