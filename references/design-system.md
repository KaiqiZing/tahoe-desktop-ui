# 设计系统：macOS Tahoe / HIG + Windows 桌面惯例

面向桌面窗口形态的 Web 工作台。视觉语言来自 macOS Tahoe / HIG，窗口控制、菜单栏与状态栏沿用 Windows 惯例。实现只用原生 HTML / CSS / JavaScript，无框架、无构建步骤、无网络依赖。

## 1. 分层与令牌契约

CSS 必须声明固定层序，且宿主规则永远在最后一层：

```css
@layer host-guard, base, theme, user;
@import "./tokens.css";
```

- `tokens.css`：唯一的令牌定义处，位于 `@layer base`，只写变量，不写组件规则。
- `components.css`：组件规则，位于 `@layer base`，允许 `@container` / `@media`，禁止另起层序。
- `@layer host-guard`：不可被主题覆盖的不变量（焦点环、最小热区、装饰层），用 `!important` 守住。
- 主题差异只通过 `:root[data-theme="dark"]` 覆盖同名变量，不写第二套组件规则。

禁止事项：组件内写死颜色/字号/间距/圆角/时长；为深色单独复制一份组件 CSS；把令牌写进内联样式（SVG 图案的坐标与渐变除外）。

## 2. 令牌清单（浅色默认，深色同名覆盖）

| 组 | 令牌与取值 |
| --- | --- |
| 字体 | `--font-sans`（Inter → SF Pro Text → Segoe UI Variable → PingFang SC）；`--font-mono`（SF Mono → Cascadia → Consolas） |
| 字号 | `--fs-11..--fs-24`：11 / 12 / 13 / 14 / 15 / 16 / 20 / 24px；正文 14px |
| 字重 | `--fw-regular: 450`、`--fw-medium: 540`、`--fw-strong: 640` |
| 行高/字距 | `--body-lh: 1.48`；标题 `--heading-tracking: -0.015em` |
| 间距 | 4px 网格：`--sp-1..--sp-8` = 4 / 8 / 12 / 16 / 20 / 24 / 32 |
| 圆角 | `--r-sm: 6`、`--r-md: 8`、`--r-lg: 12`、`--r-xl: 16`；侧栏与浮层用 14px |
| 表面 | `--surface-0/canvas/1/2/input/hover/active/chrome/statusbar`、`--surface-sidebar`（半透明渐变）、`--surface-sidebar-rail` |
| 描边 | `--border`（8%）、`--border-strong`（14%）；深色为 8.5% / 16% 白 |
| 文本 | `--text` / `--text-2` / `--text-3` / `--text-code` |
| 强调色 | 浅色 `--accent: #007aff`；深色 `#0a84ff`；`--accent-soft`、`--accent-soft-text`、`--focus-ring` |
| 状态色 | `--status-running`、`--status-busy`、`--status-error`、`--status-idle`；语义化 `--ok-text`、`--warn-text`、`--danger-*` |
| 阴影 | `--shadow-btn`、`--shadow-card`、`--shadow-overlay`、`--highlight-top`（顶部 1px 内高光） |
| 模糊 | `--blur-chrome: blur(20px) saturate(180%)`、`--blur-overlay` |
| 动效 | `--ease-out: cubic-bezier(.23,1,.32,1)`、`--ease-spring: cubic-bezier(.32,.72,0,1)`；`--dur-press 100ms`、`--dur-fast 130`、`--dur 180`、`--dur-modal 220`、`--dur-toast 280` |
| 尺寸 | `--titlebar-h: 42px`、`--logbar-h: 32px`、`--sidebar-w: 248px`、`--page-max: 632px`、`--log-h: 168px` |

配色规则：

- 强调色只用于「当前选中 / 主操作 / 焦点」，一屏内同时只允许一个主按钮。
- 语义状态用 Apple 系统色，但必须配合文案与形状；禁止只靠红黄绿表达状态。
- 表面层次用 1%–2% 的明度差与 hairline 描边，不用大块色底；卡片底色浅色用 `--surface-1`，浮层用 `--surface-2`。
- 深色不用纯黑：canvas `#1d1e23`，chrome `#212228`，sidebar 用 94% 不透明渐变。

## 3. 窗口骨架

```text
body
└─ .app-shell            display:flex; flex-direction:column; height:100%
   ├─ header.titlebar     42px；左：侧栏开关 + 菜单栏；右：主题开关 + 窗口控制
   ├─ .workspace          flex:1; min-height:0; position:relative
   │  ├─ .sidebar-backdrop（仅 ≤768px 显示）
   │  ├─ .sidebar-wrap    固定宽 --sidebar-w；padding 10px；裸边距
   │  │  └─ aside.sidebar 浮动卡片：14px 圆角、半透明渐变、hairline 内边、外层阴影
   │  └─ main.main         flex:1; min-width:0
   │     └─ .scroll        flex:1; overflow-y:auto; container-type:inline-size
   │        └─ .page       max-width --page-max; margin 0 auto; gap 16px
   ├─ section.logs         flex-shrink:0；顶部分隔线（行前面板）
   ├─ .overlay / .dialog    position:fixed
   └─ .toast-viewport       position:fixed；右下，底边抬到状态栏之上
```

关键几何：

- 标题栏高度固定 42px，含 28px 高的按钮；窗口控制按钮宽 44px 且撑满标题栏高度，关闭按钮 hover 用 `#e81123`。
- 侧栏本体是「浮起的圆角卡片」，外层 `.sidebar-wrap` 只负责占位和背景渐变，内部卡片四周留 10px。
- 内容列最大 632px 并居中，长文可读性优先；宽容器（≥760px）重排为「左信息 + 右规格卡」或整行指标。
- 底部状态栏 32px，其上为可展开的行前面板（默认 168px，可拖拽 96–360px）。

## 4. 排版与文案

- 标题：页面 `h1` 18px / 640 / -0.015em；区块标题 13px / 640；对话框标题 16px / 640。
- 正文 13–14px；辅助说明 12px 用 `--text-3`；状态栏与日志 12px，日志用等宽字体并允许选中。
- 数字一律 `font-variant-numeric: tabular-nums`；数值与单位之间保留一个普通空格（`943.7 m`、`10.4 km`）。
- 文案用主谓清晰的短句，动词开头（「复制摘要」「导出文件」），不用惊叹号与营销口号；状态写清原因（「需复核：有一项超出常见区间」）。
- 中英混排不空格；标点用中文全角，括号与斜杠用于并列关系时前后加空格。

## 5. 状态编码

状态同时用形状与颜色，尺寸 8px（列表内可 7–8px）：

| 语义 | 类名 | 形状 |
| --- | --- | --- |
| 运行 / 正常 | `.status-running` | 实心圆 |
| 暂停 / 空闲 | `.status-stopped` | 空心圆环 |
| 处理中 / 排队 | `.status-busy` | 半填充 conic 渐变圆 + 1.4s 呼吸，边框同色 |
| 警告 / 需复核 | `.status-warn` | 实心圆（琥珀） |
| 异常 / 损坏 | `.status-broken` | 7px 旋转 45° 方块（红） |

选中行（强调色底）内必须换成白色系变体，避免状态色与蓝底冲突。任何状态点都要有 `role="img"` 与 `aria-label`，或紧跟可见文字。

## 6. 动效

- 只动 `transform` / `opacity` / 颜色 / 宽度（滑块）；不动 `top/left`。
- 按压反馈 `scale(0.97)`（按钮）或 `0.985`（列表行），时长 100ms。
- 分段控件滑块用弹簧曲线 180ms；弹窗 `translate(-50%,-49%) scale(.97)` → 落位 220ms；菜单 130ms 从 97% 放大淡入；Toast 280ms 上移淡入。
- 尊重系统偏好：
  - `prefers-reduced-motion: reduce` → 所有时长令牌归零，并关闭关键帧动画。
  - `prefers-reduced-transparency: reduce` → 去掉模糊，表面改为不透明纯色。
  - `prefers-contrast: more` → 描边与次级文本加深，深色下提亮。
- 页面切换用 `rise-in`（5px 上移 + 淡入，180ms），重播前先移除再强制 reflow。

## 7. 可访问性不变量（host-guard）

```css
@layer host-guard {
  :focus-visible:not(.menu-item) { box-shadow: var(--focus-ring) !important; }
  .icon-btn, .win-btn, .titlebar-icon { min-width: 28px !important; min-height: 28px !important; }
}
```

- 焦点环：3px 强调色 30%–45% 透明环，绝不移除 `:focus-visible`；菜单项用整行反色，不用外环。
- 最小热区 28×28px；视觉尺寸可以 26px，由 host-guard 兜底命中区域。
- 图标按钮必须有 `aria-label`；开关用 `aria-pressed`；单选组 `role="radiogroup"` + `aria-checked`；列表 `role="listbox"` + `role="option"` + `aria-selected`；面板按钮 `aria-expanded` + `aria-controls`。
- 对话框 `role="dialog"` + `aria-modal="true"` + `aria-labelledby/aria-describedby`；打开时焦点进入首个输入或主按钮，Tab 循环，Esc 关闭，关闭后焦点回到触发元素。
- 提示条容器 `aria-live="polite"`；错误提示可加 `role="alert"`。
- 隐藏文字（如 rail 模式下的 `.nav-label`）必须通过 `aria-label` 补全可访问名称；不要留下纯图标却无名称的按钮。
- 禁止混用系统原生控件（尤其 `<select>`）：下拉用菜单或分段控件，开关用受控 checkbox + 自绘 `.slider`。

## 8. 布局选项

根元素用数据属性切换，组件无需感知：

```html
<html data-theme="light" data-motion="full"
      data-layout-density="regular" data-layout-sidebar-mode="full">
```

- 密度 `regular` / `compact` / `comfortable`：只调间距令牌、行高与 `nav-item` 高度（36 / 30 / 42）。
- 侧栏 `full` / `rail`：rail 把 `--sidebar-w` 降到 76，隐藏品牌文字、搜索、分段与行标签，仅留图标与角标；提示改为右侧弹出，且 `.sidebar-wrap` 与 `.sidebar` 必须 `overflow: visible`，否则圆角会裁掉提示。
- rail 下山径行必须带完整 `aria-label`（名称 + 关键字段 + 状态），否则名称只剩隐藏文字中的数字。
