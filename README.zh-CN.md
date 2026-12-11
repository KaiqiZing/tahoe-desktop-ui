# Tahoe Desktop UI

一套用纯 HTML、CSS、JavaScript 构建**桌面软件风格网页界面**的设计系统与可运行骨架：主体是 macOS Tahoe / HIG 的表面、排版与动效，叠加 Windows 的标题栏、菜单栏、窗口控制与状态栏惯例。

不引入框架、CSS 库、图标或字体 CDN，没有构建步骤，也没有后端。

这份内容同时是给 Agent 用的技能（`SKILL.md` 加 `references/`），也是可以直接复制进任意页面的静态资产。

## 里面有什么

| 路径 | 用途 |
| :--- | :--- |
| `SKILL.md` | 使用时机、硬性约束、五步工作流、设计不变量 |
| `assets/starter/` | 可运行骨架：外壳与图标 sprite、设计令牌、组件样式、行为层 |
| `references/design-system.md` | 令牌、骨架尺寸、排版、状态、动效、无障碍、布局选项 |
| `references/components.md` | 各组件的结构、类名、行为与陷阱 |
| `references/scenarios.md` | 场景提问清单、骨架映射、三套场景模板、文案规则 |
| `references/verification.md` | 静态审计、浏览器检查、调试陷阱、交付判定 |
| `references/skill-changelog.md` | 版本变更记录 |
| `scripts/audit.mjs` | 无依赖结构审计，交付前必须 0 FAIL |

starter 自带一个完整的示例场景（山径工作台）用来展示全部组件，实际使用时替换成自己的场景。

## 如何使用

### 作为 Agent 技能

把整个目录放进技能目录，例如 `~/.codebuddy/skills/tahoe-desktop-ui`，然后调用 `/tahoe-desktop-ui`，或直接让 Agent 用它做一个桌面风格的工作台、控制台或资料库页面。

Agent 会从 `assets/starter/` 起步，替换 `shell.js` 里的示例场景，保持令牌文件不变，并在交付前跑审计。

### 作为自己页面的起点

```bash
cp -r assets/starter ./my-workbench
cd my-workbench
python -m http.server 8767 --bind 127.0.0.1
```

打开 `http://127.0.0.1:8767/index.html`，再按 `SKILL.md` 的五步走：

1. 定一个主实体、一套状态词表和四到六个关键指标。
2. 保留文件拆分（`index.html`、`tokens.css`、`components.css`、`shell.js`）。
3. 替换示例数据，删掉示例专用区块（`.peak-*`、`.conn-*`、`.gear-*`、`.profile`）。
4. 按实体重做侧栏行、页头、规格卡、分组区块与面板标签页。
5. 主操作只接演示级反馈（弹窗或提示条），不发真实请求。

### 审计

```bash
node scripts/audit.mjs ./my-workbench
```

审计只依赖 Node.js，没有第三方包；`0 FAIL` 是交付门槛。

## 设计不变量

- 层序固定为 `host-guard, base, theme, user`，主题只覆盖变量。
- 42px 标题栏、浮动 14px 圆角侧栏、632px 内容列、32px 状态栏。
- 4px 间距网格；字号 11–24px；字重 450/540/640；数字等宽。
- 强调色浅色 `#007aff`、深色 `#0a84ff`；状态色取 Apple 系统色，且必须同时有形状与文案，不能只靠颜色。
- 按压 0.97、浮层 220ms、提示 280ms，曲线 `cubic-bezier(.23,1,.32,1)`；尊重减少动效、减少透明与高对比偏好。
- 无障碍角色：`menu`/`menuitemradio`、`radiogroup`/`radio`、`listbox`/`option`、`dialog aria-modal`、`aria-live`；图标按钮必须有 `aria-label`。
- 图标栏提示从右侧弹出，侧栏与其包裹层需保持 `overflow: visible`。
- 窗口宽度小于 768px 时侧栏变为抽屉，默认收起。

## 环境要求

- 任意静态文件服务器；`scripts/audit.mjs` 只需要 Node.js。
- 较新的 Chromium、Firefox 或 Safari。

## 许可

Apache-2.0，见 `LICENSE`。
