export const KNOWLEDGE_TREE = [
  {
    id: 'subj-cs',
    name: '计算机与软件工程',
    children: [
      { id: 'kp-ds', name: '数据结构与算法', chapters: ['线性表与栈队列', '树与二叉树', '图论与最短路径', '排序与查找'] },
      { id: 'kp-web', name: '前端工程与 Web', chapters: ['HTML/CSS 布局', 'JavaScript 异步机制', 'Vue/React 响应式原理', '浏览器渲染与性能'] },
      { id: 'kp-os', name: '操作系统与网络', chapters: ['进程与线程调度', 'TCP/IP 与 HTTP', '虚拟内存与分页'] }
    ]
  },
  {
    id: 'subj-math',
    name: '高等数学与线性代数',
    children: [
      { id: 'kp-calc', name: '微积分基础', chapters: ['极限与连续', '导数与微分', '定积分应用'] },
      { id: 'kp-la', name: '线性代数', chapters: ['矩阵运算与秩', '特征值与特征向量', '线性方程组'] },
      { id: 'kp-prob', name: '概率论与数理统计', chapters: ['条件概率与贝叶斯', '常见分布', '假设检验'] }
    ]
  },
  {
    id: 'subj-ai',
    name: '人工智能与机器学习',
    children: [
      { id: 'kp-ml', name: '监督学习基础', chapters: ['损失函数与梯度下降', '过拟合与正则化', '决策树与集成学习'] },
      { id: 'kp-dl', name: '深度学习与 Transformer', chapters: ['反向传播算法', '自注意力机制', '大模型推理优化'] }
    ]
  }
];

export const INITIAL_QUESTIONS = [
  {
    id: 'Q-1001',
    subject: '计算机与软件工程',
    knowledge: '数据结构与算法',
    chapter: '排序与查找',
    type: 'single',
    difficulty: 'easy',
    score: 5,
    stem: '在平均情况下，下列排序算法中时间复杂度为 O(n log n) 且属于稳定排序的是（ ）。',
    options: ['A. 快速排序', 'B. 归并排序', 'C. 堆排序', 'D. 希尔排序'],
    answer: 'B',
    explanation: '归并排序在最好、最坏和平均情况下时间复杂度均为 O(n log n)，且合并过程中可保持相等元素的相对顺序，因此是稳定的。',
    author: '张明远',
    updatedAt: '2026-12-28'
  },
  {
    id: 'Q-1002',
    subject: '计算机与软件工程',
    knowledge: '数据结构与算法',
    chapter: '树与二叉树',
    type: 'single',
    difficulty: 'medium',
    score: 5,
    stem: '一棵具有 1024 个结点的完全二叉树，其叶子结点的个数为（ ）。',
    options: ['A. 511', 'B. 512', 'C. 513', 'D. 256'],
    answer: 'B',
    explanation: '完全二叉树中，叶子结点数 n0 = ceil(n / 2) = ceil(1024 / 2) = 512。',
    author: '林书瑶',
    updatedAt: '2026-12-27'
  },
  {
    id: 'Q-1003',
    subject: '计算机与软件工程',
    knowledge: '前端工程与 Web',
    chapter: 'JavaScript 异步机制',
    type: 'single',
    difficulty: 'medium',
    score: 5,
    stem: '在浏览器事件循环（Event Loop）模型中，下列哪一项属于微任务（Microtask）队列？',
    options: ['A. setTimeout 回调', 'B. Promise.prototype.then 回调', 'C. requestAnimationFrame 回调', 'D. I/O 磁盘事件回调'],
    answer: 'B',
    explanation: 'Promise.then / MutationObserver / queueMicrotask 属于微任务，会在当前宏任务执行完毕后立即清空执行。',
    author: '张明远',
    updatedAt: '2026-12-29'
  },
  {
    id: 'Q-1004',
    subject: '计算机与软件工程',
    knowledge: '操作系统与网络',
    chapter: 'TCP/IP 与 HTTP',
    type: 'single',
    difficulty: 'easy',
    score: 5,
    stem: 'HTTP/2 相比 HTTP/1.1 引入的核心性能优化特性不包括（ ）。',
    options: ['A. 二进制分帧层', 'B. 多路复用（Multiplexing）', 'C. HPACK 首部压缩', 'D. 基于 UDP 替代 TCP 传输'],
    answer: 'D',
    explanation: '基于 UDP（QUIC）替代 TCP 传输是 HTTP/3 的核心变革，HTTP/2 依然运行在 TCP 协议之上。',
    author: '陈思远',
    updatedAt: '2026-12-25'
  },
  {
    id: 'Q-1005',
    subject: '高等数学与线性代数',
    knowledge: '微积分基础',
    chapter: '极限与连续',
    type: 'single',
    difficulty: 'easy',
    score: 5,
    stem: '极限 lim(x→0) (sin 3x) / x 的值等于（ ）。',
    options: ['A. 0', 'B. 1', 'C. 3', 'D. 不存在'],
    answer: 'C',
    explanation: '利用等价无穷小 sin(3x) ~ 3x (x→0)，因此原极限等于 lim(x→0) 3x/x = 3。',
    author: '周文博',
    updatedAt: '2026-12-24'
  },
  {
    id: 'Q-1006',
    subject: '高等数学与线性代数',
    knowledge: '线性代数',
    chapter: '特征值与特征向量',
    type: 'single',
    difficulty: 'hard',
    score: 5,
    stem: '设 A 为 3 阶实对称矩阵，且特征值为 1, 2, -3，则矩阵 A 的行列式 |A| 与迹 tr(A) 分别为（ ）。',
    options: ['A. -6 与 0', 'B. 6 与 0', 'C. -6 与 6', 'D. 0 与 -6'],
    answer: 'A',
    explanation: '矩阵行列式等于所有特征值之积 1×2×(-3) = -6；矩阵的迹等于所有特征值之和 1+2-3 = 0。',
    author: '周文博',
    updatedAt: '2026-12-26'
  },
  {
    id: 'Q-1007',
    subject: '人工智能与机器学习',
    knowledge: '深度学习与 Transformer',
    chapter: '自注意力机制',
    type: 'single',
    difficulty: 'medium',
    score: 5,
    stem: '在 Scaled Dot-Product Attention 公式 softmax(QK^T / √d_k)V 中，除以 √d_k 的主要目的是（ ）。',
    options: ['A. 降低矩阵乘法的计算复杂度', 'B. 防止点积方差过大导致 softmax 进入梯度饱和区', 'C. 减少模型的参数量', 'D. 实现位置编码的周期性'],
    answer: 'B',
    explanation: '当维度 d_k 较大时，Q 与 K 点积的方差与 d_k 成正比，除以 √d_k 可使方差保持在 1 附近，避免 softmax 梯度消失。',
    author: '赵清禾',
    updatedAt: '2026-12-30'
  },
  {
    id: 'Q-1008',
    subject: '计算机与软件工程',
    knowledge: '前端工程与 Web',
    chapter: 'Vue/React 响应式原理',
    type: 'single',
    difficulty: 'medium',
    score: 5,
    stem: 'Vue 3 相比 Vue 2 使用 Proxy 替代 Object.defineProperty 实现响应式系统的核心优势是（ ）。',
    options: ['A. 兼容 IE8 浏览器', 'B. 可直接监听对象属性的新增、删除及数组索引变化', 'C. 无需依赖收集即可触发更新', 'D. 完全消除了虚拟 DOM Diff 开销'],
    answer: 'B',
    explanation: 'Proxy 代理整个对象，能原生拦截属性新增、删除、in 操作符及数组下标/length 变动，且按需惰性代理性能更优。',
    author: '张明远',
    updatedAt: '2026-12-29'
  },
  {
    id: 'Q-1009',
    subject: '计算机与软件工程',
    knowledge: '数据结构与算法',
    chapter: '图论与最短路径',
    type: 'multiple',
    difficulty: 'medium',
    score: 6,
    stem: '关于图的最短路径与最小生成树算法，以下说法正确的有（ ）。（多选）',
    options: ['A. Dijkstra 算法不适用于含负权边的图', 'B. Kruskal 算法通常结合并查集实现', 'C. Floyd-Warshall 算法可求任意两点间最短路径', 'D. Prim 算法的时间复杂度与边数无关'],
    answer: 'A, B, C',
    explanation: 'Dijkstra 依赖贪心性质不能处理负权边；Kruskal 用并查集判环；Floyd 求全源最短路。使用优先队列优化时 Prim 复杂度与边数有关，故 D 错。',
    author: '林书瑶',
    updatedAt: '2026-12-28'
  },
  {
    id: 'Q-1010',
    subject: '计算机与软件工程',
    knowledge: '前端工程与 Web',
    chapter: '浏览器渲染与性能',
    type: 'multiple',
    difficulty: 'medium',
    score: 6,
    stem: '在前端性能优化中，能够有效减少回流（Reflow）与重绘（Repaint）的做法包括（ ）。（多选）',
    options: ['A. 使用 CSS transform 和 opacity 实现动画', 'B. 批量修改 DOM 时使用 DocumentFragment', 'C. 在循环中反复读写 offsetHeight 与 style.height', 'D. 对复杂动画元素合理启用合成层'],
    answer: 'A, B, D',
    explanation: 'transform 和 opacity 可由 GPU 合成线程处理；DocumentFragment 减少重排次数；在循环中交替读写布局属性会强制同步布局（Layout Thrashing）。',
    author: '张明远',
    updatedAt: '2026-12-29'
  },
  {
    id: 'Q-1011',
    subject: '人工智能与机器学习',
    knowledge: '监督学习基础',
    chapter: '过拟合与正则化',
    type: 'multiple',
    difficulty: 'easy',
    score: 6,
    stem: '以下哪些方法常用于缓解机器学习模型的过拟合现象？（ ）（多选）',
    options: ['A. 增加训练数据量或使用数据增强', 'B. 添加 L1 / L2 权重正则化项', 'C. 在神经网络中引入 Dropout', 'D. 持续增加模型层数并取消早停'],
    answer: 'A, B, C',
    explanation: '增加数据、正则化、Dropout 与早停（Early Stopping）均能有效抑制过拟合，D 会加剧过拟合。',
    author: '赵清禾',
    updatedAt: '2026-12-27'
  },
  {
    id: 'Q-1012',
    subject: '计算机与软件工程',
    knowledge: '操作系统与网络',
    chapter: '进程与线程调度',
    type: 'multiple',
    difficulty: 'hard',
    score: 6,
    stem: '产生操作系统死锁（Deadlock）的四个必要条件包括（ ）。（多选）',
    options: ['A. 互斥条件', 'B. 请求并保持条件', 'C. 不可剥夺条件', 'D. 循环等待条件'],
    answer: 'A, B, C, D',
    explanation: '死锁四要素：互斥、占有且等待、不可抢占、循环等待，破坏任意一个条件即可预防死锁。',
    author: '陈思远',
    updatedAt: '2026-12-23'
  },
  {
    id: 'Q-1013',
    subject: '计算机与软件工程',
    knowledge: '数据结构与算法',
    chapter: '线性表与栈队列',
    type: 'boolean',
    difficulty: 'easy',
    score: 3,
    stem: '栈是一种先进先出（FIFO）的线性数据结构，常用于广度优先搜索（BFS）。',
    options: ['正确', '错误'],
    answer: '错误',
    explanation: '栈是后进先出（LIFO），常用于深度优先搜索（DFS）和函数调用栈；队列才是先进先出（FIFO）并用于 BFS。',
    author: '林书瑶',
    updatedAt: '2026-12-22'
  },
  {
    id: 'Q-1014',
    subject: '计算机与软件工程',
    knowledge: '操作系统与网络',
    chapter: 'TCP/IP 与 HTTP',
    type: 'boolean',
    difficulty: 'easy',
    score: 3,
    stem: 'TCP 协议通过三次握手建立可靠连接，并通过四次挥手安全释放全双工连接。',
    options: ['正确', '错误'],
    answer: '正确',
    explanation: 'TCP 为全双工可靠传输协议，建立连接需三次握手确认双方收发能力，关闭连接因双方独立发送 FIN 而需要四次挥手。',
    author: '陈思远',
    updatedAt: '2026-12-24'
  },
  {
    id: 'Q-1015',
    subject: '高等数学与线性代数',
    knowledge: '微积分基础',
    chapter: '导数与微分',
    type: 'boolean',
    difficulty: 'medium',
    score: 3,
    stem: '函数 f(x) 在点 x0 处连续，则 f(x) 在点 x0 处必然可导。',
    options: ['正确', '错误'],
    answer: '错误',
    explanation: '可导必连续，但连续不一定可导，例如 f(x) = |x| 在 x = 0 处连续但不可导。',
    author: '周文博',
    updatedAt: '2026-12-21'
  },
  {
    id: 'Q-1016',
    subject: '人工智能与机器学习',
    knowledge: '深度学习与 Transformer',
    chapter: '自注意力机制',
    type: 'boolean',
    difficulty: 'medium',
    score: 3,
    stem: '标准自注意力机制对输入序列长度 n 的时间与空间复杂度均为 O(n²)。',
    options: ['正确', '错误'],
    answer: '正确',
    explanation: '计算 QK^T 注意力权重矩阵需产生 n×n 矩阵，因此标准注意力机制复杂度为 O(n²)。',
    author: '赵清禾',
    updatedAt: '2026-12-29'
  },
  {
    id: 'Q-1017',
    subject: '计算机与软件工程',
    knowledge: '数据结构与算法',
    chapter: '树与二叉树',
    type: 'fill',
    difficulty: 'easy',
    score: 5,
    stem: '对一棵二叉搜索树（BST）进行 ________ 遍历，可以得到一个严格递增的有序序列。',
    options: [],
    answer: '中序',
    explanation: '二叉搜索树左子树键值小于根、右子树键值大于根，因此按“左-根-右”的中序遍历输出升序序列。',
    author: '林书瑶',
    updatedAt: '2026-12-26'
  },
  {
    id: 'Q-1018',
    subject: '计算机与软件工程',
    knowledge: '前端工程与 Web',
    chapter: 'HTML/CSS 布局',
    type: 'fill',
    difficulty: 'easy',
    score: 5,
    stem: '在 CSS 盒模型中，设置 box-sizing 为 ________ 可使 width 和 height 包含 content、padding 与 border。',
    options: [],
    answer: 'border-box',
    explanation: 'border-box（替代盒模型）将边框和内边距计入声明的总宽高内，更利于响应式网格排版。',
    author: '张明远',
    updatedAt: '2026-12-28'
  },
  {
    id: 'Q-1019',
    subject: '高等数学与线性代数',
    knowledge: '概率论与数理统计',
    chapter: '条件概率与贝叶斯',
    type: 'fill',
    difficulty: 'medium',
    score: 5,
    stem: '若事件 A 与 B 相互独立，且 P(A) = 0.4，P(B) = 0.5，则 P(A ∪ B) = ________。',
    options: [],
    answer: '0.7',
    explanation: 'P(A∪B) = P(A) + P(B) - P(A)P(B) = 0.4 + 0.5 - 0.2 = 0.7。',
    author: '周文博',
    updatedAt: '2026-12-25'
  },
  {
    id: 'Q-1020',
    subject: '计算机与软件工程',
    knowledge: '操作系统与网络',
    chapter: '虚拟内存与分页',
    type: 'fill',
    difficulty: 'medium',
    score: 5,
    stem: '操作系统中，使用高速相联存储器缓存近期页表映射以加速地址转换的硬件部件称为 ________（中文或英文缩写均可）。',
    options: [],
    answer: '快表 / TLB',
    explanation: 'TLB（Translation Lookaside Buffer，转换后备缓冲器/快表）缓存虚页号到物理页框号的映射。',
    author: '陈思远',
    updatedAt: '2026-12-27'
  },
  {
    id: 'Q-1021',
    subject: '计算机与软件工程',
    knowledge: '前端工程与 Web',
    chapter: '浏览器渲染与性能',
    type: 'essay',
    difficulty: 'medium',
    score: 12,
    stem: '简述在浏览器地址栏输入 URL 到页面完成首次渲染（First Contentful Paint）过程中经历的关键阶段，并列举至少两项针对性优化手段。',
    options: [],
    answer: '1. DNS 解析与 TCP/TLS 建连；2. 发送 HTTP 请求并接收 HTML 响应；3. 解析 HTML 构建 DOM 树、解析 CSS 构建 CSSOM 树并合并为渲染树；4. 布局（Layout）、绘制（Paint）与合成（Composite）。优化手段：开启 CDN/DNS 预解析、使用 HTTP/2 与 Gzip/Brotli 压缩、内联关键 CSS、延迟加载非关键脚本。',
    explanation: '考察学生对网络传输与关键渲染路径（CRP）的整体架构理解。评分按网络阶段 4 分、渲染管线 4 分、有效优化方案 4 分给分。',
    author: '张明远',
    updatedAt: '2026-12-30'
  },
  {
    id: 'Q-1022',
    subject: '计算机与软件工程',
    knowledge: '数据结构与算法',
    chapter: '树与二叉树',
    type: 'essay',
    difficulty: 'hard',
    score: 15,
    stem: '设计一个算法，在 O(n) 时间复杂度内判断一棵二叉树是否为高度平衡二叉树（任意结点的左右子树高度差不超过 1），请说明核心思路并分析空间复杂度。',
    options: [],
    answer: '采用自底向上的后序遍历（DFS）：递归函数返回子树高度，若发现某棵子树已不平衡则直接返回 -1 提前剪枝。每个结点仅访问一次，时间复杂度为 O(n)，最坏空间复杂度为递归栈深度 O(h)（退化为链表时为 O(n)）。',
    explanation: '对比自顶向下 O(n²) 暴力计算高度的劣势，重点考察剪枝与后序遍历思想。',
    author: '林书瑶',
    updatedAt: '2026-12-28'
  },
  {
    id: 'Q-1023',
    subject: '人工智能与机器学习',
    knowledge: '监督学习基础',
    chapter: '损失函数与梯度下降',
    type: 'essay',
    difficulty: 'hard',
    score: 15,
    stem: '比较 L1 正则化（Lasso）与 L2 正则化（Ridge）在几何约束、参数稀疏性以及抗多重共线性方面的差异，并说明各自适用场景。',
    options: [],
    answer: 'L1 约束域为菱形（多面体），等高线易在坐标轴顶点处相交，从而产生稀疏解，适合特征选择；L2 约束域为球面，处处可导且倾向于将权重均匀缩小，抗多重共线性能力更强且优化更稳定。',
    explanation: '评分标准：几何解释 5 分、稀疏性与可导性分析 5 分、工程适用场景 5 分。',
    author: '赵清禾',
    updatedAt: '2026-12-29'
  },
  {
    id: 'Q-1024',
    subject: '高等数学与线性代数',
    knowledge: '微积分基础',
    chapter: '定积分应用',
    type: 'essay',
    difficulty: 'medium',
    score: 12,
    stem: '求由曲线 y = x² 与直线 y = 2x 所围成的平面封闭图形的面积，以及该图形绕 x 轴旋转一周所得旋转体的体积。',
    options: [],
    answer: '交点为 (0,0) 与 (2,4)。面积 S = ∫[0,2] (2x - x²) dx = [x² - x³/3]_0^2 = 4 - 8/3 = 4/3。体积 V = π ∫[0,2] ((2x)² - (x²)²) dx = π [4x³/3 - x⁵/5]_0^2 = 64π/15。',
    explanation: '考察交点求解、积分上下限确定及圆盘法求旋转体体积。',
    author: '周文博',
    updatedAt: '2026-12-26'
  }
];

export const INITIAL_PAPERS = [
  {
    id: 'EXM-2026-048',
    title: '2026 秋季计算机综合与前端工程期末试卷（A卷）',
    subtitle: '闭卷考试 · 答题时间 120 分钟 · 满分 100 分',
    subject: '计算机与软件工程',
    duration: 120,
    showSeal: true,
    author: '张明远',
    authorEmail: 'zhang.my@edu.cn',
    avatarColor: '#5B5CE6',
    status: 'published',
    updatedAt: '2026-12-30 14:22',
    sections: [
      { id: 'sec-1', title: '一、单项选择题', desc: '每小题只有一个正确答案', type: 'single', items: [
        { qId: 'Q-1001', score: 5 },
        { qId: 'Q-1002', score: 5 },
        { qId: 'Q-1003', score: 5 },
        { qId: 'Q-1004', score: 5 },
        { qId: 'Q-1008', score: 5 }
      ]},
      { id: 'sec-2', title: '二、多项选择题', desc: '多选、错选均不得分，少选得一半分', type: 'multiple', items: [
        { qId: 'Q-1009', score: 8 },
        { qId: 'Q-1010', score: 8 },
        { qId: 'Q-1012', score: 8 }
      ]},
      { id: 'sec-3', title: '三、判断题', desc: '请判断下列陈述的正误', type: 'boolean', items: [
        { qId: 'Q-1013', score: 4 },
        { qId: 'Q-1014', score: 4 }
      ]},
      { id: 'sec-4', title: '四、填空题', desc: '请将准确答案填写在横线处', type: 'fill', items: [
        { qId: 'Q-1017', score: 5 },
        { qId: 'Q-1018', score: 5 },
        { qId: 'Q-1020', score: 5 }
      ]},
      { id: 'sec-5', title: '五、简答与算法设计题', desc: '要求步骤清晰、逻辑严谨', type: 'essay', items: [
        { qId: 'Q-1021', score: 13 },
        { qId: 'Q-1022', score: 15 }
      ]}
    ]
  },
  {
    id: 'EXM-2026-047',
    title: '数据结构与算法核心能力期中测评',
    subtitle: '闭卷考试 · 答题时间 90 分钟 · 满分 100 分',
    subject: '计算机与软件工程',
    duration: 90,
    showSeal: true,
    author: '林书瑶',
    authorEmail: 'lin.sy@edu.cn',
    avatarColor: '#10B981',
    status: 'composing',
    updatedAt: '2026-12-30 11:05',
    sections: [
      { id: 'sec-a1', title: '一、单项选择题', desc: '共 2 题', type: 'single', items: [
        { qId: 'Q-1001', score: 15 },
        { qId: 'Q-1002', score: 15 }
      ]},
      { id: 'sec-a2', title: '二、综合与算法题', desc: '写出核心思路与复杂度', type: 'essay', items: [
        { qId: 'Q-1009', score: 20 },
        { qId: 'Q-1017', score: 15 },
        { qId: 'Q-1022', score: 35 }
      ]}
    ]
  },
  {
    id: 'EXM-2026-046',
    title: '高等数学（上）阶段性随堂检测',
    subtitle: '闭卷考试 · 答题时间 60 分钟',
    subject: '高等数学与线性代数',
    duration: 60,
    showSeal: true,
    author: '周文博',
    authorEmail: 'zhou.wb@edu.cn',
    avatarColor: '#0EA5E9',
    status: 'published',
    updatedAt: '2026-12-29 18:40',
    sections: [
      { id: 'sec-m1', title: '一、客观题', desc: '选择、判断与填空', type: 'single', items: [
        { qId: 'Q-1005', score: 20 },
        { qId: 'Q-1006', score: 20 },
        { qId: 'Q-1015', score: 15 },
        { qId: 'Q-1019', score: 15 }
      ]},
      { id: 'sec-m2', title: '二、计算解答题', desc: '需写出完整推导过程', type: 'essay', items: [
        { qId: 'Q-1024', score: 30 }
      ]}
    ]
  },
  {
    id: 'EXM-2026-045',
    title: '人工智能与深度学习导论结课考核',
    subtitle: '半开卷 · 答题时间 100 分钟',
    subject: '人工智能与机器学习',
    duration: 100,
    showSeal: false,
    author: '赵清禾',
    authorEmail: 'zhao.qh@edu.cn',
    avatarColor: '#F59E0B',
    status: 'review',
    updatedAt: '2026-12-29 16:15',
    sections: [
      { id: 'sec-ai1', title: '一、基础概念题', desc: '单选、多选与判断', type: 'single', items: [
        { qId: 'Q-1007', score: 20 },
        { qId: 'Q-1011', score: 25 },
        { qId: 'Q-1016', score: 15 }
      ]},
      { id: 'sec-ai2', title: '二、论述分析题', desc: '结合数学与工程实践作答', type: 'essay', items: [
        { qId: 'Q-1023', score: 40 }
      ]}
    ]
  },
  {
    id: 'EXM-2026-044',
    title: '操作系统与计算机网络强化训练卷',
    subtitle: '随堂测验 · 45 分钟',
    subject: '计算机与软件工程',
    duration: 45,
    showSeal: false,
    author: '陈思远',
    authorEmail: 'chen.sy@edu.cn',
    avatarColor: '#E11D48',
    status: 'revision',
    updatedAt: '2026-12-28 12:30',
    sections: [
      { id: 'sec-os1', title: '一、网络与系统综合题', desc: '混合题型', type: 'single', items: [
        { qId: 'Q-1004', score: 20 },
        { qId: 'Q-1012', score: 30 },
        { qId: 'Q-1014', score: 20 },
        { qId: 'Q-1020', score: 30 }
      ]}
    ]
  }
];

export const TREND_DATA = {
  '12m': {
    labels: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
    questions: [210, 175, 295, 240, 360, 330, 245, 510, 380, 580, 520, 680],
    papers: [160, 130, 215, 165, 225, 195, 315, 320, 275, 395, 355, 470]
  },
  '30d': {
    labels: ['12/01', '12/04', '12/07', '12/10', '12/13', '12/16', '12/19', '12/22', '12/25', '12/28', '12/30'],
    questions: [42, 58, 51, 76, 68, 92, 85, 110, 96, 128, 145],
    papers: [18, 24, 21, 32, 29, 44, 39, 52, 46, 61, 72]
  },
  '7d': {
    labels: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
    questions: [24, 38, 31, 49, 62, 44, 57],
    papers: [9, 14, 12, 19, 25, 17, 22]
  }
};
