# Epics: AE Companion

## CORE (v1)

1. **Extension scaffold** — TypeScript extension boilerplate, activation events, build pipeline (esbuild), package.json manifest
   ARCH note: Sets the foundation for all other epics. Must establish the webview bundling pipeline and extension host/webview message-passing pattern before any UI work.

2. **AE Terminal manager** — Named terminal creation, reuse, and command dispatch
   ARCH note: Central service used by every command button. Should be a singleton with clean dispose/recreate logic tied to the extension lifecycle.

3. **STORIES.md parser** — Read, parse, watch, and write back to STORIES.md
   ARCH note: The most critical data layer. All three sidebar tabs depend on it. Parser must be pure/testable, separate from file I/O concerns.

4. **Status tab** — Project progress overview webview
   ARCH note: Consumes parser output + PROGRESS.md + CLAUDE.md. Uses FileSystemWatcher for live updates.

5. **Stories tab** — Story board webview with live updates and checkbox editing
   ARCH note: Bidirectional — reads from and writes to STORIES.md. Checkbox toggle must do a targeted line-level edit, not a full file rewrite.

6. **Commands panel** — Full command panel with all AE command buttons and inputs
   ARCH note: Separate WebviewPanel (not sidebar). Thin UI layer over the Terminal manager.

7. **Docs tab** — app-docs file tree and file opening
   ARCH note: TreeDataProvider with git status overlay. Opens files via VSCode's built-in APIs — no custom editor needed.

## IMPORTANT (v1 stretch / v2)

8. **CLAUDE.md viewer** — Collapsible rendered Markdown viewer in Status tab
   ARCH note: Reuses the marked rendering already needed for Docs tab — low incremental cost.

9. **Keyboard shortcuts** — Register all `ae.*` commands with default keybindings
   ARCH note: Pure package.json manifest work + command registrations already done in the scaffold epic.

10. **Empty state polish** — All panels handle missing files gracefully with helpful prompts
    ARCH note: Should be baked into each panel's render path, not a separate pass — raise this with PROD when planning each story.

## NICE TO HAVE (v2+)

11. **Story timer** — Track time per story, surface in status tab
12. **Blocker alert** — Notify if a story has been blocked for >24h
13. **Agent activity log** — Show last agent that ran, with summary and timestamp
14. **Extension settings** — Configurable docs paths, terminal name, command prefix
