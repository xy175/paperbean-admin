import { state, getActivePaper, getQuestionById, computePaperStats } from '../state/store.js';
import { icon } from '../components/icons.js';

export function renderBlueprint() {
  const paper = getActivePaper();
  const stats = computePaperStats(paper);

  // Build matrix: knowledge point -> { easy, medium, hard, totalScore, count }
  const matrix = {};
  if (paper) {
    paper.sections.forEach(sec => {
      sec.items.forEach(it => {
        const q = getQuestionById(it.qId);
        if (!q) return;
        if (!matrix[q.knowledge]) {
          matrix[q.knowledge] = { subject: q.subject, easy: 0, medium: 0, hard: 0, count: 0, score: 0, types: new Set() };
        }
        matrix[q.knowledge][q.difficulty] += Number(it.score) || 0;
        matrix[q.knowledge].count += 1;
        matrix[q.knowledge].score += Number(it.score) || 0;
        matrix[q.knowledge].types.add(q.type);
      });
    });
  }

  const rows = Object.entries(matrix);
  const easyScore = rows.reduce((s, [, r]) => s + r.easy, 0);
  const medScore = rows.reduce((s, [, r]) => s + r.medium, 0);
  const hardScore = rows.reduce((s, [, r]) => s + r.hard, 0);
  const pct = v => stats.totalScore ? Math.round((v / stats.totalScore) * 100) : 0;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">命题双向细目表（Exam Blueprint）</h1>
        <p class="page-subtitle">针对当前编辑试卷《${paper ? paper.title : '-'}》自动生成知识点 × 难度分值分布矩阵</p>
      </div>
      <div class="page-actions">
        <button class="btn" data-nav="composer">${icon('layers', 15)}<span>返回组合出题</span></button>
        <button class="btn btn-primary" data-nav="preview">${icon('printer', 15)}<span>前往 A4 排版预览</span></button>
      </div>
    </div>

    <div class="grid-4">
      <div class="card card-pad">
        <div class="kpi-label">试卷总分 / 题量</div>
        <div class="kpi-value">${stats.totalScore} 分 <span style="font-size:14px;color:var(--text-muted);font-weight:500;">/ ${stats.count} 题</span></div>
        <div class="kpi-delta is-neutral"><strong>${stats.totalScore === 100 ? '满分对齐' : '非 100 分制'}</strong> 预计时长 ${paper?.duration || 90} 分钟</div>
      </div>
      <div class="card card-pad">
        <div class="kpi-label">基础题（简单）占比</div>
        <div class="kpi-value" style="color:var(--secondary);">${pct(easyScore)}%</div>
        <div class="kpi-delta">${easyScore} 分 · 建议范围 25%–40%</div>
      </div>
      <div class="card card-pad">
        <div class="kpi-label">能力题（中等）占比</div>
        <div class="kpi-value" style="color:var(--primary);">${pct(medScore)}%</div>
        <div class="kpi-delta">${medScore} 分 · 建议范围 40%–55%</div>
      </div>
      <div class="card card-pad">
        <div class="kpi-label">拔高题（困难）占比</div>
        <div class="kpi-value" style="color:#F59E0B;">${pct(hardScore)}%</div>
        <div class="kpi-delta">${hardScore} 分 · 建议范围 15%–25%</div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <div>
          <h2 class="card-title">知识点 × 难度层级分值矩阵</h2>
          <p class="card-subtitle">用于教研审题与考试效度评估，修改组合出题中的题目或分值后实时同步</p>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span class="badge badge-info">综合难度系数 ${stats.avgDifficulty.toFixed(2)}</span>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>知识点模块</th>
              <th>所属学科</th>
              <th>题数</th>
              <th>简单（分）</th>
              <th>中等（分）</th>
              <th>困难（分）</th>
              <th>小计分值</th>
              <th>分值权重占比</th>
            </tr>
          </thead>
          <tbody>
            ${rows.length ? rows.map(([kp, r]) => {
              const w = pct(r.score);
              return `
                <tr>
                  <td style="font-weight:600;">${kp}</td>
                  <td><span class="tag">${r.subject}</span></td>
                  <td>${r.count} 题</td>
                  <td>${r.easy || '-'}</td>
                  <td>${r.medium || '-'}</td>
                  <td>${r.hard || '-'}</td>
                  <td style="font-weight:700;color:var(--primary);">${r.score} 分</td>
                  <td style="min-width:180px;">
                    <div style="display:flex;align-items:center;gap:8px;">
                      <div class="progress-bar-track" style="flex:1;">
                        <div class="progress-seg" style="width:${w}%;background:var(--primary);"></div>
                      </div>
                      <span style="font-size:12px;font-weight:600;width:36px;">${w}%</span>
                    </div>
                  </td>
                </tr>
              `;
            }).join('') : `
              <tr><td colspan="8" class="empty-state">当前试卷尚未添加试题，请先前往“试题库”或“组合出题”选题。</td></tr>
            `}
          </tbody>
        </table>
      </div>
    </div>
  `;
}
