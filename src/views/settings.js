import { state } from '../state/store.js';
import { icon } from '../components/icons.js';

export function renderSettings() {
  const accents = [
    { id: 'indigo', label: 'Soybean 紫蓝', color: '#5B5CE6' },
    { id: 'emerald', label: '翡翠绿', color: '#10B981' },
    { id: 'sky', label: '晴空蓝', color: '#0EA5E9' },
    { id: 'rose', label: '绯红', color: '#E11D48' },
    { id: 'amber', label: '琥珀金', color: '#D97706' }
  ];

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">系统设置与数据备份（Settings）</h1>
        <p class="page-subtitle">自定义主题配色、卷头单位抬头、以及开源 JSON 题库导入导出</p>
      </div>
    </div>

    <div class="grid-2">
      <div class="card card-pad" style="display:flex;flex-direction:column;gap:18px;">
        <div>
          <h3 class="card-title" style="margin-bottom:6px;">外观与主题配色</h3>
          <p class="card-subtitle">参考 SoybeanAdmin 主题引擎，支持实时切换主题色与深浅色模式</p>
        </div>

        <div class="form-field">
          <label class="form-label">主题模式</label>
          <div class="segmented" style="width:fit-content;">
            <button class="segmented-item ${state.theme === 'light' ? 'is-active' : ''}" data-set-theme="light">浅色（Light）</button>
            <button class="segmented-item ${state.theme === 'dark' ? 'is-active' : ''}" data-set-theme="dark">深色（Dark）</button>
          </div>
        </div>

        <div class="form-field">
          <label class="form-label">品牌主色调</label>
          <div class="swatch-row">
            ${accents.map(a => `
              <button class="swatch ${state.accent === a.id ? 'is-active' : ''}" data-set-accent="${a.id}" style="background:${a.color};" title="${a.label}"></button>
            `).join('')}
          </div>
        </div>

        <div class="form-field">
          <label class="form-label">A4 试卷默认卷头单位名称</label>
          <input class="input" data-school-header value="${state.schoolHeader}" />
        </div>
      </div>

      <div class="card card-pad" style="display:flex;flex-direction:column;gap:14px;">
        <div>
          <h3 class="card-title" style="margin-bottom:6px;">本地数据与开源协作</h3>
          <p class="card-subtitle">所有题库与组合试卷均保存在浏览器 LocalStorage 中，可随时导出 JSON 进行 Git 版本管理或迁移</p>
        </div>

        <div style="padding:12px 14px;border-radius:var(--radius-sm);background:var(--bg-subtle);border:1px solid var(--border);font-size:13px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;">
          <span>当前题库与资料库规模</span>
          <strong>${state.questions.length.toLocaleString()} 道试题 · ${state.papers.length} 份试卷 · ${(state.archive || []).length.toLocaleString()} 份本地资料索引</strong>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <button class="btn btn-primary" data-action="export-backup-json">${icon('download', 15)}<span>导出全量题库与试卷备份 (.json)</span></button>
          <label class="btn" style="cursor:pointer;">
            ${icon('plus', 15)}
            <span>导入 JSON 备份恢复数据</span>
            <input type="file" accept=".json" id="importBackupInput" style="display:none;" />
          </label>
          <button class="btn btn-danger-ghost" style="border-color:var(--border);" data-action="reset-demo">${icon('refresh', 15)}<span>重置为默认内置数学题库</span></button>
        </div>
      </div>
    </div>
  `;
}
