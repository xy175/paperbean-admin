import { state, getActivePaper, getQuestionById, computePaperStats, escHtml, formatMultiline, renderQuestionImages } from '../state/store.js';
import { icon } from '../components/icons.js';

export function renderPreview() {
  const paper = getActivePaper();
  if (!paper) {
    return `<div class="card empty-state"><h4>请先选择或创建一份试卷</h4></div>`;
  }
  const stats = computePaperStats(paper);
  const isTeacher = state.previewMode === 'teacher';
  let qNo = 0;

  return `
    <div class="page-header no-print">
      <div>
        <h1 class="page-title">A4 标准化试卷排版与导出</h1>
        <p class="page-subtitle">一键切换“学生考试卷”与“教师答案解析卷”，支持浏览器原生高质量打印 / 另存为 PDF</p>
      </div>
      <div class="page-actions">
        <div class="segmented">
          <button class="segmented-item ${!isTeacher ? 'is-active' : ''}" data-preview-mode="student">学生考试卷</button>
          <button class="segmented-item ${isTeacher ? 'is-active' : ''}" data-preview-mode="teacher">教师答案解析卷</button>
        </div>
        <button class="btn" data-action="export-paper-md">${icon('download', 15)}<span>导出 Markdown</span></button>
        <button class="btn" data-action="export-paper-html">${icon('fileText', 15)}<span>导出独立 HTML</span></button>
        <button class="btn btn-primary" data-action="print-paper">${icon('printer', 15)}<span>打印 / 存为 PDF</span></button>
      </div>
    </div>

    <div class="a4-canvas">
      <article class="a4-sheet" id="a4Sheet">
        ${paper.showSeal ? `
          <div class="a4-seal-strip">
            <span>密 封 线 内 不 要 答 题</span>
            <span>学校：__________ 班级：________ 姓名：________ 考号：____________</span>
            <span>密 封 线</span>
          </div>
        ` : ''}

        <div class="a4-body">
          <div class="a4-school">${escHtml(state.schoolHeader)}</div>
          <h1 class="a4-title">${escHtml(paper.title)}${isTeacher ? '（教师解析版）' : ''}</h1>
          <div class="a4-subtitle">${escHtml(paper.subtitle)} · 共 ${stats.count} 题 · 卷面总分 ${stats.totalScore} 分</div>

          <table class="a4-score-table">
            <thead>
              <tr>
                <th>题号</th>
                ${paper.sections.map((s, idx) => `<th>${['一', '二', '三', '四', '五', '六'][idx] || idx + 1}</th>`).join('')}
                <th>总分</th>
                <th>核分人</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>满分</td>
                ${paper.sections.map(s => `<td>${s.items.reduce((sum, it) => sum + (Number(it.score) || 0), 0)}</td>`).join('')}
                <td><strong>${stats.totalScore}</strong></td>
                <td rowspan="2" style="width:70px;"></td>
              </tr>
              <tr>
                <td>得分</td>
                ${paper.sections.map(() => `<td style="height:24px;"></td>`).join('')}
                <td></td>
              </tr>
            </tbody>
          </table>

          ${paper.sections.map(sec => {
            const secScore = sec.items.reduce((sum, it) => sum + (Number(it.score) || 0), 0);
            return `
              <section>
                <div class="a4-section-head">
                  ${sec.title}
                  <span style="font-weight:400;font-size:12.5px;color:#4B5563;">（共 ${sec.items.length} 小题，共 ${secScore} 分${sec.desc ? '；' + sec.desc : ''}）</span>
                </div>
                ${sec.items.map(it => {
                  const q = getQuestionById(it.qId);
                  if (!q) return '';
                  qNo += 1;
                  return `
                    <div class="a4-question">
                      <div><strong>${qNo}.</strong> ${formatMultiline(q.stem)} <span style="color:#4B5563;font-size:12px;">（${it.score} 分）</span></div>
                      ${renderQuestionImages(q, { print: true })}
                      ${q.options && q.options.length ? `
                        <div class="a4-options">
                          ${q.options.map(opt => `<div>${escHtml(opt)}</div>`).join('')}
                        </div>
                      ` : ''}
                      ${!isTeacher && q.type === 'essay' ? `<div style="height:76px;border-bottom:1px dashed #D1D5DB;margin:8px 0 6px 22px;"></div>` : ''}
                      ${isTeacher ? `
                        <div class="a4-answer-box">
                          <div><strong>【参考答案】</strong>${formatMultiline(q.answer)}</div>
                          <div style="margin-top:4px;"><strong>【命题意图与解析】</strong>${formatMultiline(q.explanation)}（知识点：${escHtml(q.knowledge)} · 难度：${escHtml(q.difficulty)}）</div>
                        </div>
                      ` : ''}
                    </div>
                  `;
                }).join('')}
              </section>
            `;
          }).join('')}
        </div>
      </article>
    </div>
  `;
}
