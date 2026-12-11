'use strict';

/* ============================================================
   场景数据：替换这一段即可套用到任意业务
   ------------------------------------------------------------
   status 取值：running | stopped | busy | warn | broken
   （形状 + 颜色双编码，statusText 供读屏与文案使用）
   fields 里给 meter（0–100）会画指标条，不给则只显示数值
   ============================================================ */
const SCENARIO = {
  appName: '场景名称',
  unit: '条目',
  statusbar: '本地示例',
  items: [
    {
      id: 'alpha',
      name: '示例条目 A',
      category: '分类一',
      status: 'running',
      statusText: '运行中',
      badge: '推荐',
      badgeTone: 'ok',
      fields: [
        { label: '关键指标', value: '128', meter: 64 },
        { label: '次级指标', value: '约 4.2 小时', meter: null },
        { label: '更新时间', value: '今天 09:24', meter: null },
        { label: '负责人', value: '示例小组', meter: null },
      ],
      rows: [
        { title: '第一条明细', sub: '补充说明一句话，写到能一眼读懂。', right: '128', tone: 'ok' },
        { title: '第二条明细', sub: '数值与单位放在右侧，保持对齐。', right: '64%', tone: '' },
        { title: '第三条明细', sub: '长文本换行，不挤占右侧操作。', right: '正常', tone: 'accent' },
      ],
      notes: ['示例说明：所有数据均为演示用途，不代表真实业务。'],
    },
    {
      id: 'beta',
      name: '示例条目 B',
      category: '分类二',
      status: 'busy',
      statusText: '处理中',
      badge: '高优先',
      badgeTone: 'warn',
      fields: [
        { label: '关键指标', value: '96', meter: 48 },
        { label: '次级指标', value: '约 2.8 小时', meter: null },
        { label: '更新时间', value: '今天 08:10', meter: null },
        { label: '负责人', value: '示例小组', meter: null },
      ],
      rows: [
        { title: '后台任务', sub: '队列中排在第 2 位。', right: '等待', tone: 'warn' },
        { title: '重试次数', sub: '失败后自动重试一次。', right: '1 次', tone: '' },
      ],
      notes: ['示例说明：处理中状态使用半填充圆点，不依赖颜色传达。'],
    },
    {
      id: 'gamma',
      name: '示例条目 C',
      category: '分类一',
      status: 'warn',
      statusText: '需复核',
      badge: '待确认',
      badgeTone: 'warn',
      fields: [
        { label: '关键指标', value: '72', meter: 36 },
        { label: '次级指标', value: '约 1.5 小时', meter: null },
        { label: '更新时间', value: '昨天 17:42', meter: null },
        { label: '负责人', value: '示例小组', meter: null },
      ],
      rows: [
        { title: '待复核项', sub: '有一项数值超出常见区间。', right: '需复核', tone: 'warn' },
        { title: '关联记录', sub: '与分类二的条目共用同一批次。', right: '3 条', tone: '' },
      ],
      notes: ['示例说明：警告状态用实心圆点，文案同时写明原因。'],
    },
    {
      id: 'delta',
      name: '示例条目 D',
      category: '分类三',
      status: 'stopped',
      statusText: '已暂停',
      badge: '已归档',
      badgeTone: '',
      fields: [
        { label: '关键指标', value: '0', meter: 0 },
        { label: '次级指标', value: '—', meter: null },
        { label: '更新时间', value: '上周五 11:03', meter: null },
        { label: '负责人', value: '示例小组', meter: null },
      ],
      rows: [{ title: '暂停原因', sub: '等待上游数据，恢复后自动继续。', right: '已暂停', tone: '' }],
      notes: ['示例说明：暂停状态使用空心圆环，与运行中的实心圆点区分。'],
    },
  ],
};

/* ============================================================
   基础工具
   ============================================================ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const icon = (name, size = 14) =>
  `<svg class="ico" width="${size}" height="${size}" aria-hidden="true"><use href="#i-${name}"></use></svg>`;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);

const el = {
  root: document.documentElement,
  workspace: $('#workspace'),
  scroll: $('#scroll'),
  page: $('#page'),
  search: $('#searchInput'),
  scopeSeg: $('#scopeSeg'),
  trailList: $('#itemList'),
  itemCount: $('#itemCount'),
  checkBadge: $('#checkBadge'),
  logs: $('#logs'),
  logsBody: $('#logsBody'),
  telemetry: $('#telemetry'),
  dialog: $('#dialog'),
  dialogTitle: $('#dialogTitle'),
  dialogDesc: $('#dialogDesc'),
  dialogBody: $('#dialogBody'),
  dialogFoot: $('#dialogFoot'),
  overlay: $('#overlay'),
  toastViewport: $('#toastViewport'),
  sidebarToggle: $('#sidebarToggle'),
  themeToggle: $('#themeToggle'),
};

const state = {
  selected: SCENARIO.items[0].id,
  query: '',
  scope: 'all',
  logTab: 'summary',
  theme: 'light',
  sidebarMode: 'full',
  density: 'regular',
  favorite: false,
  focusBeforeDialog: null,
};

/* ============================================================
   主题
   ============================================================ */
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

function readTheme() {
  try {
    const saved = localStorage.getItem('tahoe-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch (err) {
    console.warn('读取主题失败，使用浅色', err);
  }
  return 'light';
}

function resolvedTheme() {
  return state.theme === 'system' ? (darkQuery.matches ? 'dark' : 'light') : state.theme;
}

function applyTheme() {
  const theme = resolvedTheme();
  el.root.dataset.theme = theme;
  el.root.dataset.motion = motionQuery.matches ? 'reduced' : 'full';
  $('#themeIconUse').setAttribute('href', theme === 'dark' ? '#i-sun' : '#i-moon');
  el.themeToggle.setAttribute('aria-label', theme === 'dark' ? '切换为浅色外观' : '切换为深色外观');
  el.themeToggle.dataset.tip = theme === 'dark' ? '切换为浅色' : '切换为深色';
}

function setTheme(theme) {
  state.theme = theme;
  try {
    localStorage.setItem('tahoe-theme', theme);
  } catch (err) {
    console.warn('保存主题失败，仅当前会话生效', err);
  }
  applyTheme();
  syncMenuChecks();
}

/* ============================================================
   布局
   ============================================================ */
function setSidebar(open) {
  el.workspace.classList.toggle('sidebar-hidden', !open);
  el.sidebarToggle.setAttribute('aria-pressed', String(open));
  el.sidebarToggle.setAttribute('aria-label', open ? '隐藏侧栏' : '显示侧栏');
  el.sidebarToggle.dataset.tip = `${open ? '隐藏' : '显示'}侧栏 · ${isMac ? '⌘B' : 'Ctrl+B'}`;
  syncMenuChecks();
}

function toggleSidebar() {
  setSidebar(el.workspace.classList.contains('sidebar-hidden'));
}

function setLayout(kind, value) {
  if (kind === 'sidebar-mode') state.sidebarMode = value;
  if (kind === 'density') state.density = value;
  el.root.dataset.layoutSidebarMode = state.sidebarMode;
  el.root.dataset.layoutDensity = state.density;
  syncMenuChecks();
  requestAnimationFrame(() => syncSeg(el.scopeSeg));
}

/* ============================================================
   分段控件
   ============================================================ */
function syncSeg(seg) {
  if (!seg) return;
  const active = $('[aria-checked="true"]', seg);
  const thumb = $('.seg-thumb', seg);
  if (!active || !thumb) return;
  thumb.style.setProperty('--seg-x', `${active.offsetLeft - 2}px`);
  thumb.style.setProperty('--seg-w', `${active.offsetWidth}px`);
}

/* ============================================================
   侧栏列表
   ============================================================ */
const SHAPE = { running: 'status-running', busy: 'status-busy', warn: 'status-warn', stopped: 'status-stopped', broken: 'status-broken' };
const ACTIVE = new Set(['running', 'busy', 'warn']);

function visibleItems() {
  const q = state.query.trim().toLowerCase();
  return SCENARIO.items.filter((item) => {
    if (state.scope === 'active' && !ACTIVE.has(item.status)) return false;
    if (!q) return true;
    return `${item.name}${item.category}${item.statusText}${item.badge}`.toLowerCase().includes(q);
  });
}

function tileArt(item) {
  const palette = [
    ['#cfe0ff', '#7aa7ff', '#3757c9'],
    ['#ffe0c2', '#ffb070', '#c9641f'],
    ['#d9f2dd', '#7fd39a', '#2c7a4c'],
    ['#e7dcff', '#b393ff', '#5b3ac2'],
  ];
  const [sky, mid, low] = palette[item.name.length % palette.length];
  return `<svg viewBox="0 0 32 32" aria-hidden="true">
    <rect width="32" height="32" fill="${sky}"/>
    <path d="M0 24 8 15 13 20 19 12 26 20 32 15V32H0Z" fill="${mid}"/>
    <path d="M0 28 7 23 13 26 20 21 27 26 32 23V32H0Z" fill="${low}" opacity="0.85"/>
  </svg>`;
}

function renderSidebar() {
  const list = visibleItems();
  const running = SCENARIO.items.filter((item) => item.status === 'running').length;
  el.itemCount.textContent = String(list.length);
  el.checkBadge.textContent = `${running}/${SCENARIO.items.length}`;
  if (!list.length) {
    el.trailList.innerHTML = '<div class="nav-empty">没有匹配的条目。换个关键词，或切换筛选范围。</div>';
    return;
  }
  el.trailList.innerHTML = list
    .map((item) => {
      const selected = item.id === state.selected;
      return `<button type="button" class="nav-item" role="option" aria-selected="${selected}" data-id="${item.id}"
        aria-label="${item.name} · ${item.category} · ${item.statusText}"
        data-tip="${item.name}">
        <span class="nav-icon-art">${tileArt(item)}</span>
        <span class="nav-label">${item.name}</span>
        ${item.badge ? `<span class="badge">${item.badge}</span>` : ''}
        <span class="status ${SHAPE[item.status]}" role="img" aria-label="${item.statusText}"></span>
      </button>`;
    })
    .join('');
  requestAnimationFrame(() => syncSeg(el.scopeSeg));
}

/* ============================================================
   主页面
   ============================================================ */
function current() {
  return SCENARIO.items.find((item) => item.id === state.selected) || SCENARIO.items[0];
}

function specCells(item) {
  const cellIcons = ['grid', 'clock', 'star', 'book'];
  return item.fields
    .map((cell, i) => {
      const meter =
        typeof cell.meter === 'number'
          ? `<span class="spec-meter" aria-hidden="true"><i style="--v:${cell.meter}%"></i></span>`
          : '';
      return `<div class="spec-cell">
        <span class="spec-icon">${icon(cellIcons[i % cellIcons.length], 15)}</span>
        <span class="spec-body">
          <span class="spec-label">${cell.label}</span>
          <span class="spec-val">${cell.value}</span>
          ${meter}
        </span>
      </div>`;
    })
    .join('');
}

function renderPage() {
  const item = current();
  const badgeTone = item.badgeTone ? ` badge-${item.badgeTone}` : '';
  el.page.innerHTML = `
    <header class="page-head">
      <div class="page-title"><h1>${item.name}</h1><span class="badge${badgeTone}">${item.category}</span></div>
      <div class="actions">
        <button type="button" class="btn btn-primary" data-act="primary">${icon('spark', 14)}执行操作</button>
        <button type="button" class="btn" data-act="copy">${icon('copy', 14)}复制摘要</button>
        <button type="button" class="icon-btn" data-act="fav" aria-pressed="${state.favorite}" data-tip="${state.favorite ? '取消收藏' : '收藏条目'}" aria-label="${state.favorite ? '取消收藏' : '收藏条目'}">${icon('star', 15)}</button>
      </div>
    </header>

    <div class="spec-card">${specCells(item)}</div>

    <section class="section">
      <div class="section-title"><span>详情</span><span class="section-count">${item.rows.length} 项</span></div>
      <div class="list">
        ${item.rows
          .map(
            (row) => `<div class="row">
              <div class="row-main">
                <span class="row-title">${row.title}</span>
                <span class="row-sub">${row.sub}</span>
              </div>
              <div class="row-right">
                <span class="badge${row.tone ? ` badge-${row.tone}` : ''}">${row.right}</span>
              </div>
            </div>`,
          )
          .join('')}
      </div>
    </section>

    <section class="section">
      <div class="section-title"><span>说明</span></div>
      <div class="list">
        <div class="row">
          <div class="row-main">
            <span class="row-title">${item.statusText} · ${item.category}</span>
            <span class="row-sub">${item.notes[0] || '暂无补充说明。'}</span>
          </div>
          <div class="row-right"><span class="badge">示例</span></div>
        </div>
      </div>
    </section>`;
  el.page.classList.remove('is-enter');
  void el.page.offsetWidth;
  el.page.classList.add('is-enter');
}

/* ============================================================
   底部状态栏
   ============================================================ */
function renderTelemetry() {
  const item = current();
  el.telemetry.innerHTML = `
    <span class="status-metric ${item.status === 'stopped' ? '' : 'ok'}"><span class="status-label">当前</span><span class="status-value">${item.name}</span></span>
    <span class="status-metric"><span class="status-label">状态</span><span class="status-value">${item.statusText}</span></span>
    <span class="status-metric"><span class="status-label">范围</span><span class="status-value">${state.scope === 'active' ? '进行中' : '全部'}</span></span>
    <span class="status-metric"><span class="status-label">来源</span><span class="status-value">${SCENARIO.statusbar}</span></span>`;
}

function renderLogs() {
  const item = current();
  const tab = state.logTab || 'summary';
  if (tab === 'notes') {
    el.logsBody.innerHTML = `<ul class="tip-list">${item.notes.map((note) => `<li>${note}</li>`).join('')}<li>演示数据只保存在当前页面，刷新后重置。</li></ul>`;
  } else {
    el.logsBody.innerHTML = `<dl class="kv-list">
      <dt>条目</dt><dd>${item.name}</dd>
      <dt>分类</dt><dd>${item.category}</dd>
      <dt>状态</dt><dd>${item.statusText}</dd>
      <dt>字段</dt><dd>${item.fields.length} 项</dd>
      <dt>明细</dt><dd>${item.rows.length} 条</dd>
    </dl>`;
  }
  renderTelemetry();
}

function selectItem(id, animate = true) {
  if (!SCENARIO.items.some((item) => item.id === id)) return;
  state.selected = id;
  el.scroll.scrollTop = 0;
  renderSidebar();
  renderPage();
  renderLogs();
  if (animate && window.innerWidth <= 768) setSidebar(false);
}

/* ============================================================
   菜单
   ============================================================ */
function closeMenus(except) {
  $$('.menu').forEach((panel) => {
    if (panel === except) return;
    panel.hidden = true;
    const trigger = $(`[aria-controls="${panel.id}"]`);
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  });
}

function toggleMenu(trigger) {
  const panel = document.getElementById(trigger.getAttribute('aria-controls'));
  if (!panel) return;
  const willOpen = panel.hidden;
  closeMenus(panel);
  panel.hidden = !willOpen;
  trigger.setAttribute('aria-expanded', String(willOpen));
  if (willOpen) {
    const first = $('.menu-item', panel);
    if (first) first.focus();
  }
}

function syncMenuChecks() {
  $$('[data-set]').forEach((node) => {
    const key = node.dataset.set;
    let value = null;
    if (key === 'theme') value = state.theme;
    if (key === 'sidebar-mode') value = state.sidebarMode;
    if (key === 'density') value = state.density;
    node.setAttribute('aria-checked', String(value === node.dataset.value));
  });
  const sidebarItem = $('[data-action="sidebar"] .menu-label');
  if (sidebarItem) sidebarItem.textContent = el.workspace.classList.contains('sidebar-hidden') ? '显示侧栏' : '关闭侧栏';
  const favItem = $('[data-action="favorite"]');
  if (favItem) favItem.setAttribute('aria-checked', String(state.favorite));
}

/* ============================================================
   提示条
   ============================================================ */
const TOAST_ICON = { ok: 'check', warning: 'alert', error: 'x', info: 'info' };

function toast(kind, title, desc = '') {
  const node = document.createElement('div');
  node.className = `toast ${kind}`;
  node.innerHTML = `
    <div class="toast-main-row">
      ${icon(TOAST_ICON[kind] || 'info', 16)}
      <div class="toast-text"><span class="toast-title">${title}</span>${desc ? `<span class="toast-desc">${desc}</span>` : ''}</div>
      <button type="button" class="icon-btn sm toast-x" aria-label="关闭提示">${icon('x', 13)}</button>
    </div>`;
  const dismiss = () => {
    if (!node.isConnected || node.classList.contains('is-leaving')) return;
    node.classList.add('is-leaving');
    setTimeout(() => node.remove(), 140);
  };
  $('.toast-x', node).addEventListener('click', dismiss);
  el.toastViewport.appendChild(node);
  const all = $$('.toast', el.toastViewport);
  if (all.length > 3) all[0].remove();
  setTimeout(dismiss, 4200);
}

/* ============================================================
   弹窗
   ============================================================ */
function openDialog({ title, desc, body = '', actions = [] }) {
  state.focusBeforeDialog = document.activeElement;
  el.dialogTitle.textContent = title;
  el.dialogDesc.textContent = desc;
  el.dialogBody.innerHTML = body;
  el.dialogFoot.innerHTML = '';

  actions.forEach((action, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `btn${action.primary ? ' btn-primary' : ''}`;
    btn.textContent = action.label;
    btn.dataset.di = String(i);
    el.dialogFoot.appendChild(btn);
    btn.addEventListener('click', () => {
      if (action.submit) action.submit();
      closeDialog();
    });
  });

  el.dialog.hidden = false;
  el.overlay.hidden = false;
  requestAnimationFrame(() => {
    const target = el.dialog.querySelector('.input') || el.dialog.querySelector('.btn-primary') || el.dialog.querySelector('button');
    if (target) target.focus();
  });
}

function closeDialog() {
  if (el.dialog.hidden) return;
  el.dialog.hidden = true;
  el.overlay.hidden = true;
  el.dialogTitle.textContent = '';
  el.dialogDesc.textContent = '';
  el.dialogBody.innerHTML = '';
  el.dialogFoot.innerHTML = '';
  if (state.focusBeforeDialog && document.contains(state.focusBeforeDialog)) {
    state.focusBeforeDialog.focus();
  }
  state.focusBeforeDialog = null;
}

function trapFocus(event) {
  const focusables = $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', el.dialog).filter(
    (node) => !node.disabled && node.offsetParent !== null,
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault();
    first.focus();
  }
}

/* ============================================================
   动作
   ============================================================ */
function copyText(text) {
  const done = () => toast('ok', '已复制', '内容已写入剪贴板。');
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, () => fallbackCopy(text, done));
  } else {
    fallbackCopy(text, done);
  }
}

function fallbackCopy(text, done) {
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (err) {
    console.warn('复制失败', err);
  }
  area.remove();
  if (ok) done();
  else toast('error', '复制失败', '当前环境不允许写入剪贴板，请手动选择文本。');
}

function summaryText() {
  const item = current();
  return `${item.name} · ${item.category} · ${item.statusText}\n${item.fields.map((f) => `${f.label}：${f.value}`).join('\n')}`;
}

function exportItem() {
  const item = current();
  const blob = new Blob([JSON.stringify(item, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${item.name}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  toast('ok', '已导出', `${item.name}.json 已开始下载。`);
}

function openCreateDialog() {
  openDialog({
    title: '新建条目',
    desc: '演示数据只保存在当前页面，刷新后重置。',
    body: `
      <label class="field">
        <span class="field-label">条目名称</span>
        <input class="input" id="createName" value="新条目" autocomplete="off" />
      </label>
      <label class="field">
        <span class="field-label">分类</span>
        <input class="input" id="createCategory" value="分类一" autocomplete="off" />
      </label>`,
    actions: [
      { label: '取消' },
      {
        label: '创建',
        primary: true,
        submit: () => {
          const name = ($('#createName').value || '').trim() || '未命名条目';
          const category = ($('#createCategory').value || '').trim() || '未分类';
          const id = `item-${Date.now()}`;
          SCENARIO.items.unshift({
            id,
            name,
            category,
            status: 'stopped',
            statusText: '已暂停',
            badge: '新建',
            badgeTone: '',
            fields: [
              { label: '关键指标', value: '0', meter: 0 },
              { label: '次级指标', value: '—', meter: null },
              { label: '更新时间', value: '刚刚', meter: null },
              { label: '负责人', value: '示例小组', meter: null },
            ],
            rows: [{ title: '初始明细', sub: '创建后补充业务字段。', right: '待补充', tone: '' }],
            notes: ['新建条目默认暂停，确认后再启动。'],
          });
          state.selected = id;
          state.scope = 'all';
          $$('[data-scope]', el.scopeSeg).forEach((node) => {
            node.setAttribute('aria-checked', String(node.dataset.scope === 'all'));
          });
          syncSeg(el.scopeSeg);
          renderSidebar();
          renderPage();
          renderLogs();
          toast('ok', '已创建', `${name} · ${category}`);
        },
      },
    ],
  });
}

function openAbout() {
  openDialog({
    title: '关于本应用',
    desc: '桌面风格界面演示，数据均为示例。',
    body: `<dl class="dialog-kv">
      <dt>界面语言</dt><dd>macOS Tahoe / HIG 视觉 + Windows 窗口惯例</dd>
      <dt>技术栈</dt><dd>静态 HTML / CSS / JavaScript，无构建步骤</dd>
      <dt>数据</dt><dd>仅存在当前页面内存中</dd>
      <dt>快捷键</dt><dd>${isMac ? '⌘B 侧栏 · ⌘L 详情 · ⌘N 新建' : 'Ctrl+B 侧栏 · Ctrl+L 详情 · Ctrl+N 新建'}</dd>
    </dl>`,
    actions: [{ label: '知道了', primary: true }],
  });
}

function openShortcuts() {
  openDialog({
    title: '键盘快捷键',
    desc: '窗口聚焦时生效。',
    body: `<dl class="dialog-kv">
      <dt>${isMac ? '⌘B' : 'Ctrl+B'}</dt><dd>显示或隐藏侧栏</dd>
      <dt>${isMac ? '⌘L' : 'Ctrl+L'}</dt><dd>展开或收起详情面板</dd>
      <dt>${isMac ? '⌘N' : 'Ctrl+N'}</dt><dd>新建条目</dd>
      <dt>↑ / ↓</dt><dd>切换条目</dd>
      <dt>Esc</dt><dd>关闭菜单或弹窗</dd>
    </dl>`,
    actions: [{ label: '关闭', primary: true }],
  });
}

function openChecklist() {
  const done = SCENARIO.items.filter((item) => item.status === 'running').length;
  openDialog({
    title: '检查清单',
    desc: `${done}/${SCENARIO.items.length} 项处于运行状态。`,
    body: `<ul class="dialog-list">${SCENARIO.items
      .map((item) => `<li>${item.name} · ${item.statusText}</li>`)
      .join('')}</ul>`,
    actions: [{ label: '关闭', primary: true }],
  });
}

/* ============================================================
   事件绑定
   ============================================================ */
function bindEvents() {
  el.sidebarToggle.addEventListener('click', toggleSidebar);
  $('#backdrop').addEventListener('click', () => setSidebar(false));

  const narrowQuery = window.matchMedia('(max-width: 768px)');
  narrowQuery.addEventListener('change', (event) => setSidebar(!event.matches));

  $('#themeToggle').addEventListener('click', () => setTheme(resolvedTheme() === 'dark' ? 'light' : 'dark'));

  $$('.titlebar-menu').forEach((trigger) => {
    trigger.addEventListener('click', (event) => {
      event.stopPropagation();
      toggleMenu(trigger);
    });
  });

  document.addEventListener('pointerdown', (event) => {
    if (!event.target.closest('.menu-wrap')) closeMenus();
  });

  $$('.menu').forEach((panel) => {
    panel.addEventListener('keydown', (event) => {
      const items = $$('.menu-item:not(:disabled)', panel);
      const index = items.indexOf(document.activeElement);
      const trigger = document.getElementById(panel.getAttribute('aria-labelledby') || '');
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[(index + 1) % items.length].focus();
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[(index - 1 + items.length) % items.length].focus();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        closeMenus();
        if (trigger) trigger.focus();
      }
    });
  });

  $$('.menu-item').forEach((item) => {
    item.addEventListener('click', () => {
      if (item.dataset.set) {
        const { set, value } = item.dataset;
        if (set === 'theme') setTheme(value);
        else setLayout(set, value);
        return;
      }
      const action = item.dataset.action;
      if (action === 'sidebar') toggleSidebar();
      if (action === 'create') openCreateDialog();
      if (action === 'copy') copyText(summaryText());
      if (action === 'export') exportItem();
      if (action === 'about') openAbout();
      if (action === 'shortcuts') openShortcuts();
      if (action === 'favorite') {
        state.favorite = !state.favorite;
        syncMenuChecks();
        renderPage();
        toast('ok', state.favorite ? '已收藏' : '已取消收藏', current().name);
      }
    });
  });

  el.search.addEventListener('input', () => {
    state.query = el.search.value;
    renderSidebar();
  });

  el.scopeSeg.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-scope]');
    if (!btn) return;
    state.scope = btn.dataset.scope;
    $$('[data-scope]', el.scopeSeg).forEach((node) => node.setAttribute('aria-checked', String(node === btn)));
    syncSeg(el.scopeSeg);
    renderSidebar();
    renderTelemetry();
  });

  el.trailList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-id]');
    if (btn) selectItem(btn.dataset.id);
  });

  el.page.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-act]');
    if (!btn) return;
    const act = btn.dataset.act;
    if (act === 'primary') toast('info', '已记录操作', `${current().name} · 演示动作`);
    if (act === 'copy') copyText(summaryText());
    if (act === 'fav') {
      state.favorite = !state.favorite;
      syncMenuChecks();
      renderPage();
    }
  });

  $('#newItem').addEventListener('click', openCreateDialog);
  $('#openCheck').addEventListener('click', openChecklist);
  $('#openAbout').addEventListener('click', openAbout);

  $$('[data-win]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.win;
      if (kind === 'close') toast('info', '演示模式', '网页演示不会关闭窗口。');
      if (kind === 'min') toast('info', '演示模式', '桌面版会最小化到任务栏，网页演示不可用。');
      if (kind === 'max') toast('info', '演示模式', '窗口已铺满浏览器可用区域。');
    });
  });

  $('#titlebar').addEventListener('dblclick', (event) => {
    if (event.target.closest('button')) return;
    toast('info', '演示模式', '窗口已铺满浏览器可用区域。');
  });

  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      state.logTab = tab.dataset.tab;
      $$('.tab').forEach((node) => node.setAttribute('aria-selected', String(node === tab)));
      renderLogs();
    });
  });

  $('#logToggle').addEventListener('click', () => toggleLogs());
  el.logs.querySelector('.logbar').addEventListener('click', (event) => {
    if (event.target.closest('.tab') || event.target.closest('button')) return;
    toggleLogs();
  });

  bindLogResize();

  $('#dialogClose').addEventListener('click', closeDialog);
  el.overlay.addEventListener('click', closeDialog);

  document.addEventListener('keydown', (event) => {
    const mod = isMac ? event.metaKey : event.ctrlKey;
    const key = event.key;
    if (mod && (key === 'b' || key === 'B')) {
      event.preventDefault();
      toggleSidebar();
    }
    if (mod && (key === 'l' || key === 'L')) {
      event.preventDefault();
      toggleLogs();
    }
    if (mod && (key === 'n' || key === 'N')) {
      event.preventDefault();
      openCreateDialog();
    }
    if (key === 'Escape') {
      closeMenus();
      if (!el.dialog.hidden) closeDialog();
    }
    if (!el.dialog.hidden && key === 'Tab') trapFocus(event);
    if ((key === 'ArrowDown' || key === 'ArrowUp') && el.dialog.hidden && !event.target.closest('input, textarea')) {
      const list = visibleItems();
      if (list.length < 2) return;
      const index = Math.max(0, list.findIndex((item) => item.id === state.selected));
      const next = key === 'ArrowDown' ? (index + 1) % list.length : (index - 1 + list.length) % list.length;
      event.preventDefault();
      selectItem(list[next].id);
    }
  });

  darkQuery.addEventListener('change', () => {
    if (state.theme === 'system') applyTheme();
  });
  motionQuery.addEventListener('change', applyTheme);

  window.addEventListener('resize', () => syncSeg(el.scopeSeg));
}

function toggleLogs() {
  const open = !el.logs.classList.contains('is-open');
  el.logs.classList.toggle('is-open', open);
  $('#logToggle').setAttribute('aria-expanded', String(open));
}

function bindLogResize() {
  const handle = $('#logResize');
  let startY = 0;
  let startH = 0;
  const onMove = (event) => {
    const next = Math.min(360, Math.max(96, startH - (event.clientY - startY)));
    el.logs.style.setProperty('--log-h', `${next}px`);
  };
  const stop = () => {
    handle.dataset.dragging = 'false';
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', stop);
  };
  handle.addEventListener('pointerdown', (event) => {
    startY = event.clientY;
    startH = el.logs.classList.contains('is-open') ? $('#logsBodyWrap').getBoundingClientRect().height : 168;
    handle.dataset.dragging = 'true';
    handle.setPointerCapture(event.pointerId);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', stop);
  });
}

/* ============================================================
   启动
   ============================================================ */
function setShortcutLabels() {
  $$('[data-mac]').forEach((node) => {
    node.textContent = isMac ? node.dataset.mac : node.dataset.win;
  });
}

function init() {
  state.theme = readTheme();
  applyTheme();
  setShortcutLabels();
  el.root.dataset.layoutSidebarMode = state.sidebarMode;
  el.root.dataset.layoutDensity = state.density;
  bindEvents();
  renderSidebar();
  renderPage();
  renderLogs();
  setSidebar(!(window.innerWidth <= 768));
  requestAnimationFrame(() => syncSeg(el.scopeSeg));
}

init();
