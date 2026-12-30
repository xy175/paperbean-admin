import { state, t, getPaperQuestionIds } from '../state/store.js';
import { KNOWLEDGE_TREE } from '../data/seed.js';
import { icon } from '../components/icons.js';

export function renderKnowledgeTree() {
  const activeIds = getPaperQuestionIds();
  const selectedKp = state.selectedKnowledge;
  const kpQuestions = state.questions.filter(q => q.knowledge === selectedKp);

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">学科知识点体系（Knowledge Tree）</h1>
        <p class="page-subtitle">按学科与知识模块检视题库覆盖密度，快速按知识点抽取试题加入试卷</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" data-nav="editor">${icon('plus', 15)}<span>为当前知识点录题</span></button>
      </div>
    </div>

    <div class="tree-layout">
      <div class="card card-pad">
        <h3 class="card-title" style="margin-bottom:12px;">知识点目录</h3>
        ${KNOWLEDGE_TREE.map(subj => {
          const subjCount = state.questions.filter(q => q.subject === subj.name).length;
          return `
            <div class="tree-node">
              <div class="tree-row" style="font-weight:700;color:var(--text-primary);cursor:default;">
                <span>${subj.name}</span>
                <span class="badge badge-neutral">${subjCount}</span>
              </div>
              <div class="tree-children">
                ${subj.children.map(kp => {
                  const cnt = state.questions.filter(q => q.knowledge === kp.name).length;
                  return `
                    <div class="tree-row ${selectedKp === kp.name ? 'is-selected' : ''}" data-select-kp="${kp.name}">
                      <span>${kp.name}</span>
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
            <h2 class="card-title">${selectedKp} · 关联试题 (${kpQuestions.length})</h2>
            <p class="card-subtitle">点击右侧按钮可将试题一键加入当前组合试卷</p>
          </div>
          <button class="btn btn-sm btn-soft" data-filter-bank-kp="${selectedKp}">在题库中筛选此模块</button>
        </div>

        <div>
          ${kpQuestions.length ? kpQuestions.map(q => {
            const added = activeIds.has(q.id);
            return `
              <div class="composer-q-item">
                <div class="q-body">
                  <div class="q-stem">${q.stem}</div>
                  <div class="q-meta-row">
                    <span class="badge badge-info">${t(`types.${q.type}`)}</span>
                    <span class="badge ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning'}">${t(`difficulty.${q.difficulty}`)}</span>
                    <span class="tag">${q.chapter}</span>
                    <span class="tag">${q.score} 分</span>
                  </div>
                </div>
                <div class="q-controls">
                  <button class="btn btn-xs ${added ? 'btn-soft' : 'btn-primary'}" data-toggle-q="${q.id}">
                    ${added ? icon('check', 13) + '<span>已在试卷</span>' : icon('plus', 13) + '<span>加入组卷</span>'}
                  </button>
                </div>
              </div>
            `;
          }).join('') : `<div class="empty-state">该知识点模块下暂无试题</div>`}
        </div>
      </div>
    </div>
  `;
}
