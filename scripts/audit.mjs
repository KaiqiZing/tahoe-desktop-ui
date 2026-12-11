#!/usr/bin/env node
/* 静态审计：检查桌面风格静态 Demo 的结构性约束。
   用法：node scripts/audit.mjs <目标目录> */

import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const target = resolve(process.argv[2] || '.');
const SKIP = new Set(['node_modules', '.git', '.debug', 'dist']);
const results = [];

const add = (level, rule, detail = '') => results.push({ level, rule, detail });

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    if (SKIP.has(entry)) continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

let files;
try {
  files = walk(target);
} catch (err) {
  console.error(`无法读取目录：${target}\n${err.message}`);
  process.exit(2);
}

const byExt = (ext) => files.filter((file) => file.toLowerCase().endsWith(ext));
const rel = (file) => relative(target, file) || file;
const read = (file) => readFileSync(file, 'utf8');

const htmlFiles = byExt('.html');
const cssFiles = byExt('.css');
const jsFiles = [...byExt('.js'), ...byExt('.mjs')];

if (!htmlFiles.length) add('FAIL', '入口文件', '缺少 .html 文件');
if (!cssFiles.length) add('FAIL', '样式文件', '缺少 .css 文件');
if (!jsFiles.length) add('FAIL', '脚本文件', '缺少 .js 文件');
if (htmlFiles.length) add('PASS', '入口文件', rel(htmlFiles[0]));

const html = htmlFiles.map(read).join('\n');
const css = cssFiles.map(read).join('\n');
const js = jsFiles.map(read).join('\n');

function expect(condition, rule, detail) {
  add(condition ? 'PASS' : 'FAIL', rule, condition ? detail : `${detail}（未满足）`);
}

function warnIf(condition, rule, detail) {
  if (condition) add('FAIL', rule, detail);
  else add('PASS', rule);
}

/* 层序与令牌 */
expect(/@layer\s+host-guard\s*,\s*base\s*,\s*theme\s*,\s*user/.test(css), '层序声明', '@layer host-guard, base, theme, user');
expect(/@layer\s+host-guard\s*\{/.test(css), 'host-guard 层', '存在 host-guard 规则块');
expect(/@layer\s+base\s*\{/.test(css), 'base 层', '存在 base 规则块');
expect(/--accent\s*:/.test(css) && /--surface-canvas\s*:/.test(css) && /--shadow-overlay\s*:/.test(css), '核心令牌', 'accent / canvas / overlay');
expect(/:root\[data-theme=["']dark["']\]/.test(css), '深色令牌', ':root[data-theme="dark"]');

/* 主题与无障碍偏好 */
expect(/prefers-reduced-motion\s*:\s*reduce/.test(css), '减少动效', 'prefers-reduced-motion');
expect(/prefers-reduced-transparency\s*:\s*reduce/.test(css), '减少透明', 'prefers-reduced-transparency');
expect(/prefers-contrast\s*:\s*more/.test(css), '高对比', 'prefers-contrast: more');
expect(/prefers-color-scheme/.test(css) || /prefers-color-scheme/.test(js), '跟随系统', 'prefers-color-scheme 或 matchMedia');

/* 响应式 */
expect(/@media\s*\(\s*max-width\s*:\s*768px\s*\)/.test(css), '窄屏断点', '@media (max-width: 768px)');
expect(/@container/.test(css), '容器查询', '@container');
expect(/data-layout-sidebar-mode/.test(html) && /\[data-layout-sidebar-mode=["']rail["']\]/.test(css), '布局选项', 'density / rail 数据属性');
expect(/host-guard[\s\S]*min-width:\s*28px/.test(css) && /host-guard[\s\S]*min-height:\s*28px/.test(css), '最小热区', 'host-guard 28px');

/* 依赖与表单约束 */
const externalRefs = (html.match(/(?:src|href)=["']https?:/gi) || []).length;
warnIf(externalRefs > 0, '外部依赖', `${externalRefs} 处 http(s) 资源引用`);
const frameworkRefs = (html.match(/<(?:script|link)[^>]+(?:react|vue|angular|svelte|tailwind)/gi) || []).length;
warnIf(frameworkRefs > 0, '框架依赖', `${frameworkRefs} 处框架资源引用`);
const nativeSelects = (html.match(/<select\b/gi) || []).length;
warnIf(nativeSelects > 0, '原生下拉', `${nativeSelects} 个 <select>，应改用菜单或分段控件`);
const bareImports = (js.match(/import\s+.+from\s+["'](?![./])/g) || []).length + (js.match(/\brequire\s*\(\s*["'](?![./])/g) || []).length;
warnIf(bareImports > 0, '模块依赖', `${bareImports} 处裸模块导入`);

/* 对话框与提示 */
if (htmlFiles.length) {
  expect(/role=["']dialog["']/.test(html), '对话框角色', 'role="dialog"');
  expect(/aria-modal=["']true["']/.test(html), '模态标记', 'aria-modal="true"');
  expect(/aria-live=["']polite["']/.test(html), '提示播报', 'aria-live="polite"');
  expect(/\.hidden\s*=\s*(?:true|false)/.test(js) && /Escape/.test(js), '对话框行为', 'hidden 切换与 Esc 关闭');
  expect(/aria-label=/.test(html), '可访问名称', '存在 aria-label');
}

/* 图标按钮必须有名称 */
const iconButtons = html.match(/<button\b[^>]*class=["'][^"']*\b(?:icon-btn|titlebar-icon|theme-toggle|win-btn)\b[^"']*["'][^>]*>/g) || [];
const unnamed = iconButtons.filter((tag) => !/aria-label=/.test(tag));
warnIf(unnamed.length > 0, '图标按钮命名', `${unnamed.length} 个图标按钮缺少 aria-label`);

/* 侧栏行与状态点（存在才检查） */
const staticNavItems = (html.match(/class=["'][^"']*\bnav-item\b[^"']*["']/g) || []).length;
const templatedNavItems = /class="nav-item/.test(js) || /class=\\?"nav-item/.test(js) ? 1 : 0;
if (staticNavItems || templatedNavItems) {
  add('PASS', '侧栏行', `静态 ${staticNavItems} 个 / 脚本模板 ${templatedNavItems ? '有' : '无'}`);
}
expect(/\.status-(?:running|stopped|busy|warn|broken)/.test(css), '状态形状', '五种状态形状类');
expect(/role=["']img["'][^>]*aria-label|aria-label=["'][^"']*["'][^>]*role=["']img["']/.test(html) || /role="img" aria-label="\$\{/.test(js) || /aria-label="\$\{[^}]+\}" role="img"/.test(js), '状态点名称', '状态点带 aria-label');

/* 输出 */
const order = { FAIL: 0, WARN: 1, PASS: 2 };
results.sort((a, b) => order[a.level] - order[b.level]);
const width = Math.max(...results.map((r) => r.rule.length));
for (const { level, rule, detail } of results) {
  console.log(`${level.padEnd(4)}  ${rule.padEnd(width)}  ${detail}`);
}
const fails = results.filter((r) => r.level === 'FAIL').length;
const warns = results.filter((r) => r.level === 'WARN').length;
console.log(`\n${results.length} 项检查：${fails} FAIL / ${warns} WARN / ${results.length - fails - warns} PASS`);
console.log(`目录：${target}`);
process.exit(fails ? 1 : 0);
