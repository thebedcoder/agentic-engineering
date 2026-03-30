# Project: AE Companion

A VSCode extension that serves as a visual UI companion for the Agentic Engineering (AE) workflow. Reduces context-switching friction by surfacing story status, project progress, and AE command execution directly inside VSCode — without replacing Claude Code or the AE skill itself.

## Who This Is For

Developers using the Agentic Engineering skill with Claude Code. They have a project following the AE folder structure and run Claude Code in a terminal inside VSCode. The extension gives them an at-a-glance view of their project state and one-click access to all AE commands.

## Tech Stack

- **Language:** TypeScript
- **Runtime:** VSCode Extension Host
- **Webview UI:** React (bundled via esbuild), Tailwind CSS
- **Markdown rendering:** `marked` (lightweight, client-side in webview)
- **Build:** esbuild
- **VSCode APIs:**
  - `WebviewViewProvider` — sidebar panels (Status, Stories, Docs tabs)
  - `WebviewPanel` — Commands panel (separate editor tab)
  - `TreeDataProvider` — docs file tree fallback
  - `workspace.createFileSystemWatcher` — live file watching
  - `window.createTerminal` / `terminal.sendText()` — AE command execution
  - `workspace.openTextDocument` + `window.showTextDocument` — open files from sidebar
  - `commands.registerCommand` — keyboard shortcuts
- **No backend, no network requests** — everything is local filesystem + terminal

## AE Folder Convention (the project this extension reads)

```text
./CLAUDE.md
./docs/
  STORIES.md
  PROGRESS.md
  EPICS.md
  PRD.md
  /specs/
  /reviews/
./app-docs/
  index.mdx
  /features/
  /guides/
```

## Code Conventions

- Extension host source in `./src/` — TypeScript, compiled to CommonJS via esbuild
- Webview UI in `./webview-src/` — React + Tailwind components, bundled to IIFE via esbuild
- Extension entry point: `./src/extension.ts`
- Commands namespaced under `ae.*` (e.g., `ae.openCommands`, `ae.ship`, `ae.status`)
- Terminal name constant: `"AE Terminal"`
- File watchers disposed on extension deactivation
- Graceful degradation: all panels handle missing AE files with empty states + helpful prompts
- No `any` types — strict TypeScript throughout
- Prefer `const` over `let`; avoid `var`
- All git shell calls use `execFile` (not `exec`) to prevent shell injection

## Testing

- Framework: Vitest (unit) + VSCode Extension Test runner (integration)
- Unit tests for: STORIES.md parser, file watcher logic, terminal manager
- Integration tests for: extension activation, command registration
- Coverage expectation: all parser logic and state mutations covered

## Docs Structure

- PRD:      `./docs/PRD.md`
- Epics:    `./docs/EPICS.md`
- Stories:  `./docs/STORIES.md`
- Progress: `./docs/PROGRESS.md`
- Reviews:  `./docs/reviews/`
- App Docs: `./app-docs/`

## Agent Rules

- Work one User Story at a time
- Write tests before marking a story complete
- Update PROGRESS.md after completing each story
- Never modify files outside the current story's scope
- Always read CLAUDE.md + STORIES.md at the start of each session
- Extension must not throw errors when `./docs/` or `./app-docs/` are missing
- All AE commands route through the named `"AE Terminal"` — never create ad-hoc terminals

## Keyboard Shortcuts

| Shortcut | Command | Action |
| --- | --- | --- |
| Cmd+Shift+A / Ctrl+Shift+A | ae.openCommands | Open AE Commands panel |
| Cmd+Shift+S / Ctrl+Shift+S | ae.ship | Run /ae-ship |
| Cmd+Shift+T / Ctrl+Shift+T | ae.status | Run /ae-status |

## Extension Activation

Activates when workspace contains:

- `CLAUDE.md` at root, OR
- `./docs/STORIES.md`, OR
- User runs any `AE:` command from the Command Palette
