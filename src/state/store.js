import { KNOWLEDGE_TREE } from '../data/seed.js';
import { I18N } from '../data/i18n.js';

const STORAGE_KEY = 'paperbean_admin_state_v3_full_math';
const LEGACY_KEYS = ['paperbean_admin_state_v2_math', 'paperbean_admin_state_v1'];
const IDB_NAME = 'paperbean_math_db';
const IDB_STORE = 'backups';

let builtinQuestions = [];
let builtinPapers = [];

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function formatMultiline(str) {
  return escHtml(str).replace(/\n/g, '<br />');
}

export function renderQuestionImages(q, { compact = false, print = false } = {}) {
  let html = '';
  if (q.images && q.images.length) {
    const cls = print ? 'q-figures q-figures-print' : (compact ? 'q-figures q-figures-compact' : 'q-figures');
    html += `<div class="${cls}">${q.images.map(src => `<img class="q-figure-img" src="${escHtml(src)}" alt="试题配图" loading="lazy" />`).join('')}</div>`;
  }
  if (q.optionImages && q.optionImages.length) {
    const cls = print ? 'q-option-images q-option-images-print' : (compact ? 'q-option-images q-option-images-compact' : 'q-option-images');
    html += `<div class="${cls}">${q.optionImages.map(opt => `<div class="q-option-img-item"><span class="q-option-img-label">${escHtml(opt.label)}</span><img src="${escHtml(opt.src)}" alt="选项${escHtml(opt.label)}" loading="lazy" /></div>`).join('')}</div>`;
  }
  return html;
}

// Lightweight IndexedDB helper for large custom backup imports (>5MB safe)
function openIdb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) return resolve(null);
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbSet(key, val) {
  try {
    const db = await openIdb();
    if (!db) return;
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch { /* ignore */ }
}

async function idbGet(key) {
  try {
    const db = await openIdb();
    if (!db) return null;
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbClear() {
  try {
    const db = await openIdb();
    if (!db) return;
    await new Promise(resolve => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch { /* ignore */ }
}

function loadPersistedMeta() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    for (const lk of LEGACY_KEYS) {
      const lraw = localStorage.getItem(lk);
      if (lraw) {
        const legacy = JSON.parse(lraw);
        return {
          lang: legacy.lang,
          theme: legacy.theme,
          accent: legacy.accent,
          sidebarCollapsed: legacy.sidebarCollapsed
        };
      }
    }
    return null;
  } catch {
    return null;
  }
}

const persisted = loadPersistedMeta();

export const state = {
  loading: true,
  loadError: null,
  lang: persisted?.lang || 'zh',
  theme: persisted?.theme || 'light',
  accent: persisted?.accent || 'indigo',
  sidebarCollapsed: persisted?.sidebarCollapsed || false,
  schoolHeader: persisted?.schoolHeader || '中学数学教研中心 · 标准化命题与组卷系统',
  activeRoute: persisted?.activeRoute || 'dashboard',
  openTabs: persisted?.openTabs || ['dashboard', 'composer', 'bank', 'archive', 'preview'],
  trendRange: '12m',
  dashboardStatusFilter: 'all',
  dashboardSearch: '',
  dashboardPage: 1,

  // Question Bank Filters & Pagination
  bankFilters: {
    subject: 'all',
    type: 'all',
    difficulty: 'all',
    knowledge: 'all',
    keyword: ''
  },
  bankPage: 1,
  editingQuestionId: null,
  selectedKnowledge: KNOWLEDGE_TREE[0]?.children[0]?.name || '有理数及其运算',
  kpPage: 1,
  previewMode: 'student',

  // Local Archive Filters & Pagination
  archive: [],
  archiveFilters: {
    grade: 'all',
    edition: 'all',
    kind: 'all',
    ext: 'all',
    keyword: ''
  },
  archivePage: 1,

  // Core Data (loaded async from ./data/*.json)
  questions: [],
  papers: [],
  activePaperId: persisted?.activePaperId || '',

  // User delta tracking for lightweight persistence
  addedQuestions: persisted?.addedQuestions || [],
  editedQuestions: persisted?.editedQuestions || {},
  hasImportedOverride: Boolean(persisted?.hasImportedOverride),

  // UI transient
  cmdOpen: false,
  notifOpen: false,
  previewQuestionModalId: null,
  autoAssembleOpen: false,
  toasts: []
};

function mergeBuiltinWithDeltas() {
  const editedMap = state.editedQuestions || {};
  const merged = builtinQuestions.map(q => editedMap[q.id] ? deepClone(editedMap[q.id]) : deepClone(q));
  const added = (state.addedQuestions || []).map(q => deepClone(q));
  return [...added, ...merged];
}

export async function loadInitialData() {
  try {
    const [qRes, pRes, aRes] = await Promise.all([
      fetch('./data/questions.json'),
      fetch('./data/papers.json'),
      fetch('./data/archive.json')
    ]);
    if (!qRes.ok || !pRes.ok) {
      throw new Error(`数据加载失败 (${qRes.status}/${pRes.status})`);
    }
    builtinQuestions = await qRes.json();
    builtinPapers = await pRes.json();
    state.archive = aRes.ok ? await aRes.json() : [];

    if (state.hasImportedOverride) {
      const imported = await idbGet('customBackup');
      if (imported && Array.isArray(imported.questions) && Array.isArray(imported.papers)) {
        state.questions = imported.questions;
        state.papers = imported.papers;
      } else {
        state.hasImportedOverride = false;
        state.questions = mergeBuiltinWithDeltas();
        state.papers = persisted?.papers?.length ? persisted.papers : deepClone(builtinPapers);
      }
    } else {
      state.questions = mergeBuiltinWithDeltas();
      state.papers = persisted?.papers?.length ? persisted.papers : deepClone(builtinPapers);
    }

    if (!state.papers.some(p => p.id === state.activePaperId)) {
      state.activePaperId = state.papers[0]?.id || '';
    }
    state.loading = false;
    state.loadError = null;
    notify(false);
  } catch (err) {
    state.loading = false;
    state.loadError = String(err?.message || err);
    notify(false);
  }
}

export function getKnowledgeTree() {
  const treeMap = new Map();

  KNOWLEDGE_TREE.forEach(subj => {
    const childMap = new Map();
    subj.children.forEach(kp => {
      childMap.set(kp.name, {
        id: kp.id,
        name: kp.name,
        chapters: new Set(kp.chapters || [])
      });
    });
    treeMap.set(subj.name, {
      id: subj.id,
      name: subj.name,
      children: childMap
    });
  });

  state.questions.forEach(q => {
    const subjName = (q.subject || '未分类学科').trim();
    const kpName = (q.knowledge || '综合模块').trim();
    const chapName = (q.chapter || '').trim();
    if (!treeMap.has(subjName)) {
      treeMap.set(subjName, {
        id: 'subj-custom-' + treeMap.size,
        name: subjName,
        children: new Map()
      });
    }
    const subjNode = treeMap.get(subjName);
    if (!subjNode.children.has(kpName)) {
      subjNode.children.set(kpName, {
        id: 'kp-custom-' + subjNode.children.size,
        name: kpName,
        chapters: new Set()
      });
    }
    if (chapName) {
      subjNode.children.get(kpName).chapters.add(chapName);
    }
  });

  const result = [];
  treeMap.forEach(subjNode => {
    const children = [];
    subjNode.children.forEach(kpNode => {
      children.push({
        id: kpNode.id,
        name: kpNode.name,
        chapters: [...kpNode.chapters]
      });
    });
    const hasQuestions = state.questions.some(q => q.subject === subjNode.name);
    const isSeedSubj = KNOWLEDGE_TREE.some(s => s.name === subjNode.name);
    if (hasQuestions || isSeedSubj) {
      result.push({
        id: subjNode.id,
        name: subjNode.name,
        children
      });
    }
  });
  return result;
}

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
      papers: state.papers,
      activePaperId: state.activePaperId,
      addedQuestions: state.addedQuestions,
      editedQuestions: state.editedQuestions,
      hasImportedOverride: state.hasImportedOverride
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    if (state.hasImportedOverride) {
      idbSet('customBackup', { questions: state.questions, papers: state.papers });
    }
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

export function saveQuestionRecord(qObj, isExisting) {
  if (isExisting) {
    const idx = state.questions.findIndex(item => item.id === qObj.id);
    if (idx !== -1) state.questions[idx] = qObj;
    const addedIdx = state.addedQuestions.findIndex(item => item.id === qObj.id);
    if (addedIdx !== -1) {
      state.addedQuestions[addedIdx] = qObj;
    } else {
      state.editedQuestions[qObj.id] = qObj;
    }
  } else {
    state.questions.unshift(qObj);
    state.addedQuestions.unshift(qObj);
  }
}

export async function importBackupData(questions, papers) {
  state.questions = questions;
  state.papers = papers;
  state.activePaperId = papers[0]?.id || state.activePaperId;
  state.hasImportedOverride = true;
  state.addedQuestions = [];
  state.editedQuestions = {};
  state.bankPage = 1;
  state.kpPage = 1;
  await idbSet('customBackup', { questions, papers });
  toast(`备份导入成功！已载入 ${questions.length} 道试题与 ${papers.length} 份试卷`);
  notify();
}

export function createNewPaper() {
  const nextNum = 20 + state.papers.length;
  const defaultSubject = state.questions[0]?.subject || '七年级上册数学';
  const singles = state.questions.filter(q => q.type === 'single').slice(0, 3);
  const fills = state.questions.filter(q => q.type === 'fill').slice(0, 2);
  const essays = state.questions.filter(q => q.type === 'essay').slice(0, 2);
  const sections = [];
  if (singles.length) {
    sections.push({
      id: 'sec-' + Date.now() + '1',
      title: '一、选择题',
      desc: '每小题 3 分',
      type: 'single',
      items: singles.map(q => ({ qId: q.id, score: q.score || 3 }))
    });
  }
  if (fills.length) {
    sections.push({
      id: 'sec-' + Date.now() + '2',
      title: `${sections.length === 0 ? '一' : '二'}、填空题`,
      desc: '每小题 3 分',
      type: 'fill',
      items: fills.map(q => ({ qId: q.id, score: q.score || 3 }))
    });
  }
  if (essays.length) {
    const cn = ['一', '二', '三'][sections.length] || String(sections.length + 1);
    sections.push({
      id: 'sec-' + Date.now() + '3',
      title: `${cn}、解答题`,
      desc: '请写出完整解题过程',
      type: 'essay',
      items: essays.map(q => ({ qId: q.id, score: q.score || 8 }))
    });
  }
  const newPaper = {
    id: `EXM-MATH-0${nextNum}`,
    title: `新建数学组合试卷 #${nextNum}`,
    subtitle: '闭卷考试 · 答题时间 90 分钟',
    subject: defaultSubject,
    duration: 90,
    showSeal: true,
    author: '数学教研组',
    authorEmail: 'math_bank@local',
    avatarColor: '#5B5CE6',
    status: 'composing',
    updatedAt: formatNow(),
    sections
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
    { type: 'single', name: '单项选择题', defaultScore: 3, desc: '每小题只有一个最符合题意的选项' },
    { type: 'multiple', name: '多项选择题', defaultScore: 5, desc: '错选不得分，少选得一半分' },
    { type: 'boolean', name: '判断题', defaultScore: 3, desc: '判断下列说法正确与否' },
    { type: 'fill', name: '填空题', defaultScore: 3, desc: '请在横线处填入准确内容' },
    { type: 'essay', name: '计算与综合解答题', defaultScore: 8, desc: '请写出完整分析或计算过程' }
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

export async function resetDemoData() {
  localStorage.removeItem(STORAGE_KEY);
  await idbClear();
  state.addedQuestions = [];
  state.editedQuestions = {};
  state.hasImportedOverride = false;
  state.questions = deepClone(builtinQuestions);
  state.papers = deepClone(builtinPapers);
  state.activePaperId = builtinPapers[0]?.id || '';
  state.selectedKnowledge = KNOWLEDGE_TREE[0]?.children[0]?.name || state.questions[0]?.knowledge || '';
  state.bankPage = 1;
  state.kpPage = 1;
  state.accent = 'indigo';
  state.theme = 'light';
  state.schoolHeader = '中学数学教研中心 · 标准化命题与组卷系统';
  toast('已恢复默认内置初中数学全量题库与试卷');
  notify();
}

export function formatNow() {
  const d = new Date();
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
