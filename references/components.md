# 组件配方

所有类名与几何在 `assets/starter/components.css`（源自已验证的 Reims-Go 风格示例）。以下只写结构与行为契约，避免与样式文件重复。标记「场景类」的区块属于示例业务，可整体替换。

## 1. 图标精灵

页面顶部放一个零尺寸 sprite，所有图标用 `<use>` 引用，统一 24 网格线性风格（`fill:none; stroke:currentColor; stroke-width:2; round`）：

```html
<svg class="sprite" aria-hidden="true" focusable="false">
  <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
</svg>
<svg class="ico" width="15" height="15" aria-hidden="true"><use href="#i-plus"/></svg>
```

- 尺寸只取 12–16px（按钮内 13–15，页面装饰 15–16）。
- 图标自身 `aria-hidden="true"`，语义交给按钮的 `aria-label` 或相邻文字。
- 需要填充态（收藏、选中）用 `.icon-btn[aria-pressed="true"] svg { fill: currentColor }`，描边与填充不能同时存在同一图标。

## 2. 标题栏与菜单栏

```html
<header class="titlebar">
  <div class="titlebar-left">
    <button class="titlebar-icon" id="sidebarToggle" aria-label="隐藏侧栏" aria-pressed="true" data-tip="隐藏侧栏 · Ctrl+B">…</button>
    <nav class="titlebar-menus" aria-label="菜单栏">
      <div class="menu-wrap">
        <button class="titlebar-menu" aria-haspopup="menu" aria-expanded="false" aria-controls="panel-main">工作台</button>
        <div class="menu" id="panel-main" role="menu" aria-labelledby="menu-main" hidden>
          <button class="menu-item" role="menuitem">
            <span class="menu-check"></span><span class="menu-label">新建条目</span>
            <span class="menu-shortcut" data-mac="⌘N" data-win="Ctrl+N"></span>
          </button>
        </div>
      </div>
    </nav>
  </div>
  <div class="titlebar-center" aria-hidden="true"></div>
  <div class="titlebar-right">…主题开关 + 三个窗口按钮…</div>
</header>
```

- 菜单按钮 28px 高、字号 13 / 540；展开时 `aria-expanded="true"` 并加深底色。
- 菜单最小宽 220px，项高 30px；勾选位用 14px `.menu-check`，未选中时 `opacity:0` 占位，避免文字跳动。
- 快捷键右对齐、字号 12、等宽数字；macOS 显示 `⌘`，Windows 显示 `Ctrl+`（用 `data-mac` / `data-win` 一处替换）。
- 悬停整行反色为强调色，文字与图标转白，不使用外环焦点；键盘仍用同一反色表示焦点。
- 设置类菜单项用 `role="menuitemradio"` + `aria-checked`，选择后菜单保持打开（像 macOS 的显示菜单）。
- 样例视图菜单含：外观（浅色/深色/跟随系统）、侧栏（完整/图标栏）、密度（标准/紧凑）。这三组必须与根元素数据属性同步。

## 3. 浮动侧栏

```html
<div class="sidebar-wrap">
  <aside class="sidebar" aria-label="侧栏">
    <div class="sidebar-brand">…mark + 名称…</div>
    <div class="sidebar-head">
      <span class="sidebar-head-main"><span>条目</span><span class="sidebar-count">4</span></span>
      <button class="icon-btn sm" aria-label="新建条目" data-tip="新建条目 · Ctrl+N">…</button>
    </div>
    <div class="sidebar-tools">搜索 + 分段控件</div>
    <div class="nav nav-vms" role="listbox" aria-label="条目列表">…</div>
    <div class="nav-system">底部固定入口</div>
  </aside>
</div>
```

- 列表行：`button.nav-item` + `role="option"` + `aria-selected`；内部顺序为 24px 图标块 → `.nav-label` → 可选 `.badge` → 8px 状态点。
- 行高 36px（紧凑 30 / 舒适 42），圆角 9px；选中整行铺强调色，图标块与角标转为白色系。
- 图标块 24×24、圆角 7px，可用渐变底或生成的 SVG 图案；必须有 `overflow:hidden` 与 1px 内高光。
- `.nav-vms` 独立滚动并 `overscroll-behavior: contain`；底部 `.nav-system` 固定，顶部 hairline 分隔。
- 搜索框高 30px，左侧内嵌 14px 放大镜（绝对定位，`pointer-events:none`），输入框左内边距 29px。
- 计数角标 `.sidebar-count` 与行内 `.badge` 是两种尺寸：前者 11px 圆角胶囊，后者 18px 高。

## 4. 页面头与指标卡

```html
<header class="page-head">
  <div class="page-title"><h1>示例条目</h1><span class="badge badge-accent">分类</span></div>
  <div class="actions">
    <button class="btn btn-primary">执行操作</button>
    <button class="btn">复制摘要</button>
    <button class="icon-btn" aria-pressed="false" aria-label="收藏条目">…</button>
  </div>
</header>
```

- 页头单行：标题 18px，最多一个「主操作」按钮（强调色），其余为普通/幽灵按钮。
- 指标卡 `.spec-card` 窄列 3×2，宽容器（≥760px）改为单列成行、`spec-meter` 落到右侧 56px 列；每格 = 15px 图标 + 11px 标签 + 13px 数值 + 3px 指标条。
- 指标卡是独立卡片，**不要放进 `.list` 再套卡片**。

## 5. 分组区块与行（核心模式）

```html
<section class="section">
  <div class="section-title"><span>详情</span><span class="section-count">3 项</span></div>
  <div class="list">
    <div class="row">
      <div class="row-main">
        <span class="row-title">第一条明细</span>
        <span class="row-sub">补充一句话，写到能一眼读懂。</span>
      </div>
      <div class="row-right"><span class="badge badge-ok">128</span></div>
    </div>
    <div class="row">…</div>
  </div>
</section>
```

- `.list` 是唯一的卡片：`--surface-1` 底 + 1px 描边 + 12px 圆角 + `overflow:hidden`。
- 行与行之间只用 `row + row::before` 的 1px 内缩 hairline，不再给每行加卡片、描边或圆角。
- 行内边距 11px 16px；`row-title` 13.5px 主文本，`row-sub` 12px 次级文本，右侧 `.row-right` 不换行、不压缩。
- ≤520px 容器时行改为可换行的两段布局：`row-main` 用 `flex:1 1 200px`。
- 这个模式适用于任何「多条同构记录」：账单、订单、设备、任务、日志摘要。

## 6. 按钮

| 类 | 用途 | 几何 |
| --- | --- | --- |
| `.btn` | 次要操作 | 31px 高、13px 内边距、13px 字号、描边 + 顶部高光 |
| `.btn-primary` | 一屏唯一主操作 | 强调色底白字、无描边 |
| `.btn-ghost` | 工具栏内低强调 | 透明底、无描边 |
| `.btn.is-active` | 已加入/已启用 | `--accent-soft` 底 + 深色强调字 |
| `.icon-btn` | 纯图标 | 31×31，26×26 加 `.sm`；必须有 `aria-label` |
| `.btn-sm` | 行内小按钮 | 26px 高、12px 字号 |

按压 `scale(0.97)`（图标按钮 0.95），禁用态 `opacity .45` 且移除阴影与指针。

## 7. 表单与分段控件

```html
<label class="field">
  <span class="field-label">名称</span>
  <input class="input" value="示例" autocomplete="off" />
</label>

<div class="seg" role="radiogroup" aria-label="筛选范围">
  <span class="seg-thumb" aria-hidden="true"></span>
  <button type="button" role="radio" aria-checked="true" data-scope="all">全部</button>
  <button type="button" role="radio" aria-checked="false" data-scope="active">进行中</button>
</div>
```

- `.input` 32px 高、圆角 8、聚焦时强调色描边 + 3px 焦点环；`.select` 样式存在但**不使用原生 select**。
- 分段控件高 28px（按钮 24px），外层 `--surface-active` 底，滑块白色 + 双层阴影，过渡 180ms 弹簧。
- 滑块位置通过 JS 写 `--seg-x` / `--seg-w`：`active.offsetLeft - 2` 与 `active.offsetWidth`；字体加载、容器尺寸变化、切换布局后都要重新同步。
- 单选组必须支持方向键切换；点击后只改 `aria-checked`，不要用 `aria-pressed` 冒充单选。
- 开关写法固定为 `label.switch > input[type=checkbox] + span.slider`，38×22，选中整块变强调色、圆点右移 16px；原生 input 视觉上完全覆盖以保留键盘与读屏能力。

## 8. 弹窗

```html
<div class="overlay" id="overlay" hidden></div>
<div class="dialog sm" role="dialog" aria-modal="true" aria-labelledby="dialogTitle" aria-describedby="dialogDesc" hidden>
  <div class="dialog-head">
    <div><h2 class="dialog-title"></h2><p class="dialog-desc"></p></div>
    <button class="icon-btn sm" aria-label="关闭">…</button>
  </div>
  <div class="dialog-body"></div>
  <div class="dialog-foot"></div>
</div>
```

- 默认 560px，`.sm` 为 420px；`max-width: calc(100vw - 48px)`（≤768px 时 16px）。
- 结构固定三段：头部（标题 + 一句话说明 + 关闭）、可滚动的 body（`overscroll-behavior: contain`）、右对齐 footer。
- body 子项 `flex-shrink: 0`，长列表在 body 内滚动，不让弹窗整体撑破视口。
- 打开时同步显示 overlay，焦点进入首个 `.input`，否则主按钮，否则关闭按钮；Tab 在弹窗内循环；Esc、关闭按钮、点击遮罩都关闭；关闭后清空 title/desc/body/footer 并还焦。
- 危险确认按钮靠右且唯一主操作；次要操作（取消）放左侧。

## 9. 提示条

- 视口固定在右下，`bottom: calc(var(--logbar-h) + var(--sp-4))`，宽 360px，`pointer-events:none`，条目自身恢复可点击。
- 结构：16px 图标 + 标题（13/640）+ 说明（12/`--text-2`）+ 右上关闭按钮。
- 类型：`ok`（绿）/ `warning`（琥珀）/ `error`（红）/ `info`（蓝，图标用强调色）。
- 最多同时 3 条，超出移除最旧；4.2s 自动消失，离场先加 `.is-leaving` 再移除。
- 视口 `aria-live="polite"`；不要给整条 toast 再套 `role="status"` 以免嵌套可交互元素。

## 10. 底部状态栏与行前面板

```html
<section class="logs" aria-label="运行状态栏">
  <div class="log-resize-handle" role="separator" aria-orientation="horizontal" tabindex="0"><span class="log-resize-pill"></span></div>
  <div class="logbar">
    <div class="status-telemetry">…指标…</div>
    <div class="tabs" role="tablist">…</div>
    <span class="spacer"></span>
    <span class="demo-mark">示例数据</span>
    <button class="log-toggle-btn" aria-expanded="false">…</button>
  </div>
  <div class="logs-body-wrap"><div class="logs-body" role="region"></div></div>
</section>
```

- 状态栏 32px，指标之间用 1px 竖线分隔；指标 = 标签（`--text-3`）+ 数值，右侧留空。
- 指标最多 4 个，≤1040px 时隐藏第 4 个之后，保证不换行、不横向滚动。
- 行前面板默认收起；展开高度 `--log-h`（168px），拖拽手柄 7px 热区 + 36px 胶囊，拖拽范围 96–360px。
- 面板内容按 tab 切换，日志行用等宽字体、时间戳 12px `--text-3`、允许选中复制。

## 11. 角标、提示块、键值表、步骤

- `.badge`：20px 高胶囊，四种语义底色（`badge-accent/ok/warn/danger`）；数值角标可放 18px 变体。
- `.notice`：琥珀底提示块，图标 + 标题 + 说明 + 可选列表；只用于「需要用户知道但不阻塞」的信息。
- `.kv-list` / `.dialog-kv`：`dl` 两列，`dt` 用 `--text-3`，`dd` 等宽数字、可换行。
- `.guide-step`：有序步骤，左侧 24px 序号位，步骤间 hairline 从序号右侧起始；完成态整体降到 60% 不透明度。
- `.nav-empty`：列表空态一句话，12px `--text-3`，不放大插画。

## 12. 示例场景专有区块（可替换）

`components.css` 还带着已验证示例里的 `.peak-*`（主视觉）、`.conn-*`（交通入口行）、`.gear-*`（装备清单）、`.profile`（SVG 剖面）等类。它们演示「主视觉 + 连接卡 + 清单」的组合方式，用于其他场景时应整体删除，不要混用语义。通用组件从 `.app-shell` 到 `.logs` 的部分与场景无关，保留即可。
