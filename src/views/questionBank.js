import { state, t, getPaperQuestionIds, getActivePaper, computePaperStats, escHtml, formatMultiline, renderQuestionImages } from '../state/store.js';
import { icon } from '../components/icons.js';

function renderPagination(curPage, totalPages, attrName) {
  const pages = [];
  const add = p => { if (!pages.includes(p)) pages.push(p); };
  add(1);
  for (let p = Math.max(2, curPage - 2); p <= Math.min(totalPages - 1, curPage + 2); p++) add(p);
  if (totalPages > 1) add(totalPages);

  let html = `<button class="page-btn" ${attrName}="${curPage - 1}" ${curPage <= 1 ? 'disabled' : ''}>上一页</button>`;
  let prev = 0;
  for (const p of pages) {
    if (prev && p - prev > 1) {
      html += `<span style="padding:0 4px;color:var(--text-subtle);">…</span>`;
    }
    html += `<button class="page-btn ${p === curPage ? 'is-active' : ''}" ${attrName}="${p}">${p}</button>`;
    prev = p;
  }
  html += `<button class="page-btn" ${attrName}="${curPage + 1}" ${curPage >= totalPages ? 'disabled' : ''}>下一页</button>`;
  return html;
}

export function renderQuestionBank() {
  const f = state.bankFilters;
  const subjects = [...new Set(state.questions.map(q => q.subject))];
  const knowledges = [...new Set(state.questions.filter(q => f.subject === 'all' || q.subject === f.subject).map(q => q.knowledge))];
  const activeIds = getPaperQuestionIds();
  const activePaper = getActivePaper();
  const stats = computePaperStats(activePaper);

  const filtered = state.questions.filter(q => {
    if (f.subject !== 'all' && q.subject !== f.subject) return false;
    if (f.type !== 'all' && q.type !== f.type) return false;
    if (f.difficulty !== 'all' && q.difficulty !== f.difficulty) return false;
    if (f.knowledge !== 'all' && q.knowledge !== f.knowledge) return false;
    if (f.keyword.trim()) {
      const kw = f.keyword.trim().toLowerCase();
      const hay = `${q.id} ${q.stem} ${q.knowledge} ${q.chapter} ${q.author}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  const pageSize = 25;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const curPage = Math.min(state.bankPage || 1, totalPages);
  const pageRows = filtered.slice((curPage - 1) * pageSize, curPage * pageSize);

  const diffBadge = d => {
    const cls = d === 'easy' ? 'badge-success' : d === 'hard' ? 'badge-danger' : 'badge-warning';
    return `<span class="badge ${cls}">${t(`difficulty.${d}`)}</span>`;
  };

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">标准化试题库（Question Bank）</h1>
        <p class="page-subtitle">当前正在为《${activePaper ? escHtml(activePaper.title) : '未选择试卷'}》选题 · 已选 ${stats.count} 题（共 ${stats.totalScore} 分）</p>
      </div>
      <div class="page-actions">
        <button class="btn" data-nav="archive">${icon('fileText', 15)}<span>资料总库 (${(state.archive || []).length})</span></button>
        <button class="btn" data-nav="editor">${icon('plus', 15)}<span>录入新试题</span></button>
        <button class="btn btn-primary" data-nav="composer">${icon('layers', 15)}<span>前往组卷工作台 (${stats.count})</span></button>
      </div>
    </div>

    <div class="card">
      <div class="filter-bar">
        <div class="search-input-wrap" style="flex:1;min-width:210px;">
          ${icon('search', 14)}
          <input class="input input-sm" style="width:100%;" data-bank-filter="keyword" placeholder="搜索题干、知识点、章节或编号..." value="${escHtml(f.keyword)}" />
        </div>

        <select class="select select-sm" data-bank-filter="subject">
          <option value="all">全部学科</option>
          ${subjects.map(s => `<option value="${escHtml(s)}" ${f.subject === s ? 'selected' : ''}>${escHtml(s)}</option>`).join('')}
        </select>

        <select class="select select-sm" data-bank-filter="knowledge">
          <option value="all">全部知识点</option>
          ${knowledges.map(k => `<option value="${escHtml(k)}" ${f.knowledge === k ? 'selected' : ''}>${escHtml(k)}</option>`).join('')}
        </select>

        <select class="select select-sm" data-bank-filter="type">
          <option value="all">全部题型</option>
          ${['single', 'multiple', 'boolean', 'fill', 'essay'].map(tp => `<option value="${tp}" ${f.type === tp ? 'selected' : ''}>${t(`types.${tp}`)}</option>`).join('')}
        </select>

        <select class="select select-sm" data-bank-filter="difficulty">
          <option value="all">全部难度</option>
          ${['easy', 'medium', 'hard'].map(d => `<option value="${d}" ${f.difficulty === d ? 'selected' : ''}>${t(`difficulty.${d}`)}</option>`).join('')}
        </select>

        <button class="btn btn-sm btn-ghost" data-action="reset-bank-filters">重置</button>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:102px;">编号</th>
              <th>题干内容与知识点</th>
              <th style="width:88px;">题型</th>
              <th style="width:80px;">难度</th>
              <th style="width:72px;">分值</th>
              <th style="width:205px;">组卷操作</th>
            </tr>
          </thead>
          <tbody>
            ${pageRows.length ? pageRows.map(q => {
              const selected = activeIds.has(q.id);
              return `
                <tr>
                  <td style="font-family:var(--font-mono);font-size:12px;color:var(--text-muted);">${escHtml(q.id)}</td>
                  <td>
                    <div style="font-weight:500;color:var(--text-primary);margin-bottom:5px;line-height:1.55;">${formatMultiline(q.stem)}</div>
                    ${renderQuestionImages(q, { compact: true })}
                    ${q.options && q.options.length ? `
                      <div class="q-options-grid" style="margin-top:4px;">
                        ${q.options.map(opt => `<div>${escHtml(opt)}</div>`).join('')}
                      </div>
                    ` : ''}
                    <div class="q-meta-row">
                      <span class="tag">${escHtml(q.subject)}</span>
                      <span class="tag">${escHtml(q.knowledge)} · ${escHtml(q.chapter)}</span>
                      <span style="font-size:11.5px;color:var(--text-subtle);">来源：${escHtml(q.author)}</span>
                    </div>
                  </td>
                  <td><span class="badge badge-info">${t(`types.${q.type}`)}</span></td>
                  <td>${diffBadge(q.difficulty)}</td>
                  <td style="font-weight:600;">${q.score} 分</td>
                  <td>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <button class="btn btn-xs ${selected ? 'btn-soft' : 'btn-primary'}" data-toggle-q="${escHtml(q.id)}">
                        ${selected ? icon('check', 13) + '<span>已在试卷</span>' : icon('plus', 13) + '<span>加入组卷</span>'}
                      </button>
                      <button class="btn btn-xs" data-view-q="${escHtml(q.id)}" title="查看解析">${icon('eye', 13)}</button>
                      <button class="btn btn-xs" data-edit-q="${escHtml(q.id)}" title="编辑试题">${icon('edit', 13)}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="6" class="empty-state">未找到符合筛选条件的试题，可尝试重置筛选或录入新试题。</td></tr>
            `}
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <span>显示第 ${filtered.length ? (curPage - 1) * pageSize + 1 : 0}-${Math.min(curPage * pageSize, filtered.length)} 题，共匹配 ${filtered.length.toLocaleString()} / ${state.questions.length.toLocaleString()} 道试题</span>
        <div class="pagination">
          ${renderPagination(curPage, totalPages, 'data-bank-page')}
        </div>
      </div>
    </div>
  `;
}
