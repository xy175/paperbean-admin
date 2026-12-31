import { state, escHtml } from '../state/store.js';
import { icon } from '../components/icons.js';

function renderPageButtons(curPage, totalPages, attrName) {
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

export function renderArchive() {
  const f = state.archiveFilters;
  const all = state.archive || [];

  const grades = [...new Set(all.map(x => x.grade))];
  const editions = [...new Set(all.map(x => x.edition))];
  const kinds = [...new Set(all.map(x => x.kind))];
  const exts = [...new Set(all.map(x => x.ext))].sort();

  const filtered = all.filter(item => {
    if (f.grade !== 'all' && item.grade !== f.grade) return false;
    if (f.edition !== 'all' && item.edition !== f.edition) return false;
    if (f.kind !== 'all' && item.kind !== f.kind) return false;
    if (f.ext !== 'all' && item.ext !== f.ext) return false;
    if (f.keyword.trim()) {
      const kw = f.keyword.trim().toLowerCase();
      const hay = `${item.name} ${item.folder} ${item.grade} ${item.edition} ${item.kind}`.toLowerCase();
      if (!hay.includes(kw)) return false;
    }
    return true;
  });

  const pageSize = 25;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const curPage = Math.min(state.archivePage || 1, totalPages);
  const pageItems = filtered.slice((curPage - 1) * pageSize, curPage * pageSize);

  const pdfCount = all.filter(x => x.ext === 'PDF').length;
  const docxCount = all.filter(x => x.ext === 'DOCX' || x.ext === 'DOC').length;

  const fmtSize = kb => kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">本地初中数学资料总库（Local Math Archive）</h1>
        <p class="page-subtitle">完整索引本地 C 盘全部 ${all.length.toLocaleString()} 份初中数学资料（PDF / Word / LaTeX / 真题 / 教材），支持按年级、版本、类型秒级检索与路径复制</p>
      </div>
      <div class="page-actions">
        <button class="btn" data-nav="bank">${icon('database', 15)}<span>结构化题库 (${state.questions.length})</span></button>
        <button class="btn btn-primary" data-nav="papers">${icon('fileText', 15)}<span>标准试卷 (${state.papers.length})</span></button>
      </div>
    </div>

    <div class="grid-4" style="margin-bottom:16px;">
      <div class="card card-pad">
        <div class="kpi-label">本地数学原件总数</div>
        <div class="kpi-value">${all.length.toLocaleString()} <span style="font-size:13px;font-weight:500;color:var(--text-muted);">份</span></div>
        <div class="kpi-delta">覆盖 C 盘全部初中数学目录</div>
      </div>
      <div class="card card-pad">
        <div class="kpi-label">教材版本覆盖</div>
        <div class="kpi-value">${editions.length} <span style="font-size:13px;font-weight:500;color:var(--text-muted);">套版本</span></div>
        <div class="kpi-delta">北师 / 人教 / 苏科 / 鲁教 / 陕西中考等</div>
      </div>
      <div class="card card-pad">
        <div class="kpi-label">PDF / Word 试卷讲义</div>
        <div class="kpi-value">${pdfCount.toLocaleString()} <span style="font-size:13px;font-weight:500;color:var(--text-muted);">PDF · ${docxCount} Word</span></div>
        <div class="kpi-delta">含 2015–2026 陕西中考真题全套</div>
      </div>
      <div class="card card-pad" style="cursor:pointer;" data-nav="bank">
        <div class="kpi-label">已入结构化题库</div>
        <div class="kpi-value" style="color:var(--primary);">${state.questions.length.toLocaleString()} <span style="font-size:13px;font-weight:500;color:var(--text-muted);">题</span></div>
        <div class="kpi-delta">点击前往在线筛选与智能组卷</div>
      </div>
    </div>

    <div class="card">
      <div class="filter-bar">
        <div class="search-input-wrap" style="flex:1;min-width:210px;">
          ${icon('search', 14)}
          <input class="input input-sm" style="width:100%;" data-archive-filter="keyword" placeholder="搜索文件名、目录、专题关键词（如：全等、一次函数、陕西中考、北师）..." value="${escHtml(f.keyword)}" />
        </div>

        <select class="select select-sm" data-archive-filter="grade">
          <option value="all">全部年级</option>
          ${grades.map(g => `<option value="${escHtml(g)}" ${f.grade === g ? 'selected' : ''}>${escHtml(g)}</option>`).join('')}
        </select>

        <select class="select select-sm" data-archive-filter="edition">
          <option value="all">全部版本</option>
          ${editions.map(e => `<option value="${escHtml(e)}" ${f.edition === e ? 'selected' : ''}>${escHtml(e)}</option>`).join('')}
        </select>

        <select class="select select-sm" data-archive-filter="kind">
          <option value="all">全部资料类型</option>
          ${kinds.map(k => `<option value="${escHtml(k)}" ${f.kind === k ? 'selected' : ''}>${escHtml(k)}</option>`).join('')}
        </select>

        <select class="select select-sm" data-archive-filter="ext">
          <option value="all">全部格式</option>
          ${exts.map(ex => `<option value="${escHtml(ex)}" ${f.ext === ex ? 'selected' : ''}>${escHtml(ex)}</option>`).join('')}
        </select>

        <button class="btn btn-sm btn-ghost" data-action="reset-archive-filters">重置</button>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>资料名称与所在目录</th>
              <th style="width:110px;">年级</th>
              <th style="width:98px;">教材版本</th>
              <th style="width:116px;">资料类型</th>
              <th style="width:80px;">格式 / 大小</th>
              <th style="width:110px;">本地路径</th>
            </tr>
          </thead>
          <tbody>
            ${pageItems.length ? pageItems.map(item => `
              <tr>
                <td>
                  <div style="font-weight:500;color:var(--text-primary);margin-bottom:3px;line-height:1.45;">${escHtml(item.name)}</div>
                  <div style="font-size:11.5px;color:var(--text-subtle);font-family:var(--font-mono);word-break:break-all;">${escHtml(item.folder)}</div>
                </td>
                <td><span class="tag">${escHtml(item.grade)}</span></td>
                <td><span class="badge badge-info">${escHtml(item.edition)}</span></td>
                <td><span class="tag">${escHtml(item.kind)}</span></td>
                <td style="font-size:12px;color:var(--text-secondary);">
                  <strong>${escHtml(item.ext)}</strong><br />
                  <span style="color:var(--text-subtle);">${fmtSize(item.sizeKB)}</span>
                </td>
                <td>
                  <button class="btn btn-xs btn-soft" data-copy-path="${escHtml(item.path)}" title="${escHtml(item.path)}">
                    ${icon('copy', 12)}<span>复制路径</span>
                  </button>
                </td>
              </tr>
            `).join('') : `
              <tr><td colspan="6" class="empty-state">未匹配到符合条件的本地数学资料，请调整筛选条件。</td></tr>
            `}
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <span>显示第 ${filtered.length ? (curPage - 1) * pageSize + 1 : 0}-${Math.min(curPage * pageSize, filtered.length)} 条，共匹配 ${filtered.length.toLocaleString()} / ${all.length.toLocaleString()} 份本地资料</span>
        <div class="pagination">
          ${renderPageButtons(curPage, totalPages, 'data-archive-page')}
        </div>
      </div>
    </div>
  `;
}
