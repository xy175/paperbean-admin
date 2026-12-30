# PaperBean Admin — 开源智能试卷组合出题前端

一个致敬 **SoybeanAdmin** 现代中后台视觉设计风格的开源试卷出题与组卷前端框架（MIT License）。零构建依赖即可直接运行，同时提供标准 `Vite` 工程配置方便二次开发与扩展。

## 核心功能特性

- **SoybeanAdmin 风格中后台外壳**：可折叠分组侧边栏、`⌘K / Ctrl+K` 全局命令搜索面板、多标签页（Multi-Tabs）、面包屑、中英双语切换、深浅色模式、5 套品牌主题色。
- **出题数据分析概览（Dashboard）**：4 张带趋势曲线（Sparkline）的 KPI 卡片、新增试题与组卷发布双曲线渐变趋势图（支持 `12个月 / 30天 / 7天` 切换与悬停提示）、题型分布渐变柱状图、可筛选分页的近期试卷任务表。
- **智能组合出题工作台（Paper Composer）**：
  - 支持大题分组管理（自定义标题、统一设分、增删大题）
  - 支持 **HTML5 拖拽排序** 与上下微调
  - 支持同题型一键 **“换一题”** 智能替换
  - 支持 **智能规则一键组卷**（按学科、难度倾向、各题型题量自动抽取并分节）
  - 右侧吸顶实时诊断面板：满分进度、难度系数、难度梯度条、题型占比、知识点覆盖标签
- **标准化试题库与录入器**：支持单选、多选、判断、填空、简答五类题型，多维组合筛选、实时录入预览、一键加入/移出组卷篮。
- **命题双向细目表（Exam Blueprint）**：自动统计当前试卷“知识点 × 难度层级”的分值权重矩阵。
- **A4 标准试卷排版预览与导出**：内置密封线与评分表，一键切换「学生考试卷 / 教师答案解析卷」，支持原生 A4 打印 / 另存 PDF，以及导出 **Markdown / JSON / 独立 HTML / CSV**。

## 快速启动

### 方式一：零依赖直接启动（Windows PowerShell，无需安装 Node.js）

```powershell
powershell -ExecutionPolicy Bypass -File .\start-preview.ps1
```

启动后在浏览器访问：`http://localhost:5173`

### 方式二：标准 Node.js / Vite 开发模式

```bash
npm install
npm run dev
```

## 目录结构

```text
paperbean-admin/
├── index.html              # 应用入口
├── package.json            # 开源工程配置（Vite）
├── start-preview.ps1       # 零依赖本地静态预览服务
└── src/
    ├── main.js             # 路由、事件委托、拖拽排序与导出
    ├── styles/             # tokens.css / layout.css / components.css
    ├── data/               # 演示题库 seed.js 与中英双语 i18n.js
    ├── state/              # 响应式状态管理与 LocalStorage 持久化
    ├── components/         # 外壳导航 shell.js、SVG 图标与图表组件
    └── views/              # 9 个完整业务页面模块
```

## License

[MIT](./LICENSE)
