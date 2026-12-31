import { state, t, getActivePaper, getQuestionById, computePaperStats, escHtml, formatMultiline, renderQuestionImages } from '../state/store.js';
import { icon } from '../components/icons.js';

export function renderComposer() {
  const paper = getActivePaper();
  if (!paper) {
    return `<div class="card empty-state"><h4>暂无正在编辑的试卷</h4><button class="btn btn-primary" data-action="new-paper">创建新试卷</button></div>`;
  }
  const stats = computePaperStats(paper);
  const subjects = [...new Set(state.questions.map(q => q.subject))];
  const totalDiff = Math.max(1, stats.diffMap.easy + stats.diffMap.medium + stats.diffMap.hard);
  const easyPct = Math.round((stats.diffMap.easy / totalDiff) * 100);
  const medPct = Math.round((stats.diffMap.medium / totalDiff) * 100);
  const hardPct = Math.max(0, 100 - easyPct - medPct);

  let globalQIndex = 0;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">智能组合出题工作台（Paper Composer）</h1>
        <p class="page-subtitle">支持大题分组、拖拽调序、同题型智能“换一题”、分值批处理与按规则一键组卷</p>
      </div>
      <div class="page-actions">
        <select class="select" data-switch-paper style="max-width:250px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
          ${state.papers.map(p => `<option value="${p.id}" ${p.id === paper.id ? 'selected' : ''}>${p.id} · ${p.title}</option>`).join('')}
        </select>
        <button class="btn btn-soft" data-action="toggle-auto-assemble">
          ${icon('sparkles', 15)}
          <span>智能一键组卷</span>
        </button>
        <button class="btn btn-primary" data-nav="preview">
          ${icon('printer', 15)}
          <span>A4 排版预览</span>
        </button>
      </div>
    </div>

    ${state.autoAssembleOpen ? renderAutoAssemblePanel(subjects) : ''}

    <div class="composer-layout">
      <!-- Left Main Paper Builder -->
      <div>
        <!-- Paper Meta Card -->
        <div class="card card-pad" style="margin-bottom:16px;">
          <div class="form-grid">
            <div class="form-field full">
              <label class="form-label">试卷主标题</label>
              <input class="input" data-paper-field="title" value="${paper.title}" style="font-size:15px;font-weight:600;" />
            </div>
            <div class="form-field full">
              <label class="form-label">考试说明 / 副标题</label>
              <input class="input" data-paper-field="subtitle" value="${paper.subtitle}" />
            </div>
            <div class="form-field">
              <label class="form-label">所属学科</label>
              <select class="select" data-paper-field="subject">
                ${subjects.map(s => `<option value="${s}" ${paper.subject === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">考试时长（分钟）与试卷状态</label>
              <div style="display:flex;gap:8px;">
                <input class="input" type="number" min="15" max="240" data-paper-field="duration" value="${paper.duration}" style="width:110px;" />
                <select class="select" data-paper-field="status" style="flex:1;">
                  <option value="composing" ${paper.status === 'composing' ? 'selected' : ''}>组卷中</option>
                  <option value="review" ${paper.status === 'review' ? 'selected' : ''}>待审核</option>
                  <option value="published" ${paper.status === 'published' ? 'selected' : ''}>已发布</option>
                  <option value="revision" ${paper.status === 'revision' ? 'selected' : ''}>需修订</option>
                </select>
              </div>
            </div>
          </div>
          <div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
            <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--text-secondary);cursor:pointer;">
              <input type="checkbox" data-paper-seal ${paper.showSeal ? 'checked' : ''} />
              <span>A4 试卷左侧启用标准密封线与考生信息栏</span>
            </label>
            <div style="display:flex;gap:8px;">
              <button class="btn btn-sm" data-nav="bank">${icon('plus', 14)}<span>从题库选题</span></button>
              <button class="btn btn-sm" data-action="add-section">${icon('layers', 14)}<span>新增大题分组</span></button>
            </div>
          </div>
        </div>

        <!-- Sections & Draggable Questions -->
        ${paper.sections.length ? paper.sections.map((sec, sIdx) => {
          const secScore = sec.items.reduce((sum, it) => sum + (Number(it.score) || 0), 0);
          return `
            <div class="section-block" data-section-idx="${sIdx}">
              <div class="section-header">
                <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                  <input class="section-title-input" data-sec-title="${sIdx}" value="${sec.title}" />
                  <span class="badge badge-info">${sec.items.length} 题 · ${secScore} 分</span>
                </div>
                <div style="display:flex;align-items:center;gap:6px;">
                  <button class="btn btn-xs" data-sec-uniform-score="${sIdx}" title="统一本大题每题分值">统一设分</button>
                  <button class="btn btn-xs btn-danger-ghost" data-remove-section="${sIdx}" title="删除本大题">${icon('trash', 13)}</button>
                </div>
              </div>

              <div>
                ${sec.items.length ? sec.items.map((it, iIdx) => {
                  const q = getQuestionById(it.qId);
                  if (!q) return '';
                  globalQIndex += 1;
                  const diffCls = q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning';
                  return `
                    <div class="composer-q-item" draggable="true" data-drag-sec="${sIdx}" data-drag-item="${iIdx}">
                      <span class="drag-handle" title="拖拽调整顺序">${icon('grip', 16)}</span>
                      <span class="q-index-badge">${globalQIndex}</span>
                      <div class="q-body">
                        <div class="q-stem">${formatMultiline(q.stem)}</div>
                        ${renderQuestionImages(q, { compact: true })}
                        ${q.options && q.options.length ? `
                          <div class="q-options-grid">
                            ${q.options.map(opt => `<div>${escHtml(opt)}</div>`).join('')}
                          </div>
                        ` : ''}
                        <div class="q-meta-row">
                          <span class="badge ${diffCls}">${t(`difficulty.${q.difficulty}`)}</span>
                          <span class="tag">${t(`types.${q.type}`)}</span>
                          <span class="tag">${escHtml(q.knowledge)}</span>
                          <span style="font-size:11.5px;color:var(--text-subtle);">答案：${escHtml(q.answer)}</span>
                        </div>
                      </div>
                      <div class="q-controls">
                        <input class="input score-input" type="number" min="1" max="100" data-item-score="${sIdx}:${iIdx}" value="${it.score}" title="本题分值" />
                        <span style="font-size:12px;color:var(--text-muted);margin-right:4px;">分</span>
                        <button class="btn btn-xs" data-move-q="${sIdx}:${iIdx}:-1" title="上移" ${iIdx === 0 ? 'disabled' : ''}>${icon('arrowUp', 13)}</button>
                        <button class="btn btn-xs" data-move-q="${sIdx}:${iIdx}:1" title="下移" ${iIdx === sec.items.length - 1 ? 'disabled' : ''}>${icon('arrowDown', 13)}</button>
                        <button class="btn btn-xs btn-soft" data-swap-q="${sIdx}:${iIdx}" title="从题库同题型换一题">${icon('refresh', 13)}<span>换题</span></button>
                        <button class="btn btn-xs btn-danger-ghost" data-remove-q="${sIdx}:${iIdx}" title="移出试卷">${icon('trash', 13)}</button>
                      </div>
                    </div>
                  `;
                }).join('') : `
                  <div style="padding:20px;text-align:center;color:var(--text-muted);font-size:13px;">
                    该大题暂无试题，点击上方“从题库选题”添加试题。
                  </div>
                `}
              </div>
            </div>
          `;
        }).join('') : `
          <div class="card empty-state">
            <h4>试卷目前为空</h4>
            <p style="margin-bottom:14px;">你可以使用上方“智能一键组卷”自动抽题，或前往试题库手动挑选。</p>
            <button class="btn btn-primary" data-action="toggle-auto-assemble">${icon('sparkles', 15)}<span>立即智能一键组卷</span></button>
          </div>
        `}
      </div>

      <!-- Right Sticky Inspector -->
      <aside class="inspector-sticky">
        <div class="card card-pad">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
            <h3 class="card-title">组卷实时诊断</h3>
            <span class="badge ${stats.totalScore === 100 ? 'badge-success' : 'badge-warning'}">${stats.totalScore === 100 ? '满分 100 分' : `当前 ${stats.totalScore} 分`}</span>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
            <div style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border);">
              <div style="font-size:11.5px;color:var(--text-muted);">总题量</div>
              <div style="font-size:20px;font-weight:700;">${stats.count} <span style="font-size:12px;font-weight:500;">题</span></div>
            </div>
            <div style="padding:10px 12px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border);">
              <div style="font-size:11.5px;color:var(--text-muted);">预估难度系数</div>
              <div style="font-size:20px;font-weight:700;color:var(--primary);">${stats.avgDifficulty.toFixed(2)}</div>
            </div>
          </div>

          <div style="margin-bottom:14px;">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:6px;">
              <span style="color:var(--text-secondary);font-weight:600;">难度梯度分布</span>
              <span style="color:var(--text-muted);">易 ${easyPct}% · 中 ${medPct}% · 难 ${hardPct}%</span>
            </div>
            <div class="progress-bar-track">
              <div class="progress-seg" style="width:${easyPct}%;background:#10B981;"></div>
              <div class="progress-seg" style="width:${medPct}%;background:#5B5CE6;"></div>
              <div class="progress-seg" style="width:${hardPct}%;background:#F59E0B;"></div>
            </div>
          </div>

          <div style="margin-bottom:14px;">
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:7px;">各题型分值结构</div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${Object.entries(stats.typeScore).length ? Object.entries(stats.typeScore).map(([tp, sc]) => `
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:12.5px;">
                  <span style="color:var(--text-secondary);">${t(`types.${tp}`)}</span>
                  <span style="font-weight:600;">${sc} 分 (${stats.totalScore ? Math.round((sc / stats.totalScore) * 100) : 0}%)</span>
                </div>
              `).join('') : '<span style="font-size:12px;color:var(--text-subtle);">暂无题型统计</span>'}
            </div>
          </div>

          <div>
            <div style="font-size:12px;font-weight:600;color:var(--text-secondary);margin-bottom:7px;">覆盖知识点 (${Object.keys(stats.knowledgeMap).length})</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${Object.entries(stats.knowledgeMap).map(([kp, sc]) => `<span class="tag">${kp} · ${sc}分</span>`).join('')}
            </div>
          </div>
        </div>

        <div class="card card-pad" style="display:flex;flex-direction:column;gap:8px;">
          <h3 class="card-title" style="margin-bottom:4px;">快捷导出与动作</h3>
          <button class="btn btn-primary" style="width:100%;" data-nav="preview">${icon('printer', 15)}<span>A4 标准卷预览与打印</span></button>
          <button class="btn" style="width:100%;" data-action="export-paper-md">${icon('download', 15)}<span>导出 Markdown 试卷</span></button>
          <button class="btn" style="width:100%;" data-action="export-paper-json">${icon('copy', 15)}<span>导出结构化 JSON</span></button>
          <button class="btn btn-soft" style="width:100%;" data-nav="blueprint">${icon('grid', 15)}<span>查看双向细目表</span></button>
        </div>
      </aside>
    </div>
  `;
}

function renderAutoAssemblePanel(subjects) {
  return `
    <div class="card card-pad" style="margin-bottom:16px;border-color:var(--primary-border);background:var(--primary-soft-2);">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <span style="color:var(--primary);display:inline-flex;">${icon('sparkles', 18)}</span>
          <strong>智能规则组合出题（自动按题型分节与配分）</strong>
        </div>
        <button class="icon-btn" data-action="toggle-auto-assemble">${icon('close', 16)}</button>
      </div>
      <form id="autoAssembleForm" style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:end;">
        <div class="form-field">
          <label class="form-label">抽题学科范围</label>
          <select class="select select-sm" name="subject">
            <option value="all">全学科综合</option>
            ${subjects.map(s => `<option value="${s}">${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">难度倾向</label>
          <select class="select select-sm" name="difficultyPref">
            <option value="balanced">均衡梯度（推荐）</option>
            <option value="easy">基础偏易</option>
            <option value="medium">中等核心</option>
            <option value="hard">拔高进阶</option>
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">单选题数</label>
          <input class="input input-sm" type="number" name="single" min="0" max="20" value="10" />
        </div>
        <div class="form-field">
          <label class="form-label">多选题数</label>
          <input class="input input-sm" type="number" name="multiple" min="0" max="10" value="0" />
        </div>
        <div class="form-field">
          <label class="form-label">判断题数</label>
          <input class="input input-sm" type="number" name="boolean" min="0" max="10" value="0" />
        </div>
        <div class="form-field">
          <label class="form-label">填空题数</label>
          <input class="input input-sm" type="number" name="fill" min="0" max="15" value="6" />
        </div>
        <div class="form-field">
          <label class="form-label">简答/解答题数</label>
          <input class="input input-sm" type="number" name="essay" min="0" max="15" value="6" />
        </div>
        <div>
          <button type="submit" class="btn btn-primary btn-sm" style="width:100%;">立即生成组合</button>
        </div>
      </form>
    </div>
  `;
}
