import { INITIAL_QUESTIONS, INITIAL_PAPERS } from '../data/seed.js';
import { I18N } from '../data/i18n.js';

const STORAGE_KEY = 'paperbean_admin_state_v1';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadPersisted() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

const persisted = loadPersisted();

export const state = {
  lang: persisted?.lang || 'zh',
  theme: persisted?.theme || 'light',
  accent: persisted?.accent || 'indigo',
  sidebarCollapsed: persisted?.sidebarCollapsed || false,
  schoolHeader: persisted?.schoolHeader || '智慧教研中心 · 标准化命题与组卷系统',
  activeRoute: persisted?.activeRoute || 'dashboard',
  openTabs: persisted?.openTabs || ['dashboard', 'composer', 'bank', 'preview'],
  trendRange: '12m',
  dashboardStatusFilter: 'all',
  dashboardSearch: '',
  dashboardPage: 1,

  // Question Bank Filters
  bankFilters: {
    subject: 'all',
    type: 'all',
    difficulty: 'all',
    knowledge: 'all',
    keyword: ''
  },
  editingQuestionId: null,
  selectedKnowledge: '数据结构与算法',
  previewMode: 'student', // 'student' | 'teacher'

  // Core Data
  questions: persisted?.questions || deepClone(INITIAL_QUESTIONS),
  papers: persisted?.papers || deepClone(INITIAL_PAPERS),
  activePaperId: persisted?.activePaperId || INITIAL_PAPERS[0].id,

  // UI transient
  cmdOpen: false,
  notifOpen: false,
  previewQuestionModalId: null,
  autoAssembleOpen: false,
  toasts: []
};

const listeners = new Set();

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function persist() {
  try {
    const payload = {
      lang: state.lang,
      theme: state.theme,
      accent: state.accent,
      sidebarCollapsed: state.sidebarCollapsed,
      schoolHeader: state.schoolHeader,
      activeRoute: state.activeRoute,
      openTabs: state.openTabs,
      questions: state.questions,
      papers: state.papers,
      activePaperId: state.activePaperId
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota errors
  }
}

export function notify(save = true) {
  if (save) persist();
  document.documentElement.setAttribute('data-theme', state.theme);
  document.documentElement.setAttribute('data-accent', state.accent);
  listeners.forEach(fn => fn());
}

export function t(path) {
  const dict = I18N[state.lang] || I18N.zh;
  return path.split('.').reduce((acc, k) => (acc && acc[k] !== undefined ? acc[k] : path), dict);
}

export function toast(message) {
  const id = Date.now() + Math.random();
  state.toasts.push({ id, message });
  notify(false);
  setTimeout(() => {
    state.toasts = state.toasts.filter(x => x.id !== id);
    notify(false);
  }, 2600);
}

export function navigate(route) {
  state.activeRoute = route;
  if (!state.openTabs.includes(route)) {
    state.openTabs.push(route);
  }
  state.cmdOpen = false;
  state.notifOpen = false;
  notify();
}

export function closeTab(route) {
  if (state.openTabs.length <= 1) return;
  const idx = state.openTabs.indexOf(route);
  state.openTabs = state.openTabs.filter(r => r !== route);
  if (state.activeRoute === route) {
    state.activeRoute = state.openTabs[Math.max(0, idx - 1)] || state.openTabs[0];
  }
  notify();
}

export function getActivePaper() {
  let paper = state.papers.find(p => p.id === state.activePaperId);
  if (!paper && state.papers.length > 0) {
    paper = state.papers[0];
    state.activePaperId = paper.id;
  }
  return paper;
}

export function getQuestionById(qId) {
  return state.questions.find(q => q.id === qId);
}

export function getPaperQuestionIds(paper = getActivePaper()) {
  if (!paper) return new Set();
  const ids = new Set();
  paper.sections.forEach(sec => sec.items.forEach(it => ids.add(it.qId)));
  return ids;
}

export function computePaperStats(paper = getActivePaper()) {
  if (!paper) {
    return { count: 0, totalScore: 0, avgDifficulty: 0, diffMap: { easy: 0, medium: 0, hard: 0 }, typeScore: {}, knowledgeMap: {} };
  }
  const diffWeights = { easy: 0.82, medium: 0.62, hard: 0.38 };
  let count = 0;
  let totalScore = 0;
  let diffWeighted = 0;
  const diffMap = { easy: 0, medium: 0, hard: 0 };
  const typeScore = {};
  const knowledgeMap = {};

  paper.sections.forEach(sec => {
    sec.items.forEach(it => {
      const q = getQuestionById(it.qId);
      if (!q) return;
      const sc = Number(it.score) || 0;
      count += 1;
      totalScore += sc;
      diffWeighted += (diffWeights[q.difficulty] || 0.62) * Math.max(sc, 1);
      diffMap[q.difficulty] = (diffMap[q.difficulty] || 0) + 1;
      typeScore[q.type] = (typeScore[q.type] || 0) + sc;
      knowledgeMap[q.knowledge] = (knowledgeMap[q.knowledge] || 0) + sc;
    });
  });

  const avgDifficulty = totalScore > 0 ? +(diffWeighted / totalScore).toFixed(2) : 0;
  return { count, totalScore, avgDifficulty, diffMap, typeScore, knowledgeMap };
}

export function toggleQuestionInActivePaper(qId) {
  const paper = getActivePaper();
  const q = getQuestionById(qId);
  if (!paper || !q) return;

  // Check if exists -> remove
  let removed = false;
  paper.sections.forEach(sec => {
    const before = sec.items.length;
    sec.items = sec.items.filter(it => it.qId !== qId);
    if (sec.items.length < before) removed = true;
  });

  if (removed) {
    paper.sections = paper.sections.filter(sec => sec.items.length > 0);
    paper.updatedAt = formatNow();
    toast(`已从当前试卷移出试题 ${qId}`);
    notify();
    return;
  }

  // Add to matching section or create one
  const sectionTitles = {
    single: '单项选择题',
    multiple: '多项选择题',
    boolean: '判断题',
    fill: '填空题',
    essay: '简答与综合题'
  };
  let targetSec = paper.sections.find(sec => sec.type === q.type);
  if (!targetSec) {
    const cnNums = ['一', '二', '三', '四', '五', '六', '七', '八'];
    const num = cnNums[paper.sections.length] || String(paper.sections.length + 1);
    targetSec = {
      id: 'sec-' + Date.now(),
      title: `${num}、${sectionTitles[q.type] || '综合题'}`,
      desc: '按题型自动归类',
      type: q.type,
      items: []
    };
    paper.sections.push(targetSec);
  }
  targetSec.items.push({ qId: q.id, score: q.score || 5 });
  paper.updatedAt = formatNow();
  toast(`已将 ${qId} 加入当前试卷《${paper.title.slice(0, 12)}…》`);
  notify();
}

export function createNewPaper() {
  const nextNum = 49 + state.papers.length;
  const newPaper = {
    id: `EXM-2026-0${nextNum}`,
    title: `新建自定义组合试卷 #${nextNum}`,
    subtitle: '闭卷考试 · 答题时间 90 分钟 · 满分 100 分',
    subject: '计算机与软件工程',
    duration: 90,
    showSeal: true,
    author: '张明远',
    authorEmail: 'zhang.my@edu.cn',
    avatarColor: '#5B5CE6',
    status: 'composing',
    updatedAt: formatNow(),
    sections: [
      { id: 'sec-' + Date.now() + '1', title: '一、单项选择题', desc: '每题 5 分', type: 'single', items: [{ qId: 'Q-1001', score: 5 }, { qId: 'Q-1003', score: 5 }] },
      { id: 'sec-' + Date.now() + '2', title: '二、简答题', desc: '逻辑清晰即可得分', type: 'essay', items: [{ qId: 'Q-1021', score: 15 }] }
    ]
  };
  state.papers.unshift(newPaper);
  state.activePaperId = newPaper.id;
  navigate('composer');
  toast(`已创建新试卷 ${newPaper.id}`);
}

export function smartAssemblePaper(config) {
  const paper = getActivePaper();
  if (!paper) return;
  const { subject, counts, difficultyPref } = config;
  const pool = state.questions.filter(q => subject === 'all' || q.subject === subject);

  const pickByType = (type, need) => {
    if (!need || need <= 0) return [];
    let candidates = pool.filter(q => q.type === type);
    if (difficultyPref !== 'balanced') {
      candidates.sort((a, b) => (a.difficulty === difficultyPref ? -1 : 1) - (b.difficulty === difficultyPref ? -1 : 1));
    } else {
      const order = { easy: 1, medium: 2, hard: 3 };
      candidates.sort((a, b) => (order[a.difficulty] || 2) - (order[b.difficulty] || 2));
    }
    return candidates.slice(0, need);
  };

  const sectionSpecs = [
    { type: 'single', name: '单项选择题', defaultScore: 5, desc: '每小题只有一个最符合题意的选项' },
    { type: 'multiple', name: '多项选择题', defaultScore: 8, desc: '错选不得分，少选得一半分' },
    { type: 'boolean', name: '判断题', defaultScore: 4, desc: '判断下列说法正确与否' },
    { type: 'fill', name: '填空题', defaultScore: 5, desc: '请在横线处填入准确内容' },
    { type: 'essay', name: '简答与综合题', defaultScore: 15, desc: '请写出完整分析或计算过程' }
  ];
  const cnNums = ['一', '二', '三', '四', '五'];
  const newSections = [];
  let totalPicked = 0;

  sectionSpecs.forEach(spec => {
    const picked = pickByType(spec.type, Number(counts[spec.type]) || 0);
    if (picked.length > 0) {
      const num = cnNums[newSections.length] || String(newSections.length + 1);
      newSections.push({
        id: 'sec-' + Date.now() + '-' + spec.type,
        title: `${num}、${spec.name}`,
        desc: spec.desc,
        type: spec.type,
        items: picked.map(q => ({ qId: q.id, score: q.score || spec.defaultScore }))
      });
      totalPicked += picked.length;
    }
  });

  if (totalPicked === 0) {
    toast('当前筛选条件下未匹配到足够试题，请放宽学科限制');
    return;
  }

  paper.sections = newSections;
  paper.updatedAt = formatNow();
  state.autoAssembleOpen = false;
  toast(`智能组卷完成！已自动抽取 ${totalPicked} 道试题并完成分节排版`);
  notify();
}

export function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  state.questions = deepClone(INITIAL_QUESTIONS);
  state.papers = deepClone(INITIAL_PAPERS);
  state.activePaperId = INITIAL_PAPERS[0].id;
  state.accent = 'indigo';
  state.theme = 'light';
  state.schoolHeader = '智慧教研中心 · 标准化命题与组卷系统';
  toast('已恢复默认演示题库与试卷数据');
  notify();
}

export function formatNow() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
