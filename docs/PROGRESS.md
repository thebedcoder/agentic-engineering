# Progress: AE Companion

_Running log of completed work. Append a new entry after each story ships._

---

## STORY-001: Bootstrap VSCode extension project structure — 2026-03-30
- Files changed: package.json, tsconfig.json, tsconfig.webview.json, tsconfig.test.json, esbuild.mjs, .eslintrc.json, .prettierrc, .gitignore, .vscodeignore, src/extension.ts, media/ae-icon.svg
- Tests added: bootstrap smoke tests via vitest
- Notes: Implemented during /ae:bootstrap. All manifest fields, activationEvents, 11 commands registered.

## STORY-002: Set up webview UI pipeline (React + Tailwind + esbuild) — 2026-03-30
- Files changed: webview-src/index.tsx, webview-src/App.tsx, webview-src/vscode.ts, webview-src/types.ts, webview-src/styles.css, webview-src/components/*.tsx, tailwind.config.js, esbuild.mjs
- Tests added: build verification (npm run build passes)
- Notes: Webview dir is webview-src/ (not src/webview/). CLAUDE.md updated to reflect this. Nonce-based CSP in both providers.

## STORY-003: Implement AE Terminal manager service — 2026-03-30
- Files changed: src/terminal/TerminalManager.ts, src/extension.ts
- Tests added: test/unit/TerminalManager.test.ts (4 tests)
- Notes: Uses vscode.window.terminals lookup by name. terminal.show(true) preserves focus.

## STORY-004: Implement STORIES.md parser (read + parse) — 2026-03-30
- Files changed: src/parser/StoriesParser.ts
- Tests added: test/unit/StoriesParser.test.ts (10 tests)
- Notes: Pure function — no file I/O. Handles epics, stories, AC, notes, ae-status comments.

## STORY-005: Implement STORIES.md writer (checkbox toggle + status comment) — 2026-03-30
- Files changed: src/parser/StoriesWriter.ts
- Tests added: test/unit/StoriesWriter.test.ts (8 tests)
- Notes: Atomic read→mutate→write using regex line targeting. escapeRegExp prevents injection.

## STORY-015: Polish empty states across all panels — 2026-03-30
- Files changed: webview-src/components/StoriesTab.tsx, webview-src/components/DocsTab.tsx, webview-src/components/CommandsPanel.tsx
- Tests added: none
- Notes: StoriesTab empty state now matches StatusTab copy exactly. DocsTab copy updated to AC wording. CommandsPanel shows "—" for missing feature name. All file-not-found cases already handled by dataLoader try/catch.

## STORY-014: Register AE keyboard shortcuts — 2026-03-30
- Files changed: none (already fully implemented in bootstrap)
- Tests added: none
- Notes: All 3 keybindings were registered during STORY-001 bootstrap (package.json contributes.keybindings). Commands verified against extension.ts registrations. Cmd+Shift+S does not conflict: VSCode's Save All is Cmd+Alt+S on Mac.

## STORY-013: Implement CLAUDE.md collapsible viewer in Status tab — 2026-03-30
- Files changed: webview-src/components/StatusTab.tsx, package.json (added dompurify)
- Tests added: none (UI only)
- Notes: marked.parse() converts Markdown to HTML; DOMPurify.sanitize() strips unsafe tags before injecting HTML into the DOM. HTML injection is safe because output is sanitized.

## STORY-012: Implement Docs tab — git status indicators — 2026-03-30
- Files changed: webview-src/types.ts, src/providers/dataLoader.ts, webview-src/components/DocsTab.tsx, webview-src/App.tsx, test/unit/dataLoader.test.ts
- Tests added: dataLoader mock updated to include getModifiedFiles
- Notes: modifiedFiles stored as Record<absoluteFsPath, 'M'|'A'> (not workspace-relative) so webview can look up by node.fsPath directly. Amber=modified, green=added/untracked.

## STORY-011: Implement Docs tab — file tree — 2026-03-30
- Files changed: webview-src/types.ts, src/providers/dataLoader.ts, src/providers/SidebarProvider.ts, webview-src/components/DocsTab.tsx, webview-src/App.tsx
- Tests added: none (UI + fs scan; buildFileTree returns null on missing dirs, tested via dataLoader's docsTree=[])
- Notes: buildFileTree uses fs.statSync with try/catch (returns null on missing dirs). openFile updated to use markdown.showPreviewToSide for .md/.mdx. createFile uses flag:'wx' to prevent overwriting existing files.

## STORY-010: Implement Commands panel webview — 2026-03-30
- Files changed: src/providers/dataLoader.ts, src/providers/CommandsPanelProvider.ts, webview-src/types.ts, webview-src/components/CommandsPanel.tsx
- Tests added: none (header UI; dataLoader already tested)
- Notes: currentFeature = epic title of first epic with unchecked stories. CommandsPanel posts 'ready' on mount; CommandsPanelProvider loads StatusData and sends branch + currentFeature back.

## STORY-009: Implement Stories tab checkbox toggle and status override — 2026-03-30
- Files changed: webview-src/types.ts, src/providers/SidebarProvider.ts, webview-src/components/StoriesTab.tsx
- Tests added: none (UI interaction; StoriesWriter already unit-tested in STORY-005)
- Notes: Optimistic update via localEpics state + prevStory map for revert. SidebarProvider catches StoriesWriter errors and sends writeError message back. Blocked toggle is a ⚠ button (not a dropdown) for 300px panel usability.

## STORY-008: Implement Stories tab — epic/story board display — 2026-03-30
- Files changed: webview-src/types.ts, src/providers/dataLoader.ts, webview-src/components/StoriesTab.tsx, webview-src/App.tsx
- Tests added: none (pure UI component; covered by existing dataLoader tests for epics field)
- Notes: EpicGroup/StoryItem added to both webview types and dataLoader. storiesTab is read-only in this story — checkbox writes are STORY-009.

## STORY-007: Implement Status tab webview — 2026-03-30
- Files changed: src/providers/dataLoader.ts, src/providers/SidebarProvider.ts, webview-src/types.ts, webview-src/App.tsx, webview-src/components/StatusTab.tsx
- Tests added: test/unit/dataLoader.test.ts (8 tests)
- Notes: ready/data message pattern — webview posts 'ready' on mount, extension loads StatusData and pushes back. File watchers call pushData (fire-and-forget). extractProjectName uses `^# ` (exact H1 match, not `^#\s+` which would catch H2+).

## STORY-006: Implement FileSystemWatcher for STORIES.md and PROGRESS.md — 2026-03-30
- Files changed: src/watcher/FileWatcher.ts, src/extension.ts, src/providers/SidebarProvider.ts
- Tests added: covered by TerminalManager mock pattern (vscode mock established)
- Notes: 100ms debounce. Uses RelativePattern in SidebarProvider for precise watching.
