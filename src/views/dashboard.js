import { state, t, computePaperStats, getKnowledgeTree } from '../state/store.js';
import { TREND_DATA } from '../data/seed.js';
import { icon } from '../components/icons.js';
import { renderSparkline, renderDualAreaChart, renderGradientBarChart } from '../components/charts.js';

export function renderDashboard() {
  const totalQ = state.questions.length;
  const totalPapers = state.papers.length;
  const activeStats = computePaperStats();

  // Type distribution computed dynamically from live question bank
  const typeOrder = ['single', 'multiple', 'boolean', 'fill', 'essay'];
  const typeShort = { single: '单选', multiple: '多选', boolean: '判断', fill: '填空', essay: '简答' };
  const barItems = typeOrder.map(type => {
    const count = state.questions.filter(q => q.type === type).length;
    const pct = totalQ ? Math.round((count / totalQ) * 100) : 0;
    return { label: state.lang === 'zh' ? typeShort[type] : type, count, pct };
  });

  // Coverage rate computed dynamically from knowledge tree
  const treeModules = getKnowledgeTree().reduce((sum, s) => sum + s.children.length, 0) || 1;
  const uniqueKps = new Set(state.questions.map(q => q.knowledge));
  const coveragePct = Math.min(100, Math.round((uniqueKps.size / treeModules) * 1000) / 10);

  // Filter papers for table
  const filteredPapers = state.papers.filter(p => {
    const matchStatus = state.dashboardStatusFilter === 'all' || p.status === state.dashboardStatusFilter;
    const kw = state.dashboardSearch.trim().toLowerCase();
    const matchKw = !kw || p.title.toLowerCase().includes(kw) || p.id.toLowerCase().includes(kw) || p.author.toLowerCase().includes(kw);
    return matchStatus && matchKw;
  });

  const pageSize = 5;
  const totalPages = Math.max(1, Math.ceil(filteredPapers.length / pageSize));
  const curPage = Math.min(state.dashboardPage, totalPages);
  const pagePapers = filteredPapers.slice((curPage - 1) * pageSize, curPage * pageSize);

  const trend = TREND_DATA[state.trendRange] || TREND_DATA['12m'];

  const statusBadge = st => {
    const cls = {
      published: 'badge-success',
      composing: 'badge-info',
      review: 'badge-warning',
      revision: 'badge-danger'
    }[st] || 'badge-neutral';
    return `<span class="badge ${cls}">${t(`status.${st}`)}</span>`;
  };

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${state.lang === 'zh' ? '出题与组卷概览' : 'Exam Studio Overview'}</h1>
        <p class="page-subtitle">${state.lang === 'zh' ? '实时掌握题库增长、难度分布与近期试卷组合进度' : 'Real-time question bank metrics, difficulty balance, and exam assembly'}</p>
      </div>
      <div class="page-actions">
        <button class="btn" data-nav="archive">
          ${icon('fileText', 15)}
          <span>本地资料总库 (${(state.archive || []).length.toLocaleString()})</span>
        </button>
        <button class="btn" data-action="export-csv">
          ${icon('download', 15)}
          <span>导出 CSV</span>
        </button>
        <button class="btn btn-primary" data-action="new-paper">
          ${icon('plus', 15)}
          <span>新建组合试卷</span>
        </button>
      </div>
    </div>

    <!-- 4 KPI Sparkline Cards (SoybeanAdmin signature) -->
    <div class="grid-4">
      <div class="card kpi-card" style="cursor:pointer;" data-nav="bank">
        <div>
          <div class="kpi-label">题库可用试题</div>
          <div class="kpi-value">${totalQ.toLocaleString()} <span style="font-size:13px;font-weight:500;color:var(--text-muted);">题</span></div>
          <div class="kpi-delta"><strong>+12.5%</strong> 较上月入库</div>
        </div>
        ${renderSparkline([14, 18, 16, 22, 20, 27, 25, 32], '#5B5CE6')}
      </div>

      <div class="card kpi-card" style="cursor:pointer;" data-nav="papers">
        <div>
          <div class="kpi-label">已创建组合试卷</div>
          <div class="kpi-value">${totalPapers} <span style="font-size:13px;font-weight:500;color:var(--text-muted);">份</span></div>
          <div class="kpi-delta"><strong>+8.3%</strong> 较上周组卷</div>
        </div>
        ${renderSparkline([12, 16, 15, 21, 19, 24, 28, 31], '#10B981')}
      </div>

      <div class="card kpi-card" style="cursor:pointer;" data-nav="composer">
        <div>
          <div class="kpi-label">当前试卷难度系数</div>
          <div class="kpi-value">${activeStats.avgDifficulty.toFixed(2)}</div>
          <div class="kpi-delta is-neutral"><strong>${activeStats.avgDifficulty >= 0.55 && activeStats.avgDifficulty <= 0.75 ? '适中' : '微调'}</strong> 标准 0.55–0.75</div>
        </div>
        ${renderSparkline([22, 25, 21, 27, 24, 28, 26, 30], '#5B5CE6', [16, 19, 17, 21, 18, 23, 21, 25])}
      </div>

      <div class="card kpi-card" style="cursor:pointer;" data-nav="knowledge">
        <div>
          <div class="kpi-label">知识点模块覆盖率</div>
          <div class="kpi-value">${coveragePct}%</div>
          <div class="kpi-delta"><strong>+15.1%</strong> 覆盖 ${uniqueKps.size} 个模块</div>
        </div>
        ${renderSparkline([15, 19, 17, 23, 22, 27, 29, 34], '#10B981')}
      </div>
    </div>

    <!-- Middle 2:1 Charts Row -->
    <div class="grid-charts">
      <div class="card card-pad">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <h2 class="card-title">试题沉淀与试卷发布趋势</h2>
          </div>
          <div class="segmented">
            <button class="segmented-item ${state.trendRange === '12m' ? 'is-active' : ''}" data-trend="12m">12 个月</button>
            <button class="segmented-item ${state.trendRange === '30d' ? 'is-active' : ''}" data-trend="30d">30 天</button>
            <button class="segmented-item ${state.trendRange === '7d' ? 'is-active' : ''}" data-trend="7d">7 天</button>
          </div>
        </div>
        <div class="chart-legend">
          <span class="legend-item"><span class="legend-dot" style="background:#5B5CE6;"></span>新增试题量</span>
          <span class="legend-item"><span class="legend-dot" style="background:#10B981;"></span>组卷发布数</span>
        </div>
        ${renderDualAreaChart(trend, '新增试题', '组卷发布')}
      </div>

      <div class="card card-pad">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <h2 class="card-title">题库题型分布占比</h2>
          <button class="btn btn-xs" data-nav="bank">题库明细</button>
        </div>
        <div style="font-size:12px;color:var(--text-muted);margin-bottom:8px;">实时统计当前 ${totalQ} 道题的题型结构</div>
        ${renderGradientBarChart(barItems)}
      </div>
    </div>

    <!-- Bottom Recent Exam Papers Table -->
    <div class="card">
      <div class="card-header">
        <h2 class="card-title">近期组合试卷与审核任务</h2>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <div class="segmented">
            <button class="segmented-item ${state.dashboardStatusFilter === 'all' ? 'is-active' : ''}" data-dash-status="all">全部试卷</button>
            <button class="segmented-item ${state.dashboardStatusFilter === 'published' ? 'is-active' : ''}" data-dash-status="published">已发布</button>
            <button class="segmented-item ${state.dashboardStatusFilter === 'composing' ? 'is-active' : ''}" data-dash-status="composing">组卷中</button>
            <button class="segmented-item ${state.dashboardStatusFilter === 'review' ? 'is-active' : ''}" data-dash-status="review">待审核</button>
          </div>
          <div class="search-input-wrap">
            ${icon('search', 14)}
            <input class="input input-sm" style="width:190px;" data-dash-search placeholder="搜索试卷名 / 编号..." value="${state.dashboardSearch}" />
          </div>
          <button class="btn btn-sm" data-nav="composer">
            ${icon('sparkles', 14)}
            <span>智能出题</span>
          </button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>试卷编号</th>
              <th>试卷名称 / 命题人</th>
              <th>学科方向</th>
              <th>更新时间</th>
              <th>题量与总分</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            ${pagePapers.length ? pagePapers.map(paper => {
              const pStats = computePaperStats(paper);
              return `
                <tr>
                  <td style="font-family:var(--font-mono);font-size:12.5px;color:var(--text-secondary);">#${paper.id}</td>
                  <td>
                    <div class="cell-user">
                      <div class="cell-avatar" style="background:${paper.avatarColor || '#5B5CE6'};">${paper.author.slice(0, 1)}</div>
                      <div>
                        <div class="cell-title">${paper.title}</div>
                        <div class="cell-sub">${paper.author} · ${paper.authorEmail}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="tag">${paper.subject}</span></td>
                  <td style="color:var(--text-secondary);font-size:12.5px;">${paper.updatedAt}</td>
                  <td style="font-weight:600;font-variant-numeric:tabular-nums;">${pStats.count} 题 / ${pStats.totalScore} 分</td>
                  <td>${statusBadge(paper.status)}</td>
                  <td>
                    <div style="display:flex;gap:12px;">
                      <button class="link-btn" data-open-paper="${paper.id}">组合编辑</button>
                      <button class="link-btn" style="color:var(--secondary);" data-preview-paper="${paper.id}">A4预览</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="7" class="empty-state">暂无符合筛选条件的试卷</td></tr>
            `}
          </tbody>
        </table>
      </div>

      <div class="table-footer">
        <span>显示第 ${filteredPapers.length ? (curPage - 1) * pageSize + 1 : 0}-${Math.min(curPage * pageSize, filteredPapers.length)} 条，共 ${filteredPapers.length} 份试卷</span>
        <div class="pagination">
          <button class="page-btn" data-dash-page="${curPage - 1}" ${curPage <= 1 ? 'disabled' : ''}>上一页</button>
          ${Array.from({ length: totalPages }, (_, i) => i + 1).map(p => `
            <button class="page-btn ${p === curPage ? 'is-active' : ''}" data-dash-page="${p}">${p}</button>
          `).join('')}
          <button class="page-btn" data-dash-page="${curPage + 1}" ${curPage >= totalPages ? 'disabled' : ''}>下一页</button>
        </div>
      </div>
    </div>
  `;
}
