import { state, t, getPaperQuestionIds, getKnowledgeTree, escHtml, formatMultiline, renderQuestionImages } from '../state/store.js';
import { icon } from '../components/icons.js';

function renderKpPagination(curPage, totalPages) {
  const pages = [];
  const add = p => { if (!pages.includes(p)) pages.push(p); };
  add(1);
  for (let p = Math.max(2, curPage - 2); p <= Math.min(totalPages - 1, curPage + 2); p++) add(p);
  if (totalPages > 1) add(totalPages);

  let html = `<button class="page-btn" data-kp-page="${curPage - 1}" ${curPage <= 1 ? 'disabled' : ''}>上一页</button>`;
  let prev = 0;
  for (const p of pages) {
    if (prev && p - prev > 1) html += `<span style="padding:0 4px;color:var(--text-subtle);">…</span>`;
    html += `<button class="page-btn ${p === curPage ? 'is-active' : ''}" data-kp-page="${p}">${p}</button>`;
    prev = p;
  }
  html += `<button class="page-btn" data-kp-page="${curPage + 1}" ${curPage >= totalPages ? 'disabled' : ''}>下一页</button>`;
  return html;
}

export function renderKnowledgeTree() {
  const activeIds = getPaperQuestionIds();
  const tree = getKnowledgeTree();
  const allKps = tree.flatMap(s => s.children.map(c => c.name));
  const selectedKp = allKps.includes(state.selectedKnowledge) ? state.selectedKnowledge : (allKps[0] || '');
  const kpQuestions = state.questions.filter(q => q.knowledge === selectedKp);

  const pageSize = 20;
  const totalPages = Math.max(1, Math.ceil(kpQuestions.length / pageSize));
  const curPage = Math.min(state.kpPage || 1, totalPages);
  const pageQs = kpQuestions.slice((curPage - 1) * pageSize, curPage * pageSize);

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">学科知识点体系（Knowledge Tree）</h1>
        <p class="page-subtitle">动态读取当前题库的全部学科与知识模块，按知识点快速抽题加入试卷</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" data-nav="editor">${icon('plus', 15)}<span>为当前知识点录题</span></button>
      </div>
    </div>

    <div class="tree-layout">
      <div class="card card-pad">
        <h3 class="card-title" style="margin-bottom:12px;">知识点目录 (${tree.length} 学科 · ${allKps.length} 模块)</h3>
        ${tree.map(subj => {
          const subjCount = state.questions.filter(q => q.subject === subj.name).length;
          return `
            <div class="tree-node">
              <div class="tree-row" style="font-weight:700;color:var(--text-primary);cursor:default;">
                <span>${escHtml(subj.name)}</span>
                <span class="badge badge-neutral">${subjCount}</span>
              </div>
              <div class="tree-children">
                ${subj.children.map(kp => {
                  const cnt = state.questions.filter(q => q.knowledge === kp.name).length;
                  return `
                    <div class="tree-row ${selectedKp === kp.name ? 'is-selected' : ''}" data-select-kp="${escHtml(kp.name)}">
                      <span>${escHtml(kp.name)}</span>
                      <span class="tag">${cnt} 题</span>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="card">
        <div class="card-header card-header-bordered">
          <div>
            <h2 class="card-title">${escHtml(selectedKp)} · 关联试题 (${kpQuestions.length})</h2>
            <p class="card-subtitle">点击右侧按钮可将试题一键加入当前组合试卷</p>
          </div>
          <button class="btn btn-sm btn-soft" data-filter-bank-kp="${escHtml(selectedKp)}">在题库中筛选此模块</button>
        </div>

        <div>
          ${pageQs.length ? pageQs.map(q => {
            const added = activeIds.has(q.id);
            return `
              <div class="composer-q-item">
                <div class="q-body">
                  <div class="q-stem">${formatMultiline(q.stem)}</div>
                  ${renderQuestionImages(q, { compact: true })}
                  ${q.options && q.options.length ? `
                    <div class="q-options-grid">
                      ${q.options.map(opt => `<div>${escHtml(opt)}</div>`).join('')}
                    </div>
                  ` : ''}
                  <div class="q-meta-row">
                    <span class="badge badge-info">${t(`types.${q.type}`)}</span>
                    <span class="badge ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning'}">${t(`difficulty.${q.difficulty}`)}</span>
                    <span class="tag">${escHtml(q.chapter)}</span>
                    <span class="tag">${q.score} 分</span>
                  </div>
                </div>
                <div class="q-controls">
                  <button class="btn btn-xs ${added ? 'btn-soft' : 'btn-primary'}" data-toggle-q="${escHtml(q.id)}">
                    ${added ? icon('check', 13) + '<span>已在试卷</span>' : icon('plus', 13) + '<span>加入组卷</span>'}
                  </button>
                  <button class="btn btn-xs" data-view-q="${escHtml(q.id)}" title="查看解析">${icon('eye', 13)}</button>
                </div>
              </div>
            `;
          }).join('') : `<div class="empty-state">该知识点模块下暂无试题</div>`}
        </div>

        ${kpQuestions.length > pageSize ? `
          <div class="table-footer">
            <span>显示第 ${(curPage - 1) * pageSize + 1}-${Math.min(curPage * pageSize, kpQuestions.length)} 题，共 ${kpQuestions.length} 题</span>
            <div class="pagination">${renderKpPagination(curPage, totalPages)}</div>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}
