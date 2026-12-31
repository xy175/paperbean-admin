import {
  state,
  subscribe,
  notify,
  toast,
  navigate,
  closeTab,
  getActivePaper,
  getQuestionById,
  toggleQuestionInActivePaper,
  createNewPaper,
  smartAssemblePaper,
  resetDemoData,
  formatNow,
  escHtml,
  formatMultiline,
  loadInitialData,
  saveQuestionRecord,
  importBackupData
} from './state/store.js';
import { renderShell } from './components/shell.js';
import { renderDashboard } from './views/dashboard.js';
import { renderBlueprint } from './views/blueprint.js';
import { renderQuestionBank } from './views/questionBank.js';
import { renderKnowledgeTree } from './views/knowledgeTree.js';
import { renderArchive } from './views/archive.js';
import { renderQuestionEditor } from './views/questionEditor.js';
import { renderComposer } from './views/composer.js';
import { renderPapers } from './views/papers.js';
import { renderPreview } from './views/preview.js';
import { renderSettings } from './views/settings.js';

const appEl = document.getElementById('app');

function renderCurrentView() {
  if (state.loading) {
    return `<div class="card empty-state" style="padding:64px 20px;"><h4>正在加载初中数学全量题库与本地资料索引…</h4><p>请稍候片刻</p></div>`;
  }
  if (state.loadError) {
    return `<div class="card empty-state" style="padding:64px 20px;"><h4>题库数据加载失败</h4><p>${escHtml(state.loadError)}</p></div>`;
  }
  switch (state.activeRoute) {
    case 'dashboard': return renderDashboard();
    case 'blueprint': return renderBlueprint();
    case 'bank': return renderQuestionBank();
    case 'knowledge': return renderKnowledgeTree();
    case 'archive': return renderArchive();
    case 'editor': return renderQuestionEditor();
    case 'composer': return renderComposer();
    case 'papers': return renderPapers();
    case 'preview': return renderPreview();
    case 'settings': return renderSettings();
    default: return renderDashboard();
  }
}

function render() {
  // Preserve focus info for search inputs
  const activeEl = document.activeElement;
  const focusSelector = activeEl?.hasAttribute('data-dash-search')
    ? '[data-dash-search]'
    : activeEl?.getAttribute('data-bank-filter') === 'keyword'
      ? '[data-bank-filter="keyword"]'
      : activeEl?.getAttribute('data-archive-filter') === 'keyword'
        ? '[data-archive-filter="keyword"]'
        : activeEl?.id === 'cmdSearchInput'
          ? '#cmdSearchInput'
          : null;
  const selStart = activeEl?.selectionStart;

  appEl.innerHTML = renderShell(renderCurrentView());
  bindInteractiveCharts();
  bindDragAndDrop();

  if (focusSelector) {
    const el = appEl.querySelector(focusSelector);
    if (el) {
      el.focus();
      if (typeof selStart === 'number' && el.setSelectionRange) {
        el.setSelectionRange(selStart, selStart);
      }
    }
  }
}

function bindInteractiveCharts() {
  const boxes = appEl.querySelectorAll('[data-dual-chart]');
  boxes.forEach(box => {
    const tooltip = box.querySelector('[data-tooltip]');
    box.querySelectorAll('.chart-hit').forEach(hit => {
      hit.addEventListener('mouseenter', e => {
        const { label, a, b, aname, bname } = e.target.dataset;
        tooltip.innerHTML = `
          <div style="font-weight:700;margin-bottom:4px;">${label}</div>
          <div style="display:flex;align-items:center;gap:6px;"><span style="width:7px;height:7px;border-radius:50%;background:#5B5CE6;display:inline-block;"></span>${aname}: <strong>${a}</strong></div>
          <div style="display:flex;align-items:center;gap:6px;"><span style="width:7px;height:7px;border-radius:50%;background:#10B981;display:inline-block;"></span>${bname}: <strong>${b}</strong></div>
        `;
        tooltip.style.opacity = '1';
      });
      hit.addEventListener('mousemove', e => {
        const rect = box.getBoundingClientRect();
        const x = Math.min(rect.width - 140, Math.max(12, e.clientX - rect.left + 14));
        const y = Math.max(8, e.clientY - rect.top - 52);
        tooltip.style.left = `${x}px`;
        tooltip.style.top = `${y}px`;
      });
      hit.addEventListener('mouseleave', () => {
        tooltip.style.opacity = '0';
      });
    });
  });
}

let dragSource = null;
function bindDragAndDrop() {
  const items = appEl.querySelectorAll('.composer-q-item[draggable="true"]');
  items.forEach(el => {
    el.addEventListener('dragstart', e => {
      dragSource = { sec: Number(el.dataset.dragSec), item: Number(el.dataset.dragItem) };
      el.classList.add('is-dragging');
      e.dataTransfer.effectAllowed = 'move';
    });
    el.addEventListener('dragend', () => {
      el.classList.remove('is-dragging');
      appEl.querySelectorAll('.drag-over').forEach(x => x.classList.remove('drag-over'));
      dragSource = null;
    });
    el.addEventListener('dragover', e => {
      e.preventDefault();
      el.classList.add('drag-over');
    });
    el.addEventListener('dragleave', () => {
      el.classList.remove('drag-over');
    });
    el.addEventListener('drop', e => {
      e.preventDefault();
      el.classList.remove('drag-over');
      if (!dragSource) return;
      const targetSec = Number(el.dataset.dragSec);
      const targetItem = Number(el.dataset.dragItem);
      if (dragSource.sec === targetSec && dragSource.item === targetItem) return;
      const paper = getActivePaper();
      if (!paper) return;
      const [moved] = paper.sections[dragSource.sec].items.splice(dragSource.item, 1);
      paper.sections[targetSec].items.splice(targetItem, 0, moved);
      paper.updatedAt = formatNow();
      toast('已调整试题顺序');
      notify();
    });
  });
}

function downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function buildPaperMarkdown(paper) {
  let md = `# ${paper.title}\n\n> ${paper.subtitle}\n\n`;
  let idx = 0;
  paper.sections.forEach(sec => {
    const secScore = sec.items.reduce((s, it) => s + (Number(it.score) || 0), 0);
    md += `## ${sec.title}（共 ${sec.items.length} 题，${secScore} 分）\n\n`;
    sec.items.forEach(it => {
      const q = getQuestionById(it.qId);
      if (!q) return;
      idx += 1;
      md += `${idx}. ${q.stem}（${it.score} 分）\n`;
      if (q.options && q.options.length) {
        q.options.forEach(opt => { md += `   - ${opt}\n`; });
      }
      md += `\n   **参考答案**：${q.answer}\n   **解析**：${q.explanation}\n\n`;
    });
  });
  return md;
}

// Global Click Delegation
appEl.addEventListener('click', e => {
  const closeTabEl = e.target.closest('[data-close-tab]');
  if (closeTabEl) {
    e.stopPropagation();
    closeTab(closeTabEl.dataset.closeTab);
    return;
  }

  const navEl = e.target.closest('[data-nav]');
  if (navEl) {
    navigate(navEl.dataset.nav);
    return;
  }

  const trendEl = e.target.closest('[data-trend]');
  if (trendEl) {
    state.trendRange = trendEl.dataset.trend;
    notify(false);
    return;
  }

  const dashStatusEl = e.target.closest('[data-dash-status]');
  if (dashStatusEl) {
    state.dashboardStatusFilter = dashStatusEl.dataset.dashStatus;
    state.dashboardPage = 1;
    notify(false);
    return;
  }

  const dashPageEl = e.target.closest('[data-dash-page]');
  if (dashPageEl && !dashPageEl.disabled) {
    state.dashboardPage = Number(dashPageEl.dataset.dashPage);
    notify(false);
    return;
  }

  const bankPageEl = e.target.closest('[data-bank-page]');
  if (bankPageEl && !bankPageEl.disabled) {
    state.bankPage = Number(bankPageEl.dataset.bankPage);
    notify(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const kpPageEl = e.target.closest('[data-kp-page]');
  if (kpPageEl && !kpPageEl.disabled) {
    state.kpPage = Number(kpPageEl.dataset.kpPage);
    notify(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const archivePageEl = e.target.closest('[data-archive-page]');
  if (archivePageEl && !archivePageEl.disabled) {
    state.archivePage = Number(archivePageEl.dataset.archivePage);
    notify(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  const copyPathEl = e.target.closest('[data-copy-path]');
  if (copyPathEl) {
    const p = copyPathEl.dataset.copyPath;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(p).then(() => toast('已复制本地路径到剪贴板')).catch(() => toast(p));
    } else {
      toast(p);
    }
    return;
  }

  const openPaperEl = e.target.closest('[data-open-paper]');
  if (openPaperEl) {
    state.activePaperId = openPaperEl.dataset.openPaper;
    navigate('composer');
    return;
  }

  const previewPaperEl = e.target.closest('[data-preview-paper]');
  if (previewPaperEl) {
    state.activePaperId = previewPaperEl.dataset.previewPaper;
    navigate('preview');
    return;
  }

  const dupPaperEl = e.target.closest('[data-duplicate-paper]');
  if (dupPaperEl) {
    const src = state.papers.find(p => p.id === dupPaperEl.dataset.duplicatePaper);
    if (src) {
      const clone = JSON.parse(JSON.stringify(src));
      clone.id = `EXM-2026-0${50 + state.papers.length}`;
      clone.title = src.title.replace('（A卷）', '') + '（B卷副本）';
      clone.status = 'composing';
      clone.updatedAt = formatNow();
      state.papers.unshift(clone);
      state.activePaperId = clone.id;
      toast(`已派生新试卷副本 ${clone.id}`);
      notify();
    }
    return;
  }

  const delPaperEl = e.target.closest('[data-delete-paper]');
  if (delPaperEl) {
    const pid = delPaperEl.dataset.deletePaper;
    state.papers = state.papers.filter(p => p.id !== pid);
    if (state.activePaperId === pid && state.papers.length) {
      state.activePaperId = state.papers[0].id;
    }
    toast(`已删除试卷 ${pid}`);
    notify();
    return;
  }

  const toggleQEl = e.target.closest('[data-toggle-q]');
  if (toggleQEl) {
    toggleQuestionInActivePaper(toggleQEl.dataset.toggleQ);
    return;
  }

  const viewQEl = e.target.closest('[data-view-q]');
  if (viewQEl) {
    state.previewQuestionModalId = viewQEl.dataset.viewQ;
    notify(false);
    return;
  }

  const editQEl = e.target.closest('[data-edit-q]');
  if (editQEl) {
    state.editingQuestionId = editQEl.dataset.editQ;
    navigate('editor');
    return;
  }

  const moveQEl = e.target.closest('[data-move-q]');
  if (moveQEl && !moveQEl.disabled) {
    const [sIdx, iIdx, delta] = moveQEl.dataset.moveQ.split(':').map(Number);
    const paper = getActivePaper();
    const items = paper.sections[sIdx].items;
    const target = iIdx + delta;
    if (target >= 0 && target < items.length) {
      [items[iIdx], items[target]] = [items[target], items[iIdx]];
      paper.updatedAt = formatNow();
      notify();
    }
    return;
  }

  const swapQEl = e.target.closest('[data-swap-q]');
  if (swapQEl) {
    const [sIdx, iIdx] = swapQEl.dataset.swapQ.split(':').map(Number);
    const paper = getActivePaper();
    const curItem = paper.sections[sIdx].items[iIdx];
    const curQ = getQuestionById(curItem.qId);
    const usedIds = new Set(paper.sections.flatMap(s => s.items.map(it => it.qId)));
    const candidate = state.questions.find(q => q.type === curQ?.type && !usedIds.has(q.id));
    if (!candidate) {
      toast('题库中暂无更多未使用的同题型候选试题');
      return;
    }
    curItem.qId = candidate.id;
    paper.updatedAt = formatNow();
    toast(`已替换为同题型试题 ${candidate.id}`);
    notify();
    return;
  }

  const removeQEl = e.target.closest('[data-remove-q]');
  if (removeQEl) {
    const [sIdx, iIdx] = removeQEl.dataset.removeQ.split(':').map(Number);
    const paper = getActivePaper();
    paper.sections[sIdx].items.splice(iIdx, 1);
    paper.updatedAt = formatNow();
    toast('已从大题中移除该试题');
    notify();
    return;
  }

  const uniformScoreEl = e.target.closest('[data-sec-uniform-score]');
  if (uniformScoreEl) {
    const sIdx = Number(uniformScoreEl.dataset.secUniformScore);
    const val = window.prompt('请输入本大题每道小题的统一分值：', '5');
    const num = Number(val);
    if (num > 0) {
      const paper = getActivePaper();
      paper.sections[sIdx].items.forEach(it => { it.score = num; });
      paper.updatedAt = formatNow();
      toast(`已将本大题全部试题设为每题 ${num} 分`);
      notify();
    }
    return;
  }

  const removeSecEl = e.target.closest('[data-remove-section]');
  if (removeSecEl) {
    const sIdx = Number(removeSecEl.dataset.removeSection);
    const paper = getActivePaper();
    paper.sections.splice(sIdx, 1);
    paper.updatedAt = formatNow();
    toast('已删除大题分组');
    notify();
    return;
  }

  const kpEl = e.target.closest('[data-select-kp]');
  if (kpEl) {
    state.selectedKnowledge = kpEl.dataset.selectKp;
    state.kpPage = 1;
    notify(false);
    return;
  }

  const filterBankKp = e.target.closest('[data-filter-bank-kp]');
  if (filterBankKp) {
    state.bankFilters.knowledge = filterBankKp.dataset.filterBankKp;
    state.bankFilters.subject = 'all';
    state.bankPage = 1;
    navigate('bank');
    return;
  }

  const previewModeEl = e.target.closest('[data-preview-mode]');
  if (previewModeEl) {
    state.previewMode = previewModeEl.dataset.previewMode;
    notify(false);
    return;
  }

  const setThemeEl = e.target.closest('[data-set-theme]');
  if (setThemeEl) {
    state.theme = setThemeEl.dataset.setTheme;
    notify();
    return;
  }

  const setAccentEl = e.target.closest('[data-set-accent]');
  if (setAccentEl) {
    state.accent = setAccentEl.dataset.setAccent;
    toast('已切换主题品牌配色');
    notify();
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (actionEl) {
    const act = actionEl.dataset.action;
    if (act === 'toggle-sidebar') {
      state.sidebarCollapsed = !state.sidebarCollapsed;
      notify();
    } else if (act === 'toggle-theme') {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      notify();
    } else if (act === 'toggle-lang') {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      notify();
    } else if (act === 'toggle-notif') {
      state.notifOpen = !state.notifOpen;
      notify(false);
    } else if (act === 'toggle-fullscreen') {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } else if (act === 'open-cmd') {
      state.cmdOpen = true;
      notify(false);
    } else if (act === 'close-modals') {
      state.cmdOpen = false;
      state.previewQuestionModalId = null;
      notify(false);
    } else if (act === 'new-paper') {
      createNewPaper();
    } else if (act === 'toggle-auto-assemble') {
      state.autoAssembleOpen = !state.autoAssembleOpen;
      notify(false);
    } else if (act === 'add-section') {
      const paper = getActivePaper();
      const cnNums = ['一', '二', '三', '四', '五', '六', '七', '八'];
      const num = cnNums[paper.sections.length] || String(paper.sections.length + 1);
      paper.sections.push({
        id: 'sec-' + Date.now(),
        title: `${num}、自定义大题`,
        desc: '请从题库添加试题',
        type: 'single',
        items: []
      });
      toast('已新增大题分组');
      notify();
    } else if (act === 'reset-bank-filters') {
      state.bankFilters = { subject: 'all', type: 'all', difficulty: 'all', knowledge: 'all', keyword: '' };
      state.bankPage = 1;
      notify(false);
    } else if (act === 'reset-archive-filters') {
      state.archiveFilters = { grade: 'all', edition: 'all', kind: 'all', ext: 'all', keyword: '' };
      state.archivePage = 1;
      notify(false);
    } else if (act === 'clear-edit-q') {
      state.editingQuestionId = null;
      notify(false);
    } else if (act === 'print-paper') {
      window.print();
    } else if (act === 'export-csv') {
      const header = 'ID,Title,Subject,Author,Status,UpdatedAt\n';
      const rows = state.papers.map(p => `${p.id},"${p.title}","${p.subject}","${p.author}",${p.status},"${p.updatedAt}"`).join('\n');
      downloadFile('paperbean-exam-papers.csv', '\uFEFF' + header + rows, 'text/csv;charset=utf-8');
      toast('已导出试卷汇总 CSV 文件');
    } else if (act === 'export-paper-md') {
      const paper = getActivePaper();
      downloadFile(`${paper.id}.md`, buildPaperMarkdown(paper), 'text/markdown;charset=utf-8');
      toast('已导出 Markdown 格式试卷');
    } else if (act === 'export-paper-json') {
      const paper = getActivePaper();
      const payload = {
        ...paper,
        resolvedQuestions: paper.sections.flatMap(s => s.items.map(it => ({ ...it, detail: getQuestionById(it.qId) })))
      };
      downloadFile(`${paper.id}.json`, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
      toast('已导出结构化 JSON 试卷数据');
    } else if (act === 'export-paper-html') {
      const sheet = document.getElementById('a4Sheet');
      const html = `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8"><title>${escHtml(getActivePaper().title)}</title><style>body{font-family:"SimSun","Microsoft YaHei",serif;padding:24px;color:#111;max-width:820px;margin:auto;line-height:1.7}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{border:1px solid #333;padding:6px;text-align:center}.a4-seal-strip{display:none}.a4-options{display:grid;grid-template-columns:1fr 1fr;gap:4px 16px;margin:4px 0 8px 20px}.a4-answer-box{background:#f5f6ff;border-left:3px solid #5B5CE6;padding:8px 12px;margin:6px 0 12px 20px;font-size:13px}.q-figures{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin:8px 0}.q-figure-img{max-height:180px;max-width:100%;object-fit:contain}.q-option-images{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:8px 0 8px 20px}.q-option-img-item{display:flex;align-items:center;gap:6px}.q-option-img-item img{max-height:95px;max-width:100%;object-fit:contain}</style></head><body>${sheet ? sheet.innerHTML : ''}</body></html>`;
      downloadFile(`${getActivePaper().id}.html`, html, 'text/html;charset=utf-8');
      toast('已导出可打印独立 HTML 试卷');
    } else if (act === 'export-backup-json') {
      const backup = { exportedAt: new Date().toISOString(), questions: state.questions, papers: state.papers };
      downloadFile('paperbean-full-backup.json', JSON.stringify(backup, null, 2), 'application/json;charset=utf-8');
      toast('已导出全量题库与试卷备份');
    } else if (act === 'reset-demo') {
      resetDemoData();
    }
  }
});

// Input & Change Delegation
appEl.addEventListener('input', e => {
  const tEl = e.target;
  if (tEl.hasAttribute('data-dash-search')) {
    state.dashboardSearch = tEl.value;
    state.dashboardPage = 1;
    notify(false);
    return;
  }

  if (tEl.hasAttribute('data-bank-filter')) {
    const key = tEl.dataset.bankFilter;
    state.bankFilters[key] = tEl.value;
    if (key === 'subject') state.bankFilters.knowledge = 'all';
    state.bankPage = 1;
    notify(false);
    return;
  }

  if (tEl.hasAttribute('data-archive-filter')) {
    const key = tEl.dataset.archiveFilter;
    state.archiveFilters[key] = tEl.value;
    state.archivePage = 1;
    notify(false);
    return;
  }

  if (tEl.hasAttribute('data-paper-field')) {
    const paper = getActivePaper();
    const field = tEl.dataset.paperField;
    paper[field] = field === 'duration' ? Number(tEl.value) : tEl.value;
    paper.updatedAt = formatNow();
    notify();
    return;
  }

  if (tEl.hasAttribute('data-sec-title')) {
    const paper = getActivePaper();
    paper.sections[Number(tEl.dataset.secTitle)].title = tEl.value;
    notify();
    return;
  }

  if (tEl.hasAttribute('data-item-score')) {
    const [sIdx, iIdx] = tEl.dataset.itemScore.split(':').map(Number);
    const paper = getActivePaper();
    paper.sections[sIdx].items[iIdx].score = Math.max(1, Number(tEl.value) || 1);
    paper.updatedAt = formatNow();
    notify();
    return;
  }

  if (tEl.hasAttribute('data-school-header')) {
    state.schoolHeader = tEl.value;
    notify();
    return;
  }

  if (tEl.id === 'cmdSearchInput') {
    const kw = tEl.value.trim().toLowerCase();
    const container = document.getElementById('cmdResults');
    if (!container) return;
    if (!kw) return;
    const matchedQs = state.questions.filter(q => q.stem.toLowerCase().includes(kw) || q.knowledge.toLowerCase().includes(kw) || q.id.toLowerCase().includes(kw)).slice(0, 6);
    const matchedPapers = state.papers.filter(p => p.title.toLowerCase().includes(kw) || p.id.toLowerCase().includes(kw)).slice(0, 4);
    container.innerHTML = `
      <div style="font-size:11px;font-weight:600;color:var(--text-subtle);padding:4px 10px 6px;">匹配试题 (${matchedQs.length})</div>
      ${matchedQs.length ? matchedQs.map(q => `
        <button class="cmd-item" data-view-q="${escHtml(q.id)}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(q.id)} · ${escHtml(q.stem)}</span>
          <span class="tag">${escHtml(q.knowledge)}</span>
        </button>
      `).join('') : '<div style="padding:8px 12px;color:var(--text-muted);font-size:12.5px;">无匹配试题</div>'}
      <div style="font-size:11px;font-weight:600;color:var(--text-subtle);padding:10px 10px 6px;">匹配试卷 (${matchedPapers.length})</div>
      ${matchedPapers.map(p => `
        <button class="cmd-item" data-open-paper="${escHtml(p.id)}">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escHtml(p.id)} · ${escHtml(p.title)}</span>
          <span class="tag">编辑</span>
        </button>
      `).join('')}
    `;
  }

  // Live preview in Question Editor
  if (tEl.closest('#questionEditorForm')) {
    const form = document.getElementById('questionEditorForm');
    const preview = document.getElementById('editorLivePreview');
    if (form && preview) {
      const fd = new FormData(form);
      const stem = fd.get('stem') || '请输入题干内容…';
      const opts = String(fd.get('options') || '').split('\n').map(s => s.trim()).filter(Boolean);
      preview.innerHTML = `
        <div style="display:flex;gap:6px;margin-bottom:8px;">
          <span class="badge badge-info">${escHtml(fd.get('type'))}</span>
          <span class="badge badge-warning">${escHtml(fd.get('difficulty'))}</span>
          <span class="tag">${escHtml(fd.get('score'))} 分</span>
        </div>
        <div style="font-weight:600;line-height:1.6;margin-bottom:8px;">${formatMultiline(stem)}</div>
        ${opts.length ? `<div style="font-size:13px;color:var(--text-secondary);display:grid;gap:4px;">${opts.map(o => `<div>${escHtml(o)}</div>`).join('')}</div>` : ''}
      `;
    }
  }
});

appEl.addEventListener('change', e => {
  const tEl = e.target;
  if (tEl.hasAttribute('data-switch-paper')) {
    state.activePaperId = tEl.value;
    notify();
    return;
  }

  if (tEl.hasAttribute('data-paper-seal')) {
    const paper = getActivePaper();
    paper.showSeal = tEl.checked;
    notify();
    return;
  }

  if (tEl.id === 'importBackupInput' && tEl.files?.[0]) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.questions) && Array.isArray(parsed.papers)) {
          importBackupData(parsed.questions, parsed.papers);
        } else {
          toast('JSON 格式不符合 PaperBean 备份规范');
        }
      } catch {
        toast('无法解析 JSON 文件');
      }
    };
    reader.readAsText(tEl.files[0]);
  }
});

// Form Submit Delegation
appEl.addEventListener('submit', e => {
  if (e.target.id === 'autoAssembleForm') {
    e.preventDefault();
    const fd = new FormData(e.target);
    smartAssemblePaper({
      subject: fd.get('subject'),
      difficultyPref: fd.get('difficultyPref'),
      counts: {
        single: Number(fd.get('single')),
        multiple: Number(fd.get('multiple')),
        boolean: Number(fd.get('boolean')),
        fill: Number(fd.get('fill')),
        essay: Number(fd.get('essay'))
      }
    });
    return;
  }

  if (e.target.id === 'questionEditorForm') {
    e.preventDefault();
    const fd = new FormData(e.target);
    const existingId = String(fd.get('id') || '').trim();
    const options = String(fd.get('options') || '').split('\n').map(s => s.trim()).filter(Boolean);
    const existingQ = existingId ? state.questions.find(item => item.id === existingId) : null;
    const qObj = {
      id: existingId || `MATH-${1001 + state.questions.length + Math.floor(Math.random() * 90)}`,
      subject: String(fd.get('subject')).trim(),
      knowledge: String(fd.get('knowledge')).trim(),
      chapter: String(fd.get('chapter')).trim(),
      type: String(fd.get('type')),
      difficulty: String(fd.get('difficulty')),
      score: Number(fd.get('score')) || 5,
      stem: String(fd.get('stem')).trim(),
      options,
      answer: String(fd.get('answer')).trim(),
      explanation: String(fd.get('explanation')).trim() || '暂无解析说明。',
      author: existingQ?.author || '数学教研组',
      updatedAt: formatNow().slice(0, 10),
      ...(existingQ?.images ? { images: existingQ.images } : {}),
      ...(existingQ?.optionImages ? { optionImages: existingQ.optionImages } : {})
    };

    if (existingId) {
      saveQuestionRecord(qObj, true);
      state.editingQuestionId = null;
      toast(`已更新试题 ${existingId}`);
      navigate('bank');
    } else {
      saveQuestionRecord(qObj, false);
      if (fd.get('addToPaper')) {
        toggleQuestionInActivePaper(qObj.id);
      } else {
        toast(`新试题 ${qObj.id} 已入库`);
      }
      navigate('bank');
    }
  }
});

// Keyboard Shortcuts (Ctrl+K / Cmd+K & ESC)
window.addEventListener('keydown', e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    state.cmdOpen = !state.cmdOpen;
    notify(false);
  } else if (e.key === 'Escape') {
    if (state.cmdOpen || state.previewQuestionModalId || state.notifOpen) {
      state.cmdOpen = false;
      state.previewQuestionModalId = null;
      state.notifOpen = false;
      notify(false);
    }
  }
});

// Initial Bootstrap
document.documentElement.setAttribute('data-theme', state.theme);
document.documentElement.setAttribute('data-accent', state.accent);
subscribe(render);
render();
loadInitialData();
