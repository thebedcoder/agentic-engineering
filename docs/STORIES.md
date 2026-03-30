# Stories: AE Companion

## Epic 1 — Extension Scaffold

- [x] STORY-001: Bootstrap VSCode extension project structure
  **As a** developer, **I want** a compilable TypeScript VSCode extension scaffold **so that** I have a runnable base to build all features on.
  **Acceptance Criteria:**
  - [ ] `package.json` has correct VSCode extension manifest fields (name, publisher, activationEvents, contributes)
  - [ ] `tsconfig.json` configured for extension host (CommonJS, strict mode)
  - [ ] esbuild configured to bundle extension host code separately from webview UI code
  - [ ] `npm run build` produces a working VSIX-installable extension
  - [ ] `npm run watch` enables incremental builds for development
  - [ ] Extension activates when workspace contains `CLAUDE.md` or `./docs/STORIES.md`
  - [ ] Extension activates when any `AE:` command is run from the Command Palette
  - [ ] Activation logs a message to the Output channel without errors
  **Notes:** esbuild must handle two entry points: `src/extension.ts` (CJS, no bundling of vscode) and `src/webview/index.tsx` (ESM/IIFE, bundle React + Tailwind).

- [x] STORY-002: Set up webview UI pipeline (React + Tailwind + esbuild)
  **As a** developer, **I want** a working React + Tailwind webview build pipeline **so that** all sidebar and panel UIs can be built as React components.
  **Acceptance Criteria:**
  - [ ] `src/webview/` directory with React entry point
  - [ ] Tailwind CSS configured and purging unused styles at build time
  - [ ] esbuild bundles webview code into a single JS file (+ inline or separate CSS)
  - [ ] A "Hello AE" placeholder renders correctly in a VSCode WebviewView
  - [ ] Hot-rebuild works during `npm run watch`
  **Notes:** Webview content security policy must allow the bundled script to run. Use a nonce-based CSP.

## Epic 2 — AE Terminal Manager

- [x] STORY-003: Implement AE Terminal manager service
  **As a** developer, **I want** a terminal manager that creates and reuses a named "AE Terminal" **so that** all AE commands run in a consistent, persistent terminal.
  **Acceptance Criteria:**
  - [ ] First command call creates a terminal named "AE Terminal"
  - [ ] Subsequent calls reuse the existing "AE Terminal" (checks by name before creating)
  - [ ] "AE Terminal" is brought into focus when a command is sent
  - [ ] `sendCommand(text: string)` method sends text to the terminal
  - [ ] Terminal manager disposes correctly on extension deactivation
  - [ ] Existing developer terminals are not affected or closed
  - [ ] If terminal is closed by the user, manager recreates it on next command
  **Notes:** `vscode.window.terminals` array lookup by name. Guard against the terminal being disposed mid-session.

## Epic 3 — STORIES.md Parser

- [x] STORY-004: Implement STORIES.md parser (read + parse)
  **As a** developer, **I want** a pure parser that reads STORIES.md and returns structured data **so that** all UI panels can consume story data without duplicating file I/O.
  **Acceptance Criteria:**
  - [ ] Parses `## [Feature Name]` headings as epic groups
  - [ ] Parses `- [ ] STORY-XXX: [Title]` and `- [x] STORY-XXX: [Title]` as story entries
  - [ ] Extracts acceptance criteria from `**Acceptance Criteria:**` blocks
  - [ ] Extracts notes from `**Notes:**` lines
  - [ ] Detects `<!-- ae-status: blocked -->` and `<!-- ae-status: in-progress -->` comments
  - [ ] Returns a typed data structure (epics array → stories array)
  - [ ] Returns empty array gracefully if file does not exist
  - [ ] Unit tests cover: empty file, missing file, single story, multiple epics, checked/unchecked, blocked status
  **Notes:** Parser must be pure (input: string → output: ParsedStories). File reading is handled separately.

- [x] STORY-005: Implement STORIES.md writer (checkbox toggle + status comment)
  **As a** developer, **I want** targeted write-back to STORIES.md **so that** checkbox toggles and status overrides from the UI are persisted correctly.
  **Acceptance Criteria:**
  - [ ] `toggleCheckbox(storyId, checked)` flips `- [ ]` ↔ `- [x]` for the correct story line only
  - [ ] `setStatus(storyId, 'blocked' | 'in-progress' | 'none')` inserts/removes `<!-- ae-status: ... -->` comment on the line after the story
  - [ ] Write operations are atomic (read → mutate → write, no partial writes)
  - [ ] Other lines in STORIES.md are not modified
  - [ ] Unit tests cover: toggle checked → unchecked, toggle unchecked → checked, set blocked, clear blocked, story not found (no-op)
  **Notes:** Line-level targeting by story ID regex match. Do not use full AST rewrite.

- [x] STORY-006: Implement FileSystemWatcher for STORIES.md and PROGRESS.md
  **As a** developer, **I want** file watchers on STORIES.md and PROGRESS.md **so that** all panels update within 1 second when Claude Code modifies these files.
  **Acceptance Criteria:**
  - [ ] Watcher triggers on file change, create, and delete events
  - [ ] All registered listeners are notified within 1 second of a file change
  - [ ] Watchers are disposed on extension deactivation
  - [ ] Watcher gracefully handles the watched file not existing yet
  **Notes:** Use `vscode.workspace.createFileSystemWatcher`. Debounce rapid successive changes (100ms).

## Epic 4 — Status Tab

- [x] STORY-007: Implement Status tab webview
  **As a** developer, **I want** a Status tab in the AE sidebar **so that** I can see project progress at a glance without opening any files.
  **Acceptance Criteria:**
  - [ ] Project name is read from `CLAUDE.md` (first `# ` heading) and displayed
  - [ ] Story count (X/Y completed) is accurate against STORIES.md checkbox states
  - [ ] Progress bar reflects percentage of checked stories
  - [ ] "Up Next" shows the first unchecked story title
  - [ ] Blocked stories are listed with "Blocked" label if `ae-status: blocked` comment is present
  - [ ] Last git commit message is shown (from `git log -1 --format=%s`)
  - [ ] Status tab updates within 1 second of STORIES.md being changed on disk
  - [ ] "Run /ae-status" button sends `/ae-status` to the AE terminal
  - [ ] Empty state shown with prompt to run `/ae-init` if STORIES.md does not exist
  - [ ] Panel is usable at 300px width
  **Notes:** Run git command via `execFile` (not `exec`) to avoid shell injection — pass args as array. Use the `execFileNoThrow` utility pattern once the scaffold is in place.

## Epic 5 — Stories Tab

- [x] STORY-008: Implement Stories tab — epic/story board display
  **As a** developer, **I want** a Stories tab that renders all stories grouped by epic **so that** I can browse the full story board without opening STORIES.md.
  **Acceptance Criteria:**
  - [ ] All stories from STORIES.md are rendered, grouped by epic heading
  - [ ] Checked stories show "Done" badge; unchecked show "Up Next"
  - [ ] Blocked stories show "Blocked" badge; in-progress show "In Progress"
  - [ ] Clicking a story expands it inline to show acceptance criteria and notes
  - [ ] Filter bar (All / Done / Up Next / Blocked) correctly filters visible stories
  - [ ] Stories board reflects changes made by Claude Code within 1 second
  - [ ] Panel is usable at 300px width
  **Notes:** Expansion state is local UI state (React useState), not persisted.

- [x] STORY-009: Implement Stories tab — checkbox toggle and status override
  **As a** developer, **I want** to toggle story checkboxes and override story status from the UI **so that** I can update story state without manually editing STORIES.md.
  **Acceptance Criteria:**
  - [ ] Toggling a checkbox in the panel writes the correct change to STORIES.md
  - [ ] Marking a story blocked adds the `<!-- ae-status: blocked -->` comment to STORIES.md
  - [ ] Clearing a blocked status removes the comment
  - [ ] UI reflects the new state immediately (optimistic update) then confirms on file watcher event
  - [ ] If write fails, UI reverts to previous state and shows an error message
  **Notes:** Optimistic update prevents the 1-second watcher delay from feeling laggy.

## Epic 6 — Commands Panel

- [x] STORY-010: Implement Commands panel webview
  **As a** developer, **I want** a Commands panel with all AE command buttons **so that** I can trigger any AE command with one click without switching to a terminal.
  **Acceptance Criteria:**
  - [ ] Panel opens via Command Palette: "AE: Open Commands"
  - [ ] Current feature name (from EPICS.md or PROGRESS.md) and active git branch are displayed in the header
  - [ ] Primary buttons present: Implement, Review, Ship, Ship All
  - [ ] Secondary buttons present: Status, Design, Frontend, Init
  - [ ] Clicking any primary/secondary button sends the correct `/ae-*` command to the AE terminal
  - [ ] Fix input field: typing a description and pressing Enter sends `/ae-fix [description]`
  - [ ] Feature input field: typing a name and pressing Enter sends `/ae-feature [name]`
  - [ ] AE terminal is brought into focus after any command is sent
  **Notes:** Active branch via `execFile('git', ['rev-parse', '--abbrev-ref', 'HEAD'])` — use execFile not exec. Feature name: parse first `## ` heading from PROGRESS.md or EPICS.md.

## Epic 7 — Docs Tab

- [x] STORY-011: Implement Docs tab — file tree
  **As a** developer, **I want** a Docs tab showing a file tree of ./app-docs/ and ./docs/ **so that** I can browse project documentation without leaving VSCode's sidebar.
  **Acceptance Criteria:**
  - [ ] File tree shows all files in `./app-docs/` and `./docs/` recursively
  - [ ] Folders and files are visually differentiated with icons
  - [ ] Clicking a `.md` or `.mdx` file opens it in the VSCode editor
  - [ ] `.md`/`.mdx` files open in split view (raw editor + Markdown preview side by side)
  - [ ] "New file" button per folder creates a blank `.mdx` file with AE frontmatter template at the correct path
  - [ ] Empty state shown with helpful message if `./app-docs/` doesn't exist
  **Notes:** Use `vscode.commands.executeCommand('markdown.showPreviewToSide', uri)` for split preview.

- [x] STORY-012: Implement Docs tab — git status indicators
  **As a** developer, **I want** visual indicators on files modified or added since the last commit **so that** I can see at a glance what Claude Code has changed.
  **Acceptance Criteria:**
  - [ ] Files modified since last commit show an amber dot indicator
  - [ ] Files added since last commit show a green dot indicator
  - [ ] Indicators update when git status changes (on file save or manual refresh)
  - [ ] Unmodified files show no indicator
  - [ ] Git status lookup fails gracefully if not in a git repo (no indicators shown)
  **Notes:** Run `execFile('git', ['status', '--porcelain'])` and parse output. Use execFile not exec to avoid shell injection. Refresh on FileSystemWatcher events.

## Epic 8 — CLAUDE.md Viewer

- [x] STORY-013: Implement CLAUDE.md collapsible viewer in Status tab
  **As a** developer, **I want** a collapsible CLAUDE.md viewer at the bottom of the Status tab **so that** I can quickly check project context and conventions without opening the file.
  **Acceptance Criteria:**
  - [ ] CLAUDE.md contents are rendered as Markdown in the Status tab
  - [ ] Section is collapsed by default
  - [ ] Clicking the section header expands/collapses the content
  - [ ] Content updates if CLAUDE.md is edited and saved
  - [ ] Empty state shown if CLAUDE.md does not exist
  **Notes:** Reuse the `marked` rendering already used in other tabs. FileSystemWatcher on CLAUDE.md.

## Epic 9 — Keyboard Shortcuts

- [x] STORY-014: Register AE keyboard shortcuts
  **As a** developer, **I want** keyboard shortcuts for common AE commands **so that** I can trigger them without reaching for the mouse or Command Palette.
  **Acceptance Criteria:**
  - [ ] `Cmd+Shift+A` / `Ctrl+Shift+A` opens the AE Commands panel
  - [ ] `Cmd+Shift+S` / `Ctrl+Shift+S` runs `/ae-ship` via the AE terminal
  - [ ] `Cmd+Shift+T` / `Ctrl+Shift+T` runs `/ae-status` via the AE terminal
  - [ ] All shortcuts are listed in the extension's `contributes.keybindings` in package.json
  - [ ] Shortcuts are configurable by the user via VSCode's keybindings editor
  - [ ] No conflicts with default VSCode shortcuts on Mac or Windows/Linux
  **Notes:** `Cmd+Shift+S` may conflict with "Save All" on some setups — document the potential conflict.

## Epic 10 — Empty State Polish

- [x] STORY-015: Polish empty states across all panels
  **As a** developer, **I want** all panels to gracefully handle missing AE files **so that** the extension is useful from day one of a new project and never shows a blank or broken UI.
  **Acceptance Criteria:**
  - [ ] Status tab: empty state with "No STORIES.md found. Run /ae-init to set up your project." + button that sends `/ae-init`
  - [ ] Stories tab: empty state with same message as Status tab
  - [ ] Docs tab: empty state for missing ./app-docs/ with "No app-docs found. Run /ae-init-docs to generate them." + button
  - [ ] Commands panel: works even if STORIES.md/PROGRESS.md don't exist (shows "—" for feature name)
  - [ ] Extension does not throw errors when ./docs/ or ./app-docs/ are missing
  - [ ] All empty state buttons send the correct command to the AE terminal
  **Notes:** Empty states should be encouraging, not alarming. Short, actionable copy.
