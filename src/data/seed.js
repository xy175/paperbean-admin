// Full middle-school math curriculum tree & metadata.
// Question bank, exam papers, and local archive catalog load asynchronously from ./data/*.json

export const KNOWLEDGE_TREE = [
  {
    "id": "subj-math-7a",
    "name": "七年级上册数学",
    "children": [
      {
        "id": "kp-7a-solid",
        "name": "丰富的图形世界",
        "chapters": [
          "几何体与截面",
          "正方体展开图",
          "三视图与表面积"
        ]
      },
      {
        "id": "kp-7a-rat",
        "name": "有理数及其运算",
        "chapters": [
          "有理数与数轴",
          "绝对值与分类讨论",
          "科学记数法",
          "有理数混合运算"
        ]
      },
      {
        "id": "kp-7a-poly",
        "name": "整式及其加减",
        "chapters": [
          "单项式与多项式",
          "合并同类项与去括号",
          "整体代入与含参无关",
          "数字与图形规律"
        ]
      },
      {
        "id": "kp-7a-geo",
        "name": "几何图形初步",
        "chapters": [
          "线段与中点",
          "角与角平分线",
          "动点与动态旋转综合"
        ]
      },
      {
        "id": "kp-7a-eq",
        "name": "一元一次方程",
        "chapters": [
          "解一元一次方程",
          "含参方程与同解问题",
          "实际应用与方案决策"
        ]
      },
      {
        "id": "kp-7a-stat",
        "name": "数据的收集与整理",
        "chapters": [
          "普查与抽样调查",
          "统计图表分析"
        ]
      }
    ]
  },
  {
    "id": "subj-math-7b",
    "name": "七年级下册数学",
    "children": [
      {
        "id": "kp-7b-line",
        "name": "相交线与平行线",
        "chapters": [
          "平行线的判定与性质",
          "定义命题与证明",
          "三角形内角和"
        ]
      },
      {
        "id": "kp-7b-real",
        "name": "实数",
        "chapters": [
          "无理数与实数",
          "平方根与算术平方根",
          "立方根与估算"
        ]
      },
      {
        "id": "kp-7b-coord",
        "name": "平面直角坐标系",
        "chapters": [
          "确定位置与坐标",
          "轴对称与坐标变化"
        ]
      },
      {
        "id": "kp-7b-sys",
        "name": "二元一次方程组",
        "chapters": [
          "代入与加减消元法",
          "二元一次方程组应用"
        ]
      },
      {
        "id": "kp-7b-ineq",
        "name": "一元一次不等式与不等式组",
        "chapters": [
          "不等式性质与解集",
          "一元一次不等式组",
          "含参不等式"
        ]
      },
      {
        "id": "kp-7b-prob",
        "name": "概率初步",
        "chapters": [
          "随机事件与必然事件",
          "古典概型与树状图",
          "几何概率与频率估计"
        ]
      }
    ]
  },
  {
    "id": "subj-math-8a",
    "name": "八年级上册数学",
    "children": [
      {
        "id": "kp-8a-cong",
        "name": "三角形与全等三角形",
        "chapters": [
          "全等三角形判定与性质",
          "全等常见辅助线模型"
        ]
      },
      {
        "id": "kp-8a-iso",
        "name": "轴对称与等腰三角形",
        "chapters": [
          "等腰与等边三角形",
          "线段垂直平分线",
          "角平分线性质"
        ]
      },
      {
        "id": "kp-8a-pyth",
        "name": "勾股定理",
        "chapters": [
          "勾股定理与逆定理",
          "直角三角形与HL定理",
          "勾股定理实际应用"
        ]
      }
    ]
  },
  {
    "id": "subj-math-8b",
    "name": "八年级下册数学",
    "children": [
      {
        "id": "kp-8b-rad",
        "name": "二次根式",
        "chapters": [
          "二次根式的定义与性质",
          "最简与同类二次根式",
          "二次根式运算与化简求值"
        ]
      },
      {
        "id": "kp-8b-lin",
        "name": "一次函数",
        "chapters": [
          "函数概念",
          "一次函数图象与性质",
          "确定表达式与实际应用"
        ]
      }
    ]
  },
  {
    "id": "subj-math-9",
    "name": "九年级与中考数学",
    "children": [
      {
        "id": "kp-9-cir",
        "name": "圆",
        "chapters": [
          "圆的认识与圆周角",
          "垂径定理与切线",
          "弧长扇形与圆锥",
          "圆的最值模型"
        ]
      },
      {
        "id": "kp-9-zk",
        "name": "陕西省中考数学真题",
        "chapters": [
          "2023年陕西中考真题",
          "2021年陕西中考真题",
          "2020年陕西中考真题"
        ]
      }
    ]
  }
];

export const TREND_DATA = {
  "12m": {
    "labels": [
      "1月",
      "2月",
      "3月",
      "4月",
      "5月",
      "6月",
      "7月",
      "8月",
      "9月",
      "10月",
      "11月",
      "12月"
    ],
    "questions": [
      108,
      173,
      238,
      325,
      412,
      520,
      628,
      736,
      823,
      921,
      1007,
      1083
    ],
    "papers": [
      2,
      4,
      5,
      7,
      8,
      10,
      12,
      13,
      15,
      16,
      18,
      19
    ]
  },
  "30d": {
    "labels": [
      "第1周",
      "第2周",
      "第3周",
      "第4周"
    ],
    "questions": [
      845,
      931,
      1018,
      1083
    ],
    "papers": [
      14,
      16,
      17,
      19
    ]
  },
  "7d": {
    "labels": [
      "周一",
      "周二",
      "周三",
      "周四",
      "周五",
      "周六",
      "周日"
    ],
    "questions": [
      953,
      975,
      996,
      1018,
      1040,
      1061,
      1083
    ],
    "papers": [
      16,
      16,
      17,
      17,
      18,
      19,
      19
    ]
  }
};

export const BANK_META = {
  "totalQuestions": 1083,
  "totalPapers": 19,
  "totalArchiveFiles": 2699,
  "totalFigures": 336,
  "updatedAt": "2026-12-31"
};
