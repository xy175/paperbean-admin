import { state, t, getKnowledgeTree, escHtml, formatMultiline } from '../state/store.js';
import { icon } from '../components/icons.js';

export function renderQuestionEditor() {
  const editing = state.editingQuestionId
    ? state.questions.find(q => q.id === state.editingQuestionId)
    : null;

  const tree = getKnowledgeTree();
  const allSubjects = tree.map(s => s.name);
  const allKps = tree.flatMap(s => s.children.map(c => ({ subject: s.name, name: c.name })));

  // Default to currently selected knowledge module when creating new question
  const defaultKpEntry = allKps.find(k => k.name === state.selectedKnowledge) || allKps[0] || { subject: '七年级上册数学', name: '有理数及其运算' };

  const q = editing || {
    id: `MATH-${1001 + state.questions.length}`,
    subject: defaultKpEntry.subject,
    knowledge: defaultKpEntry.name,
    chapter: '',
    type: 'single',
    difficulty: 'medium',
    score: 5,
    stem: '',
    options: ['A. ', 'B. ', 'C. ', 'D. '],
    answer: 'A',
    explanation: '',
    author: '数学教研组'
  };

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">${editing ? `编辑试题 · ${escHtml(editing.id)}` : '录入新试题（Question Editor）'}</h1>
        <p class="page-subtitle">支持单选、多选、判断、填空、简答五类标准题型；学科与知识点支持下拉选择或直接输入自定义分类</p>
      </div>
      <div class="page-actions">
        ${editing ? `<button class="btn" data-action="clear-edit-q">切换为新建模式</button>` : ''}
        <button class="btn" data-nav="bank">返回试题库</button>
      </div>
    </div>

    <div class="editor-layout">
      <form id="questionEditorForm" class="card card-pad">
        <input type="hidden" name="id" value="${editing ? escHtml(editing.id) : ''}" />
        <div class="form-grid">
          <div class="form-field">
            <label class="form-label">学科分类（可选或自定义输入）</label>
            <input class="input" name="subject" list="editorSubjectList" value="${escHtml(q.subject)}" placeholder="如：七年级上册数学" required />
            <datalist id="editorSubjectList">
              ${allSubjects.map(s => `<option value="${escHtml(s)}"></option>`).join('')}
            </datalist>
          </div>
          <div class="form-field">
            <label class="form-label">核心知识点（可选或自定义输入）</label>
            <input class="input" name="knowledge" list="editorKnowledgeList" value="${escHtml(q.knowledge)}" placeholder="如：有理数及其运算" required />
            <datalist id="editorKnowledgeList">
              ${allKps.map(k => `<option value="${escHtml(k.name)}">${escHtml(k.subject)}</option>`).join('')}
            </datalist>
          </div>
          <div class="form-field">
            <label class="form-label">细化章节标签</label>
            <input class="input" name="chapter" value="${escHtml(q.chapter)}" placeholder="如：绝对值与分类讨论" required />
          </div>
          <div class="form-field">
            <label class="form-label">题型</label>
            <select class="select" name="type" id="editorTypeSelect">
              ${['single', 'multiple', 'boolean', 'fill', 'essay'].map(tp => `<option value="${tp}" ${q.type === tp ? 'selected' : ''}>${t(`types.${tp}`)}</option>`).join('')}
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">难度等级</label>
            <select class="select" name="difficulty">
              <option value="easy" ${q.difficulty === 'easy' ? 'selected' : ''}>简单（基础识记）</option>
              <option value="medium" ${q.difficulty === 'medium' ? 'selected' : ''}>中等（综合应用）</option>
              <option value="hard" ${q.difficulty === 'hard' ? 'selected' : ''}>困难（拓展拔高）</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">建议默认分值</label>
            <input class="input" type="number" name="score" min="1" max="50" value="${q.score}" required />
          </div>

          <div class="form-field full">
            <label class="form-label">题干内容</label>
            <textarea class="textarea" name="stem" rows="4" placeholder="请输入清晰完整的题干描述，填空题可使用 ________ 表示空格..." required>${escHtml(q.stem)}</textarea>
          </div>

          <div class="form-field full" id="editorOptionsWrap">
            <label class="form-label">选项列表（每行一个选项，选择题/判断题填写；填空/简答题可留空）</label>
            <textarea class="textarea" name="options" rows="4" placeholder="A. 选项一&#10;B. 选项二&#10;C. 选项三&#10;D. 选项四">${escHtml((q.options || []).join('\n'))}</textarea>
          </div>

          <div class="form-field full">
            <label class="form-label">参考答案</label>
            <input class="input" name="answer" value="${escHtml(q.answer)}" placeholder="如：B 或 -9 或 简答要点" required />
          </div>

          <div class="form-field full">
            <label class="form-label">答案解析与评分标准</label>
            <textarea class="textarea" name="explanation" rows="4" placeholder="填写解题思路、一数通法、避坑指南或采分点说明...">${escHtml(q.explanation)}</textarea>
          </div>
        </div>

        <div style="margin-top:16px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <label style="display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--text-secondary);cursor:pointer;">
            <input type="checkbox" name="addToPaper" ${editing ? '' : 'checked'} />
            <span>保存后自动加入当前编辑试卷</span>
          </label>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn" data-nav="bank">取消</button>
            <button type="submit" class="btn btn-primary">${icon('check', 15)}<span>${editing ? '保存修改' : '入库保存试题'}</span></button>
          </div>
        </div>
      </form>

      <!-- Live Right Side Tips & Preview -->
      <div class="card card-pad">
        <h3 class="card-title" style="margin-bottom:10px;">命题规范与实时预览</h3>
        <div id="editorLivePreview" style="padding:14px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border);margin-bottom:14px;">
          <div style="display:flex;gap:6px;margin-bottom:8px;">
            <span class="badge badge-info">${t(`types.${q.type}`)}</span>
            <span class="badge badge-warning">${t(`difficulty.${q.difficulty}`)}</span>
            <span class="tag">${q.score} 分</span>
          </div>
          <div style="font-weight:600;line-height:1.6;margin-bottom:8px;">${q.stem ? formatMultiline(q.stem) : '在左侧输入题干后，这里将实时呈现试题在试卷中的排版效果…'}</div>
          ${q.options && q.options.length ? `<div style="font-size:13px;color:var(--text-secondary);display:grid;gap:4px;">${q.options.map(o => `<div>${escHtml(o)}</div>`).join('')}</div>` : ''}
        </div>
        <div style="font-size:12.5px;color:var(--text-muted);line-height:1.7;">
          <div style="font-weight:600;color:var(--text-primary);margin-bottom:4px;">数学题库字段约定（JSON Schema）：</div>
          <div>• 题干支持标准 Unicode 数学符号（如 <code>x²</code>、<code>√(a²+1)</code>、<code>≤</code>、<code>∠</code>、<code>π</code>）与多行小题排版。</div>
          <div>• 支持自定义新增学科与知识点，保存后将自动同步至「知识点树」与筛选器。</div>
          <div>• 解析内容在「教师答案解析卷」模式下自动高亮显示，在「学生考试卷」模式下自动隐藏。</div>
        </div>
      </div>
    </div>
  `;
}
