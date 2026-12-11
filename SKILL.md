---
name: tahoe-desktop-ui
description: Builds static, framework-free desktop-style web interfaces in a verified macOS Tahoe / HIG visual language mixed with Windows window conventions. Use when creating or restyling a desktop workbench, dashboard, or demo page that should feel like a macOS app running on Windows; when a business scenario (devices, orders, tasks, content, personal lists, etc.) must be adapted onto this shell; or when the user asks for this design system, its tokens, components, or a runnable single-page demo.
---

# Tahoe Desktop UI

## 作用

提供一套经浏览器实测的设计系统与可运行骨架：macOS Tahoe / HIG 的表面、排版与动效，叠加 Windows 的标题栏、菜单栏、窗口控制与状态栏惯例。产物为纯 HTML / CSS / JavaScript 静态页面，无框架、无构建、无后端。

设计语言来自 Reims-Go 前端，并已用一个完整 Demo（山径工作台）验证：令牌、组件、键盘、焦点、主题、密度、图标栏与窄屏抽屉均可用。

## 使用时机

- 用户要「桌面软件风格」的网页 Demo、工作台、控制台、资料库或单页应用。
- 用户指定任意业务场景（设备监控、订单、任务、内容库、个人清单等），需要套用同一界面语言。
- 用户要求沿用 Reims-Go / macOS 风格令牌与组件，或要求深浅色、紧凑密度、图标栏等布局能力。
- 不适用于：需要真实后端、登录、支付、数据库、SSR、React/Vue 工程化，或只需一个普通营销落地页的请求。

## 硬性约束

1. 不引入框架、CSS 框架、图标库 CDN、字体 CDN 或构建步骤；所有资源本地生成。
2. 不自造第二套设计语言；颜色、字号、间距、圆角、阴影、动效一律取自 `assets/starter/tokens.css`。
3. 不实现真实网络请求、鉴权、持久化后端；数据只存在页面内存中，并明确标注示例数据。
4. 不混用原生 `<select>`；选择器用菜单或分段控件。
5. 状态不得只靠颜色区分；必须同时有形状与文案。
6. 交付前必须完成 `references/verification.md` 的验证，并如实报告未覆盖项。

## 工作流

### 第 1 步：收敛场景

先确定「一个主实体 + 状态词表 + 4–6 个关键指标 + 一个主操作」。用户未指定场景时，给出三个候选方向让用户选择，不要默认沿用上一个项目。完整提问清单、三套可直接套用的场景模板、状态词到形状的映射、文案与单位规则，见 `references/scenarios.md`。

产出：一句话场景定义 + 实体字段表 + 状态词表（3–5 个）。

### 第 2 步：搭建骨架

复制 starter 到目标目录，保留文件结构：

```bash
cp -r <skill-dir>/assets/starter ./<target>
```

- `index.html`：外壳、图标 sprite、菜单、侧栏、页面容器、状态栏、弹窗、提示视口。
- `tokens.css`：唯一令牌来源，原样保留。
- `components.css`：组件样式；`.peak-*`、`.conn-*`、`.gear-*`、`.profile` 属于示例场景，替换场景时删除。
- `shell.js`：主题、布局、菜单、分段、列表、页面渲染、弹窗、提示、状态栏、键盘、窄屏抽屉。

不要把 starter 当作最终结构：删除示例条目，改品牌名、标题、菜单动词与页头操作。

### 第 3 步：替换场景

改 `shell.js` 顶部的 `SCENARIO`（appName、unit、statusbar、items）：每条记录含 `status / statusText / badge / fields / rows / notes`。然后：

1. 侧栏行 = 主实体，名称 + 一个角标 + 状态点。
2. 页头 = 标题 + 分类角标 + 主操作（唯一强调色按钮）+ 复制/收藏。
3. 规格卡 = 4–6 个指标，数值 + 单位，必要时给 `meter`。
4. 分组区块 = 同构明细，沿用 `.section > .list > .row`，禁止卡片套卡片。
5. 行前面板 tabs = 概览 / 说明（或日志）。
6. 主操作接演示级反馈（弹窗确认或提示条），不做真实请求。

组件结构、类名、可访问性属性与交互契约见 `references/components.md`；令牌与不可违反的视觉规则见 `references/design-system.md`。

### 第 4 步：验证

```bash
node <skill-dir>/scripts/audit.mjs ./<target>
python -m http.server 8765 --bind 127.0.0.1
```

审计必须 0 FAIL；随后按 `references/verification.md` 检查控制台、无障碍树、深浅色、rail/密度、窄屏抽屉、快捷键、焦点陷阱与横向溢出。内置浏览器窗口不可见时截图会空白，过渡也可能停在中间值；按该文档的调试陷阱处理，不要用猜测代替读数。

### 第 5 步：交付说明

说明产物路径与运行方式、覆盖的场景字段、已验证项、未覆盖项。示例数据必须在界面内标注，不得声称真实或实时。

## 设计不变量（摘要）

- 层序固定 `@layer host-guard, base, theme, user`；主题只覆盖变量，`host-guard` 守住焦点环与 28px 热区。
- 42px 标题栏 + 浮动 14px 圆角侧栏 + 632px 内容列 + 32px 状态栏。
- 4px 间距网格；字号 11–24；字重 450/540/640；数字等宽。
- 强调色浅色 `#007aff`、深色 `#0a84ff`；状态色为 Apple 系统色，形状区分运行/暂停/处理中/警告/异常。
- 按压 0.97、浮层 220ms、提示 280ms，曲线 `cubic-bezier(.23,1,.32,1)`；尊重减少动效/透明/高对比。
- 图标按钮必须有 `aria-label`；rail 模式隐藏文字时用完整 `aria-label` 补全名称。
- 菜单、单选组、列表、弹窗、提示分别使用 `menu/menuitemradio`、`radiogroup/radio`、`listbox/option`、`dialog aria-modal`、`aria-live`。
- 图标栏提示从右侧弹出，侧栏与其包裹层需 `overflow: visible`，否则圆角裁切提示。
- 窄屏（≤768px）侧栏变抽屉并默认收起，选中记录后自动收起。

## 资源

| 路径 | 用途 |
| --- | --- |
| `assets/starter/index.html` | 外壳骨架与图标 sprite |
| `assets/starter/tokens.css` | 设计令牌（浅色/深色/系统偏好），唯一来源 |
| `assets/starter/components.css` | 组件样式，含示例场景专有区块 |
| `assets/starter/shell.js` | 可运行的行为层与 `SCENARIO` 数据入口 |
| `references/design-system.md` | 令牌、骨架、排版、状态、动效、a11y 不变量、布局选项 |
| `references/components.md` | 每个组件的结构、类名、行为与陷阱 |
| `references/scenarios.md` | 场景提问、骨架映射、三套场景模板、文案与数据规则 |
| `references/verification.md` | 静态审计、浏览器验证、调试陷阱、交付判定 |
| `references/skill-changelog.md` | 技能版本与变更记录 |
| `scripts/audit.mjs` | 无依赖结构审计，0 FAIL 才可交付 |

## 迭代

- 改令牌：只改 `assets/starter/tokens.css`，并同步 `design-system.md` 的取值表。
- 改组件：只改 `assets/starter/components.css` 与 `shell.js`，同步 `components.md` 的契约描述；两者不一致视为缺陷。
- 新增场景模板或验证项：写进对应 reference，并在 `skill-changelog.md` 记一条版本变更。
- 每次实质更新后，用 starter 与至少一个改造后的场景重跑审计与验证清单，避免文档与实现漂移。
