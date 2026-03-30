# PRD: AE Companion — VSCode Extension for Agentic Engineering

**Status:** Draft
**Version:** 1.0
**Approach:** Native VSCode extension (TypeScript) with Webview panels for rich UI, TreeView for file navigation, and integrated terminal control for command execution.

---

## Problem

The Agentic Engineering workflow (AE skill) runs entirely through Claude Code in the terminal. While powerful, it creates friction:

- Developers must manually open and navigate `app-docs/` and `docs/` folders to review specs, stories, and progress
- Story status tracking requires opening and editing raw Markdown files
- Triggering AE commands (`/ae:ship`, `/ae:status`, etc.) requires switching to a terminal and typing commands manually
- There's no at-a-glance view of project progress, current feature, or blocked stories
- The feedback loop between "what's the status?" and "what should I do next?" is slow

---

## Goals

- Reduce the context-switching cost of running the AE workflow by 80%
- Make story status visible and editable without opening any Markdown file manually
- Allow one-click execution of all AE commands from a visual panel
- Surface project and feature progress at a glance without running `/ae:status`
- Make `app-docs/` files readable and editable in a WYSIWYG-style interface

---

## Non-Goals

- Not a replacement for Claude Code or the AE skill itself — this is a UI companion, not a new AI agent
- Not a Markdown editor with full formatting toolbar (keep it simple)
- Not a Git GUI — branch/commit management stays in Claude Code or the user's existing Git tooling
- Not a web app or standalone tool — VSCode extension only
- No cloud sync or multi-user collaboration in v1
- No support for non-AE project structures (the extension assumes the AE folder conventions)

---

## User

A developer using the Agentic Engineering skill with Claude Code. They have a project that follows the AE folder structure (`./docs/`, `./app-docs/`, `CLAUDE.md`, `STORIES.md`, `PROGRESS.md`, `EPICS.md`). They run Claude Code in a terminal inside VSCode.

---

## User Flows

### Flow 1 — Check project status on session start
1. Developer opens VSCode
2. AE Companion sidebar loads automatically
3. Developer sees current feature name, story count (X/Y done), and next recommended story
4. Developer clicks "Start session" → runs `/ae:status` in AE terminal

### Flow 2 — Browse and edit app-docs
1. Developer clicks "Docs" tab in AE Companion sidebar
2. Tree of `./app-docs/` files appears
3. Developer clicks a `.mdx` file → rendered Markdown preview opens in main editor area alongside raw editor
4. Developer edits directly; file saves on change

### Flow 3 — Change a story status
1. Developer opens "Stories" tab in sidebar
2. Stories grouped by epic, each with a status badge
3. Developer clicks checkbox or status badge on a story
4. Extension writes the checkbox change to `STORIES.md` and updates `PROGRESS.md` if needed
5. Story board refreshes

### Flow 4 — Ship a feature
1. Developer opens "Commands" panel
2. Current feature is shown with all available AE commands
3. Developer clicks `[ Ship ]` button
4. Extension sends `/ae:ship` to the dedicated AE terminal (creates one if it doesn't exist)
5. Terminal output is visible in VSCode's standard terminal panel

### Flow 5 — Fix a bug
1. Developer clicks `[ Fix ]` button in Commands panel
2. Input field appears: "Describe the bug"
3. Developer types a short description and hits Enter
4. Extension sends `/ae:fix [description]` to the AE terminal

---

## Features

### Feature 1 — AE Sidebar (Activity Bar Panel)
A dedicated sidebar accessible from the VSCode Activity Bar (left icon strip).
Contains three tabs: Status, Stories, Docs.
Implemented via VSCode's `WebviewView` API.

### Feature 2 — Status Tab
Real-time project summary from PROGRESS.md, STORIES.md, EPICS.md.
Updates automatically via FileSystemWatcher (within 1 second).

### Feature 3 — Stories Tab
Visual story board with epic grouping, status badges, inline expansion, checkbox editing, and filter bar.
Bidirectional: reads from and writes to STORIES.md.

### Feature 4 — Docs Tab
File tree of ./app-docs/ and ./docs/ with git status indicators.
Click to open in VSCode editor with Markdown preview.

### Feature 5 — Commands Panel
Full-width panel with all AE command buttons and inline inputs for /ae:fix and /ae:feature.
Opens via Command Palette ("AE: Open Commands").

### Feature 6 — AE Terminal Management
Named "AE Terminal" — auto-created, reused, and focused on every command.

### Feature 7 — CLAUDE.md Quick Viewer
Collapsible rendered Markdown viewer in the Status tab.

---

## Technical Notes

### Stack
- TypeScript, VSCode Extension APIs
- React + Tailwind CSS (webview UI, bundled via esbuild)
- `marked` for Markdown rendering in webviews
- No backend, no network requests — local filesystem + terminal only

### Folder structure assumptions
```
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

### Extension activation
- Workspace contains `CLAUDE.md` at root, OR
- Workspace contains `./docs/STORIES.md`, OR
- User runs any `AE:` command from the Command Palette

---

## Out of Scope (v1)

- Figma design preview
- Git history / diff viewer
- PR description preview
- Multi-root workspace support
- Extension settings UI
- Story creation/editing from within the panel
- Agent output parsing / structured log viewer
