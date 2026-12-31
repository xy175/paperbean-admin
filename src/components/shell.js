import { state, t, computePaperStats, getActivePaper, escHtml, formatMultiline, renderQuestionImages } from '../state/store.js';
import { icon, brandLogoSvg } from './icons.js';

export const NAV_GROUPS = [
  {
    key: 'general',
    items: [
      { id: 'dashboard', icon: 'home' },
      { id: 'blueprint', icon: 'grid' }
    ]
  },
  {
    key: 'bank',
    items: [
      { id: 'bank', icon: 'database' },
      { id: 'knowledge', icon: 'tree' },
      { id: 'archive', icon: 'fileText' },
      { id: 'editor', icon: 'edit' }
    ]
  },
  {
    key: 'studio',
    items: [
      { id: 'composer', icon: 'layers', showBasketCount: true },
      { id: 'papers', icon: 'fileText' },
      { id: 'preview', icon: 'printer' }
    ]
  },
  {
    key: 'system',
    items: [
      { id: 'settings', icon: 'settings' }
    ]
  }
];

export function renderShell(pageHtml) {
  const activePaper = getActivePaper();
  const stats = computePaperStats(activePaper);
  const crumbs = t(`breadcrumbs.${state.activeRoute}`);
  const crumb0 = Array.isArray(crumbs) ? crumbs[0] : 'PaperBean';
  const crumb1 = Array.isArray(crumbs) ? crumbs[1] : state.activeRoute;

  return `
    <div class="app-shell ${state.sidebarCollapsed ? 'is-collapsed' : ''}">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-logo">${brandLogoSvg()}</div>
          <span class="brand-title">${t('brand')}</span>
          <span class="brand-version">v1.0</span>
        </div>

        <div class="sidebar-search-wrap">
          <button class="sidebar-search-btn" data-action="open-cmd">
            <span class="sidebar-search-left">
              ${icon('search', 14)}
              <span>${t('searchPlaceholder')}</span>
            </span>
            <span class="kbd-hint">⌘K</span>
          </button>
        </div>

        <nav class="sidebar-nav">
          ${NAV_GROUPS.map(group => `
            <div class="nav-group">
              <div class="nav-group-label">${t(`groups.${group.key}`)}</div>
              ${group.items.map(item => `
                <button class="nav-item ${state.activeRoute === item.id ? 'is-active' : ''}" data-nav="${item.id}" title="${t(`nav.${item.id}`)}">
                  <span class="nav-item-icon">${icon(item.icon, 17)}</span>
                  <span class="nav-item-label">${t(`nav.${item.id}`)}</span>
                  ${item.showBasketCount ? `<span class="nav-item-badge">${stats.count}</span>` : ''}
                </button>
              `).join('')}
            </div>
          `).join('')}
        </nav>

        <div class="sidebar-footer">
          <button class="collapse-btn" data-action="toggle-sidebar">
            ${icon(state.sidebarCollapsed ? 'chevronsRight' : 'chevronsLeft', 16)}
            <span class="collapse-text">${state.sidebarCollapsed ? t('expand') : t('collapse')}</span>
          </button>
          <div class="sidebar-user">
            <div class="user-avatar">张</div>
            <div class="user-meta">
              <div class="user-name">${state.lang === 'zh' ? '张明远' : 'Alex Zhang'}</div>
              <div class="user-role">${state.lang === 'zh' ? '命题教研组长' : 'Lead Examiner'}</div>
            </div>
          </div>
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <button class="icon-btn" data-action="toggle-sidebar" title="Toggle Menu">
              ${icon('menu', 18)}
            </button>
            <div class="breadcrumb">
              <span>${crumb0}</span>
              <span class="breadcrumb-sep">/</span>
              <span class="breadcrumb-current">${crumb1}</span>
            </div>
          </div>

          <div class="topbar-right">
            <button class="basket-pill" data-nav="composer" title="前往组合出题工作台">
              <span class="basket-dot"></span>
              <span>${t('basketLabel')}: ${stats.count} ${t('questionsUnit')} · ${stats.totalScore} ${t('pointsUnit')}</span>
            </button>

            <div style="position:relative;">
              <button class="icon-btn" data-action="toggle-notif" title="消息通知">
                ${icon('bell', 17)}
                <span class="notif-badge">3</span>
              </button>
              ${state.notifOpen ? renderNotifPopover() : ''}
            </div>

            <button class="lang-btn" data-action="toggle-lang" title="Switch Language">
              ${icon('globe', 16)}
              <span>${state.lang.toUpperCase()}</span>
            </button>

            <button class="icon-btn" data-action="toggle-theme" title="切换深浅色主题">
              ${icon(state.theme === 'dark' ? 'sun' : 'moon', 17)}
            </button>

            <button class="icon-btn" data-action="toggle-fullscreen" title="全屏模式">
              ${icon('maximize', 16)}
            </button>

            <div class="user-avatar" style="width:30px;height:30px;font-size:12px;margin-left:4px;cursor:pointer;" data-nav="settings" title="系统设置">张</div>
          </div>
        </header>

        <div class="tabbar">
          ${state.openTabs.map(route => `
            <div class="tab-chip ${state.activeRoute === route ? 'is-active' : ''}" data-nav="${route}" role="button" tabindex="0">
              ${state.activeRoute === route ? '<span class="tab-dot"></span>' : ''}
              <span>${t(`nav.${route}`)}</span>
              ${state.openTabs.length > 1 ? `<span class="tab-close" data-close-tab="${route}" title="关闭标签">×</span>` : ''}
            </div>
          `).join('')}
        </div>

        <main class="page-content">
          ${pageHtml}
        </main>
      </div>
    </div>

    ${state.cmdOpen ? renderCommandPalette() : ''}
    ${state.previewQuestionModalId ? renderQuestionModal(state.previewQuestionModalId) : ''}
    ${renderToasts()}
  `;
}

function renderNotifPopover() {
  return `
    <div class="card" style="position:absolute;right:0;top:42px;width:310px;z-index:50;box-shadow:var(--shadow-md);">
      <div class="card-header card-header-bordered" style="padding:12px 14px;">
        <strong style="font-size:13px;">教研动态通知 (3)</strong>
        <button class="link-btn" style="font-size:12px;" data-action="toggle-notif">关闭</button>
      </div>
      <div style="padding:8px 14px;font-size:12.5px;display:flex;flex-direction:column;gap:10px;">
        <div>
          <div style="font-weight:600;">已接入初中数学全量结构化题库</div>
          <div style="color:var(--text-muted);font-size:11.5px;">覆盖七上至中考共 ${state.questions.length.toLocaleString()} 道试题、${state.papers.length} 份标准试卷</div>
        </div>
        <div style="border-top:1px solid var(--border);padding-top:8px;">
          <div style="font-weight:600;">本地 C 盘数学资料总库已全量建索引</div>
          <div style="color:var(--text-muted);font-size:11.5px;">支持检索 ${(state.archive || []).length.toLocaleString()} 份 PDF/Word/LaTeX 原始教学资料</div>
        </div>
        <div style="border-top:1px solid var(--border);padding-top:8px;padding-bottom:4px;">
          <div style="font-weight:600;">知识点树与分页引擎已全面升级</div>
          <div style="color:var(--text-muted);font-size:11.5px;">支持动态自定义分类、几何配图打印与增量持久化</div>
        </div>
      </div>
    </div>
  `;
}

function renderCommandPalette() {
  const routes = NAV_GROUPS.flatMap(g => g.items);
  return `
    <div class="modal-backdrop" data-action="close-modals">
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-header" style="gap:10px;">
          ${icon('search', 18)}
          <input id="cmdSearchInput" class="input" style="border:none;box-shadow:none;flex:1;padding:0;" placeholder="输入页面名称、试题关键词或试卷编号..." autofocus />
          <span class="kbd-hint">ESC</span>
        </div>
        <div class="modal-body" id="cmdResults" style="padding:10px 12px;">
          <div style="font-size:11px;font-weight:600;color:var(--text-subtle);padding:4px 10px 6px;">快速导航</div>
          ${routes.map(r => `
            <button class="cmd-item" data-nav="${r.id}">
              <span style="display:flex;align-items:center;gap:9px;">
                ${icon(r.icon, 16)}
                <span>${t(`nav.${r.id}`)}</span>
              </span>
              <span style="font-size:11.5px;color:var(--text-muted);">跳转</span>
            </button>
          `).join('')}
          <div style="font-size:11px;font-weight:600;color:var(--text-subtle);padding:10px 10px 6px;">最近试卷</div>
          ${state.papers.slice(0, 4).map(p => `
            <button class="cmd-item" data-open-paper="${p.id}">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${p.id} · ${p.title}</span>
              <span class="tag">${p.subject}</span>
            </button>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderQuestionModal(qId) {
  const q = state.questions.find(item => item.id === qId);
  if (!q) return '';
  return `
    <div class="modal-backdrop" data-action="close-modals">
      <div class="modal-card" onclick="event.stopPropagation()">
        <div class="modal-header">
          <div style="display:flex;align-items:center;gap:8px;">
            <strong>试题详情 · ${q.id}</strong>
            <span class="badge badge-info">${t(`types.${q.type}`)}</span>
            <span class="badge ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'hard' ? 'badge-danger' : 'badge-warning'}">${t(`difficulty.${q.difficulty}`)}</span>
          </div>
          <button class="icon-btn" data-action="close-modals">${icon('close', 16)}</button>
        </div>
        <div class="modal-body" style="display:flex;flex-direction:column;gap:14px;">
          <div style="font-size:14.5px;font-weight:600;line-height:1.65;">${formatMultiline(q.stem)}</div>
          ${renderQuestionImages(q)}
          ${q.options && q.options.length ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              ${q.options.map(opt => `<div class="tag" style="padding:8px 10px;font-size:13px;">${escHtml(opt)}</div>`).join('')}
            </div>
          ` : ''}
          <div style="padding:12px 14px;border-radius:var(--radius-sm);background:var(--primary-soft-2);border:1px solid var(--primary-border);">
            <div style="font-size:12.5px;font-weight:700;color:var(--primary);margin-bottom:6px;">参考答案：${formatMultiline(q.answer)}</div>
            <div style="font-size:13px;color:var(--text-secondary);line-height:1.65;"><strong>解析：</strong><br />${formatMultiline(q.explanation)}</div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--text-muted);flex-wrap:wrap;gap:6px;">
            <span>学科：${escHtml(q.subject)} / ${escHtml(q.knowledge)} / ${escHtml(q.chapter)}</span>
            <span>建议分值：${q.score} 分 · 来源：${escHtml(q.author)}</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderToasts() {
  if (!state.toasts.length) return '';
  return `
    <div class="toast-container">
      ${state.toasts.map(item => `
        <div class="toast">
          ${icon('check', 15)}
          <span>${item.message}</span>
        </div>
      `).join('')}
    </div>
  `;
}
