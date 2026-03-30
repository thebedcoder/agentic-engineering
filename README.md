# AE Companion

A VSCode extension that surfaces your [Agentic Engineering](https://github.com/bedcode/agentic-engineering) workflow state directly in the editor. See story progress, browse your docs, and fire AE commands — all without leaving VSCode or opening a Markdown file.

![VSCode](https://img.shields.io/badge/VSCode-1.85+-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

## What it does

When you work with Claude Code + the AE skill, your project state lives in Markdown files (`STORIES.md`, `PROGRESS.md`, `CLAUDE.md`). AE Companion reads those files and turns them into a live sidebar UI.

| Panel | What you see |
|-------|-------------|
| **Status** | Project name, progress bar, story count, up-next story, blocked stories, last git commit, CLAUDE.md viewer |
| **Stories** | Full epic/story board with status badges, filter bar, inline acceptance criteria, checkbox toggles |
| **Docs** | File tree of `./app-docs/` and `./docs/` with git status indicators and new-file creation |
| **Commands** | One-click buttons for every AE command, fix/feature inputs, current epic + branch header |

Everything updates automatically within ~1 second of any file change on disk.

---

## Requirements

- VSCode 1.85 or later (or a compatible fork — Cursor, Windsurf, etc.)
- A project using the [Agentic Engineering skill](https://github.com/bedcode/agentic-engineering) with Claude Code
- Node.js 18+ (for local development only)

The extension activates when your workspace contains `CLAUDE.md` or `docs/STORIES.md` at the root.

---

## Installation

### From VSIX (recommended)

1. Download `ae-companion-0.1.0.vsix` from the [releases page](https://github.com/ae-companion/ae-companion/releases)
2. In VSCode: `Cmd+Shift+P` → **Extensions: Install from VSIX** → select the file
3. Reload when prompted

Or from the terminal:
```bash
code --install-extension ae-companion-0.1.0.vsix
```

> **Cursor / Windsurf users:** use the GUI install path above — the `code` CLI installs to VS Code proper, not your fork.

---

## Keyboard shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd+Shift+A` / `Ctrl+Shift+A` | Open AE Commands panel |
| `Cmd+Shift+S` / `Ctrl+Shift+S` | Run `/ae:ship` |
| `Cmd+Shift+T` / `Ctrl+Shift+T` | Run `/ae:status` |

All shortcuts are configurable via **Preferences: Open Keyboard Shortcuts**.

---

## Project structure expected

```
your-project/
├── CLAUDE.md                  ← triggers extension activation
├── docs/
│   ├── STORIES.md             ← story board (parsed + written by extension)
│   ├── PROGRESS.md
│   ├── EPICS.md
│   └── PRD.md
└── app-docs/                  ← shown in Docs tab
    └── index.mdx
```

---

## Development

```bash
git clone https://github.com/ae-companion/ae-companion
cd ae-companion
npm install
npm run build
```

### Run in Extension Development Host

Press `F5` in VSCode (requires a `launch.json` — see below), or create one:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Run Extension",
      "type": "extensionHost",
      "request": "launch",
      "args": ["--extensionDevelopmentPath=${workspaceFolder}"],
      "preLaunchTask": "npm: build"
    }
  ]
}
```

A new VSCode window opens with the extension loaded. Open any folder containing `CLAUDE.md` to activate it.

### Scripts

| Command | Description |
|---------|-------------|
| `npm run build` | Production build (extension host + webview) |
| `npm run watch` | Incremental rebuild on file changes |
| `npm test` | Run unit tests (Vitest) |
| `npm run package` | Package as `.vsix` for distribution |

### Tech stack

- **Extension host** — TypeScript, compiled to CommonJS via esbuild
- **Webview UI** — React 18, Tailwind CSS, bundled as IIFE via esbuild
- **Markdown rendering** — `marked` + `DOMPurify`
- **Tests** — Vitest (unit), 30 tests covering parser, writer, terminal manager, data loader

### Architecture

```
Extension host (Node.js)          Webview (Browser)
─────────────────────────         ─────────────────
FileSystemWatcher                 App.tsx
  └─ onChange → loadStatusData      └─ StatusTab
       └─ postMessage(data)         └─ StoriesTab
                                    └─ DocsTab
SidebarProvider
  └─ onMessage(ready) → load      postMessage(ready) on mount
  └─ onMessage(toggleCheckbox)    postMessage(toggleCheckbox) on click
       └─ StoriesWriter.write
```

Data flows one-way: webview posts `ready` on mount → extension loads all data and pushes it back as `{ type: 'data', payload: StatusData }`. File watchers trigger a reload+push on any change to `STORIES.md`, `PROGRESS.md`, or `CLAUDE.md`.

---

## License

MIT — see [LICENSE](./LICENSE)
