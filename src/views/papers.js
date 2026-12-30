import { state, t, computePaperStats } from '../state/store.js';
import { icon } from '../components/icons.js';

export function renderPapers() {
  const statusBadge = st => {
    const cls = { published: 'badge-success', composing: 'badge-info', review: 'badge-warning', revision: 'badge-danger' }[st] || 'badge-neutral';
    return `<span class="badge ${cls}">${t(`status.${st}`)}</span>`;
  };

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">历史试卷库（Exam Papers）</h1>
        <p class="page-subtitle">管理所有已组试卷，支持一键载入组合工作台、复制派生 AB 卷、切换状态与删除</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" data-action="new-paper">${icon('plus', 15)}<span>新建组合试卷</span></button>
      </div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>试卷编号</th>
              <th>试卷名称</th>
              <th>学科</th>
              <th>题量 / 总分</th>
              <th>难度系数</th>
              <th>状态</th>
              <th>更新时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${state.papers.map(paper => {
              const st = computePaperStats(paper);
              const isCur = paper.id === state.activePaperId;
              return `
                <tr>
                  <td style="font-family:var(--font-mono);font-size:12px;color:var(--text-muted);">#${paper.id}</td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px;">
                      <span style="font-weight:600;">${paper.title}</span>
                      ${isCur ? '<span class="badge badge-info">当前编辑</span>' : ''}
                    </div>
                    <div class="cell-sub">${paper.subtitle}</div>
                  </td>
                  <td><span class="tag">${paper.subject}</span></td>
                  <td style="font-weight:600;">${st.count} 题 / ${st.totalScore} 分</td>
                  <td style="font-weight:600;color:var(--primary);">${st.avgDifficulty.toFixed(2)}</td>
                  <td>${statusBadge(paper.status)}</td>
                  <td style="font-size:12.5px;color:var(--text-muted);">${paper.updatedAt}</td>
                  <td>
                    <div style="display:flex;gap:8px;align-items:center;">
                      <button class="btn btn-xs btn-soft" data-open-paper="${paper.id}">编辑</button>
                      <button class="btn btn-xs" data-preview-paper="${paper.id}">A4预览</button>
                      <button class="btn btn-xs" data-duplicate-paper="${paper.id}" title="复制为 B 卷">${icon('copy', 13)}</button>
                      ${state.papers.length > 1 ? `<button class="btn btn-xs btn-danger-ghost" data-delete-paper="${paper.id}" title="删除">${icon('trash', 13)}</button>` : ''}
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
