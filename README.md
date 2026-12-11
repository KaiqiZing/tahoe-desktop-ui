# Tahoe Desktop UI

A design system and runnable starter for building **desktop-software-style web UIs** in plain HTML, CSS and JavaScript: macOS Tahoe / HIG surfaces, typography and motion, combined with Windows title bar, menu bar, window control and status bar conventions.

No framework, no CSS library, no icon or font CDN, no build step, no backend.

The package doubles as an agent skill (`SKILL.md` plus `references/`) and as static assets you can copy into any page.

## What it contains

| Path | Purpose |
| :--- | :--- |
| `SKILL.md` | When to use it, hard constraints, the five-step workflow, design invariants |
| `assets/starter/` | Runnable skeleton: shell markup and icon sprite, design tokens, component styles, behaviour layer |
| `references/design-system.md` | Tokens, skeleton metrics, typography, states, motion, accessibility, layout options |
| `references/components.md` | Structure, class names, behaviour and pitfalls for each component |
| `references/scenarios.md` | Scenario questions, skeleton mapping, three scenario templates, copywriting rules |
| `references/verification.md` | Static audit, browser checks, debugging traps, delivery criteria |
| `references/skill-changelog.md` | Version history |
| `scripts/audit.mjs` | Dependency-free structural audit; must report 0 FAIL before delivery |

The starter ships with one finished sample scene (a mountain-trail workbench) to show the full component set; you replace it with your own scenario.

## How to use it

### As an agent skill

Copy this folder into your skills directory, for example `~/.codebuddy/skills/tahoe-desktop-ui`, then invoke it (`/tahoe-desktop-ui`) or ask the agent for a desktop-style workbench, console or library page built with it.

The agent starts from `assets/starter/`, replaces the sample scenario in `shell.js`, keeps the token file untouched, and audits the result.

### As a starter for your own page

```bash
cp -r assets/starter ./my-workbench
cd my-workbench
python -m http.server 8767 --bind 127.0.0.1
```

Open `http://127.0.0.1:8767/index.html`. Then follow `SKILL.md`:

1. Define one main entity, a status vocabulary and four to six key metrics.
2. Keep the file split (`index.html`, `tokens.css`, `components.css`, `shell.js`).
3. Replace the sample data and delete the sample-only blocks (`.peak-*`, `.conn-*`, `.gear-*`, `.profile`).
4. Rebuild the sidebar rows, page header, spec card, grouped sections and panel tabs for your entity.
5. Wire the primary action to demo-level feedback only (dialog or toast), never a real request.

### Audit

```bash
node scripts/audit.mjs ./my-workbench
```

The audit is plain Node.js with no dependencies. `0 FAIL` is the delivery gate.

## Design invariants

- Cascade layers are fixed: `host-guard, base, theme, user`. Themes only override variables.
- 42px title bar, floating 14px-radius sidebar, 632px content column, 32px status bar.
- 4px spacing grid; type 11–24px; weights 450/540/640; tabular numbers.
- Accent `#007aff` on light and `#0a84ff` on dark; Apple system colours; every state carries a shape and a text label, never colour alone.
- Press 0.97, overlays 220ms, toasts 280ms, easing `cubic-bezier(.23,1,.32,1)`; reduced motion, reduced transparency and high contrast are respected.
- Accessibility roles: `menu`/`menuitemradio`, `radiogroup`/`radio`, `listbox`/`option`, `dialog aria-modal`, `aria-live`; icon buttons always carry `aria-label`.
- Icon-rail tooltips open to the right, so the sidebar and its wrapper keep `overflow: visible`.
- Below 768px the sidebar becomes a drawer, closed by default.

## Requirements

- Any static file server; `scripts/audit.mjs` needs Node.js only.
- Recent Chromium, Firefox or Safari.

## License

Apache-2.0, see `LICENSE`.
